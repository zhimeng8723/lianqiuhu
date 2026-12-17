const test=require('node:test');
const assert=require('node:assert/strict');

test('a live campus is visible until the low cloud bank is fully opaque',async()=>{
  const {cloudTransition}=await import('./clouds.js');
  const start=cloudTransition(9),mid=cloudTransition(15),cover=cloudTransition(19);
  assert.equal(start.enter,0);
  assert.equal(mid.cover,0);
  assert.equal(mid.upper,0);
  assert.ok(cloudTransition(18).cover<1);
  assert.equal(cover.enter,1);
  assert.equal(cover.cover,1);
  assert.equal(cloudTransition(22).upper,1);
  let prior=cloudTransition(0);
  for(let t=9;t<=24;t+=.125){
    const next=cloudTransition(t);
    for(const k of ['enter','cover','upper'])assert.ok(prior[k]<=next[k] && next[k]<=1);
    prior=next;
  }
});

test('fog shares the ride pose and field of view while the live park is visible',async()=>{
  const {cloudLens}=await import('./clouds.js');
  const {journey}=await import('./flight.js');
  const {ridePose}=await import('./tracking.js');
  for(const aspect of [.5,1.6])for(let t=9;t<=19;t+=.25){
    const shot={...journey(t),pitchRad:-.14,yawRad:.26};
    const pose=ridePose(shot,aspect);
    const lens=cloudLens(shot,aspect);
    assert.ok(Math.abs(lens.pitchRad+pose.elevation)<1e-6);
    assert.ok(Math.abs(lens.yawRad+.51-pose.azimuth)<1e-6);
    assert.ok(Math.abs(lens.bankRad)<1e-6);
    assert.equal(lens.tanHalfFov,pose.tanHalfFov);
  }
});

test('the near cloud pass follows an off-centre camera until the orbital handoff',async()=>{
  const {cloudLens}=await import('./clouds.js');
  const pose={elevation:.2,azimuth:.7,bank:-.13,tanHalfFov:.53,x:.41,y:.58,eye:[1,2,3]};
  const shot={timeSec:16,altitudeKm:.93,pose};
  const lens=cloudLens(shot,1.5);
  assert.equal(lens.eye,pose.eye);
  assert.equal(lens.bankRad,pose.bank);
  assert.equal(lens.tanHalfFov,pose.tanHalfFov);
  assert.ok(Math.abs(lens.shiftX+.18)<1e-6);
  assert.ok(Math.abs(lens.shiftY+.16)<1e-6);
  const handoff=cloudLens({...shot,timeSec:32,altitudeKm:52},1.5);
  assert.equal(Math.hypot(handoff.shiftX,handoff.shiftY,handoff.bankRad),0);
});

test('cloud shutter travel follows speed, and acceleration increases the air flow',async()=>{
  const {cloudMotion}=await import('./clouds.js');
  const shot={timeSec:16,altitudeKm:.93,speedMps:240,accelerationMps2:40};
  const normal=cloudMotion(shot),fast=cloudMotion({...shot,speedMps:480});
  assert.equal(normal.distanceKm,.005);
  assert.equal(fast.distanceKm,.01);
  assert.ok(fast.shear>normal.shear && fast.opacity>normal.opacity);
  assert.ok(cloudMotion({...shot,accelerationMps2:0}).shear<normal.shear);
  assert.ok(cloudMotion({...shot,reducedMotion:true}).opacity<normal.opacity*.3);
  assert.equal(cloudMotion({...shot,speedMps:0}).distanceKm,0);
  assert.deepEqual(cloudMotion(shot),normal);
});

test('wisps stay translucent and clear above the two cloud layers',async()=>{
  const {cloudMotion}=await import('./clouds.js');
  const {journey}=await import('./flight.js');
  for(let t=0;t<=80;t+=.125){
    const shot=journey(t);
    const {opacity,distanceKm,shear}=cloudMotion(shot);
    assert.ok(opacity>=0 && opacity<=.33 && distanceKm>=0 && distanceKm<=.08);
    assert.ok(shear>=0 && shear<1);
    if(t<=9 || shot.altitudeKm>=11.7)assert.equal(opacity,0);
  }
  const opacity=altitudeKm=>cloudMotion({timeSec:23,altitudeKm,speedMps:1900}).opacity;
  assert.ok(opacity(3)>opacity(10) && opacity(10)>0);
  assert.equal(opacity(7.5),0);
});

test('clouds and orbital view share the tangent throughout the dissolve',async()=>{
  const {cloudLens}=await import('./clouds.js');
  const {journey}=await import('./flight.js');
  const {orbitalLens}=await import('./planet.js');
  let count=0;
  for(const aspect of [.5,1,16/9])for(let timeSec=32;timeSec<=36;timeSec+=.125){
    const shot=journey(timeSec);
    if(shot.planet<=0 || shot.planet>=1)continue;
    count++;
    const lens=cloudLens({...shot,pitchRad:.28,yawRad:-.37},aspect);
    const orbit=orbitalLens(shot.altitudeKm,aspect,timeSec);
    assert.ok(Math.abs(lens.pitchRad+Math.PI/2-orbit.tiltRad)<1e-6);
    assert.equal(lens.tanHalfFov,orbit.tanHalfFov);
    assert.ok(Math.abs(lens.yawRad)<1e-6);
  }
  assert.ok(count>=3);
});
