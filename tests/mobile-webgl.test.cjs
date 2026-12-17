const assert=require("node:assert/strict");
const fs=require("node:fs");
const test=require("node:test");
const vm=require("node:vm");

const context=vm.createContext({devicePixelRatio:3,Campus:{shorelines:[]}});
vm.runInContext(fs.readFileSync(require.resolve("../activities/sakura-town/runtime/assets/park-art.js"),"utf8"),context);
for(const name of ["renderer","district-light","spatial-lod","render-settings","lake-shaders","webgl"]){
  vm.runInContext(fs.readFileSync(require.resolve("../assets/"+name+".js"),"utf8"),context);
}
const {LakeGL,LakeRender,Mesh}=vm.runInContext("({LakeGL,LakeRender,Mesh:Lake3D.Mesh})",context);

function scene(cell){
  const water=new Mesh();
  water.quad([-5,0,-20],[-5,0,-25],[5,0,-25],[5,0,-20],0xffffff);
  const tree=new Float32Array(30);
  const groups=cell?[{cells:[cell],blocks:[{...cell,cells:[cell]}],near:tree,mid:tree,far:tree,levelAt:()=>"far"}]:[];
  return {solid:[],canopy:[],distantCanopy:[],occluders:[],plants:{groups,data:new Float32Array(8*8)},
    water:{data:new Float32Array(water.data)},train:{data:new Float32Array()},campusLight:new Uint8Array()};
}

async function create(source,multiDraw=false){
  const writes=[],clears=[],attributes=[],trees=[],indexed=[];
  let vao,buffer,program,scissor=false;
  const extension={multiDrawElementsWEBGL(mode,counts,start,type,offsets,offset,n){
    indexed.push([mode,type,Array.from(counts.subarray(start,start+n)),Array.from(offsets.subarray(offset,offset+n))]);
  }};
  function uniform(location,value){
    assert.ok(location,"skip inactive uniforms");
    assert.equal(location.program,program);
    writes.push([location.name,typeof value==="number"?value:Array.from(value)]);
  }
  const gl=new Proxy({
    getExtension:name=>multiDraw && name==="WEBGL_multi_draw"?extension:null,
    getProgramParameter:()=>true,checkFramebufferStatus:()=>"FRAMEBUFFER_COMPLETE",
    isContextLost:()=>false,getError:()=>"NO_ERROR",getQueryParameter:()=>false,
    useProgram(id){program=id;},
    getUniformLocation:(program,name)=>name==="kart"?null:{program,name},
    uniform1f:uniform,uniform2fv:uniform,uniform3fv:uniform,uniform4fv:uniform,
    DEPTH_BUFFER_BIT:1,COLOR_BUFFER_BIT:2,
    enable(cap){if(cap==="SCISSOR_TEST")scissor=true;},
    disable(cap){if(cap==="SCISSOR_TEST")scissor=false;},
    clear(mask){assert.equal(scissor,false);clears.push(mask);},
    bindVertexArray(id){vao=id;},
    bindBuffer(target,id){if(target==="ARRAY_BUFFER")buffer=id;},
    drawElements(mode,count,type,offset){indexed.push([mode,type,count,offset]);},
    enableVertexAttribArray(i){if(i>=5)attributes.push(["enable",i]);},
    vertexAttribDivisor(i,n){if(i>=5)attributes.push(["divisor",i,n]);},
    vertexAttribPointer(i,size,type,normalized,stride,offset){
      if(i<5)return;
      attributes.push(["pointer",i,offset]);
      vao[i]={buffer,offset};
    },
    drawArraysInstanced(mode,first,count,instances){
      assert.equal(vao[5].buffer,vao[6].buffer);
      assert.equal(vao[5].offset+16,vao[6].offset);
      trees.push({buffer:vao[5].buffer,offset:vao[5].offset,instances});
    }
  },{get:(obj,key)=>obj[key]??(/^[A-Z_0-9]+$/.test(key)?key:()=>({}))});
  const canvas={clientWidth:844,clientHeight:390,addEventListener(){},removeEventListener(){},
    getContext(type,options){assert.equal(options.depth,false);return gl;}};
  const settings=LakeRender.controller("WebGL 2","low",true);
  const renderer=await LakeGL.create(canvas,source,settings,()=>{});
  return {renderer,canvas,settings,writes,clears,attributes,trees,indexed};
}

