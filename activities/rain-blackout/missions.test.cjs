const test = require('node:test');
const assert = require('node:assert/strict');

let createGame, step, retry, beginMission, fracture, shotTargets, tickMission, maps;
test.before(async () => {
  ({createGame,step,retry} = await import('./rules.js'));
  ({beginMission,fracture,shotTargets,tickMission} = await import('./missions.js'));
  ({maps} = await import('./maps.js'));
});

function encounter(mapId,terminalIndex=0) {
  const g = createGame();
  Object.assign(g,{stage:'play',mapId,terminalIndex});
  Object.assign(g.player,maps[mapId].spawn);
  beginMission(g);
  tickMission(g,null);
  return g;
}

test('sprinting to the relay disables surviving patrols only after interaction', () => {
  const g = createGame();
  step(g,{skip:true});
  const patrol = g.enemies.map(a=>a.id);
  assert.ok(patrol.length>0);
  step(g,{interact:true});
  assert.equal(g.mission.kind,'relay');
  Object.assign(g.player,{x:g.target.x,z:g.target.z+5});
  for (let i=0;i<40 && !g.interactable;i++) step(g,{forward:1,sprint:true});
  assert.ok(g.interactable && g.player.sprint>.8);
  assert.equal(g.mission.kind,'relay');
  step(g,{interact:true});
  assert.equal(g.mission.kind,'escort');
  assert.deepEqual(g.events.filter(e=>e.type==='offline').map(e=>e.id),patrol);
  assert.equal(g.stats.bypassed,patrol.length);
  assert.equal(g.stats.kills,0);
});

test('a dash can reflect multiple orbs without firing, with a stasis bonus and cover checks', () => {
  for (const freeze of [false,true]) {
    const g=encounter(0), p=g.player, a=g.enemies[2];
    Object.assign(p,{x:0,z:17});
    Object.assign(a,{x:0,z:9});
    g.projectiles.push({source:a.id,x:0,y:1.3,z:15});
    step(g,{dash:true,freeze});
    assert.equal(g.projectiles.length,0);
    assert.equal(a.maxHp-a.hp,freeze?144:96);
    assert.equal(g.stats.shots,0);
    assert.equal(g.events.find(e=>e.type==='reflect').end.x,0);
  }
  const g=encounter(0), a=g.enemies[2];
  Object.assign(g.player,{x:9,z:17});
  Object.assign(a,{x:9,z:11});
  for (const z of [15.5,16]) g.projectiles.push({source:a.id,x:9,y:1.15,z});
  step(g,{freeze:true,dash:true});
  assert.equal(g.events.filter(e=>e.type==='reflect'&&!e.end).length,2);
  assert.equal(g.projectiles.length,0);
  assert.equal(a.hp,a.maxHp);
});

test('the rescue drone waits outside its circle, then responds to sprint and stasis', () => {
  const g = encounter(0,1), m = g.mission, d = m.drone;
  const start = {x:d.x,z:d.z};
  assert.equal(d.inRange,false);
  step(g);
  assert.equal(m.travel,0);
  assert.deepEqual({x:d.x,z:d.z},start);
  Object.assign(g.player,start);
  step(g);
  const walking = m.travel;
  assert.ok(walking>0 && d.inRange);
  step(g,{forward:1,sprint:true});
  const sprint = m.travel-walking;
  const before = m.travel;
  step(g,{freeze:true});
  assert.ok(sprint>walking && m.travel-before>sprint);
  const frozen = m.travel;
  g.player.x = d.x+d.radius+1;
  step(g);
  assert.equal(d.inRange,false);
  assert.equal(m.travel,frozen);
});

test('the lift waits for the jammer alone even with its escorts alive', () => {
  const g = encounter(0,2);
  const heavy = g.enemies.find(a=>a.kind==='bastion');
  const lift = maps[0].terminals[2];
  Object.assign(g.player,{x:lift.x,z:lift.z+2});
  Object.assign(heavy,{x:lift.x,z:lift.z+7,yaw:Math.PI,hp:1});
  step(g,{freeze:true});
  assert.equal(g.target.kind,'bastion');
  const escorts = g.enemies.length-1;
  assert.ok(escorts>0);
  step(g,{yaw:Math.PI,fire:true});
  assert.equal(g.stats.kills,1);
  assert.equal(g.stats.bypassed,escorts);
  assert.equal(g.mission.kind,'crystals');
});

