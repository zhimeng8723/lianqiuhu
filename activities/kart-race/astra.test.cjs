const assert = require('node:assert/strict');
const test = require('node:test');

async function grid() {
  const { buildTrack } = await import('./tracks.js');
  const { createKartState } = await import('./physics.js');
  const campus = {
    ringRoads: [{points:[[420,218],[420,18],[620,18],[620,218],[420,218]]}],
    surface: () => 0, buildingAt: () => undefined, isWater: () => false,
  };
  const track = buildTrack(campus);
  const kart = createKartState({id:'local',vehicle:'astra',track});
  return {kart,track};
}

test('完美起步窗口含绿灯边界，保留氮气储量', async () => {
  const { launchKart } = await import('./dynamics.js');
  for (const ms of [-1,0,359,360,361,Infinity]) {
    const {kart} = await grid();
    const before = kart.boostGauge;
    const expected = ms >= 0 && ms <= 360;
    assert.equal(launchKart(kart,ms),expected);
    assert.equal(kart.boostRemainingSec > 0,expected);
    assert.equal(kart.boostGauge,before);
  }
});

test('尾流限制同向、同层、车后距离，离开后衰减', async () => {
  const { updateDraft } = await import('./dynamics.js');
  const car = {x:0,y:0,z:0,yaw:0,speedMs:15,draft:0};
  const lead = {...car,z:-10};
  for (const invalid of [{x:3},{yaw:Math.PI},{y:4},{finished:true},{z:10},{z:-21},{speedMs:0}]) {
    updateDraft(car,[{...lead,...invalid}],.05);
    assert.equal(car.draft,0);
  }
  for (let i=0;i<14;i++) updateDraft(car,[lead],.05);
  assert.ok(car.draft > .8);
  for (let i=0;i<14;i++) updateDraft(car,[],.05);
  assert.ok(car.draft < .05);
});

test('ASTRA 车轮、加减速俯仰、弯道侧倾和反打回正随物理步长变化，复位后归零', async () => {
  const { stepRaceFrame } = await import('./solo-race.js');
  const { resetKartToTrack } = await import('./physics.js');
  const {kart,track} = await grid();
  const run = (input,steps) => {
    for (let i=0;i<steps;i++) stepRaceFrame(kart,null,input,1/60,track,{raceElapsedMs:i*1000/60});
  };
  run({throttle:1},54);
  assert.ok(kart.pitch > 0 && kart.spin !== 0 && kart.gear > 1);
  run({throttle:1,steer:1,drift:true},19);
  assert.ok(kart.roll > .01);
  const yawRate = kart.yawRate;
  run({throttle:1,steer:-1,drift:true},12);
  assert.ok(kart.yawRate < yawRate*.45);
  run({throttle:-1},10);
  assert.ok(kart.pitch < 0);
  resetKartToTrack(kart,track);
  for (const name of ['spin','roll','pitch','lift','yawRate','draft','rev']) assert.equal(kart[name],0);
});

test('三级漂移在 1.6 秒触发且只结算一次', async () => {
  const { driftTier,stepKartPhysics } = await import('./physics.js');
  assert.deepEqual([.29,.3,.949,.95,1.599,1.6].map(driftTier),[0,1,1,2,2,3]);
  const {kart,track} = await grid();
  Object.assign(kart,{speedMs:15,driftDir:1,driftSeconds:1.6});
  const release = () => stepKartPhysics(kart,{},1/120,track).filter(e=>e.type==='mini-turbo');
  assert.equal(release()[0].tier,3);
  assert.ok(kart.miniTurboPower > 10);
  assert.equal(release().length,0);
});

test('回放按时长封顶，跨角度边界选择短弧，不写回实车', async () => {
  const { recordFrame,sampleFrame } = await import('./highlight.js');
  const {kart} = await grid();
  const history = [];
  for (let i=0;i<600;i++) recordFrame(history,kart,i*16);
  assert.ok(history.at(-1).ms-history[0].ms <= 4800 && history.length <= 145);
  history[0].spin = 1;
  history[1].spin = 6;
  history[0].yaw = 3.1;
  history[1].yaw = -3.1;
  const frame = sampleFrame(history,(history[1].ms-history[0].ms)*.5);
  assert.ok(Math.abs(frame.yaw-Math.PI) < 1e-5);
  assert.equal(frame.spin,3.5);
  frame.yaw = 1.2;
  assert.equal(history[0].yaw,3.1);
  assert.equal(sampleFrame(history,5000),null);
  kart.x += 100;
  recordFrame(history,kart,10000);
  assert.equal(history.length,1);
});
