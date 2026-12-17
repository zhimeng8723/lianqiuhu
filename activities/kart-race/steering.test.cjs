const test = require('node:test');
const assert = require('node:assert/strict');

test('方向盘中心容错、两侧线性转向，拖出轮缘保持满舵', async () => {
  const { steeringFromOffset } = await import('./steering.js');
  for (const sign of [-1, 1]) {
    assert.equal(steeringFromOffset(sign * 6, 60), 0);
    assert.ok(Math.abs(steeringFromOffset(sign * 22.5, 60) - sign * 0.5) < 1e-9);
    assert.equal(steeringFromOffset(sign * 39, 60), sign);
    assert.equal(steeringFromOffset(sign * 120, 60), sign);
  }
});

test('方向盘只跟随首个触点，支持竖屏换轴、取消和清空输入', async t => {
  const { bindSteeringWheel } = await import('./steering.js');
  const controller = new AbortController();
  const view = new EventTarget();
  const element = new EventTarget();
  let captured = null;
  let enabled = false;
  Object.assign(element, {
    ownerDocument: { defaultView: view },
    style: { setProperty() {}, removeProperty() {} },
    classList: { add() {}, remove() {} },
    getBoundingClientRect: () => ({ left: 10, top: 20, width: 100, height: 100 }),
    setPointerCapture(id) { captured = id; },
    hasPointerCapture(id) { return captured === id; },
    releasePointerCapture() { captured = null; },
  });
  const wheel = bindSteeringWheel(element, {
    signal: controller.signal, canSteer: () => enabled, onPress() {},
  });
  t.after(() => controller.abort());
  function send(type, pointerId, clientX = 60, clientY = 70) {
    element.dispatchEvent(Object.assign(new Event(type), { pointerId, clientX, clientY }));
  }
  send('pointerdown', 1, 20);
  assert.equal(captured, null);
  enabled = true;
  send('pointerdown', 1, 20);
  send('pointerdown', 2, 100);
  send('pointermove', 2, 100);
  send('pointerup', 2);
  assert.equal(wheel.value, -1);
  assert.equal(captured, 1);
  send('pointermove', 1, 100);
  assert.equal(wheel.value, 1);
  wheel.reset();
  send('pointermove', 1, 20);
  assert.equal(wheel.value, 0);
  assert.equal(captured, null);

  view.LakeOrientation = { delta: (x, y) => [y, -x] };
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture', 'resize']) {
    send('pointerdown', 3, 60, 30);
    assert.equal(wheel.value, -1);
    send('pointermove', 3, 60, 110);
    assert.equal(wheel.value, 1);
    if (type === 'resize') view.dispatchEvent(new Event(type));
    else send(type, 3);
    assert.equal(wheel.value, 0);
    assert.equal(captured, null);
  }
});
