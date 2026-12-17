// Adapted from Sakura Crossing, Copyright (c) 2026 Kenton Wang, MIT.
// Original shrine builders are preserved as local-origin components.
import * as THREE from 'three';
import { PAL } from '../vendor/core/palette.js';
import { cel, flat } from '../vendor/core/toon.js';
import { shrineName, emaTex, omikujiTex } from '../vendor/core/textures.js';
import { box, cyl, bake, trs, rngKit } from '../vendor/core/util.js';
import { hullOutline } from '../vendor/core/outline.js';
const M = {};
function mats() {
  if (M.torii) return M;
  M.torii = cel({ color: PAL.torii, bands: 3, tint: 0x7a4060 });
  M.toriiDeep = cel({ color: PAL.toriiDeep, bands: 3, tint: 0x7a4060 });
  M.wood = cel({ color: PAL.shrineWood, bands: 3, tint: 0x5c5680 });
  M.woodDark = cel({ color: PAL.shrineWoodDark, bands: 3, tint: 0x554e74 });
  M.roof = cel({ color: PAL.shrineRoof, bands: 3, tint: 0x4a4468 });
  M.stone = cel({ color: PAL.stone, bands: 3, tint: 0x655d80 });
  M.stoneDark = cel({ color: PAL.stoneDark, bands: 3, tint: 0x605878 });
  M.stoneWarm = cel({ color: PAL.stoneWarm, bands: 3, tint: 0x655d80 });
  M.rope = cel({ color: PAL.rope, bands: 3, tint: 0x8a7f9c });
  M.paper = cel({ color: 0xfbf8f0, bands: 2, side: THREE.DoubleSide, tint: 0x8e86ad });
  M.metal = cel({ color: PAL.metal, bands: 3, tint: 0x666090 });
  M.metalDark = cel({ color: PAL.metalDark, bands: 3, tint: 0x5c5680 });
  M.bronze = cel({ color: 0x8f7448, bands: 3, tint: 0x6a5a80 });
  M.water = flat({ color: PAL.water, transparent: true, opacity: 0.78, cache: false });
  return M;
}

export function buildTorii(ctx, o) {
  const m = mats();
  const g = new THREE.Group();
  const W = o.w ?? 3.4;
  const H = o.h ?? 3.3;
  const pr = 0.15 * (W / 3.4);
  const red = o.plain ? m.toriiDeep : m.torii;
  const parts = { red: [], deep: [], stone: [] };
  const push = (k, geo, mx) => parts[k].push({ geometry: geo, matrix: mx });

  // pillars, leaning very slightly inward the way a real torii does
  for (const s of [-1, 1]) {
    push('red', new THREE.CylinderGeometry(pr * 0.9, pr, H, 10), trs(s * W / 2, H / 2, 0, 0, 0, s * 0.018));
    push('stone', new THREE.CylinderGeometry(pr * 1.5, pr * 1.7, 0.24, 10), trs(s * W / 2, 0.12, 0));
  }
  // 貫 -- the lower tie beam, passing through the pillars
  push('deep', new THREE.BoxGeometry(W + 0.5, 0.15, pr * 1.5), trs(0, H * 0.72, 0));
  // 島木 -- the flat beam under the sweeping lintel
  push('deep', new THREE.BoxGeometry(W + 1.0, 0.19, pr * 2.1), trs(0, H - 0.16, 0));
  // 笠木 -- three segments, the outer two tipped up
  push('red', new THREE.BoxGeometry(W * 0.6, 0.2, pr * 2.5), trs(0, H + 0.04, 0));
  for (const s of [-1, 1]) {
    const seg = (W + 1.15 - W * 0.6) / 2;
    push('red', new THREE.BoxGeometry(seg, 0.2, pr * 2.5),
      trs(s * (W * 0.3 + seg / 2), H + 0.04 + seg * 0.09, 0, 0, 0, -s * 0.19));
  }
  // 額束 -- the block between the two beams
  push('red', new THREE.BoxGeometry(0.28, H * 0.24, pr * 1.7), trs(0, H * 0.85, 0));

  const matFor = { red, deep: m.toriiDeep, stone: m.stoneDark };
  for (const key of Object.keys(parts)) {
    if (!parts[key].length) continue;
    const mesh = new THREE.Mesh(bake(parts[key]), matFor[key]);
    mesh.castShadow = mesh.receiveShadow = true;
    g.add(mesh);
    hullOutline(mesh, { thickness: 0.0036 });
  }

  // 注連縄 with paper streamers, on the outer torii only
  if (!o.plain) {
    shimenawa(g, { y: H * 0.62, w: W - 0.3, z: pr * 1.6, thick: 0.09, n: 4 });
  }

  g.position.set(o.x, o.y ?? 0, o.z);
  g.rotation.y = o.ry ?? 0;
  ctx.add(g);
  for (const s of [-1, 1]) {
    ctx.collide(o.x + s * W / 2 - pr * 1.5, o.z - pr * 1.5, o.x + s * W / 2 + pr * 1.5, o.z + pr * 1.5, (o.y ?? 0) + H);
  }
  return g;
}

