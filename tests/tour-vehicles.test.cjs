const assert = require("node:assert/strict");
const fs = require("node:fs");
const test = require("node:test");
const vm = require("node:vm");
const {advance,board,chaseCamera,deployParachute} = require("../assets/tour-vehicles.js");
const origin = {x:0,z:0,yaw:0}, idle = {turn:0,throttle:0,lift:0};

test("Astra checks the swept path for water and ledges and stops wheel rotation on contact", () => {
  for (const obstruction of [null,1,-1]) {
    const v=board("astra",origin,0);
    v.speed=v.speedMs=36;
    v.vz=-36;
    const terrain={driveFloor:(x,z)=>z<-.6 && z>-1.1 ? obstruction : 0};
    advance(v,.055,{...idle,throttle:1},terrain);
    assert.ok(v.z>=-.6 && v.z<0);
    assert.equal(v.speed,0);
    const spin=v.wheelSpin.slice();
    assert.ok(spin.every(angle=>Math.abs(angle+v.z/.34)<1e-6));
    for(let i=0;i<8;i++) advance(v,.05,idle,terrain);
    assert.deepEqual(v.wheelSpin,spin);
    advance(v,.05,{...idle,throttle:-1,turn:1},terrain);
    assert.ok(v.speed<0 && v.yaw<0);
    assert.ok(v.wheelSpin.every((angle,i)=>angle<spin[i]));
  }
});

const flat={driveFloor:()=>0};
function driveFor(v, frames, input, terrain=flat) {
  for(let i=0;i<frames;i++) advance(v,1/60,{...idle,...input},terrain);
}

test("either leading corner can hit a narrow wall and the opposite gear can pull away", () => {
  for (const sign of [-1,1]) {
    const v=board("astra",origin,0);
    const wall={...flat,wheelFloor:(x,z)=>x*sign>.8 && -z*sign>=5 && -z*sign<5.3 ? null : 0};
    driveFor(v,90,{throttle:sign},wall);
    const stopped=-v.z*sign;
    assert.equal(v.speed,0);
    assert.ok(stopped>3 && stopped<=(sign>0 ? 3.18 : 3.4));
    driveFor(v,20,{throttle:-sign},wall);
    assert.ok(-v.z*sign<stopped && v.speed*sign<0);
  }
});

test("Astra accelerates progressively, coasts, dives on braking and stops without reversing", () => {
  const v=board("astra",origin,0);
  advance(v,0,idle,flat);
  driveFor(v,15,{throttle:1});
  assert.ok(v.speed>4 && v.speed<6 && v.pitch>0);
  const initial=chaseCamera(v,false);
  driveFor(v,15,{throttle:1});
  const speed=v.speed;
  driveFor(v,15,{throttle:1});
  const middle=v.speed;
  driveFor(v,15,{throttle:1});
  assert.ok(v.speed>middle && v.speed-middle<middle-speed);
  assert.ok(initial.wheelSpin.every(angle=>angle>0 && angle<v.wheelSpin[0]));
  const fast=v.speed;
  driveFor(v,12,{});
  const coast=v.speed;
  driveFor(v,12,{brake:true});
  assert.ok(fast>coast && coast-v.speed>fast-coast && v.pitch<0);
  driveFor(v,60,{brake:true,throttle:1});
  assert.equal(v.speed,0);
  assert.equal(v.vz,0);
});

test("Astra grip, countersteering, differential rolling and chase yaw respond to a drift", () => {
  const slip=v=>Math.abs(v.vx*Math.cos(v.yaw)+v.vz*Math.sin(v.yaw));
  const regular=board("astra",origin,0);
  driveFor(regular,60,{throttle:1});
  const drift=structuredClone(regular);
  driveFor(regular,26,{throttle:1,turn:1});
  driveFor(drift,26,{throttle:1,turn:1,drift:true});
  assert.ok(slip(regular)>0 && slip(drift)>2*slip(regular));
  assert.ok(drift.yaw>regular.yaw && drift.followYaw<drift.yaw && drift.roll>0);
  const [fl,fr,rl,rr]=drift.wheelSpin;
  assert.ok(fl>fr && rl>rr && fl!==rl && fr!==rr);
  const sliding=slip(drift);
  driveFor(drift,14,{turn:-1,drift:true});
  assert.ok(slip(drift)<sliding/2);
  driveFor(drift,35,{});
  assert.ok(slip(drift)<.1 && !drift.driftDir);
});

