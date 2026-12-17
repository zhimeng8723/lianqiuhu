export function createShotHud(root) {
  const crosshairEl = root.querySelector('.cf-crosshair');
  const hitmarkerEl = root.querySelector('.cf-hitmarker');
  let dmgLayerEl = root.querySelector('.cf-dmg-layer');
  if (!dmgLayerEl && typeof document !== 'undefined' && root.appendChild) {
    dmgLayerEl = document.createElement('div');
    dmgLayerEl.className = 'cf-dmg-layer';
    dmgLayerEl.setAttribute('aria-hidden', 'true');
    root.appendChild(dmgLayerEl);
  }
  const dmgPool = [];
  if (dmgLayerEl && typeof document !== 'undefined') {
    for (let i = 0; i < 8; i++) {
      const el = document.createElement('span');
      el.className = 'cf-dmg-num';
      el.hidden = true;
      dmgLayerEl.appendChild(el);
      dmgPool.push({ el, until: 0 });
    }
  }
  const muzzleGlowEl = root.querySelector('.cf-muzzle-glow');
  const scopeEl = root.querySelector('.cf-scope');
  let hitUntil = 0, muzzleGlowUntil = 0, crossGap = 6, crossKick = 0, dmgCursor = 0;

  // 事件驱动：每次开火注入准星扩散脉冲与暖色边缘闪光
  function onShot(weaponId) {
    const kick = [5, 9, 6.5, 13, 6, 10][weaponId] ?? 0;
    crossKick = Math.min(20, crossKick + kick);
    muzzleGlowUntil = performance.now() + 55;
  }

  function showDamageNumber(now, damage, strongHit, isKill) {
    if (!dmgPool.length || !Number.isFinite(damage) || damage <= 0) return;
    const slot = dmgPool[dmgCursor];
    dmgCursor = (dmgCursor + 1) % dmgPool.length;
    const el = slot.el;
    // 连发时交替微调落点，避免数字叠在一起
    const spreadX = ((dmgCursor % 3) - 1) * 11 + (Math.random() - 0.5) * 6;
    const spreadY = -(dmgCursor % 2) * 8 + (Math.random() - 0.5) * 4;
    slot.until = now + 680;
    el.textContent = String(Math.round(damage));
    el.style.setProperty('--dx', `${(20 + spreadX).toFixed(1)}px`);
    el.style.setProperty('--dy', `${(-22 + spreadY).toFixed(1)}px`);
    el.hidden = false;
    el.className = 'cf-dmg-num';
    void el.offsetWidth;
    el.className =
      'cf-dmg-num pop' + (strongHit ? ' head' : '') + (isKill ? ' kill' : '');
  }

  // 事件驱动：每次命中精确重触发四线命中叉缩放动画与伤害数字
  function onHit(hitCode, damage = 0) {
    const now = performance.now();
    const strongHit = hitCode === 2 || hitCode === 4;
    const isKill = hitCode === 3 || hitCode === 4;
    hitUntil = now + (isKill ? 340 : strongHit ? 260 : 190);
    hitmarkerEl.hidden = false;
    hitmarkerEl.className = 'cf-hitmarker';
    // 强制重排以重启瞬态弹跳动效
    void hitmarkerEl.offsetWidth;
    hitmarkerEl.className =
      'cf-hitmarker pop' + (strongHit ? ' head' : '') + (isKill ? ' kill' : '');
    showDamageNumber(now, damage, strongHit, isKill);
  }

  function update({ now, dt, weaponId, scoped, crouch = false, enabled, showCrosshair = enabled }) {
    // 弹簧动态准星扩散
    const sniperScope = enabled && scoped && weaponId === 3;
    scopeEl.hidden = !sniperScope;
    crosshairEl.hidden = !showCrosshair || sniperScope;
    crosshairEl.classList.toggle('optic', scoped && weaponId === 2);
    const baseGap = scoped ? 4 : crouch ? 4.5 : 6;
    const targetGap = baseGap + crossKick;
    crossGap += (targetGap - crossGap) * (1 - Math.exp(-46 * dt));
    crossKick *= Math.exp(-18 * dt);
    crosshairEl.style.setProperty('--gap', `${crossGap.toFixed(1)}px`);
    crosshairEl.classList.toggle('ads', scoped && weaponId !== 3);

    // 准星命中标记与飘字伤害自然消隐
    if (!enabled || now > hitUntil) hitmarkerEl.hidden = true;
    for (const slot of dmgPool) {
      if (!slot.el.hidden && (!enabled || now > slot.until)) slot.el.hidden = true;
    }

    // 屏幕暖色枪焰边缘闪光 + 血幕受击/残血脉冲
    if (muzzleGlowEl) {
      const glow = Math.max(0, Math.min(1, (muzzleGlowUntil - now) / 55));
      muzzleGlowEl.style.opacity = enabled ? String(glow * (scoped ? 0.07 : 0.19)) : '0';
    }
  }

  return { onShot, onHit, update };
}
