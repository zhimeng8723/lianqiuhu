const test=require('node:test');
const assert=require('node:assert/strict');

test('AI attacks deal half damage while player attacks retain their damage',async()=>{
  const {newRound,stepRound}=await import('./rules.js');
  const {GROUND}=await import('./flight.js');
  const arena={bounds:{minX:-100,maxX:100,minZ:-100,maxZ:100},radius:100,
    perimeter:[[-100,-100],[100,-100],[100,100],[-100,100]],rally:[0,0],rallySites:[[0,0]],lootSites:[[0,0]],
    heightAt:()=>0,floorAt:()=>0,contains:()=>true,nearest:(x,z)=>[x,z],homeStep:(x,z)=>[x,z]};
  function attack(owner,target,grenade) {
    const world=newRound(arena,2,'ai-damage');
    const shooter=world.players[owner],victim=world.players[target];
    Object.assign(shooter,{x:0,z:0,y:0,stage:GROUND,yaw:0,pitch:0,weapons:[1,0],loaded:[26,0],shot:-100});
    Object.assign(victim,{x:0,z:-10,y:0,stage:GROUND,helmet:1,vest:1});
    const inputs=[];
    if(grenade) world.throws=[{id:1,type:0,active:0,timer:1,owner,x:1,y:.08,z:-10,vx:0,vy:0,vz:0}];
    else inputs[owner]=[0,0,1,0,0];
    stepRound(world,arena,inputs);
    return 100-victim.hp;
  }
  for(const grenade of [false,true]) {
    const playerDamage=attack(1,0,grenade);
    assert.ok(playerDamage>0);
    assert.ok(Math.abs(attack(2,0,grenade)-playerDamage*.5)<1e-9);
    assert.ok(Math.abs(attack(2,3,grenade)-playerDamage*.5)<1e-9);
  }
});
