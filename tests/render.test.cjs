const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const test=require("node:test");
const vm=require("node:vm");

const context=vm.createContext({devicePixelRatio:2,Campus:{shorelines:[]}});
vm.runInContext(fs.readFileSync(require.resolve("../activities/sakura-town/runtime/assets/park-art.js"),"utf8"),context);
for(const file of ["renderer","district-light","spatial-lod","render-settings","lake-shaders","webgl","ink-town"]){
  vm.runInContext(fs.readFileSync(path.join(__dirname,"../assets",file+".js"),"utf8"),context);
}
const render=vm.runInContext("LakeRender",context);
const Mesh=vm.runInContext("Lake3D.Mesh",context);
const canvas={clientWidth:1920,clientHeight:1080};

test("the low-quality sky lookup follows atmosphere changes but excludes directional skies",()=>{
  const table=render.reflectionSky;
  const view=render.view({eye:[0,2,0],yaw:0,pitch:0},844,390);
  assert.equal(table.enabled("low",view),true);
  for(const level of ["balanced","high","ray"])assert.equal(table.enabled(level,view),false);
  assert.equal(table.enabled("low",{...view,cyberView:.01}),false);
  assert.equal(table.enabled("low",view,[1,0,0,0]),false);
  assert.equal(table.changed(view,null),true);
  assert.equal(table.changed({...view,eye:[2,100,0]},view),false);
  for(const name of ["dusk","frontlineView","spring","expoView","inkView","harborView"]){
    assert.equal(table.changed({...view,[name]:.5},view),true,name);
  }
  const spring={...view,spring:1};
  assert.equal(table.changed({...spring,eye:[12,17,7]},spring),false);
  assert.equal(table.changed({...spring,eye:[12,19,7]},spring),true);
});

test("frontline clouds follow the virtual observer or the G overview across the bridge",t=>{
  const mapPoint=([x,z])=>[(x-900)*.86,(z-580)*.86];
  const campus=context.Campus;
  context.Campus={mapPoint,sakuraAtmosphere:()=>0,pixelTownAtmosphere:()=>0};
  t.after(()=>{context.Campus=campus;});
  const pose=(x,y,z)=>{const [px,pz]=mapPoint([x,z]);return [px,y,pz];};
  const view=(eye,options={})=>render.view({eye,yaw:0,pitch:0,glasses:true,...options},1000,600);
  const station=pose(781,6,494), bridgeCamera=pose(1037,145,568), focus=pose(827,10,457);
  assert.equal(view(station).frontlineView,1);
  assert.equal(view(bridgeCamera).frontlineView,0);
  assert.equal(view(bridgeCamera,{frontlineFocus:focus}).frontlineView,1);
  assert.equal(view(station,{glasses:false}).frontlineView,0);
  assert.equal(view(station,{district:"cf"}).frontlineView,0);
  assert.equal(view(pose(1124,8,574)).frontlineView,0);
  const boundary=view(pose(534,10,381)).frontlineView;
  assert.ok(boundary>0 && boundary<1);
});

test("C's neon waterfront follows the virtual campus and its bounds include the plaza and quay",t=>{
  const mapPoint=([x,z])=>[(x-900)*.86,(z-580)*.86];
  const campus=context.Campus;
  context.Campus={mapPoint,sakuraAtmosphere:()=>0,pixelTownAtmosphere:()=>0};
  t.after(()=>{context.Campus=campus;});
  const view=(point,options={})=>{
    const [x,z]=mapPoint(point);
    return render.view({eye:[x,5,z],yaw:0,pitch:0,glasses:true,...options},1000,600);
  };
  const virtual=view([993,763]);
  const [west,north,east,south]=virtual.cyberBounds;
  assert.equal(virtual.cyberView,1);
  assert.equal(view([993,763],{dusk:1}).cyberView,1,"night lighting also covers the dusk tour");
  assert.equal(view([898,763]).cyberView,0);
  assert.ok(Math.abs(view([898+7.5/.86,763]).cyberView-.5)<1e-6,"night lighting fades across the west approach");
  assert.equal(view([993,763],{glasses:false}).cyberView,0);
  assert.equal(view([993,763],{district:"cf"}).cyberView,0);
  const inside=point=>{
    const [x,z]=mapPoint(point);
    return x>west && x<east && z>north && z<south;
  };
  for(const point of [[993,763],[994.8,699],[1188,696]])assert.ok(inside(point),String(point));
  for(const point of [[841,765],[325,679.5],[1122,574],[1293,760]])assert.ok(!inside(point),String(point));
  assert.deepEqual(Array.from(view([993,763],{glasses:false}).cyberBounds),[0,0,0,0]);
  assert.deepEqual(Array.from(view([993,763],{district:"cf"}).cyberBounds),[0,0,0,0]);
  assert.ok(render.viewChanged(virtual,view([993,763],{glasses:false})));
  assert.equal(view([1122,574]).cyberBounds,virtual.cyberBounds,"C keeps its neon facades when viewed from across the lake");
});

test("B's ink covers the islets, station and hillside only in the virtual campus",t=>{
  const mapPoint=([x,z])=>[(x-900)*.86,(z-580)*.86];
  const campus=context.Campus;
  context.Campus={mapPoint,sakuraAtmosphere:()=>0,pixelTownAtmosphere:()=>0};
  t.after(()=>{context.Campus=campus;});
  const view=(point,options={})=>{
    const [x,z]=mapPoint(point);
    return render.view({eye:[x,5,z],yaw:0,pitch:0,glasses:true,...options},1000,600);
  };
  const islets=[[1372,600],[1350,665],[1307,707]];
  const station=[1410,675],panorama=[1250,708],eastHill=[1755,803];
  for(const point of [...islets,station,panorama,eastHill]){
    assert.equal(view(point).inkView,1,String(point));
    assert.equal(view(point).cyberView,0);
  }
  const ink=view(station).inkBounds;
  for(const point of [[1318,498.4],[1188,696],[653,604],[1122,574]]){
    assert.equal(view(point).inkView,0);
    assert.equal(view(point).inkBounds,ink,"B remains painted when seen from another district");
  }
  // The sky now crosses the middle of the quay. The painted surfaces retain
  // the old boundary on either side of it.
  const midway=view([(1223+1232)/2,707]);
  assert.ok(Math.abs(midway.inkView-.5)<1e-6 && Math.abs(midway.cyberView-.5)<1e-6);
  assert.equal(midway.inkBounds[0],mapPoint([1232,707])[0]);
  assert.equal(midway.cyberBounds[2],mapPoint([1223,707])[0]);
  for(const options of [{glasses:false},{district:"cf"}]){
    assert.equal(view(station,options).inkView,0);
    assert.deepEqual(Array.from(view(station,options).inkBounds),[0,0,0,0]);
  }
});