/** Rice-straw rope with folded paper streamers. */
function shimenawa(parent, o) {
  const m = mats();
  const w = o.w;
  const t = o.thick ?? 0.1;
  // the rope: a slightly sagging tube, thicker in the middle
  const pts = [];
  const seg = 8;
  for (let i = 0; i <= seg; i++) {
    const u = i / seg;
    pts.push(new THREE.Vector3(-w / 2 + w * u, o.y - Math.sin(Math.PI * u) * 0.12, o.z));
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  const rope = new THREE.Mesh(new THREE.TubeGeometry(curve, 14, t, 6, false), m.rope);
  rope.castShadow = true;
  parent.add(rope);
  // bound tufts
  for (let i = 0; i < 3; i++) {
    const u = 0.25 + i * 0.25;
    parent.add(cyl(t * 1.35, t * 1.35, t * 0.7, 8,
      cel({ color: 0xdfd2b4, bands: 2, tint: 0x8a7f9c }),
      -w / 2 + w * u, o.y - Math.sin(Math.PI * u) * 0.12, o.z).rotateZ(Math.PI / 2));
  }
  /* 紙垂 -- the folded paper streamers.  Narrow and closely stacked: wide
   * quads read as a column of grey postage stamps rather than a zigzag of
   * folded paper. */
  const n = o.n ?? 4;
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n;
    const px = -w / 2 + w * u;
    const py = o.y - Math.sin(Math.PI * u) * 0.12 - t;
    const strip = new THREE.Group();
    for (let k = 0; k < 6; k++) {
      const q = new THREE.Mesh(new THREE.PlaneGeometry(0.085, 0.075), m.paper);
      q.position.set((k % 2 ? 0.022 : -0.022), -0.04 - k * 0.062, 0);
      q.rotation.y = (k % 2 ? 0.6 : -0.6);
      strip.add(q);
    }
    strip.position.set(px, py, o.z);
    parent.add(strip);
  }
}

/* ------------------------------------------------------------------ *
 * 社殿 -- the hall.  Small: this is a neighbourhood shrine, not a
 * complex.  What makes it read is the roof: a deep, heavy, upswept mass
 * sitting on a thin band of dark timber.
 * ------------------------------------------------------------------ */

