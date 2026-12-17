export const QUALITY_KEY = 'sprout_strike_quality_v1';
const PRESETS = {
  low: { pixelRatioCap: 1, shadows: false, anisotropy: 2 },
  medium: { pixelRatioCap: 2, shadows: false, anisotropy: 4 },
  high: { pixelRatioCap: 3, shadows: true, anisotropy: 8 }
};
const LEVELS = Object.keys(PRESETS);
const validSelection = value => value === 'auto' || Object.hasOwn(PRESETS, value);

export class GraphicsQuality {
  constructor(storage, touch = false) {
    this.storage = storage;
    this.defaultLevel = touch ? 'medium' : 'high';
    this.selection = 'auto';
    try {
      const saved = storage?.getItem(QUALITY_KEY);
      if (validSelection(saved)) this.selection = saved;
    } catch { /* Graphics settings still work when storage is restricted. */ }
    this.level = this.selection === 'auto' ? this.defaultLevel : this.selection;
    this.resetSamples();
    this.cooldown = 0;
  }
  get settings() {
    return PRESETS[this.level];
  }
  resetSamples() {
    this.lowTime = 0;
    this.highTime = 0;
  }
  set(value) {
    if (!validSelection(value)) return false;
    this.selection = value;
    this.level = value === 'auto' ? this.defaultLevel : value;
    this.resetSamples();
    this.cooldown = 0;
    try { this.storage?.setItem(QUALITY_KEY, value); } catch { /* Keep the session preference. */ }
    return true;
  }
  update(fps, dt, running = true) {
    if (!running || this.selection !== 'auto' || !Number.isFinite(fps) || !Number.isFinite(dt) || dt <= 0) {
      this.resetSamples();
      return false;
    }
    if (this.cooldown > 0) {
      this.cooldown = Math.max(0, this.cooldown - dt);
      this.resetSamples();
      return false;
    }
    this.lowTime = fps < 32 ? this.lowTime + dt : 0;
    this.highTime = fps > 55 ? this.highTime + dt : 0;
    const current = LEVELS.indexOf(this.level), ceiling = LEVELS.indexOf(this.defaultLevel);
    const next = this.lowTime >= 4 - 1e-9 && current > 0 ? current - 1
      : this.highTime >= 12 - 1e-9 && current < ceiling ? current + 1 : current;
    if (next === current) return false;
    this.level = LEVELS[next];
    this.resetSamples();
    this.cooldown = 10;
    return true;
  }
}
