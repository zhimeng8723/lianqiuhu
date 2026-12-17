const test = require('node:test');
const assert = require('node:assert/strict');

let tickDash, dashTicks, dashRechargeTicks, hurtPlayer, free, maps;
test.before(async () => {
  ({tickDash,dashTicks,dashRechargeTicks} = await import('./dash.js'));
  ({hurtPlayer} = await import('./ai.js'));
  ({free} = await import('./collision.js'));
  ({maps} = await import('./maps.js'));
});

function game(player={}) {
  return {
    mapId:0, enemies:[], events:[], stats:{damage:0},
    player:{x:0,y:0,z:27,yaw:0,radius:.39,height:1.82,hp:100,immunity:0,
      dashLeft:0,dashCharges:2,dashCooldown:0,...player}
  };
}

function advance(g,ticks) {
  for (let i=0;i<ticks;i++) tickDash(g,{});
}

test('dash starts immediately, brakes over nine ticks and defaults to horizontal forward', () => {
  const g = game({y:1,pitch:1.2,yaw:Math.PI/2}), p = g.player;
  tickDash(g,{dash:true});
  assert.equal(g.events[0].type,'dash');
  assert.equal(g.events[0].x,0);
  assert.equal(g.events[0].dx,-1);
  assert.equal(p.dashLeft,8);
  assert.ok(p.x<0 && p.x>-4.5);
  p.yaw = 0;
  advance(g,8);
  assert.equal(p.dashLeft,0);
  assert.ok(Math.abs(p.x+4.5)<1e-9);
  assert.equal(p.z,27);
  assert.equal(p.y,1);
});

test('diagonals and partial stick tilts travel the same distance, even during 凝时', () => {
  for (const [forward,right] of [[.3,.3],[-1,-1],[0,1],[-1,0]]) {
    const g = game();
    g.freeze = 1;
    tickDash(g,{dash:true,forward,right});
    advance(g,dashTicks-1);
    const {x,z} = g.player;
    assert.ok(Math.abs(Math.hypot(x,z-27)-4.5)<1e-9);
    assert.ok(Math.abs((right*x+forward*(27-z))/Math.hypot(forward,right)-4.5)<1e-9);
  }
});

test('two charges recover in sequence without restarting the initial timer or stacking mid-dash', () => {
  const g = game(), p = g.player;
  tickDash(g,{dash:true});
  tickDash(g,{dash:true});
  assert.equal(p.dashCharges,1);
  advance(g,dashTicks-2);
  tickDash(g,{dash:true});
  assert.equal(p.dashCharges,0);
  assert.equal(p.dashCooldown,240-dashTicks);
  advance(g,dashTicks-1);
  tickDash(g,{dash:true});
  assert.equal(g.events.length,2);
  assert.equal(p.dashLeft,0);
  advance(g,p.dashCooldown-1);
  assert.equal(p.dashCharges,0);
  tickDash(g,{});
  assert.equal(p.dashCharges,1);
  assert.equal(p.dashCooldown,dashRechargeTicks);
  advance(g,dashRechargeTicks+1);
  assert.equal(p.dashCharges,2);
  assert.equal(p.dashCooldown,0);
});

test('collision substeps respect barriers, machines and the map edge', () => {
  const barrier = game({x:-6,z:20});
  const machine = game();
  machine.enemies.push({x:0,y:0,z:25,radius:.7,height:2.15});
  const edge = game({z:30,yaw:Math.PI});
  for (const g of [barrier,machine,edge]) {
    tickDash(g,{dash:true});
    advance(g,dashTicks-1);
    const p = g.player;
    assert.ok(free(maps[g.mapId],p.x,p.z,p.y,p.radius));
  }
  assert.ok(barrier.player.z>=18+.95/2+.39 && barrier.player.z<20);
  assert.ok(machine.player.z>=25+.7+.39 && machine.player.z<27);
  assert.ok(edge.player.z<=maps[0].nearZ-.39 && edge.player.z>30);
});

test('dash briefly prevents damage and preserves longer existing immunity', () => {
  const g = game();
  tickDash(g,{dash:true});
  assert.equal(g.player.immunity,12);
  hurtPlayer(g,10,g.player,'pulse');
  assert.equal(g.player.hp,100);
  const protectedGame = game({immunity:15});
  tickDash(protectedGame,{dash:true});
  assert.equal(protectedGame.player.immunity,15);
});