export function buildHaiden(ctx, o) {
  const m = mats();
  const g = new THREE.Group();
  g.name = 'haiden';
  const W = 5.4, D = 4.4;
  const PH = 0.66;              // plinth
  const WH = 2.5;               // wall height
  const parts = { wood: [], woodDark: [], roof: [], stone: [] };
  const push = (k, geo, mx) => parts[k].push({ geometry: geo, matrix: mx });

  /* raised stone plinth, with three steps up to it on the approach side */
  push('stone', new THREE.BoxGeometry(W + 0.9, PH, D + 0.9), trs(0, PH / 2, 0));
  push('stone', new THREE.BoxGeometry(W + 1.1, 0.1, D + 1.1), trs(0, PH + 0.05, 0));
  for (let i = 0; i < 3; i++) {
    const h = PH * ((3 - i) / 3);
    push('stone', new THREE.BoxGeometry(2.6, h, 0.34), trs(0, h / 2, (D + 0.9) / 2 + 0.17 + i * 0.34));
  }

  /* timber frame: corner pillars and a boarded wall, open across the front */
  const yb = PH + 0.1;
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      push('woodDark', new THREE.CylinderGeometry(0.15, 0.16, WH, 8), trs(sx * (W / 2 - 0.15), yb + WH / 2, sz * (D / 2 - 0.15)));
    }
    push('woodDark', new THREE.CylinderGeometry(0.13, 0.14, WH, 8), trs(sx * 0.95, yb + WH / 2, D / 2 - 0.15));
  }
  push('wood', new THREE.BoxGeometry(W - 0.2, WH, 0.16), trs(0, yb + WH / 2, -(D / 2 - 0.1)));
  for (const sx of [-1, 1]) {
    push('wood', new THREE.BoxGeometry(0.16, WH, D - 0.2), trs(sx * (W / 2 - 0.1), yb + WH / 2, 0));
  }
  // head and sill beams across the front, leaving the middle bay open
  push('woodDark', new THREE.BoxGeometry(W, 0.22, 0.2), trs(0, yb + WH - 0.11, D / 2 - 0.14));
  push('woodDark', new THREE.BoxGeometry(W, 0.16, 0.24), trs(0, yb + 0.08, D / 2 - 0.14));
  for (const sx of [-1, 1]) {
    // latticed side panels of the frontage
    push('wood', new THREE.BoxGeometry(1.3, WH - 0.4, 0.1), trs(sx * 1.85, yb + WH / 2, D / 2 - 0.14));
    for (let i = 0; i < 7; i++) {
      push('woodDark', new THREE.BoxGeometry(0.05, WH - 0.5, 0.05), trs(sx * 1.85 - 0.55 + i * 0.18, yb + WH / 2, D / 2 - 0.07));
    }
  }
  // the dark recess behind the open middle bay
  {
    const back = box(1.9, WH - 0.4, 0.08, cel({ color: 0x4c4656, bands: 2, tint: 0x453f5c }), 0, yb + WH / 2 - 0.1, D / 2 - 0.7);
    g.add(back);
    // a mirror on a stand, the only thing you can make out inside
    const mir = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.05, 16),
      cel({ color: 0xb8b0a0, bands: 2, tint: 0x7d74a0 }));
    mir.rotation.x = Math.PI / 2;
    mir.position.set(0, yb + 1.35, D / 2 - 0.62);
    g.add(mir);
    g.add(box(0.1, 0.5, 0.1, m.woodDark, 0, yb + 0.95, D / 2 - 0.62));
  }

  /* the roof: two heavy slabs, upswept eaves, and the ridge ornaments */
  {
    const eave = 1.15;
    const rw = W + eave * 2;
    const rd = D + eave * 2;
    const rh = 1.55;
    const slope = Math.atan2(rh, rw / 2);
    const slab = Math.hypot(rw / 2, rh) + 0.1;
    const yr = yb + WH;
    // bracket band under the eaves -- what gives the roof its visual weight
    push('woodDark', new THREE.BoxGeometry(W + 0.7, 0.26, D + 0.7), trs(0, yr + 0.13, 0));
    const rafters = [];
    for (let i = 0; i < 13; i++) {
      rafters.push({
        geometry: new THREE.BoxGeometry(0.08, 0.14, rd - 0.4),
        matrix: trs(-rw / 2 + 0.4 + (i * (rw - 0.8)) / 12, yr + 0.34, 0),
      });
    }
    const rm = new THREE.Mesh(bake(rafters), m.woodDark);
    g.add(rm);

    for (const s of [-1, 1]) {
      push('roof', new THREE.BoxGeometry(slab, 0.3, rd), trs(s * (rw / 4), yr + 0.4 + rh / 2, 0, 0, 0, -s * slope));
      // upswept tip: a short second slab at a shallower pitch
      push('roof', new THREE.BoxGeometry(0.8, 0.26, rd),
        trs(s * (rw / 2 + 0.24), yr + 0.4 + 0.06, 0, 0, 0, -s * (slope - 0.34)));
    }
    push('roof', new THREE.BoxGeometry(0.5, 0.34, rd + 0.2), trs(0, yr + 0.4 + rh + 0.1, 0));
    // 鰹木 -- the billets along the ridge
    for (let i = 0; i < 4; i++) {
      push('woodDark', new THREE.CylinderGeometry(0.11, 0.11, 0.62, 8),
        trs(0, yr + 0.4 + rh + 0.34, -rd / 2 + 1.2 + i * ((rd - 2.4) / 3), 0, 0, Math.PI / 2));
    }
    // 千木 -- the crossed finials at each gable end
    for (const s of [-1, 1]) {
      for (const sx of [-1, 1]) {
        const f = box(0.11, 1.5, 0.11, m.woodDark, sx * 0.34, yr + 0.4 + rh + 0.5, s * (rd / 2 - 0.3));
        f.rotation.z = sx * 0.28;
        f.castShadow = true;
        g.add(f);
      }
    }
    // gable infill
    const tri = new THREE.Shape();
    tri.moveTo(-rw / 2 + 0.3, 0);
    tri.lineTo(rw / 2 - 0.3, 0);
    tri.lineTo(0, rh * 0.88);
    tri.closePath();
    const triGeo = new THREE.ExtrudeGeometry(tri, { depth: 0.14, bevelEnabled: false });
    triGeo.translate(0, 0, -0.07);
    for (const s of [-1, 1]) {
      push('wood', triGeo, trs(0, yr + 0.4, s * (rd / 2 - 0.07)));
    }
    triGeo.dispose();
  }

  /* 注連縄 across the open bay, the bell rope, and the offertory box */
  shimenawa(g, { y: yb + WH - 0.34, w: W - 1.0, z: D / 2 + 0.06, thick: 0.11, n: 5 });
  {
    // 鈴 -- the bell and its plaited cord
    const bell = new THREE.Mesh(new THREE.SphereGeometry(0.19, 12, 9), m.bronze);
    bell.position.set(0, yb + WH - 0.78, D / 2 + 0.04);
    bell.castShadow = true;
    g.add(bell);
    g.add(cyl(0.03, 0.03, 0.4, 5, m.metalDark, 0, yb + WH - 0.52, D / 2 + 0.04));
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 1.5, 6),
      cel({ color: 0xc8503c, bands: 3, tint: 0x7a4060 }));
    cord.position.set(0, yb + WH - 1.7, D / 2 + 0.04);
    cord.castShadow = true;
    g.add(cord);
    for (let i = 0; i < 3; i++) {
      g.add(cyl(0.07, 0.07, 0.05, 8, cel({ color: 0xe0e0e0, bands: 2, tint: 0x8a7f9c }), 0, yb + WH - 1.1 - i * 0.5, D / 2 + 0.04));
    }
  }
  {
    // 賽銭箱 -- slatted top, and the coin-dark slot behind it
    const bx = 0, bz = D / 2 + 1.15;
    const bw = 1.7, bd = 0.66, bh = 0.66;
    const body = box(bw, bh, bd, m.woodDark, bx, 0.33, bz);
    body.castShadow = body.receiveShadow = true;
    g.add(body);
    hullOutline(body, { thickness: 0.0034 });
    g.add(box(bw + 0.12, 0.07, bd + 0.12, m.wood, bx, bh + 0.03, bz));
    g.add(box(bw - 0.2, 0.06, bd - 0.2, cel({ color: 0x3c3746, bands: 2, tint: 0x453f5c }), bx, bh + 0.02, bz));
    const slats = [];
    const ns = Math.round((bw - 0.2) / 0.12);
    for (let i = 0; i < ns; i++) {
      slats.push({
        geometry: new THREE.BoxGeometry(0.05, 0.1, bd - 0.16),
        matrix: trs(bx - (bw - 0.25) / 2 + i * ((bw - 0.25) / (ns - 1)), bh + 0.04, bz),
      });
    }
    const sm = new THREE.Mesh(bake(slats), m.wood);
    sm.castShadow = true;
    g.add(sm);
    // the group is turned through pi below, so the box ends up at o.z - bz
    ctx.collide(o.x - bw / 2, o.z - bz - bd / 2, o.x + bw / 2, o.z - bz + bd / 2, (o.y ?? 0) + bh);
  }

  /* name board hung under the eaves */
  {
    const board = new THREE.Mesh(
      new THREE.BoxGeometry(0.7, 1.9, 0.09),
      [m.wood, m.wood, m.wood, m.wood,
       flat({ color: 0xffffff, map: shrineName(), cache: false }), m.wood]
    );
    board.position.set(-2.05, yb + WH + 0.5, D / 2 + 0.3);
    board.castShadow = true;
    g.add(board);
    hullOutline(board, { thickness: 0.003 });
  }

  const matFor = { wood: m.wood, woodDark: m.woodDark, roof: m.roof, stone: m.stone };
  for (const key of Object.keys(parts)) {
    if (!parts[key].length) continue;
    const mesh = new THREE.Mesh(bake(parts[key]), matFor[key]);
    mesh.castShadow = mesh.receiveShadow = true;
    g.add(mesh);
    if (key === 'roof' || key === 'wood') hullOutline(mesh, { thickness: 0.0034 });
  }

  /* Authored facing +Z like every other building in the project, then turned
   * to face the steps.  The offertory box's collider is the only thing that
   * has to know: it sits out in front, so its z offset flips with the group. */
  g.position.set(o.x, o.y ?? 0, o.z);
  g.rotation.y = Math.PI;
  ctx.add(g);
  ctx.collide(o.x - (W + 0.9) / 2, o.z - (D + 0.9) / 2, o.x + (W + 0.9) / 2, o.z + (D + 0.9) / 2, (o.y ?? 0) + PH + WH);
  return g;
}

