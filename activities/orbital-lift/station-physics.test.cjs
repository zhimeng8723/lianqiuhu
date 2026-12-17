const test=require('node:test');
const assert=require('node:assert/strict');
const {newWatch,walk,jumpDeck,passengerLoad,slowDrift,brake}=require('./watch.js');
const {pad}=require('./deck-plan.js');
const {boardWheel,jumpWheel,deckM,eyeM,stops,liftLoad,rideSec}=require('./wheel.js');
const {enterSpine,driveStop,hubM}=require('./spine-plan.js');
const {omegaRad,gravity,radiusM,gravityAt,speedOf}=require('./station-physics.js');

const close=(actual,expected,tol=1e-7)=>assert.ok(Math.abs(actual-expected)<tol,
  `${actual} differs from ${expected}`);
function arrive(p,r){
  boardWheel(p,r);
  walk(p,0,0,p.wheel.durationSec);
}

// Rotate the foot point back to the inertial frame independently of the
// simulation. A free body travels in a straight line here.
function world(x,y,t){
  const c=Math.cos(omegaRad*t),s=Math.sin(omegaRad*t);
  return [x*c-y*s,x*s+y*c];
}

test('the flat observation wing has a lateral load and preserves the launch velocity until touchdown',()=>{
  for(const side of [-1,0,1]){
    const p=newWatch();
    walk(p,side,.3,.1);
    const x=p.x-pad.x,z=p.z,v=p.vMps,vz=p.crossSpeed;
    close(passengerLoad(p),Math.hypot(gravityAt(x),gravityAt(deckM)+2*omegaRad*v));
    jumpDeck(p);
    for(let i=1;i<=5;i++){
      walk(p,-side,-1,.075,0,true);
      const t=i*.075;
      const [a,b]=world(p.x-pad.x,p.heightM-eyeM-deckM,t);
      close(a,x+(v+omegaRad*deckM)*t);
      close(b,-deckM+(2.48+omegaRad*x)*t);
      close(p.z,z+vz*t);
      close(passengerLoad(p),0);
    }
  }
});

test('off-axis jumps drift away from the spoke and the landing point is frame independent',()=>{
  function land(x,dt){
    const p=Object.assign(newWatch(),{x,z:x?pad.z:0});
    jumpDeck(p);
    for(let i=0;i<400 && p.jump;i++)walk(p,0,0,dt);
    assert.equal(p.jump,null);
    close(p.heightM,eyeM);
    return p.x-x;
  }
  assert.ok(land(0,.1)<-.5);
  assert.ok(land(pad.x,.1)>0);
  close(land(0,1/144),land(0,2));
});

test('prograde, transverse and retrograde runs on each circular track give distinct support loads',()=>{
  for(const {r} of stops.filter(s=>s.r && s.r!==deckM)){
    const p=newWatch();
    arrive(p,r);
    for(const direction of [1,0,-1]){
      walk(p,Number(!direction),direction,.1);
      close(passengerLoad(p),(omegaRad*r+3.8*direction)**2/r);
    }
    jumpWheel(p.wheel);
    walk(p,0,1,.1);
    close(passengerLoad(p),0);
    walk(p,0,0,8);
    close(passengerLoad(p),gravityAt(r));
  }
});

test('the fixed shaft permits coasting, controlled braking and independent wall contact',()=>{
  const p=newWatch();
  enterSpine(p,driveStop);
  const f=p.spine;
  f.x=0;f.z=hubM;
  const start=f.y;
  walk(p,0,0,1,1);
  close(f.vy,3);
  close(f.y,start+1.5);
  close(passengerLoad(p),3);
  const y=f.y;
  walk(p,0,0,1);
  close(f.y,y+3);
  close(passengerLoad(p),0);
  slowDrift(p);
  walk(p,0,0,.25);
  close(f.vy,1.5);
  close(passengerLoad(p),6);
  walk(p,0,0,.5);
  close(speedOf(f),0);
  const stopped=f.y;
  close(stopped,y+3+.75);
  walk(p,0,0,1);
  close(f.y,stopped);
  f.vx=8;f.vy=1;
  walk(p,0,0,.5);
  assert.ok(f.x>1.3 && f.x<=1.42);
  close(f.vx,0);
  close(f.vy,1);
  brake(p);
  close(speedOf(f),0);
});

