const test=require('node:test');
const assert=require('node:assert/strict');

test('death crates retain contents and allow partial and single claims',async()=>{
  const {crateItems,nearbyItems,collect,AMMO,GUN}=await import('./loot.js');
  const {ELIMINATED,GROUND}=await import('./flight.js');
  const victim={stage:ELIMINATED,x:0,y:2,z:0,weapons:[1,0],loaded:[7,0],reserve:[40,0,0],meds:1,frags:1,smokes:1,pack:1,helmet:1,vest:0};
  const player={stage:GROUND,x:0,y:2,z:0,weapons:[0,0],loaded:[0,0],active:0,reserve:[100,0,0],meds:0,frags:0,smokes:0,pack:0,helmet:0,vest:0,reloadUntil:0};
  const state={players:[victim,player],loot:[],taken:new Uint8Array(),drops:[],tick:10,dropId:0};
  const arena={heightAt:()=>2,floorAt:()=>2};
  let rows=nearbyItems([],state.taken,[],10,player,arena,state.players);
  assert.equal(crateItems(victim).length,7);
  collect(state,player,arena,1,rows.find(row=>row.item.type===AMMO).target);
  assert.equal(player.reserve[0],120); assert.equal(victim.reserve[0],20);
  rows=nearbyItems([],state.taken,[],10,player,arena,state.players);
  const gun=rows.find(row=>row.item.type===GUN).target;
  collect(state,player,arena,1,gun);
  assert.deepEqual(player.weapons,[1,0]); assert.equal(player.loaded[0],7);
  collect(state,player,arena,1,gun);
  assert.equal(crateItems(victim).some(item=>item.type===GUN),false);
});

test('collectAll upgrades pack first, claims meds and grenades, and never overwrites full weapon slots',async()=>{
  const {collectAll,crateItems}=await import('./loot.js');
  const {ELIMINATED,GROUND}=await import('./flight.js');
  const victim={stage:ELIMINATED,x:0,y:2,z:0,weapons:[3,0],loaded:[5,0],reserve:[0,50,0],meds:5,frags:2,smokes:2,pack:2,helmet:2,vest:2};
  const player={stage:GROUND,x:0,y:2,z:0,weapons:[1,2],loaded:[26,24],active:0,reserve:[110,10,0],meds:0,frags:0,smokes:0,pack:0,helmet:0,vest:0,reloadUntil:0};
  const state={players:[victim,player],loot:[],taken:new Uint8Array(),drops:[],tick:10,dropId:0};
  const arena={heightAt:()=>2,floorAt:()=>2};
  collectAll(state,player,arena,1);
  assert.equal(player.pack,2);
  assert.equal(player.helmet,2);
  assert.equal(player.vest,2);
  assert.equal(player.meds,5);
  assert.equal(player.frags,2);
  assert.equal(player.smokes,2);
  assert.equal(player.reserve[1],60);
  assert.deepEqual(player.weapons,[1,2]);
  assert.equal(crateItems(victim).some(item=>item.type===0),true);
});

test('frag and smoke grenades detonate, deal damage, block AI sight, and round-trip through packets',async()=>{
  const {newRound,stepRound,snapshot,clearShot,FRAG_FUSE,SMOKE_FUSE}=await import('./rules.js');
  const {GROUND}=await import('./flight.js');
  const {THROW_FRAG,THROW_SMOKE,ITEM_TARGET}=await import('./commands.js');
  const {packState,unpackState}=await import('./packets.js');
  const bounds={minX:-100,maxX:100,minZ:-100,maxZ:100};
  const arena={bounds,radius:100,perimeter:[[-100,-100],[100,-100],[100,100],[-100,100]],rally:[0,0],rallySites:[[0,0]],lootSites:[[0,0]],
    heightAt:()=>0,floorAt:()=>0,contains:()=>true,nearest:(x,z)=>[x,z],homeStep:(x,z)=>[x,z]};
  const world=newRound(arena,2,'grenade-test');
  const [p0,p1]=world.players;
  p0.stage=GROUND; p0.x=0; p0.z=0; p0.y=0; p0.frags=1; p0.smokes=1;
  p1.stage=GROUND; p1.x=0; p1.z=-14; p1.y=0;
  const throwInput=action=>{
    const row=Array(ITEM_TARGET+1).fill(0);
    row[3]=0; row[4]=0; row[action]=1;
    return row;
  };
  stepRound(world,arena,[throwInput(THROW_FRAG),[]]);
  assert.equal(p0.frags,0);
  assert.equal(world.throws.length,1);
  for(let t=0;t<FRAG_FUSE;t++) stepRound(world,arena,[[],[]]);
  assert.ok(p1.hp<100,'frag explosion should damage nearby target');

  p0.x=0; p0.z=0; p1.x=0; p1.z=-12;
  stepRound(world,arena,[throwInput(THROW_SMOKE),[]]);
  for(let t=0;t<SMOKE_FUSE;t++) stepRound(world,arena,[[],[]]);
  const smoke=world.throws.find(t=>t.type===1 && t.active===1);
  assert.ok(smoke,'smoke should activate');
  const snap=snapshot(world);
  const unpacked=unpackState(packState(snap),world,arena);
  assert.equal(unpacked.throws.length,snap.throws.length);
  assert.equal(clearShot(arena,p0,{x:smoke.x,z:smoke.z-8,y:0},world.throws),false);
});