/* ------------------------------------------------------------------ *
 * 手水舎 -- the ablution pavilion.  Four posts, a hipped roof, a stone
 * trough with water in it and three ladles on a rail.  The water is what
 * makes the shrine feel maintained rather than abandoned.
 * ------------------------------------------------------------------ */

export function buildTemizuya(ctx, o) {
  const m = mats();
  const g = new THREE.Group();
  g.name = 'temizuya';
  const W = 2.7, D = 2.2, PH = 2.35;

  const parts = { wood: [], roof: [], stone: [] };
  const push = (k, geo, mx) => parts[k].push({ geometry: geo, matrix: mx });

  push('stone', new THREE.BoxGeometry(W + 0.6, 0.16, D + 0.6), trs(0, 0.08, 0));
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      push('wood', new THREE.CylinderGeometry(0.11, 0.12, PH, 8), trs(sx * (W / 2), 0.16 + PH / 2, sz * (D / 2)));
      push('stone', new THREE.CylinderGeometry(0.17, 0.19, 0.18, 8), trs(sx * (W / 2), 0.16 + 0.09, sz * (D / 2)));
    }
  }
  for (const sx of [-1, 1]) {
    push('wood', new THREE.BoxGeometry(0.13, 0.16, D + 0.2), trs(sx * (W / 2), 0.16 + PH - 0.08, 0));
  }
  push('wood', new THREE.BoxGeometry(W + 0.3, 0.15, 0.13), trs(0, 0.16 + PH - 0.08, 0));

  // hipped roof: an axis-aligned pyramid, plus a boxed eave band
  {
    const yr = 0.16 + PH;
    push('wood', new THREE.BoxGeometry(W + 0.9, 0.2, D + 0.9), trs(0, yr + 0.1, 0));
    const pyr = new THREE.ConeGeometry(Math.SQRT1_2, 1, 4, 1);
    pyr.rotateY(Math.PI / 4);
    push('roof', pyr, trs(0, yr + 0.2 + 0.55, 0, 0, 0, 0, W + 1.3, 1.1, D + 1.3));
    push('roof', new THREE.BoxGeometry(W + 1.3, 0.18, D + 1.3), trs(0, yr + 0.24, 0));
    pyr.dispose();
    push('wood', new THREE.CylinderGeometry(0.09, 0.09, 0.34, 8), trs(0, yr + 1.42, 0));
  }

  // the trough, its water, the bamboo spout and the ladles
  {
    const tw = 1.6, td = 0.9, th = 0.62;
    push('stone', new THREE.BoxGeometry(tw, th, td), trs(0, 0.16 + th / 2, 0));
    push('stone', new THREE.BoxGeometry(tw + 0.14, 0.09, td + 0.14), trs(0, 0.16 + th, 0));
    const inner = box(tw - 0.26, 0.1, td - 0.26, cel({ color: 0x8f8a9c, bands: 2, tint: 0x605878 }), 0, 0.16 + th - 0.06, 0);
    g.add(inner);
    const water = new THREE.Mesh(new THREE.PlaneGeometry(tw - 0.28, td - 0.28), m.water);
    water.rotation.x = -Math.PI / 2;
    water.position.set(0, 0.16 + th - 0.02, 0);
    water.userData.noOutline = true;
    g.add(water);
    // one flat highlight on the surface
    const hi = new THREE.Mesh(new THREE.PlaneGeometry((tw - 0.28) * 0.4, (td - 0.28) * 0.3),
      flat({ color: 0xffffff, transparent: true, opacity: 0.4, depthWrite: false, cache: false }));
    hi.rotation.x = -Math.PI / 2;
    hi.rotation.z = 0.4;
    hi.position.set(-0.24, 0.16 + th + 0.001, -0.1);
    hi.userData.noOutline = true;
    g.add(hi);

    // bamboo spout
    const spout = cyl(0.045, 0.045, 0.7, 7, cel({ color: PAL.bamboo, bands: 3, tint: 0x5b6f8c }), 0, 0.16 + th + 0.42, -0.34);
    spout.rotation.x = 1.3;
    g.add(spout);
    g.add(cyl(0.05, 0.05, 0.5, 7, cel({ color: PAL.bambooDeep, bands: 3, tint: 0x5b6f8c }), 0, 0.16 + th + 0.3, -0.5));

    /* Ladle rail with three ladles, bowl-down the way they are left -- **and the
     * rail stands on two uprights.**  It was a bare cylinder at 0.30 m above the
     * trough's coping with nothing under it, so the rail, all three handles and
     * all three bowls hung in mid-air over the water: the one thing in this world
     * a visitor asked about before the crows. */
    const bam = cel({ color: PAL.bamboo, bands: 3, tint: 0x5b6f8c });
    for (const s of [-1, 1]) {
      g.add(cyl(0.026, 0.028, 0.30, 6, bam, s * (tw / 2 - 0.14), 0.16 + th + 0.19, 0.06));
    }
    g.add(cyl(0.028, 0.028, tw - 0.1, 6, bam, 0, 0.16 + th + 0.3, 0.06).rotateZ(Math.PI / 2));
    for (let i = 0; i < 3; i++) {
      const lx = -0.48 + i * 0.48;
      const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2),
        cel({ color: 0xb08f62, bands: 3, tint: 0x6f6790 }));
      bowl.position.set(lx, 0.16 + th + 0.28, -0.14);
      g.add(bowl);
      const handle = cyl(0.017, 0.017, 0.4, 5, cel({ color: PAL.bamboo, bands: 3, tint: 0x5b6f8c }), lx, 0.16 + th + 0.3, 0.1);
      handle.rotation.x = Math.PI / 2;
      g.add(handle);
    }
  }

  for (const key of Object.keys(parts)) {
    if (!parts[key].length) continue;
    const mesh = new THREE.Mesh(bake(parts[key]),
      { wood: m.wood, roof: m.roof, stone: m.stone }[key]);
    mesh.castShadow = mesh.receiveShadow = true;
    g.add(mesh);
    if (key === 'roof') hullOutline(mesh, { thickness: 0.0034 });
  }

  g.position.set(o.x, o.y ?? 0, o.z);
  g.rotation.y = o.ry ?? 0;
  ctx.add(g);
  ctx.collide(o.x - W / 2 - 0.2, o.z - D / 2 - 0.2, o.x + W / 2 + 0.2, o.z + D / 2 + 0.2, (o.y ?? 0) + 0.8);
  return g;
}

