const assert = require('node:assert/strict');
const test = require('node:test');

async function straightaway() {
  const { buildTrack } = await import('./tracks.js');
  const { createKartState, stepKartPhysics } = await import('./physics.js');
  const campus = {
    ringRoads: [{ points: [[420, 218], [420, 18], [620, 18], [620, 218], [420, 218]] }],
    surface: () => 0, buildingAt: () => undefined, isWater: () => false,
  };
  const track = buildTrack(campus);
  const roadEdge = 420 + track.samples[20].halfWidth;
  function car(x, z, yaw, speedMs) {
    const kart = createKartState({ track });
    return Object.assign(kart, { x, z, yaw, travelYaw: yaw, speedMs,
      vx: Math.sin(yaw) * speedMs, vz: -Math.cos(yaw) * speedMs });
  }
  const step = (kart, input, dt) => stepKartPhysics(kart, input, dt, track, { campus });
  return { campus, track, roadEdge, car, step };
}

test('追尾交换动量，侧撞保留切向速度并带动车尾，脱离后不重复撞击', async () => {
  const { car, step } = await straightaway();
  const { resolveContact } = await import('./contact.js');
  const rear = car(420,120,0,28), front = car(420,116.6,0,16);
  assert.equal(resolveContact(rear,front).type,'kart-impact');
  assert.ok(front.speedMs > rear.speedMs && rear.speedMs > 16);
  assert.ok(Math.abs(front.speedMs + rear.speedMs - 44) < 1e-6);
  assert.equal(resolveContact(rear,front),undefined);
  const left = car(420,110,0,22), right = car(421.95,109,0,22);
  left.vx = 6;
  assert.equal(resolveContact(left,right).type,'kart-impact');
  assert.ok(right.vx > left.vx && right.vx > 3);
  assert.equal(left.speedMs,22);
  assert.equal(right.speedMs,22);
  for (let i=0;i<12;i++) step(right,{throttle:1},1/120);
  assert.ok(right.x > 422.2 && right.yaw < 0);
  step(right,{reset:true},1/120);
  assert.equal(right.impactSec,0);
  assert.equal(right.impactYawRate,0);
});

test('联机碰撞只推本车，忽略过期、腾空越车和已冲线快照', async () => {
  const { car, track } = await straightaway();
  const { stepRaceFrame } = await import('./solo-race.js');
  for (const invalid of [{ageMs:300},{y:2},{finished:true},{x:423},null]) {
    const kart = car(420,120,0,25);
    const peer = Object.freeze({x:420,y:0,z:116.5,yaw:0,vehicle:'shuttle',speedMs:15,ageMs:10,...invalid});
    const events = stepRaceFrame(kart,null,{throttle:1},1/60,track,{raceElapsedMs:1000,remoteRacers:[peer]});
    assert.equal(events.some(e=>e.type==='kart-impact'),!invalid);
    assert.equal(kart.speedMs < 20,!invalid);
  }
});

test('高速正向冲坡仅起飞一次，能越过锥桶并落地小喷，慢行、绕行和逆行不触发', async () => {
  const { car, track } = await straightaway();
  const { stepRaceFrame } = await import('./solo-race.js');
  const ramp = track.ramps[0];
  track.boostPads.length = 0;
  for (const hz of [20,60,120]) {
    const kart = car(ramp.x,ramp.z+9,0,24);
    const hazards = [{x:ramp.x,z:ramp.z-8,ownerId:'other'}];
    const events = [];
    let peak = 0;
    for (let i=0; i<hz*1.5; i++) {
      events.push(...stepRaceFrame(kart,null,{throttle:1},1/hz,track,{raceElapsedMs:i*1000/hz,hazards}));
      peak = Math.max(peak,kart.y-kart.groundY);
    }
    assert.deepEqual(events.map(e=>e.type),['takeoff','land','landing-boost']);
    assert.ok(peak > 1.8 && peak < 2.2 && kart.y === kart.groundY && kart.miniTurboSec > 0);
    assert.equal(hazards.length,1);
  }
  for (const [lane,speed,yaw] of [[0,8,0],[3.2,25,0],[0,25,Math.PI]]) {
    const kart = car(ramp.x+lane,ramp.z+Math.cos(yaw)*.5,yaw,speed);
    for (let i=0;i<10;i++) {
      const events = stepRaceFrame(kart,null,{},1/60,track,{raceElapsedMs:i*1000/60});
      assert.equal(events.some(e=>e.type==='takeoff'),false);
    }
  }
});

test('短墙角低速反打可沿切线滑出，不会因长探针遇到第二面墙而卡死', async () => {
  const { campus, car, step, roadEdge } = await straightaway();
  const x = roadEdge + 3;
  campus.buildingAt = (px, pz) => px < x - .1 || (px-x)*.8 - (pz-110)*.6 > .001;
  const kart = car(x,110,0,1);
  step(kart, { throttle: 1 }, 1/120);
  assert.ok(kart.touchingWall && kart.z < 110 && kart.x < x);
  assert.ok(!campus.buildingAt(kart.x,kart.z));
});

