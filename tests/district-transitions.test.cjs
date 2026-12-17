const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const test=require("node:test");
const vm=require("node:vm");

const context=vm.createContext({});
const read=file=>fs.readFileSync(path.join(__dirname,"..",file),"utf8");
for(const [,file] of read("index.html").matchAll(/<script defer src="\.\/([^"?]+)/g)){
  vm.runInContext(read(file),context,{filename:file});
  if(file==="assets/campus.js")break;
}
const {Campus,LakeRender}=vm.runInContext("({Campus,LakeRender})",context);
const fields=["hillView","inkView","cyberView","spring","pixelClouds","expoView","frontlineView","harborView"];
const pose=(eye,extra)=>({eye,yaw:0,pitch:0,glasses:true,...extra});
const at=(x,z,y=8,extra)=>{
  const [wx,wz]=Campus.mapPoint([x,z]);
  return pose([wx,y,wz],extra);
};
const view=camera=>LakeRender.view(camera,1280,720);

test("only the current district samples paths and submits animated scenery, including after a return",()=>{
  const Mesh=vm.runInContext("Lake3D.Mesh",context);
  const mesh=()=>new Mesh(24,true);
  const town={real:mesh(),sakuraBuildings:mesh(),pixel:mesh(),spring:mesh(),frontline:mesh(),
    ink:mesh(),cyber:mesh(),harbor:mesh(),expo:mesh()};
  const samples=[];
  for(const [zone,layer] of [["C",town.cyber],["F",town.expo]]){
    layer.motion={models:{[zone]:[]},at(timeS){samples.push([zone,timeS]);return [{model:zone}];}};
  }
  // Put all effects in the same cell as a static triangle, so distance cannot hide a leak.
  const tri=(layer,material)=>layer.tri([0,0,-4],[1,0,-4],[0,1,-4],0,material);
  tri(town.cyber,0);
  tri(town.cyber,Mesh.holoKoi);
  tri(town.expo,Mesh.expoSteam);
  tri(town.spring.details,Mesh.springPetal);
  const scene=LakeRender.prepare({town,solid:mesh(),canopy:mesh(),distantCanopy:mesh(),water:new Mesh(),train:new Mesh()});
  const uploads=[];
  const geo=LakeRender.upload(scene,(data,streamed)=>{
    if(streamed)uploads.push(data[9]);
    return {data,count:data.length/10,dispose(){}};
  });
  const tier=LakeRender.controller("WebGL 2","high",false).tier;
  const visitor={model:"visitor"};
  const frame=(timeS,orbitZone,options={})=>{
    const cam=pose([0,1,0],{orbitZone,...options});
    const zone=geo.updateRegions(cam,tier,false);
    const items=scene.townMotion.at(timeS,[visitor],cam,tier,zone);
    assert.equal(items.at(-1),visitor);
    const materials=[];
    geo.campus([],cam.eye,0,m=>materials.push(m.data[(m.first||0)*10+9]),null,{view:view(cam),glasses:cam.glasses});
    return [Array.from(items,o=>o.model).filter(model=>model==="C" || model==="F"),materials.sort((a,b)=>a-b)];
  };
  assert.deepEqual(frame(1,"C"),[["C"],[0,Mesh.holoKoi]]);
  const shadow=[];
  geo.campus([],[0,1,0],0,m=>shadow.push(m.count),null,{glasses:true});
  assert.deepEqual(shadow,[3],"cached shadows contain only the static triangle");
  assert.deepEqual(frame(2,"F"),[["F"],[0,Mesh.expoSteam]]);
  assert.deepEqual(frame(3,"H"),[[],[0]]);
  assert.deepEqual(uploads,[]);
  assert.deepEqual(frame(4,"D"),[[],[0,Mesh.springPetal]]);
  assert.deepEqual(uploads,[Mesh.springPetal]);
  assert.deepEqual(frame(5,"C"),[["C"],[0,Mesh.holoKoi]]);
  for(const options of [{district:"cf"},{race:true},{orbitalLift:true}])assert.deepEqual(frame(6,"F",options),[[],[0]]);
  assert.deepEqual(frame(7,"C",{glasses:false}),[[],[]]);
  assert.deepEqual(samples,[["C",1],["F",2],["C",5]]);
});

