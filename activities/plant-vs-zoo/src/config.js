export const MAP = {
  halfWidth: 15,
  halfLength: 25,
  lanes: [-12, -6, 0, 6, 12],
  laneWidth: 3.8,
  laneStart: -19,
  laneEnd: 25,
  base: {
    x: 0,
    z: -22,
    radius: 2.1,
    hp: 1
  },
  grid: 2
};
export const SUNLIGHT = {
  amount: 25,
  firstDelay: 10,
  interval: 14,
  height: 8,
  groundHeight: .7,
  fallSpeed: 2.7,
  collectDelay: 1.5
};
export const PLAYER = {
  hp: 100,
  speed: 6,
  radius: .48,
  damage: 8,
  fireRate: 6,
  range: 20,
  bulletSpeed: 30,
  meleeDamage: 20,
  meleeRange: 2.5,
  meleeCooldown: .55,
  heavyDamage: 35,
  heavyRange: 4,
  heavyCooldown: 5,
  dashDistance: 3,
  dashTime: .25,
  dashCooldown: 3,
  respawnTime: 5
};
export const WEAPON_ECONOMY = {
  initialCoins: 300,
  waveReward: 50,
  winReward: 150,
  upgradeCosts: [80, 120, 180, 260],
  maxLevel: 5
};
export const WEAPONS = {
  pea: {
    name: '豌豆武器', cost: 0, damage: 8, fireRate: 6, range: 20, speed: 30,
    ballistic: false, gravity: 0, blastRadius: 0, butterChance: 0, stunDuration: 0,
    tracks: ['damage', 'fireRate', 'range']
  },
  melon: {
    name: '西瓜投射武器', cost: 500, damage: 40, fireRate: .8, range: 20, speed: 16,
    ballistic: true, gravity: 18, blastRadius: 3, butterChance: 0, stunDuration: 0,
    tracks: ['damage', 'fireRate', 'blastRadius']
  },
  corn: {
    name: '玉米投手', cost: 300, damage: 16, fireRate: 2, range: 20, speed: 18,
    ballistic: true, gravity: 18, blastRadius: 0, butterChance: .25, stunDuration: 1.5,
    tracks: ['damage', 'fireRate', 'control']
  }
};
// A run receives a snapshot; later workshop purchases cannot alter an active fight.
export function weaponStats(id = 'pea', upgrades = {}) {
  if (!Object.hasOwn(WEAPONS, id) || !upgrades || typeof upgrades !== 'object' || Array.isArray(upgrades)) return null;
  const spec = WEAPONS[id];
  if (Object.keys(upgrades).some(track => !spec.tracks.includes(track) || !Number.isInteger(upgrades[track]) || upgrades[track] < 1 || upgrades[track] > WEAPON_ECONOMY.maxLevel)) return null;
  const levels = Object.fromEntries(spec.tracks.map(track => [track, Object.hasOwn(upgrades, track) ? upgrades[track] : 1]));
  return {
    ...spec, id, tracks: [...spec.tracks], upgrades: levels,
    damage: spec.damage * (1 + .15 * (levels.damage - 1)),
    fireRate: spec.fireRate * (1 + .05 * (levels.fireRate - 1)),
    range: spec.range + (id === 'pea' ? 2 * (levels.range - 1) : 0),
    blastRadius: spec.blastRadius + (id === 'melon' ? .25 * (levels.blastRadius - 1) : 0),
    butterChance: spec.butterChance + (id === 'corn' ? .025 * (levels.control - 1) : 0),
    stunDuration: spec.stunDuration + (id === 'corn' ? .1 * (levels.control - 1) : 0)
  };
}
export const PLANTS = {
  shooter: {
    name: '荚炮藤',
    role: '自动射击',
    cost: 100,
    hp: 180,
    radius: .67,
    range: Infinity,
    damage: 15,
    interval: 1.8,
    icon: 'shooter'
  },
  sun: {
    name: '光铃花',
    role: '每 16 秒 +18 阳光',
    cost: 50,
    hp: 100,
    radius: .6,
    income: 18,
    interval: 16,
    icon: 'sun'
  },
  wall: {
    name: '根甲墩',
    role: '坚守防线',
    cost: 75,
    hp: 500,
    radius: .83,
    icon: 'wall'
  },
  frost: {
    name: '寒冰射手', role: '冰弹减速 50% · 持续 3 秒', cost: 125, hp: 180,
    radius: .67, range: Infinity, damage: 12, interval: 1.8,
    slowFactor: .5, slowDuration: 3, icon: 'frost'
  },
  repeater: {
    name: '双发射手', role: '每轮两发 · 每发 15 伤害', cost: 175, hp: 180,
    radius: .67, range: Infinity, damage: 15, interval: 1.8, burstDelay: .15, icon: 'repeater'
  },
  cherry: {
    name: '樱桃炸弹', role: '0.7 秒引爆 · 6 米范围 450 伤害', cost: 150, hp: 100,
    radius: .6, damage: 450, fuse: .7, blastRadius: 6, icon: 'cherry'
  },
  mine: {
    name: '土豆地雷', role: '准备 8 秒 · 近敌引爆 350 伤害', cost: 25, hp: 80,
    radius: .6, damage: 350, armTime: 8, triggerRadius: 1.2, blastRadius: 3, icon: 'mine'
  },
  spikes: {
    name: '地刺', role: '不阻挡 · 每秒 12 伤害 · 巨人可踩毁', cost: 75, hp: 150,
    radius: .6, damage: 12, interval: 1, range: 1.2, blocking: false, icon: 'spikes'
  }
};
export const STARTER_PLANTS = ['shooter', 'sun', 'wall'];
// The raid uses separate values so its close-range combat cannot alter defense balance.
export const ZOMBIE_CONFIG = {
  timeLimit: 180,
  regionTimeLimits: [180, 210, 240],
  restDuration: 30,
  captureDuration: 3,
  hp: 160,
  shieldCost: 30,
  shieldHP: 160,
  speed: 4.2,
  clawDamage: 30,
  clawRange: 1.7,
  clawCooldown: .6,
  chargeDamage: 75,
  chargeDistance: 3,
  chargeTime: .3,
  chargeCooldown: 6,
  respawnTime: 5,
  spawnZ: 23,
  energyMax: 600,
  energyInitial: 180,
  energyRegen: 0,
  plantEnergy: 8,
  obstacleEnergy: 20,
  plantHeal: 6,
  populationMax: 20,
  graveLimit: 6,
  productionLimit: 6,
  constructionLimit: 3,
  graveBuildTime: 3,
  coreLayers: 3,
  coreBiteDuration: 2,
  giantWindup: .55,
  giantRecovery: .55,
  regionDamageFactors: { farm: 1, water: 1.3, fort: 1.65 },
  rebuildDelay: 12,
  reinforcementWarning: 3,
  reinforcementInterval: 8,
  defenderIncome: 1.5,
  defenderBudget: 100
};
export const RAID_SHOP_ITEMS = {
  shield: { name: '铁栅栏盾牌', cost: ZOMBIE_CONFIG.shieldCost, hp: ZOMBIE_CONFIG.shieldHP,
    description: '耐久 160 · 举盾抵挡伤害与寒冰 · 攻击时放下 · 死亡失效' },
  potion: { name: '腐肉药剂', cost: 20, heal: 60, cooldown: 15,
    description: '立即恢复 60 生命 · 冷却 15 秒' },
  horn: { name: '尸军号角', cost: 40, radius: 6, duration: 10, attackRateFactor: 1.25, cooldown: 25,
    description: '周围 6 米尸军攻速 +25%，持续 10 秒 · 冷却 25 秒 · 不加速啃咬核心' },
  smoke: { name: '烟雾罐', cost: 35, radius: 6, duration: 6, fireRateFactor: .5, cooldown: 20,
    description: '脚下 6 米烟团，使范围内射手射速减半 6 秒 · 冷却 20 秒' },
  claws: { name: '锈铁爪套', cost: 45, damage: 40,
    description: '爪击伤害 30 → 40 · 不强化冲撞或啃咬核心 · 死亡失效' },
  boots: { name: '破冰战靴', cost: 30, slowDurationFactor: .5,
    description: '寒冰减速持续时间减半 · 减速强度不变 · 死亡失效' },
  fertilizer: { name: '墓地催生剂', cost: 50, duration: 30, spawnRateFactor: 1.25,
    description: '选择一座墓，出兵冷却推进 +25%，持续 30 个有效生产秒 · 受阻时暂停增益' }
};
export const GRAVES = {
  normal: { name: '普通墓', cost: 60, interval: 10, population: 1, limit: 2, hp: 120, damage: 18, attackInterval: 1, speed: 2.8, radius: .46 },
  cone: { name: '路障墓', cost: 90, interval: 14, population: 2, limit: 2, hp: 360, damage: 8, attackInterval: 1, speed: 2.4, radius: .46 },
  football: { name: '橄榄球墓', cost: 140, interval: 18, population: 3, limit: 2, hp: 400, damage: 18, attackInterval: .8, speed: 3.8, radius: .57 },
  giant: { name: '巨人墓', cost: 220, interval: 28, population: 5, limit: 1, hp: 900, damage: 35, attackInterval: 1.5, speed: 1.4, radius: .75 }
};
export const RAID_LEVELS = [{
  id: 'raid-1', name: '尸军入门', tutorial: true,
  description: '一块平地、三个普通射手：跟随提示移动、放坟墓、买装备、爪击，再占领旗点。',
  regionTimeLimits: [300], reinforcementLimit: 0, defenderFactor: .4, damageFactor: .35,
  shooterPattern: ['shooter'], shooterCounts: { farm: 3 }, hazards: false
}, {
  id: 'raid-2', name: 'A 区推进战',
  description: 'A7 林荫道普通守军，A6 路口加入寒冰射手，A4 阵地加入寒冰与双发射手。',
  reinforcementLimit: 3, defenderFactor: 1
}];
export const ENEMIES = {
  normal: {
    name: '普通僵尸',
    hp: 120,
    speed: 1.5,
    damage: 10,
    interval: 1,
    radius: .46
  },
  cone: {
    name: '路障僵尸', hp: 210, speed: 1.4, damage: 10, interval: 1, radius: .46
  },
  football: {
    name: '橄榄球僵尸', hp: 400, speed: 2.5, damage: 18, interval: .8, radius: .57
  },
  giant: {
    name: '巨人僵尸', hp: 900, speed: .75, damage: 35, interval: 1.5,
    radius: .75, scale: 1.5, hitHeight: 1.5
  }
};
export const WAVE_TIMING = {
  initialPreparation: 30,
  betweenWaves: 5
};
const BASE_WAVES = [{
  normal: 8,
  interval: 3
}, {
  normal: 14,
  interval: 2.8
}, {
  normal: 20,
  interval: 2.4
}, {
  normal: 27,
  interval: 2
}, {
  normal: 40,
  interval: 1.6
}];
export const WAVES = BASE_WAVES.map(wave => ({ ...wave, normal: Math.round(wave.normal * .6) }));
const levelDefinitions = [
  ['庭院初战', 1, 0, 0, [0, 0, 0, 0, 0], 'frost'],
  ['路障来袭', 1.12, .35, 0, [0, 0, 0, 0, 0], 'repeater'],
  ['极速冲线', 1.24, .35, .1, [0, 0, 0, 0, 0], 'cherry'],
  ['巨人压境', 1.36, .4, .1, [0, 0, 0, 1, 2], 'mine'],
  ['混合攻势', 1.48, .45, .12, [0, 0, 1, 2, 3], 'spikes'],
  ['庭院决战', 1.6, .45, .15, [0, 1, 2, 3, 4], null]
];
export const LEVELS = levelDefinitions.map(([name, multiplier, coneRatio, footballRatio, giants, rewardPlant], index) => ({
  id: `garden-${index + 1}`, name, rewardPlant,
  waves: index === 0 ? WAVES : BASE_WAVES.map((base, wave) => {
    const total = Math.round(base.normal * multiplier);
    const cone = Math.round(total * coneRatio);
    const football = Math.round(total * footballRatio), giant = giants[wave];
    return { normal: total - cone - football - giant, cone, football, giant,
      // Late mixed waves need time to build an economy before several fast lanes converge.
      interval: base.interval / (1 + .05 * index) * (index === 4 ? 1.4 : index === 5 ? 1.9 : 1) };
  })
}));
export const LIMITS = {
  enemies: 60,
  plants: 48,
  projectiles: 192,
  particles: 256,
  sunDrops: 6
};
export const UPGRADES = [{
  id: 'damage',
  title: '烈阳弹芯',
  detail: '所有玩家攻击伤害 +20%',
  stat: 'damage',
  factor: 1.2,
  icon: 'sparkles',
  color: 'orange'
}, {
  id: 'fireRate',
  title: '连发新芽',
  detail: '玩家射速 +20%',
  stat: 'fireRate',
  factor: 1.2,
  icon: 'dash',
  color: 'green'
}, {
  id: 'speed',
  title: '轻盈根足',
  detail: '移动速度 +10%',
  stat: 'speed',
  factor: 1.1,
  icon: 'arrow-up-right',
  color: 'blue'
}, {
  id: 'melee',
  title: '荆棘拳甲',
  detail: '近战与重击伤害 +30%',
  stat: 'melee',
  factor: 1.3,
  icon: 'burst',
  color: 'orange'
}, {
  id: 'knockback',
  title: '狂野藤劲',
  detail: '近战与重击击退 +30%',
  stat: 'knockback',
  factor: 1.3,
  icon: 'melee',
  color: 'blue'
}, {
  id: 'plantDamage',
  title: '战斗共生',
  detail: '植物伤害 +20%',
  stat: 'plantDamage',
  factor: 1.2,
  icon: 'flower',
  color: 'green'
}, {
  id: 'plantRate',
  title: '速生枝条',
  detail: '植物攻击速度 +15%',
  stat: 'plantRate',
  factor: 1.15,
  icon: 'dash',
  color: 'green'
}, {
  id: 'plantHP',
  title: '深根防线',
  detail: '所有植物最大生命 +25%',
  stat: 'plantHP',
  factor: 1.25,
  icon: 'shield',
  color: 'blue'
}, {
  id: 'income',
  title: '丰收光合',
  detail: '自然阳光与光铃花收入 +20%',
  stat: 'income',
  factor: 1.2,
  icon: 'sun',
  color: 'orange'
}, {
  id: 'cost',
  title: '繁茂苗圃',
  detail: '种植价格降低 10%',
  stat: 'cost',
  factor: .9,
  icon: 'sprout',
  color: 'green'
}];
