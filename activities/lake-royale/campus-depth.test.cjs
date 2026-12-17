const test=require('node:test');
const assert=require('node:assert/strict');

test('aerial depth uses the distant terrain and traces the original geometry',async()=>{
  const {createCampusDepth}=await import('./campus-depth.js');
  const {PerspectiveCamera,Scene,Vector3}=await import('../monster-rise/assets/three.module.js');
  const scene=new Scene(), camera=new PerspectiveCamera(66,1,.78,3400);
  const data=(...vertices)=>Float32Array.from(vertices.flatMap(position=>[...position,0,0,0,0,0,0,0]));
  const farVertices=[[8,-1,-150],[10,-1,-150],[9,1,-150]];
  const cell={min:[-1,-1,-150],max:[10,1,-150],baseCount:6,distant:data(...farVertices),
    data:data(...farVertices,[-1,-1,-150],[1,-1,-150],[0,1,-150])};
  const depth=createCampusDepth(scene,{solid:[cell],canopy:[],distantCanopy:[],plants:{groups:[]},water:{data:[]}});
  const mesh=scene.children[0].children[0];
  try {
    depth.update(camera,0,[0,0,1,110],50);
    assert.equal(mesh.visible,false);
    assert.equal(depth.trace(new Vector3(),new Vector3(0,0,-1),100),null);
    assert.equal(mesh.geometry.attributes.position,undefined,'hidden cells are not packed');
    depth.update(camera,0,[0,0,1,110]);
    assert.equal(mesh.visible,true);
    assert.equal(mesh.geometry.attributes.position.count,3);
    assert.equal(mesh.geometry.attributes.position.array.length,9,'only XYZ reaches the depth buffer');
    assert.equal(depth.trace(new Vector3(),new Vector3(0,0,-1),200).distance,150);
    assert.equal(mesh.geometry.attributes.position.count,3);

    camera.far=160; camera.updateProjectionMatrix();
    depth.update(camera,190);
    assert.equal(mesh.geometry.attributes.position.count,6);
    camera.far=80; camera.updateProjectionMatrix();
    depth.update(camera,190);
    assert.equal(mesh.visible,false);
  } finally {depth.dispose();}
});

test('plant depth shares the campus LOD selector, skips distant reeds and reuses each mesh',async()=>{
  const {createCampusDepth}=await import('./campus-depth.js');
  const {PerspectiveCamera,Scene}=await import('../monster-rise/assets/three.module.js');
  const scene=new Scene(), camera=new PerspectiveCamera(66,1,.1,200);
  const cell=first=>({first,count:1,min:[-1,-1,-12],max:[1,1,-8]});
  const levelAt=(d2,range)=>d2<(range/2)**2?'near':d2<range**2?'mid':'far';
  const plants={data:new Float32Array([-.5,0,-10,0,1,1,1,0, .5,0,-10,0,1,1,1,0]),groups:[
    {kind:'broad',cells:[cell(0)],levelAt,
      near:new Float32Array(90),mid:new Float32Array(60),far:new Float32Array(30)},
    {kind:'reed',cells:[cell(1)],levelAt:(d2,range)=>d2<range**2?'mid':null,
      near:new Float32Array(60),mid:new Float32Array(30),far:new Float32Array(0)}
  ]};
  const depth=createCampusDepth(scene,{solid:[],canopy:[],distantCanopy:[],plants,water:{data:[]}});
  const [tree,reed]=scene.children[0].children;
  try {
    depth.update(camera,20,undefined,7);
    assert.equal(tree.visible,false);
    assert.equal(tree.geometry.attributes.position,undefined);
    depth.update(camera,20);
    const near=tree.geometry, poses=tree.instanceMatrix;
    assert.equal(near.attributes.position.count,9,'the nearest box edge is 8 units away');
    assert.equal(reed.geometry.attributes.position.count,3);
    camera.position.z=2;
    depth.update(camera,20);
    const mid=tree.geometry;
    assert.equal(mid.attributes.position.count,6);
    camera.position.z=12;
    depth.update(camera,20);
    const far=tree.geometry;
    assert.equal(far.attributes.position.count,3);
    assert.equal(reed.visible,false);
    camera.position.z=0;
    depth.update(camera,0);
    assert.equal(tree.geometry,far);
    assert.equal(reed.visible,false);
    depth.update(camera,12);
    assert.equal(tree.geometry,mid);
    assert.equal(reed.visible,true);
    depth.update(camera,20);
    assert.equal(tree.geometry,near);
    assert.equal(tree.instanceMatrix,poses);
    assert.equal(poses.array[12],-.5);
    assert.equal(reed.instanceMatrix.array[12],.5);
  } finally {depth.dispose();}
});