/* ------------------------------------------------------------------ *
 * 石灯籠 -- stone lantern.  Six parts and a hollow fire box; the dark
 * openings are what stop it reading as a stack of pale blocks.
 * ------------------------------------------------------------------ */

export function stoneLantern(ctx, o) {
  const m = mats();
  const g = new THREE.Group();
  const S = o.scale ?? 1;
  const parts = [];
  const push = (geo, mx) => parts.push({ geometry: geo, matrix: mx });

  push(new THREE.CylinderGeometry(0.34 * S, 0.4 * S, 0.2 * S, 8), trs(0, 0.1 * S, 0));
  push(new THREE.CylinderGeometry(0.15 * S, 0.19 * S, 0.9 * S, 8), trs(0, 0.65 * S, 0));
  push(new THREE.CylinderGeometry(0.3 * S, 0.22 * S, 0.14 * S, 8), trs(0, 1.17 * S, 0));
  // fire box: four corner posts, so the light gets through it
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    push(new THREE.BoxGeometry(0.1 * S, 0.42 * S, 0.1 * S),
      trs(Math.cos(a) * 0.2 * S, 1.45 * S, Math.sin(a) * 0.2 * S, 0, -a, 0));
  }
  push(new THREE.CylinderGeometry(0.3 * S, 0.3 * S, 0.07 * S, 8), trs(0, 1.69 * S, 0));
  // roof: a squat eight-sided cone with a finial
  push(new THREE.ConeGeometry(0.42 * S, 0.34 * S, 8), trs(0, 1.89 * S, 0));
  push(new THREE.SphereGeometry(0.09 * S, 8, 6), trs(0, 2.1 * S, 0));

  const mesh = new THREE.Mesh(bake(parts), m.stone);
  mesh.castShadow = mesh.receiveShadow = true;
  g.add(mesh);
  hullOutline(mesh, { thickness: 0.0034 });
  // the dark interior of the fire box
  const core = new THREE.Mesh(new THREE.CylinderGeometry(0.16 * S, 0.16 * S, 0.4 * S, 8),
    cel({ color: 0x4a4454, bands: 2, tint: 0x453f5c }));
  core.position.y = 1.45 * S;
  g.add(core);

  g.position.set(o.x, o.y ?? 0, o.z);
  g.rotation.y = o.ry ?? 0;
  ctx.add(g);
  ctx.collide(o.x - 0.38 * S, o.z - 0.38 * S, o.x + 0.38 * S, o.z + 0.38 * S, (o.y ?? 0) + 2.1 * S);
  return g;
}

