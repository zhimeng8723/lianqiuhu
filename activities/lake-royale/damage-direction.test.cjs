const test=require('node:test');
const assert=require('node:assert/strict');

const arena={bounds:{minX:-150,maxX:150,minZ:-150,maxZ:150},cx:0,cz:0,radius:140,
  perimeter:[[-150,-150],[150,-150],[150,150],[-150,150]],rally:[0,0],rallySites:[],lootSites:[[0,0]],
  heightAt:()=>0,floorAt:()=>0,contains:()=>true,nearest:(x,z)=>[x,z],homeStep:(x,z)=>[x,z]};

test('simultaneous hits keep the strongest source, including the blast position, across snapshots and handoff',async()=>{
  const {newRound,stepRound,snapshot}=await import('./rules.js');
  const {GROUND}=await import('./flight.js');
  const {equip}=await import('./loot.js');
  const {packState,unpackState,packContinuation,restoreRound}=await import('./packets.js');
  const world=newRound(arena,3,'bearing'), [victim,east,north]=world.players;
  for(const p of [victim,east,north]) Object.assign(p,{stage:GROUND,x:0,y:0,z:0});
  east.x=30; north.z=-30;
  equip(east,2); equip(north,1);
  stepRound(world,arena,[[],[0,0,1,-Math.PI/2,-.02,0],[0,0,1,Math.PI,-.02,0]]);
  assert.ok(victim.hp<100);
  assert.deepEqual([victim.hurtTick,victim.hurtSector],[1,4]);
  world.throws=[{id:1,type:0,active:0,timer:1,owner:1,x:-6,y:.1,z:0,vx:0,vy:0,vz:0}];
  stepRound(world,arena,[]);
  assert.deepEqual([victim.hurtTick,victim.hurtSector],[2,12]);
  const state=snapshot(world);
  const received=unpackState(packState(state),world,arena);
  assert.deepEqual(received,state);
  const migrated=newRound(arena,3,'bearing');
  assert.ok(restoreRound(migrated,received,packContinuation(world),arena));
  assert.equal(migrated.players[0].hurtTick,2);
  assert.equal(migrated.players[0].hurtSector,12);
  world.tick=710; victim.x=145;
  const hp=victim.hp;
  stepRound(world,arena,[]);
  assert.ok(victim.hp<hp);
  assert.deepEqual([victim.hurtTick,victim.hurtSector],[2,12]);
});

test('the damage arc follows camera rotation, fades after skipped ticks and clears on spectating',async()=>{
  const {drawDamageIndicator}=await import('./damage-indicator.js');
  const el={hidden:true,style:{}}, player={hurtTick:25,hurtSector:4};
  drawDamageIndicator(el,player,25,0,0);
  assert.equal(el.hidden,false);
  assert.equal(el.style.transform,`translate(-50%,-50%) rotate(${Math.PI/2}rad)`);
  drawDamageIndicator(el,player,25,Math.PI/2,50);
  assert.equal(el.style.transform,'translate(-50%,-50%) rotate(0rad)');
  drawDamageIndicator(el,player,33,Math.PI,0);
  assert.equal(el.style.opacity,'0.5');
  drawDamageIndicator(el,player,33,Math.PI,201);
  assert.equal(el.hidden,true);
  drawDamageIndicator(el,player,25,0,0);
  drawDamageIndicator(el,null,25,0,0);
  assert.equal(el.hidden,true);
});
