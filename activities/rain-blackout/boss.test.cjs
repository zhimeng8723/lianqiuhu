const test = require('node:test');
const assert = require('node:assert/strict');
const difficulties = ['story','standard','extreme'];

async function setup(phase,difficulty='standard') {
  const rules = await import('./boss.js');
  const g = {difficulty,events:[],stats:{damage:0,dodges:0},player:{hp:100,x:0,y:0,z:5},power:0,freeze:0,
    stage:'play',mapId:2,worldTime:0};
  const boss = {x:0,y:0,z:-15,phase};
  rules.beginBossPattern(g,boss);
  function tick(count=1) {
    for (let i=0;i<count;i++) {
      if (g.player.immunity) g.player.immunity--;
      rules.tickBoss(g,boss);
    }
  }
  const count = type=>g.events.filter(e=>e.type===type).length;
  return {g,boss,tick,count,...rules};
}

test('guardian phase allows a grace period, then the first ring reaches a strafing player',async()=>{
  const {g,boss,tick,count,bossHint,bossMultiplier} = await setup(1);
  boss.shield = true;
  tick(209);
  assert.equal(count('bossWarn'),0);
  assert.equal(bossHint(g),'');
  tick();
  assert.equal(count('bossWarn'),1);
  assert.match(bossHint(g),/冲击环/);
  g.player.vx = 4.75;
  for (let i=0;i<210;i++) {
    g.player.x += g.player.vx/60;
    tick();
  }
  assert.equal(count('hurt'),1);
  assert.equal(count('bossWave'),1);
  assert.equal(bossMultiplier(g),1);
});

// Integrate the actual jump velocity and gravity instead of teleporting above
// a wave, so the cue has to leave time to land and jump for the second one.
function runWaves({g,tick,bossHint},jumpIndices) {
  const p = g.player, s = g.pattern;
  let vy = 0;
  while (s.warning && s.elapsed<s.cycleTicks-1) {
    if (!p.y && bossHint(g)==='现在跳！' && jumpIndices.includes(s.index)) vy = 7.45;
    vy -= 20/60;
    p.y = Math.max(0,p.y+vy/60);
    p.x += (p.vx||0)/60;
    p.z += (p.vz||0)/60;
    tick();
  }
  assert.equal(s.warning,false);
  assert.equal(s.urgent,false);
}

test('twin waves hit twice, and one jump never earns the full counterattack',async()=>{
  for (const indices of [[],[0],[1]]) {
    const sim = await setup(2);
    const {g,tick,bossMultiplier,count} = sim;
    runWaves(sim,indices);
    tick(45);
    assert.equal(count('bossWave'),2);
    assert.equal(count('hurt'),2-indices.length);
    assert.equal(count('bossDodge'),indices.length);
    assert.equal(g.stats.dodges,indices.length);
    assert.equal(bossMultiplier(g),1);
  }
});

test('two timed jumps earn a single 2.5 s opening across difficulties and approach speeds',async()=>{
  for (const difficulty of difficulties) for (const vz of [-4.75,0,4.75]) {
    const sim = await setup(2,difficulty);
    const {g,tick,bossMultiplier,count} = sim;
    g.player.z = vz>0 ? -1 : 12;
    g.player.vz = vz;
    runWaves(sim,[0,1]);
    assert.equal(g.stats.damage,0);
    assert.equal(g.power,20);
    assert.equal(count('bossDodge'),2);
    assert.equal(g.events.filter(e=>e.type==='bossDodge' && e.bonus).length,1);
    assert.equal(bossMultiplier(g),2);
    tick(150);
    assert.equal(bossMultiplier(g),1);
  }
});

test('crossing a stopped ring only clears that ring, leaving the second jump live',async()=>{
  const sim = await setup(2);
  const {g,tick,bossHint,bossMultiplier} = sim;
  const s = g.pattern;
  tick(s.chargeTicks+50);
  const before = structuredClone(s);
  g.freeze = 1;
  g.player.z -= 6;
  tick(60);
  assert.deepEqual(s,before);
  assert.match(bossHint(g),/静止/);
  g.freeze = 0;
  tick();
  assert.equal(s.index,1);
  assert.equal(bossMultiplier(g),1);
  runWaves(sim,[1]);
  assert.equal(g.player.hp,100);
  assert.equal(bossMultiplier(g),2);
});

test('the projected field intercepts continuous strafing, including sprinting, on every difficulty',async()=>{
  for (const difficulty of difficulties) for (const vx of [-4.75,4.75,7.7]) {
    const {g,tick,count} = await setup(3,difficulty);
    const s = g.pattern, p = g.player;
    p.vx = vx;
    p.x = -vx;
    for (let i=0;i<s.chargeTicks;i++) {
      p.x += vx/60;
      tick();
      if (i<s.trackTicks) assert.equal(s.fields[0].x,p.x);
      if (i===s.trackTicks-1) assert.equal(s.locked,true);
    }
    assert.ok(Math.abs(p.x-s.fields[0].x)>3.6);
    assert.equal(count('bossLock'),1);
    assert.equal(count('bossStrike'),1);
    assert.equal(count('hurt'),1);
    assert.ok(g.stats.damage>0);
    assert.equal(s.locked,false);
  }
});

