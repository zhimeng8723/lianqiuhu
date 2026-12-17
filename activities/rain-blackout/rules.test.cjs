const test = require('node:test');
const assert = require('node:assert/strict');

let corePosition,shotTargets, createGame, step, results, retry, cancelActions, equipment, maps, lampLayout, trace, wall, distance;
test.before(async () => {
  ({createGame,step,results,retry,cancelActions,equipment} = await import('./rules.js'));
  ({corePosition} = await import('./weakness.js'));
  ({shotTargets} = await import('./missions.js'));
  ({maps,lampLayout} = await import('./maps.js'));
  ({trace,wall,distance} = await import('./collision.js'));
});

function play(difficulty) {
  const g = createGame(difficulty);
  step(g,{skip:true});
  assert.equal(g.stage,'play');
  return g;
}
function aim(p,a) {
  return {yaw:Math.atan2(p.x-a.x,p.z-a.z),pitch:Math.atan2(a.y+a.height*.5-p.y-1.65,distance(p,a))};
}
function ticks(g,n,input) {
  for (let i=0;i<n;i++) step(g,input);
}

test('intro can be watched or skipped; the first wave starts once', () => {
  const g = createGame();
  assert.equal(g.stage,'intro');
  ticks(g,36*60-1);
  assert.match(g.dialogue,/巡逻机/);
  step(g);
  assert.equal(g.stage,'play');
  assert.equal(g.elapsed,0);
  assert.equal(g.events.filter(e=>e.type==='wave').length,1);
  assert.deepEqual(g.enemies,play().enemies);
  step(g,{skip:true});
  assert.equal(g.events.length,0);
});

test('short press, release from charge, switch and energy refill have distinct edges', () => {
  const g = play(), p = g.player;
  step(g,{fire:true});
  ticks(g,20);
  assert.equal(g.stats.shots,1);
  assert.equal(p.energy,equipment[0].capacity-1);
  step(g,{reload:true});
  ticks(g,18);
  assert.ok(p.refill>0 && p.refill<1);
  step(g,{fire:true});
  assert.equal(p.refill,0);
  assert.equal(g.stats.shots,2);
  step(g,{weapon:2});
  ticks(g,20);
  ticks(g,30,{fire:true});
  assert.ok(p.charge>.5 && p.charge<1);
  assert.equal(g.stats.shots,2);
  step(g,{});
  assert.equal(g.stats.shots,3);
  assert.equal(p.charge,0);
  assert.equal(g.events[0].weapon,2);
  step(g,{weapon:0});
  assert.equal(p.energy,equipment[0].capacity-2);
  ticks(g,30);
  step(g,{reload:true});
  ticks(g,equipment[0].refillTicks);
  assert.equal(p.energy,equipment[0].capacity);
});

test('time stop covers 150 movement ticks including the activation frame', () => {
  const g = play();
  while (!g.projectiles.length && g.time<10) step(g);
  assert.ok(g.projectiles.length);
  const start = g.worldTime, copy = structuredClone(g.projectiles), enemy = {...g.enemies[0]};
  const p = g.player;
  step(g,{freeze:true,fire:true,...aim(p,g.enemies[1])});
  assert.ok(g.events.some(e=>e.type==='freeze'));
  assert.ok(g.events.some(e=>e.type==='hit'));
  assert.equal(g.freeze,2.5);
  assert.equal(g.power,0);
  ticks(g,149,{forward:1});
  assert.equal(g.worldTime,start);
  assert.deepEqual(g.projectiles,copy);
  assert.equal(g.enemies[0].x,enemy.x);
  assert.ok(p.z<maps[0].spawn.z-6);
  step(g,{freeze:true});
  assert.equal(g.freeze,0);
  assert.ok(g.worldTime>start);
  assert.equal(g.events.filter(e=>e.type==='thaw').length,1);
  assert.notDeepEqual(g.projectiles,copy);
});

test('switching away during a charged attack clears movement and the buffered trigger', () => {
  const g = play();
  step(g,{weapon:2});
  ticks(g,30,{fire:true,forward:1});
  assert.ok(g.player.charge>0 && g.player.speed>0);
  cancelActions(g);
  ticks(g,60);
  assert.equal(g.stats.shots,0);
  assert.equal(g.player.speed,0);
  assert.equal(g.player.charge,0);
  step(g,{weapon:0});
  ticks(g,20);
  ticks(g,4,{fire:true});
  ticks(g,12);
  assert.equal(g.stats.shots,1,'release never queues one extra automatic pulse');
});

test('lamp housings receive player impact events without obstructing machine vision', () => {
  for (const map of maps) {
    if (map.id===3) continue; // No lamp collision on the moving train.
    const g = play();
    g.mapId = map.id;
    Object.assign(g.player,map.spawn);
    const p = g.player, light = lampLayout(map)[0];
    const dir = aim(p,{...light,height:0});
    assert.equal(wall(map,p.x,1.65,p.z,light.x-p.x,light.y-1.65,light.z-p.z,1),1);
    step(g,{...dir,fire:true,freeze:true});
    const shot = g.events.find(e=>e.type==='shot');
    assert.equal(shot.wall,true);
    assert.ok(Math.abs(shot.x-light.x)<=.411 && Math.abs(shot.y-light.y)<=.321 && Math.abs(shot.z-light.z)<=.781);
  }
});

