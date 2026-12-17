const test=require('node:test');
const assert=require('node:assert/strict');
let createGame,step,spawnSquad,spawnBoss,trace,maps,weakPoint,corePosition;

test.before(async()=>{
  ({createGame,step}=await import('./rules.js'));
  ({spawnSquad,spawnBoss}=await import('./ai.js'));
  ({trace}=await import('./collision.js'));
  ({maps}=await import('./maps.js'));
  ({weakPoint,corePosition}=await import('./weakness.js'));
});

function arena(line) {
  const g=createGame();
  step(g,{skip:true});
  g.enemies.length=0;
  spawnSquad(g,line,14,5);
  g.enemies.forEach((a,i)=>Object.assign(a,{x:i*2,z:16,yaw:0,stun:600}));
  return g;
}

function aim(p,a) {
  const t=corePosition(a)||{x:a.x,y:a.y+a.height*.5,z:a.z};
  return {yaw:Math.atan2(p.x-t.x,p.z-t.z),pitch:Math.atan2(t.y-p.y-1.65,Math.hypot(t.x-p.x,t.z-p.z))};
}

function hold(g,weapon,target,ticks,extra={}) {
  const events=[];
  for(let i=0;i<ticks;i++) {
    step(g,{weapon,...aim(g.player,target),fire:true,...extra});
    events.push(...g.events);
  }
  if(weapon===2){
    step(g,{...aim(g.player,target),fire:false});
    events.push(...g.events);
  }
  return events;
}

test('the same sustained input yields a pulse stream, one impact, or a held charge released on request',()=>{
  for(const weapon of [0,1,2]) {
    const g=arena('g');
    for(let i=0;i<120;i++)step(g,{weapon,fire:true,pitch:1});
    assert.equal(g.stats.shots,[20,1,0][weapon]);
    assert.equal(g.player.charge,weapon===2?1:0);
    step(g,{fire:false,pitch:1});
    assert.equal(g.stats.shots,[20,1,1][weapon]);
  }
});

test('Bastion blocks sustained ordinary pulse damage but a frozen core can be shattered in one charge',()=>{
  const g=arena('a'), a=g.enemies[0];
  g.power=0;
  const events=hold(g,0,a,310);
  assert.ok(events.filter(e=>e.type==='hit' && e.shield).length>=32);
  assert.equal(a.hp,a.maxHp);
  assert.equal(g.power,100,'blocked hits still recover stasis');
  const hits=hold(g,2,a,70,{freeze:true});
  assert.ok(hits.some(e=>e.type==='hit' && e.critical && !e.shield));
  assert.equal(g.stats.kills,1);
  assert.equal(g.stats.combo,1);
});

test('aiming at the body misses the exposed socket and opaque cover clips the weak point',()=>{
  const g=arena('a'), a=g.enemies[0], p=g.player, map=maps[0];
  const pos=weakPoint(g,a);
  assert.equal(pos.open,false);
  const low={yaw:0,pitch:Math.atan2(.4-1.65,p.z-a.z)};
  assert.equal(trace(map,{...p,...low},[a]).enemy,a);
  assert.equal(trace(map,{...p,...low},[a]).core,false);
  step(g,{...low,fire:true,freeze:true});
  assert.ok(weakPoint(g,a).open);
  assert.equal(a.hp,a.maxHp);
  Object.assign(a,{x:9,z:11});
  Object.assign(p,{x:9,z:17});
  assert.equal(trace(map,{...p,...aim(p,a)},[a]).enemy,null);
  Object.assign(a,{x:0,z:11,yaw:Math.PI});
  p.x=0;
  assert.equal(trace(map,{...p,...aim(p,a)},[a]).core,false,'cannot fire through rear armour');
});

