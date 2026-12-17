import { PLAYER, PLANTS, GRAVES, RAID_LEVELS, RAID_SHOP_ITEMS, ZOMBIE_CONFIG as Z } from './config.js';
import { direction, distance, segmentSphere } from './math.js';
import { MOUNTAIN_MAP, TUTORIAL_MAP, sampleSurface, actorInRegionCombatArea, moveActor, findPath, raycastWorld } from './mountain-map.js';

const alive = actor => actor && actor.hp > 0;
const stages = ['farm', 'water', 'fort'];
const region = (game, id) => game.map.regions.find(item => item.id === id);
const distance3D = (a, b) => Math.hypot(a.x - b.x, (a.y || 0) - (b.y || 0), a.z - b.z);
const center = actor => ({ x: actor.x, y: (actor.y || 0) + (actor.hitHeight || (['mine', 'spikes'].includes(actor.type) ? .3 : 1.05)), z: actor.z });
const zombieHead = actor => ({ x: actor.x, y: actor.y + 1.58 * (actor.scale || 1), z: actor.z });
const raidShooters = new Set(['shooter', 'frost', 'repeater']);
const regionTimeLimit = (raid, index) => (raid.regionTimeLimits || Z.regionTimeLimits)[index];
const tutorialPreparing = game => game.tutorial && !(game.stats.gravesBuilt > 0 && game.tutorial.purchased);
function updateTutorial(game) {
  const tutorial = game.tutorial;
  if (!tutorial) return;
  if (game.stats.gravesBuilt > 0) tutorial.moved = true;
  const step = game.regionStates.farm === 'owned' ? 'complete' : !tutorial.moved ? 'move' :
    game.stats.gravesBuilt === 0 ? 'build' : !tutorial.purchased ? 'shop' :
    !tutorial.firstClawHit || !keysClear(game) ? 'attack' : 'capture';
  if (step !== tutorial.step) {
    tutorial.step = step;
    game.event('tutorialStep', { step });
  }
}
const remainingTime = (left, elapsed) => {
  const remaining = Math.max(0, (left || 0) - elapsed);
  return remaining < 1e-9 ? 0 : remaining;
};
const hornTargets = game => game.enemies.filter(ally => alive(ally) && distance3D(game.player, ally) <= RAID_SHOP_ITEMS.horn.radius);
const smokeTargets = game => defenders(game).filter(plant => raidShooters.has(plant.type) && distance3D(game.player, plant) <= RAID_SHOP_ITEMS.smoke.radius);
function firingSolution(game, plant, actor) {
  if (!actorInRegionCombatArea(actor, plant.regionId, game.map)) return null;
  const head = zombieHead(actor), headRadius = .43 * (actor.scale || 1);
  const points = [center(actor), head, { ...head, y: head.y + headRadius * .8 }];
  for (const point of points) {
    const yaw = Math.atan2(point.x - plant.x, point.z - plant.z);
    const origin = { x: plant.x + Math.sin(yaw) * .5, y: plant.y + 1.1, z: plant.z + Math.cos(yaw) * .5 };
    const lead = distance3D(origin, point) / PLAYER.bulletSpeed;
    const aimPoint = { x: point.x + (actor.vx || 0) * lead, y: point.y + (actor.vy || 0) * lead, z: point.z + (actor.vz || 0) * lead };
    if (!visible(game, origin, aimPoint)) continue;
    return { origin, yaw, aim: { x: aimPoint.x - origin.x, y: aimPoint.y - origin.y, z: aimPoint.z - origin.z },
      range: distance3D(origin, aimPoint) + actor.radius + 1 };
  }
  return null;
}
const army = game => [game.player, ...game.enemies].filter(alive);
const defenders = game => game.plants.filter(plant => alive(plant) && plant.regionId === game.activeRegionId);
const keySlots = game => game.raidSlots.filter(slot => slot.regionId === game.activeRegionId && slot.key);
const keysClear = game => keySlots(game).every(slot => !game.plants.some(plant => alive(plant) && plant.raidSlot === slot.id));
const activeGraves = game => game.graves.filter(grave => grave.active).length;
const buildingGraves = game => game.graves.filter(grave => grave.buildTimeLeft > 0).length;
const graveWaitReason = grave => grave.buildTimeLeft > 0 ? grave.active ? '建造中' : '建造中 · 建成后停产' : grave.active ? '' : '已停产';
const graveSlot = (game, id) => game.map.graveSlots.find(slot => slot.id === id || slot.slotId === id);
const canManageGraves = game => game.mode === 'zombie' && ['combat', 'rest'].includes(game.state) &&
  !game.paused && alive(game.player) && (game.running || game.shopPaused);