test('the reticle ray stops at the visible face and respects the eye altitude', () => {
  const g = play(), p = g.player, a = g.enemies[2], map = maps[0];
  Object.assign(a,{x:9,z:11});
  Object.assign(p,{x:9,z:17},aim({x:9,y:0,z:17},a));
  const hit = trace(map,p,[a]);
  assert.equal(hit.enemy,null);
  assert.equal(hit.z,15);
  assert.equal(wall(map,a.x,1.2,a.z,0,0,6,1),1/3);
  p.x = a.x = 6;
  assert.equal(trace(map,p,[a]).enemy,a);
  p.x = a.x = 9;
  step(g,{fire:true,freeze:true});
  assert.ok(g.events.some(e=>e.type==='shot' && !e.hit && e.wall));
  assert.equal(a.hp,a.maxHp);
  ticks(g,50,{forward:1});
  assert.ok(p.z>=15+p.radius);
  a.z = 6;
  Object.assign(p,aim(p,a));
  assert.equal(trace(map,p,[a]).enemy,null);
  p.y = 1.35;
  Object.assign(p,aim(p,a));
  assert.equal(trace(map,p,[a]).enemy,a);
});

test('fixed steps give the same movement, fire cadence and jump at 30, 60 and 120 Hz', () => {
  function run(fps) {
    const g = play();
    let accrued = 0;
    for (let f=0;f<2*fps;f++) {
      accrued += 60;
      while (accrued>=fps) {
        step(g,{fire:true,forward:1,right:.3,aim:true,jump:g.stageTick===30});
        accrued -= fps;
      }
    }
    return {player:g.player,shots:g.stats.shots,worldTime:g.worldTime};
  }
  assert.deepEqual(run(30),run(60));
  assert.deepEqual(run(60),run(120));
});

test('death consumes one retry, clears threats and restores the current checkpoint', () => {
  const g = play('extreme');
  ticks(g,60*60);
  assert.equal(g.stage,'dead');
  assert.equal(g.stats.deaths,1);
  const time = g.time;
  retry(g);
  assert.equal(g.time,time);
  assert.equal(g.stage,'play');
  assert.equal(g.player.hp,g.player.maxHp);
  assert.equal(g.projectiles.length,0);
  assert.equal(g.enemies.length,3);
  assert.equal(g.power,100);
  const next = g.nextId;
  retry(g);
  assert.equal(g.nextId,next);
});

// Open paths through the cover. Use movement, sight and objective state
// only. No warping to checkpoints or edits to health during a playthrough.
const routes = {
  relay:[[0,10],[-8,5],[-9,1]],
  hunt:[[3,-21],[3,-31],[-1,-37],[0,-50]],
  crystals:[[0,10],[0,-8],[1,-18]],
  escape:[[-2.5,-20],[-2.5,-28],[0,-43],[0,-56]]
};
function drive(g,state) {
  const p=g.player, map=maps[g.mapId], m=g.mission, kind=m?.kind;
  if (kind!==state.kind) {state.next=0;state.kind=kind;}
  const input={};
  if (kind==='rail') {
    const a=m.gates.find(a=>!a.passed&&!a.open);
    if (!a) return input;
    if (a.kind==='lane') input.right=Math.sign(a.x-p.x)*Number(Math.abs(p.x-a.x)>.2);
    if (a.kind==='jump' && m.warning==='现在跳！') input.jump=true;
    if (a.hp && a.z>p.z-39) {
      const target=shotTargets(g).find(t=>t.id===a.id);
      return {...aim(p,target),fire:true,freeze:g.power===100 && a.kind==='lock'};
    }
    input.yaw=0;
    return input;
  }
  if (kind==='relay' && g.interactable) return {interact:true};
  if (kind==='escape' || kind==='relay') {
    input.dash=state.next===0 && p.dashCharges===2 && kind==='relay';
    input.freeze=g.power===100;
  } else {
    const targets=shotTargets(g);
    const active=targets.filter(a=>!a.shield);
    // Reserve the middle crystal for last to leave a central escape route.
    const priority=a=>a.kind==='crystal' ? (a.source.mod==='shell'?200:100) : distance(p,a);
    active.sort((a,b)=>priority(a)-priority(b));
    for (const a of active) {
      if (a.kind==='crystal' && (p.z>-7 || a.source.mod==='shell' && g.terminalIndex<2)) continue;
      const c=corePosition(a);
      const dir=aim(p,c?{...c,height:0}:a);
      if (trace(map,{...p,...dir},targets).enemy!==a) continue;
      const weapon=a.kind==='bastion'?(a.broken?2:1):a.kind==='boss'?2:0;
      const freeze=g.power===100 && (a.kind==='wraith'||a.kind==='bastion'||a.kind==='boss'&&!g.pattern?.warning);
      const fire=weapon===1?!p.triggerHeld:weapon!==2||p.charge<1;
      Object.assign(input,dir,{fire,weapon,freeze});
      break;
    }
    if (input.weapon===undefined && g.enemies.length) input.jump=true;
  }
  if (g.mapId===2) {
    const yaw=input.yaw ?? p.yaw;
    const direction=g.stageTick%300<150 ? 1 : -1;
    input.right=Math.cos(yaw)*direction;
    input.forward=-Math.sin(yaw)*direction;
    const s=g.pattern;
    input.jump=s?.phase!==3 && s?.urgent;
    if (s?.locked) {
      const f=s.fields[0], sign=f.z>11 ? 1 : -1;
      input.right=-Math.sin(yaw)*sign;
      input.forward=Math.cos(yaw)*sign;
      input.dash=s.elapsed===s.trackTicks;
    } else if (g.projectiles.some(b=>distance(p,b)<3.4)) {
      input.dash=true;
    }
  } else if (input.weapon===undefined) {
    const path=routes[kind];
    let goal;
    if (kind==='escort') {
      goal=m.drone;
      if (distance(p,goal)<1.2) return input;
    } else {
      const [x,z]=path[Math.min(state.next,path.length-1)];
      goal={x,z};
      if (distance(p,goal)<.6) state.next++;
    }
    input.yaw=Math.atan2(p.x-goal.x,p.z-goal.z);
    input.forward=1;
    input.sprint=true;
  }
  return input;
}

