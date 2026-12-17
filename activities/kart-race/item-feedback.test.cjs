const test = require('node:test');
const assert = require('node:assert/strict');

async function setup() {
  const { createItemFeedback } = await import('./item-feedback.js');
  const parts = { b: {}, span: {}, i: { style: {} } };
  const banner = { hidden: true, style: { setProperty() {} }, querySelector: key => parts[key] };
  const sounds = [], edges = [];
  const audio = {
    playItem(type) { sounds.push(type); },
    playShield() { sounds.push('block'); },
    playHit(self) { sounds.push(self ? 'damage' : 'confirm'); },
  };
  const ctx = {
    canvas: { width: 640, height: 360 }, save() {}, restore() {}, scale() {}, fillRect() {},
    createRadialGradient() {
      return { addColorStop(p, color) { if (p === 1) edges.push(color); } };
    },
  };
  const reducedMotion = { matches: false };
  const feedback = createItemFeedback({ banner, audio, ctx, reducedMotion });
  const kart = { id: 'local', slowRemainingSec: 0 };
  const draw = () => feedback.draw({}, kart, [], .02);
  return { feedback, kart, draw, banner, parts, sounds, edges, reducedMotion };
}

test('锁定不算命中，护盾格挡后再受击只保留当前效果，减速提示跟随实际剩余时间', async () => {
  const { feedback, kart, draw, banner, parts, sounds, edges } = await setup();
  feedback.hit({ type: 'ice-lock', item: 'ice', target: kart }, kart);
  draw();
  assert.ok(banner.hidden);
  assert.equal(edges.length, 0);
  feedback.hit({ type: 'attack-hit', item: 'ice', target: kart, blocked: true }, kart);
  draw();
  assert.match(parts.b.textContent, /护盾格挡/);
  assert.deepEqual(sounds, ['ice', 'block']);
  assert.equal(edges.length, 1);
  kart.slowRemainingSec = 1.6;
  feedback.hit({ type: 'pulse-hit', item: 'emp', target: kart, slowed: true }, kart);
  draw();
  assert.equal(edges.length, 2);
  assert.notEqual(edges[0], edges[1]);
  assert.match(parts.b.textContent, /被电磁脉冲击中/);
  assert.match(parts.span.textContent, /1\.6 秒/);
  kart.slowRemainingSec = .8;
  draw();
  assert.equal(parts.i.style.transform, 'scaleX(0.5)');
  kart.slowRemainingSec = 0;
  feedback.cast({ type: 'shield' }, kart);
  draw();
  assert.match(parts.b.textContent, /能量护盾/);
  assert.equal(edges.length, 3);
  assert.ok(parts.i.hidden);
  feedback.reset();
  assert.ok(banner.hidden);
});

test('释放不提前宣告命中，范围攻击合并确认，减弱动态时保留受击和格挡提示', async () => {
  const { feedback, kart, draw, parts, sounds, edges, reducedMotion } = await setup();
  reducedMotion.matches = true;
  feedback.cast({ type: 'emp' }, kart);
  assert.equal(parts.span.textContent, '已释放');
  for (const name of ['甲', '乙']) {
    feedback.hit({ type: 'pulse-hit', item: 'emp', target: { id: name, name }, slowed: true }, kart);
  }
  draw();
  assert.match(parts.span.textContent, /命中 2 辆车/);
  assert.deepEqual(sounds, ['emp', 'confirm']);
  feedback.hit({ type: 'pulse-hit', item: 'emp', target: kart, slowed: false }, kart);
  assert.match(parts.span.textContent, /挡下电磁脉冲/);
  feedback.hit({ type: 'hazard-hit', item: 'banana', target: kart }, kart);
  draw();
  assert.equal(parts.span.textContent, '甩尾');
  assert.equal(sounds.at(-1), 'damage');
  assert.equal(edges.length, 0);
});
