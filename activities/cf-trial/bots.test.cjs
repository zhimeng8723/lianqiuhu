const assert = require('node:assert/strict');
const test = require('node:test');

const fixture = {
  terrain: {
    surface: () => 3,
    buildingAt: (x, z, r) => x + r >= 44 && x - r <= 52 && z + r >= 37 && z - r <= 59,
  },
  boundary: [[0, 0], [96, 0], [96, 96], [0, 96]],
  center: [16, 48],
  layoutAnchors: [[79, 48], [79, 75], [14, 18], [15, 48]],
  isBotMask: Array(10).fill(true),
};

test('attackers vary main site and group size while the carrier follows the main group', async () => {
  const { createMatch, resetRound } = await import('./rules.js');
  const { BotDirector } = await import('./bots.js');
  const director = new BotDirector();
  const mainSites = new Set();
  const mainGroupSizes = new Set();
  const assignments = new Set();

  for (let seed = 1; seed <= 12; seed++) {
    const world = createMatch({ ...fixture, seed });
    director.computeInput(world, world.bomb.carrierId);
    const mainSite = director.memory[world.bomb.carrierId].roleGoal;
    const goals = director.memory.slice(5).map(mem => mem.roleGoal.id);
    mainSites.add(mainSite.id);
    mainGroupSizes.add(goals.filter(goal => goal === mainSite.id).length);
    assignments.add(goals.join(''));
    assert.equal(world.rng, seed);

    const replay = new BotDirector();
    replay.assignRound(createMatch({ ...fixture, seed }));
    assert.deepEqual(director.memory, replay.memory);
  }

  assert.deepEqual(mainSites, new Set(['A', 'B']));
  assert.deepEqual(mainGroupSizes, new Set([3, 4, 5]));
  assert.ok(assignments.size > 4);

  const world = createMatch({ ...fixture, seed: 1 });
  const roundPlans = new Set();
  for (let round = 1; round <= 6; round++) {
    resetRound(world, round);
    director.computeInput(world, world.bomb.carrierId);
    roundPlans.add(director.memory.slice(5).map(mem => mem.roleGoal.id).join(''));
  }
  assert.ok(roundPlans.size > 2, 'a rematch is not required to see the attack plan change');
});

test('attackers can hold a different approach until the bomb objective changes', async () => {
  const { BOMB_DROPPED, BOMB_PLANTED, PHASE_LIVE, createMatch, idleInput, stepMatch } = await import('./rules.js');
  const { BotDirector } = await import('./bots.js');
  const world = createMatch({ ...fixture, seed: 2 });
  world.phase = PHASE_LIVE;
  const director = new BotDirector();
  director.assignRound(world);
  const player = world.players.find(p => director.memory[p.id].preferAlternate);
  const mem = director.memory[player.id];
  const { x, z } = mem.roleGoal;
  const direct = world.nav.findPath(player.x, player.z, x, z);
  director.computeInput(world, player.id);
  const alternate = mem.path;

  assert.deepEqual(alternate.at(-1), { x, z });
  assert.ok(alternate.some(point => direct.every(wp => Math.hypot(wp.x - point.x, wp.z - point.z) >= 4)));
  for (const point of alternate) {
    const [col, row] = world.nav.worldToCell(point.x, point.z);
    assert.ok(world.nav.walkable[row * world.nav.cols + col]);
  }

  for (let tick = 0; tick < 55; tick++) {
    stepMatch(world, world.players.map(p =>
      p === player ? director.computeInput(world, p.id) : idleInput(p.yaw, p.weapon)));
  }
  assert.equal(mem.path, alternate);
  assert.ok(mem.pathIdx >= 4);

  Object.assign(world.bomb, { state: BOMB_DROPPED, x: 31, z: 21 });
  director.computeInput(world, player.id);
  assert.deepEqual(mem.path.at(-1), { x: 31, z: 21 });

  Object.assign(world.bomb, { state: BOMB_PLANTED, x: 79, z: 75 });
  const guard = world.players[0];
  director.computeInput(world, guard.id);
  assert.deepEqual(director.memory[guard.id].path.at(-1), { x: 79, z: 75 });
});

