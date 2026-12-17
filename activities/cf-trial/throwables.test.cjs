const assert = require('node:assert/strict');
const test = require('node:test');

const modules = Promise.all([import('./throwables.js'), import('./rules.js'), import('./weapons.js'), import('./input.js')]);

test('the throw preview follows the same wall bounce and final position as the match', async () => {
  const [{ previewThrow }, { createMatch, direction, idleInput, packWeaponTap, snapshotMatch,
    validSnapshot, stepMatch, STEP_MS, PHASE_LIVE, ROUND_TIME_TICKS }, { GRENADE }] = await modules;
  const terrain = { surface: () => 3 };
  const world = createMatch({ terrain, boundary: [[0, 0], [96, 0], [96, 96], [0, 96]], center: [40, 40] });
  const player = world.players[0];
  Object.assign(player, { x: 40, y: 3, z: 40 });
  world.terrain.cover = [{ min: [35, 3, 37], max: [45, 7, 37.4] }];
  world.phase = PHASE_LIVE;
  world.phaseTicksLeft = ROUND_TIME_TICKS;
  const pitch = 0.1;
  const points = previewThrow({ ...player, weapon: GRENADE }, direction(0, pitch), STEP_MS / 1000, world.terrain);
  const [firstX, , firstZ] = points[0];
  const end = points.at(-1);
  assert.equal(firstX, player.x);
  assert.ok(firstZ < player.z && firstZ > 37.4);
  assert.ok(end[2] > firstZ, 'the wall sends the throwable back toward the thrower');
  assert.ok(points.every(([, y, z]) => y >= 3.12 && z > 37.4));

  const inputs = world.players.map(p => idleInput(p.yaw, p.weapon));
  inputs[0] = [0, 0, 0, pitch, 0, packWeaponTap(GRENADE, 1)];
  stepMatch(world, inputs);
  assert.ok(validSnapshot(snapshotMatch(world)));
  let burst;
  for (let ticks = 0; ticks < 24; ticks++) {
    stepMatch(world, inputs);
    burst = world.events.find(event => event.type === 'utility');
  }
  assert.deepEqual([burst.x, burst.y, burst.z], end);
});

function fireInputFixture(t, bindInput, weapon) {
  const canvas = new EventTarget();
  canvas.focus = () => {};
  const fire = new EventTarget();
  fire.classList = { add() {}, remove() {} };
  fire.setPointerCapture = () => {};
  const windowTarget = new EventTarget();
  const documentTarget = new EventTarget();
  const globals = { window: globalThis.window, document: globalThis.document };
  Object.assign(globalThis, { window: windowTarget, document: documentTarget });
  const controller = new AbortController();
  t.after(() => {
    controller.abort();
    Object.assign(globalThis, globals);
  });
  const aim = { yaw: 0, pitch: 0 };
  const input = bindInput({
    querySelector: selector => ({ '.cf-view': canvas, '.cf-fire': fire })[selector],
    querySelectorAll: () => [],
  }, aim, { signal: controller.signal });
  input.syncEquipment({ backpack: weapon.DEFAULT_BACKPACK, canChangeBackpack: false, throwableMask: 7 }, 1, true);
  const dispatch = (target, type, values) => target.dispatchEvent(Object.assign(new Event(type), values));
  const select = code => dispatch(windowTarget, 'keydown', { code });
  const pointer = (target, type, options) => dispatch(target, type, {
    pointerId: 1, pointerType: 'mouse', button: 0, clientX: 0, clientY: 0, ...options,
  });
  return { aim, input, canvas, fire, windowTarget, select, pointer };
}

test('mouse and touch hold aim, release once, and cancel without spending a charge', async t => {
  const [, { BTN_FIRE, unpackTapSerial }, weapons, { bindInput }] = await modules;
  const { aim, input, canvas, fire, windowTarget, select, pointer } = fireInputFixture(t, bindInput, weapons);
  const sample = () => input.sample(0.05);
  const taps = packet => unpackTapSerial(packet[5]);
  select('Digit4');
  pointer(canvas, 'pointerdown');
  assert.ok(input.throwAiming);
  let packet = sample();
  assert.equal(taps(packet), 0);
  assert.equal(packet[4] & BTN_FIRE, 0);
  pointer(canvas, 'pointermove', { clientX: 50, clientY: -50 });
  const releasedPitch = aim.pitch;
  pointer(windowTarget, 'pointerup');
  aim.pitch = 0;
  packet = sample();
  assert.equal(packet[3], releasedPitch);
  assert.equal(taps(packet), 1);
  assert.equal(taps(sample()), 1);
  assert.equal(input.throwAiming, false);

  const touch = { pointerType: 'touch', pointerId: 2 };
  pointer(fire, 'pointerdown', touch);
  pointer(fire, 'pointermove', { ...touch, clientY: 50 });
  assert.ok(aim.pitch < 0);
  assert.equal(taps(sample()), 1);
  pointer(windowTarget, 'pointercancel', touch);
  pointer(windowTarget, 'pointerup', touch);
  assert.equal(taps(sample()), 1);
  assert.equal(input.throwAiming, false);

  pointer(fire, 'pointerdown', touch);
  pointer(windowTarget, 'pointerup', touch);
  assert.equal(taps(sample()), 2);
  assert.equal(input.throwAiming, false);

  pointer(canvas, 'pointerdown');
  windowTarget.dispatchEvent(new Event('blur'));
  pointer(windowTarget, 'pointerup');
  assert.equal(taps(sample()), 2);
  assert.equal(input.throwAiming, false);

  pointer(canvas, 'pointerdown');
  select('Digit1');
  pointer(windowTarget, 'pointerup');
  packet = sample();
  assert.equal(taps(packet), 2);
  assert.equal(packet[4] & BTN_FIRE, 0);
  pointer(canvas, 'pointerdown');
  packet = sample();
  assert.equal(taps(packet), 3);
  assert.equal(packet[4] & BTN_FIRE, BTN_FIRE);
});