test("virtual geometry culls each cell and draws only the active welcome route",()=>{
  const cell=(z,tag)=>({min:[-1,0,z-1],max:[1,3,z+1],data:new Float32Array([tag])});
  const scene={solid:[],canopy:[],distantCanopy:[],occluders:[],plants:{groups:[]},
    water:{data:new Float32Array()},train:{data:new Float32Array()},
    virtualMarks:{park:[cell(-9,1),cell(-119,2),cell(20,3)],train:[cell(-6,4)],arcade:[cell(-5,5)]}};
  const uploaded=render.upload(scene,data=>({tag:data[0]}));
  const v=render.view({eye:[0,1,0],yaw:0,pitch:0,far:100},800,600);
  for(const [route,expected] of [[undefined,[1]],["train",[1,4]],["arcade",[1,5]],["scenic",[]]]){
    const draws=[];
    uploaded.drawVirtual(route,render.frustum(v),render.sightSphere(v),mesh=>draws.push(mesh.tag));
    assert.deepEqual(draws,expected);
  }
});

test("the visor bearing wraps at guide north and distant or overlapping plaques stay out of the view",async()=>{
  const {bearingDegrees}=await import("../assets/virtual-visor.js");
  const {visibleLabels}=await import("../assets/virtual-world.js");
  const north=Math.PI/6;
  for(const [offset,expected] of [[0,0],[Math.PI/2,90],[-Math.PI/2,270],[2*Math.PI,0]])
    assert.ok(Math.abs(bearingDegrees(north+offset,north)-expected)<1e-8);
  const view=render.view({eye:[0,2,0],yaw:0,pitch:0,far:100},800,400);
  const label=(id,x,z)=>({model:"visor-label-"+id,position:[x,2,z]});
  const close=label("close",0,-6), active=label("goal",0,-50), side=label("side",5,-10);
  const labels=[close,active,side,label("distant",0,-107),label("behind",0,3)];
  assert.deepEqual(visibleLabels(labels,view,2,"goal"),[active,side]);
  assert.equal(active.screenX,.5);
  assert.equal(active.screenY,.5);
  assert.ok(side.screenX>.5 && side.screenY===.5);
  assert.deepEqual(visibleLabels(labels,view,1),[close]);
});

test("visor labels use screen text and update visibility and projected positions",async t=>{
  const {createVisorLabels}=await import("../assets/virtual-visor.js");
  const oldDocument=global.document;
  t.after(()=>{global.document=oldDocument;});
  global.document={createElement:()=>({classList:{add(name){this.value=name;}},style:{}})};
  const children=[],container={querySelectorAll:()=>[],appendChild:el=>children.push(el)};
  const monster={name:"怪兽试炼",screenX:.4,screenY:.6},station={name:"车站",kind:"station",screenX:.7,screenY:.3};
  const draw=createVisorLabels(container,[monster,station]);
  assert.equal(children[0].textContent,"怪兽试炼");
  assert.equal(children[1].classList.value,"station");
  draw([monster]);
  assert.equal(children[0].hidden,false);
  assert.equal(children[0].style.left,"40%");
  assert.equal(children[0].style.top,"60%");
  assert.equal(children[1].hidden,true);
  draw([station]);
  assert.equal(children[0].hidden,true);
  assert.equal(children[1].hidden,false);
});

test("auto selects a full quality tier once from the available device information",t=>{
  const original=context.navigator;
  t.after(()=>{context.navigator=original;});
  for(const [device,gpu,gl,touch] of [
    [undefined,"high","balanced","low"],
    [{hardwareConcurrency:0,deviceMemory:NaN},"high","balanced","low"],
    [{hardwareConcurrency:2,deviceMemory:8},"low","low","low"],
    [{hardwareConcurrency:8,deviceMemory:2},"low","low","low"],
    [{hardwareConcurrency:4},"balanced","low","low"],
    [{deviceMemory:4},"balanced","low","low"],
    [{hardwareConcurrency:8},"high","balanced","low"],
    [{deviceMemory:8},"high","balanced","low"],
    [{hardwareConcurrency:8,deviceMemory:8},"high","balanced","balanced"]
  ]){
    context.navigator=device;
    for(const backend of ["WebGPU","WebGL 2"])for(const coarse of [false,true]){
      const expected=coarse?touch:backend==="WebGPU"?gpu:gl;
      const settings=render.controller(backend,"auto",coarse);
      const fixed=render.controller(backend,expected,coarse);
      assert.equal(settings.mode,"auto");
      assert.equal(settings.level,expected,`${backend} coarse=${coarse} device=${JSON.stringify(device)}`);
      assert.equal(settings.tier,fixed.tier);
      assert.deepEqual(settings.size(canvas),fixed.size(canvas));
    }
  }
});

test("manual selection and renderer recovery preserve the original automatic tier",t=>{
  const original=context.navigator;
  t.after(()=>{context.navigator=original;});
  context.navigator={hardwareConcurrency:8,deviceMemory:8};
  const settings=render.controller("WebGPU","low",false);
  assert.equal(settings.level,"low");
  assert.equal(settings.autoLevel,"high");
  context.navigator={hardwareConcurrency:2,deviceMemory:2};
  settings.select("auto");
  assert.equal(settings.level,"high");
  const restored=render.controller("WebGL 2","auto",false,false,settings.autoLevel);
  assert.equal(restored.level,"high");
  assert.deepEqual(restored.size(canvas),settings.size(canvas));
  const nextVisit=render.controller("WebGL 2","auto",false);
  assert.equal(nextVisit.level,"low");
  nextVisit.select("high");
  assert.equal(nextVisit.level,"high");
  nextVisit.select("auto");
  assert.equal(nextVisit.level,"low");
});

test("C street reflections and rain follow manual switches and return to the startup tier",()=>{
  for(const backend of ["WebGPU","WebGL 2"]){
    const settings=render.controller(backend,"auto",false);
    const initial=settings.level;
    for(const [level,detail] of [["low",0],["high",2],["balanced",1],["ray",2],["low",0]]){
      settings.select(level);
      assert.equal(settings.tier.cyberDetail,detail);
    }
    settings.select("auto");
    assert.equal(settings.level,initial);
    assert.equal(settings.tier.cyberDetail,backend==="WebGPU"?2:1);
    assert.equal(render.controller(backend,"auto",true).tier.cyberDetail,0);
    assert.equal(render.controller(backend,"high",true).tier.cyberDetail,2);
  }
});

