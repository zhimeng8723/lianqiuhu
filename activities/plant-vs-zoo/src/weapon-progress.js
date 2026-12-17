import { WEAPONS, WEAPON_ECONOMY } from './config.js';

export const WEAPON_PROGRESS_KEY = 'sprout_strike_weapons_v1';

const isWeapon = id => typeof id === 'string' && Object.hasOwn(WEAPONS, id);
const defaults = () => Object.fromEntries(Object.entries(WEAPONS).map(([id, weapon]) => [
  id, Object.fromEntries(weapon.tracks.map(track => [track, 1]))
]));
const level = value => Number.isInteger(value) ? Math.min(WEAPON_ECONOMY.maxLevel, Math.max(1, value)) : 1;

export class WeaponProgress {
  constructor(storage) {
    this.storage = storage;
    this.coins = WEAPON_ECONOMY.initialCoins;
    this.owned = ['pea'];
    this.equipped = 'pea';
    this.upgrades = defaults();
    this.runId = null;
    this.runMode = null;
    this.runCoins = 0;
    this.rewardedWaves = new Set();
    this.rewardedWin = false;
    try {
      const saved = JSON.parse(storage?.getItem(WEAPON_PROGRESS_KEY) || 'null');
      if (saved?.version !== 1) return;
      if (Number.isSafeInteger(saved.coins) && saved.coins >= 0) this.coins = saved.coins;
      if (Array.isArray(saved.owned)) this.owned = [...new Set(['pea', ...saved.owned.filter(isWeapon)])];
      if (this.owned.includes(saved.equipped)) this.equipped = saved.equipped;
      for (const [id, weapon] of Object.entries(WEAPONS)) {
        for (const track of weapon.tracks) this.upgrades[id][track] = level(saved.upgrades?.[id]?.[track]);
      }
    } catch { /* Restricted or corrupt storage falls back to playable in-memory progress. */ }
  }

  purchase(id) {
    if (!isWeapon(id) || this.owned.includes(id) || this.coins < WEAPONS[id].cost) return false;
    this.coins -= WEAPONS[id].cost;
    this.owned.push(id);
    this.save();
    return true;
  }

  equip(id) {
    if (!isWeapon(id) || !this.owned.includes(id)) return false;
    this.equipped = id;
    this.save();
    return true;
  }

  upgradeCost(id, track) {
    if (!isWeapon(id) || !WEAPONS[id].tracks.includes(track)) return null;
    const current = this.upgrades[id][track];
    return current < WEAPON_ECONOMY.maxLevel ? WEAPON_ECONOMY.upgradeCosts[current - 1] : null;
  }

  upgrade(id, track) {
    if (!isWeapon(id) || !this.owned.includes(id)) return false;
    const cost = this.upgradeCost(id, track);
    if (cost === null || this.coins < cost) return false;
    this.coins -= cost;
    this.upgrades[id][track]++;
    this.save();
    return true;
  }

  selection() {
    return { weaponId: this.equipped, weaponUpgrades: { ...this.upgrades[this.equipped] } };
  }

  beginRun(runId, mode = 'defense') {
    // Repeated initialization of the same run must not make its rewards available again.
    if (this.runId === runId && this.runMode === mode) return false;
    this.runId = typeof runId === 'string' || Number.isSafeInteger(runId) ? runId : null;
    this.runMode = mode;
    this.runCoins = 0;
    this.rewardedWaves = new Set();
    this.rewardedWin = false;
    return this.runId !== null;
  }

  consume(events) {
    if (this.runId === null || this.runMode !== 'defense' || !Array.isArray(events)) return 0;
    let income = 0;
    for (const event of events) {
      if (!event || event.runId !== this.runId || event.mode !== 'defense') continue;
      if (event.type === 'waveCleared' && Number.isInteger(event.wave) && event.wave >= 1 && event.wave <= 5 && !this.rewardedWaves.has(event.wave)) {
        this.rewardedWaves.add(event.wave);
        income += WEAPON_ECONOMY.waveReward;
      } else if (event.type === 'won' && !this.rewardedWin) {
        this.rewardedWin = true;
        income += WEAPON_ECONOMY.winReward;
      }
    }
    income = Math.min(income, Number.MAX_SAFE_INTEGER - this.coins);
    if (income) {
      this.coins += income;
      this.runCoins += income;
      this.save();
    }
    return income;
  }

  save() {
    try {
      this.storage?.setItem(WEAPON_PROGRESS_KEY, JSON.stringify({
        version: 1, coins: this.coins, owned: this.owned, equipped: this.equipped, upgrades: this.upgrades
      }));
    } catch { /* Purchases and rewards remain available when browser storage is blocked. */ }
  }
}
