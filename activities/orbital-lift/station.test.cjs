const test=require('node:test');
const assert=require('node:assert/strict');
const {Scene,Box3,Matrix4,Raycaster,Vector3}=require('../floor-battle/vendor/three.module.min.js');
const {journey,rendezvousSec,lockedSec,dockEndSec,durationSec}=require('./flight.js');
const {createStation}=require('./station.js');
const {createGantry}=require('./gantry.js');

test('one visible point light transfers from the platform to the docking bridge without changing shader variants',()=>{
  const scene=new Scene(),base=createGantry(scene),station=createStation(scene);
  try{
    for(const t of [3,15,57,58,71,34,2]){
      const shot=journey(t),lights=[];
      base.update(t,shot.altitudeKm*1000);
      station.update(shot);
      scene.traverseVisible(o=>{if(o.isPointLight)lights.push(o);});
      assert.equal(lights.length,1);
      assert.equal(lights[0].intensity>0,t<dockEndSec || t>=rendezvousSec);
      if(t<dockEndSec)assert.equal(lights[0].position.y,-4-shot.altitudeKm*1000);
    }
  }finally{base.dispose();station.dispose();}
  assert.equal(scene.children.length,0);
});

test('guide shoes meet the four drive pads before the roof latches engage, even after seeking',t=>{
  const scene=new Scene(),terminal=createStation(scene);
  t.after(()=>terminal.dispose());
  const root=scene.getObjectByName('Orbital terminal'),drum=scene.getObjectByName('Rotating habitats');
  const bridge=scene.getObjectByName('Transfer bridge'),seal=scene.getObjectByName('Capture ring');
  const shoes=bridge.children.filter(o=>o.name.startsWith('Guide shoe'));
  const hooks=seal.children.filter(o=>o.name==='Structural latch');
  assert.equal(shoes.length,4);
  assert.equal(hooks.length,12);
  function sample(time){
    terminal.update(journey(time));
    scene.updateMatrixWorld();
    assert.equal(root.visible,time>=rendezvousSec);
    const gap=shoes.map(shoe=>{
      const {min,max}=new Box3().setFromObject(shoe);
      return Math.min(Math.abs(min.x),Math.abs(max.x))-7.24;
    });
    // Exclude the sliding claws, which reach under the flange after contact.
    const sealY=Math.min(...seal.children.filter(o=>o.isMesh&&!o.material.transparent)
      .map(o=>new Box3().setFromObject(o).min.y));
    const extension=hooks.map(hook=>hook.position.length());
    assert.ok(sealY>=2.43-1e-5 && gap.every(g=>g>=-1e-5));
    return {gap,sealY,extension,angle:drum.rotation.y};
  }
  const approaching=sample(70);
  assert.ok(approaching.gap.every(g=>g>0) && approaching.sealY>2.43);
  const captured=sample(72);
  assert.ok(captured.gap.every(g=>Math.abs(g)<1e-5));
  assert.ok(Math.abs(captured.sealY-2.43)<1e-5);
  assert.ok(captured.extension.every(d=>d>.3));
  const locked=sample(lockedSec);
  assert.ok(locked.extension.every(d=>d===0));
  assert.notEqual(locked.angle,captured.angle);
  terminal.update(journey(25));
  assert.equal(root.visible,false);
  assert.deepEqual(sample(70),approaching);
  assert.deepEqual(sample(lockedSec),locked);
});

test('the opening window revolves with its wing while the tether and freight deck stay fixed',t=>{
  const {galleryPose,newWatch}=require('./watch.js');
  const {rotationAt,omegaRad,axisY,deckM,eyeM}=require('./wheel.js');
  const {pad}=require('./deck-plan.js');
  const scene=new Scene(),terminal=createStation(scene),player=newWatch();
  t.after(()=>terminal.dispose());
  const wings=scene.getObjectByName('Xingcha deck'),rotor=scene.getObjectByName('Rotating habitats');
  const ray=new Raycaster(),bounds=new Box3(),transform=new Matrix4();
  for(const time of [durationSec-.2,durationSec,durationSec+Math.PI/2/omegaRad]){
    const pose=galleryPose(time,player);
    terminal.update({...journey(time),pose});
    scene.updateMatrixWorld();
    assert.equal(wings.rotation.y,rotationAt(time));
    assert.equal(pose.azimuth,rotor.rotation.y);
    assert.equal(wings.children[player.berth].visible,false);
    const eye=new Vector3(...pose.eye);
    const registered=new Vector3(-pad.x,pose.room.eye[2],deckM-eyeM)
      .applyMatrix4(wings.children[player.berth].matrixWorld);
    assert.ok(eye.distanceTo(registered)<1e-6);
    assert.ok(eye.y<axisY);
    const hull=[];
    scene.traverseVisible(o=>{
      if(!o.isInstancedMesh || o.material.transparent)return;
      hull.push(o);
      if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();
      for(let i=0;i<o.count;i++){
        o.getMatrixAt(i,transform);
        bounds.copy(o.geometry.boundingBox).applyMatrix4(transform.premultiply(o.matrixWorld));
        // Keep the entire swath below the revolving window clear.
        if(bounds.min.y<=27 && bounds.max.y>=0)assert.ok(bounds.max.z<=34);
      }
    });
    if(time<=durationSec){
      ray.set(eye,new Vector3(0,-1,0));
      assert.equal(ray.intersectObjects(hull,false).length,0);
    }
  }
  terminal.update(journey(durationSec));
  assert.ok(wings.children.every(wing=>wing.visible));
});

test('orbital terminal shares batches across frames and releases its own GPU resources',()=>{
  const scene=new Scene(),terminal=createStation(scene),resources=new Set();
  scene.traverse(o=>{
    if(!o.isMesh)return;
    for(const resource of [o,o.geometry,o.material,o.material.map])if(resource)resources.add(resource);
  });
  for(const resource of resources)resource.addEventListener('dispose',()=>resources.delete(resource));
  for(let i=58;i<=80;i++){
    terminal.update(journey(i));
    scene.traverse(o=>{if(o.isMesh)assert.ok(resources.has(o));});
  }
  terminal.dispose();
  assert.equal(resources.size,0);
  assert.equal(scene.children.length,0);
});