test('suit burns and stopping distance are consistent across frame rates',()=>{
  for(const fps of [24,60,144]){
    const p=newWatch();
    enterSpine(p,driveStop);
    p.spine.x=0;p.spine.z=hubM;
    const y=p.spine.y;
    for(let i=0;i<fps*2;i++)walk(p,0,0,1/fps,1);
    close(p.spine.vy,4.5);
    close(p.spine.y-y,3*1.5**2/2+4.5*.5);
    const coastStart=p.spine.y;
    slowDrift(p);
    for(let i=0;i<fps;i++)walk(p,0,0,1/fps);
    close(p.spine.y-coastStart,4.5**2/12);
    close(speedOf(p.spine),0);
  }
});

test('drift at the rotating axle follows the inertial line even when crossing the axis',()=>{
  const p=newWatch();
  arrive(p,0);
  const w=p.wheel;
  walk(p,0,0,2);
  close(w.radiusM,eyeM);close(w.sideM,0);
  w.sideM=-1;
  w.drift.vx=1.5;
  for(let i=1;i<=8;i++){
    walk(p,0,0,.15);
    const t=i*.15,[x,y]=world(w.sideM,eyeM-w.radiusM,t);
    close(x,-1+1.5*t);
    close(y,-omegaRad*t);
    close(passengerLoad(p),0);
  }
  assert.ok(w.radiusM>eyeM && w.sideM>0);
});

test('a rotating bulkhead supplies a small sustained load after the passenger reaches it',()=>{
  const p=newWatch();
  arrive(p,0);
  p.wheel.sideM=4;
  walk(p,0,0,10);
  close(p.wheel.sideM,4);
  close(p.wheel.radiusM,eyeM);
  close(passengerLoad(p),gravityAt(4));
  walk(p,0,-1,.2);
  assert.ok(p.wheel.sideM<4);
  walk(p,0,0,.1);
  close(passengerLoad(p),0);
});

test('lift force matches the second derivative of the moving floor, including lateral and reversed loads',()=>{
  for(const [from,to] of [[0,48],[48,0],[88,radiusM],[radiusM,0]]){
    const p=newWatch();
    if(from!==deckM)arrive(p,from);
    boardWheel(p,to);
    const w=p.wheel;
    let reversed=false;
    const sample=sec=>{
      const q=structuredClone(p);
      walk(q,0,0,sec);
      return world(0,-q.wheel.radiusM,sec);
    };
    for(let i=1;i<20;i++){
      const t=w.durationSec*i/20,h=.001;
      const a=sample(t-h),b=sample(t),c=sample(t+h);
      const q=structuredClone(p);
      walk(q,0,0,t);
      const {down,side}=liftLoad(q.wheel);
      const [ax,ay]=world((a[0]-2*b[0]+c[0])/h**2,(a[1]-2*b[1]+c[1])/h**2,-t);
      close(side,-ax,1e-5);close(down,ay,1e-5);
      close(passengerLoad(q),Math.hypot(ax,ay),1e-5);
      assert.equal(Math.sign(side),-Math.sign(to-from));
      if(down<0)reversed=true;
      assert.ok(Math.abs(q.wheel.radialSpeed)<=11.00001);
      assert.ok(Math.abs(q.wheel.radialAccel)<=2.60001);
    }
    if(!from || !to)assert.ok(reversed);
  }
});

test('the lift waits for boarding and does not launch through a wall or a moving floor',()=>{
  const p=newWatch();
  boardWheel(p);
  walk(p,0,0,rideSec);
  close(passengerLoad(p),gravity);
  const w=p.wheel;
  walk(p,1,1,.8);
  boardWheel(p,0);
  assert.ok(w.alignSec>0);
  walk(p,0,0,w.alignSec/2);
  assert.equal(w.aligning,true);
  close(w.radiusM,radiusM);
  walk(p,0,0,w.alignSec/2+.001);
  assert.equal(w.aligning,false);
  close(w.arcM,0);close(w.crossM,0);
});