test("desktop ultra survives backend fallback and touch-first hybrid input",()=>{
  for(const backend of ["WebGPU","WebGL 2"])for(const [coarse,fine] of [[false,true],[true,true],[true,false]]){
    const settings=render.controller(backend,"ray",coarse,fine);
    const supported=!coarse || fine;
    assert.equal(settings.supportsUltra,supported);
    assert.equal(settings.supportsRayTracing,supported && backend==="WebGPU");
    assert.equal(settings.mode,supported?"ray":"auto");
    assert.ok(settings.size(canvas)[0]>0);
    settings.select("auto");
    assert.notEqual(settings.level,"ray");
    settings.select("ray");
    assert.equal(settings.level,supported?"ray":"low");
    const ultra=settings.tier;
    settings.select("high");
    assert.equal(settings.level,"high");
    if(supported){
      assert.ok(ultra.reflection>settings.tier.reflection);
      if(backend==="WebGL 2")assert.ok(ultra.foliage>settings.tier.foliage && ultra.farErrorPixels<settings.tier.farErrorPixels);
    }
  }
});

test("both backends honor manual phone quality and bound the longer edge on rotation",()=>{
  for(const backend of ["WebGPU","WebGL 2"]){
    const settings=render.controller(backend,"high",true);
    assert.equal(settings.level,"high");
    let previous=0;
    for(const level of ["low","balanced","high"]){
      settings.select(level);
      assert.equal(settings.level,level);
      const [w,h]=settings.size({clientWidth:390,clientHeight:844});
      // At DPR 2 the screen reaches native resolution at balanced quality.
      assert.ok(w>390 && w>=previous && w<=780);
      assert.deepEqual(Array.from(settings.size({clientWidth:844,clientHeight:390})),[h,w]);
      previous=w;
    }
    const tablet=settings.size({clientWidth:1366,clientHeight:1024});
    assert.equal(tablet[0],2160);
  }
});

test("manual high can override the startup resolution on high-density phones",t=>{
  const previousDpr=context.devicePixelRatio;
  context.devicePixelRatio=3;
  t.after(()=>{context.devicePixelRatio=previousDpr;});
  const phone={clientWidth:844,clientHeight:390};
  for(const backend of ["WebGPU","WebGL 2"]){
    const settings=render.controller(backend,"auto",true);
    assert.deepEqual(Array.from(settings.size(phone)),[1266,585]);
    settings.select("high");
    assert.deepEqual(Array.from(settings.size(phone)),[2110,975]);
    assert.equal(settings.tier.reflection,.5);
    settings.select("auto");
    assert.deepEqual(Array.from(settings.size(phone)),[1266,585]);
    assert.equal(settings.tier.reflection,0);
  }
});

test("reflection view detects small movement and keeps a snapshot of a mutable camera",()=>{
  const camera={eye:[0,2,0],yaw:0,pitch:0};
  const previous=render.view(camera,1200,800);
  assert.equal(render.viewChanged(render.view(camera,1200,800),previous),false);
  camera.eye[0]+=.001;
  assert.equal(previous.eye[0],0);
  assert.equal(render.viewChanged(render.view(camera,1200,800),previous),true);
  camera.eye[0]=0;camera.yaw=.001;
  assert.equal(render.viewChanged(render.view(camera,1200,800),previous),true);
  camera.yaw=0;camera.zoom=1.01;
  assert.equal(render.viewChanged(render.view(camera,1200,800),previous),true);
});

test("mirrored frustum and main frustum classify water-side geometry independently",()=>{
  const v=render.view({eye:[0,2,0],yaw:0,pitch:.45},1200,800);
  const tower={min:[-1,14,-20],max:[1,15,-19]};
  assert.equal(render.visible(tower,render.frustum(v)),true);
  assert.equal(render.visible(tower,render.frustum(v,-1)),false);
  assert.equal(render.visible({min:[-1,0,10],max:[1,2,12]},render.frustum(v)),false);
});

test("the 200 metre view skips distant static draws and keeps objects that cross its edge",()=>{
  const camera={eye:[0,2,0],yaw:0,pitch:0};
  const wide=render.view(camera,1920,800);
  const local=render.view({...camera,far:200},1920,800);
  const planes=render.frustum(local),sight=render.sightSphere(local);
  assert.equal(render.viewChanged(local,wide),true);
  const edge={min:[-1,1,-203],max:[1,3,-198]};
  const distant={min:[-1,1,-226],max:[1,3,-224]};
  const diagonal={min:[128,1,-168],max:[132,3,-164]};
  assert.equal(render.visible(diagonal,planes),true);
  assert.equal(render.visible(diagonal,planes,sight),false);
  assert.equal(render.visible(edge,planes,sight),true);
  assert.equal(render.visible(distant,render.frustum(local,-1),render.sightSphere(local,-1)),false);

  const solid=[edge,distant,diagonal].map((box,i)=>({...box,key:String(i),data:new Float32Array(30),baseCount:3}));
  const water=new Mesh();
  water.quad([-3,0,-225],[-3,0,-226],[3,0,-226],[3,0,-225],0xffffff);
  const geometry=render.upload({solid,canopy:[],distantCanopy:[],occluders:[],plants:{groups:[]},
    water:{data:new Float32Array(water.data)},train:{data:new Float32Array()}},data=>({count:data.length/10}));
  let vertices=0;
  const draw=mesh=>{vertices+=mesh.count;};
  geometry.campus(render.frustum(wide),wide.eye,0,draw);
  assert.equal(vertices,9);
  vertices=0;
  geometry.campus(planes,local.eye,0,draw,undefined,{sight});
  assert.equal(vertices,3);
  assert.equal(geometry.waterInView(planes,sight),false);
});

test("water visibility rejects the dry gap between ponds and retains a shoreline at the viewport edge",()=>{
  const water=new Mesh();
  for(const x of [-92,84])water.quad([x,0,-42],[x,0,-50],[x+8,0,-50],[x+8,0,-42],0xffffff);
  const scene={solid:[],canopy:[],distantCanopy:[],occluders:[],plants:{groups:[]},
    water:{data:new Float32Array(water.data)},train:{data:new Float32Array()}};
  const geometry=render.upload(scene,data=>({count:data.length/10}));
  const frustum=(yaw,w=810,h=376)=>render.frustum(render.view({eye:[0,4,0],yaw,pitch:0},w,h));
  assert.ok(render.visible({min:[-92,0,-50],max:[92,0,-42]},frustum(0)),"the combined bounds overlap the gap");
  assert.equal(geometry.waterInView(frustum(0)),false);
  assert.equal(geometry.waterInView(frustum(.25)),true,"a shoreline enters at the landscape edge");
  assert.equal(geometry.waterInView(frustum(.25,376,810)),false,"the same shoreline is outside the narrower view");
  assert.equal(geometry.waterInView(frustum(Math.atan2(88,46),376,810)),true);
  assert.equal(geometry.waterInView(frustum(Math.PI)),false);
});