test("Astra steering at rest changes the front wheels and independent contacts move the suspension", () => {
  const v=board("astra",origin,0);
  driveFor(v,30,{turn:1},{...flat,wheelFloor:(x,z)=>x<0 && z<0 ? .12 : 0});
  const view=chaseCamera(v,false);
  assert.equal(v.yaw,0);
  assert.deepEqual(view.wheelSpin,[0,0,0,0]);
  assert.deepEqual(view.wheelTravel,[.12,0,0,0]);
  assert.ok(view.kart[3]>.3 && view.kart[0]>0 && view.kart[1]<0 && view.kartLift>0);
  driveFor(v,30,{});
  assert.ok(Math.abs(v.roll)<.001 && Math.abs(v.pitch)<.001);
});

const air={flightFloor:()=>5};
test("helicopter pitches into forward flight, flares to brake and settles without drifting", () => {
  const v=board("helicopter",origin,0);
  driveFor(v,15,{throttle:1},air);
  assert.ok(v.pitch<-.2 && v.speed>0 && v.speed<6);
  const takeoffPitch=v.pitch;
  driveFor(v,180,{throttle:1},air);
  assert.ok(v.speed>47 && v.speed<49 && v.pitch<-.1 && v.pitch>takeoffPitch);
  const cruiseZ=v.z;
  driveFor(v,18,{},air);
  assert.ok(v.z<cruiseZ-8 && v.pitch>.15 && v.speed<45);
  driveFor(v,190,{},air);
  assert.deepEqual([v.vx,v.vz,v.speed,v.pitch,v.roll],[0,0,0,0,0]);
  const hoverZ=v.z;
  driveFor(v,60,{turn:-1},air);
  assert.ok(v.yaw<0 && v.x===0 && v.z===hoverZ && v.roll===0);
  driveFor(v,60,{throttle:-1},air);
  assert.ok(v.pitch>0 && v.vx>0);
});

test("banked turns retain momentum and the chase camera follows without rolling", () => {
  for(const sign of [-1,1]) {
    const v=board("helicopter",origin,0);
    driveFor(v,180,{throttle:1},air);
    const start=chaseCamera(v,false);
    driveFor(v,24,{throttle:1,turn:sign},air);
    const view=chaseCamera(v,false);
    const course=Math.atan2(v.vx,-v.vz)*sign;
    assert.ok(v.roll*sign<-.3 && course>0 && course<v.yaw*sign);
    assert.ok((view.yaw-start.yaw)*sign>0 && (view.yaw-start.yaw)*sign<v.yaw*sign);
    assert.equal(view.pitch,start.pitch);
    const yaw=v.yaw;
    driveFor(v,60,{throttle:1},air);
    assert.ok((v.yaw-yaw)*sign>0 && Math.abs(v.roll)<.04);
  }
});

test("lift eases in and out, and the ceiling and floor cancel residual climb", () => {
  const v=board("helicopter",origin,0);
  driveFor(v,6,{lift:1},air);
  assert.ok(v.vy>0 && v.vy<10);
  const {y,vy}=v;
  driveFor(v,6,{},air);
  assert.ok(v.y>y && v.vy>0 && v.vy<vy);
  for(const [lift,limit] of [[1,94],[-1,5]]) {
    driveFor(v,400,{lift},air);
    assert.deepEqual([v.y,v.vy],[limit,0]);
    driveFor(v,1,{lift:-lift},air);
    assert.ok((limit-v.y)*lift>0);
  }
});

