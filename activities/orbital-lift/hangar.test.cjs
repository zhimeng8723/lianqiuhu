const test=require('node:test');
const assert=require('node:assert/strict');
const deckThree=require('../floor-battle/vendor/three.module.min.js');
const {Scene}=deckThree;
const {arrival,atRampExit,berths,berthPoint,nearbyBerth,canStand,eyeHeight,walkHangar}=require('./hangar-plan.js');
const {launchPose,launchCamera,launchSec}=require('./wing-flight.js');
const {buildShips}=require('./hangar-ships.js');
const {hangarLift,rampDoor,stationPoint,launchGate}=require('./hangar-port.js');
const {buildHangarShell}=require('./hangar-shell.js');
const {buildOrbit,combatOrbit}=require('./hangar-orbit.js');
const combatThree=require('./thunder-wing/assets/three/build/three.module.js');
const {createSpaceEnvironment}=require('./thunder-wing/space-environment.js');

test('the ramp returns to the fixed 33 m corridor only while facing the door',()=>{
  const p=arrival();
  assert.deepEqual(stationPoint(rampDoor.x,rampDoor.y,rampDoor.z),[hangarLift.x,hangarLift.y,hangarLift.z]);
  assert.equal(atRampExit(p),false);
  p.yawRad=Math.PI;
  assert.equal(atRampExit(p),true);
  walkHangar(p,0,-1,2);
  assert.equal(atRampExit(p),false);
});

test('the entry ramp leads to all three boarding zones on foot',()=>{
  assert.equal(nearbyBerth(arrival()),undefined);
  assert.equal(eyeHeight(arrival().z),5.65);
  assert.equal(eyeHeight(26),3.65);
  assert.equal(eyeHeight(0),1.65);
  const routes={
    bullet:[[-11,17],[-11,12]],
    missile:[[-11,17],[-24,17],[-24,4]],
    laser:[[-11,17],[-14,17],[-14,-18],[29,-18],[29,-11]]
  };
  for(const [id,route] of Object.entries(routes)){
    const p=arrival();
    for(const [x,z] of route){
      p.yawRad=Math.atan2(p.x-x,p.z-z);
      walkHangar(p,0,1,Math.hypot(p.x-x,p.z-z)/6);
      assert.ok(Math.hypot(p.x-x,p.z-z)<1e-6,id+' approach blocked');
    }
    assert.equal(nearbyBerth(p)?.id,id);
  }
});

test('diagonal movement is normalized and long sprint steps stop at rails and hull walls',()=>{
  const ramp={...arrival(),yawRad:0};
  walkHangar(ramp,1,0,4,true);
  assert.ok(ramp.x>=-6.81 && ramp.x<=-6.6);
  const p={x:0,z:-20,yawRad:0};
  walkHangar(p,1,1,1,false);
  assert.ok(Math.abs(Math.hypot(p.x,p.z+20)-6)<1e-6);
  walkHangar(p,0,1,4,true);
  assert.ok(p.z>=-38 && p.z<=-37.79);
});

test('wings, fuselage, stairs and consoles collide in each rotated berth without blocking interaction',()=>{
  for(const b of berths){
    for(const [x,z] of [[0,0],[0,7],[b.span-.25,3],[-b.span+.25,3],[3.1,-4.5],[7.25,5.8]]){
      const p=berthPoint(b,x,z);
      assert.equal(canStand(p.x,p.z),false,b.id+' obstacle at '+[x,z]);
    }
    for(const [x,z] of [[0,9],[6.25,-4.5],[6,6.7]]){
      const p=berthPoint(b,x,z);
      assert.ok(canStand(p.x,p.z));
      assert.equal(nearbyBerth(p),b);
    }
    const p={...berthPoint(b,0,9),yawRad:b.yawRad};
    walkHangar(p,0,1,2,true);
    const localZ=(p.x-b.x)*b.sin+(p.z-b.z)*b.cos;
    assert.ok(localZ>8 && localZ<9 && canStand(p.x,p.z));
  }
});