test("the cropped mirror includes wave samples across viewport edges and near-plane crossings",()=>{
  const water=new Mesh();
  water.quad([-4,0,-22],[6,0,-22],[6,0,-35],[-4,0,-35],0xffffff);
  const geometry=render.upload({solid:[],canopy:[],distantCanopy:[],occluders:[],plants:{groups:[]},
    water:{data:new Float32Array(water.data)},train:{data:new Float32Array()}},data=>({count:data.length/10}));
  const width=969,height=400;
  const view=(eye,yaw,pitch)=>render.view({eye,yaw,pitch},width*2,height*2);
  const narrow=geometry.reflectionRegion(view([0,3,0],0,0),width,height);
  assert.ok(narrow.width<width && narrow.height<height);
  assert.equal(geometry.reflectionRegion(view([0,3,0],Math.PI,0),width,height),null);
  const outside={min:[16,0,-28],max:[16,0,-28]};
  assert.ok(render.visible(outside,render.frustum(view([0,3,0],0,0),-1)));
  assert.equal(render.visible(outside,narrow.planes),false);

  for(const eye of [[0,3,0],[5,.3,-24],[-4,7,-37]])for(const pitch of [-1.48,-.25,.05])for(const yaw of [0,.25,1.45,3]){
    const v=view(eye,yaw,pitch);
    v.screen=[width*2,height*2,.0004,-.0008];
    const region=geometry.reflectionRegion(v,width,height);
    if(!region)continue; // A full pass also covers the complete footprint.
    for(let x=-4;x<=6;x++)for(let z=-35;z<=-22;z++){
      const point=[x,0,z],delta=[x-eye[0],-eye[1],z-eye[2]],depth=render.dot(delta,v.forward);
      if(depth<v.near)continue;
      const u=(1+v.fx*render.dot(delta,v.right)/depth+v.screen[2])*.5;
      const t=(1+v.fy*render.dot(delta,v.up)/depth+v.screen[3])*.5;
      if(u<0 || u>1 || t<0 || t>1)continue;
      assert.ok(render.visible({min:point,max:point},region.planes));
      for(const sign of [-1,1]){
        const shift=sign*render.lakeReflectionDistortion;
        const footprint=(uv,size)=>[0,1].map(offset=>Math.max(0,Math.min(size-1,Math.floor(uv*size-.5)+offset)));
        assert.ok(footprint(u+shift,width).every(i=>i>=region.x && i<region.x+region.width));
        assert.ok(footprint(t+shift,height).every(i=>i>=region.y && i<region.y+region.height));
      }
    }
  }
});

test("only a recent depth result from a nearby view can suppress a lake reflection",()=>{
  const occlusion=render.waterOcclusion();
  const v=render.view({eye:[0,2,0],yaw:0,pitch:0},810,376);
  assert.equal(occlusion.hidden(v,1),false);
  occlusion.sample(v,1)(false);
  assert.equal(occlusion.hidden(v,1.033),true);
  const walking=render.view({eye:[1,2,0],yaw:.02,pitch:0},810,376);
  assert.equal(occlusion.hidden(walking,1.066),true);
  const turned=render.view({eye:[0,2,0],yaw:.4,pitch:0},810,376);
  assert.equal(occlusion.hidden(turned,1.066),false);
  const jumped=render.view({eye:[0,20,0],yaw:0,pitch:0},810,376);
  assert.equal(occlusion.hidden(jumped,1.066),false);
  assert.equal(occlusion.hidden(v,1.3),false);
  occlusion.sample(v,1.3)(true);
  assert.equal(occlusion.hidden(v,1.333),false);
  const pending=occlusion.sample(v,1.35);
  occlusion.reset();
  pending(false);
  assert.equal(occlusion.hidden(v,1.366),false,"a result from before reset cannot hide the reflection");
});

test("WebGPU overlaps the campus build with pending pipelines and releases the device on failure",async()=>{
  const compilation=Promise.withResolvers(),passes=[];
  let built=false,disposed=false;
  const device={
    createShaderModule:()=>({getCompilationInfo:async()=>({messages:[]})}),
    createRenderPipelineAsync({label}){passes.push(label);return compilation.promise;},
    destroy(){disposed=true;}
  };
  const gpu={requestAdapter:async()=>({requestDevice:async()=>device}),getPreferredCanvasFormat:()=>"bgra8unorm"};
  const source=fs.readFileSync(require.resolve("../assets/webgpu.js"),"utf8");
  const backend=vm.runInNewContext(source+"\nLakeGPU",{navigator:{gpu},LakeShaders:{},LakePost:""});
  const pending=backend.create({getContext:()=>({configure(){}})},{
    garden:true,pixelClouds:true,
    async load(){built=true;return {};}
  });
  await new Promise(resolve=>setImmediate(resolve));
  assert.ok(passes.includes("treeHigh") && passes.includes("cloudMirror"));
  assert.equal(built,true);
  compilation.reject(Error("simulated compilation failure"));
  await assert.rejects(pending,/simulated compilation failure/);
  assert.equal(disposed,true);
});

test("WebGL links all programs before waiting and preserves diagnostics on failure",async t=>{
  const backend=vm.runInContext("LakeGL",context);
  const linked=[],deleted=[],events=[];
  const parallel={COMPLETION_STATUS_KHR:"done"};
  let pending=true;
  const gl={
    LINK_STATUS:"linked",getExtension:name=>name==="KHR_parallel_shader_compile"?parallel:null,
    createProgram:()=>({}),createShader:()=>({}),shaderSource(){},compileShader(){},attachShader(){},deleteShader(){},
    linkProgram(id){linked.push(id);events.push("link");},
    flush(){events.push("flush");},
    isContextLost:()=>false,
    getProgramParameter(id,field){
      if(field==="done")return !pending;
      assert.equal(field,"linked");assert.equal(pending,false);
      return id!==linked[1];
    },
    getProgramInfoLog:()=>"link failed",getAttachedShaders:()=>[{}],getShaderInfoLog:()=>"fragment failed",
    deleteProgram(id){deleted.push(id);}
  };
  context.setTimeout=resume=>{events.push("yield");pending=false;resume();};
  t.after(()=>{delete context.setTimeout;});
  const source={async load(){events.push("build");return {};}};
  await assert.rejects(backend.create({getContext:()=>gl},source,{}),/link failed\nfragment failed/);
  assert.ok(linked.length>=6);
  assert.deepEqual(events,[...linked.map(()=>"link"),"flush","build","yield"]);
  assert.deepEqual(deleted,linked);
});

