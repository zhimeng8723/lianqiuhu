// 枪械系统与 Saltline 风格后坐力/开镜/打击感参数（纯逻辑）

export const WEAPONS = [
  {
    id: 0,
    code: 'dual-smg',
    name: '双持冲锋枪',

    shortName: '双持冲锋枪',
    moveSpeedMps: 6.4,
    damage: 24,
    fireTicks: 2, // 100ms = 600 RPM
    magSize: 58,
    reserve: 240,
    reloadTicks: 36,
    spread: 0.02,
    moveSpread: 0.016,
    adsSpreadMult: 0.48,
    range: 68,
    dual: true,
    adsFov: 58,
    scopeFov: null,
    // Saltline 风格弹簧后坐力曲线
    recoilPitch: 0.014,
    recoilYaw: 0.011,
    recoilRoll: 0.012,
    adsRecoilMult: 0.68,
    fovKick: 1.35,
  },
  {
    id: 1,
    code: 'ak47',
    name: 'AK-47',
    shortName: 'AK-47',
    moveSpeedMps: 5.8,
    damage: 38,
    fireTicks: 2,
    magSize: 30,
    reserve: 120,
    reloadTicks: 40,
    spread: 0.013,
    moveSpread: 0.024,
    adsSpreadMult: 0.36,
    range: 92,
    dual: false,
    adsFov: 52,
    scopeFov: null,
    recoilPitch: 0.021,
    recoilYaw: 0.01,
    recoilRoll: 0.013,
    adsRecoilMult: 0.62,
    fovKick: 1.25,
  },
  {
    id: 2,
    code: 'm4a1',
    name: 'M4A1',
    shortName: 'M4A1',
    moveSpeedMps: 6.0,
    damage: 33,
    fireTicks: 2,
    magSize: 30,
    reserve: 150,
    reloadTicks: 42,
    spread: 0.01,
    moveSpread: 0.016,
    adsSpreadMult: 0.32,
    range: 92,
    dual: false,
    adsFov: 50,
    scopeFov: null,
    recoilPitch: 0.019,
    recoilYaw: 0.009,
    recoilRoll: 0.011,
    adsRecoilMult: 0.6,
    fovKick: 1.55,
  },
  {
    id: 3,
    code: 'awm',
    name: 'AWM',
    shortName: 'AWM',
    moveSpeedMps: 5.2,
    damage: 118,
    fireTicks: 22,
    magSize: 5,
    reserve: 30,
    reloadTicks: 50,
    spread: 0.0018,
    moveSpread: 0.042,
    adsSpreadMult: 0.12,
    range: 125,
    dual: false,
    adsFov: 22,
    scopeFov: 22,
    recoilPitch: 0.068,
    recoilYaw: 0.012,
    recoilRoll: 0.026,
    adsRecoilMult: 0.78,
    fovKick: 3.8,
  },
];

export const KNIFE = 6;
export const GRENADE = 7;
export const SMOKE = 8;
export const FLASH = 9;
export const C4 = 10;
export const THROWABLES = [GRENADE, SMOKE, FLASH];
export const DEFAULT_BACKPACK = 2;
export const BACKPACKS = [
  { primary: 0, secondary: 4 },
  { primary: 1, secondary: 5 },
  { primary: 2, secondary: 4 },
  { primary: 3, secondary: 5 },
];

const sidearm = {
  ...WEAPONS[2],
  fireTicks: 5, magSize: 14, reserve: 42, reloadTicks: 25,
  damage: 25, range: 42, adsFov: 62, fovKick: 0.9,
};
const utility = {
  ...sidearm,
  magSize: 1, reserve: 0, reloadTicks: 0, fireTicks: 10,
};
WEAPONS.push(
  { ...sidearm, id: 4, code: 'spark', name: 'M9', shortName: 'M9', moveSpeedMps: 6.6 },
  { ...sidearm, id: 5, code: 'echo', name: '沙漠之鹰', shortName: '沙漠之鹰', moveSpeedMps: 6.3, damage: 34, fireTicks: 8, magSize: 8, reserve: 24 },
  { ...utility, id: KNIFE, code: 'knife', name: '小刀', shortName: '小刀', moveSpeedMps: 7.0, damage: 55, range: 2.2, fireTicks: 12 },
  { ...utility, id: GRENADE, code: 'grenade', name: '手雷', shortName: '手雷', moveSpeedMps: 6.8, color: 0xb4b873 },
  { ...utility, id: SMOKE, code: 'smoke', name: '烟雾弹', shortName: '烟雾弹', moveSpeedMps: 6.8, color: 0x89c6ab },
  { ...utility, id: FLASH, code: 'flash', name: '闪光弹', shortName: '闪光弹', moveSpeedMps: 6.8, color: 0xe4e9fc },
  { ...utility, id: C4, code: 'c4', name: 'C4 炸弹', shortName: 'C4', moveSpeedMps: 7.0, magSize: 1, reserve: 0 },
);

export const isFirearm = id => id < KNIFE;
export const isThrowable = id => THROWABLES.includes(id);
export const isC4 = id => id === C4;
export const isBackpack = id => Number.isInteger(id) && id >= 0 && id < BACKPACKS.length;

export function throwableMask(inventory) {
  return THROWABLES.reduce((mask, id, i) => mask | (inventory[id].ammo > 0 ? 1 << i : 0), 0);
}

export function nextThrowable(current, mask) {
  const start = THROWABLES.indexOf(current) + 1;
  for (let i = 0; i < THROWABLES.length; i++) {
    const index = (start + i) % THROWABLES.length;
    if (mask & (1 << index)) return THROWABLES[index];
  }
}

export function getWeapon(id) {
  return WEAPONS[id] || WEAPONS[0];
}

// CF 风格护甲吸收：有 AC 时按吸收比例（默认 35%）减伤并扣除 AC
export function applyDamage(target, rawDamage, absorptionRatio = 0.35) {
  if (!target.alive || rawDamage <= 0) return { hpLost: 0, acLost: 0, killed: false };
  const total = Math.round(rawDamage);
  let hpLost = total;
  let acLost = 0;
  if (target.ac > 0 && absorptionRatio > 0) {
    const absorbed = Math.min(target.ac, Math.round(total * absorptionRatio));
    acLost = absorbed;
    hpLost = Math.max(1, total - absorbed);
    target.ac = Math.max(0, target.ac - acLost);
  }
  target.hp = Math.max(0, target.hp - hpLost);
  const killed = target.hp <= 0;
  if (killed) {
    target.alive = false;
    target.hp = 0;
  }
  return { hpLost, acLost, killed };
}