/* ------------------------------------------------------------------ *
 * 狐 -- a seated stone fox.  Stylised hard: a wedge body, a pointed
 * muzzle, two triangular ears and a raised tail.  The red bib is what
 * makes it unmistakable at a distance.
 * ------------------------------------------------------------------ */

export function emaRack(ctx, o) {
  const m = mats();
  const rng = rngKit(o.seed ?? 9);
  const g = new THREE.Group();
  const len = o.len ?? 3.0;
  const H = 1.85;

  const frame = [];
  for (const s of [-1, 1]) {
    frame.push({ geometry: new THREE.BoxGeometry(0.13, H, 0.13), matrix: trs((s * len) / 2, H / 2, 0) });
    frame.push({ geometry: new THREE.BoxGeometry(0.2, 0.16, 0.5), matrix: trs((s * len) / 2, 0.08, 0) });
  }
  for (const y of [H - 0.08, H * 0.55]) {
    frame.push({ geometry: new THREE.BoxGeometry(len + 0.3, 0.1, 0.12), matrix: trs(0, y, 0) });
  }
  // a shallow rain hood over the top rail
  frame.push({ geometry: new THREE.BoxGeometry(len + 0.5, 0.08, 0.6), matrix: trs(0, H + 0.12, 0.06) });
  const fm = new THREE.Mesh(bake(frame), m.woodDark);
  fm.castShadow = fm.receiveShadow = true;
  g.add(fm);
  hullOutline(fm, { thickness: 0.0032 });

  /* the plaques: five variants of wish text, hung in two rows */
  const plaqueGeo = bake([
    { geometry: new THREE.BoxGeometry(0.2, 0.15, 0.02), matrix: trs(0, 0, 0) },
    { geometry: new THREE.ConeGeometry(0.115, 0.07, 3), matrix: trs(0, 0.105, 0, 0, Math.PI / 6, 0) },
  ]);
  for (let v = 0; v < 5; v++) {
    const list = [];
    const d = new THREE.Object3D();
    const n = Math.floor((len - 0.4) / 0.24);
    for (let row = 0; row < 2; row++) {
      for (let i = 0; i < n; i++) {
        if (i % 5 !== v) continue;
        if (rng.chance(0.12)) continue;      // a few gaps, so it is not a grid
        d.position.set(
          -(len - 0.4) / 2 + i * 0.24 + rng.range(-0.015, 0.015),
          (row ? H - 0.24 : H * 0.55 - 0.24) + rng.range(-0.01, 0.01),
          0.06
        );
        d.rotation.set(0, rng.range(-0.14, 0.14), rng.range(-0.06, 0.06));
        d.updateMatrix();
        list.push(d.matrix.clone());
      }
    }
    if (!list.length) continue;
    const inst = new THREE.InstancedMesh(
      plaqueGeo,
      cel({ color: 0xffffff, bands: 2, map: emaTex(v), tint: 0x8a7f9c, cache: false }),
      list.length
    );
    list.forEach((mx, k) => inst.setMatrixAt(k, mx));
    inst.castShadow = true;
    g.add(inst);
  }

  g.position.set(o.x, o.y ?? 0, o.z);
  g.rotation.y = o.ry ?? 0;
  ctx.add(g);
  const swap = Math.abs(Math.abs(o.ry ?? 0) - Math.PI / 2) < 0.5;
  ctx.collide(
    o.x - (swap ? 0.3 : len / 2), o.z - (swap ? len / 2 : 0.3),
    o.x + (swap ? 0.3 : len / 2), o.z + (swap ? len / 2 : 0.3), (o.y ?? 0) + H
  );
  return g;
}