test("WebGL substitutes only blocked textures and propagates unrelated upload errors",async()=>{
  const backend=vm.runInContext("LakeGL",context);
  const image={},atlas={},leaf={},uploads=[];
  let failure=new DOMException("cross-origin image","SecurityError");
  const gl=new Proxy({
    getExtension:()=>null,
    texImage2D(...args){
      if(args.length===6){
        if(args[5]===image || args[5]===atlas)throw failure;
        uploads.push(args[5]);
      }else if(args[8])uploads.push(Array.from(args[8]));
    }
  },{get(target,key){return target[key]??(/^[A-Z_0-9]+$/.test(key)?key:()=>({}));}});
  const canvas={getContext:()=>gl,addEventListener(){}};
  const data=new Float32Array();
  const scene={solid:[],canopy:[],distantCanopy:[],occluders:[],plants:{groups:[],data},
    water:{data},train:{data},campusLight:new Uint8Array(),inkLandscape:image,cityAtlas:atlas,hillCanopy:leaf};
  const init=()=>backend.create(canvas,scene,render.controller("WebGL 2","low",false),()=>{});
  await init();
  assert.deepEqual(uploads,[[242,235,215,255],[28,51,66,255],[82,157,213,0],leaf,[188,188,188,255]]);
  failure=new TypeError("bad texture");
  await assert.rejects(init,failure);
});

test("WebGL uses separate opaque shaders and skips reflections when water fails depth testing",async()=>{
  const backend=vm.runInContext("LakeGL",context);
  let available=false,visible=false,queries=0,scissorEnabled=false;
  const sources=new Map(),opaquePasses=[];
  const passes=[],sizes=[],scissors=[],batches=[];
  const multiDraw={multiDrawArraysWEBGL(mode,firsts,firstOffset,counts,countOffset,drawCount){
    assert.equal(mode,"TRIANGLES");
    batches.push([passes.at(-1),Array.from(firsts.subarray(firstOffset,firstOffset+drawCount)),
      Array.from(counts.subarray(countOffset,countOffset+drawCount))]);
  }};
  const gl=new Proxy({
    getShaderParameter:()=>true,getProgramParameter:()=>true,checkFramebufferStatus:()=>"FRAMEBUFFER_COMPLETE",
    getExtension:name=>name==="WEBGL_multi_draw"?multiDraw:null,createQuery:()=>({}),
    shaderSource(shader,source){sources.set(shader,source);},
    attachShader(program,shader){
      const source=sources.get(shader);
      if(source.includes("float grain="))program.opaque=source;
    },
    useProgram(program){
      if(passes.length && program.opaque)opaquePasses.push([passes.at(-1),program.opaque.includes("discard")]);
    },
    enable(cap){if(cap==="SCISSOR_TEST")scissorEnabled=true;},
    disable(cap){if(cap==="SCISSOR_TEST")scissorEnabled=false;},
    scissor(x,y,w,h){assert.ok(scissorEnabled);scissors.push([passes.at(-1),x,y,w,h]);},
    beginQuery(target){assert.equal(target,"ANY_SAMPLES_PASSED");queries++;available=false;},
    getQueryParameter(query,field){
      if(field==="QUERY_RESULT_AVAILABLE")return available;
      assert.ok(available,"read the result only after it becomes available");
      return visible;
    }
  },{get(target,key){return target[key]??(/^[A-Z_0-9]+$/.test(key)?key:()=>({}));}});
  const canvas={clientWidth:810,clientHeight:376,getContext:()=>gl,addEventListener(){}};
  const water=new Mesh();
  water.quad([-5,0,-20],[-5,0,-25],[5,0,-25],[5,0,-20],0xffffff);
  const solid=[-2,100,2].map((x,i)=>({key:`${i},-1`,min:[x,.1,-21],max:[x+1,.1,-20],data:new Float32Array(30),baseCount:3}));
  const scene={solid,canopy:[],distantCanopy:[],occluders:[],plants:{groups:[],data:new Float32Array()},
    water:{data:new Float32Array(water.data)},train:{data:new Float32Array()},campusLight:new Uint8Array()};
  const profile={beginRender(){},beginPass(name,w,h){
    assert.equal(scissorEnabled,false);passes.push(name);sizes.push([name,w,h]);
  },endRender(){}};
  const settings=render.controller("WebGL 2","high",true);
  const renderer=await backend.create(canvas,scene,settings,()=>{},
    {createProfiler:()=>profile,webglTimer:()=>null});
  const camera={eye:[0,2,0],yaw:0,pitch:0};
  function frame(seconds,benchmark){
    passes.length=0;sizes.length=0;scissors.length=0;batches.length=0;
    renderer.frame(camera,[],seconds,[],null,0,benchmark);
    return passes.filter(pass=>pass!=="far shadows");
  }
  assert.deepEqual(frame(1),["Mirror","Forward","fastAA"]);
  assert.equal(scissors.length,1);
  assert.equal(scissors[0][0],"Mirror");
  assert.ok(scissors[0][3]<810 && scissors[0][4]<376);
  assert.deepEqual(batches,[["Mirror",[0,6],[3,3]],["Forward",[0,6],[3,3]]]);
  assert.deepEqual(opaquePasses,[["Mirror",true],["Forward",false]]);
  camera.eye[0]=.1;
  assert.deepEqual(frame(1.02),["Mirror","Forward","fastAA"]);
  assert.equal(queries,1);
  available=true;
  assert.deepEqual(frame(1.04),["Forward","fastAA"]);
  assert.equal(queries,2,"keep checking the main water draw while its reflection is hidden");
  available=visible=true;
  assert.deepEqual(frame(1.06),["Mirror","Forward","fastAA"]);
  camera.yaw=Math.PI;
  assert.deepEqual(frame(1.08),["Forward","fastAA"]);
  assert.equal(queries,3);
  camera.yaw=0;
  assert.deepEqual(frame(1.10),["Mirror","Forward","fastAA"]);
  const beforeFlight=queries;
  camera.aerial=true;
  assert.deepEqual(frame(1.11),["Forward","fastAA"]);
  assert.equal(queries,beforeFlight);
  camera.aerial=false;
  const baseline={tier:settings.tier,originalSize:[1620,752]};
  assert.deepEqual(frame(1.12,{...baseline,size:[1134,526],lakeReflection:true}),["Mirror","Forward","fastAA"]);
  assert.deepEqual(sizes,[["Mirror",810,376],["Forward",1134,526],["fastAA",1134,526]]);
  assert.deepEqual(frame(1.14,{...baseline,size:baseline.originalSize,lakeReflection:false}),["Forward","fastAA"]);
  assert.deepEqual(sizes,[["Forward",1620,752],["fastAA",1620,752]]);
  assert.deepEqual(scissors,[]);
  assert.deepEqual(batches,[["Forward",[0,6],[3,3]]]);

  settings.select("low");
  assert.deepEqual(frame(1.15),["Reflection sky","Forward","fastAA"]);
  assert.ok(sizes.some(([pass,w,h])=>pass==="Reflection sky" && w===257 && h===193));
  camera.yaw=.01;
  assert.deepEqual(frame(1.16),["Forward","fastAA"]);
  camera.dusk=.6;
  assert.deepEqual(frame(1.17),["Reflection sky","Forward","fastAA"]);
  assert.deepEqual(frame(1.18),["Forward","fastAA"]);
  settings.select("balanced");
  camera.yaw=camera.dusk=0;
  assert.deepEqual(frame(1.19),["Mirror","Forward","fastAA"]);
  assert.equal(scissors.length,1);
  scissors.length=0;

  // Without either extension the same ranges must be submitted individually.
  const individual=[];
  gl.getExtension=()=>null;
  gl.drawArrays=(mode,first,count)=>{if(count===3)individual.push([passes.at(-1),first]);};
  const desktop=render.controller("WebGL 2","balanced",false);
  const fallback=await backend.create(canvas,scene,desktop,()=>{},{createProfiler:()=>profile,webglTimer:()=>null});
  fallback.frame(camera,[],2);
  assert.equal(scissors.length,1);
  assert.deepEqual(individual.filter(([pass])=>pass==="Forward").slice(0,2),[["Forward",0],["Forward",6]]);
});

