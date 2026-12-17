const test = require('node:test');
const assert = require('node:assert/strict');
const { harness, productionConfig, upgrades } = require('./flight-test-harness.js');
const { missileReloadSec } = require('./flight-combat.js');
const { getLoadoutStats } = require('./hangar-loadout.js');

test('装填时间使用配装、强化等级和最短间隔', () => {
  const missile = productionConfig.weapons.missile;
  const swarm = getLoadoutStats(productionConfig, 'bullet', { missile: 'swarm' });
  assert.equal(missileReloadSec(missile, null), missile.interval);
  assert.equal(missileReloadSec(missile, swarm, 2), missile.interval * 1.5 * .9 ** 2);
  assert.equal(missileReloadSec(missile, swarm, 20), missile.minInterval);
});

test('蜂群弹舱强化后显示实际剩余时间和装填比例，切换空载后清空', t => {
  const game = harness(t, { upgradeDefinitions: { reload: upgrades.reload } });
  game.combat.start('bullet', { missile: 'swarm' });
  assert.match(game.element('#combatNoticeTitle').textContent, /空格/);
  game.qa('任务完成');
  game.step(.1);
  assert.equal(game.choose('reload'), 'reload');
  game.qa('Boss 1');
  game.step(1.8);
  const { weaponClocks, stats, loadoutStats } = game.state();
  assert.equal(stats.missilesFired, 3);
  assert.equal(game.element('#missileName').textContent, '蜂群弹舱');
  assert.equal(game.element('#missileReadout').textContent, `装填 ${weaponClocks.missile.toFixed(1)}s`);
  const fill = game.element('#missileReloadFill');
  const upgradedInterval = loadoutStats.missileInterval * .9;
  assert.equal(fill.style.transform, `scaleX(${1 - weaponClocks.missile / upgradedInterval})`);
  game.combat.start('bullet', { missile: 'none' });
  assert.equal(game.element('#missileName').textContent, '空载挂架');
  assert.equal(fill.style.transform, 'scaleX(0)');
});

test('触屏提示与翻滚反馈依次反映冷却、能量不足和恢复', t => {
  const game = harness(t, { coarsePointer: true, viewport: { width: 812, height: 375 } });
  game.combat.start('bullet', {});
  assert.equal(game.element('#combatNotice').dataset.tone, 'intro');
  assert.match(game.element('#combatNoticeTitle').textContent, /左侧拖动/);
  const roll = game.element('#rollButton'), boost = game.element('#boostButton');
  assert.equal(roll.disabled, false);
  roll.click();
  assert.equal(roll.dataset.state, 'rolling');
  assert.equal(roll.disabled, true);
  game.step(.75);
  assert.equal(roll.dataset.state, 'cooldown');
  assert.equal(roll.style.backgroundSize, '75% 2px, auto');
  game.step(.35);
  assert.equal(roll.dataset.state, 'ready');
  boost.dispatch('pointerdown', { pointerId: 1 });
  game.step(2.3);
  assert.equal(roll.dataset.state, 'energy');
  assert.equal(roll.disabled, true);
  boost.dispatch('pointerup');
  game.step(.6);
  assert.equal(roll.dataset.state, 'ready');
  assert.equal(roll.disabled, false);
  assert.equal(boost.attributes['aria-pressed'], 'false');
});