/** おみくじ -- the fortune drawer, and the wire the drawn slips get tied to. */
export function omikujiStand(ctx, o) {
  const m = mats();
  const rng = rngKit(15);
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.72, 0.42),
    [m.wood, m.wood, m.wood, m.wood,
     flat({ color: 0xffffff, map: omikujiTex(), cache: false }), m.wood]
  );
  body.position.set(0, 1.0, 0);
  body.castShadow = body.receiveShadow = true;
  g.add(body);
  hullOutline(body, { thickness: 0.0032 });
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      g.add(box(0.07, 0.64, 0.07, m.woodDark, sx * 0.24, 0.32, sz * 0.16));
    }
  }
  g.add(box(0.62, 0.06, 0.48, m.woodDark, 0, 1.39, 0));
  // the hexagonal draw box on top
  const draw = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.3, 6),
    cel({ color: 0xb5322f, bands: 3, tint: 0x7a4060 }));
  draw.position.set(0, 1.57, 0);
  draw.castShadow = true;
  g.add(draw);

  // the wire rack, and the tied paper slips on it
  const rack = new THREE.Group();
  for (const s of [-1, 1]) {
    rack.add(cyl(0.03, 0.03, 1.4, 6, m.metalDark, s * 0.9, 0.7, 0));
  }
  rack.add(cyl(0.02, 0.02, 1.85, 5, m.metal, 0, 1.34, 0).rotateZ(Math.PI / 2));
  rack.add(cyl(0.02, 0.02, 1.85, 5, m.metal, 0, 0.98, 0).rotateZ(Math.PI / 2));
  const slip = new THREE.PlaneGeometry(0.035, 0.2);
  const list = [];
  const d = new THREE.Object3D();
  for (let i = 0; i < 34; i++) {
    d.position.set(-0.84 + (i % 17) * 0.1, (i < 17 ? 1.24 : 0.88), rng.range(-0.01, 0.01));
    d.rotation.set(0, rng.range(-0.3, 0.3), rng.range(-0.12, 0.12));
    d.updateMatrix();
    list.push(d.matrix.clone());
  }
  const inst = new THREE.InstancedMesh(slip,
    flat({ color: 0xfbf8f0, side: THREE.DoubleSide, cache: false }), list.length);
  list.forEach((mx, k) => inst.setMatrixAt(k, mx));
  inst.userData.noOutline = true;
  rack.add(inst);
  rack.position.set(0, 0, 0.85);
  g.add(rack);

  g.position.set(o.x, o.y ?? 0, o.z);
  g.rotation.y = o.ry ?? 0;
  ctx.add(g);
  ctx.collide(o.x - 0.4, o.z - 0.4, o.x + 0.4, o.z + 0.4, (o.y ?? 0) + 1.6);
  return g;
}
