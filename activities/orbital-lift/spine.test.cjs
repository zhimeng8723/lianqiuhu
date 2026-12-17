const test=require('node:test');
const assert=require('node:assert/strict');
const {Scene,Raycaster,Vector3}=require('../floor-battle/vendor/three.module.min.js');
const {cells,levels,destinations,shafts,pointAt,cellAt,enterSpine,exitSpine,sweepSpine,
  freightAngle,hubM,railM,levelAt,shaftAt,tau,driveStop,sealed,lockY,lockX,landingX,atDepartureGate,departureStopM}=require('./spine-plan.js');
const {newWatch,arriveAtDock,galleryPose,walk,nearbySystem,interact}=require('./watch.js');
const {hangarLift}=require('./hangar-port.js');
const {boardWheel,radiusM,sectorM,rideSec,canBoard}=require('./wheel.js');
const {createSpineDeck}=require('./spine-deck.js');
const {createStation}=require('./station.js');
const {journey}=require('./flight.js');
const {nearDoor,hitsDoor,beginPassage}=require('./airlock.js');

test('looking at the door from the centre gives it priority and both sides return to the original spoke',()=>{
  for(let i=0;i<8;i++){
    const p=Object.assign(newWatch(),{berth:i,yaw:1.2,pitch:.3});
    boardWheel(p,0);
    walk(p,0,0,p.wheel.durationSec);
    assert.ok(!nearDoor(p));
    p.yaw=0;
    assert.ok(hitsDoor(p) && nearDoor(p));
    assert.ok(!hitsDoor(p,1,0));
    // Aiming across the platform at the door still selects the door.
    p.wheel.crossM=2.5;
    assert.ok(hitsDoor(p) && nearDoor(p));
    p.wheel.crossM=0;
    beginPassage(p);
    walk(p,1,1,.4,1);
    assert.ok(p.passage.opening>0 && !p.spine);
    const active=p.passage;
    beginPassage(p);
    boardWheel(p,202);
    assert.equal(p.passage,active);
    walk(p,1,1,.3,1);
    assert.ok(p.spine && p.passage.fade===1);
    walk(p,1,1,.8,1);
    assert.ok(!p.passage && !shaftAt(p.spine));
    assert.equal(p.spine.x,landingX);
    assert.ok(nearDoor(p));
    fly(p.spine,hubM,0);
    assert.ok(!nearDoor(p));
    fly(p.spine,landingX,0);
    p.yaw=Math.PI/2;
    assert.ok(hitsDoor(p));
    beginPassage(p);
    walk(p,1,1,2,1);
    assert.equal(p.spine,null);
    assert.equal(p.wheel.floorM,0);
    assert.ok(p.wheel.crossM< -2.6 && nearDoor(p));
    assert.equal(p.wheel.arcM,i*sectorM);
    assert.equal(p.wheel.drift.vz,0);
    walk(p,0,1,1.3);
    assert.ok(!nearDoor(p));
    boardWheel(p,88);
    walk(p,0,0,p.wheel.durationSec);
    assert.equal(p.wheel,null);
    assert.deepEqual([p.berth,p.yaw,p.pitch],[i,1.2,.3]);
  }
});

test('the physical exit from a quick visit always goes to the axle, even when the visit began on the rim',()=>{
  const p=newWatch();
  boardWheel(p);
  walk(p,0,0,rideSec);
  p.wheel.arcM=sectorM*6+8;
  enterSpine(p,driveStop);
  assert.ok(nearDoor(p) && !shaftAt(p.spine));
  beginPassage(p);
  walk(p,0,0,2);
  assert.equal(p.wheel.floorM,0);
  assert.equal(p.berth,6);
  assert.ok(nearDoor(p));
});

test('quick travel offers only the three main stops, with no hidden shortcuts',()=>{
  assert.deepEqual(destinations.map(d=>[d.name,d.y]),[
    ['接驳环',33],['货运中枢',51],['转轴机房',94]
  ]);
  assert.equal(destinations[driveStop].y,lockY);
  const p=newWatch();
  for(const i of [-1,3,4,5,9])enterSpine(p,i);
  assert.equal(p.spine,null);
});

