const test = require('node:test');
const assert = require('node:assert/strict');

let createGame, step, beginRail, tickRail, railTargets, hitGate, railTotal;
test.before(async()=>{
  ({createGame,step} = await import('./rules.js'));
  ({beginRail,tickRail,railTargets,hitGate,railTotal} = await import('./rail.js'));
});

function ride(difficulty) {
  const g=createGame(difficulty);
  Object.assign(g,{stage:'play',mapId:3,checkpoint:{index:0}});
  g.player.z=2.7;
  beginRail(g);
  return g;
}

test('one short ride reaches the lake without movement or firing on every difficulty',()=>{
  for (const [difficulty,minSec,maxSec,damage] of [
    ['story',16,20,0], ['standard',13,16,54], ['extreme',10,13,75]
  ]) {
    const g=ride(difficulty), {gates}=g.mission, rider=g.player;
    assert.equal(railTotal,4);
    assert.deepEqual(gates.map(a=>a.kind),['lane','jump','supply','lock']);
    let ticks=0;
    while (g.mapId===3 && ticks<maxSec*60) {
      step(g);
      ticks++;
      assert.equal(g.events.some(e=>e.type==='midpoint'),false);
      assert.equal(g.terminalIndex,0);
    }
    assert.equal(g.mapId,2);
    assert.ok(ticks>=minSec*60);
    assert.ok(gates.every(a=>a.passed));
    assert.equal(g.stats.rail,0);
    assert.equal(g.stats.damage,damage);
    // Keep the rider reference because the boss encounter replaces the player.
    assert.ok(rider.hp>0);
    if (difficulty==='story') assert.equal(rider.hp,rider.maxHp);
  }
});

test('each action gives one reward even if a hit or a crossing repeats',()=>{
  const g=ride(), p=g.player;
  g.freeze=1;
  p.hp=25;
  for (const gate of g.mission.gates) {
    g.mission.railDistance=gate.at;
    p.z=1;
    tickRail(g,{});
    if (gate.hp) {
      hitGate(g,gate,100);
      hitGate(g,gate,100);
    }
    p.x=gate.x;
    p.y=gate.kind==='jump'?1:0;
    for (const z of [-1,1,-1]) {
      p.z=z;
      tickRail(g,{});
    }
  }
  assert.equal(g.stats.rail,railTotal);
  assert.equal(g.stats.damage,0);
  assert.equal(p.hp,60);
  assert.equal(g.events.filter(e=>e.type==='pass').length,2);
  assert.deepEqual(g.events.filter(e=>e.type==='gateOpen').map(e=>e.supply),[true,false]);
});

test('frozen gates track the train clock but still check player crossings once',()=>{
  const g=ride(), gate=g.mission.gates[0];
  g.mission.railDistance=gate.at;
  step(g,{freeze:true});
  const before=g.mission.railDistance;
  for(let i=0;i<60;i++)step(g,{forward:1});
  assert.equal(g.mission.railDistance,before);
  assert.equal(gate.z,0);
  assert.ok(g.player.z<0 && gate.passed);
  assert.equal(g.stats.damage,18);
  for(let i=0;i<45;i++)step(g,{forward:-1});
  for(let i=0;i<38;i++)step(g,{forward:1});
  assert.equal(g.stats.damage,18);
  assert.equal(g.stats.rail,0);
});

test('targets can be opened before crossing, supply restores resources and missing one never damages',()=>{
  for(const kind of ['lock','supply']) {
    const g=ride(), p=g.player;
    const gate=g.mission.gates.find(a=>a.kind===kind);
    g.mission.gates=g.mission.gates.filter(a=>a.at>=gate.at);
    g.mission.railDistance=gate.at-10;
    tickRail(g,null);
    p.x=gate.x;p.hp=43;p.dashCharges=0;p.dashCooldown=240;
    for(let i=0;i<19;i++) {
      step(g,{fire:true,freeze:i===0,pitch:Math.atan2(gate.y-1.65,12.7)});
    }
    const supply=kind==='supply';
    assert.ok(gate.open);
    assert.equal(p.hp,supply?78:43);
    assert.equal(g.power,supply?100:0);
    assert.equal(p.dashCharges,supply?2:0);
    assert.equal(railTargets(g).some(a=>a.id===gate.id),false);
  }
  const g=ride();
  g.mission.gates=g.mission.gates.filter(a=>a.kind==='supply');
  g.mission.railDistance=g.mission.gates[0].at+3;
  step(g);
  assert.equal(g.stats.damage,0);
  assert.equal(g.stats.rail,0);
});

test('train effects track the four visible cues and release pooled resources',async()=>{
  const {Scene}=await import('../monster-rise/assets/three.module.js');
  const {createRailArt}=await import('./rail-art.js');
  const scene=new Scene(), art=createRailArt(scene), g=ride();
  const [root]=scene.children;
  for(let d=0;d<=g.mission.gates.at(-1).at+12;d+=3) {
    g.mission.railDistance=d;
    tickRail(g,null);
    art.update(g);
    const expected=g.mission.gates.filter(a=>a.z>=-98 && a.z<=11).map(a=>a.z);
    assert.deepEqual(root.children.filter(o=>o.visible).map(o=>o.position.z),expected);
  }
  g.mapId=2;
  art.update(g);
  assert.equal(root.visible,false);
  const resources=new Set();
  root.traverse(o=>{if(o.isMesh){resources.add(o.material);resources.add(o.geometry);}});
  for(const r of resources)r.addEventListener('dispose',()=>assert.ok(resources.delete(r)));
  art.dispose();
  assert.equal(scene.children.length,0);
  assert.equal(resources.size,0);
});
