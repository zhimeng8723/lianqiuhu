const test=require('node:test');
const assert=require('node:assert/strict');
const {Scene,Raycaster,Vector3}=require('../floor-battle/vendor/three.module.min.js');
const {createGallery}=require('./gallery.js');

test('deck openings are clear at eye height and replay releases the shared geometry and maps',async t=>{
  const previous={document:global.document,Image:global.Image};
  const labels=[];
  const ctx={
    fillRect(){},fillText(text){labels.push(text);},strokeRect(){},beginPath(){},arc(){},ellipse(){},stroke(){},fill(){},
    moveTo(){},lineTo(){},translate(){},save(){},restore(){},createLinearGradient(){return {addColorStop(){}};}
  };
  global.document={createElement:()=>({getContext:()=>ctx})};
  global.Image=class {removeAttribute(){}};
  t.after(()=>Object.assign(global,previous));
  const scene=new Scene(),deck=createGallery(scene),resources=new Set();
  for(const name of ['供能','通信','观测'])assert.ok(labels.includes(name));
  assert.equal(labels.filter(text=>text==='运行正常').length,3);
  assert.ok(!labels.includes('待启动'));
  const collect=o=>[o.geometry,o.material,o.material?.map,o.isInstancedMesh?o:null].filter(Boolean);
  const hull=()=>scene.getObjectByName('modular-airframe-bullet');
  assert.equal(hull(),undefined);
  deck.update(1,80,{},[0,1.74,25]);
  await import('./thunder-wing/modular-airframes.js');
  assert.ok(hull()?.userData.combatHullBatched);
  const fleet=['bullet','missile','laser'].map(id=>scene.getObjectByName('modular-airframe-'+id));
  for(const selected of fleet){
    deck.update(1,81,{fighter:selected.userData.type},[3.6,1.74,29.4]);
    assert.deepEqual(fleet.map(model=>model.visible),fleet.map(model=>model===selected));
  }
  scene.traverse(o=>collect(o).forEach(resource=>resources.add(resource)));
  for(const resource of resources)resource.addEventListener('dispose',()=>resources.delete(resource));
  deck.update(1,80,{},[0,1.74,-.98]);
  scene.updateMatrixWorld();
  const ray=new Raycaster();
  function passage(x,z,u,v){
    const direction=new Vector3(u-x,0,v-z);
    ray.far=direction.length();
    ray.set(new Vector3(x,1.74,z),direction.normalize());
    const hits=ray.intersectObjects(scene.children).filter(hit=>!hit.object.material.transparent);
    assert.equal(hits.length,0,`obstruction between (${x},${z}) and (${u},${v})`);
  }
  passage(0,0,0,11);
  passage(0,17,0,28);
  for(const side of [-1,1]){
    passage(side*3,14,side*14,14);
    passage(side*17,18,side*17,28);
    passage(side*17,28,0,28);
  }
  for(const timeSec of [85,86,87,88,89,77,80]){
    deck.update(1,timeSec,{spin:true,grow:true,shades:true,rescued:true},[17,1.74,14]);
    scene.traverse(o=>collect(o).forEach(resource=>assert.ok(resources.has(resource))));
  }
  deck.dispose();
  assert.equal(resources.size,0);
  assert.equal(scene.children.length,0);
});
