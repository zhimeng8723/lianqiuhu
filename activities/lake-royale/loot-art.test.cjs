const test=require('node:test');
const assert=require('node:assert/strict');

test('low quality loads nearby grid cells on either side of zero and updates only active instances',async()=>{
  const T=await import('../monster-rise/assets/three.module.js');
  const {createLootArt}=await import('./loot-art.js');
  const {MED}=await import('./loot.js');
  const scene=new T.Scene(), art=createLootArt(scene,{heightAt:()=>0},[],90);
  const loot=[-140,-90,50,91,190].map(x=>({x,z:-1,type:MED}));
  const draw=(x,mask=0)=>art.update(loot,[mask],[],0,x,-1);
  try {
    draw(0);
    const meds=scene.children.find(mesh=>mesh.isInstancedMesh && mesh.count===2);
    assert.equal(meds.instanceMatrix.updateRange.count,32);
    draw(-100,2); assert.equal(meds.count,1);
    assert.equal(meds.instanceMatrix.array[12],-140);
    draw(280); assert.equal(meds.count,1);
    assert.equal(meds.instanceMatrix.array[12],190);
    draw(290); assert.equal(meds.visible,false);
  } finally {art.dispose();}
});

test('loot meshes use the floor and hide collected supplies without leaving old batch instances',async()=>{
  const [T,{createLootArt},{AMMO,DROP,GUN,MED},{ELIMINATED}]=await Promise.all([
    import('../monster-rise/assets/three.module.js'),import('./loot-art.js'),import('./loot.js'),import('./flight.js')
  ]);
  const scene=new T.Scene(), gun=new T.BoxGeometry(.2,.2,1);
  const art=createLootArt(scene,{heightAt:()=>2},[null,{geometry:gun}]);
  const loot=[{x:0,z:0,type:GUN,value:1},{x:2,z:0,y:4,type:MED,value:1},{x:20,z:0,type:DROP,tick:300}];
  const drops=[{x:3,z:0,y:6,type:AMMO,value:2,id:1}];
  const players=[{stage:ELIMINATED,x:6,y:3,z:0,yaw:0,weapons:[0,0],reserve:[0,0,0],meds:1}];
  const visibleMeshes=()=>scene.children.filter(object=>object.isInstancedMesh && object.count);
  const draw=(tick,taken=0,focus=0)=>art.update(loot,new Uint8Array([taken]),drops,tick,focus,focus,players);
  const matrix=new T.Matrix4();
  const visibleItems=()=>visibleMeshes().filter(mesh=>!mesh.material.transparent).map(mesh=>{
    mesh.getMatrixAt(0,matrix);
    return Math.round(matrix.elements[13]);
  }).sort((a,b)=>a-b);

  draw(199);
  const crate=scene.children.find(object=>object.isGroup);
  assert.equal(crate.visible,false);
  assert.deepEqual(visibleItems(),[2,3,4,6]);
  assert.equal(visibleMeshes().find(mesh=>mesh.material.transparent).count,3);

  const smoke=scene.children.find(mesh=>mesh.geometry?.getAttribute('phase'));
  for(const [age,count] of [[-10,0],[200,1],[5999,1],[6000,0],[Infinity,0]]) {
    art.update(loot,new Uint8Array(1),drops,199,0,0,players,()=>age);
    assert.equal(smoke.count,count);
    assert.equal(visibleItems().includes(3),age>=0);
  }

  draw(250);
  assert.equal(crate.visible,true);
  assert.equal(crate.children[1].visible,true);
  assert.equal(crate.children[2].visible,false);
  assert.equal(crate.position.y,44.5);

  draw(300,0b001);
  assert.deepEqual(visibleItems(),[3,4,6]);
  assert.equal(crate.children[1].visible,false);
  assert.equal(crate.children[2].visible,true);
  assert.equal(crate.position.y,2);

  draw(301,0b101,Infinity);
  assert.equal(crate.visible,false);
  assert.equal(visibleMeshes().length,0);

  art.update(loot.slice(0,2),new Uint8Array(1),[],0,0,0);
  assert.equal(scene.children.includes(crate),false);
  assert.deepEqual(visibleItems(),[2,4]);

  art.dispose(); gun.dispose();
  assert.equal(scene.children.length,0);
});