test("petal buffers follow the actual D crossing, independently of sky fades and secondary passes",()=>{
  const {Mesh}=vm.runInContext("Lake3D",context);
  const empty={data:new Float32Array(0)};
  const scene={solid:[],occluders:[],canopy:[],distantCanopy:[],plants:{...empty,groups:[]},
    water:empty,train:empty,town:{real:[],virtual:[],petalTrees:[]},townMotion:{}};
  const buffers=new Set();
  let uploads=0;
  const geo=LakeRender.upload(scene,(data,streamed)=>{
    if(!streamed)return {count:data.length/10};
    assert.equal(data[9],Mesh.springPetal);
    assert.ok(data.every(Number.isFinite));
    buffers.add(data);uploads++;
    return {count:data.length/10,dispose(){assert.ok(buffers.delete(data));}};
  });
  const blend=LakeRender.createDistrictBlend();
  const high=LakeRender.controller("WebGPU","high",false).tier;
  const low=LakeRender.controller("WebGL 2","low",true).tier;
  function frame(cam,tier=high,coarse=false,main=true){
    const camera={...cam,atmosphere:blend.sample(cam,1/60,"ride")};
    geo.updateRegions(camera,tier,coarse);
    let vertices=0;
    geo.campus([],cam.eye,tier.foliage,m=>{vertices+=m.count;},null,
      {view:main?view(camera):undefined,glasses:cam.glasses});
    return vertices;
  }
  const street=at(651,759,9.27),outside=at(887,854,3);
  assert.ok(view(outside).spring>0,"C's south gate shares D's sky");
  assert.equal(frame(outside),0);
  assert.equal(frame({...outside,orbitZone:"D"}),0);
  assert.equal(frame(street,high,false,false),0,"no upload for a reflection or shadow");
  assert.equal(uploads,0);
  const full=frame(street),initial=uploads;
  assert.ok(full>0 && initial>0 && initial<=9);
  assert.equal(frame(street,high,true),full*2/3);
  assert.equal(frame(street,low),full*2/3);
  assert.equal(frame({...street,yaw:2}),full);
  assert.equal(uploads,initial,"changing tier or turning reuses resident buffers");
  assert.equal(frame(street,high,false,false),0);
  for(const cam of [outside,at(1055,762),{...street,glasses:false},{...street,district:"cf"},
    {...street,orbitalLift:true},{...street,race:true},{...street,orbitZone:"C"}]){
    assert.equal(frame(cam),0);
    assert.equal(buffers.size,0);
    assert.equal(frame(street),full,"return immediately even when the previous sky persists");
  }
  for(const spot of Campus.stops){
    const [x,z]=spot.view;
    assert.equal(frame(pose([x,Campus.surface(x,z)+1.7,z]))>0,spot.id==="D",spot.id);
    assert.ok(buffers.size<=9);
  }
  assert.equal(frame(at(651,759,100)),0);
  assert.equal(frame(street),full);
  geo.releaseRegions();geo.releaseRegions();
  assert.equal(buffers.size,0);
});

test("all eight rail handovers keep the sky covered without abrupt changes or double strength",()=>{
  let previous;
  for(let offset=0;offset<Campus.railLength;offset+=.5){
    const [x,y,z]=Campus.trainPoint(offset+6.8).position;
    const v=view(pose([x,y+2.48,z],{pitch:-.035}));
    const weights=fields.map(k=>v[k]);
    const sum=weights.reduce((a,b)=>a+b);
    assert.ok(Math.abs(sum-1)<1e-6,`sky coverage ${sum} at ${offset} m`);
    for(const [i,value] of weights.entries()){
      assert.ok(value>=0 && value<=1);
      if(previous)assert.ok(Math.abs(value-previous[i])<.06,`${fields[i]} jumps at ${offset} m`);
    }
    previous=weights;
  }
  for(const stop of Campus.stops){
    const [x,z]=stop.view,camera=pose([x,8,z]);
    assert.equal(LakeRender.districtAt(camera),stop.id);
    assert.equal(view(camera)[fields[stop.id.charCodeAt(0)-65]],1,stop.id);
  }
});