test('a later retry preserves the current mission but removes accumulated rewards from failed attempts', () => {
  const g = play('extreme'), state = {next:0};
  while (g.terminalIndex===0 && g.time<100) step(g,drive(g,state));
  assert.equal(g.terminalIndex,1);
  const kills = g.stats.kills;
  while (g.stats.kills===kills && g.time<120) step(g,drive(g,state));
  assert.ok(g.stats.kills>kills);
  ticks(g,120*60);
  assert.equal(g.stage,'dead');
  retry(g);
  assert.equal(g.terminalIndex,1);
  assert.equal(g.stats.kills,kills);
  assert.equal(g.stats.deaths,1);
  assert.ok(distance(g.player,maps[0].terminals[0])<3);
});

for (const difficulty of ['story','standard','extreme']) {
  test('campaign can be completed in '+difficulty+' with ordinary input', t => {
    const g = createGame(difficulty), state = {next:0}, phases = new Set();
    let terminals = 0, shieldBroken = 0, shards = 0;
    const missions = new Set(), dodged = new Set();
    while (g.stage!=='complete' && g.time<900) {
      if (g.stage==='dead') break;
      step(g,g.stage==='play' ? drive(g,state) : {});
      for (const e of g.events) {
        if (e.type==='phase') {
          phases.add(e.phase);
          if (e.shieldBroken) shieldBroken++;
        }
        if (e.type==='terminal') { terminals++; missions.add(e.kind); }
        if (e.type==='fracture') shards++;
        if (e.type==='bossDodge') dodged.add(e.phase);
      }
      if (g.mapId===2 && g.stage==='play' && g.enemies[0].shield)
        assert.equal(g.enemies[0].hp,g.enemies[0].maxHp);
    }
    t.diagnostic(JSON.stringify({map:g.mapId,index:g.terminalIndex,stage:g.stage,...results(g)}));
    if (g.stage!=='complete') t.diagnostic(JSON.stringify({player:g.player,enemies:g.enemies,state}));
    assert.equal(g.stage,'complete');
    assert.equal(terminals,5);
    assert.equal(shards,3);
    assert.equal(g.mod,'flux');
    assert.equal(g.stats.rail,4);
    assert.deepEqual([...missions],['relay','escort','hunt','crystals','escape']);
    assert.ok(dodged.has(2) && dodged.has(3));
    assert.equal(shieldBroken,1);
    assert.deepEqual([...phases],[1,2,3]);
    const summary = results(g);
    assert.ok(summary.accuracy>80 && summary.accuracy<=100);
    assert.ok(summary.score>0 && summary.combo>=1);
    assert.match(summary.grade,/^[SABCD]$/);
    step(g,{fire:true});
    assert.deepEqual(results(g),summary);
  });
}

test('standard campaign pacing under delayed target selection and imperfect accuracy', t => {
  const g = createGame(), state = {next:0};
  let previous, lockTime = 0;
  while (g.time<900 && g.stage!=='complete' && g.stage!=='dead') {
    const input = g.stage==='play' ? drive(g,state) : {};
    if (input.fire) {
      const target = trace(maps[g.mapId],{...g.player,...input},shotTargets(g)).enemy;
      if (!shotTargets(g).some(a=>a.id===previous) && target.id!==previous) {
        previous = target.id;
        lockTime = g.time+1.6;
      }
      if (g.time<lockTime) input.fire = false;
      else if ((g.ticks%23)/23 > .33) input.pitch += .8;
    }
    step(g,input);
  }
  const summary = results(g);
  t.diagnostic(JSON.stringify(summary));
  assert.equal(g.stage,'complete');
  assert.ok(summary.accuracy>=30 && summary.accuracy<40);
  assert.ok(g.time<=900);
  assert.ok(summary.rail>0 && summary.dodges>0 && summary.bypassed>=3);
});