test("rotating carriage stays visible until its last corner leaves the frustum",()=>{
  const box={min:[-1,0,-5],max:[1,3,5]};
  const view=render.view({eye:[0,2,0],yaw:0,pitch:0},1000,1000);
  const planes=render.frustum(view);
  const carriage={position:[10,0,-10],yaw:Math.PI/2};
  assert.equal(render.instanceVisible(box,carriage,planes),true);
  carriage.yaw=0;
  assert.equal(render.instanceVisible(box,carriage,planes),false);
  carriage.position=[0,0,2];
  assert.equal(render.instanceVisible(box,carriage,planes),true);
  carriage.position=[0,0,8];
  assert.equal(render.instanceVisible(box,carriage,planes),false);
});

test("visitor runs keep original instance indices and use each pass's own planes",()=>{
  const box={min:[-.3,0,-.3],max:[.3,1.8,.3]};
  const objects=[5,-10,-15,6,-20].map(z=>({position:[0,0,z],yaw:.4}));
  const v=render.view({eye:[0,1,0],yaw:0,pitch:0},1200,800),runs=[];
  render.visibleRuns(box,objects,render.frustum(v),(first,count)=>runs.push([first,count]));
  assert.deepEqual(runs,[[1,2],[4,1]]);
  const shadow=render.shadowPlanes([0,0,5],[3,3,20]);
  assert.ok(render.instanceVisible(box,objects[0],shadow));
  const tilted=render.view({eye:[0,2,0],pitch:-.5,yaw:0},1200,800);
  const elevated={position:[0,13,-18],yaw:0};
  assert.equal(render.instanceVisible(box,elevated,render.frustum(tilted)),false);
  assert.equal(render.instanceVisible(box,elevated,render.frustum(tilted,-1)),true);
});

test("chunk bounds include long triangles beyond their assigned cell",()=>{
  const mesh=new Mesh(64);
  mesh.tri([-600,4,-10],[700,9,-5],[10,30,4],0xffffff);
  const [cell]=mesh.cells.values();
  assert.deepEqual(Array.from(cell.min),[-600,4,-10]);
  assert.deepEqual(Array.from(cell.max),[700,30,4]);
  assert.equal(cell.used,30);
});

test("solid LOD keeps slab faces and continuous rails, and restores all detail when zoomed in",()=>{
  const solid=new Mesh(96,true),original=new Mesh();
  for(const mesh of [solid,original]){
    mesh.box(8,2,-300,4,.1,3,0x885544);       // Four broad triangles survive.
    mesh.box(8,4,-300,15,.09,.1,0x113311);   // A long slender rail survives intact.
    mesh.beam([110,0,-300],[110,2,-300],.05,0x884444); // Detail-only cell.
  }
  const scene=render.prepare({solid,canopy:new Mesh(64),distantCanopy:new Mesh(64),water:new Mesh(),train:new Mesh()});
  const geometry=render.upload(scene,data=>({count:data.length/10,data}));
  function draw(zoom,height,mirror=1){
    const v=render.view({eye:[0,5,0],pitch:0,yaw:0,zoom},1280,720), drawn=[];
    geometry.campus([],v.eye,0,m=>drawn.push(m),render.detailPlane(v,height,mirror));
    return drawn;
  }
  const far=draw(1,720),close=draw(3,720);
  assert.equal(far.length,1);
  assert.equal(far[0].count/3,16);
  assert.equal(close.length,1);
  assert.equal(close[0].data,far[0].data);
  const triangles=data=>Array.from({length:data.length/30},(_,i)=>Array.from(data.slice(i*30,i*30+30)).join(","));
  assert.deepEqual(close.flatMap(m=>triangles(m.data.subarray(m.first*10,(m.first+m.count)*10))).sort(),triangles(new Float32Array(original.data)).sort());
  assert.equal(draw(3,180,-1)[0].count,far[0].count);
});

test("a collapsed first triangle at a glass dome pole retains the surviving normal",()=>{
  const mesh=new Mesh(),apex=[0,2,0];
  mesh.quad([-1,1,0],apex,apex,[0,1,1],0x78b2b6,8);
  const n=mesh.data.slice(33,36);
  assert.ok(Math.abs(Math.hypot(...n)-1)<1e-8);
});

test("wall occlusion retains a doorway, its silhouette and geometry in front",()=>{
  const spatial=vm.runInContext("LakeSpatial",context);
  const panel=(left,right)=>({points:[[left,-8,-10],[right,-8,-10],[right,8,-10],[left,8,-10]]});
  const v=render.view({eye:[0,0,0],pitch:0,yaw:0},1266,585);
  const hidden=spatial.occlusion([panel(-15,-2),panel(2,15)],v);
  const box=(x,z,r=.25)=>({min:[x-r,-.2,z-r],max:[x+r,.2,z+r]});
  assert.equal(hidden(box(15,-25)),true);
  assert.equal(hidden(box(0,-25)),false);
  assert.equal(hidden(box(5,-25,1.5)),false);
  assert.equal(hidden(box(3,-5)),false);
});

