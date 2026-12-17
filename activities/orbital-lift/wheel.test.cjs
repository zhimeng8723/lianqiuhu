const test=require('node:test');
const assert=require('node:assert/strict');
const {Scene,Raycaster,Vector3}=require('../floor-battle/vendor/three.module.min.js');
const {newWatch,walk,jumpDeck,interact,nearbySystem,galleryPose}=require('./watch.js');
const {durationSec,journey}=require('./flight.js');
const {createStation}=require('./station.js');
const {createWheelDeck}=require('./wheel-deck.js');
const {lapM,radiusM,axisY,bearingM,deckM,serviceM,rideSec,sectorM,gravityAt,gravity,omegaRad,rotationAt,
  boardWheel,leaveWheel,berthAt,canBoard,jumpWheel,halfWidthM,eyeM,spokes}=require('./wheel.js');
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,`${a} differs from ${b}`);

test('observation deck has weight, clears the round lock and leads to the lift through the garden',()=>{
  const p=newWatch();
  walk(p,0,1,.1,1);
  close(p.heightM,eyeM);
  jumpDeck(p);
  walk(p,0,0,.5);
  assert.ok(p.heightM>eyeM);
  boardWheel(p);
  assert.equal(p.wheel,null);
  // The initial forward momentum carries the jumper into the window rail.
  // Let the boots touch down before walking back through the lock.
  walk(p,0,0,1);
  assert.ok(p.x<0 && p.z===-2.97 && p.heightM===eyeM);
  walk(p,1,0,-p.x/3.25);
  walk(p,0,-1,2.6);
  assert.ok(p.z>5 && p.z<8);
  walk(p,0,-1,(10-p.z)/3.25);
  walk(p,1,0,3/3.25);
  walk(p,0,-1,4/3.25);
  walk(p,1,0,25/3.25);
  close(p.x,28);
  const eye=galleryPose(85,p).eye;
  assert.equal(nearbySystem(p).key,'wheel');
  assert.equal(interact(p),'wheel');
  boardWheel(p);
  galleryPose(85,p).eye.forEach((v,i)=>close(v,eye[i]));
  assert.equal(p.wheel.direction,1);
  assert.equal(nearbySystem(p),undefined);
});

test('centrifugal acceleration, station rotation and both cameras share a single reference frame',t=>{
  close(gravityAt(0),0);
  close(gravityAt(radiusM/2),gravity/2);
  close(gravityAt(radiusM),gravity);
  close(rotationAt(83)-rotationAt(81),2*omegaRad);
  const p=newWatch(),scene=new Scene(),station=createStation(scene);
  t.after(()=>station.dispose());
  const shell=scene.getObjectByName('Rotating habitats');
  boardWheel(p);
  close(p.wheel.radiusM,deckM);
  let prev=0;
  for(let i=0;i<10;i++){
    walk(p,1,1,rideSec/10);
    assert.ok(gravityAt(p.wheel.radiusM)>=prev);
    prev=gravityAt(p.wheel.radiusM);
    close(p.wheel.arcM,0);close(p.wheel.crossM,0);
  }
  close(prev,gravity);
  walk(p,0,0,.01);
  for(const time of [82,485,92,88]){
    walk(p,1,1,5);
    const pose=galleryPose(time,p),[x,y,z]=pose.eye;
    station.update({...journey(time),pose});
    assert.equal(shell.visible,false);
    close(pose.azimuth,shell.rotation.y+pose.room.angleRad);
    close(Math.hypot(x,z),radiusM-eyeM);
    close(y,axisY+halfWidthM);
    const eye=new Vector3(...pose.room.eye).applyAxisAngle(new Vector3(1,0,0),-Math.PI/2)
      .applyAxisAngle(new Vector3(0,1,0),shell.rotation.y);
    close(eye.x,x);close(eye.y+axisY,y);close(eye.z,z);
  }
  station.update(journey(durationSec));
  assert.equal(shell.visible,true);
});

test('axis, bearing and service loop are reachable in both directions from all spokes',()=>{
  const p=newWatch();
  for(let i=0;i<spokes;i++){
    p.berth=i;
    for(const r of [0,bearingM,serviceM,radiusM,serviceM,bearingM,0,deckM]){
      boardWheel(p,r);
      const w=p.wheel;
      walk(p,0,1,w.durationSec/2);
      boardWheel(p,deckM);
      assert.equal(w.targetM,r);
      walk(p,0,0,w.durationSec/2);
      if(r===deckM){
        assert.equal(p.wheel,null);
        assert.equal(p.berth,i);
      }else if(!r){
        const [x,y,z]=galleryPose(120,p).eye;
        close(x,0);close(y,axisY);close(z,0);
        walk(p,1,1,4,1);
        assert.ok(w.sideM>0 && w.crossM>0 && w.radiusM<eyeM);
      }else{
        close(w.radiusM,r);
        assert.equal(w.direction,0);
        walk(p,0,1,Math.PI*r/8/3.8);
        assert.ok(!canBoard(w));
        walk(p,0,-1,Math.PI*r/8/3.8);
        assert.ok(canBoard(w));
        assert.equal(berthAt(w),i);
      }
    }
  }
});

