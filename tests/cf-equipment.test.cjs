const assert = require('node:assert/strict');
const test = require('node:test');

const modules = Promise.all([
  import('../activities/cf-trial/rules.js'),
  import('../activities/cf-trial/weapons.js'),
  import('../activities/cf-trial/room.js'),
]);
const fixture = {
  terrain: { surface: () => 3 },
  boundary: [[0, 0], [96, 0], [96, 96], [0, 96]],
  center: [36, 36],
};

function playerSteps(world, rules) {
  return (weapon, { buttons = 0, tap = 0, pitch = 0, backpack = 0 } = {}) => {
    const inputs = world.players.map(player => rules.idleInput(player.yaw, player.weapon));
    inputs[0] = [0, 0, 0, pitch, buttons, rules.packWeaponTap(weapon, tap), backpack];
    rules.stepMatch(world, inputs);
  };
}

test('backpacks are accepted only at this round’s spawn before a firearm is fired', async () => {
  const [rules, { BACKPACKS, KNIFE }] = await modules;
  const world = rules.createMatch(fixture);
  const [player] = world.players;
  const step = playerSteps(world, rules);
  const [spawnX, , spawnZ] = world.layout.points[2];
  player.x = spawnX + 10.1;
  player.z = spawnZ;
  step(2, { backpack: 6 });
  assert.equal(player.backpack, 0);
  player.x = spawnX + 10;
  step(2, { backpack: 6 });
  assert.equal(player.backpack, 2, 'exactly 10 m is allowed');
  assert.equal(player.weapon, 2);
  step(3);
  assert.equal(player.weapon, 2, 'a primary from another backpack cannot be equipped');
  step(BACKPACKS[2].secondary);
  assert.equal(player.weapon, BACKPACKS[2].secondary);

  world.phase = rules.PHASE_LIVE;
  world.phaseTicksLeft = 1800;
  step(KNIFE, { buttons: rules.BTN_FIRE });
  step(1, { backpack: 5 });
  assert.equal(player.backpack, 1, 'melee does not count as firing a firearm');

  for (let i = 0; i < 16; i++) step(1);
  step(1, { buttons: rules.BTN_FIRE });
  const ammo = player.inventory[1].ammo;
  assert.ok(player.firedThisRound);
  assert.equal(ammo, 29);
  step(BACKPACKS[1].secondary);
  step(1, { backpack: 7 });
  assert.equal(player.backpack, 1);
  assert.equal(player.inventory[1].ammo, ammo, 'switching slots preserves the magazine');
  assert.equal(rules.snapshotMatch(world)[1][0][10] & rules.FLAG_CAN_CHANGE_BACKPACK, 0);

  rules.resetRound(world, 2);
  step(3, { backpack: 7 });
  assert.equal(player.backpack, 1, 'a stale request cannot cross into another round');
  step(3, { backpack: 11 });
  assert.equal(player.backpack, 3);
});

test('grenade, smoke and flash consume separate charges and publish their effects', async () => {
  const [rules, { GRENADE, SMOKE, FLASH, getWeapon }] = await modules;
  for (const item of [GRENADE, SMOKE, FLASH]) {
    const world = rules.createMatch(fixture);
    const player = world.players[0], opponent = world.players[5];
    const [x, y, z] = world.layout.points[2];
    Object.assign(player, { x, y, z });
    Object.assign(opponent, { x, y, z: z - 3 });
    world.phase = rules.PHASE_LIVE;
    world.phaseTicksLeft = 1800;
    const step = playerSteps(world, rules);
    step(item, { tap: 1, pitch: -0.9 });
    let snap = rules.snapshotMatch(world);
    assert.ok(rules.validSnapshot(snap));
    assert.equal(snap[4][0][0], item);
    assert.equal(player.inventory[item].ammo, 0);
    assert.equal(player.inventory[item === GRENADE ? SMOKE : GRENADE].ammo, 1);
    for (let i = 0; i < 26; i++) step(item, { tap: 1, buttons: rules.BTN_FIRE });
    if (item === GRENADE) assert.ok(opponent.hp < 100);
    if (item === SMOKE) assert.equal(rules.snapshotMatch(world)[4][0][4], 1);
    if (item === FLASH) assert.ok(opponent.flashUntil > world.tick);
    assert.ok(world.throwables.length <= 1, getWeapon(item).name);

    step(2, { backpack: 6 });
    assert.equal(player.inventory[item].ammo, 0, 'changing backpacks cannot refill a throwable');
    rules.resetRound(world, 2);
    assert.equal(player.inventory[item].ammo, 1);
    snap = rules.snapshotMatch(world);
    assert.deepEqual(snap[4], []);
  }
});