test('overlapping fields damage a stationary player once, then wait for the next lock',async()=>{
  const {g,tick,count} = await setup(3);
  const s = g.pattern;
  // Slowing just before lock places both impact circles over the same point.
  g.player.vz = 1;
  tick(s.trackTicks);
  g.player.vz = 0;
  tick(s.cycleTicks-s.elapsed-1);
  assert.equal(count('bossStrike'),1);
  assert.equal(count('hurt'),1);
  assert.equal(g.stats.dodges,0);
  assert.equal(g.stats.damage,100-g.player.hp);
  tick();
  assert.equal(s.warning,true);
  assert.equal(s.locked,false);
});

test('moving out after the lock beats the prediction and both timers pause under freeze',async()=>{
  for (const difficulty of difficulties) {
    const {g,tick,count,bossHint,bossMultiplier} = await setup(3,difficulty);
    const s = g.pattern, p = g.player;
    p.vx = 4.75;
    tick(s.trackTicks-1);
    g.freeze = 2;
    p.x = 3;
    tick(120);
    assert.equal(s.fields[0].x,0);
    assert.equal(s.locked,false);
    g.freeze = 0;
    tick();
    assert.equal(s.fields[0].x,3);
    assert.match(bossHint(g),/变向/);
    const locked = structuredClone(s);
    g.freeze = 1;
    tick(60);
    assert.deepEqual(s,locked);
    g.freeze = 0;
    for (let i=0;s.warning;i++) {
      if (i>=10) p.vx = -4.75;
      p.x += p.vx/60;
      tick();
      assert.deepEqual(s.fields,locked.fields);
      assert.ok(i<100);
    }
    assert.equal(count('bossDodge'),1);
    assert.equal(g.stats.damage,0);
    assert.equal(bossMultiplier(g),2);
    tick(s.cycleTicks-s.elapsed);
    assert.equal(s.warning,true);
    assert.equal(s.locked,false);
    assert.equal(s.elapsed,0);
  }
});

test('ordinary attacks can start during tracking but yield to the last dodge cue',async()=>{
  const {g,boss,tick} = await setup(3);
  const {updateMachines} = await import('./ai.js');
  Object.assign(boss,{kind:'boss',height:9,windup:0,cooldown:0,volley:0});
  g.enemies = [boss];
  g.projectiles = [];
  assert.equal(g.pattern.warning,true);
  updateMachines(g);
  assert.ok(boss.windup>0);
  boss.windup = 0;
  tick(g.pattern.chargeTicks-15);
  assert.equal(g.pattern.urgent,true);
  updateMachines(g);
  assert.equal(boss.windup,0);
  tick(15);
  updateMachines(g);
  assert.ok(boss.windup>0);
});

test('arena telegraphs follow both waves, change color on lock and release all resources',async()=>{
  const {createBossArt} = await import('./boss-art.js');
  const {Scene} = await import('../monster-rise/assets/three.module.js');
  const scene = new Scene();
  const art = createBossArt(scene);
  const {g,boss,beginBossPattern,tick,flashTicks,fieldRadius} = await setup(2);
  const [root] = scene.children, [first,second,zones] = root.children;
  tick(g.pattern.waves[1].start+15);
  art.update(g);
  assert.equal(first.scale.x,g.pattern.waves[0].radius);
  assert.equal(second.scale.x,g.pattern.waves[1].radius);
  assert.equal(zones.visible,false);
  boss.phase = 3;
  beginBossPattern(g,boss);
  art.update(g);
  assert.equal(first.visible,false);
  assert.equal(second.visible,false);
  assert.equal(zones.visible,true);
  assert.equal(zones.children[0].scale.x,fieldRadius);
  const tint = zones.children[0].material.uniforms.tint;
  const amber = tint.value.g;
  tick(g.pattern.trackTicks);
  art.update(g);
  assert.ok(tint.value.g<amber);
  tick(g.pattern.chargeTicks-g.pattern.elapsed+flashTicks);
  art.update(g);
  assert.equal(zones.visible,false);
  boss.phase = 1;
  beginBossPattern(g,boss);
  art.update(g);
  assert.equal(root.visible,false);
  const resources = new Set();
  root.traverse(obj=>{
    if (obj.isMesh) {
      resources.add(obj.geometry);
      resources.add(obj.material);
    }
  });
  for (const res of resources) res.addEventListener('dispose',()=>resources.delete(res));
  art.dispose();
  assert.equal(resources.size,0);
  assert.equal(scene.children.length,0);
});
