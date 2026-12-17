import * as T from '../../monster-rise/assets/three.module.js';

// One matte engraving texture is shared by every gun. Damage updates its pixels;
// weapon selection and animation only move the existing model and surface.
export class WeaponHealthDisplay {
  constructor(models, canvas = document.createElement('canvas')) {
    this.canvas = canvas;
    canvas.width = 512;
    canvas.height = 256;
    this.context = canvas.getContext('2d');
    this.texture = new T.CanvasTexture(canvas);
    this.texture.encoding = T.sRGBEncoding;
    this.texture.minFilter = T.LinearFilter;
    this.texture.generateMipmaps = false;
    this.material = new T.MeshLambertMaterial({ map: this.texture });
    this.surfaces = Object.values(models).map(model => model.userData.healthSurface).filter(Boolean);
    for (const surface of this.surfaces) surface.material = this.material;
    this.currentHp = this.maxHp = null;
  }

  update(hp, maxHp) {
    const max = Math.max(1, Math.ceil(Number.isFinite(maxHp) ? maxHp : 100));
    const current = Math.max(0, Math.min(max, Math.ceil(Number.isFinite(hp) ? hp : 0)));
    if (current === this.currentHp && max === this.maxHp) return false;
    this.currentHp = current;
    this.maxHp = max;
    const ctx = this.context, ratio = current / max;
    ctx.fillStyle = '#b7bd8c';
    ctx.fillRect(0, 0, 512, 256);
    // Fine recessed edges and scuffs read as an inset gun surface, not a lit display.
    ctx.strokeStyle = '#d6dcab';
    ctx.lineWidth = 3;
    ctx.strokeRect(10, 10, 492, 236);
    ctx.strokeStyle = '#7b865a';
    ctx.strokeRect(14, 14, 484, 228);
    ctx.fillStyle = '#a3ac79';
    for (const [x, y, width] of [[34, 36, 47], [416, 161, 29], [82, 158, 20]]) ctx.fillRect(x, y, width, 2);
    ctx.textBaseline = 'middle';
    const engraving = (label, x, y, font, align, color) => {
      ctx.font = font;
      ctx.textAlign = align;
      ctx.fillStyle = '#dce2b2';
      ctx.fillText(label, x + 2, y + 2);
      ctx.fillStyle = color;
      ctx.fillText(label, x, y);
    };
    const ink = ratio <= .25 ? '#793f2f' : '#30482c';
    engraving('生命', 48, 104, '700 64px "Microsoft YaHei", "Noto Sans SC", sans-serif', 'left', '#445a36');
    engraving(String(current), 464, 105, '700 112px "Microsoft YaHei", sans-serif', 'right', ink);
    // Empty grooves remain visible; filled grooves shorten immediately on damage.
    const slots = 10, filled = Math.ceil(ratio * slots);
    for (let slot = 0; slot < slots; slot++) {
      const x = 48 + slot * 42;
      ctx.fillStyle = '#d6dcab';
      ctx.fillRect(x, 183, 34, 27);
      ctx.fillStyle = '#849267';
      ctx.fillRect(x, 181, 34, 25);
      ctx.fillStyle = slot < filled ? ink : '#9fac7a';
      ctx.fillRect(x + 3, 184, 28, 19);
    }
    this.texture.needsUpdate = true;
    return true;
  }

  dispose() {
    this.texture.dispose();
    this.material.dispose();
  }
}
