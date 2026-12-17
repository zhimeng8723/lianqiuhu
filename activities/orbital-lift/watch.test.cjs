const test=require('node:test');
const assert=require('node:assert/strict');
const {newWatch,arriveAtDock,walk,nearbySystem,interact,jumpDeck,transferSec,galleryPose,panorama}=require('./watch.js');
const {exitSpine}=require('./spine-plan.js');
const {durationSec,journey}=require('./flight.js');
const {ridePose}=require('./tracking.js');

test('transfer, skip and player handover all converge at the fixed elevator hatch',()=>{
  const player=newWatch();
  arriveAtDock(player);
  const shot=journey(durationSec),pose=ridePose(shot,16/9);
  assert.deepEqual(pose.eye,[0,33,0]);
  assert.equal(pose.room.spine.fromLift,true);
  assert.deepEqual(pose,ridePose({...shot,player},16/9));
  let prev=-Infinity;
  for(let t=transferSec;t<durationSec;t+=1/60){
    const frame=ridePose(journey(t),16/9);
    assert.ok(frame.room.spine && frame.eye[1]>=prev && frame.eye[1]<=33);
    prev=frame.eye[1];
  }
  assert.ok(Math.abs(prev-pose.eye[1])<.0002);
  exitSpine(player);
  assert.deepEqual(player,newWatch());
  assert.equal(galleryPose(durationSec,player).room.open,1);
  assert.equal(nearbySystem(player),undefined);
  const late=journey(260);
  assert.equal(late.stationDistanceM,0);
  assert.equal(late.lock,1);
});

test('walk in view space, clamp to deck and reset on a fresh ride',()=>{
  const p=newWatch(),start=p.z;
  walk(p,1,1,.5);
  assert.ok(Math.abs(Math.hypot(p.x,p.z-start)-1.625)<1e-6);
  p.yaw=Math.PI/2;
  walk(p,0,1,15);
  assert.equal(p.x,-7.7);
  walk(p,-1,0,15);
  assert.equal(p.z,3.6);
  walk(p,1,-1,15);
  assert.equal(p.x,7.7);
  assert.equal(p.z,-2.97);
  assert.equal(newWatch().z,start);
});

test('all three gallery displays are passive and preserve free look and movement',()=>{
  for(const x of [-6,0,6]){
    const player=newWatch();
    walk(player,Math.sign(x),0,Math.abs(x)/3.25);
    walk(player,0,1,2);
    assert.ok(Math.abs(player.x-x)<1e-6 && player.z===-2.97);
    assert.equal(nearbySystem(player),undefined);
    const before=structuredClone(player);
    assert.equal(interact(player),undefined);
    assert.deepEqual(player,before);
    const {room}=galleryPose(durationSec,player);
    assert.deepEqual([room.yaw,room.pitch],[player.yaw,player.pitch]);
    jumpDeck(player);
    walk(player,0,0,.1);
    assert.ok(player.heightM>before.heightM);
  }
});

test('exterior view pauses walking and keeps the camera clear of the station',()=>{
  const player=newWatch();
  player.exterior=true;
  const x=player.x;
  walk(player,1,0,1);
  assert.equal(player.x,x);
  for(const pitch of [-1.36,1.36]){
    player.pitch=pitch;
    const pose=panorama(player,16/9);
    assert.ok(pose.eye.every(Number.isFinite));
    assert.ok(Math.hypot(pose.eye[0],pose.eye[2])>70);
  }
});
