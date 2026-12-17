const assert = require('node:assert/strict');
const test = require('node:test');

test('CF and bridge controls follow the rotated stage and release contacts on a change to native landscape', async t => {
  const { bindInput } = await import('./input.js');
  const { BTN_FIRE } = await import('./rules.js');
  const controller = new AbortController();
  const previous = { window: global.window, document: global.document };
  global.window = new EventTarget();
  global.document = new EventTarget();
  t.after(() => {
    controller.abort();
    Object.assign(global, previous);
  });
  window.LakeOrientation = { delta: (dx, dy) => [dy, -dx] };

  const target = () => Object.assign(new EventTarget(), { setPointerCapture() {} });
  const canvas = target(), stick = target(), fire = target();
  fire.classList = { add() {}, remove() {} };
  stick.firstElementChild = { style: {} };
  stick.getBoundingClientRect = () => ({ left: 20, top: 40, width: 100, height: 100 });
  const aim = { yaw: 0, pitch: 0 };
  const input = bindInput({
    querySelector: name => ({ '.cf-view': canvas, '.cf-stick': stick, '.cf-fire': fire })[name],
    querySelectorAll: () => [],
  }, aim, { signal: controller.signal });
  function touch(element, type, pointerId, clientX, clientY) {
    element.dispatchEvent(Object.assign(new Event(type), { pointerType: 'touch', pointerId, clientX, clientY }));
  }

  // A screen-right contact is forward and a downward drag is a right turn.
  touch(stick, 'pointerdown', 1, 88, 90);
  assert.deepEqual(input.sample(0).slice(0, 2), [0, -.5]);
  assert.equal(stick.firstElementChild.style.transform, 'translate(0px,-18px)');
  touch(canvas, 'pointerdown', 2, 100, 300);
  touch(canvas, 'pointermove', 2, 100, 340);
  assert.ok(aim.yaw > 0);
  assert.equal(aim.pitch, 0);
  touch(fire, 'pointerdown', 3, 100, 620);
  touch(fire, 'pointermove', 3, 120, 620);
  assert.ok(aim.pitch > 0);
  assert.ok(input.sample(0)[4] & BTN_FIRE);

  const before = { ...aim };
  window.LakeOrientation.delta = (dx, dy) => [dx, dy];
  window.dispatchEvent(new Event('lakeorientationchange'));
  touch(stick, 'pointermove', 1, 300, 80);
  touch(canvas, 'pointermove', 2, 400, 80);
  touch(fire, 'pointermove', 3, 500, 80);
  assert.equal(stick.firstElementChild.style.transform, '');
  assert.deepEqual(aim, before);
  const [x, z, , , buttons] = input.sample(0);
  assert.equal(Math.hypot(x, z), 0);
  assert.equal(buttons, 0);

  touch(canvas, 'pointerdown', 4, 100, 200);
  touch(canvas, 'lostpointercapture', 2, 400, 80);
  touch(canvas, 'pointermove', 4, 140, 200);
  assert.ok(aim.yaw > before.yaw);
  assert.equal(aim.pitch, before.pitch);
  touch(stick, 'pointerdown', 5, 70, 72);
  touch(stick, 'lostpointercapture', 1, 300, 80);
  assert.equal(stick.firstElementChild.style.transform, 'translate(0px,-18px)');
});