test("the four open-water decks connect their two skies without pulling the train below into a third style",()=>{
  const bridges=Campus.bridges.filter(b=>b.skyZones);
  assert.deepEqual(Array.from(bridges,b=>b.skyZones),["DG","CG","EF","HA"]);
  for(const bridge of bridges){
    const [from,to]=[...bridge.skyZones].map(id=>fields[id.charCodeAt(0)-65]);
    let last=0;
    for(let i=0;i<=40;i++){
      const [x,z]=bridge.start.map((v,j)=>v+(bridge.end[j]-v)*i/40);
      const v=view(pose([x,Campus.bridgeDeckAt(x,z)+1.7,z]));
      assert.ok(Math.abs(v[from]+v[to]-1)<1e-6,bridge.name);
      assert.ok(v[to]>=last && v[to]-last<.05,bridge.name);
      last=v[to];
    }
    assert.equal(last,1);
  }
  let night=1;
  for(let distance=827;distance<884;distance++){
    const [x,y,z]=Campus.trainPoint(distance).position;
    const v=view(pose([x,y+2.48,z]));
    assert.ok(v.cyberView<=night+1e-6,`night returned at ${distance} m`);
    night=v.cyberView;
  }
});

test("crossing a shared boundary in either direction keeps both districts and the previous name at the midpoint",()=>{
  for(const [x,z,a,b] of [[1227.5,707,"C","B"],[527,390,"F","G"]]){
    const middle=at(x,z);
    assert.equal(LakeRender.districtAt(middle,a),a);
    assert.equal(LakeRender.districtAt(middle,b),b);
    assert.equal(LakeRender.districtAt(at(x-6,z),b),a);
    assert.equal(LakeRender.districtAt(at(x+6,z),a),b);
  }
  const overlap=view(at(910,665));
  assert.ok(overlap.cyberView>.3 && overlap.spring>.3);
  assert.ok(Math.abs(overlap.cyberView+overlap.spring-1)<1e-6);
});

test("camera pitch fades the ink wash without changing the current district",()=>{
  let previous=1;
  for(let i=0;i<=80;i++){
    const camera=at(1350,820,62,{pitch:-.08-i*.002});
    const v=view(camera);
    assert.ok(Math.abs(v.inkView-previous)<.08,`pitch ${camera.pitch}`);
    assert.equal(LakeRender.districtAt(camera),"B");
    previous=v.inkView;
  }
});

test("a tour smooths by elapsed time and keeps reflections updating after motion stops",()=>{
  const start=at(1350,665),end=at(993,763);
  function cross(fps,mode){
    const blend=LakeRender.createDistrictBlend();
    blend.sample(start,1/fps,mode);
    let atmosphere;
    for(let i=0;i<fps/5;i++)atmosphere=blend.sample(end,1/fps,mode);
    return view({...end,atmosphere});
  }
  const ride=cross(60,"ride"),walk=cross(60,"walk");
  assert.ok(ride.inkView>walk.inkView && walk.inkView>0);
  assert.ok(Math.abs(ride.inkView-cross(30,"ride").inkView)<1e-6);
  assert.ok(Math.abs(ride.inkView+ride.cyberView-1)<1e-6);
  for(const key of ["inkView","cyberView"])assert.ok(LakeRender.viewChanged({...ride,[key]:0},ride));
  assert.equal(view(end).cyberView,1,"unrelated cameras do not inherit the tour history");

  const blend=LakeRender.createDistrictBlend();
  const atmosphere=blend.sample(start,.05,"walk");
  for(const override of [{glasses:false},{district:"cf"}]){
    const camera={...end,atmosphere,...override};
    assert.equal(LakeRender.districtAt(camera),null);
    const v=view(camera);
    for(const k of fields)assert.equal(v[k],0);
  }
  assert.equal(blend.sample(end,.05,"ride").cyberView,1);
  blend.reset();
  assert.equal(blend.sample(start,.05,"ride").inkView,1);
});