test('teammates assigned to the same site separate instead of overlapping on site center', async () => {
  const { PHASE_LIVE, createMatch, idleInput, stepMatch } = await import('./rules.js');
  const { BotDirector } = await import('./bots.js');
  const world = createMatch({ ...fixture, seed: 3 });
  world.phase = PHASE_LIVE;
  const director = new BotDirector();
  director.assignRound(world);

  const siteA = world.layout.sites[0];
  const defenders = world.players.filter(p => p.team === 0).slice(0, 2);
  const farAttacker = world.players.find(p => p.team === 1);
  for (const p of world.players) {
    if (!defenders.includes(p) && p !== farAttacker) p.alive = false;
  }
  for (const d of defenders) {
    director.memory[d.id].roleGoal = siteA;
    Object.assign(d, { x: siteA.x, y: siteA.y, z: siteA.z });
  }

  for (let tick = 0; tick < 45; tick++) {
    stepMatch(world, world.players.map(p =>
      defenders.includes(p) ? director.computeInput(world, p.id) : idleInput(p.yaw, p.weapon)));
  }

  const dist = Math.hypot(defenders[0].x - defenders[1].x, defenders[0].z - defenders[1].z);
  assert.ok(dist >= 2.2, `expected defenders to separate, got distance ${dist.toFixed(2)}m`);
});

test('bot combat behavior differentiates AWM sniper, SMG rusher, sidearm fallback, and rear-hit turn', async () => {
  const { BTN_SCOPE, PHASE_LIVE, createMatch, unpackWeaponId } = await import('./rules.js');
  const { BACKPACKS } = await import('./weapons.js');
  const { BotDirector } = await import('./bots.js');
  const world = createMatch({ ...fixture, seed: 4, weapons: [3, 0, 1, 2, 2, 1, 1, 2, 0, 3] });
  world.phase = PHASE_LIVE;
  const director = new BotDirector();
  director.assignRound(world);

  const sniper = world.players[0]; // backpack 3 -> AWM + Deagle
  const rusher = world.players[1]; // backpack 0 -> dual-smg + M9
  const enemy = world.players[5];
  for (const p of world.players) {
    if (p !== sniper && p !== rusher && p !== enemy) p.alive = false;
  }

  // Mid-long range (24m): sniper scopes in, rusher advances without scoping
  Object.assign(sniper, { x: 20, y: 3, z: 20, yaw: Math.PI / 2, pitch: 0 });
  Object.assign(rusher, { x: 20, y: 3, z: 24, yaw: Math.PI / 2, pitch: 0 });
  Object.assign(enemy, { x: 44, y: 3, z: 20, yaw: -Math.PI / 2, pitch: 0 });
  const sniperLong = director.computeInput(world, sniper.id);
  const rusherLong = director.computeInput(world, rusher.id);
  assert.ok((sniperLong[4] & BTN_SCOPE) !== 0, 'sniper should scope at long range');
  assert.equal(rusherLong[4] & BTN_SCOPE, 0, 'dual-smg rusher should not scope');
  assert.ok(rusherLong[0] > 0.25, 'rusher should push toward mid-range enemy');

  // Close range (6m): sniper switches to secondary sidearm
  Object.assign(enemy, { x: 26, y: 3, z: 20 });
  const sniperClose = director.computeInput(world, sniper.id);
  assert.equal(unpackWeaponId(sniperClose[5]), BACKPACKS[sniper.backpack].secondary);

  // Rear damage without line of sight: bot turns toward attacker yaw
  enemy.alive = false;
  Object.assign(rusher, { yaw: 0, lastDamagedTick: world.tick, lastAttackerYaw: Math.PI * 0.85 });
  const rearTurn = director.computeInput(world, rusher.id);
  assert.ok(rearTurn[2] > 0.1, 'bot should turn toward rear attacker after taking damage');
});
