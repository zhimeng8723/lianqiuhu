const test=require('node:test');
const assert=require('node:assert/strict');
const {newWatch,walk,nearbySystem,interact,galleryPose}=require('./watch.js');
const {cabinAt,hub,drive,garden,bridge,gallery,flightSeat}=require('./deck-plan.js');
const {durationSec}=require('./flight.js');

function reach(p,x,z){
  const dx=x-p.x,dz=z-p.z;
  const dist=Math.hypot(dx,dz);
  walk(p,dx/dist,-dz/dist,dist/3.25);
  assert.ok(Math.hypot(p.x-x,p.z-z)<1e-6,`stopped at ${p.x},${p.z} on the way to ${x},${z}`);
}

for(const side of [-1,1])test('walk a complete loop from the gallery via '+(side>0?'garden':'power bay'),()=>{
  const p=newWatch();
  reach(p,0,10);
  assert.equal(cabinAt(p),hub);
  reach(p,side*3,10);
  reach(p,side*3,14);
  reach(p,side*14,14);
  assert.equal(cabinAt(p),side>0?garden:drive);
  const control=side>0?'grow':'spin';
  assert.equal(nearbySystem(p).key,control);
  interact(p);
  assert.ok(p.systems[control]);
  if(side<0)reach(p,-14,18);
  reach(p,side*17,p.z);
  reach(p,side*17,28);
  reach(p,0,28);
  assert.equal(cabinAt(p),bridge);
  reach(p,0,30);
  assert.equal(nearbySystem(p).key,'shades');
  interact(p);
  const room=galleryPose(durationSec,p).room;
  assert.ok(room.systems.shades && room.systems[control]);
  assert.deepEqual(room.eye,[p.x,1.74,p.z]);
  reach(p,0,18);
  reach(p,3,18);
  reach(p,3,10);
  reach(p,0,10);
  reach(p,0,0);
  assert.equal(cabinAt(p),gallery);
  assert.deepEqual(newWatch().systems,{grow:false,spin:false,shades:false});
});

test('large steps stop at bulkheads and equipment, sliding along a blocked axis',()=>{
  const p=newWatch();
  walk(p,0,-1,60);
  assert.equal(p.z,12.1);
  walk(p,1,-1,.4);
  assert.ok(p.x>.8);
  assert.equal(p.z,12.1);
  for(const [x,z,side,forward,key,limit] of [
    [3,1,0,-1,'z',3.6],[0,6,1,0,'x',1.05],[14,14,0,1,'z',13.12],
    [-12,14,-1,0,'x',-14.9],[0,28,0,-1,'z',30.44],[0,33,0,-1,'z',33.6]
  ]){
    Object.assign(p,{x,z});
    walk(p,side,forward,9);
    assert.equal(p[key],limit);
  }
});

test('equipment stays interactive inside the station, exterior view disables it',()=>{
  const p=Object.assign(newWatch(),{x:-14.5,z:14});
  interact(p);
  assert.ok(p.systems.spin);
  p.exterior=true;
  assert.equal(nearbySystem(p),undefined);
  interact(p);
  assert.ok(p.systems.spin);
  p.exterior=false;
  interact(p);
  assert.equal(p.systems.spin,false);
});

test('11.01 is reachable directly from the hub and only the nearest desk receives input',()=>{
  const p=newWatch();
  for(const [x,z] of [[0,10],[3,10],[3,17],[0,17],[0,28]])reach(p,x,z);
  assert.equal(nearbySystem(p),undefined);
  reach(p,0,30);
  interact(p);
  assert.ok(p.systems.shades);
  reach(p,1.7,30);
  assert.equal(nearbySystem(p).key,'shades');
  reach(p,1.9,30);
  assert.equal(nearbySystem(p).key,'thunder-wing');
  reach(p,flightSeat.x,30);
  const before=structuredClone(p);
  assert.equal(interact(p),'thunder-wing');
  assert.deepEqual(p,before);
  p.exterior=true;
  assert.equal(interact(p),undefined);
  p.exterior=false;
  p.systems.rescued=true;
  assert.equal(interact(p),'thunder-wing');
  assert.equal(galleryPose(durationSec,p).room.systems.rescued,true);
  reach(p,-3.6,30);
  interact(p);
  assert.equal(p.systems.shades,false);
});
