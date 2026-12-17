const assert = require('node:assert/strict');
const test = require('node:test');

test('AI damage is halved for knives and grenades while player damage is unchanged', async () => {
  const rules = await import('./rules.js');
  const { GRENADE, KNIFE } = await import('./weapons.js');

  function damage(isBot, weapon) {
    const world = rules.createMatch({ terrain: { surface: () => 3 },
      boundary: [[0, 0], [96, 0], [96, 96], [0, 96]], center: [40, 40] });
    world.phase = rules.PHASE_LIVE;
    world.phaseTicksLeft = 1800;
    const attacker = world.players[0];
    const target = world.players[5];
    Object.assign(attacker, { x: 12, y: 3, z: 12, isBot });
    Object.assign(target, { x: 12, y: 3, z: 10.5, ac: 0 });
    for (const player of world.players) {
      if (player !== attacker && player !== target) player.alive = false;
    }
    const inputs = world.players.map(p => rules.idleInput(p.yaw, p.weapon));
    if (weapon === KNIFE) {
      inputs[0] = [0, 0, 0, 0, rules.BTN_FIRE, KNIFE];
    } else {
      world.throwables.push({ weaponId: GRENADE, ownerId: attacker.id,
        x: target.x, y: target.y + 1.56, z: target.z, until: 0 });
    }
    rules.stepMatch(world, inputs);
    return 100 - target.hp;
  }

  assert.equal(damage(false, KNIFE), 55);
  assert.equal(damage(true, KNIFE), 28);
  assert.equal(damage(false, GRENADE), 80);
  assert.equal(damage(true, GRENADE), 40);
});
