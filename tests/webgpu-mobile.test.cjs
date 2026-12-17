const assert=require("node:assert/strict");
const fs=require("node:fs");
const test=require("node:test");
const vm=require("node:vm");

const source=name=>fs.readFileSync(require.resolve("../assets/"+name+".js"),"utf8");
const post=vm.runInNewContext(source("lake-post")+"\nLakePost",{LakeShaders:{common:"",finishWGSL:"",inkFinishWGSL:""}});

test("fastAA reuses the same two span-one samples on both sides of every edge",()=>{
  const edge=post.slice(post.indexOf("fn edgeEnd"),post.indexOf("@fragment fn fastAA"));
  assert.match(edge,/if\(abs\(first\)>=threshold\)\{return vec2f\(1\.,first\);\}\s*for\(var i=1u;/);
  // Evaluate the shader's actual scalar selects and compare with the original pixel offsets.
  const sums=post.match(/let firstA=.*?;\s*let firstB=.*?;/)[0];
  const luma=(x,y)=>2**((y+1)*3+x+1);
  const grid={nw:luma(-1,-1),n:luma(0,-1),ne:luma(1,-1),w:luma(-1,0),e:luma(1,0),
    sw:luma(-1,1),so:luma(0,1),se:luma(1,1)};
  for(const alongX of [false,true])for(const useNeg of [false,true]){
    const [a,b]=vm.runInNewContext(sums+"[firstA,firstB]",{...grid,alongX,useNeg,select:(a,b,t)=>t?b:a});
    const across=useNeg?-1:1;
    const expected=step=>alongX?luma(step,0)+luma(step,across):luma(0,step)+luma(across,step);
    assert.deepEqual([a,b],[expected(-1),expected(1)]);
  }
});

test("temporal rejects unusable history before reading neighbors, keeping current depth",()=>{
  const temporal=post.slice(post.indexOf("@fragment fn temporal"),post.indexOf("@fragment fn bright"));
  assert.match(temporal,/if\(!canReproject\)\{return vec4f\(now,v\.w\);\}\s*let h=textureSampleLevel\(history/);
  assert.match(temporal,/if\(!valid\)\{return vec4f\(now,v\.w\);\}[\s\S]*compose\(p\+step,visibility\)/);
  assert.match(temporal,/mix\(now,clamp\(h\.rgb,lo-\.012,hi\+\.012\),weight\)/);
});

test("mobile WebGPU preserves indexed draw ranges and only stores mirror depth for ray tracing",async()=>{
  let stores,bindings,indexed,indexBinds;
  const captures=[];
  const texture=({label}={})=>({createView:()=>({label}),destroy(){}});
  const encoder={
    beginRenderPass({label,depthStencilAttachment:depth}){
      if(label==="Reflection sky")captures.push(label);
      if(depth)stores[depth.view.label]=depth.depthStoreOp;
      let indices,format;
      return {
        setIndexBuffer(buffer,type){
          assert.equal(buffer.usage,GPUBufferUsage.INDEX);
          if(label==="Forward"||label==="High")indexBinds.push(type);
          format=type;
          indices=type==="uint16"?new Uint16Array(buffer.data):new Uint32Array(buffer.data);
        },
        drawIndexed(count,instances,first,baseVertex=0,firstInstance=0){
          assert.equal(baseVertex,0);assert.equal(firstInstance,0);
          if(label==="Forward"||label==="High")indexed.push([format,indices.byteLength,count,instances,first,indices[first]]);
        },
        setBindGroup(index,{layout,entries}){
          if(layout.startsWith("water")){
            const sky=entries.find(e=>e.binding===14);
            if(sky)assert.ok(!entries.some(e=>e.binding===4 || e.binding===8),"cached water needs neither mirror attachment");
            bindings[label]=(sky || entries.find(e=>e.binding===8)).resource.label;
          }
        },
        setPipeline(){},setVertexBuffer(){},draw(){},setScissorRect(){},beginOcclusionQuery(){},endOcclusionQuery(){},end(){}
      };
    },
    resolveQuerySet(){},copyBufferToBuffer(){},finish(){}
  };
  const device={
    createShaderModule:()=>({getCompilationInfo:async()=>({messages:[]})}),
    createRenderPipelineAsync:async({label})=>({getBindGroupLayout:()=>label}),
    createBuffer:({size,usage})=>({usage,data:new ArrayBuffer(size),getMappedRange(){return this.data;},unmap(){},mapAsync:async()=>{}}),
    createTexture:texture,createSampler:()=>({}),createQuerySet:()=>({}),createBindGroup:group=>group,
    createCommandEncoder:()=>encoder,queue:{writeTexture(){},writeBuffer(){},submit(){}},
    lost:new Promise(()=>{}),destroy(){}
  };
  const gpu={requestAdapter:async()=>({requestDevice:async()=>device}),getPreferredCanvasFormat:()=>"bgra8unorm"};
  const canvas={clientWidth:844,clientHeight:390,getContext:()=>({configure(){},unconfigure(){},getCurrentTexture:texture})};
  const Campus={shorelines:[],stops:[],mapPoint:()=>[0,0],surface:()=>0,stationFloorProbe:{origin:[0,0,0],contains:()=>false},
    sakuraAtmosphere:()=>1,pixelTownAtmosphere:()=>0};
  const GPUBufferUsage={INDEX:16,VERTEX:32};
  const context=vm.createContext({Campus,devicePixelRatio:3,navigator:{gpu},GPUBufferUsage,GPUTextureUsage:{},GPUMapMode:{},
    LakeShaders:{},LakePost:post});
  for(const file of ["renderer","district-light","spatial-lod","render-settings","webgpu"])vm.runInContext(source(file),context);
  const {LakeGPU,LakeRender,Lake3D}=vm.runInContext("({LakeGPU,LakeRender,Lake3D})",context);
  const water=new Lake3D.Mesh();
  water.quad([1,0,-1],[1,0,-24],[24,0,-24],[24,0,-1],0xffffff);
  // Cull the first cell of each tile. Its distinct vertices offset the visible range,
  // including one above 65535. The two small tiles share 531 indices plus two padding bytes.
  function cell(key,x,baseCount){
    const data=new Float32Array(baseCount*10);
    for(let i=0;i<baseCount;i++){data[i*10]=x;data[i*10+2]=-20;if(x===100)data[i*10+6]=i;}
    return {key,min:[x,0,-21],max:[x+1,1,-20],data,baseCount};
  }
  const solid=[cell("0,-1",100,3),cell("1,-1",1,258),cell("8,-1",100,6),cell("9,-1",1,264),
    cell("4,-1",100,65538),cell("5,-1",1,32766)];
  const scene={solid,canopy:[],distantCanopy:[],occluders:[],plants:{groups:[],data:new Float32Array()},
    water:{data:new Float32Array(water.data)},train:{data:new Float32Array()},campusLight:new Uint8Array()};
  const settings=LakeRender.controller("WebGPU","low",true,true);
  const renderer=await LakeGPU.create(canvas,scene,settings);
  for(const [i,level] of ["low","balanced","high","ray","high"].entries()){
    stores={};bindings={};indexed=[];indexBinds=[];
    settings.select(level);
    const glasses=i>=3; // A painted district still needs the main depth, independent of mirror depth.
    renderer.frame({eye:[0,2,0],yaw:0,pitch:0,glasses},[],i);
    assert.deepEqual(indexBinds,["uint16","uint32"]);
    assert.deepEqual(indexed,[["uint16",1064,258,1,3,3],["uint16",1064,264,1,267,6],["uint32",98304*4,32766,1,65538,65538]]);
    assert.equal(stores.far,"store");
    assert.equal(stores.depth,glasses?"store":"discard");
    assert.equal(stores.mirrorDepth,level==="low"?undefined:level==="ray"?"store":"discard");
    const pass=level==="low"||level==="balanced"?"Forward":"High";
    if(pass==="High")assert.equal(stores.near,"store");
    assert.equal(bindings[pass],level==="low"?"skyTable":level==="ray"?"mirrorDepth":"far");
    if(level==="balanced"||level==="ray")assert.equal(bindings["Street reflection"],"far");
  }
  assert.equal(captures.length,1);
  settings.select("low");
  const camera={eye:[0,2,0],yaw:0,pitch:0};
  renderer.frame(camera,[],6);
  assert.equal(captures.length,2,"switching back to low fills the new texture");
  renderer.frame({...camera,eye:[2,3,1],yaw:.6},[],7);
  assert.equal(captures.length,2,"normal walking and rotation reuse the sky");
  renderer.frame({...camera,dusk:.4},[],8);
  assert.equal(captures.length,3);
  renderer.frame({...camera,race:[1,0,0,0]},[],9);
  assert.equal(bindings.Forward,"far","race sky uses directional shading");
  renderer.dispose();
});