test("a cached occlusion mask covers small turns from the same eye only",()=>{
  const spatial=vm.runInContext("LakeSpatial",context);
  const camera={eye:[0,3,0],pitch:0,yaw:0};
  const view=()=>render.view(camera,1266,585),v=view();
  const mask={...v,fx:v.fx*.88,fy:v.fy*.88,near:v.near*1.35};
  camera.yaw=.03;
  assert.equal(spatial.coversView(mask,view()),true);
  camera.yaw=.7;
  assert.equal(spatial.coversView(mask,view()),false);
  camera.yaw=0;camera.eye[2]+=.05;
  assert.equal(spatial.coversView(mask,view()),false);
});

test("distant groups and their independently culled children reference the same vertex ranges",()=>{
  const spatial=vm.runInContext("LakeSpatial",context);
  const cell=(i,count)=>({key:i+",0",min:[i*48,0,0],max:[i*48+1,1,1],
    data:new Float32Array(count*10).fill(10+i),baseCount:count});
  const a=cell(0,6),b=cell(1,9);
  a.distant=new Float32Array(30).fill(5);
  const [g]=spatial.uploadSolids([a,b],data=>({count:data.length/10,data}));
  const far=g.cells[0].far.source;
  assert.equal(far.count,12);
  assert.equal(g.cells[1].mesh.first,3);
  assert.equal(g.cells[1].mesh.source,far);
  assert.equal(g.cells[0].mesh.source.data,a.data);
  assert.deepEqual(Array.from(far.data),[...a.distant,...b.data]);
});

test("three plant levels share poses, decrease in cost and fit the rotated cell bounds",()=>{
  const spatial=vm.runInContext("LakeSpatial",context);
  const pose=[100,8,45,.83,2.6,7,1.3,0x749857];
  for(const kind of ["reed","grove","stand","broad","cypress","shrub","sapling","city","pixel","pixelLight","willow","pine"]){
    const {groups,data}=spatial.plants([{kind,pose},{kind,pose}]),group=groups[0],cell=group.cells[0];
    assert.equal(data.length,16);
    assert.equal(cell.count,2);
    assert.ok(group.near.length>group.mid.length && group.mid.length>group.far.length,kind);
    assert.equal(group.far.length===0,kind==="reed");
    for(const src of [group.near,group.mid,group.far])for(let i=0;i<src.length;i+=10){
      assert.ok(src[i+9]<0,kind);
      const x=src[i]*pose[4],z=src[i+2]*pose[6],c=Math.cos(pose[3]),s=Math.sin(pose[3]);
      const p=[pose[0]+c*x-s*z,pose[1]+pose[5]*src[i+1],pose[2]+s*x+c*z];
      assert.ok(p.every((v,k)=>v>=cell.min[k]-1e-6 && v<=cell.max[k]+1e-6));
    }
  }
});

test("park trees use all levels in both worlds, with separate real and virtual replacements",()=>{
  const spatial=vm.runInContext("LakeSpatial",context);
  const pose=[0,0,-5,0,1,1,1,0x749857];
  const plants=spatial.plants([{kind:"broad",pose},{kind:"city",pose,realOnly:true},{kind:"reed",pose}]);
  const virtualTrees=spatial.plants([{kind:"pixel",pose}],undefined,3);
  const geo=render.upload({solid:[],canopy:[],distantCanopy:[],occluders:[],plants,virtualTrees,
    water:{data:[]},train:{data:[]}},data=>({data,count:data.length/10}));
  const [broad,city,reed]=plants.groups,[pixel]=virtualTrees.groups;
  const tier=render.controller("WebGL 2","high",false).tier;
  const draw=(z,glasses,range=100,shadow=false,removedParts)=>{
    const cam={eye:[0,1,z],yaw:0,pitch:0,glasses,far:500,removedParts};
    geo.updateRegions(cam,tier,false);
    const calls=[];
    geo.campus([],cam.eye,range,()=>{},null,{glasses,view:shadow?null:render.view({...cam,glasses:false},960,540),
      drawPlants:(mesh,first,count)=>calls.push([first,count,mesh.data])});
    return calls;
  };
  for(const glasses of [false,true]){
    for(const [z,level,reedLevel] of [[0,"near","near"],[10,"near","mid"],[30,"mid"],[100,"far"]]){
      const calls=draw(z,glasses);
      assert.equal(calls.length,reedLevel?3:2);
      const expected=[[0,broad[level]],glasses?[3,pixel[level]]:[1,city[level]]];
      if(reedLevel)expected.push([2,reed[reedLevel]]);
      for(const [index,data] of expected){
        const call=calls.find(([first])=>first===index);
        assert.equal(call[1],1);
        assert.equal(call[2],data);
      }
    }
    for(const calls of [draw(0,glasses,0),draw(0,glasses,100,true)]){
      assert.equal(calls.length,2);
      assert.equal(calls[0][2],broad.far);
      assert.equal(calls[1][2],glasses?pixel.far:city.far);
    }
    assert.deepEqual(draw(30,glasses,100,false,new Set([Mesh.partKey("t",0,-5)])),[]);
  }
  assert.equal(draw(30,false,200)[0][2],broad.near,"higher quality extends the near pass");
  assert.equal(geo.instanceData.length,32);
});

test("separate station crowns follow their trunk without removing neighbouring shrubs",()=>{
  const mesh=new Mesh(48,true);
  mesh.partition=true;
  mesh.plants=[];
  const crown=x=>mesh.ellipsoid(x,1,0,.4,.4,.4,0x617945,5);
  const endTree=mesh.beginTree(2,0);
  mesh.beam([2,0,0],[2,1,0],.086,0x675644);
  crown(1.5);crown(2.5);endTree();
  assert.equal(mesh.details.cells.size,0,"slender trunks stay visible with their crowns");
  assert.equal(mesh.cells.size>0,true);
  crown(3);
  const {groups}=vm.runInContext("LakeSpatial",context).plants(mesh.plants);
  const [owned,free]=groups[0].cells;
  assert.deepEqual(Array.from(owned.parts),[Mesh.partKey("t",2,0),Mesh.partKey("t",2,0)]);
  assert.equal(free.parts,undefined);
  assert.equal(free.count,1);
});