test("a low frame rate preserves the turn arc and cannot skip a narrow rooftop", () => {
  const flyAt=fps=>{
    const v=board("helicopter",origin,0);
    for(let i=0;i<fps*3;i++) advance(v,1/fps,{throttle:.8,turn:i>=fps ? .6 : 0,lift:0},air);
    return v;
  };
  const slow=flyAt(20), fast=flyAt(120);
  assert.ok(Math.hypot(slow.x-fast.x,slow.z-fast.z)<1 && Math.abs(slow.yaw-fast.yaw)<.02);
  const v=board("helicopter",origin,0);
  const roof={flightFloor:(x,z)=>z<=-100 && z>=-101 ? 45 : 5};
  for(let i=0;i<90;i++) advance(v,.055,{...idle,throttle:1},roof);
  assert.ok(v.z>-100 && v.z<-99 && v.vz===0);
});

test("helicopter and spinning rotor tilt around the same cabin pivot at every heading", () => {
  const {addVehicle}=require("../assets/vehicle-models.js");
  for(const yaw of [0,Math.PI/2,Math.PI,-1.2]) {
    const v=board("helicopter",{...origin,yaw},0);
    driveFor(v,60,{throttle:1,turn:1},air);
    const objects=[];
    addVehicle(objects,v.kind,"local",[v.x,v.y,v.z],v.yaw,1,v);
    const [body,rotor]=objects, [x,z]=body.tilt;
    assert.equal(body.tilt,rotor.tilt);
    assert.equal(body.position,rotor.position);
    assert.notEqual(body.yaw,rotor.yaw);
    assert.ok(x*Math.sin(v.yaw)-z*Math.cos(v.yaw)>0);
    assert.ok(x*Math.cos(v.yaw)+z*Math.sin(v.yaw)>0);
    assert.ok(Math.abs(body.position[0]+x*1.45-v.x)<1e-6);
    assert.ok(Math.abs(body.position[2]+z*1.45-v.z)<1e-6);
  }
});

test("helicopter hovers above terrain, climbs over obstacles and never skips the canopy", () => {
  const v=board("helicopter",origin,5);
  const terrain={flightFloor:(x,z)=>z < -.1 ? 32 : 10};
  for(let i=0;i<50;i++) advance(v,.05,{...idle,lift:-1},terrain);
  assert.equal(v.y,10);
  for(let i=0;i<20;i++) advance(v,.05,{...idle,throttle:1},terrain);
  assert.ok(v.z>=-.1);
  for(let i=0;i<50;i++) advance(v,.05,{...idle,lift:1,throttle:1},terrain);
  assert.ok(v.z<-1 && v.y>32);
  const exitHeight=v.y;
  deployParachute(v);
  assert.equal(v.kind,"parachute");
  assert.equal(advance(v,.05,{...idle,throttle:1},{landingFloor:()=>5}),false);
  assert.ok(Math.abs(exitHeight-v.y-.3)<1e-6);
});

test("a jump over the lake glides to shore without a final position snap or repeated searches", () => {
  const v=board("helicopter",origin,0);
  deployParachute(v);
  let searches=0, landed=false;
  const terrain={
    landingFloor:()=>null,
    findLanding:()=>{ searches++; return {point:[130,40],floor:2.3}; }
  };
  for(let i=0;i<240 && !landed;i++) {
    const {x,y,z}=v;
    landed=advance(v,.05,idle,terrain);
    assert.ok(Math.hypot(v.x-x,v.z-z)<=.701 && v.y<=y && v.y>=y-.301);
  }
  assert.equal(landed,true);
  assert.equal(searches,1);
  assert.deepEqual([v.x,v.y,v.z],[130,2.3,40]);
});

test("airframe, rotor and canopy use finite triangle data and reuse both trial car rigs", () => {
  const {buildTourModels}=require("../assets/vehicle-models.js");
  const {Mesh}=vm.runInNewContext(fs.readFileSync(require.resolve("../assets/renderer.js"),"utf8")+"\nLake3D");
  const cars=require("../activities/kart-race/astra.js").buildAstra(Mesh);
  const models=buildTourModels(Mesh,cars);
  assert.equal(models.astra,cars.astra);
  assert.equal(models.astraLive,cars.astraLive);
  assert.ok(models.helicopter.some((n,i)=>i%10===9 && n===Mesh.tailRotor));
  for (const id of ["helicopter","helicopterRotor","parachute","tourShadow"]) {
    const data=models[id];
    assert.ok(data.length>0 && data.length%30===0 && data.every(Number.isFinite),id);
  }
});