test('sealed service floors have neither shortcut entries nor openings from the central shaft',()=>{
  assert.deepEqual(levels.map(l=>l.y),[33,51,94,179]);
  for(const {y} of sealed){
    assert.ok(!levelAt(y) && !cellAt(0,y,hubM));
    assert.ok(!destinations.some(d=>d.y===y));
    if(y>shafts[0].high)continue;
    const f={x:0,y,z:hubM};
    sweepSpine(f,15,0,0);
    assert.ok(shaftAt(f));
  }
  const f={x:0,y:shafts[0].high,z:hubM};
  sweepSpine(f,0,30,0);
  assert.ok(f.y<181);
});

function fly(f,x,z,y=f.y){
  sweepSpine(f,x-f.x,y-f.y,z-f.z);
  assert.ok(Math.hypot(f.x-x,f.y-y,f.z-z)<1e-5,`at ${f.x},${f.y},${f.z} expected ${x},${y},${z}`);
}

test('enter from the screenshot position, browse every shortcut and resume at the same moving F berth',()=>{
  const p=newWatch();
  p.systems.rescued=true;
  boardWheel(p);
  enterSpine(p,1);
  assert.equal(p.spine,null);
  walk(p,0,0,rideSec);
  p.wheel.arcM=sectorM*5+8;
  assert.ok(!canBoard(p.wheel));
  const before=structuredClone(p);
  for(const [i,d] of destinations.entries()){
    enterSpine(p,i);
    const f=p.spine;
    assert.ok(shaftAt(f) || cellAt(f.x,f.y,f.z));
    const pose=galleryPose(110,p);
    assert.deepEqual(pose.eye,[d.x,d.y,d.z]);
    assert.deepEqual(pose,galleryPose(142,p));
    assert.equal(nearbySystem(p),undefined);
    assert.equal(interact(p),undefined);
    p.yaw+=.2;
    walk(p,1,1,.2,1);
    assert.notDeepEqual(galleryPose(142,p).eye,pose.eye);
  }
  exitSpine(p);
  assert.deepEqual(p,before);
  assert.notDeepEqual(galleryPose(110,p).eye,galleryPose(142,p).eye);
  assert.equal(newWatch().spine,null);
});

test('one continuous shaft connects the open collars and both lower transfer towers',()=>{
  const f={x:0,y:33,z:hubM};
  for(const {y} of [...levels,...levels.slice().reverse()]){
    if(y!==f.y)fly(f,0,hubM,y);
    assert.equal(levelAt(f.y).y,y);
    for(let i=1;i<=48;i++)fly(f,hubM*Math.sin(tau*i/48),hubM*Math.cos(tau*i/48));
  }
  for(const s of [-1,1]){
    for(let i=1;i<=12;i++)fly(f,s*hubM*Math.sin(tau*i/48),hubM*Math.cos(tau*i/48));
    fly(f,12.5*s,0);
    fly(f,12.5*s,0,1);
    sweepSpine(f,s*136,0,0);
    assert.ok(Math.abs(f.x-s*12.5)<1.45);
    fly(f,12.5*s,0);
    fly(f,12.5*s,0,33);
    fly(f,20*s,0);
    for(let i=11;i>=0;i--)fly(f,s*hubM*Math.sin(tau*i/48),hubM*Math.cos(tau*i/48));
  }
});

test('the elevator tube opens north to the boarding gate and south to the central shaft',()=>{
  const p=newWatch();
  arriveAtDock(p);
  const f=p.spine;
  assert.equal(cellAt(f.x,f.y,f.z).kind,'arrival');
  assert.ok(!atDepartureGate(f));
  walk(p,0,1,16,0,true);
  assert.ok(atDepartureGate(f));
  assert.ok(f.z>=hangarLift.z+departureStopM && f.z<hangarLift.z+departureStopM+.2);
  assert.ok(!atDepartureGate({...f,y:51}) && !atDepartureGate({...f,x:4}));
  fly(f,0,hubM);
  assert.ok(shaftAt(f) && !atDepartureGate(f));
  fly(f,0,hubM,51);
  enterSpine(p,driveStop);
  assert.ok(p.spine.fromLift);
  exitSpine(p);
  assert.deepEqual(p,newWatch());
});

