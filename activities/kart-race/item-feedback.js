import { ITEM_TYPES, isTrap } from './items.js';
import { drawItemEffect, ITEM_COLORS } from './item-effects.js';

const consequences = {
  emp: '脉冲减速', ice: '冰冻减速', thunder: '加速中断 · 氮气受损',
  gust: '被推开', banana: '甩尾', cone: '碰撞减速',
};

// 只消费已判定的事件。释放、锁定和命中分开，联机发出道具时不推测对方是否受击。
export function createItemFeedback({ banner, audio, ctx, project, reducedMotion }) {
  const effects = [];
  const title = banner.querySelector('b');
  const detail = banner.querySelector('span');
  const progress = banner.querySelector('i');
  let notice = null;
  let hitType = null;
  let hitCount = 0;

  function reset() {
    notice = null;
    hitType = null;
    effects.length = 0;
    banner.hidden = true;
  }

  function animate(type, kart, self, cast, targetId) {
    if (reducedMotion.matches) return;
    // 后一次受击取代上一次。开盾解控时也立即清掉本车的受击颜色。
    if (!cast || type === 'shield') {
      for (let i = effects.length-1; i >= 0; i--) {
        const old = effects[i];
        if (old.kartId === kart.id && (!old.cast || old.type === 'shield')) effects.splice(i, 1);
      }
    }
    if (effects.length >= 10) effects.shift();
    effects.push({ type, kartId: kart.id, self, cast, targetId, ageSec: 0, durationSec: cast ? .64 : .78 });
  }

  function show(type, label, message, { self = false, slowSec = 0 } = {}) {
    const meta = ITEM_TYPES[type];
    notice = { remainingSec: slowSec || 1.25, slowSec, self, message };
    title.textContent = meta.icon + ' ' + label;
    detail.textContent = message;
    progress.hidden = !slowSec;
    banner.style.setProperty('--skill-color', ITEM_COLORS[type]);
    banner.hidden = false;
  }

  function cast(item, kart, target) {
    const { type, fallback } = item;
    animate(type, kart, true, true, item.targetId);
    audio.playItem(type);
    if (notice?.slowSec && kart.slowRemainingSec > 0) return;
    const message = fallback ? '附近没有目标' : type === 'nitro' ? '加速并补气'
      : type === 'shield' ? '5.5 秒内抵挡一次攻击' : isTrap(type) ? '已放在车后'
      : target ? '锁定 ' + target.name : '已释放';
    show(type, fallback ? '转为短加速' : ITEM_TYPES[type].label, message);
  }

  function hit(event, kart) {
    const { item, target } = event;
    const self = target === kart;
    if (event.type === 'ice-lock') {
      if (self) audio.playItem('ice');
      return;
    }
    const blocked = event.blocked || event.slowed === false || event.type === 'shield-block';
    const name = ITEM_TYPES[item].label;
    animate(blocked ? 'shield' : item, target, self, false);
    if (blocked) {
      audio.playShield();
      if (self) show('shield', '护盾格挡', '挡下' + name, { self });
      else if (!hitType && !notice?.self) show('shield', '护盾格挡', target.name + ' 挡下' + name);
    } else if (self) {
      audio.playHit(true);
      const slow = item === 'emp' || item === 'ice' || item === 'cone';
      show(item, '被' + name + '击中', consequences[item], { self, slowSec: slow ? kart.slowRemainingSec : 0 });
    } else {
      // 范围攻击逐车画特效，音效和提示合并一次。
      if (hitType !== item) {
        hitType = item;
        hitCount = 0;
        audio.playHit(false);
      }
      hitCount++;
      if (!notice?.self) show(item, name, '命中 ' + (hitCount === 1 ? target.name : hitCount + ' 辆车'));
    }
  }

  function draw(camera, kart, rivals, dtSec) {
    hitType = null;
    if (notice) {
      notice.remainingSec = notice.slowSec ? kart.slowRemainingSec : notice.remainingSec - dtSec;
      if (notice.remainingSec <= 0) {
        banner.hidden = true;
        notice = null;
      } else if (notice.slowSec) {
        const text = notice.message + ' ' + (Math.ceil(notice.remainingSec*10)/10).toFixed(1) + ' 秒';
        if (detail.textContent !== text) detail.textContent = text;
        progress.style.transform = 'scaleX(' + (notice.remainingSec / notice.slowSec) + ')';
      }
    }
    if (reducedMotion.matches) effects.length = 0;
    for (let i = effects.length-1; i >= 0; i--) {
      const effect = effects[i];
      const actor = effect.self ? kart : rivals.find(r => r.id === effect.kartId);
      const target = effect.targetId && rivals.find(r => r.id === effect.targetId);
      if (actor) drawItemEffect(ctx, camera, project, effect, actor, target);
      effect.ageSec += dtSec;
      if (effect.ageSec >= effect.durationSec) effects.splice(i, 1);
    }
  }

  return { reset, cast, hit, draw };
}
