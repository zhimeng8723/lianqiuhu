const test = require('node:test');
const assert = require('node:assert/strict');

test('氮气键以实际气量判定可用、满槽和消耗，弹射窗口独立', async () => {
  const { updateBoostButton } = await import('./touch-actions.js');
  const { triggerBoost } = await import('./physics.js');
  const attrs = {};
  const button = {
    dataset: {}, lastElementChild: {},
    style: { setProperty(key, value) { attrs[key] = value; } },
    setAttribute(key, value) { attrs[key] = value; },
  };
  function check(gauge, level, percent, disabled, countdown = false, green = false) {
    updateBoostButton(button, gauge, countdown, green);
    assert.equal(button.dataset.level, level);
    assert.equal(button.lastElementChild.textContent, percent);
    assert.equal(attrs['--charge'], percent);
    assert.equal(attrs['aria-disabled'], String(disabled));
  }
  check(.35, 'wait', '35%', true, true);
  check(.35, 'launch', '35%', false, true, true);
  check(.3499, 'charging', '34%', true);
  check(.35, 'ready', '35%', false);
  check(.999, 'ready', '99%', false);
  const kart = { boostGauge: 1, boostRemainingSec: 0 };
  check(kart.boostGauge, 'full', '100%', false);
  assert.equal(triggerBoost(kart), true);
  check(kart.boostGauge, 'ready', '50%', false);
  assert.equal(triggerBoost(kart), true);
  assert.ok(kart.boostRemainingSec > 0);
  check(kart.boostGauge, 'charging', '0%', true);
  assert.equal(triggerBoost(kart), false);
});

function makeButton(touch) {
  let capture = null;
  return Object.assign(new EventTarget(), {
    dataset: { touch }, classList: { add() {}, remove() {} },
    setPointerCapture(id) { capture = id; },
    hasPointerCapture(id) { return capture === id; },
    releasePointerCapture() { capture = null; },
    send(type, pointerId) {
      this.dispatchEvent(Object.assign(new Event(type), { pointerId, isPrimary: pointerId === 1, button: 0 }));
    },
  });
}

test('方向盘持续转向时第二指按下即使用道具，按键各自跟踪、取消和释放', async t => {
  const { bindTouchActions } = await import('./touch-actions.js');
  const { bindSteeringWheel } = await import('./steering.js');
  const controller = new AbortController();
  const { signal } = controller;
  t.after(() => controller.abort());
  const steering = Object.assign(makeButton(), {
    ownerDocument: { defaultView: new EventTarget() },
    style: { setProperty() {}, removeProperty() {} },
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 100, height: 100 }),
  });
  const wheel = bindSteeringWheel(steering, { signal, canSteer: () => true, onPress() {} });
  const item = makeButton('item'), drift = makeButton('drift'), boost = makeButton('boost');
  const pressed = [];
  let enabled = true;
  const actions = bindTouchActions([item, drift, boost], {
    signal, canDrive: () => enabled, onPress: key => pressed.push(key),
  });
  steering.dispatchEvent(Object.assign(new Event('pointerdown'), { pointerId: 1, clientX: 3, clientY: 50 }));
  item.send('pointerdown', 2);
  assert.deepEqual(pressed, ['item']);
  item.send('pointerdown', 3);
  item.send('pointerup', 3);
  assert.ok(item.hasPointerCapture(2));
  item.send('pointerup', 2);
  assert.equal(actions.isHeld(item), false);
  assert.equal(wheel.value, -1);
  drift.send('pointerdown', 4);
  boost.send('pointerdown', 5);
  boost.send('pointercancel', 5);
  assert.equal(actions.isHeld(boost), false);
  assert.equal(actions.isHeld(drift), true);
  drift.send('lostpointercapture', 4);
  assert.equal(actions.isHeld(drift), false);
  item.send('pointerdown', 6);
  actions.reset();
  assert.ok(!item.hasPointerCapture(6));
  enabled = false;
  item.send('pointerdown', 7);
  assert.deepEqual(pressed, ['item', 'drift', 'boost', 'item']);
  steering.send('pointerup', 1);
  assert.equal(wheel.value, 0);
});