test('four quick pulses bind a phased wraith and chain to two neighbours, not through cover',()=>{
  const g=arena('wggg'), [ghost,left,right,far]=g.enemies;
  Object.assign(far,{x:10,z:12});
  const before=ghost.hp;
  hold(g,0,ghost,18);
  assert.equal(ghost.hp,before);
  assert.equal(ghost.pulses,3);
  assert.equal(ghost.bound,0);
  const fourth=hold(g,0,ghost,1);
  assert.ok(ghost.bound>0 && ghost.hp<before);
  assert.equal(fourth.filter(e=>e.type==='arc').length,2);
  assert.ok([left,right].every(a=>a.hp<a.maxHp));
  assert.equal(far.hp,far.maxHp);
  for(let i=0;i<125;i++)step(g);
  assert.equal(ghost.bound,0);
  const blocked=arena('gg');
  blocked.player.x=9;
  Object.assign(blocked.enemies[0],{x:9,z:18});
  Object.assign(blocked.enemies[1],{x:9,z:11});
  assert.ok(!hold(blocked,0,blocked.enemies[0],19).some(e=>e.type==='arc'));
});

test('shock breaks protection, interrupts, displaces only on world ticks and clears nearby orbs',()=>{
  const g=arena('ag'), [a,b]=g.enemies;
  g.projectiles.push({x:1,y:1,z:18},{x:9,y:1,z:22});
  a.windup=.4;
  const pulses=hold(g,1,a,24,{freeze:true});
  assert.ok(pulses.some(e=>e.type==='break'));
  assert.equal(a.broken,240);
  assert.equal(a.windup,0);
  assert.equal(g.projectiles.length,1);
  assert.ok(b.hp<b.maxHp);
  assert.equal(b.z,16);
  g.projectiles.length=0;
  while(g.freeze)step(g);
  for(let i=0;i<8;i++)step(g);
  assert.ok(b.z<15);
  assert.ok(a.broken>0 && a.broken<240);
  for(let i=0;i<240;i++)step(g);
  assert.equal(a.broken,0);
});

test('a full focus passes through at most three enemies, one hit counted, armour and cover stop it',()=>{
  for(const group of ['gggg','gagg','cover']) {
    const g=arena(group==='cover'?'gg':group);
    g.enemies.forEach((a,i)=>Object.assign(a,{x:0,z:21-4*i}));
    if(group==='cover') {
      g.player.x=9;
      Object.assign(g.enemies[0],{x:9,z:18});
      Object.assign(g.enemies[1],{x:9,z:10});
    }
    const events=hold(g,2,g.enemies[0],70);
    assert.equal(g.stats.shots,1);
    assert.equal(g.stats.hits,1);
    assert.equal(g.stats.kills,group==='gggg'?3:1);
    assert.equal(events.filter(e=>e.type==='pierce').length,group==='gggg'?2:group==='cover'?0:1);
  }
});

for(const movement of ['idle','strafe']) {
  test('standard boss defeats '+movement+' full-auto play without jumping, time stop or a reversal at lock',t=>{
    const g=createGame();
    Object.assign(g,{stage:'play',mapId:2});
    Object.assign(g.player,maps[2].spawn);
    const boss=spawnBoss(g);
    let bossHits=0,patterns=0;
    for(let i=0;i<60*75 && g.stage==='play';i++) {
      const p=g.player;
      const a=g.enemies.find(b=>b!==boss)||boss;
      const look=aim(p,a);
      const dir=movement==='idle'?0:Math.floor(i/180)%2?-1:1;
      step(g,{...look,fire:true,forward:-Math.sin(look.yaw)*dir,right:Math.cos(look.yaw)*dir});
      if(g.events.some(e=>e.type==='bossWave'||e.type==='bossStrike'))patterns++;
      if(g.events.some(e=>e.type==='hurt' && e.kind==='boss'))bossHits++;
    }
    t.diagnostic(JSON.stringify({movement,phase:g.phase,seconds:g.time,patterns,bossHits,damage:g.stats.damage}));
    assert.equal(g.stage,'dead');
    assert.ok(bossHits>=2 && patterns>0);
  });
}