test('the lab column blocks crystal damage, a clear angle reaches the original crystal', () => {
  for (const blocked of [true,false]) {
    const g = encounter(1), p = g.player;
    const c = g.mission.crystals.find(node=>node.mod==='flux');
    g.enemies.length = 0;
    // Column (-11, -5) stands between the first viewpoint and the crystal.
    Object.assign(p,{x:blocked?-10:-16,z:-1});
    const dx = c.x-p.x, dz = c.z-p.z;
    step(g,{fire:true,yaw:Math.atan2(-dx,-dz),pitch:Math.atan2(c.y-p.y-1.65,Math.hypot(dx,dz))});
    const shot = g.events.find(e=>e.type==='shot');
    assert.equal(shot.wall,blocked);
    assert.equal(shot.hit,!blocked);
    assert.equal(c.hp<c.maxHp,!blocked);
    if (!blocked) {
      fracture(g,c,c.hp);
      assert.ok(!shotTargets(g).some(a=>a.id===c.id));
      assert.equal(g.stats.kills,0);
    }
  }
});

function breakCrystals(first) {
  const g = encounter(1);
  const nodes = g.mission.crystals;
  const order = [nodes.find(c=>c.mod===first),...nodes.filter(c=>c.mod!==first)];
  for (const c of order) fracture(g,c,c.hp);
  assert.equal(g.mission.pickup.id,order.at(-1).id);
  return g;
}

test('only the first crystal grants a persistent upgrade and the last drops the core', () => {
  for (const first of ['shell','shift','flux']) {
    const g = breakCrystals(first);
    assert.equal(g.mod,first);
    assert.equal(g.events.filter(e=>e.type==='fracture'&&e.upgrade).length,1);
    assert.equal(g.player.maxHp,first==='shell'?140:100);
    assert.equal(g.player.hp,g.player.maxHp);
    assert.equal(tickMission(g,null),false);
    assert.equal(g.target.kind,'core');
    assert.equal(g.target.id,g.mission.pickup.id);
    step(g,{dash:true});
    assert.equal(g.player.dashCooldown,first==='shift'?120:240);
  }
});

test('stasis suspends the surge and a fatal catch retries from core pickup with its upgrade', () => {
  const g = breakCrystals('shell');
  const {x,z} = g.mission.pickup;
  Object.assign(g.player,{x,z:z+2});
  step(g);
  assert.equal(g.mission.kind,'escape');
  const wallZ = g.mission.wallZ, bypassed = g.stats.bypassed;
  step(g,{freeze:true,right:1,dash:true});
  for (let i=0;i<149;i++) step(g);
  assert.equal(g.mission.wallZ,wallZ);
  assert.equal(g.stats.damage,0);
  step(g);
  assert.ok(g.mission.wallZ<wallZ);
  for (let i=0;i<360 && g.stage==='play';i++) step(g);
  assert.equal(g.stage,'dead');
  assert.ok(g.player.x>x);
  retry(g);
  assert.equal(g.stage,'play');
  assert.equal(g.mission.kind,'escape');
  assert.equal(g.mission.wallZ,wallZ);
  assert.deepEqual([g.player.x,g.player.z],[x,z+2]);
  assert.equal(g.mod,'shell');
  assert.equal(g.player.hp,140);
  assert.equal(g.stats.deaths,1);
  assert.equal(g.stats.bypassed,bypassed);
  assert.equal(g.enemies.length,0);
});

test('mission props switch with objectives and release every shared resource exactly once', async () => {
  const {Scene} = await import('../monster-rise/assets/three.module.js');
  const {createMissionArt} = await import('./mission-art.js');
  const scene = new Scene(), art = createMissionArt(scene);
  const [root] = scene.children;
  const visible = () => root.children.filter(group=>group.visible);
  const active = new Set();
  for (const g of [encounter(0,1),encounter(1),encounter(1,3)]) {
    art.update(g);
    assert.equal(visible().length,1);
    active.add(visible()[0]);
    if (g.mission.kind==='escape') assert.equal(visible()[0].position.z,g.mission.wallZ);
    g.stage = 'dead';
    art.update(g);
    assert.equal(visible().length,0);
  }
  assert.equal(active.size,3);
  const resources = new Set();
  root.traverse(node=>{
    if (node.isInstancedMesh) resources.add(node);
    if (node.geometry) resources.add(node.geometry);
    if (node.material) resources.add(node.material);
  });
  assert.ok(resources.size>0);
  for (const res of resources) res.addEventListener('dispose',()=>assert.ok(resources.delete(res)));
  art.dispose();
  art.dispose();
  assert.equal(resources.size,0);
  assert.equal(scene.children.length,0);
});
