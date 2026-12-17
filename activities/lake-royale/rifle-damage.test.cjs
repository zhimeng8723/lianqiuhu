const test=require('node:test');
const assert=require('node:assert/strict');

test('gun damage uses the armor for the hit location and the requested level reductions',async()=>{
  const {useRifle}=await import('./rifle.js');
  const {GROUND}=await import('./flight.js');
  const arena={heightAt:()=>0,contains:()=>true};
  const shooter={x:0,z:0,feet:0,yaw:0,pitch:0,stage:GROUND,hp:100,active:0,weapons:[1],loaded:[100],reserve:[0],shot:-100};
  const target={x:0,z:-10,feet:0,stage:GROUND,hp:100,helmet:0,vest:0};
  const fire=(height,helmet,vest)=>{
    shooter.pitch=Math.atan((height-1.72)/10); shooter.shot=-100;
    target.helmet=helmet; target.vest=vest;
    let damage=0; useRifle(shooter,[0,0,1],100,arena,[shooter,target],(_,hit)=>damage=hit);
    return damage;
  };
  for(const [level,factor] of [[0,1],[1,.9],[2,.7],[3,.5]]) {
    assert.ok(Math.abs(fire(1.15,3,level)-15*factor)<1e-9);
    assert.ok(Math.abs(fire(1.7,level,3)-30*factor)<1e-9);
  }
  target.x=.4;
  assert.equal(fire(1.7,0,0),15,'a shot beside the head is a body hit');
});

test('damage falls linearly after half range and shots respect range and cover',async()=>{
  const {useRifle,rifleHit,weapons}=await import('./rifle.js');
  const {GROUND}=await import('./flight.js');
  const arena={heightAt:()=>0,contains:()=>true};
  const shooter={x:0,z:0,feet:0,yaw:0,pitch:0,stage:GROUND,hp:100,active:0,weapons:[1],loaded:[100],reserve:[0],shot:-100};
  const target={x:0,z:-10,feet:0,stage:GROUND,hp:100,helmet:0,vest:0};
  const fire=distance=>{
    target.z=-(distance+.65); shooter.shot=-100;
    let damage=0; useRifle(shooter,[0,0,1],100,arena,[shooter,target],(_,hit)=>damage=hit);
    return damage;
  };
  const range=weapons[1].range;
  assert.equal(fire(range*.5),30);
  assert.ok(Math.abs(fire(range*.75)-25.5)<1e-9);
  assert.ok(Math.abs(fire(range-.001)-21)<.001);
  assert.equal(fire(range+1),0);
  target.z=-10;
  assert.equal(rifleHit({...arena,blocksShot:()=>true},[shooter,target],shooter,range),null);
});

test('grenade damage uses vest reduction without stacking the helmet',async()=>{
  const {newRound,stepRound}=await import('./rules.js');
  const {GROUND}=await import('./flight.js');
  const arena={bounds:{minX:-100,maxX:100,minZ:-100,maxZ:100},radius:100,
    perimeter:[[-100,-100],[100,-100],[100,100],[-100,100]],rally:[0,0],rallySites:[[0,0]],lootSites:[[0,0]],
    heightAt:()=>0,floorAt:()=>0,contains:()=>true,nearest:(x,z)=>[x,z],homeStep:(x,z)=>[x,z]};
  const blast=(vest,helmet)=>{
    const world=newRound(arena,2,'blast-armor'), player=world.players[0];
    Object.assign(player,{x:0,z:0,y:0,stage:GROUND,vest,helmet});
    world.players[1].stage=GROUND; world.players[1].x=50;
    world.throws=[{id:1,type:0,active:0,timer:1,owner:1,x:1,y:.08,z:0,vx:0,vy:0,vz:0}];
    stepRound(world,arena,[[],[]]);
    return 100-player.hp;
  };
  const base=blast(0,0);
  assert.ok(base>0);
  for(const [level,factor] of [[1,.9],[2,.7],[3,.5]])
    assert.ok(Math.abs(blast(level,3)-base*factor)<1e-9);
});
