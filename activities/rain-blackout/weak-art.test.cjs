const test = require('node:test');
const assert = require('node:assert/strict');

test('weakpoint art follows rotated hit spheres, changes on freeze and releases its batches', async () => {
  const T = await import('../monster-rise/assets/three.module.js');
  const { createWeakArt } = await import('./weak-art.js');
  const { weakPoint } = await import('./weakness.js');
  const scene = new T.Scene(), art = createWeakArt(scene);
  const enemies = [
    {id:1,kind:'bastion',hp:180,x:3,y:0,z:4,yaw:-1.3,broken:0},
    {id:2,kind:'wraith',hp:95,x:2,y:2,z:-3,yaw:.41,bound:0},
    {id:3,kind:'guard',hp:95,x:5,y:0,z:-6,yaw:0}
  ];
  const g = {stage:'play',worldTime:1,freeze:0,enemies};
  art.update(g);
  const iris = scene.getObjectByName('弱点');
  const matrix = new T.Matrix4(), color = new T.Color();
  assert.equal(iris.count,2);
  for (const [i,e] of enemies.slice(0,2).entries()) {
    iris.getMatrixAt(i,matrix);
    iris.getColorAt(i,color);
    const point = weakPoint(g,e);
    assert.ok(new T.Vector3().setFromMatrixPosition(matrix).distanceTo(point)<1e-5);
    assert.ok(Math.abs(matrix.elements[0]-point.radius)<1e-5);
    assert.ok(color.g<1);
  }
  const batches = [...scene.children[0].children];
  const released = new Set();
  for (const mesh of batches) for (const r of [mesh,mesh.geometry,mesh.material]) {
    r.addEventListener('dispose',()=>released.add(r));
  }
  g.freeze=90;
  art.update(g);
  for(let i=0;i<2;i++){
    iris.getColorAt(i,color);
    assert.ok(color.g>1);
  }
  g.freeze=0;
  enemies[0].broken=25;
  enemies[1].hp=0;
  g.worldTime+=.3;
  art.update(g);
  assert.equal(iris.count,1);
  iris.getColorAt(0,color);
  assert.ok(color.g>1);
  assert.equal(scene.getObjectByName('相位翼').count,0);
  g.stage='outro';
  art.update(g);
  assert.ok(batches.every(mesh=>!mesh.visible));
  art.dispose();
  art.dispose();
  assert.equal(released.size,batches.length*3);
  assert.equal(scene.children.length,0);
});