const xyz=pose=>[pose.x,pose.y,pose.z];
const distance=(a,b)=>Math.hypot(...a.map((value,i)=>value-b[i]));
test('the three takeoffs start parked, retract stairs before rising and converge through the open gate',()=>{
  assert.deepEqual(berths.map(b=>b.id),['bullet','missile','laser']);
  for(const b of berths){
    const parked=launchPose(0,b),ready=launchPose(.7,b),gate=launchPose(4,b),end=launchPose(launchSec,b);
    assert.deepEqual(xyz(parked),[b.x,1.8,b.z]);
    assert.equal(parked.yawRad,b.yawRad);
    assert.deepEqual([parked.stairs,parked.gear,parked.thrust],[1,1,0]);
    assert.deepEqual([ready.stairs,ready.gear,ready.y],[0,1,parked.y]);
    assert.deepEqual(xyz(gate),[6,7,-48]);
    assert.equal(gate.gear,0);
    assert.equal(gate.thrust,1);
    assert.ok(end.travel>400 && Math.abs(end.rollRad)+Math.abs(end.pitchRad)<1e-6);
    assert.equal(end.clear,1);
  }
});

test('all departures and the tracking camera clear the exterior hatch and both fixed piers',()=>{
  const obstacles=[];
  buildHangarShell(null,{
    block(_,x,y,z,w,h,d){obstacles.push({x,y,z,w:w/2,h:h/2,d:d/2});},
    beam(_,a,b,r){
      const [x,y,z]=a.map((v,i)=>(v+b[i])/2);
      const [w,h,d]=a.map((v,i)=>Math.abs(v-b[i])/2+r);
      obstacles.push({x,y,z,w,h,d});
    }
  });
  const clear=([x,y,z],width,height,depth)=>!obstacles.some(o=>
    Math.abs(o.x-x)<o.w+width && Math.abs(o.y-y)<o.h+height && Math.abs(o.z-z)<o.d+depth);
  assert.deepEqual(stationPoint(launchGate.x,launchGate.height/2,launchGate.z),[19,36.5,-232]);
  assert.ok(!clear(stationPoint(launchGate.x+launchGate.width/2+1,8,launchGate.z),.1,.1,.1));
  for(const b of berths)for(let i=175;i<=launchSec*50;i++){
    const t=i/50,p=launchPose(t,b),camera=launchCamera(t,b,p);
    assert.ok(clear(stationPoint(...xyz(p)),b.span+1,3,9),b.id+' clearance at '+t);
    assert.ok(clear(stationPoint(...camera.eye),.2,.2,.2),b.id+' camera at '+t);
  }
});

test('continuous launch and tracking camera motion, including the shared path joins',()=>{
  for(const b of berths){
    let previous=launchPose(0,b),camera=launchCamera(0,b,previous);
    for(let i=1;i<=launchSec*100;i++){
      const t=i/100,p=launchPose(t,b),next=launchCamera(t,b,p);
      assert.ok(p.travel>=previous.travel && distance(xyz(p),xyz(previous))<1.3);
      for(const key of ['yawRad','pitchRad','rollRad'])assert.ok(Math.abs(p[key]-previous[key])<.08);
      assert.ok(distance(camera.eye,next.eye)<1.7 && distance(camera.target,next.target)<1.7);
      assert.ok(Math.abs(camera.fov-next.fov)<1 && Math.abs(camera.rollRad-next.rollRad)<.08);
      previous=p;camera=next;
    }
    const dt=.0001;
    for(const t of [1.65,4,5.5]){
      const before=launchPose(t-dt,b),at=launchPose(t,b),after=launchPose(t+dt,b);
      for(const axis of ['x','y','z']){
        const incoming=(at[axis]-before[axis])/dt,outgoing=(after[axis]-at[axis])/dt;
        assert.ok(Math.abs(incoming-outgoing)<.01,b.id+' velocity jump at '+t);
      }
    }
  }
});