test('同一段漂移反打在 20、30、60、120 帧得到一致轨迹，点按只消费一次', async () => {
  const { track, car } = await straightaway();
  const { stepRaceFrame } = await import('./solo-race.js');
  track.boostPads.length = 0;
  function drive(hz) {
    const kart = car(420,150,0,17);
    kart.boostGauge = 1;
    const events = [];
    for (let i = 0; i < hz; i++) {
      const t = i/hz;
      const input = { throttle: 1, boost: i === 0, drift: t < .5, steer: t < .2 ? 1 : t < .5 ? -1 : 0 };
      events.push(...stepRaceFrame(kart, null, input, 1/hz, track, { raceElapsedMs: (i+1)*1000/hz }));
    }
    assert.equal(events.filter(e => e.type === 'boost').length,1);
    assert.equal(events.filter(e => e.type === 'mini-turbo').length,1);
    assert.ok(Math.abs(kart.visualSlipRad) < .002);
    return [kart.x,kart.z,kart.yaw,kart.speedMs,kart.boostGauge];
  }
  const baseline = drive(120);
  for (const hz of [20,30,60]) assert.deepEqual(drive(hz),baseline);
});

test('飞跃不凭空蓄漂移，落地后达到两档阈值可准确释放', async () => {
  const { car, step, track } = await straightaway();
  const { stepRaceFrame } = await import('./solo-race.js');
  track.boostPads.length = 0;
  const kart = car(420,150,0,18);
  Object.assign(kart,{airborne:true,y:1,vy:1});
  step(kart,{steer:1,drift:true},1/60);
  assert.equal(kart.driftDir,0);
  assert.equal(kart.boostGauge,.35);
  for (const frames of [35,36,113,114]) {
    const racer = car(420,150,0,18);
    for (let i=0;i<frames;i++) {
      stepRaceFrame(racer,null,{throttle:1,steer:i===0 ? 1 : -1,drift:true},1/120,track,{raceElapsedMs:i*1000/120});
    }
    const release = step(racer,{},1/120).find(e=>e.type==='mini-turbo');
    assert.equal(release?.superDrift, frames < 36 ? undefined : frames >= 114);
  }
});

test('追尾镜头保留并排车与前车，近距离后车不遮挡本车', async () => {
  const { blocksChaseView } = await import('./camera.js');
  const cam = {eye:[6,3,0]}, player = {x:0,y:0,z:0};
  assert.ok(blocksChaseView(cam,player,{x:2,y:0,z:0}));
  for (const [x,y,z] of [[-2,0,0],[1,0,2.5],[2,4,0],[10,0,0]]) {
    assert.equal(blocksChaseView(cam,player,{x,y,z}),false);
  }
});

test('路肩按深度逐步减速，左右 10 米边界正撞停车，倒车可脱离', async () => {
  const { car, step, roadEdge } = await straightaway();
  for (const dt of [1 / 20, 1 / 60]) {
    const lane = car(420, 126, 0, 24);
    const shoulder = car(roadEdge + 8, 126, 0, 24);
    for (let i = 0; i < Math.round(0.5 / dt); i++) {
      const before = shoulder.speedMs;
      step(lane, { throttle: 1 }, dt);
      step(shoulder, { throttle: 1 }, dt);
      assert.ok(before - shoulder.speedMs < 20 * dt);
    }
    assert.ok(shoulder.speedMs < lane.speedMs - 3);
    for (const side of [-1, 1]) {
      const edge = 420 + side * (roadEdge - 420 + 10);
      const kart = car(edge - side * 0.2, 120, side * Math.PI / 2, 25);
      kart.boostRemainingSec = 0.5;
      step(kart, { throttle: 1 }, dt);
      assert.ok(Math.abs(kart.x - edge) < 0.01);
      assert.ok(Math.abs(kart.speedMs) < 0.1);
      for (let i = 0; i < Math.ceil(0.6 / dt); i++) step(kart, { throttle: 1 }, dt);
      assert.ok(Math.abs(kart.x - edge) < 0.01 && kart.speedMs < 0.1);
      for (let i = 0; i < Math.ceil(0.6 / dt); i++) step(kart, { throttle: -1 }, dt);
      assert.ok((edge - kart.x) * side > 1 && kart.speedMs < 0);
    }
  }
});

test('路肩上迎面撞墙停在接触点，速度和进度反映实际位置', async () => {
  const { campus, car, step, roadEdge } = await straightaway();
  const x = roadEdge + 8;
  campus.buildingAt = (px, pz) => px > roadEdge + 0.5 && pz < 100;
  for (const speed of [22, -8]) {
    const kart = car(x, 100.15, speed > 0 ? 0 : Math.PI, speed);
    const events = step(kart, { throttle: Math.sign(speed) }, 0.05);
    assert.ok(events.some(e => e.type === 'wall-scrape'));
    assert.ok(Math.abs(kart.x - x) < 0.01 && kart.z >= 100 && kart.z < 100.01);
    assert.ok(Math.abs(kart.speedMs) < 0.2 && Math.hypot(kart.vx, kart.vz) < 0.2);
    assert.ok(Math.abs(kart.trackS - (218 - kart.z)) < 0.01);
  }
});

test('斜擦倾斜的湖岸时沿岸滑动，单帧位移受车速约束', async () => {
  const { campus, car, step, roadEdge } = await straightaway();
  const x = roadEdge + 6, z = 115;
  const intoWater = (px, pz) => (px - x) * 0.8 - (pz - z) * 0.6 - 0.15;
  campus.surface = (px, pz) => intoWater(px, pz) > 0 ? null : 0;
  const kart = car(x, z, 0, 25);
  const dt = 0.05;
  step(kart, { throttle: 1 }, dt);
  assert.ok(kart.touchingWall && intoWater(kart.x, kart.z) <= 0);
  assert.ok(kart.vx < -5 && kart.vz < -10, 'car continues along the angled bank');
  assert.ok(kart.speedMs > 14 && kart.speedMs < 21);
  assert.ok(Math.abs(kart.speedMs - Math.hypot(kart.vx, kart.vz)) < 1e-8);
  assert.ok(Math.hypot(kart.x - x, kart.z - z) <= 25 * dt);
});