test('all eight berths support a round trip without losing the original cabin or its equipment',()=>{
  const p=Object.assign(newWatch(),{x:3,z:14,yaw:1.24,pitch:.28});
  p.systems.rescued=true;
  for(let i=0;i<spokes;i++){
    boardWheel(p);
    walk(p,0,0,rideSec);
    assert.equal(berthAt(p.wheel),i);
    walk(p,0,1,sectorM/24,0,true);
    assert.ok(!canBoard(p.wheel));
    leaveWheel(p);
    assert.equal(p.wheel.direction,0);
    walk(p,0,1,sectorM/24,0,true);
    assert.ok(canBoard(p.wheel));
    leaveWheel(p);
    walk(p,0,0,p.wheel.durationSec);
    assert.equal(p.wheel,null);
    assert.equal(p.berth,(i+1)%spokes);
    assert.deepEqual([p.x,p.z,p.yaw,p.pitch,p.systems.rescued],[3,14,1.24,.28,true]);
  }
  boardWheel(p);walk(p,0,0,rideSec);
  walk(p,0,-1,lapM/3.8*2+.5);
  close(p.wheel.arcM,lapM-1.9);
  assert.ok(canBoard(p.wheel));
  leaveWheel(p);walk(p,0,0,p.wheel.durationSec);
  assert.equal(p.berth,0);
});

test('free trajectory leads a stationary takeoff and depends on running direction, not frame rate',()=>{
  function jump(forward,step){
    const p=newWatch();
    boardWheel(p);walk(p,0,0,rideSec);
    const w=p.wheel;
    walk(p,0,forward,.1);
    const arc=w.arcM;
    jumpWheel(w);
    const t=w.jump.landSec;
    walk(p,0,0,t/2);
    assert.ok(w.radiusM<radiusM-.4 && !canBoard(w));
    while(w.jump)walk(p,0,0,step);
    close(w.radiusM,radiusM);
    return {t,arc:w.arcM-arc};
  }
  const rest=jump(0,.01);
  assert.ok(rest.arc>0);
  close(rest.arc,jump(0,1).arc);
  assert.ok(jump(1,.04).t<rest.t && jump(-1,.04).t>rest.t);
});

test('curved tread is continuous under every berth and seam, moving platform clears the way and resources dispose',t=>{
  const previous=global.document;
  global.document={createElement:()=>({getContext:()=>({fillText(){},fillRect(){}})})};
  t.after(()=>{global.document=previous;});
  const scene=new Scene(),deck=createWheelDeck(scene),p=newWatch(),resources=new Set();
  boardWheel(p);walk(p,0,0,rideSec);
  deck.update(p.wheel);
  const car=scene.getObjectByName('辐条升降舱');
  assert.equal(car.visible,false);
  scene.updateMatrixWorld();
  const meshes=[];
  scene.traverse(o=>{
    if(!o.isMesh)return;
    for(const item of [o.geometry,o.material,o.material.map,o.isInstancedMesh?o:null])if(item)resources.add(item);
    if(o.parent!==car)meshes.push(o);
  });
  const ray=new Raycaster();
  for(const r of [bearingM,serviceM]){
    const ring=Object.assign({},p.wheel,{floorM:r,radiusM:r});
    for(let j=0;j<spokes*4;j++){
      ring.arcM=j*sectorM/4;
      deck.update(ring);
      scene.updateMatrixWorld();
      const {room}=galleryPose(95,{...p,wheel:ring}),origin=new Vector3(...room.eye);
      const active=meshes.filter(mesh=>mesh.parent.visible && mesh.parent.parent?.visible!==false);
      ray.set(origin,origin.clone().normalize());ray.far=2.1;
      const floor=ray.intersectObjects(active,false)[0];
      assert.ok(floor && Math.abs(floor.distance-eyeM)<.09,`floor at r=${r}, sample ${j}`);
      ray.set(origin,new Vector3(Math.cos(room.angleRad),Math.sin(room.angleRad),0));ray.far=6;
      assert.equal(ray.intersectObjects(active,false).length,0,`track at r=${r}, sample ${j}`);
    }
  }
  deck.update(p.wheel);scene.updateMatrixWorld();
  for(let i=0;i<spokes*2;i++){
    p.wheel.arcM=i*sectorM/2;
    const {room}=galleryPose(90,p),origin=new Vector3(...room.eye);
    ray.set(origin,origin.clone().normalize());ray.far=2.1;
    const floor=ray.intersectObjects(meshes,false)[0];
    assert.ok(floor && Math.abs(floor.distance-eyeM)<.09);
    ray.set(origin,new Vector3(Math.cos(room.angleRad),Math.sin(room.angleRad),0));ray.far=8;
    assert.equal(ray.intersectObjects(meshes,false).length,0);
  }
  // Only the lift in transit should open a port in the pressure glazing.
  p.wheel.arcM=sectorM*5;
  walk(p,0,1,.4);
  leaveWheel(p);
  const w=p.wheel;
  function roofHits(){
    deck.update(w);scene.updateMatrixWorld();
    const panes=[];
    scene.traverseVisible(m=>{
      if(m.isMesh && m.parent!==car && m.material.transparent)panes.push(m);
    });
    return Array.from({length:spokes},(_,i)=>{
      const a=i*sectorM/radiusM+.003;
      const out=new Vector3(Math.sin(a),-Math.cos(a),0);
      ray.set(out.clone().multiplyScalar(radiusM-eyeM),out.negate());ray.far=6;
      return ray.intersectObjects(panes,false).length>0;
    });
  }
  assert.ok(roofHits().every(Boolean));
  assert.equal(car.visible,false);
  walk(p,0,0,w.alignSec+1);
  assert.deepEqual(roofHits(),Array.from({length:spokes},(_,i)=>i!==5));
  assert.equal(car.visible,true);
  walk(p,0,0,w.travelSec/2);
  assert.ok(roofHits().every(Boolean));
  for(const item of resources)item.addEventListener('dispose',()=>resources.delete(item));
  deck.dispose();
  assert.equal(resources.size,0);
  assert.equal(scene.children.length,0);
});