test("mobile static meshes use byte offsets for both single and multi-draw indexed ranges",async()=>{
  for(const [type,bytes,hiddenCount] of [["UNSIGNED_SHORT",2,93],["UNSIGNED_INT",4,99000]]){
    const source=scene();
    // A culled middle cell splits two visible ranges in one index buffer.
    source.solid=[-2,100,2].map((x,i)=>{
      const baseCount=[90,hiddenCount,96][i],data=new Float32Array(baseCount*10);
      for(let j=0;j<baseCount;j++)data[j*10]=x+Math.floor(j*2/3)/baseCount;
      return {key:i+",-1",min:[x,.1,-21],max:[x+1,.1,-20],data,baseCount};
    });
    for(const multiDraw of [false,true]){
      const {renderer,indexed}=await create(source,multiDraw);
      const camera={eye:[0,2,0],yaw:0,pitch:0};
      renderer.firstFrame(camera,[],1);
      indexed.length=0;
      renderer.frame(camera,[],1.01);
      const offset=(90+hiddenCount)*bytes;
      assert.deepEqual(indexed,multiDraw ? [["TRIANGLES",type,[90,96],[0,offset]]] :
        [["TRIANGLES",type,90,0],["TRIANGLES",type,96,offset]]);
      indexed.length=0;
      renderer.frame({...camera,eye:[26,2,0]},[],1.02);
      assert.deepEqual(indexed,[["TRIANGLES",type,96,offset]],"a lone range always uses drawElements");
      renderer.dispose();
    }
  }
});

test("mobile WebGL retains uniforms per program and refreshes poses, tiers and new contexts",async()=>{
  const source=scene(),camera={eye:[0,2,0],yaw:0,pitch:0,raceCar:[1,2,3,4]};
  const {renderer,settings,canvas,writes,clears}=await create(source);
  renderer.firstFrame(camera,[],1);
  assert.deepEqual([canvas.width,canvas.height],[1266,585]);
  assert.deepEqual(clears,[1,3]);
  const poseWrites=writes.filter(([name])=>name==="raceCar");
  assert.equal(poseWrites.length,3,"opaque, water and sky each initialise their own pose");
  writes.length=0;
  renderer.frame(camera,[],1.01);
  assert.deepEqual(writes.map(([name])=>name),["time","time","time","time"]);
  camera.raceCar[0]=9;
  renderer.frame(camera,[],1.02);
  assert.deepEqual(writes.filter(([name])=>name==="raceCar"),poseWrites.map(()=>["raceCar",[9,2,3,4]]));
  for(const [level,w,h,detail] of [["balanced",1688,780,1],["high",2110,975,2]]){
    settings.select(level);
    writes.length=clears.length=0;
    renderer.frame(camera,[],2);
    assert.deepEqual([canvas.width,canvas.height],[w,h]);
    assert.deepEqual(clears.slice(-2),[3,3],"clear both mirror and forward before any scissor");
    assert.ok(writes.some(([name,value])=>name==="cyberDetail" && value===detail));
    assert.ok(writes.some(([name,value])=>name==="resolution" && value[0]===w && value[1]===h));
  }
  renderer.dispose();
  const fresh=await create(source);
  fresh.renderer.firstFrame(camera,[],2);
  assert.equal(fresh.writes.filter(([name])=>name==="raceCar").length,3);
  fresh.renderer.dispose();
});

test("plant VAOs preserve their own instance ranges when switching districts",async()=>{
  const cell={first:0,count:2,min:[-1,0,-15],max:[1,3,-14]};
  const {renderer,attributes,trees}=await create(scene(cell));
  const camera={eye:[0,2,0],yaw:0,pitch:0};
  renderer.firstFrame(camera,[],1);
  const campus=trees.at(-1).buffer;
  assert.equal(attributes.length,6,"configure each attribute once across shadow and forward passes");
  attributes.length=trees.length=0;
  renderer.frame(camera,[],1.01);
  assert.deepEqual(attributes,[]);
  assert.deepEqual(trees,[{buffer:campus,offset:0,instances:2}]);
  cell.first=3;
  renderer.frame(camera,[],1.02);
  assert.deepEqual(attributes,[["pointer",5,96],["pointer",6,112]]);
  renderer.registerDistrict(scene({...cell}));
  renderer.frame({...camera,district:true},[],1.03);
  assert.notEqual(trees.at(-1).buffer,campus);
  assert.equal(trees.at(-1).offset,96);
  attributes.length=0;
  renderer.frame(camera,[],1.04);
  assert.deepEqual(attributes,[]);
  assert.equal(trees.at(-1).buffer,campus);
  assert.equal(trees.at(-1).offset,96);
  renderer.dispose();
});
