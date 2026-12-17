const assert = require('node:assert/strict');
const test = require('node:test');

test('equipped weapons change movement immediately and retain crouch and scope penalties', async () => {
  const rules = await import('./rules.js');
  const { KNIFE, GRENADE, BACKPACKS, getWeapon } = await import('./weapons.js');
  const world = rules.createMatch({
    terrain: { surface: () => 3 },
    boundary: [[0, 0], [96, 0], [96, 96], [0, 96]],
    center: [36, 36],
  });
  world.phase = rules.PHASE_LIVE;
  world.phaseTicksLeft = 1800;
  const player = world.players[0];
  const [x, y, z] = world.layout.points[2];
  function move(weapon, buttons = 0) {
    Object.assign(player, { x, y, z, vy: 0 });
    const inputs = world.players.map(p => rules.idleInput(p.yaw, p.weapon));
    inputs[0] = [1, 0, 0, 0, buttons, weapon];
    rules.stepMatch(world, inputs);
    return Math.hypot(player.x - x, player.z - z);
  }
  const primary = BACKPACKS[player.backpack].primary;
  const rifle = move(primary);
  const knife = move(KNIFE);
  const grenade = move(GRENADE);
  assert.ok(rifle > 0);
  assert.ok(knife > grenade && grenade > rifle);
  assert.ok(Math.abs(move(primary) - rifle) < 1e-9, 'switching back restores firearm speed');
  assert.ok(Math.abs(move(primary, rules.BTN_CROUCH) / rifle - 3.3 / 6.4) < 1e-9);
  assert.ok(Math.abs(move(primary, rules.BTN_SCOPE) / rifle - 4 / 6.4) < 1e-9);
  assert.ok(getWeapon(3).moveSpeedMps < getWeapon(2).moveSpeedMps);
});

test('weapon walk bobbing smooths out transient speed dropouts without snapping', async () => {
  const { stepWeaponWalkBob } = await import('./viewmodel-effects.js');
  const state = { walkPhase: 0, moveFactor: 0 };
  const dt = 1 / 60;
  let prev = { bobX: 0, bobY: 0 };
  for (let i = 0; i < 40; i++) {
    prev = stepWeaponWalkBob(state, { moveSpeed: 6.0, adsE: 0, dt });
  }
  // Simulate a 1-frame snapshot stall where measured moveSpeed drops to 0, then recovers.
  const duringDrop = stepWeaponWalkBob(state, { moveSpeed: 0, adsE: 0, dt });
  const afterRecover = stepWeaponWalkBob(state, { moveSpeed: 6.0, adsE: 0, dt });
  const jumpOnDrop = Math.hypot(duringDrop.bobX - prev.bobX, duringDrop.bobY - prev.bobY);
  const jumpOnRecover = Math.hypot(afterRecover.bobX - duringDrop.bobX, afterRecover.bobY - duringDrop.bobY);
  assert.ok(jumpOnDrop < 0.0025, `expected smooth transition on speed drop, got ${jumpOnDrop}`);
  assert.ok(jumpOnRecover < 0.0025, `expected smooth transition on speed recovery, got ${jumpOnRecover}`);
});

test('only the bomb carrier can equip C4, plant via fire on site, and produce valid snapshots', async () => {
  const rules = await import('./rules.js');
  const { C4, BACKPACKS } = await import('./weapons.js');
  const world = rules.createMatch({
    terrain: { surface: () => 3 },
    boundary: [[0, 0], [96, 0], [96, 96], [0, 96]],
    center: [36, 36],
  });
  world.phase = rules.PHASE_LIVE;
  world.phaseTicksLeft = 1800;

  const ct = world.players[0];
  const carrierId = world.bomb.carrierId;
  const carrier = world.players[carrierId];
  assert.equal(carrier.team, 1);

  const inputs = world.players.map(p => rules.idleInput(p.yaw, p.weapon));
  inputs[0] = rules.idleInput(ct.yaw, rules.packWeaponTap(C4, 1));
  inputs[carrierId] = rules.idleInput(carrier.yaw, rules.packWeaponTap(C4, 1));
  rules.stepMatch(world, inputs);

  assert.notEqual(ct.weapon, C4, 'non-carrier cannot equip C4');
  assert.equal(carrier.weapon, C4, 'bomb carrier can equip C4');
  assert.equal(rules.validSnapshot(rules.snapshotMatch(world)), true);

  // Move carrier to site A and plant using BTN_FIRE while holding C4.
  const site = world.layout.sites[0];
  Object.assign(carrier, { x: site.x, y: 3, z: site.z, vy: 0 });
  for (let t = 0; t < rules.PLANT_TICKS + 1; t++) {
    const stepInputs = world.players.map(p => rules.idleInput(p.yaw, p.weapon));
    stepInputs[carrierId] = [0, 0, carrier.yaw, 0, rules.BTN_FIRE, rules.packWeaponTap(C4, 2)];
    rules.stepMatch(world, stepInputs);
  }
  assert.equal(world.bomb.state, rules.BOMB_PLANTED);
  assert.equal(carrier.weapon, BACKPACKS[carrier.backpack].primary);
});
