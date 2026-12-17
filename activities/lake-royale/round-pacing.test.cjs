const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const zlib=require('node:zlib');

const setup=(async()=>{
  const {installCampus}=await import('../monster-rise/src/campus-world.js');
  const {createArena}=await import('./arena.js');
  const manifest=require('../monster-rise/assets/campus.json');
  const data=zlib.gunzipSync(fs.readFileSync(require.resolve('../monster-rise/assets/campus.bin.gz')));
  const level={center:[(1391-900)*.86,(774-580)*.86]};
  installCampus(manifest,data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),level);
  return createArena(level,manifest);
})();

test('early landing and a nearby kit let the first AI join at a safe distance',async()=>{
  const arena=await setup;
  const {newRound,stepRound}=await import('./rules.js');
  const {ABOARD,BOARD_TICK,EXIT_TICK,GLIDING,GROUND}=await import('./flight.js');
  const {PARACHUTE}=await import('./commands.js');
  const {AMMO,GUN,nearbyItems,collect}=await import('./loot.js');
  const round=newRound(arena,1,'pacing-early'), me=round.players[0];
  const jumpTick=BOARD_TICK+70;
  while(round.tick<jumpTick-1) stepRound(round,arena,[]);
  assert.equal(me.stage,ABOARD);
  const jump=Array(PARACHUTE+1).fill(0); jump[PARACHUTE]=1;
  stepRound(round,arena,[jump]);
  assert.equal(me.stage,GLIDING);
  while(me.stage===GLIDING && round.tick<EXIT_TICK) stepRound(round,arena,[]);
  assert.equal(me.stage,GROUND);
  assert.ok(round.tick-jumpTick<100);
  assert.equal(round.nextBot,0);

  const gun=round.loot.find(item=>item.type===GUN);
  Object.assign(me,{x:gun.x,z:gun.z,y:arena.heightAt(gun.x,gun.z),feet:arena.heightAt(gun.x,gun.z),swimming:false});
  const nearby=nearbyItems(round.loot,round.taken,round.drops,round.tick,me,arena);
  collect(round,me,arena,0,nearby.find(row=>row.item===gun).target);
  collect(round,me,arena,0,nearby.find(row=>row.item.type===AMMO).target);
  assert.ok(me.loaded[0]>0 && me.reserve.some(count=>count>0));
  while(!round.nextBot && round.tick<round.bots[0].tick) stepRound(round,arena,[]);
  assert.ok(round.tick<round.bots[0].tick);
  assert.equal(round.nextBot,1);
  const first=round.players[round.bots[0].slot];
  assert.ok(Math.hypot(first.x-me.x,first.z-me.z)>=42);
});

test('seeded circles move continuously between accessible centers and keep airdrops in the next ring',async()=>{
  const arena=await setup;
  const {circles,newRound,zoneAt}=await import('./rules.js');
  const {DROP}=await import('./loot.js');
  const world=newRound(arena,1,'boundary');
  assert.deepEqual(world.zonePlan,newRound(arena,1,'boundary').zonePlan);
  assert.notDeepEqual(world.zonePlan.at(-1),newRound(arena,1,'another-route').zonePlan.at(-1));
  let previous={x:arena.cx,z:arena.cz,radius:arena.radius};
  circles.forEach(([start,end],i)=>{
    const center=world.zonePlan[i];
    const distance=Math.hypot(center.x-previous.x,center.z-previous.z);
    assert.ok(distance+center.radius<=previous.radius);
    assert.ok(arena.contains(center.x,center.z) && arena.floorAt(center.x,center.z)!==null);
    const warning=zoneAt(arena,start-1,world.zonePlan), during=zoneAt(arena,(start+end)/2,world.zonePlan);
    const settled=zoneAt(arena,end,world.zonePlan);
    assert.deepEqual([warning.nextX,warning.nextZ,warning.next],[center.x,center.z,center.radius]);
    assert.deepEqual([during.x,during.z],[(previous.x+center.x)/2,(previous.z+center.z)/2]);
    assert.deepEqual([settled.x,settled.z,settled.radius],[center.x,center.z,center.radius]);
    previous=center;
  });
  for(const drop of world.loot.filter(item=>item.type===DROP)) {
    const zone=zoneAt(arena,drop.tick,world.zonePlan);
    assert.ok(Math.hypot(drop.x-zone.nextX,drop.z-zone.nextZ)<zone.next);
  }
});

test('zone damage follows the shifted center',async()=>{
  const arena=await setup;
  const {circles,newRound,stepRound,zoneAt}=await import('./rules.js');
  const {GROUND}=await import('./flight.js');
  const world=newRound(arena,2,'boundary');
  const tick=circles[2][1], zone=zoneAt(arena,tick,world.zonePlan);
  const sample=predicate=>arena.zoneSites.find(([x,z])=>predicate(
    Math.hypot(x-zone.x,z-zone.z),Math.hypot(x-arena.cx,z-arena.cz)));
  const locations=[sample((shifted,old)=>shifted<zone.radius-5 && old>zone.radius+5),
    sample((shifted,old)=>shifted>zone.radius+5 && old<zone.radius-5)];
  assert.ok(locations.every(Boolean));
  for(const [i,[x,z]] of locations.entries()) Object.assign(world.players[i],{x,z,stage:GROUND});
  world.tick=tick-1;
  stepRound(world,arena,[]);
  assert.equal(world.players[0].hp,100);
  assert.equal(world.players[1].hp,100-zone.damage);
});

test('the arena guides stranded AI along walkable cells to a shifted center',async()=>{
  const arena=await setup;
  const {newRound}=await import('./rules.js');
  const {x:goalX,z:goalZ}=newRound(arena,1,'boundary').zonePlan.at(-1);
  let [x,z]=arena.rally;
  for(let i=0;(x!==goalX || z!==goalZ) && i<2000;i++) {
    const [nextX,nextZ]=arena.homeStep(x,z,goalX,goalZ);
    assert.equal(Math.abs(nextX-x)+Math.abs(nextZ-z),1);
    assert.ok(arena.contains(nextX,nextZ));
    x=nextX; z=nextZ;
  }
  assert.deepEqual([x,z],[goalX,goalZ]);
});