test('refitting replaces only changed equipment and the selected model alone follows the sortie',()=>{
  const scene=new Scene(),fleet=buildShips(scene,berths);
  const plane=b=>scene.getObjectByName('hangar-'+b.id);
  for(const b of berths){
    const ship=plane(b),equipment=()=>ship.getObjectByName('hangar-equipment');
    let disposed=false;
    equipment().children.find(o=>o.isMesh).geometry.addEventListener('dispose',()=>{disposed=true;});
    fleet.equip(b.id,{engine:'afterburner'});
    const live=equipment();
    assert.ok(disposed);
    assert.equal(live.userData.loadout.engine,'afterburner');
    fleet.equip(b.id,live.userData.loadout);
    assert.ok(equipment()===live);
    const p=launchPose(4,b);
    fleet.update(4,b.id,p);
    assert.equal(ship.rotation.y,p.yawRad);
    assert.equal(ship.getObjectByName('afterburner-plume').visible,true);
    for(const other of berths){
      assert.deepEqual(plane(other).position.toArray(),other===b?xyz(p):[other.x,1.8,other.z]);
      assert.equal(scene.getObjectByName('Departure lane '+other.number).visible,other===b);
    }
    fleet.update(0,b.id,null);
    assert.deepEqual(ship.position.toArray(),[b.x,1.8,b.z]);
    assert.equal(ship.getObjectByName('afterburner-plume').visible,false);
  }
  fleet.dispose();
});

test('escorts change heading and altitude independently and engine glows track every hull',()=>{
  const orbit=buildOrbit(deckThree,new Scene());
  const [escorts,glows,carriers]=orbit.fleet.children;
  const snapshot=(mesh,i)=>new deckThree.Matrix4().fromArray(mesh.instanceMatrix.array,i*16);
  orbit.update(14,7);
  const a=snapshot(escorts,0),b=snapshot(carriers,0);
  orbit.update(15,8);
  const next=snapshot(escorts,0);
  assert.notEqual(a.elements[13],next.elements[13]);
  assert.notEqual(a.elements[0],next.elements[0]);
  assert.notEqual(a.elements[14]-next.elements[14],b.elements[14]-snapshot(carriers,0).elements[14]);
  assert.deepEqual(escorts.instanceMatrix.array,glows.instanceMatrix.array);
});

test('the first combat frame preserves the last camera rays and formation, including on retry',()=>{
  const deck=buildOrbit(deckThree,new Scene()),scene=new combatThree.Scene();
  const berth=berths[1],deckSec=5,pose=launchPose(launchSec,berth);
  const shot=launchCamera(launchSec,berth,pose);
  const env=createSpaceEnvironment({THREE:combatThree,scene,
    createBackdrop:(T,scene)=>combatOrbit(T,scene,berth,deckSec)});
  const sky=scene.getObjectByName('Orbital sunrise'),carrier=scene.getObjectByName('Carrier formation');
  assert.equal(scene.getObjectByName('cinematic-nebula-sky'),undefined);
  assert.equal(env.root.visible,false);
  const forward=new combatThree.Vector3(0,-.05,-1).normalize().applyEuler(sky.rotation);
  const direction=new combatThree.Vector3(...shot.target).sub(new combatThree.Vector3(...shot.eye)).normalize();
  assert.ok(forward.distanceTo(direction)<1e-6);
  deck.update(deckSec+launchSec,launchSec);
  scene.updateMatrixWorld(true);
  const lead=mesh=>new combatThree.Vector3().fromArray(mesh.instanceMatrix.array,2*16+12);
  const end=lead(deck.fleet.getObjectByName('Carrier formation')).sub(new combatThree.Vector3(...shot.eye));
  const start=lead(carrier).applyMatrix4(carrier.matrixWorld).sub(new combatThree.Vector3(0,3.4,9));
  assert.ok(end.distanceTo(start.applyEuler(sky.rotation))<1e-5);
  const initial=lead(carrier);
  env.update(.1,{speed:90,distance:9});
  assert.ok(lead(carrier).distanceTo(initial)>.1);
  assert.equal(env.root.visible,true);
  env.setQuality('low');
  assert.equal(sky.material.uniforms.linearTarget.value,false);
  env.setSector(1);
  assert.ok(lead(carrier).equals(initial));
  assert.equal(sky.material.uniforms.drift.value,0);
  env.dispose();
  assert.equal(scene.children.length,0);
});
