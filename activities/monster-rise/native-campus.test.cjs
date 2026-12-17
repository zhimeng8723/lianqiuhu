const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');

const context=vm.createContext({});
for(const name of ['renderer','spatial-lod','render-settings']){
  const file=path.join(__dirname,'../../assets',name+'.js');
  vm.runInContext(fs.readFileSync(file,'utf8'),context,{filename:file});
}
const {Lake3D,LakeRender,LakeSpatial}=vm.runInContext('({Lake3D,LakeRender,LakeSpatial})',context);
const partKey=Lake3D.Mesh.partKey;

test('nearby supply detail shares geometry and leaves the lower presets unchanged',async()=>{
  const T=await import('./assets/three.module.js');
  const {WorldBatch}=await import('./src/batches.js');
  const {createMonster}=await import('./src/models.js');
  const entities=['bush','crate','crate'].map((kind,id)=>({id,kind,state:0,x:id,y:0,z:0,yaw:0,version:1}));
  for(const level of ['low','balanced','high','ray']){
    const batch=new WorldBatch(new T.Scene(),entities,undefined,level);
    const detail=id=>batch.records.get(id).parts.find(p=>p.detail);
    const high=level==='high'||level==='ray';
    for(const e of entities)assert.equal(!!detail(e.id),high);
    if(high){
      assert.equal(detail(1).geometry,detail(2).geometry);
      assert.ok(detail(0).geometry.attributes.color.count>0);
    }
    assert.equal(createMonster(3,level).userData.body.children[0].material.flatShading,!high);
    batch.dispose();
  }
});

test('tree and building ownership follow the detail layer without changing adjacent cells',()=>{
  const mesh=new Lake3D.Mesh(48,true);
  mesh.partition=true;
  const block=partKey('b',7,5);
  mesh.setPart(block);
  const building=mesh.cell(7,5);
  assert.equal(mesh.details.cell(7,5).part,block);
  const endTree=mesh.beginTree(3,5,true);
  assert.equal(mesh.anchor.part,partKey('t',3,5));
  assert.equal(mesh.details.cell(3,5).part,mesh.anchor.part);
  endTree();
  assert.equal(mesh.anchor,undefined);
  assert.equal(mesh.cell(7,5),building);
  mesh.setPart(null);
  assert.notEqual(mesh.cell(7,5),building);
});

test('the live park and the overlay project the same camera through turns, zoom, height and resize',async()=>{
  const {NativeCampus}=await import('./src/native-campus.js');
  const {PerspectiveCamera,Vector3}=await import('./assets/three.module.js');
  const canvas={width:960,height:540},camera=new PerspectiveCamera(57,1,.1,500);
  const frames=[];
  const campus=new NativeCampus({draw(pose){
    const view=LakeRender.view({...pose,far:200},canvas.width,canvas.height);
    frames.push(view);
    return {...view,...canvas};
  }});
  for(const [width,height,fov,y] of [[960,540,57,2],[540,960,61,14],[1280,720,57,62]]){
    Object.assign(canvas,{width,height});
    camera.position.set(-3,y,5);
    camera.lookAt(7,2,-17);
    camera.fov=fov;camera.updateProjectionMatrix();
    campus.invalidate();campus.draw(camera,canvas,0);
    const v=frames.at(-1);
    assert.ok(camera.getWorldDirection(new Vector3()).distanceTo(new Vector3(...v.forward))<1e-10);
    assert.ok(Math.abs(camera.projectionMatrix.elements[0]-v.fx)<1e-10);
    assert.ok(Math.abs(camera.projectionMatrix.elements[5]-v.fy)<1e-10);
    assert.equal(camera.near,v.near);
    assert.equal(camera.far,200);
  }
  campus.draw(camera,canvas,.01);
  assert.equal(frames.length,3);
  camera.position.x+=.01;
  campus.draw(camera,canvas,.02);
  assert.equal(frames.length,4);
});

test('native owners hide on destruction, stay hidden through growth and return on restart',async()=>{
  const {NativeCampus}=await import('./src/native-campus.js');
  const tree={id:1,kind:'tree',x:-1.234,z:3.455,destroyed:false};
  const building={id:2,kind:'building',campusBuilding:0,x:2,z:3,destroyed:false};
  const treeKey=partKey('t',tree.x,tree.z),buildingKey=partKey('b',2,3);
  const campus=new NativeCampus({trees:new Set([treeKey]),partKey});
  const world={objects:[tree,building,{...tree,id:3,x:5}]};
  campus.reset(world);
  assert.equal(campus.owners.has(3),false);
  assert.equal(campus.removed,undefined);
  tree.destroyed=building.destroyed=true;
  campus.update([{type:'destroy',id:1},{type:'destroy',id:2}]);
  const first=campus.removed;
  assert.deepEqual(first,new Set([treeKey,buildingKey]));
  campus.update([{type:'regrowth',id:1}]);
  assert.equal(campus.removed,first);
  tree.destroyed=false;
  campus.update([{type:'regrowth',id:1}]);
  assert.deepEqual(campus.removed,new Set([buildingKey]));
  assert.ok(first.has(treeKey));
  building.destroyed=false;
  campus.reset(world);
  assert.equal(campus.removed,undefined);
});

test('a removal clips only its facade, virtual skin and tree from main and shadow passes',()=>{
  const building=partKey('b',1,-10),tree=partKey('t',1,-11);
  const cell=part=>({part,key:'0,-1',min:[0,0,-12],max:[2,3,-9],baseCount:3,data:new Float32Array(30)});
  const solid=LakeSpatial.mergeSparse([cell(building),cell()]);
  assert.equal(solid.length,2);
  const plants=LakeSpatial.plants([0,1,2].map(x=>({kind:'broad',pose:[x,0,-11,0,1,1,1,0]})));
  const scene={solid,plants,occluders:[],canopy:[],distantCanopy:[],town:{real:[],virtual:[cell(building),cell()]},
    water:{data:new Float32Array(0)},train:{data:new Float32Array(0)}};
  const geometry=LakeRender.upload(scene,data=>({count:data.length/10}));
  const camera={eye:[0,1,0],yaw:0,pitch:0,glasses:true,far:200};
  const v=LakeRender.view({...camera,glasses:false},960,540);
  const tier=LakeRender.controller('WebGL 2','high',false).tier;
  function draw(removedParts,shadow){
    geometry.updateRegions({...camera,removedParts},tier,false);
    let vertices=0;
    const runs=[];
    geometry.campus(shadow?[]:LakeRender.frustum(v),camera.eye,tier.foliage,m=>vertices+=m.count,undefined,
      {glasses:true,view:shadow?undefined:v,drawPlants:(mesh,first,n)=>runs.push([first,n])});
    return {vertices,runs};
  }
  const mask=new Set([building,tree]);
  for(const shadow of [false,true]){
    const normal=draw(undefined,shadow);
    assert.deepEqual(normal,{vertices:12,runs:[[0,3]]});
    assert.deepEqual(draw(mask,shadow),{vertices:6,runs:[[0,1],[2,1]]});
    assert.deepEqual(draw(undefined,shadow),normal);
  }
});