function syncGraveQueuePositions(game) {
  const positions = new Map(game.graveSpawnQueue.map((id, index) => [id, index + 1]));
  for (const grave of game.graves) grave.queuePosition = positions.get(grave.id) || 0;
}
function removeGraveFromQueue(game, id) {
  game.graveSpawnQueue = game.graveSpawnQueue.filter(graveId => graveId !== id);
  syncGraveQueuePositions(game);
  const head = game.graves.find(grave => grave.queuePosition === 1);
  if (head?.waitReason === '等待前面的墓地出兵') head.waitReason = '';
}
const canDamagePlant = (actor, plant) => plant.type !== 'spikes' || actor.type === 'giant';
const plantDamage = (game, plant) => PLANTS[plant.type].damage * (game.raid.damageFactor ?? region(game, plant.regionId).damageFactor ?? Z.regionDamageFactors[plant.regionId] ?? 1);
function ground(game, actor, point) {
  const surface = sampleSurface(point.x, point.z, point.supportId || point.surfaceId, game.map);
  Object.assign(actor, point, surface || {}, { groundY: surface?.y ?? point.y ?? 0, grounded: true });
}
function worldRay(game, from, to, ignore) {
  let nearest = raycastWorld(game, from, to);
  for (const plant of game.plants) {
    if (!alive(plant) || !plant.isGate || plant === ignore) continue;
    const hit = segmentSphere(from, to, { x: plant.x, y: plant.y + .9, z: plant.z }, plant.radius);
    if (hit !== null && (nearest === null || hit < nearest)) nearest = hit;
  }
  return nearest;
}
const visible = (game, from, to, ignore) => worldRay(game, from, to, ignore) === null;
function spawnPlant(game, slot, announce = true) {
  const spec = PLANTS[slot.type], hp = (slot.kind === 'gate' ? 320 : slot.kind === 'control' ? 180 : spec.hp) * game.raid.defenderFactor;
  const plant = { ...slot, type: slot.type, team: 'plant', raidSlot: slot.id, hp, maxHP: hp, radius: slot.radius ?? spec.radius,
    blocking: spec.blocking !== false && slot.type !== 'mine', isGate: slot.kind === 'gate', timer: spec.armTime ?? spec.interval ?? 0,
    armed: false, burstLeft: 0, burstTimer: 0, hit: 0, fire: 0, yaw: slot.yaw ?? 0, born: game.time };
  ground(game, plant, slot); plant.id = game.nextId++;
  game.plants.push(plant);
  if (announce) game.event('plant', { x: plant.x, y: plant.y, z: plant.z, plantType: plant.type });
  return plant;
}
export function startRaid(game, raidId = RAID_LEVELS[0].id) {
  const raid = RAID_LEVELS.find(item => item.id === raidId);
  if (!raid) return false;
  game.reset();
  const map = raid.tutorial ? TUTORIAL_MAP : MOUNTAIN_MAP;
  Object.assign(game, { mode: 'zombie', map, raid, state: 'combat', raidPhase: 'assault', loadout: [], stageIndex: 0,
    activeRegionId: 'farm', regionStates: raid.tutorial ? { camp: 'owned', farm: 'contested' } : { camp: 'owned', farm: 'contested', water: 'locked', fort: 'locked' }, raidTimeLeft: regionTimeLimit(raid, 0),
    energy: Z.energyInitial, maxEnergy: Z.energyMax, maxPopulation: Z.populationMax, unlockedGraves: raid.tutorial ? ['normal'] : ['normal', 'cone'], captureDuration: Z.captureDuration,
    tutorial: raid.tutorial ? { step: 'move', moved: false, distanceMoved: 0, purchased: false, firstClawHit: false } : null,
    coreBiteDuration: Z.coreBiteDuration, base: { ...map.base, id: raid.tutorial ? 'training-flag' : 'fort-core', regionId: raid.tutorial ? 'farm' : 'fort', hp: 3, maxHP: 3 }, respawnRegionId: 'camp', navRevision: 0,
    defenderBudget: Z.defenderBudget, reinforcementStock: raid.reinforcementLimit, reinforcementTimer: Z.reinforcementInterval, rewardedSlots: new Set() });
  Object.assign(game.player, { hp: Z.hp, maxHP: Z.hp, yaw: Math.PI, aim: { x: 0, y: 0, z: -1 }, speed: Z.speed,
    slowFactor: 1, slowTime: 0, vx: 0, vy: 0, vz: 0, team: 'zombie', chargeHits: new Set() });
  ground(game, game.player, map.spawn);
  const shooterIndices = {};
  game.raidSlots = map.spawnSlots.map(slot => {
    if (slot.kind === 'hazard' && raid.hazards === false) return null;
    const copy = { ...slot, rebuilt: false, missingSince: null };
    if (slot.kind === 'shooter') {
      const index = shooterIndices[slot.regionId] || 0;
      shooterIndices[slot.regionId] = index + 1;
      if (index >= (raid.shooterCounts?.[slot.regionId] ?? Infinity)) return null;
      if (raid.shooterPattern?.length) copy.type = raid.shooterPattern[index % raid.shooterPattern.length];
    }
    return copy;
  }).filter(Boolean);
  for (const slot of game.raidSlots) spawnPlant(game, slot, false);
  updateObjectives(game); updateDirective(game); game.event('start', { mode: 'zombie', raidId: raid.id });
  return true;
}
export function shieldDefending(game) {
  const p = game.player;
  return alive(p) && p.shieldHP > 0 && !(p.melee > 0) && !(p.attackPose > 0) && !(p.dashLeft > 0) && !p.biting;
}
export function buyShield(game) {
  return buyShopItem(game, 'shield');
}
function fertilizerProductionReason(game, grave) {
  if (grave.buildTimeLeft > 0) return '建造中';
  if (!grave.active) return '已停产';
  const spec = GRAVES[grave.type];
  if (game.enemies.filter(ally => alive(ally) && ally.graveId === grave.id).length >= spec.limit) return '本墓兵力已满';
  if (game.population + spec.population > game.maxPopulation) return '人口已满';
  if (grave.spawnTimer <= 0) return grave.queuePosition > 1 ? '等待前面的墓地出兵' : '等待出兵';
  if (!safeBirth(game, grave, grave.type)) return '出口拥挤';
  return '';
}
export function shopItemStatus(game, itemId, options = {}) {
  const p = game.player, spec = Object.hasOwn(RAID_SHOP_ITEMS, itemId) ? RAID_SHOP_ITEMS[itemId] : null;
  const grave = itemId === 'fertilizer' ? game.graves.find(item => item.id === options?.graveId) : null;
  const status = { canBuy: false, reason: '', cooldownLeft: Math.max(0, game.shopCooldowns?.[itemId] || 0),
    effectLeft: 0, healAmount: 0, affectedCount: 0, equipped: false, productionReady: false };
  if (itemId === 'shield') status.equipped = p.shieldHP > 0;
  if (itemId === 'claws') status.equipped = Boolean(p.clawsEquipped);
  if (itemId === 'boots') status.equipped = Boolean(p.bootsEquipped);
  if (itemId === 'potion') status.healAmount = Math.max(0, Math.min(spec.heal, p.maxHP - p.hp));
  if (itemId === 'horn') {
    status.affectedCount = hornTargets(game).length;
    status.effectLeft = game.enemies.filter(alive).reduce((maximum, ally) => Math.max(maximum, ally.hornTimeLeft || 0), 0);
  }
  if (itemId === 'smoke') {
    status.affectedCount = smokeTargets(game).length;
    status.effectLeft = Math.max(0, game.smoke?.timeLeft || 0);
  }
  if (itemId === 'fertilizer') {
    status.effectLeft = Math.max(0, grave?.fertilizerTimeLeft || 0);
    status.productionReady = Boolean(grave && status.effectLeft === 0 && !fertilizerProductionReason(game, grave));
  }
  let reason = !spec ? '未知商品' : game.mode !== 'zombie' ? '仅僵尸模式可购买' :
    !['combat', 'rest'].includes(game.state) ? '当前无法购买' : game.paused ? '战斗已暂停，继续后再购买' :
    !alive(p) ? '复活后再购买' : '';
  if (!reason && status.equipped) reason = itemId === 'shield' ? '已经装备盾牌，破损后可重新购买' : '已经装备，死亡后可重新购买';
  if (!reason && itemId === 'potion' && status.healAmount === 0) reason = '生命已满';
  if (!reason && ['horn', 'smoke'].includes(itemId) && game.raidPhase !== 'assault') reason = '进攻时才能使用';
  if (!reason && status.effectLeft > 0) reason = itemId === 'fertilizer' ? '这座墓已使用催生剂' : '效果仍在生效';
  if (!reason && status.cooldownLeft > 0) reason = `冷却还剩 ${Math.ceil(status.cooldownLeft)} 秒`;
  if (!reason && itemId === 'horn' && !status.affectedCount) reason = '周围 6 米没有存活尸军';
  if (!reason && itemId === 'smoke' && !status.affectedCount) reason = '周围 6 米没有当前区域的射手';
  if (!reason && itemId === 'fertilizer') reason = !grave ? '选择一座已建成的墓地' : fertilizerProductionReason(game, grave);
  if (!reason && game.energy < spec.cost) reason = `墓土不足，需要 ${spec.cost}`;
  if (!reason && game.tutorial && !game.stats.gravesBuilt && game.energy - spec.cost < GRAVES.normal.cost) reason = '先留 60 墓土建造普通墓';
  status.canBuy = !reason;
  status.reason = reason || (itemId === 'potion' ? `恢复 ${status.healAmount} 生命` : itemId === 'horn' || itemId === 'smoke' ? `影响 ${status.affectedCount} 个目标` : '购买后立即生效');
  return status;
}
export function buyShopItem(game, itemId, options = {}) {
  const status = shopItemStatus(game, itemId, options);
  if (!status.canBuy) { game.notify(status.reason); return false; }
  const spec = RAID_SHOP_ITEMS[itemId], p = game.player;
  game.energy -= spec.cost;
  if (game.tutorial) game.tutorial.purchased = true;
  if (spec.cooldown) game.shopCooldowns[itemId] = spec.cooldown;
  if (itemId === 'shield') {
    p.shieldHP = p.maxShieldHP = spec.hp; p.shieldHit = 0;
    game.event('shieldBought', { x: p.x, y: p.y, z: p.z });
  } else if (itemId === 'potion') p.hp += status.healAmount;
  else if (itemId === 'horn') for (const ally of hornTargets(game)) ally.hornTimeLeft = spec.duration;
  else if (itemId === 'smoke') game.smoke = { x: p.x, y: p.y, z: p.z, regionId: game.activeRegionId, timeLeft: spec.duration };
  else if (itemId === 'claws') p.clawsEquipped = true;
  else if (itemId === 'boots') {
    p.bootsEquipped = true; p.slowTime *= spec.slowDurationFactor;
  } else if (itemId === 'fertilizer') {
    const grave = game.graves.find(item => item.id === options.graveId);
    grave.fertilizerTimeLeft = spec.duration; grave.fertilizerPausedReason = '';
  }
  const purchasePoint = itemId === 'fertilizer' ? game.graves.find(item => item.id === options.graveId) : p;
  game.event('shopPurchased', { itemId, x: purchasePoint.x, y: purchasePoint.y, z: purchasePoint.z,
    healAmount: status.healAmount, affectedCount: status.affectedCount,
    ...(itemId === 'fertilizer' ? { graveId: options.graveId } : {}) });
  game.notify(`${spec.name}已${['shield', 'claws', 'boots'].includes(itemId) ? '装备' : '使用'}`);
  updateTutorial(game); updateDirective(game);
  return true;
}
export function gravePlacementStatus(game, type, slotId) {
  const slot = graveSlot(game, slotId), spec = GRAVES[type];
  if (!game.running || !alive(game.player)) return { valid: false, reason: '当前不能建墓' };
  if (!spec || !game.unlockedGraves.includes(type)) return { valid: false, reason: '这种墓尚未解锁' };
  if (!slot) return { valid: false, reason: '转向前方可用墓位' };
  if (game.regionStates[slot.regionId] !== 'owned') return { valid: false, reason: '先攻下这片领地' };
  if (distance3D(game.player, slot) > 14) return { valid: false, reason: '靠近墓位再建造' };
  if (game.graves.some(grave => grave.slotId === slot.id)) return { valid: false, reason: '这个墓位已经占用' };
  if (game.graves.length >= Z.graveLimit) return { valid: false, reason: '最多建造六座墓' };
  if (buildingGraves(game) >= Z.constructionLimit) return { valid: false, reason: '最多同时施工三座墓，等待一座完工' };
  if (game.energy < spec.cost) return { valid: false, reason: `墓土不足，需要 ${spec.cost}` };
  if (game.tutorial && !game.tutorial.purchased && game.stats.gravesBuilt > 0) return { valid: false, reason: '先打开商店买盾牌，再建更多墓' };
  const production = activeGraves(game) >= Z.productionLimit ? ' · 建成后停产（生产名额已满）' : '';
  return { valid: true, reason: `${spec.name} · ${spec.cost} 墓土 · 建造 3 秒${production}` };
}
function updateGravePreview(game) {
  if (game.placement?.type !== 'grave') return;
  const p = game.player, front = { x: Math.sin(p.yaw), z: Math.cos(p.yaw) }, point = { x: p.x + Math.sin(p.yaw) * 5, z: p.z + Math.cos(p.yaw) * 5 };
  const slots = game.map.graveSlots.filter(slot => game.regionStates[slot.regionId] === 'owned' && (slot.x - p.x) * front.x + (slot.z - p.z) * front.z >= -.25);
  slots.sort((a, b) => distance(point, a) - distance(point, b));
  const slot = slots[0];
  Object.assign(game.placement, slot || { x: point.x, y: p.y, z: point.z }, { slotId: slot?.id ?? null });
  Object.assign(game.placement, gravePlacementStatus(game, game.placement.graveType, slot?.id));
}
export function selectGrave(game, type) {
  if (!game.running || !alive(game.player) || !game.unlockedGraves.includes(type)) return false;
  game.placement = { type: 'grave', graveType: type }; updateGravePreview(game); return true;
}
export function buildGrave(game, type, slotId) {
  const status = gravePlacementStatus(game, type, slotId);
  if (!status.valid) { game.notify(status.reason); return false; }
  const slot = graveSlot(game, slotId), spec = GRAVES[type], active = activeGraves(game) < Z.productionLimit;
  const grave = { id: game.nextId++, type, slotId: slot.id, regionId: slot.regionId, x: slot.x, y: slot.y, z: slot.z,
    buildTimeLeft: Z.graveBuildTime, buildDuration: Z.graveBuildTime, spawnTimer: spec.interval, active, waitReason: '', queuePosition: 0, radius: .9,
    fertilizerTimeLeft: 0, fertilizerPausedReason: '' };
  grave.waitReason = graveWaitReason(grave);
  game.energy -= spec.cost; game.graves.push(grave); game.stats.gravesBuilt++;
  updateTutorial(game); updateDirective(game);
  game.event('graveBuildStart', { x: slot.x, y: slot.y, z: slot.z, graveType: type, graveId: grave.id }); return grave;
}
export function toggleGrave(game, id) {
  if (!canManageGraves(game)) return false;
  const grave = game.graves.find(item => item.id === id);
  if (!grave) return false;
  if (!grave.active && activeGraves(game) >= Z.productionLimit) { game.notify('最多同时生产六座墓，先停产一座'); return false; }
  grave.active = !grave.active; grave.waitReason = graveWaitReason(grave);
  if (!grave.active) removeGraveFromQueue(game, id);
  return true;
}
export function demolishGrave(game, id) {
  if (!canManageGraves(game)) return false;
  const grave = game.graves.find(item => item.id === id);
  if (!grave) return false;
  game.energy = Math.min(game.maxEnergy, game.energy + Math.floor(GRAVES[grave.type].cost * 7 / 10));
  removeGraveFromQueue(game, id); game.graves = game.graves.filter(item => item !== grave);
  game.event('graveRemoved', { x: grave.x, y: grave.y, z: grave.z, graveId: id }); return true;
}
export function disbandGraveUnits(game, id) {
  if (!canManageGraves(game) || game.raidPhase !== 'rest') return false;
  const units = game.enemies.filter(ally => alive(ally) && ally.graveId === id);
  if (!units.length) return false;
  game.enemies = game.enemies.filter(ally => ally.graveId !== id); game.event('disband', { graveId: id, count: units.length }); return true;
}
function safeBirth(game, grave, type) {
  const spec = GRAVES[type];
  for (const radius of [1.6, 2.3, 3]) for (let i = 0; i < 8; i++) {
    const angle = i * Math.PI / 4, point = sampleSurface(grave.x + Math.sin(angle) * radius, grave.z + Math.cos(angle) * radius, undefined, game.map);
    if (!point || point.regionId !== grave.regionId || Math.abs(point.y - grave.y) > .3) continue;
    if (army(game).some(actor => distance3D(point, actor) < spec.radius + actor.radius + .5)) continue;
    const probe = { ...point, radius: spec.radius };
    if (!moveActor(game, probe, 0, 0).blocked) return point;
  }
  return null;
}
function spawnUnit(game, grave, point) {
  const spec = GRAVES[grave.type];
  const ally = { id: game.nextId++, type: grave.type, team: 'zombie', ally: true, graveId: grave.id, hp: spec.hp, maxHP: spec.hp,
    radius: spec.radius, speed: spec.speed, damage: spec.damage, interval: spec.attackInterval, populationCost: spec.population,
    yaw: Math.PI, vx: 0, vy: 0, vz: 0, stun: 0, slowFactor: 1, slowTime: 0, attack: .5, hit: 0, attackPose: 0,
    phase: game.rng() * 6.28, moving: 0, target: null, path: [], pathTimer: 0, hornTimeLeft: 0 };
  if (grave.type === 'giant') Object.assign(ally, { scale: 1.5, hitHeight: 1.5, attackDuration: Z.giantWindup + Z.giantRecovery,
    attackPhase: 'idle', attackWindup: 0, attackRecovery: 0, pendingSmashTargetId: null });
  ground(game, ally, point); game.enemies.push(ally); game.stats.summoned++;
  game.event('summon', { x: ally.x, y: ally.y, z: ally.z, enemyType: ally.type, graveId: grave.id }); return ally;
}
function updateGraves(game, dt) {
  const constructing = new Set(game.graves.filter(grave => grave.buildTimeLeft > 0));
  for (const grave of game.graves) {
    if (grave.buildTimeLeft > 0) {
      grave.buildTimeLeft = Math.max(0, grave.buildTimeLeft - dt);
      if (grave.buildTimeLeft < 1e-9) grave.buildTimeLeft = 0;
      grave.waitReason = graveWaitReason(grave);
      if (grave.buildTimeLeft === 0) game.event('graveBuilt', { x: grave.x, y: grave.y, z: grave.z, graveType: grave.type, graveId: grave.id });
    }
  }
  const sourceCount = grave => game.enemies.filter(ally => alive(ally) && ally.graveId === grave.id).length;
  const gravesById = new Map(game.graves.map(grave => [grave.id, grave])), queued = new Set(), ready = [];
  game.graveSpawnQueue = game.graveSpawnQueue.filter(id => {
    const grave = gravesById.get(id);
    if (!grave || !grave.active || constructing.has(grave) || grave.buildTimeLeft > 0 || sourceCount(grave) >= GRAVES[grave.type].limit || queued.has(id)) return false;
    queued.add(id); return true;
  });
  for (const grave of game.graves) {
    const fertilizerLeft = Math.max(0, grave.fertilizerTimeLeft || 0);
    grave.fertilizerPausedReason = fertilizerLeft > 0 ? fertilizerProductionReason(game, grave) : '';
    if (constructing.has(grave)) { if (fertilizerLeft > 0) grave.fertilizerPausedReason = '建造中'; continue; }
    if (!grave.active) { grave.waitReason = '已停产'; continue; }
    const before = grave.spawnTimer;
    const factor = RAID_SHOP_ITEMS.fertilizer.spawnRateFactor;
    const acceleratedTime = fertilizerLeft > 0 && !grave.fertilizerPausedReason ? Math.min(dt, fertilizerLeft, before / factor) : 0;
    grave.fertilizerTimeLeft = remainingTime(fertilizerLeft, acceleratedTime);
    grave.spawnTimer = Math.max(0, before - dt - (factor - 1) * acceleratedTime);
    if (grave.spawnTimer < 1e-9) grave.spawnTimer = 0;
    const full = sourceCount(grave) >= GRAVES[grave.type].limit;
    grave.waitReason = full ? '本墓兵力已满' : '';
    if (grave.spawnTimer === 0 && !full && !queued.has(grave.id)) ready.push({ grave, readyAt: before - (factor - 1) * acceleratedTime });
  }
  // Preserve the actual order of cooldown completions, including within one simulation tick.
  ready.sort((a, b) => a.readyAt - b.readyAt || a.grave.id - b.grave.id);
  game.graveSpawnQueue.push(...ready.map(item => item.grave.id));
  while (game.graveSpawnQueue.length) {
    const grave = gravesById.get(game.graveSpawnQueue[0]), spec = GRAVES[grave.type];
    if (game.population + spec.population > game.maxPopulation) { grave.waitReason = '人口已满'; break; }
    const point = safeBirth(game, grave, grave.type);
    if (!point) { grave.waitReason = '出口拥挤'; break; }
    spawnUnit(game, grave, point);
    game.graveSpawnQueue.shift(); grave.spawnTimer = spec.interval; grave.waitReason = '';
  }
  syncGraveQueuePositions(game);
  for (const id of game.graveSpawnQueue.slice(1)) {
    gravesById.get(id).waitReason = '等待前面的墓地出兵';
  }
  for (const grave of game.graves) {
    grave.fertilizerPausedReason = grave.fertilizerTimeLeft > 0 ? fertilizerProductionReason(game, grave) : '';
  }
}
export function damageRaidPlant(game, plant, amount, source = 'player') {
  if (!alive(plant) || amount <= 0) return;
  const dealt = Math.min(plant.hp, amount); plant.hp = Math.max(0, plant.hp - amount); plant.hit = .22;
  if (source === 'player') game.stats.playerDamage += dealt;
  game.event('hit', { ...center(plant), source, mode: 'zombie' });
  if (alive(plant)) return;
  game.stats.plantsDestroyed++;
  const slot = game.raidSlots.find(item => item.id === plant.raidSlot); if (slot) slot.missingSince = game.time;
  const reward = plant.kind === 'gate' || plant.kind === 'control' || plant.type === 'wall' ? Z.obstacleEnergy : Z.plantEnergy;
  const gained = game.rewardedSlots.has(plant.raidSlot) ? 0 : Math.min(reward, game.maxEnergy - game.energy);
  game.rewardedSlots.add(plant.raidSlot); game.energy += gained; game.navRevision++;
  const healed = source === 'player' && alive(game.player) ? Math.min(Z.plantHeal, game.player.maxHP - game.player.hp) : 0;
  game.player.hp += healed;
  game.event('plantDeath', { x: plant.x, y: plant.y, z: plant.z, plantType: plant.type, energy: gained, heal: healed });
  if (gained > 0) game.event('energy', { x: plant.x, y: plant.y, z: plant.z, amount: gained });
}
export function damageRaidActor(game, target, amount) {
  if (!alive(target) || amount <= 0 || target === game.player && target.invulnerable > 0) return;
  if (target === game.player && shieldDefending(game)) {
    const absorbed = Math.min(target.shieldHP, amount);
    target.shieldHP = Math.max(0, target.shieldHP - amount);
    target.shieldHit = .15;
    game.event('shieldHit', { ...center(target), amount: absorbed });
    if (target.shieldHP === 0) {
      game.event('shieldBroken', { ...center(target) });
      game.notify('盾牌已破损，可在商店重新购买');
    }
    // The breaking hit is absorbed in full; following hits reach the captain.
    return;
  }
  const dealt = Math.min(target.hp, amount); target.hp = Math.max(0, target.hp - amount); target.hit = .22; game.stats.plantDamage += dealt;
  if (target === game.player) {
    target.invulnerable = .45; game.captureProgress = 0; game.coreInterrupted = true;
    if (!game.enemies.some(ally => ally.biting && canBiteCore(game, ally))) game.coreBiteProgress = 0;
    game.event('hurt', { x: target.x, y: target.y, z: target.z });
    if (!alive(target)) {
      target.deadTime = Z.respawnTime; target.dashLeft = 0; target.shieldHP = 0; target.biting = false;
      target.clawsEquipped = target.bootsEquipped = false; game.placement = null;
      game.stats.deaths++;
      game.event('playerDeath', { x: target.x, y: target.y, z: target.z });
    }
  } else {
    game.event('hit', { ...center(target), source: 'plant' });
    if (!alive(target)) game.event('death', { x: target.x, y: target.y, z: target.z, yaw: target.yaw, enemyType: target.type });
  }
}
function facing(p, target, minimum = .35) {
  const delta = direction(target.x - p.x, target.z - p.z);
  return delta.x * Math.sin(p.yaw) + delta.z * Math.cos(p.yaw) >= minimum;
}
function reachable(game, actor, target, range) {
  return distance3D(center(actor), center(target)) <= range + target.radius && visible(game, center(actor), center(target), target);
}
export function zombieClaw(game, heavy = false) {
  if (heavy) return zombieCharge(game);
  const p = game.player;
  if (!game.running || !alive(p) || game.raidPhase !== 'assault' || p.melee > 0 || game.placement || tutorialPreparing(game)) return false;
  p.melee = p.fire = Z.clawCooldown; p.attackPose = .3; p.attackKind = 'melee';
  const target = defenders(game).filter(plant => canDamagePlant(p, plant) && facing(p, plant) && reachable(game, p, plant, Z.clawRange)).sort((a, b) => distance3D(p, a) - distance3D(p, b))[0];
  if (target) {
    if (game.tutorial) game.tutorial.firstClawHit = true;
    damageRaidPlant(game, target, p.clawsEquipped ? RAID_SHOP_ITEMS.claws.damage : Z.clawDamage);
  }
  game.event('melee', { x: p.x, y: p.y, z: p.z, yaw: p.yaw, mode: 'zombie' }); return true;
}
export function zombieCharge(game, move) {
  const p = game.player;
  if (!game.running || !alive(p) || p.dash > 0 || game.placement || game.tutorial && !game.tutorial.firstClawHit) return false;
  p.dash = p.heavy = Z.chargeCooldown; p.dashLeft = Z.chargeTime; p.invulnerable = Math.max(p.invulnerable, Z.chargeTime);
  p.dashDirection = Math.hypot(move?.x || 0, move?.z || 0) > .01 ? direction(move.x, move.z) : { x: Math.sin(p.yaw), z: Math.cos(p.yaw) };
  p.chargeHits = new Set(); p.attackPose = .5; p.attackKind = 'heavy';
  game.event('dash', { x: p.x, y: p.y, z: p.z, yaw: p.yaw, mode: 'zombie' }); return true;
}
function canBiteCore(game, actor = game.player) {
  return game.activeRegionId === 'fort' && game.raidPhase === 'assault' && keysClear(game) && alive(game.base) && alive(actor) &&
    !(actor.dashLeft > 0) && !(actor.stun > 0) && distance3D(actor, game.base) <= game.base.radius + actor.radius + .65 &&
    facing(actor, game.base, .65) && visible(game, center(actor), center(game.base));
}
export function updateZombiePlayer(game, dt, input) {
  const p = game.player; p.biting = false;
  for (const key of ['fire', 'melee', 'heavy', 'dash', 'invulnerable', 'hit', 'shieldHit', 'attackPose', 'slowTime']) p[key] = Math.max(0, p[key] - dt);
  if (p.slowTime === 0) p.slowFactor = 1;
  if (!alive(p)) {
    p.shieldHP = 0;
    p.clawsEquipped = p.bootsEquipped = false;
    p.moving = 0; p.vx = p.vy = p.vz = 0; p.deadTime -= dt;
    if (p.deadTime <= 0) {
      Object.assign(p, { hp: p.maxHP, yaw: Math.PI, aim: { x: 0, y: 0, z: -1 }, invulnerable: 1.5, dashLeft: 0, slowTime: 0, slowFactor: 1,
        shieldHP: 0, clawsEquipped: false, bootsEquipped: false, melee: 0, attackPose: 0 });
      ground(game, p, region(game, game.respawnRegionId).spawn); game.event('respawn', { x: p.x, y: p.y, z: p.z, mode: 'zombie' });
    }
    return;
  }
  p.aim = input.aim || p.aim;
  if (Number.isFinite(input.yaw)) p.yaw = input.yaw;
  else if (Math.hypot(p.aim.x, p.aim.z) > .01) p.yaw = Math.atan2(p.aim.x, p.aim.z);
  const move = input.move || { x: 0, z: 0 }, length = Math.hypot(move.x, move.z), scale = length > 1 ? 1 / length : 1;
  if (input.dash || input.heavy) zombieCharge(game, move);
  const before = { x: p.x, y: p.y, z: p.z };
  if (p.dashLeft > 0) {
    const elapsed = Math.min(dt, p.dashLeft);
    moveActor(game, p, p.dashDirection.x * elapsed * Z.chargeDistance / Z.chargeTime, p.dashDirection.z * elapsed * Z.chargeDistance / Z.chargeTime);
    p.dashLeft = Math.max(0, p.dashLeft - dt); p.moving = 2;
    if (game.raidPhase === 'assault') for (const plant of defenders(game)) {
      if (!canDamagePlant(p, plant)) continue;
      if (p.chargeHits.has(plant.id)) continue;
      if (segmentSphere({ ...before, y: before.y + 1 }, center(p), center(plant), p.radius + plant.radius + .3) !== null && visible(game, center(p), center(plant), plant)) {
        p.chargeHits.add(plant.id); damageRaidPlant(game, plant, Z.chargeDamage);
      }
    }
  } else {
    moveActor(game, p, move.x * scale * Z.speed * p.slowFactor * dt, move.z * scale * Z.speed * p.slowFactor * dt); p.moving = Math.min(1, length);
  }
  p.groundY = p.y; p.grounded = true; p.vx = (p.x - before.x) / dt; p.vy = (p.y - before.y) / dt; p.vz = (p.z - before.z) / dt;
  if (game.tutorial && !game.tutorial.moved) {
    game.tutorial.distanceMoved += distance(p, before);
    if (game.tutorial.distanceMoved >= 2) game.tutorial.moved = true;
  }
  updateGravePreview(game);
  if (input.fire && !game.placement && canBiteCore(game)) { p.biting = true; p.attackPose = .2; p.attackKind = 'melee'; }
  else if (input.fire || input.melee) zombieClaw(game);
}
function damageZombie(game, target, damage, effect = {}) {
  // Check before damage so a frost hit that breaks the shield still cannot slow.
  const blocked = target === game.player && shieldDefending(game);
  damageRaidActor(game, target, damage);
  if (blocked) return;
  if (alive(target) && effect.slowDuration > 0) {
    const duration = effect.slowDuration * (target === game.player && target.bootsEquipped ? RAID_SHOP_ITEMS.boots.slowDurationFactor : 1);
    target.slowFactor = Math.min(target.slowFactor, effect.slowFactor); target.slowTime = Math.max(target.slowTime, duration);
  }
}
function spikeContact(game, plant, actor) {
  if (plant.hazardHalfWidth > 0 && plant.hazardHalfDepth > 0 && plant.roadId) {
    const surface = sampleSurface(actor.x, actor.z, actor.surfaceId, game.map);
    const spikeSurface = sampleSurface(plant.x, plant.z, plant.surfaceId, game.map);
    if (!surface || !spikeSurface || surface.surfaceId !== plant.roadId || spikeSurface.surfaceId !== plant.roadId ||
      Math.abs(actor.y - surface.y) > .2 || Math.abs(plant.y - spikeSurface.y) > .2) return false;
    const yaw = plant.hazardYaw ?? plant.yaw ?? 0, dx = actor.x - plant.x, dz = actor.z - plant.z;
    const along = dx * Math.sin(yaw) + dz * Math.cos(yaw), across = dx * Math.cos(yaw) - dz * Math.sin(yaw);
    return Math.abs(along) <= plant.hazardHalfDepth + actor.radius && Math.abs(across) <= plant.hazardHalfWidth + actor.radius;
  }
  return distance3D(plant, actor) <= PLANTS.spikes.range && Math.abs(actor.y - plant.y) < .5;
}
function damageSpikeContact(game, plant, actor, interval) {
  if (!spikeContact(game, plant, actor)) return;
  if (plant.trapBandId) {
    // Keep the scheduled pulse phase: a frame that crosses zero must not delay the next cycle.
    const pulseTime = game.time + Math.min(0, plant.timer);
    actor.spikeContacts ||= new Map();
    if ((actor.spikeContacts.get(plant.trapBandId) ?? -Infinity) > pulseTime + 1e-9) return;
    actor.spikeContacts.set(plant.trapBandId, pulseTime + interval);
  }
  damageZombie(game, actor, plantDamage(game, plant));
}
export function explodeRaidPlant(game, plant) {
  if (!alive(plant)) return;
  const spec = PLANTS[plant.type]; plant.hp = 0;
  const slot = game.raidSlots.find(item => item.id === plant.raidSlot); if (slot) slot.missingSince = game.time;
  for (const actor of army(game)) if (distance3D(plant, actor) <= spec.blastRadius && visible(game, center(plant), center(actor))) damageZombie(game, actor, plantDamage(game, plant));
  game.event('explosion', { x: plant.x, y: plant.y, z: plant.z, radius: spec.blastRadius, plantType: plant.type });
}
export function updateRaidPlants(game, dt) {
  if (tutorialPreparing(game)) return;
  if (game.raidPhase !== 'assault') return;
  for (const plant of defenders(game)) {
    plant.hit = Math.max(0, plant.hit - dt); plant.fire = Math.max(0, plant.fire - dt);
    if (plant.type === 'wall') continue;
    const spec = PLANTS[plant.type], smoke = game.smoke;
    const smokedTime = raidShooters.has(plant.type) && smoke?.regionId === plant.regionId && distance3D(smoke, plant) <= RAID_SHOP_ITEMS.smoke.radius ? Math.min(dt, smoke.timeLeft) : 0;
    const attackDt = dt - (1 - RAID_SHOP_ITEMS.smoke.fireRateFactor) * smokedTime;
    plant.timer -= attackDt;
    if (plant.type === 'sun') {
      if (plant.timer <= 0) { plant.timer += spec.interval; game.defenderBudget += spec.income; plant.fire = .5; game.event('sun', { x: plant.x, y: plant.y, z: plant.z, amount: spec.income, source: 'plant' }); }
    } else if (plant.type === 'mine') {
      if (!plant.armed && plant.timer <= 0) { plant.armed = true; game.event('armed', { x: plant.x, y: plant.y, z: plant.z }); }
      if (plant.armed && army(game).some(actor => distance3D(plant, actor) <= spec.triggerRadius && Math.abs(actor.y - plant.y) < .5)) explodeRaidPlant(game, plant);
    } else if (plant.type === 'spikes') {
      if (plant.timer <= 0) { for (const actor of army(game)) damageSpikeContact(game, plant, actor, spec.interval); plant.timer += spec.interval; }
    } else if (plant.type === 'cherry') {
      if (plant.timer <= 0) explodeRaidPlant(game, plant);
    } else {
      plant.burstTimer -= attackDt;
      let target = null, solution = null;
      for (const actor of army(game).sort((a, b) => distance3D(plant, a) - distance3D(plant, b))) {
        solution = firingSolution(game, plant, actor);
        if (solution) { target = actor; break; }
      }
      if (!target) { plant.timer = Math.max(0, plant.timer); plant.burstLeft = 0; plant.targetId = null; continue; }
      plant.targetId = target.id; plant.yaw = solution.yaw;
      if (plant.timer > 0 && !(plant.burstLeft > 0 && plant.burstTimer <= 0)) continue;
      const { origin, aim, range } = solution;
      if (!game.spawnProjectile(origin, aim, plantDamage(game, plant), range, 'plant', null, { ...spec, attackRegionId: plant.regionId })) continue;
      if (plant.burstLeft > 0) plant.burstLeft = 0;
      else { plant.timer = spec.interval; if (spec.burstDelay) { plant.burstLeft = 1; plant.burstTimer = spec.burstDelay; } }
      plant.fire = .15; game.event('shot', { ...origin, yaw: plant.yaw, source: 'plant', plantType: plant.type });
    }
  }
}
export function raidAllyTarget(game, ally) {
  if (game.raidPhase === 'rest') return region(game, game.respawnRegionId).rally;
  const candidates = defenders(game).filter(plant => canDamagePlant(ally, plant));
  if (ally.type === 'giant') {
    const spike = candidates.find(plant => plant.type === 'spikes' && reachable(game, ally, plant, ally.radius + .35));
    if (spike) return spike;
  }
  if (game.activeRegionId === 'fort' && keysClear(game) && alive(game.base)) return game.base;
  if (!candidates.length) return region(game, game.activeRegionId).capture;
  const wall = frontWall(game, ally, candidates);
  if (wall) return wall;
  const near = candidates.filter(plant => distance3D(ally, plant) <= 3 && visible(game, center(ally), center(plant), plant));
  const shooters = candidates.filter(plant => plant.key && plant.kind === 'shooter'), keys = candidates.filter(plant => plant.key);
  return (near.length ? near : shooters.length ? shooters : keys.length ? keys : candidates).sort((a, b) => distance3D(ally, a) - distance3D(ally, b))[0];
}
function frontWall(game, actor, candidates = defenders(game)) {
  const walls = candidates.filter(plant => plant.isGate || plant.kind === 'gate' || plant.type === 'wall');
  if (!walls.length) return null;
  const order = Math.min(...walls.map(wall => wall.gateOrder ?? wall.routeIndex ?? 0));
  const row = walls.filter(wall => (wall.gateOrder ?? wall.routeIndex ?? 0) === order);
  const open = row.filter(wall => visible(game, center(actor), center(wall), wall));
  return (open.length ? open : row).sort((a, b) => distance3D(actor, a) - distance3D(actor, b))[0];
}
function updateGiantSwing(game, ally, dt) {
  if (game.raidPhase !== 'assault') {
    ally.attackPhase = 'idle'; ally.attackWindup = ally.attackRecovery = ally.attackPose = 0; ally.pendingSmashTargetId = null;
    return false;
  }
  if (ally.attackWindup > 0) {
    ally.attackWindup = Math.max(0, ally.attackWindup - dt);
    if (ally.attackWindup < 1e-9) ally.attackWindup = 0;
    if (ally.attackWindup === 0) {
      const target = game.plants.find(plant => plant.id === ally.pendingSmashTargetId);
      const hit = alive(target) && reachable(game, ally, target, ally.radius + .35);
      if (hit) damageRaidPlant(game, target, target.hp, 'ally');
      const point = target || ally.pendingSmashPoint;
      game.event('giantSmash', { x: point.x, y: point.y, z: point.z, targetId: ally.pendingSmashTargetId,
        plantType: target?.type ?? ally.pendingSmashPlantType, sourceId: ally.id, hit: Boolean(hit) });
      ally.pendingSmashTargetId = null; ally.attackPhase = 'recovery'; ally.attackRecovery = Z.giantRecovery;
    }
    return true;
  }
  if (ally.attackRecovery > 0) {
    ally.attackRecovery = Math.max(0, ally.attackRecovery - dt);
    if (ally.attackRecovery < 1e-9) ally.attackRecovery = 0;
    if (ally.attackRecovery === 0) ally.attackPhase = 'idle';
    return true;
  }
  return false;
}
function separateArmy(game, ally) {
  for (const other of army(game)) {
    if (other === ally || Math.abs(ally.y - other.y) > 1.4) continue;
    const d = distance(ally, other), gap = ally.radius + other.radius + (other === game.player ? .5 : .08);
    if (d >= gap) continue;
    const delta = d > .001 ? direction(ally.x - other.x, ally.z - other.z) : { x: ally.id % 2 ? 1 : -1, z: 0 };
    moveActor(game, ally, delta.x * (gap - d + .002), delta.z * (gap - d + .002));
  }
}
export function updateRaidAllies(game, dt) {
  if (game.tutorial && !game.tutorial.firstClawHit) return;
  for (const ally of game.enemies) {
    ally.biting = false;
    if (!alive(ally)) continue;
    const hornTime = Math.min(dt, Math.max(0, ally.hornTimeLeft || 0));
    ally.attack = Math.max(0, (ally.attack || 0) - dt - (RAID_SHOP_ITEMS.horn.attackRateFactor - 1) * hornTime);
    ally.hornTimeLeft = remainingTime(ally.hornTimeLeft, dt);
    for (const key of ['hit', 'attackPose', 'stun', 'slowTime', 'pathTimer']) ally[key] = Math.max(0, (ally[key] || 0) - dt);
    if (ally.slowTime === 0) ally.slowFactor = 1;
    const swinging = ally.type === 'giant' && updateGiantSwing(game, ally, dt);
    const target = raidAllyTarget(game, ally), before = { x: ally.x, y: ally.y, z: ally.z }, core = target === game.base;
    const attackable = game.plants.includes(target) && alive(target);
    if (target?.id !== ally.target || ally.pathRevision !== game.navRevision || ally.pathTimer <= 0) { ally.path = findPath(game, ally, target); ally.pathTimer = 1; ally.pathRevision = game.navRevision; ally.target = target?.id; }
    ally.moving = 0;
    if (swinging) {
      // Commit to the visible strike and recovery; damage occurs only at the windup boundary above.
    } else if (core && distance3D(ally, target) <= target.radius + ally.radius + .65) {
      ally.yaw = Math.atan2(target.x - ally.x, target.z - ally.z);
      if (canBiteCore(game, ally)) { ally.biting = true; ally.attackPose = .35; }
    } else if (attackable && reachable(game, ally, target, ally.radius + .35)) {
      ally.yaw = Math.atan2(target.x - ally.x, target.z - ally.z);
      if (ally.attack <= 0) {
        ally.attack = ally.interval;
        if (ally.type === 'giant') {
          ally.attackWindup = Z.giantWindup; ally.attackRecovery = 0; ally.attackPhase = 'windup';
          ally.attackDuration = Z.giantWindup + Z.giantRecovery; ally.attackPose = ally.attackDuration;
          ally.pendingSmashTargetId = target.id; ally.pendingSmashPoint = { x: target.x, y: target.y, z: target.z }; ally.pendingSmashPlantType = target.type;
        } else {
          damageRaidPlant(game, target, ally.damage, 'ally'); ally.attackPose = .35;
          game.event('bite', { x: ally.x, y: ally.y, z: ally.z, mode: 'zombie', source: 'ally', sourceId: ally.id, target: 'plant' });
        }
      }
    } else if (target && ally.stun <= 0 && (attackable || core || distance3D(ally, target) > 2)) {
      // Reach ramp endpoints before turning: an early corner cut can step into the cliff beside the portal.
      while (ally.path?.length && distance3D(ally, ally.path[0]) < .001) ally.path.shift();
      const waypoint = ally.path?.[0];
      if (waypoint) { const motion = direction(waypoint.x - ally.x, waypoint.z - ally.z), step = Math.min(ally.speed * ally.slowFactor * dt, distance(ally, waypoint));
        ally.yaw = Math.atan2(motion.x, motion.z); moveActor(game, ally, motion.x * step, motion.z * step); ally.moving = 1; }
    }
    separateArmy(game, ally); ally.groundY = ally.y; ally.grounded = true;
    ally.vx = (ally.x - before.x) / dt; ally.vy = (ally.y - before.y) / dt; ally.vz = (ally.z - before.z) / dt;
    if (Math.hypot(ally.vx, ally.vz) < .01) ally.moving = 0;
  }
}
export function updateRaidProjectiles(game, dt) {
  const retained = [];
  for (const shot of game.projectiles) {
    const travel = Math.min(shot.range, shot.speed * dt), end = { x: shot.x + shot.dx * travel, y: shot.y + shot.dy * travel, z: shot.z + shot.dz * travel };
    let earliest = worldRay(game, shot, end), target = null;
    if (earliest === null) earliest = Infinity;
    for (const actor of army(game)) {
      if (shot.attackRegionId && !actorInRegionCombatArea(actor, shot.attackRegionId, game.map)) continue;
      const bodyHit = segmentSphere(shot, end, center(actor), actor.radius + .23);
      const headHit = segmentSphere(shot, end, zombieHead(actor), .43 * (actor.scale || 1) + .12);
      const hit = bodyHit === null ? headHit : headHit === null ? bodyHit : Math.min(bodyHit, headHit);
      if (hit !== null && hit < earliest) { earliest = hit; target = actor; }
    }
    shot.range -= travel;
    if (target) damageZombie(game, target, shot.damage, shot);
    const bounds = game.map.bounds, outside = end.x < bounds.minX || end.x > bounds.maxX || end.z < bounds.minZ || end.z > bounds.maxZ;
    if (earliest < Infinity || shot.range <= 0 || end.y < -3 || outside) game.projectilePool.push(shot);
    else { Object.assign(shot, end); retained.push(shot); }
  }
  game.projectiles = retained;
}
function updateReinforcements(game, dt) {
  if (game.raidPhase !== 'assault') return;
  game.defenderBudget += Z.defenderIncome * dt; game.reinforcementTimer = Math.max(0, game.reinforcementTimer - dt);
  for (const warning of game.reinforcements) {
    warning.remaining = Math.max(0, warning.remaining - dt); if (warning.remaining > 0) continue;
    const slot = game.raidSlots.find(item => item.id === warning.slot);
    if (army(game).some(actor => distance3D(actor, slot) < actor.radius + PLANTS[slot.type].radius + .5)) { warning.remaining = .5; continue; }
    if (!game.plants.some(plant => alive(plant) && plant.raidSlot === slot.id)) spawnPlant(game, slot);
    warning.finished = true;
  }
  game.reinforcements = game.reinforcements.filter(item => !item.finished);
  if (game.reinforcementTimer > 0 || game.reinforcementStock <= 0 || game.reinforcements.length >= 1) return;
  // A giant's cleared spike tile stays open for the rest of this raid.
  const slot = game.raidSlots.find(item => item.regionId === game.activeRegionId && item.type !== 'spikes' && !item.key && !item.rebuilt && item.missingSince !== null && game.time - item.missingSince >= Z.rebuildDelay && PLANTS[item.type].cost <= game.defenderBudget);
  if (!slot) return;
  slot.rebuilt = true; game.defenderBudget -= PLANTS[slot.type].cost; game.reinforcementStock--; game.reinforcementTimer = Z.reinforcementInterval;
  game.reinforcements.push({ x: slot.x, y: slot.y, z: slot.z, type: slot.type, remaining: Z.reinforcementWarning, slot: slot.id });
  game.event('reinforcement', { x: slot.x, y: slot.y, z: slot.z, plantType: slot.type, remaining: Z.reinforcementWarning });
}
function updateObjectives(game) {
  const slots = keySlots(game), remaining = slots.filter(slot => game.plants.some(plant => alive(plant) && plant.raidSlot === slot.id));
  const shooters = slots.filter(slot => slot.kind === 'shooter'), structures = slots.filter(slot => slot.kind !== 'shooter');
  const aliveShooters = remaining.filter(slot => slot.kind === 'shooter').length, aliveStructures = remaining.filter(slot => slot.kind !== 'shooter').length;
  game.objectives = [{ id: 'defenders', label: `关键植物 ${shooters.length - aliveShooters}/${shooters.length}`, done: aliveShooters === 0 }];
  if (structures.length) {
    const walls = structures.filter(slot => slot.kind === 'gate'), controls = structures.filter(slot => slot.kind === 'control');
    const wallAlive = remaining.filter(slot => slot.kind === 'gate').length, controlAlive = remaining.filter(slot => slot.kind === 'control').length;
    const parts = [];
    if (walls.length) parts.push(`土豆墙 ${walls.length - wallAlive}/${walls.length}`);
    if (controls.length) parts.push(`控制台 ${controls.length - controlAlive}/${controls.length}`);
    game.objectives.push({ id: 'structures', label: parts.join(' · '), done: aliveStructures === 0 });
  }
  game.objectives.push(game.activeRegionId === 'fort' ? { id: 'core', label: `核心护甲 ${3 - game.base.hp}/3`, done: game.base.hp <= 0 } :
    { id: 'capture', label: '清除目标后按住交互占领旗点', done: game.regionStates[game.activeRegionId] === 'owned' });
}
function setDirective(game, directive) {
  if (game.raid.tutorial) {
    const hints = {
      move: ['按 WASD 移动，鼠标转向 · 向紫色墓位走两米', '左下摇杆移动，右侧拖动转向 · 向紫色墓位走两米'],
      build: ['WASD 移动 · 按 1 选普通墓，面向墓位按 E 确认', '底部快捷栏选普通墓 · 对准墓位确认'],
      shop: ['按 B 打开商店 → 铁栅栏盾牌 → 购买，立即装备', '点商店 → 补给 → 铁栅栏盾牌 → 购买，立即装备'],
      attack: ['靠近射手，对准后按住左键爪击 · 命中后尸军一起进攻', '靠近射手，对准后按住爪击 · 命中后尸军一起进攻'],
      capture: ['清除目标后，靠近旗点按住 E 3 秒', '靠近旗点 · 按住占领 3 秒'],
      rest: ['在前线按 1–4 建墓 · 自动出兵 · 按 R 继续进攻', '底部快捷栏建前线墓 · 集结后点继续进攻'],
      core: ['靠近核心按住左键助攻 · 每 2 秒啃掉一层护甲', '靠近核心按住撕咬 · 每层护甲需 2 秒']
    };
    [directive.hint, directive.touchHint] = hints[directive.kind] || [];
  }
  game.directive = directive;
}
function updateDirective(game) {
  const id = game.activeRegionId;
  if (game.tutorial && ['move', 'build', 'shop'].includes(game.tutorial.step)) {
    const spot = game.map.graveSlots.filter(slot => game.regionStates[slot.regionId] === 'owned')
      .sort((a, b) => distance3D(game.player, a) - distance3D(game.player, b))[0];
    const kind = game.tutorial.step;
    const label = { move: '先练习移动，走向紫色墓位', build: '在紫色墓位建造普通墓', shop: '打开商店，购买铁栅栏盾牌' }[kind];
    setDirective(game, { kind, label, target: kind === 'shop' ? null : { ...spot },
      regionId: spot.regionId, remaining: 1, color: '#bca8ff' });
    return;
  }
  if (game.raidPhase === 'rest') {
    const slots = game.map.graveSlots.filter(slot => slot.regionId === game.respawnRegionId && !game.graves.some(grave => grave.slotId === slot.id));
    const spot = slots.sort((a, b) => distance3D(game.player, a) - distance3D(game.player, b))[0] || region(game, game.respawnRegionId).capture;
    setDirective(game, { kind: 'rest', label: '休整：建立前沿墓地，集结尸军', target: { ...spot, id: spot.id || `${id}-flag` }, regionId: id, remaining: Math.ceil(game.restTimeLeft), color: '#bca8ff' });
    return;
  }
  const candidates = defenders(game).filter(plant => plant.type !== 'spikes');
  const wall = frontWall(game, game.player, candidates);
  const shooters = candidates.filter(plant => plant.key && plant.kind === 'shooter'), facilities = candidates.filter(plant => plant.key);
  const target = wall || (shooters.length ? shooters : facilities).sort((a, b) => distance3D(game.player, a) - distance3D(game.player, b))[0];
  if (target) {
    setDirective(game, { kind: 'attack', label: wall ? '攻破前沿土豆墙' : target.kind === 'control' ? '摧毁领地控制台' : '清除关键射手',
      target: { x: target.x, y: target.y, z: target.z, id: target.id }, regionId: id,
      remaining: candidates.filter(plant => plant.key).length, color: wall ? '#ffd174' : '#f69270' });
  } else {
    const core = id === 'fort', point = core ? game.base : region(game, id).capture;
    setDirective(game, { kind: core ? 'core' : 'capture', label: core ? '贴近核心按住爪击助攻' : '靠近领地旗点，按住交互占领',
      target: { x: point.x, y: point.y, z: point.z, id: core ? 'fort-core' : `${id}-flag` }, regionId: id,
      remaining: core ? game.base.hp : 1, color: core ? '#cfabff' : '#a8ed9a' });
  }
}
function captureRegion(game) {
  const id = game.activeRegionId, spot = region(game, id).capture;
  game.regionStates[id] = 'owned'; game.respawnRegionId = id; game.energy = Math.min(game.maxEnergy, game.energy + (id === 'farm' ? 140 : 200)); game.player.hp = game.player.maxHP;
  game.player.slowTime = 0; game.player.slowFactor = 1;
  if (!game.tutorial && id === 'farm') game.unlockedGraves.push('football'); if (id === 'water') game.unlockedGraves.push('giant');
  game.state = 'rest'; game.raidPhase = 'rest'; game.restTimeLeft = Z.restDuration; game.captureProgress = 0; game.placement = null;
  game.interaction.available = false;
  game.projectiles.length = 0; game.reinforcements = [];
  game.smoke = null;
  for (const ally of game.enemies) ally.hornTimeLeft = 0;
  for (const plant of game.plants) if (plant.regionId === id) plant.hp = 0;
  game.stats.territoriesCaptured++; game.navRevision++;
  game.event('capture', { x: spot.x, y: spot.y, z: spot.z, regionId: id });
  if (game.tutorial) {
    game.state = 'won'; game.restTimeLeft = 0;
    updateTutorial(game);
    game.event('won', { mode: 'zombie', raidId: game.raid.id });
    return;
  }
  game.event('territory', { x: spot.x, y: spot.y, z: spot.z, regionId: id, nextRegionId: stages[game.stageIndex + 1] });
}
export function continueRaid(game) {
  if (game.tutorial || !game.running || game.raidPhase !== 'rest' || game.stageIndex >= 2) return false;
  game.stageIndex++; game.activeRegionId = stages[game.stageIndex]; game.regionStates[game.activeRegionId] = 'contested';
  game.state = 'combat'; game.raidPhase = 'assault'; game.raidTimeLeft = regionTimeLimit(game.raid, game.stageIndex); game.restTimeLeft = 0; game.captureProgress = 0; game.navRevision++;
  game.reinforcementStock = game.raid.reinforcementLimit; game.reinforcementTimer = Z.reinforcementInterval;
  updateObjectives(game); updateDirective(game); game.event('regionStart', { regionId: game.activeRegionId, stageIndex: game.stageIndex }); return true;
}
function updateCapture(game, dt, input) {
  const spot = region(game, game.activeRegionId).capture, clear = keysClear(game);
  const learned = !game.tutorial || game.stats.gravesBuilt > 0 && game.tutorial.purchased && game.tutorial.firstClawHit;
  const available = learned && game.raidPhase === 'assault' && game.activeRegionId !== 'fort' && alive(game.player) && clear && distance3D(game.player, spot) <= 2.7 && !game.placement;
  const reason = game.activeRegionId === 'fort' ? clear ? '贴近核心按住爪击助攻' : '先摧毁全部关键植物' : !clear ? '先摧毁关键植物与工事' : !available ? '靠近旗点后按住交互' : '按住交互 3 秒占领';
  game.interaction = { kind: 'capture', available, reason, progress: game.captureProgress, duration: game.captureDuration };
  if (available && input.interactHeld && !game.coreInterrupted) { game.captureProgress += dt; if (game.captureProgress + 1e-9 >= game.captureDuration) captureRegion(game); }
  else game.captureProgress = 0;
  game.interaction.progress = game.captureProgress;
  const biters = game.enemies.filter(ally => ally.biting && canBiteCore(game, ally));
  if (game.player.biting && canBiteCore(game) && !game.coreInterrupted) biters.push(game.player);
  for (const actor of [game.player, ...game.enemies]) {
    if (!biters.includes(actor)) { actor.coreBiteSoundTimer = 0; continue; }
    actor.coreBiteSoundTimer = Math.max(0, (actor.coreBiteSoundTimer || 0) - dt);
    if (actor.coreBiteSoundTimer <= 0) {
      actor.coreBiteSoundTimer = .4;
      game.event('bite', { x: actor.x, y: actor.y, z: actor.z, mode: 'zombie', source: actor === game.player ? 'player' : 'ally', sourceId: actor.id, target: 'core' });
    }
  }
  if (biters.length) {
    // The armor uses one continuous chewing meter; allies can sustain it without the captain.
    game.coreBiteProgress += dt;
    if (game.coreBiteProgress + 1e-9 >= game.coreBiteDuration) { game.coreBiteProgress = 0; game.base.hp--; game.base.hit = .4;
      game.event('baseHit', { x: game.base.x, y: game.base.y, z: game.base.z, mode: 'zombie' });
      game.event('coreLayer', { x: game.base.x, y: game.base.y, z: game.base.z, layersRemaining: game.base.hp }); }
  } else game.coreBiteProgress = 0;
}
export function stepRaid(game, dt, input) {
  game.time += dt; game.messageTime = Math.max(0, game.messageTime - dt); game.base.hit = Math.max(0, (game.base.hit || 0) - dt); game.coreInterrupted = false;
  for (const itemId of ['potion', 'horn', 'smoke']) game.shopCooldowns[itemId] = remainingTime(game.shopCooldowns[itemId], dt);
  if (game.raidPhase === 'assault') {
    if (!game.tutorial) game.raidTimeLeft = Math.max(0, game.raidTimeLeft - dt);
  } else game.restTimeLeft = Math.max(0, game.restTimeLeft - dt);
  game.updatePlayer(dt, input); updateGraves(game, dt); game.updateEnemies(dt); game.updatePlants(dt); game.updateProjectiles(dt);
  game.enemies = game.enemies.filter(alive); game.plants = game.plants.filter(alive); updateReinforcements(game, dt);
  if (game.smoke) { game.smoke.timeLeft = remainingTime(game.smoke.timeLeft, dt); if (game.smoke.timeLeft === 0) game.smoke = null; }
  if (game.raidPhase === 'assault' && game.raidTimeLeft > 0) updateCapture(game, dt, input);
  else { game.captureProgress = game.coreBiteProgress = 0; game.interaction.available = false; }
  updateObjectives(game);
  updateTutorial(game);
  updateDirective(game);
  if (game.base.hp <= 0) { game.state = 'won'; game.regionStates.fort = 'owned'; game.stats.territoriesCaptured++; game.event('won', { mode: 'zombie', raidId: game.raid.id }); }
  else if (game.raidPhase === 'assault' && game.raidTimeLeft <= 0) { game.state = 'lost'; game.captureProgress = game.coreBiteProgress = 0; game.event('lost', { mode: 'zombie', reason: 'timeout', raidId: game.raid.id }); }
  else if (game.raidPhase === 'rest' && game.restTimeLeft <= 0) continueRaid(game);
  if (game.events.length > 1024) game.events.splice(0, game.events.length - 1024);
}