test('throwing selects the next available utility and ignores stale inputs for an exhausted slot', async () => {
  const [rules, { BACKPACKS, GRENADE, SMOKE, FLASH }] = await modules;
  const world = rules.createMatch(fixture);
  const [player] = world.players;
  const step = playerSteps(world, rules);
  world.phase = rules.PHASE_LIVE;
  world.phaseTicksLeft = rules.ROUND_TIME_TICKS;
  step(GRENADE, { tap: 1 });
  assert.equal(player.weapon, SMOKE);
  for (let i = 0; i < 10; i++) step(GRENADE, { tap: 1, buttons: rules.BTN_FIRE });
  step(GRENADE, { tap: 2 });
  assert.equal(player.weapon, SMOKE);
  assert.equal(player.inventory[SMOKE].ammo, 1);
  step(SMOKE, { tap: 3 });
  assert.equal(player.weapon, FLASH);
  for (let i = 0; i < 10; i++) step(SMOKE, { tap: 3 });
  step(FLASH, { tap: 4 });
  const { primary } = BACKPACKS[player.backpack];
  assert.equal(player.weapon, primary);
  for (let i = 0; i < 12; i++) step(FLASH, { tap: 4, buttons: rules.BTN_FIRE });
  assert.equal(player.inventory[primary].ammo, 58);
});

test('smoke covers a wider line of sight and flash duration uses the doubled baseline', async () => {
  const [rules] = await modules;
  const { FLASH_TICKS, smokeObscures } = await import('../activities/cf-trial/throwables.js');
  const cloud = [{ x: 0, y: 1.2, z: 0, smoking: true }];
  assert.ok(smokeObscures(cloud, { x: -10, y: 0, z: 7.1 }, { x: 10, y: 0, z: 7.1 }));
  assert.equal(smokeObscures(cloud, { x: -10, y: 0, z: 7.3 }, { x: 10, y: 0, z: 7.3 }), false);
  assert.equal(FLASH_TICKS * rules.STEP_MS, 3500);
});

test('room owner confirms team changes without moving incumbents and applies the AI setting', async () => {
  const [, , { DemolitionRoom }] = await modules;
  const member = (playerId, team, v = 1) => ({
    playerId, customPlayerStatus: 1, customPlayerProperties: JSON.stringify({ name: playerId, team, v }),
  });
  const members = [
    member('host', 0), member('ct2', 0), member('ct3', 0), member('ct4', 0),
    member('guestA', 1), member('guestB', 1),
  ];
  const writes = [];
  const lobbies = [];
  const room = {
    roomCode: 'demo-code', ownerId: 'host', players: members, isLock: 0,
    updateRoomProperties: props => writes.push(props),
    startFrameSync() {},
  };
  const peer = new DemolitionRoom({
    ...fixture,
    fillBots: false,
    onLobby: info => lobbies.push(info),
    onFail: assert.fail,
  });
  Object.assign(peer, {
    room, self: 'host', phase: 'lobby',
    session: { room, roomConnected: true, disconnectedPlayers: new Set(), connectedPlayers: new Set(members.map(p => p.playerId)) },
  });
  room.customRoomProperties = JSON.stringify({ bots: false, seats: Array(10).fill(null) });
  const confirm = () => {
    assert.equal(writes.length, 1);
    Object.assign(room, writes.shift());
    peer.changed();
  };
  peer.changed();
  confirm();
  let lobby = lobbies.at(-1);
  assert.equal(lobby.roomCode, 'demo-code');
  assert.equal(lobby.fillBots, false);
  assert.equal(lobby.allReady, true);

  const firstTeam = lobby.slots.slice(0, 5).filter(Boolean);
  Object.assign(members[4], member('guestA', 0, 2));
  Object.assign(members[5], member('guestB', 0, 2));
  peer.changed();
  confirm();
  lobby = lobbies.at(-1);
  assert.deepEqual(lobby.slots.slice(0, 5).filter(id => firstTeam.includes(id)), firstTeam);
  assert.ok(lobby.slots.slice(0, 5).includes('guestA'));
  assert.ok(lobby.slots.slice(5).includes('guestB'));

  Object.assign(members[4], member('guestA', 1, 3));
  peer.changed();
  confirm();
  assert.ok(lobbies.at(-1).slots.slice(5).includes('guestB'), 'a rejected request cannot apply late');
  peer.setFillBots(true);
  assert.equal(lobbies.at(-1).botsPending, true);
  confirm();
  assert.equal(lobbies.at(-1).fillBots, true);
  peer.setFillBots(false);
  confirm();
  peer.startMatch();
  await Promise.resolve();
  confirm();
  assert.equal(peer.world.players.filter(p => p.vacant && !p.alive).length, 4);
  assert.equal(peer.world.players.some(p => p.isBot), false);
});
