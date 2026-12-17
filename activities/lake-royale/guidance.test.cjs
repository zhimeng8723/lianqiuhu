const test=require('node:test');
const assert=require('node:assert/strict');

test('map taps invert the same letterboxed projection at every map resolution',async()=>{
  const {mapFrame,mapPoint}=await import('./guidance.js');
  const {renderProfile}=await import('./render-budget.js');
  const bounds={minX:-807,maxX:807,minZ:-294,maxZ:294};
  for(const level of ['low','balanced','high','ray']) {
    const w=renderProfile(level).mapPixels,h=Math.round(w/2.25);
    const frame=mapFrame(bounds,w,h);
    for(const [x,z] of [[0,0],[-342,40],[402,-165]]) {
      assert.deepEqual(mapPoint(bounds,w,h,.5+(x-frame.x)*frame.scale/w,.5+(z-frame.z)*frame.scale/h),{x,z});
    }
    assert.equal(mapPoint(bounds,w,h,.5,.01),null);
  }
});

test('drop guidance clamps the closest approach to takeoff and route end',async()=>{
  const {closestPass}=await import('./guidance.js');
  const route={from:[100,20],to:[-110,20]};
  assert.deepEqual(closestPass(route,{x:0,z:90},150),{x:0,z:20,seconds:5});
  assert.deepEqual(closestPass(route,{x:-200,z:20},300),{x:-110,z:20,seconds:1});
  assert.deepEqual(closestPass(route,{x:180,z:3},120),{x:100,z:20,seconds:-2});
});

test('guidance respects claimed supplies, personal pins, shrinking and spectating',async()=>{
  const {navigationTarget}=await import('./guidance.js');
  const {GROUND,WAITING,ABOARD}=await import('./flight.js');
  const {GUN}=await import('./loot.js');
  const p={stage:GROUND,x:0,z:0,hp:100,weapons:[0,0]};
  const zone={x:50,z:0,radius:80,nextX:60,nextZ:0,next:20};
  const loot=[{type:GUN,x:10,z:0},{type:GUN,x:20,z:0}];
  const pin={x:50,z:10}, target=mark=>navigationTarget(p,zone,mark,loot,[1]);
  assert.equal(target().x,20);
  assert.equal(target(pin).kind,'pin');
  zone.shrinking=true;
  assert.equal(target().kind,'safe');
  assert.equal(target(pin).kind,'pin');
  zone.radius=40;
  const escape=target(pin);
  assert.equal(escape.kind,'safe');
  assert.ok(Math.abs(escape.x-40)<1e-6 && escape.z===0);
  p.stage=WAITING; assert.equal(target(pin),null);
  p.stage=ABOARD; assert.equal(target(pin).kind,'pin');
  p.hp=0; assert.equal(target(pin),null);
});

test('the waypoint uses the camera projection and stays visible at either edge',async()=>{
  const {projectMarker}=await import('./guidance.js');
  const view={eye:[0,1,0],right:[1,0,0],up:[0,1,0],forward:[0,0,-1],fx:1,fy:2};
  assert.deepEqual(projectMarker(view,{x:0,y:3,z:-10}),{left:50,top:30,side:0});
  assert.equal(projectMarker(view,{x:-9,y:0,z:10}).side,-1);
  assert.equal(projectMarker(view,{x:9,y:0,z:-1}).side,1);
});