test("district depth keeps the original instance offset and follows the park's tree and reed levels",async()=>{
  const T=await import("../activities/monster-rise/assets/three.module.js");
  const {createPlantDepth}=await import("../activities/cf-trial/plant-depth.js");
  const spatial=vm.runInContext("LakeSpatial",context);
  const pose=[0,0,-5,0,1,1,1,0x749857];
  const plants=spatial.plants([{kind:"sapling",pose:[0,0,-80,...pose.slice(3)]},{kind:"sapling",pose},{kind:"reed",pose}]);
  const [tree]=plants.groups;
  tree.cells=tree.cells.filter(cell=>cell.first===1);
  const camera=new T.PerspectiveCamera(60,1,.1,300),scene=new T.Scene(),material=new T.MeshBasicMaterial();
  const levels=new Map();
  const depth=createPlantDepth(scene,plants,material,data=>{
    const geometry=new T.BufferGeometry();
    levels.set(data,geometry);
    return geometry;
  });
  const [sapling,reed]=scene.children;
  try{
    assert.equal(sapling.instanceMatrix.array[14],-5);
    for(const [z,level,reeds] of [[0,"near",true],[30,"mid",false],[100,"far",false],[0,"near",true]]){
      camera.position.z=z;
      camera.updateMatrixWorld();
      depth.update(camera,100);
      assert.equal(sapling.visible,true);
      assert.equal(sapling.geometry,levels.get(tree[level]));
      assert.equal(reed.visible,reeds);
    }
    depth.update(camera,100,2);
    assert.equal(sapling.visible,false);
  }finally{
    depth.dispose();
    for(const geometry of levels.values())geometry.dispose();
    material.dispose();
  }
  assert.equal(scene.children.length,0);
});

test("distant paving joins straight strips but retains gaps, color boundaries and raised edges",()=>{
  const mesh=new Mesh(),spatial=vm.runInContext("LakeSpatial",context);
  for(let i=0;i<32;i++){
    if(i===8)continue;
    const x=i*2,y=i>=24?1:0,color=i<16?0x336644:0xbbaa88;
    mesh.quad([x,y,0],[x,y,2],[x+2,y,2],[x+2,y,0],color,6,[0,1,0]);
  }
  const data=new Float32Array(mesh.data);
  const cell={key:"0,0",data,min:[0,0,0],max:[64,1,2],baseCount:data.length/10};
  spatial.distantSolids([cell],128);
  assert.equal(cell.distant.length/30,8);
  const spans=[];
  for(let i=0;i<cell.distant.length;i+=60){
    spans.push([cell.distant[i],cell.distant[i+50],cell.distant[i+1]]);
  }
  assert.deepEqual(spans,[[0,16,0],[18,32,0],[32,48,0],[48,64,1]]);
  assert.equal(cell.data.length/30,62);
});

test("far draws skip clipped children while batching consecutive visible ranges",()=>{
  const solid=new Mesh(48,true);
  // Keep the small cells separate by adding a near-only face to each.
  for(const [x,z] of [[2,-10],[52,-60],[100,-10],[146,-10]]){
    for(const mesh of [solid,solid.details])mesh.tri([x,0,z],[x+1,0,z],[x,1,z],0xffffff);
  }
  const scene=render.prepare({solid,canopy:new Mesh(64),distantCanopy:new Mesh(64),water:new Mesh(),train:new Mesh()});
  const g=render.upload(scene,d=>({count:d.length/10}));
  const calls=[];
  g.campus([[0,0,1,20]],[0,0,0],100,m=>calls.push([m.first,m.count]),undefined,{farPlane:[0,0,1,-100]});
  assert.deepEqual(calls,[[0,3],[6,6]]);
  calls.length=0;
  g.campus([[0,0,1,20]],[0,0,0],100,m=>calls.push([m.first,m.count]));
  assert.deepEqual(calls,[[0,6],[12,12]]);
});

test("campus daylight preserves diagonal banks, roof horizons and interpolation at strip boundaries",()=>{
  const field=vm.runInContext("LakeDistrictLight",context), roof=new Mesh(64);
  roof.quad([40,18,100],[40,18,130],[75,18,130],[75,18,100],0xffffff,3,[0,1,0]);
  const chunks=Array.from(roof.cells.values(),c=>({...c,data:c.data.subarray(0,c.used)}));
  const bank=[[11.5,75.5],[71.5,135.5],[11.5,135.5]];
  // This bank runs through the last real column of the western strip.
  const seamBank=[[-261.5,-100],[-261.5,-50],[-280,-50]];
  const data=field.bake(chunks,[bank,seamBank]), [w,d,h]=field.size;
  const columns=w-2, layers=13;
  const packed=(strip,x,z,layer,channel)=>data[4*(((strip*layers+layer)*d+z)*w+x)+channel];
  const sample=(x,z,layer,channel)=>{
    const column=x+256;
    return packed(Math.floor(column/columns),1+column%columns,z+108,layer,channel);
  };
  assert.equal(data.length,w*d*h*4);
  assert.ok(sample(19,24,0,0)<sample(19,24,layers-1,0),"more sky is visible above the roof");
  assert.ok(sample(19,24,0,1)<128,"a roof to the east leaves the western sky more open");
  assert.equal(sample(15,15,0,3),0,"shore passes through this probe centre");
  assert.ok(Math.abs(sample(15,14,0,3)*16/255-3/Math.SQRT2)<.04);
  assert.equal(sample(15,14,0,3),sample(15,14,layers-1,3));
  assert.equal(sample(0,0,layers-1,0),255);
  assert.equal(packed(0,w-2,67,0,3),0);
  assert.ok(Math.abs(packed(1,1,67,0,3)*16/255-3)<.04);
  for(let strip=0;strip<2;strip++) for(let k=0;k<layers;k++) for(let z=0;z<d;z++) for(let ch=0;ch<4;ch++){
    assert.equal(packed(strip,w-1,z,k,ch),packed(strip+1,1,z,k,ch));
    assert.equal(packed(strip+1,0,z,k,ch),packed(strip,w-2,z,k,ch));
  }
});

test("ground camera near plane stays within wall collision clearance and scales up at altitude",()=>{
  const walk=render.view({eye:[0,4,0],yaw:0,pitch:0},1920,1080);
  const walkCorner=walk.near*Math.hypot(1,1/walk.fx,1/walk.fy);
  assert.ok(walkCorner<.35,`walk near plane corner ${walkCorner} should stay inside 0.35m wall clearance`);

  const cf=render.view({eye:[0,4,0],yaw:0,pitch:0,zoom:.89,near:.12},2560,1080);
  const cfCorner=cf.near*Math.hypot(1,1/cf.fx,1/cf.fy);
  assert.ok(cfCorner<.24,`cf-trial near plane corner ${cfCorner} should stay inside wall clearance`);
  assert.equal(render.viewChanged(walk,{...walk,near:.12}),true);

  const aerial=render.view({eye:[0,160,0],yaw:0,pitch:-.5},1920,1080);
  assert.ok(aerial.near>10);
});
