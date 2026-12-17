import { LEVELS, PLANTS, STARTER_PLANTS } from './config.js';

export const PROGRESS_KEY = 'sprout_strike_campaign_v1';
export class CampaignProgress {
  constructor(storage) {
    this.storage = storage;
    this.cleared = [];
    this.loadout = [...STARTER_PLANTS];
    try {
      const saved = JSON.parse(storage?.getItem(PROGRESS_KEY) || 'null');
      if (saved?.version === 1 && Array.isArray(saved.cleared) && Array.isArray(saved.loadout)) {
        // Only a contiguous sequence can unlock the next chapter.
        for (const level of LEVELS) {
          if (!saved.cleared.includes(level.id)) break;
          this.cleared.push(level.id);
        }
        this.loadout = this.normalizeLoadout(saved.loadout);
      }
    } catch { /* Restricted or corrupt storage falls back to a playable fresh campaign. */ }
  }
  get unlockedPlants() {
    return [...STARTER_PLANTS, ...LEVELS.filter(l => this.cleared.includes(l.id) && l.rewardPlant).map(l => l.rewardPlant)];
  }
  isLevelUnlocked(id) {
    const index = LEVELS.findIndex(l => l.id === id);
    return index >= 0 && (index === 0 || this.cleared.includes(LEVELS[index - 1].id));
  }
  normalizeLoadout(types) {
    const available = this.unlockedPlants;
    const selected = [...new Set(types)].filter(type => PLANTS[type] && available.includes(type)).slice(0, 5);
    for (const type of available) if (selected.length < Math.min(5, available.length) && !selected.includes(type)) selected.push(type);
    return selected;
  }
  setLoadout(types) {
    const count = Math.min(5, this.unlockedPlants.length);
    if (!Array.isArray(types) || types.length !== count || new Set(types).size !== count || types.some(t => !this.unlockedPlants.includes(t))) return false;
    this.loadout = [...types];
    this.save();
    return true;
  }
  complete(id) {
    if (!this.isLevelUnlocked(id) || this.cleared.includes(id)) return null;
    this.cleared.push(id);
    this.loadout = this.normalizeLoadout(this.loadout);
    this.save();
    return LEVELS.find(l => l.id === id).rewardPlant;
  }
  save() {
    try {
      this.storage?.setItem(PROGRESS_KEY, JSON.stringify({ version: 1, cleared: this.cleared, loadout: this.loadout }));
    } catch { /* In-memory progress remains usable even if browser storage is unavailable. */ }
  }
}
