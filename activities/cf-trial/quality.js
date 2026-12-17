// Gameplay effects follow the active campus quality level.
const effects = {
  low: {
    antialias: false,
    anisotropy: 1,
    maxTracers: 18,
    maxSparks: 40,
    maxPuffs: 18,
    maxDecals: 16,
    maxShells: 8,
    dynamicMuzzleLight: false,
  },
  balanced: {
    antialias: false,
    anisotropy: 4,
    maxTracers: 28,
    maxSparks: 72,
    maxPuffs: 32,
    maxDecals: 32,
    maxShells: 14,
    dynamicMuzzleLight: true,
  },
  high: {
    antialias: true,
    anisotropy: 8,
    maxTracers: 36,
    maxSparks: 108,
    maxPuffs: 44,
    maxDecals: 48,
    maxShells: 20,
    dynamicMuzzleLight: true,
  },
};

export function effectsForQuality(level) {
  return effects[level === "ray" ? "high" : level];
}
