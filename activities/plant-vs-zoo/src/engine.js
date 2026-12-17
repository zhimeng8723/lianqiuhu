import { MAP, PLAYER, PLANTS, ENEMIES, LEVELS, STARTER_PLANTS, LIMITS, UPGRADES, SUNLIGHT, WAVE_TIMING, ZOMBIE_CONFIG, GRAVES, weaponStats } from './config.js';
import { clamp, direction, distance, seeded, angleDelta, segmentSphere, muzzleFor } from './math.js';
import { startRaid, buyShield, shopItemStatus, buyShopItem, shieldDefending, damageRaidPlant, damageRaidActor, zombieClaw, zombieCharge, updateZombiePlayer, updateRaidPlants, raidAllyTarget, updateRaidAllies, updateRaidProjectiles, explodeRaidPlant, stepRaid, selectGrave, gravePlacementStatus, buildGrave, toggleGrave, demolishGrave, disbandGraveUnits, continueRaid } from './zombie-rules.js';
const bonusDefaults = () => Object.fromEntries(UPGRADES.map(u => [u.stat, 1]));
const alive = entity => entity && entity.hp > 0;
const activeStates = new Set(['prepare', 'combat', 'rest']);
export class Game {
  constructor(seed = 2026) {
    this.seed = seed;
    this.runId = 0;
    this.reset();
  }
  reset() {
    this.mode = 'defense';
    this.raid = null;
    this.muzzlePoint = null;
    this.raidTimeLeft = 0;
    this.shopPaused = false;
    this.shopCooldowns = { potion: 0, horn: 0, smoke: 0 };
    this.smoke = null;
    this.energy = 0;
    this.maxEnergy = ZOMBIE_CONFIG.energyMax;
    this.coreBiteProgress = 0;
    this.coreBiteDuration = ZOMBIE_CONFIG.coreBiteDuration;
    this.reinforcements = [];
    this.raidSlots = [];
    this.map = null;
    this.graves = [];
    this.graveSpawnQueue = [];
    this.unlockedGraves = [];
    this.maxPopulation = ZOMBIE_CONFIG.populationMax;
    this.stageIndex = 0;
    this.activeRegionId = null;
    this.regionStates = {};
    this.raidPhase = 'assault';
    this.restTimeLeft = 0;
    this.captureProgress = 0;
    this.captureDuration = ZOMBIE_CONFIG.captureDuration;
    this.interaction = { kind: 'capture', available: false, reason: '', progress: 0, duration: this.captureDuration };
    this.objectives = [];
    this.directive = null;
    this.tutorial = null;
    this.level = LEVELS[0];
    this.loadout = [...STARTER_PLANTS];
    this.rng = seeded(this.seed);
    this.weaponRng = seeded(this.seed ^ 0x6a09e667);
    this.weaponId = 'pea';
    this.weapon = weaponStats(this.weaponId);
    this.weaponUpgrades = { ...this.weapon.upgrades };
    this.clearedWaves = new Set();
    this.nextId = 1;
    this.time = 0;
    this.state = 'menu';
    this.paused = false;
    this.sun = 150;
    this.sunTimer = SUNLIGHT.firstDelay;
    this.sunDrops = [];
    this.wave = 0;
    this.preparation = WAVE_TIMING.initialPreparation;
    this.spawnTimer = 0;
    this.queue = [];
    this.offers = [];
    this.base = {
      ...MAP.base,
      maxHP: MAP.base.hp
    };
    this.bonus = bonusDefaults();
    this.upgradeCounts = {};
    this.stats = {
      kills: 0,
      playerDamage: 0,
      plantDamage: 0,
      planted: 0,
      plantsDestroyed: 0,
      summoned: 0,
      deaths: 0,
      gravesBuilt: 0,
      territoriesCaptured: 0
    };
    this.player = {
      id: 0,
      x: 0,
      z: -15,
      y: 0,
      hp: PLAYER.hp,
      maxHP: PLAYER.hp,
      shieldHP: 0,
      shieldHit: 0,
      maxShieldHP: ZOMBIE_CONFIG.shieldHP,
      clawsEquipped: false,
      bootsEquipped: false,
      radius: PLAYER.radius,
      yaw: 0,
      aim: {
        x: 0,
        y: 0,
        z: 1
      },
      moving: 0,
      fire: 0,
      melee: 0,
      heavy: 0,
      dash: 0,
      dashLeft: 0,
      dashDirection: {
        x: 0,
        z: 1
      },
      invulnerable: 0,
      deadTime: 0,
      hit: 0,
      attackPose: 0,
      attackKind: ''
    };
    this.enemies = [];
    this.plants = [];
    this.events = [];
    this.projectiles = [];
    this.projectilePool = [];
    this.placement = null;
    this.message = '';
    this.messageTime = 0;
  }
  start({ mode = 'defense', raidId, levelId = LEVELS[0].id, loadout = STARTER_PLANTS, weaponId = 'pea', weaponUpgrades = {} } = {}) {
    if (mode === 'zombie') {
      const started = startRaid(this, raidId);
      if (started) this.runId++;
      return started;
    }
    if (mode !== 'defense') return false;
    const level = LEVELS.find(l => l.id === levelId);
    const weapon = weaponStats(weaponId, weaponUpgrades);
    if (!level || !weapon || !Array.isArray(loadout) || !loadout.length || loadout.length > 5 || new Set(loadout).size !== loadout.length || loadout.some(t => !Object.hasOwn(PLANTS, t))) return false;
    this.reset();
    this.runId++;
    this.level = level;
    this.loadout = [...loadout];
    this.weaponId = weaponId;
    this.weapon = weapon;
    this.weaponUpgrades = { ...weapon.upgrades };
    this.state = 'prepare';
    this.event('start', { levelId: level.id, runId: this.runId, mode: this.mode, weaponId });
    return true;
  }
  event(type, data = {}) {
    this.events.push({
      type,
      time: this.time,
      ...data
    });
  }
  drainEvents() {
    const events = this.events;
    this.events = [];
    return events;
  }
  notify(message) {
    this.message = message;
    this.messageTime = 2;
  }
  pause() {
    if (activeStates.has(this.state)) {
      this.shopPaused = false;
      this.paused = true;
      this.event('pause');
    }
  }
  resume() {
    this.paused = false;
  }
  get running() {
    return activeStates.has(this.state) && !this.paused && !this.shopPaused;
  }
  openShop() {
    if (this.mode !== 'zombie' || !['combat', 'rest'].includes(this.state) || this.paused || !alive(this.player)) return false;
    this.placement = null;
    this.shopPaused = true;
    return true;
  }
  closeShop() {
    const wasOpen = this.shopPaused;
    this.shopPaused = false;
    return wasOpen;
  }
  get remaining() {
    return this.enemies.length + this.queue.length;
  }
  summon(type = 'normal', lane) {
    return false;
  }
  get population() {
    return this.mode === 'zombie' ? this.enemies.filter(alive).reduce((total, ally) => total + (GRAVES[ally.type]?.population || 1), 0) : 0;
  }
  selectGrave(type) { return this.mode === 'zombie' ? selectGrave(this, type) : false; }
  buyShield() { return this.mode === 'zombie' ? buyShield(this) : false; }
  shopItemStatus(itemId, options = {}) { return shopItemStatus(this, itemId, options); }
  buyShopItem(itemId, options = {}) { return buyShopItem(this, itemId, options); }
  get shieldDefending() { return this.mode === 'zombie' && shieldDefending(this); }
  buildGrave(type, slotId) { return this.mode === 'zombie' ? buildGrave(this, type, slotId) : false; }
  toggleGrave(id) { return this.mode === 'zombie' ? toggleGrave(this, id) : false; }
  demolishGrave(id) { return this.mode === 'zombie' ? demolishGrave(this, id) : false; }
  disbandGraveUnits(id) { return this.mode === 'zombie' ? disbandGraveUnits(this, id) : false; }
  continueRaid() { return this.mode === 'zombie' ? continueRaid(this) : false; }
  cost(type) {
    if (!Object.hasOwn(PLANTS, type)) return Infinity;
    return Math.max(1, Math.ceil(PLANTS[type].cost * this.bonus.cost));
  }
  beginWave() {
    const spec = this.level.waves[this.wave];
    if (!spec) return;
    this.wave++;
    this.state = 'combat';
    this.queue = [];
    for (const type of Object.keys(ENEMIES)) for (let i = 0; i < (spec[type] || 0); i++) this.queue.push(type);
    for (let i = this.queue.length - 1; i > 0; i--) {
      const j = Math.floor(this.rng() * (i + 1));
      [this.queue[i], this.queue[j]] = [this.queue[j], this.queue[i]];
    }
    this.spawnTimer = 0;
    this.event('wave', {
      wave: this.wave
    });
  }
  spawnEnemy(type = 'normal', position) {
    if (this.enemies.length >= LIMITS.enemies) return null;
    const s = ENEMIES[type];
    if (!Object.hasOwn(ENEMIES, type)) return null;
    const lane = position ? MAP.lanes.reduce((nearest, x) => Math.abs(x - position.x) < Math.abs(nearest - position.x) ? x : nearest) : MAP.lanes[Math.floor(this.rng() * MAP.lanes.length)];
    const entity = {
      id: this.nextId++,
      type,
      ...s,
      maxHP: s.hp,
      lane,
      x: position?.x ?? lane + (this.rng() - .5) * .6,
      z: position?.z ?? 23 + this.rng(),
      y: 0,
      yaw: Math.PI,
      vx: 0,
      vy: 0,
      vz: 0,
      stun: 0,
      butterTime: 0,
      slowFactor: 1,
      slowTime: 0,
      attack: .5,
      hit: 0,
      attackPose: 0,
      phase: this.rng() * 6.28,
      moving: 0,
      target: 'base'
    };
    this.enemies.push(entity);
    return entity;
  }
  chooseUpgrade(id) {
    if (this.state !== 'upgrade' || !this.offers.some(u => u.id === id)) return false;
    this.applyUpgrade(id);
    this.offers = [];
    this.state = 'prepare';
    this.preparation = WAVE_TIMING.betweenWaves;
    this.event('upgrade', {
      id
    });
    return true;
  }
  applyUpgrade(id) {
    const upgrade = UPGRADES.find(u => u.id === id);
    if (!upgrade) return false;
    this.bonus[upgrade.stat] *= upgrade.factor;
    this.upgradeCounts[id] = (this.upgradeCounts[id] || 0) + 1;
    if (id === 'plantHP') for (const plant of this.plants) {
      const ratio = plant.hp / plant.maxHP;
      plant.maxHP = PLANTS[plant.type].hp * this.bonus.plantHP;
      plant.hp = ratio * plant.maxHP;
    }
    return true;
  }
  offerUpgrades() {
    const pool = [...UPGRADES];
    this.offers = [];
    while (this.offers.length < 3) this.offers.push(pool.splice(Math.floor(this.rng() * pool.length), 1)[0]);
    this.state = 'upgrade';
    this.placement = null;
    this.event('clear', {
      wave: this.wave
    });
  }
  selectPlant(type) {
    if (this.mode === 'zombie') return false;
    if (!this.running || !alive(this.player) || !Object.hasOwn(PLANTS, type) || !this.loadout.includes(type)) return false;
    this.placement = {
      type,
      ...this.previewPosition()
    };
    Object.assign(this.placement, this.placementStatus());
    return true;
  }
  selectShovel() {
    if (this.mode === 'zombie') return false;
    if (!this.running || !alive(this.player)) return false;
    if (this.placement?.type === 'shovel') {
      this.cancelPlant();
      return true;
    }
    this.placement = {
      type: 'shovel',
      ...this.previewPosition()
    };
    Object.assign(this.placement, this.placementStatus());
    return true;
  }
  plantAt(point) {
    return this.plants.find(plant => alive(plant) && Math.abs(plant.x - point.x) < .0001 && Math.abs(plant.z - point.z) < .0001);
  }
  canRemovePlant(point) {
    const plant = this.plantAt(point);
    return plant ? {
      valid: true,
      reason: `${PLANTS[plant.type].name} · 铲除不返还阳光`
    } : {
      valid: false,
      reason: '将预览对准要铲除的植物'
    };
  }
  placementStatus() {
    if (this.mode === 'zombie') return gravePlacementStatus(this, this.placement?.graveType, this.placement?.slotId);
    return this.placement.type === 'shovel' ? this.canRemovePlant(this.placement) : this.canPlant(this.placement.type, this.placement);
  }
  removePlant(point) {
    if (this.mode === 'zombie') return false;
    if (!this.running || !alive(this.player)) return false;
    const plant = this.plantAt(point);
    if (!plant) {
      this.notify('这里没有可铲除的植物');
      return false;
    }
    this.plants = this.plants.filter(p => p !== plant);
    this.event('plantRemoved', {
      x: plant.x,
      z: plant.z,
      plantType: plant.type
    });
    this.notify(`已铲除${PLANTS[plant.type].name}`);
    return true;
  }
  previewPosition() {
    return this.plantCell({
      x: this.player.x + Math.sin(this.player.yaw) * 3,
      z: this.player.z + Math.cos(this.player.yaw) * 3
    });
  }
  plantCell(point) {
    const firstRow = MAP.laneStart + MAP.grid / 2;
    return {
      x: MAP.lanes.reduce((nearest, x) => Math.abs(x - point.x) < Math.abs(nearest - point.x) ? x : nearest),
      z: firstRow + Math.round((point.z - firstRow) / MAP.grid) * MAP.grid
    };
  }
  canPlant(type, point) {
    if (!Object.hasOwn(PLANTS, type)) return {
      valid: false,
      reason: '请选择植物'
    };
    if (!this.loadout.includes(type)) return { valid: false, reason: '本关未携带这株植物' };
    if (!Number.isFinite(point.x) || !Number.isFinite(point.z) || Math.abs(point.x) > MAP.halfWidth - PLANTS[type].radius || Math.abs(point.z) > MAP.halfLength - PLANTS[type].radius) return {
      valid: false,
      reason: '这里超出庭院'
    };
    const cell = this.plantCell(point);
    if (Math.abs(point.x - cell.x) > .0001 || Math.abs(point.z - cell.z) > .0001 || point.z < MAP.laneStart + MAP.grid / 2 || point.z > MAP.laneEnd - MAP.grid / 2) return {
      valid: false,
      reason: '只能种在五列道路的格子里'
    };
    if (distance(point, this.base) < 4) return {
      valid: false,
      reason: '请留出核心通道'
    };
    if (this.plants.some(p => distance(p, point) < p.radius + PLANTS[type].radius + .2)) return {
      valid: false,
      reason: '这里已有植物'
    };
    if (this.enemies.some(e => distance(e, point) < e.radius + PLANTS[type].radius + .2)) return {
      valid: false,
      reason: '敌人占据了这里'
    };
    if (this.plants.length >= LIMITS.plants) return {
      valid: false,
      reason: '苗圃已满'
    };
    if (this.sun < this.cost(type)) return {
      valid: false,
      reason: '阳光不足'
    };
    return {
      valid: true,
      reason: '确认种植'
    };
  }
  plant(type, point) {
    if (this.mode === 'zombie') return false;
    if (!this.running || !alive(this.player)) return false;
    const status = this.canPlant(type, point);
    if (!status.valid) {
      this.notify(status.reason);
      return false;
    }
    this.sun -= this.cost(type);
    const spec = PLANTS[type];
    const hp = spec.hp * this.bonus.plantHP;
    const entity = {
      id: this.nextId++,
      type,
      lane: point.x,
      x: point.x,
      z: point.z,
      y: 0,
      yaw: 0,
      radius: spec.radius,
      hp,
      maxHP: hp,
      timer: spec.fuse ?? spec.armTime ?? spec.interval ?? 0,
      armed: false,
      burstLeft: 0,
      burstTimer: 0,
      hit: 0,
      fire: 0,
      born: this.time
    };
    this.plants.push(entity);
    this.stats.planted++;
    this.event('plant', {
      x: point.x,
      z: point.z,
      plantType: type
    });
    return entity;
  }
  confirmPlant() {
    if (this.mode === 'zombie') {
      if (!this.placement || this.placement.type !== 'grave') return false;
      const grave = this.buildGrave(this.placement.graveType, this.placement.slotId);
      if (grave) this.placement = null;
      return Boolean(grave);
    }
    if (!this.placement) return false;
    Object.assign(this.placement, this.previewPosition());
    const entity = this.placement.type === 'shovel' ? this.removePlant(this.placement) : this.plant(this.placement.type, this.placement);
    if (entity) this.placement = null;
    return Boolean(entity);
  }
  cancelPlant() {
    this.placement = null;
  }
  addSun(amount, point) {
    const value = Math.max(1, Math.round(amount * this.bonus.income));
    this.sun += value;
    this.event('sun', {
      amount: value,
      x: point.x,
      z: point.z
    });
  }
  updateSunlight(dt) {
    this.sunTimer -= dt;
    if (this.sunTimer <= 0) {
      this.sunTimer += SUNLIGHT.interval;
      if (this.sunDrops.length < LIMITS.sunDrops) this.sunDrops.push({
        x: MAP.lanes[Math.floor(this.rng() * MAP.lanes.length)],
        y: SUNLIGHT.height,
        z: clamp(this.player.z + 6 + this.rng() * 10, -16, 19),
        landed: 0
      });
    }
    this.sunDrops = this.sunDrops.filter(drop => {
      if (drop.y > SUNLIGHT.groundHeight) drop.y = Math.max(SUNLIGHT.groundHeight, drop.y - SUNLIGHT.fallSpeed * dt);
      else drop.landed += dt;
      if (drop.landed < SUNLIGHT.collectDelay) return true;
      this.addSun(SUNLIGHT.amount, drop);
      return false;
    });
  }
  damageEnemy(enemy, amount, source = 'player', impulse) {
    if (!alive(enemy)) return;
    const dealt = Math.min(enemy.hp, amount);
    enemy.hp -= amount;
    enemy.hit = .16;
    this.stats[source === 'plant' ? 'plantDamage' : 'playerDamage'] += dealt;
    if (impulse) {
      enemy.vx += impulse.x;
      enemy.vz += impulse.z;
      enemy.vy = Math.max(enemy.vy, impulse.y || 0);
      enemy.stun = Math.max(enemy.stun, impulse.stun || .2);
    }
    this.event('hit', {
      x: enemy.x,
      y: enemy.y + 1.1,
      z: enemy.z,
      source
    });
    if (enemy.hp <= 0) {
      this.stats.kills++;
      this.event('death', {
        x: enemy.x,
        y: enemy.y,
        z: enemy.z,
        yaw: enemy.yaw,
        enemyType: enemy.type
      });
    }
  }
  damageTarget(target, amount) {
    if (this.mode === 'zombie') {
      if (target === this.base) return;
      if (target !== this.player && this.plants.includes(target)) return damageRaidPlant(this, target, amount, 'ally');
      return damageRaidActor(this, target, amount);
    }
    if (!alive(target) || target === this.player && target.invulnerable > 0) return;
    target.hp = Math.max(0, target.hp - amount);
    target.hit = .22;
    if (target === this.player) {
      target.invulnerable = .45;
      this.event('hurt');
      if (!alive(target)) {
        target.deadTime = PLAYER.respawnTime;
        this.placement = null;
        this.event('playerDeath');
      }
    } else if (target === this.base) this.event('baseHit', {
      x: target.x,
      z: target.z
    });else {
      this.event('hit', { x: target.x, y: (target.y || 0) + 1, z: target.z, source: 'enemy' });
      if (!alive(target)) this.event('plantDeath', {
        x: target.x,
        z: target.z
      });
    }
  }
  meleeAttack(heavy = false) {
    if (this.mode === 'zombie') return zombieClaw(this, heavy);
    const p = this.player,
      key = heavy ? 'heavy' : 'melee';
    if (!this.running || !alive(p) || this.placement || p[key] > 0) return false;
    p[key] = heavy ? PLAYER.heavyCooldown : PLAYER.meleeCooldown;
    p.attackPose = heavy ? .55 : .3;
    p.attackKind = key;
    const radius = heavy ? PLAYER.heavyRange : PLAYER.meleeRange;
    const damage = (heavy ? PLAYER.heavyDamage : PLAYER.meleeDamage) * this.bonus.damage * this.bonus.melee;
    for (const enemy of this.enemies) {
      const delta = direction(enemy.x - p.x, enemy.z - p.z);
      if (distance(p, enemy) <= radius + enemy.radius && delta.x * Math.sin(p.yaw) + delta.z * Math.cos(p.yaw) >= .35) {
        const impulse = (heavy ? 11 : 6) * this.bonus.knockback;
        this.damageEnemy(enemy, damage, 'player', {
          x: delta.x * impulse,
          z: delta.z * impulse,
          y: heavy ? 6 : .8,
          stun: heavy ? .75 : .3
        });
      }
    }
    this.event(key, {
      x: p.x,
      z: p.z,
      yaw: p.yaw
    });
    return true;
  }
  dash(move) {
    if (this.mode === 'zombie') return zombieCharge(this, move);
    const p = this.player;
    if (!this.running || !alive(p) || p.dash > 0) return false;
    p.dash = PLAYER.dashCooldown;
    p.dashLeft = PLAYER.dashTime;
    p.invulnerable = Math.max(p.invulnerable, PLAYER.dashTime);
    p.dashDirection = Math.hypot(move?.x || 0, move?.z || 0) > .01 ? direction(move.x, move.z) : {
      x: Math.sin(p.yaw),
      z: Math.cos(p.yaw)
    };
    this.event('dash', {
      x: p.x,
      z: p.z
    });
    return true;
  }
  spawnProjectile(position, aim, damage, range, source, lane = null, effect = {}) {
    if (this.projectiles.length >= LIMITS.projectiles) return false;
    const norm = Math.hypot(aim.x, aim.y || 0, aim.z) || 1;
    const shot = this.projectilePool.pop() || {};
    Object.assign(shot, {
      id: this.nextId++,
      ...position,
      dx: aim.x / norm,
      dy: (aim.y || 0) / norm,
      dz: aim.z / norm,
      damage,
      range,
      source,
      lane,
      slowFactor: effect.slowFactor || 1,
      slowDuration: effect.slowDuration || 0,
      attackRegionId: effect.attackRegionId || null,
      speed: effect.speed || PLAYER.bulletSpeed,
      weaponId: effect.weaponId || null,
      ballistic: Boolean(effect.ballistic),
      gravity: effect.ballistic ? effect.gravity || 18 : 0,
      vx: effect.ballistic ? aim.x : 0,
      vy: effect.ballistic ? aim.y || 0 : 0,
      vz: effect.ballistic ? aim.z : 0,
      blastRadius: effect.blastRadius || 0,
      isButter: Boolean(effect.isButter),
      stunDuration: effect.stunDuration || 0
    });
    this.projectiles.push(shot);
    return true;
  }
  ballisticTarget(origin, aim, range) {
    const supplied = aim.target;
    let target;
    if (supplied && ['x', 'y', 'z'].every(key => Number.isFinite(supplied[key]))) target = { ...supplied };
    else {
      const horizontal = Math.hypot(aim.x, aim.z);
      const directionX = horizontal > 1e-6 ? aim.x / horizontal : Math.sin(this.player.yaw);
      const directionZ = horizontal > 1e-6 ? aim.z / horizontal : Math.cos(this.player.yaw);
      const groundDistance = aim.y < -1e-6 ? origin.y * horizontal / -aim.y : range;
      const reach = clamp(groundDistance, .5, range);
      target = { x: origin.x + directionX * reach, y: 0, z: origin.z + directionZ * reach };
    }
    target.x = clamp(target.x, -MAP.halfWidth, MAP.halfWidth);
    target.z = clamp(target.z, -MAP.halfLength, MAP.halfLength);
    target.y = Math.max(0, target.y);
    const horizontal = Math.hypot(target.x - origin.x, target.z - origin.z);
    if (horizontal > range) {
      target.x = origin.x + (target.x - origin.x) * range / horizontal;
      target.z = origin.z + (target.z - origin.z) * range / horizontal;
      // A target beyond the weapon's reach becomes a ground landing point.
      target.y = 0;
    }
    return target;
  }
  firePlayer(aim, assisted = false) {
    if (this.mode === 'zombie') return zombieClaw(this);
    const p = this.player;
    if (!alive(p) || p.fire > 0 || this.placement) return false;
    let vector = {
      ...aim
    };
    // The view publishes the barrel tip each frame; the eye-relative fallback keeps
    // headless engine callers working.
    const origin = this.muzzlePoint || muzzleFor(p);
    const weapon = this.weapon;
    if (assisted) {
      let best,
        bestAngle = .21;
      const norm = Math.hypot(vector.x, vector.y || 0, vector.z) || 1;
      for (const enemy of this.enemies) {
        if (!alive(enemy) || distance(p, enemy) > weapon.range) continue;
        const x = enemy.x - origin.x,
          y = enemy.y + (enemy.hitHeight || 1.05) - origin.y,
          z = enemy.z - origin.z,
          len = Math.hypot(x, y, z);
        const angle = Math.acos(clamp((x * vector.x + y * (vector.y || 0) + z * vector.z) / (len * norm), -1, 1));
        if (angle < bestAngle) {
          bestAngle = angle;
          best = {
            x: x / len,
            y: y / len,
            z: z / len,
            target: { x: enemy.x, y: enemy.y + (enemy.hitHeight || 1.05), z: enemy.z }
          };
        }
      }
      if (best) {
        const mix = Math.min(1, .07 / Math.max(bestAngle, .0001));
        vector = {
          x: vector.x / norm * (1 - mix) + best.x * mix,
          y: (vector.y || 0) / norm * (1 - mix) + best.y * mix,
          z: vector.z / norm * (1 - mix) + best.z * mix
        };
        if (weapon.ballistic) vector.target = best.target;
      }
    }
    // Do not consume a butter roll when the projectile cap rejects a shot.
    if (this.projectiles.length >= LIMITS.projectiles) return false;
    const isButter = weapon.butterChance > 0 && this.weaponRng() < weapon.butterChance;
    if (weapon.ballistic) {
      const target = this.ballisticTarget(origin, vector, weapon.range);
      const flightTime = Math.max(.08, Math.hypot(target.x - origin.x, target.z - origin.z) / weapon.speed);
      vector = {
        x: (target.x - origin.x) / flightTime,
        y: (target.y - origin.y) / flightTime + weapon.gravity * flightTime / 2,
        z: (target.z - origin.z) / flightTime
      };
    }
    if (!this.spawnProjectile(origin, vector, weapon.damage * this.bonus.damage, weapon.range, 'player', null, {
      ...weapon, weaponId: this.weaponId, isButter, stunDuration: isButter ? weapon.stunDuration : 0
    })) return false;
    p.fire = 1 / (weapon.fireRate * this.bonus.fireRate);
    this.event('shot', {
      ...origin,
      yaw: p.yaw,
      source: 'player',
      weaponId: this.weaponId,
      isButter
    });
    return true;
  }
  constrain(entity) {
    entity.x = clamp(entity.x, -MAP.halfWidth + entity.radius, MAP.halfWidth - entity.radius);
    entity.z = clamp(entity.z, -MAP.halfLength + entity.radius, MAP.halfLength - entity.radius);
  }
  separate(entity, obstacles) {
    for (const obstacle of obstacles) {
      if (!alive(obstacle) || obstacle === entity || PLANTS[obstacle.type]?.blocking === false || obstacle.type === 'mine' && obstacle.armed) continue;
      const dx = entity.x - obstacle.x,
        dz = entity.z - obstacle.z,
        len = Math.hypot(dx, dz),
        min = entity.radius + obstacle.radius;
      if (len < min) {
        const n = len > 1e-5 ? {
          x: dx / len,
          z: dz / len
        } : {
          x: entity.id % 2 ? 1 : -1,
          z: 0
        };
        entity.x = obstacle.x + n.x * min;
        entity.z = obstacle.z + n.z * min;
      }
    }
  }
  updatePlayer(dt, input) {
    if (this.mode === 'zombie') return updateZombiePlayer(this, dt, input);
    const p = this.player;
    for (const key of ['fire', 'melee', 'heavy', 'dash', 'invulnerable', 'hit', 'attackPose']) p[key] = Math.max(0, p[key] - dt);
    if (!alive(p)) {
      p.moving = 0;
      p.deadTime -= dt;
      if (p.deadTime <= 0) {
        p.hp = p.maxHP;
        p.x = 0;
        p.z = -17;
        p.invulnerable = 1.5;
        p.dashLeft = 0;
        this.separate(p, this.plants);
        this.event('respawn');
      }
      return;
    }
    const aim = input.aim || p.aim;
    p.aim = aim;
    if (Number.isFinite(input.yaw)) p.yaw = input.yaw;
    else if (Math.hypot(aim.x, aim.z) > .01) p.yaw = Math.atan2(aim.x, aim.z);
    const move = input.move || {
      x: 0,
      z: 0
    };
    const length = Math.hypot(move.x, move.z);
    const scale = length > 1 ? 1 / length : 1;
    if (input.dash) this.dash(move);
    if (input.heavy) this.meleeAttack(true);else if (input.melee) this.meleeAttack(false);
    const prevX = p.x,
      prevY = p.y || 0,
      prevZ = p.z;
    if (p.dashLeft > 0) {
      const elapsed = Math.min(dt, p.dashLeft);
      const speed = PLAYER.dashDistance / PLAYER.dashTime;
      p.x += p.dashDirection.x * elapsed * speed;
      p.z += p.dashDirection.z * elapsed * speed;
      p.dashLeft = Math.max(0, p.dashLeft - dt);
      p.moving = 2;
    } else {
      p.x += move.x * scale * PLAYER.speed * this.bonus.speed * dt;
      p.z += move.z * scale * PLAYER.speed * this.bonus.speed * dt;
      p.moving = Math.min(1, length);
    }
    this.separate(p, this.plants);
    this.separate(p, [this.base]);
    this.constrain(p);
    if (this.muzzlePoint) {
      this.muzzlePoint = {
        x: this.muzzlePoint.x + (p.x - prevX),
        y: this.muzzlePoint.y + ((p.y || 0) - prevY),
        z: this.muzzlePoint.z + (p.z - prevZ)
      };
    }
    if (input.fire) this.firePlayer(aim, input.assisted);
    if (this.placement) {
      Object.assign(this.placement, this.previewPosition());
      Object.assign(this.placement, this.placementStatus());
    }
  }
  updatePlants(dt) {
    if (this.mode === 'zombie') return updateRaidPlants(this, dt);
    for (const plant of this.plants) {
      if (!alive(plant)) continue;
      plant.hit = Math.max(0, plant.hit - dt);
      plant.fire = Math.max(0, plant.fire - dt);
      if (plant.type === 'wall') continue;
      const spec = PLANTS[plant.type];
      plant.timer -= dt;
      if (plant.type === 'sun') {
        if (plant.timer <= 0) {
          plant.timer += spec.interval;
          this.addSun(spec.income, plant);
          plant.fire = .5;
        }
      } else if (plant.type === 'cherry') {
        if (plant.timer <= 0) this.explodePlant(plant);
      } else if (plant.type === 'mine') {
        if (!plant.armed && plant.timer <= 0) {
          plant.armed = true;
          this.event('armed', { x: plant.x, z: plant.z });
        }
        if (plant.armed && this.enemies.some(e => alive(e) && e.y <= .1 && distance(plant, e) <= spec.triggerRadius)) this.explodePlant(plant);
      } else if (plant.type === 'spikes') {
        if (plant.timer <= 0) {
          for (const enemy of this.enemies) if (alive(enemy) && enemy.y <= .1 && enemy.lane === plant.lane && distance(plant, enemy) <= spec.range) this.damageEnemy(enemy, spec.damage * this.bonus.plantDamage, 'plant');
          plant.timer += spec.interval / this.bonus.plantRate;
        }
      } else {
        plant.burstTimer -= dt;
        let target = null,
          closest = Infinity;
        for (const enemy of this.enemies) {
          const d = distance(plant, enemy);
          if (alive(enemy) && enemy.lane === plant.lane && d < closest) {
            closest = d;
            target = enemy;
          }
        }
        if (target) {
          plant.yaw += angleDelta(Math.atan2(target.x - plant.x, target.z - plant.z), plant.yaw) * Math.min(1, dt * 12);
          if (plant.timer <= 0 || plant.burstLeft > 0 && plant.burstTimer <= 0) {
            const origin = {
              x: plant.x + Math.sin(plant.yaw) * .5,
              y: 1.1,
              z: plant.z + Math.cos(plant.yaw) * .5
            };
            const lead = closest / PLAYER.bulletSpeed;
            const to = {
              x: target.x + Math.sin(target.yaw) * target.speed * target.slowFactor * lead - origin.x,
              y: target.y + (target.hitHeight || 1.05) - origin.y,
              z: target.z + Math.cos(target.yaw) * target.speed * target.slowFactor * lead - origin.z
            };
            if (!this.spawnProjectile(origin, to, spec.damage * this.bonus.plantDamage, spec.range, 'plant', plant.lane, spec)) continue;
            if (plant.burstLeft > 0) plant.burstLeft = 0;
            else {
              plant.timer = spec.interval / this.bonus.plantRate;
              if (spec.burstDelay) { plant.burstLeft = 1; plant.burstTimer = spec.burstDelay; }
            }
            plant.fire = .15;
            this.event('shot', {
              ...origin,
              yaw: plant.yaw,
              source: 'plant',
              plantType: plant.type
            });
          }
        } else { plant.timer = Math.max(0, plant.timer); plant.burstLeft = 0; }
      }
    }
  }
  explodePlant(plant) {
    if (this.mode === 'zombie') return explodeRaidPlant(this, plant);
    if (!alive(plant)) return;
    const spec = PLANTS[plant.type];
    plant.hp = 0;
    for (const enemy of this.enemies) if (alive(enemy) && distance(plant, enemy) <= spec.blastRadius) this.damageEnemy(enemy, spec.damage * this.bonus.plantDamage, 'plant');
    this.event('explosion', { x: plant.x, z: plant.z, radius: spec.blastRadius, plantType: plant.type });
  }
  targetFor(enemy) {
    if (this.mode === 'zombie') return raidAllyTarget(this, enemy);
    if (alive(this.player) && distance(enemy, this.player) < 4) return this.player;
    let blocking = null,
      closest = 2;
    const toward = direction(this.base.x - enemy.x, this.base.z - enemy.z);
    for (const plant of this.plants) {
      const d = distance(enemy, plant);
      const front = direction(plant.x - enemy.x, plant.z - enemy.z);
      if (alive(plant) && PLANTS[plant.type].blocking !== false && !(plant.type === 'mine' && plant.armed) && d < closest && (d < enemy.radius + plant.radius + .4 || front.x * toward.x + front.z * toward.z > .25)) {
        closest = d;
        blocking = plant;
      }
    }
    return blocking || this.base;
  }
  updateEnemies(dt) {
    if (this.mode === 'zombie') return updateRaidAllies(this, dt);
    for (const enemy of this.enemies) {
      if (!alive(enemy)) continue;
      enemy.hit = Math.max(0, enemy.hit - dt);
      enemy.attack = Math.max(0, enemy.attack - dt);
      enemy.attackPose = Math.max(0, enemy.attackPose - dt);
      enemy.stun = Math.max(0, enemy.stun - dt);
      enemy.butterTime = Math.max(0, (enemy.butterTime || 0) - dt);
      enemy.slowTime = Math.max(0, enemy.slowTime - dt);
      if (enemy.slowTime === 0) enemy.slowFactor = 1;
      if (enemy.y > 0 || enemy.vy > 0) {
        enemy.vy -= 18 * dt;
        enemy.y = Math.max(0, enemy.y + enemy.vy * dt);
        if (enemy.y <= 0) {
          enemy.vy = 0;
          enemy.stun = Math.max(enemy.stun, .25);
        }
      }
      enemy.x += enemy.vx * dt;
      enemy.z += enemy.vz * dt;
      enemy.vx *= Math.exp(-6 * dt);
      enemy.vz *= Math.exp(-6 * dt);
      enemy.moving = 0;
      if (enemy.y <= .01 && enemy.stun <= 0) {
        if (enemy.type === 'giant') for (const plant of this.plants) if (plant.type === 'spikes' && alive(plant) && distance(enemy, plant) <= enemy.radius + plant.radius) this.damageTarget(plant, plant.hp);
        const target = this.targetFor(enemy);
        enemy.target = target === this.player ? 'player' : target === this.base ? 'base' : target.id;
        const followingLane = target === this.base && enemy.z > MAP.laneStart + 1;
        const delta = followingLane ? direction((enemy.lane - enemy.x) * 2, -1) : direction(target.x - enemy.x, target.z - enemy.z);
        enemy.yaw = Math.atan2(delta.x, delta.z);
        const contact = enemy.radius + target.radius + .18;
        if (distance(enemy, target) <= contact) {
          if (enemy.attack <= 0) {
            const hp = target.hp;
            this.damageTarget(target, enemy.damage);
            if (target.hp < hp) this.event(enemy.type === 'giant' ? 'giantSmash' : 'bite', {
              x: target.x, y: target.y || 0, z: target.z, source: 'enemy', sourceId: enemy.id
            });
            enemy.attack = enemy.interval;
            enemy.attackPose = .35;
          }
        } else {
          let sx = 0,
            sz = 0;
          for (const other of this.enemies) {
            if (other === enemy || !alive(other)) continue;
            const dx = enemy.x - other.x,
              dz = enemy.z - other.z,
              len = Math.hypot(dx, dz);
            if (len > .001 && len < enemy.radius + other.radius + .35) {
              const pressure = (enemy.radius + other.radius + .35 - len) * .55;
              sx += dx / len * pressure;
              sz += dz / len * pressure;
            }
          }
          const motion = direction(delta.x + sx, delta.z + sz);
          enemy.x += motion.x * enemy.speed * enemy.slowFactor * dt;
          enemy.z += motion.z * enemy.speed * enemy.slowFactor * dt;
          enemy.moving = 1;
        }
      }
      this.separate(enemy, this.plants);
      this.constrain(enemy);
    }
  }
  impactProjectile(shot, target, point) {
    if (shot.blastRadius > 0) {
      for (const enemy of this.enemies) if (alive(enemy) && distance(point, enemy) <= shot.blastRadius) this.damageEnemy(enemy, shot.damage, shot.source);
      this.event('explosion', { ...point, radius: shot.blastRadius, source: shot.source, weaponId: shot.weaponId });
      return;
    }
    if (!target) return;
    this.damageEnemy(target, shot.damage, shot.source);
    if (!alive(target)) return;
    if (shot.slowDuration > 0) {
      target.slowFactor = Math.min(target.slowFactor, shot.slowFactor);
      target.slowTime = Math.max(target.slowTime, shot.slowDuration);
    }
    if (shot.isButter && shot.stunDuration > 0) {
      target.stun = Math.max(target.stun, shot.stunDuration);
      target.butterTime = Math.max(target.butterTime || 0, shot.stunDuration);
      this.event('butterHit', { x: target.x, y: target.y + (target.hitHeight || 1), z: target.z, source: shot.source, weaponId: shot.weaponId });
    }
  }
  updateBallisticProjectile(shot, dt) {
    // Bound the sweep's chord error even when a direct engine caller uses a long dt.
    let remaining = dt;
    while (remaining > 1e-8) {
      const horizontalSpeed = Math.hypot(shot.vx, shot.vz);
      const step = Math.min(remaining, .05, horizontalSpeed > 1e-6 ? shot.range / horizontalSpeed : remaining);
      if (step <= 1e-8) return false;
      const end = {
        x: shot.x + shot.vx * step,
        y: shot.y + shot.vy * step - shot.gravity * step * step / 2,
        z: shot.z + shot.vz * step
      };
      let earliest = Infinity, target = null;
      if (end.y <= 1e-8) {
        const groundTime = (shot.vy + Math.sqrt(shot.vy * shot.vy + 2 * shot.gravity * Math.max(0, shot.y))) / shot.gravity;
        earliest = clamp(groundTime / step, 0, 1);
      }
      for (const enemy of this.enemies) {
        if (!alive(enemy) || shot.source === 'plant' && enemy.lane !== shot.lane) continue;
        const hit = segmentSphere(shot, end, { x: enemy.x, y: enemy.y + (enemy.hitHeight || 1), z: enemy.z }, enemy.radius + .23);
        if (hit !== null && hit < earliest) { earliest = hit; target = enemy; }
      }
      if (earliest < Infinity) {
        const elapsed = step * earliest;
        this.impactProjectile(shot, target, {
          x: shot.x + shot.vx * elapsed,
          y: target ? Math.max(0, shot.y + shot.vy * elapsed - shot.gravity * elapsed * elapsed / 2) : 0,
          z: shot.z + shot.vz * elapsed
        });
        return false;
      }
      Object.assign(shot, end);
      shot.vy -= shot.gravity * step;
      shot.range = Math.max(0, shot.range - horizontalSpeed * step);
      const outside = Math.abs(end.x) > MAP.halfWidth + 2 || Math.abs(end.z) > MAP.halfLength + 2;
      if (shot.range <= 1e-8 || outside) return false;
      remaining -= step;
    }
    return true;
  }
  updateProjectiles(dt) {
    if (this.mode === 'zombie') return updateRaidProjectiles(this, dt);
    const retained = [];
    for (const shot of this.projectiles) {
      if (shot.ballistic) {
        if (this.updateBallisticProjectile(shot, dt)) retained.push(shot);
        else this.projectilePool.push(shot);
        continue;
      }
      const travel = Math.min(shot.range, shot.speed * dt);
      const end = {
        x: shot.x + shot.dx * travel,
        y: shot.y + shot.dy * travel,
        z: shot.z + shot.dz * travel
      };
      let target = null,
        earliest = Infinity;
      for (const enemy of this.enemies) {
        if (!alive(enemy) || shot.source === 'plant' && enemy.lane !== shot.lane) continue;
        const hit = segmentSphere(shot, end, {
          x: enemy.x,
          y: enemy.y + (enemy.hitHeight || 1),
          z: enemy.z
        }, enemy.radius + .23);
        if (hit !== null && hit < earliest) {
          target = enemy;
          earliest = hit;
        }
      }
      shot.range -= travel;
      if (target) {
        this.impactProjectile(shot, target, { x: shot.x + (end.x - shot.x) * earliest, y: shot.y + (end.y - shot.y) * earliest, z: shot.z + (end.z - shot.z) * earliest });
      }
      const outside = Math.abs(end.x) > MAP.halfWidth + 2 || Math.abs(end.z) > MAP.halfLength + 2;
      if (target || shot.range <= 0 || end.y < 0 || outside) this.projectilePool.push(shot);else {
        Object.assign(shot, end);
        retained.push(shot);
      }
    }
    this.projectiles = retained;
  }
  step(dt = 1 / 60, input = {}) {
    if (!this.running || !Number.isFinite(dt) || dt <= 0) return;
    dt = Math.min(dt, .05);
    if (this.mode === 'zombie') return stepRaid(this, dt, input);
    this.time += dt;
    this.messageTime = Math.max(0, this.messageTime - dt);
    this.base.hit = Math.max(0, (this.base.hit || 0) - dt);
    this.updatePlayer(dt, input);
    this.updatePlants(dt);
    this.updateSunlight(dt);
    if (this.state === 'prepare') {
      this.preparation -= dt;
      if (this.preparation <= 0) this.beginWave();
    }
    if (this.state === 'combat') {
      this.spawnTimer -= dt;
      if (this.queue.length && this.spawnTimer <= 0 && this.enemies.length < LIMITS.enemies) {
        this.spawnEnemy(this.queue.shift());
        this.spawnTimer += this.level.waves[this.wave - 1].interval;
      }
    }
    this.updateEnemies(dt);
    this.updateProjectiles(dt);
    this.enemies = this.enemies.filter(alive);
    this.plants = this.plants.filter(alive);
    if (this.base.hp <= 0) {
      this.state = 'lost';
      this.placement = null;
      this.event('lost');
    } else if (this.state === 'combat' && this.remaining === 0) {
      if (!this.clearedWaves.has(this.wave)) {
        this.clearedWaves.add(this.wave);
        this.event('waveCleared', { runId: this.runId, levelId: this.level.id, wave: this.wave, mode: 'defense' });
      }
      if (this.wave === this.level.waves.length) {
        this.state = 'won';
        this.placement = null;
        this.event('won', { runId: this.runId, levelId: this.level.id, wave: this.wave, mode: 'defense' });
      } else this.offerUpgrades();
    }
    if (this.events.length > 1024) this.events.splice(0, this.events.length - 1024);
  }
}