test('all radial rooms are open, including tank pairs and long photovoltaic corridors',()=>{
  for(const c of cells.filter(c=>c.kind && c.kind!=='tower' && c.kind!=='lock')){
    const [x,z]=pointAt(c,0,c.lo-1.5),f={x,z,y:c.level.y};
    fly(f,...pointAt(c,0,c.hi-(c.kind==='departure'?departureStopM+.1:.95)));
    assert.equal(cellAt(f.x,f.y,f.z),c);
    if(c.kind!=='link' && !c.out){
      sweepSpine(f,c.sn*51,0,c.cs*51);
      assert.equal(cellAt(f.x,f.y,f.z),c);
    }
    fly(f,x,z);
  }
});

test('all cargo bridges join the correct two freight arcs, and the crane gaps stop drift',()=>{
  for(let i=0;i<8;i++){
    const a=freightAngle(i),f={x:20*Math.sin(a),y:51,z:20*Math.cos(a)};
    fly(f,railM*Math.sin(a),railM*Math.cos(a));
    fly(f,20*Math.sin(a),20*Math.cos(a));
  }
  for(const start of [3,27]){
    const f={x:railM*Math.sin(start*tau/48),z:railM*Math.cos(start*tau/48),y:51};
    for(let i=1;i<=18;i++){
      const a=(start+i)*tau/48;
      fly(f,railM*Math.sin(a),railM*Math.cos(a));
    }
    const a=(start+18)*tau/48;
    sweepSpine(f,25.5*Math.cos(a),0,-25.5*Math.sin(a));
    assert.ok(cellAt(f.x,f.y,f.z).right);
  }
});

test('the detailed fixed interior replaces opaque shells, has clear doorways and releases all resources',t=>{
  const old=global.document;
  global.document={createElement:()=>({getContext:()=>({fillRect(){},fillText(){}})})};
  t.after(()=>{global.document=old;});
  const scene=new Scene(),outside=new Scene(),deck=createSpineDeck(scene),station=createStation(outside);
  t.after(()=>station.dispose());
  const p=newWatch(),bridge=outside.getObjectByName('Transfer bridge');
  enterSpine(p,driveStop);
  station.update({...journey(112),pose:galleryPose(112,p)});
  assert.ok(!bridge.visible && outside.getObjectByName('Rotating habitats').visible);
  exitSpine(p);
  station.update({...journey(112),pose:galleryPose(112,p)});
  assert.ok(bridge.visible);
  scene.updateMatrixWorld();
  const resources=new Set(),ray=new Raycaster();
  scene.traverse(o=>{
    if(o.isMesh)for(const item of [o.isInstancedMesh?o:null,o.geometry,o.material,o.material.map])if(item)resources.add(item);
  });
  for(const item of resources)item.addEventListener('dispose',()=>resources.delete(item));
  function passage(x,y,z,dx,dy,dz,length){
    ray.set(new Vector3(x,y,z),new Vector3(dx,dy,dz));
    ray.far=length;
    const hits=ray.intersectObjects(scene.children);
    assert.equal(hits.length,0,`blocked at ${x},${y},${z} after ${hits[0]?.distance} m`);
  }
  for(const s of shafts)passage(s.x,s.low+.5,s.z,0,1,0,s.high-s.low-.5);
  passage(0,hangarLift.y,hubM,0,0,-1,hubM-hangarLift.z-.6);
  passage(lockX+.55,lockY,0,1,0,0,hubM-lockX);
  const door=scene.getObjectByName('双向气闸');
  const origin=new Vector3(landingX,lockY,0);
  ray.set(origin,new Vector3(-1,0,0));ray.far=8;
  const front=ray.intersectObject(door)[0].distance;
  deck.update({x:landingX,y:lockY,z:0},1);
  scene.updateMatrixWorld();
  const rear=ray.intersectObject(door)[0].distance;
  assert.ok(rear>front+3 && rear<7);
  deck.update({x:landingX,y:lockY,z:0},0);
  scene.updateMatrixWorld();
  assert.equal(ray.intersectObject(door)[0].distance,front);
  for(let i=0;i<8;i++){
    const a=freightAngle(i),x=Math.sin(a),z=Math.cos(a);
    passage(20*x,51,20*z,x,0,z,103);
  }
  for(const s of [-1,1])passage(s*20,179,0,s,0,0,325);
  for(const c of cells.filter(c=>c.kind && c.index===0)){
    const [x,z]=pointAt(c,0,c.lo-1.5);
    passage(x,c.level.y,z,c.sn,0,c.cs,c.hi-c.lo+.5);
  }
  deck.dispose();
  assert.equal(resources.size,0);
  assert.equal(scene.children.length,0);
})
