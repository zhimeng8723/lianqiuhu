/* Rounded box with flat faces and soft edges/corners (non-indexed BufferGeometry). */
(function () {
  'use strict';
  const T = window.THREE;

  function roundedBoxGeometry(w, h, d, radius, flatSeg, roundSeg) {
    const half = [w / 2, h / 2, d / 2];
    const r = Math.max(0.001, Math.min(radius, half[0], half[1], half[2]));
    const F = Math.max(1, flatSeg | 0);
    const M = Math.max(1, roundSeg | 0);
    const TOTAL = 2 * (F + M) + 1;

    // samples along one axis: flat part, then a quarter arc
    const samples = [];
    for (let ax = 0; ax < 3; ax++) {
      const inner = half[ax] - r;
      const arr = [];
      for (let i = -(F + M); i <= F + M; i++) {
        const a = Math.abs(i);
        const s = i < 0 ? -1 : 1;
        if (a <= F) arr.push({ inner: s * inner * (a / F), ang: 0, sign: s });
        else arr.push({ inner: s * inner, ang: ((a - F) / M) * Math.PI / 2, sign: s });
      }
      samples.push(arr);
    }

    const positions = [];
    const normals = [];

    function vertex(fa, fs, ia, ib) {
      const a = (fa + 1) % 3;
      const b = (fa + 2) % 3;
      const sa = samples[a][ia];
      const sb = samples[b][ib];
      const ca = Math.cos(sa.ang);
      const cb = Math.cos(sb.ang);
      const dv = [0, 0, 0];
      dv[fa] = fs * Math.max(0, ca * cb);
      dv[a] = sa.sign * Math.sin(sa.ang);
      dv[b] = sb.sign * Math.sin(sb.ang);
      const len = Math.hypot(dv[0], dv[1], dv[2]) || 1;
      const n = [dv[0] / len, dv[1] / len, dv[2] / len];
      const p = [0, 0, 0];
      p[fa] = fs * (half[fa] - r) + r * n[fa];
      p[a] = sa.inner + r * n[a];
      p[b] = sb.inner + r * n[b];
      return { p: p, n: n };
    }

    function tri(v0, v1, v2) {
      const p0 = v0.p, p1 = v1.p, p2 = v2.p;
      const ux = p1[0] - p0[0], uy = p1[1] - p0[1], uz = p1[2] - p0[2];
      const vx = p2[0] - p0[0], vy = p2[1] - p0[1], vz = p2[2] - p0[2];
      const cx = uy * vz - uz * vy, cy = uz * vx - ux * vz, cz = ux * vy - uy * vx;
      const gx = p0[0] + p1[0] + p2[0], gy = p0[1] + p1[1] + p2[1], gz = p0[2] + p1[2] + p2[2];
      if (cx * gx + cy * gy + cz * gz < 0) { const t = v1; v1 = v2; v2 = t; }
      [v0, v1, v2].forEach(function (v) {
        positions.push(v.p[0], v.p[1], v.p[2]);
        normals.push(v.n[0], v.n[1], v.n[2]);
      });
    }

    for (let fa = 0; fa < 3; fa++) {
      for (let fs = -1; fs <= 1; fs += 2) {
        for (let i = 0; i < TOTAL - 1; i++) {
          for (let j = 0; j < TOTAL - 1; j++) {
            const v00 = vertex(fa, fs, i, j);
            const v10 = vertex(fa, fs, i + 1, j);
            const v11 = vertex(fa, fs, i + 1, j + 1);
            const v01 = vertex(fa, fs, i, j + 1);
            tri(v00, v10, v11);
            tri(v00, v11, v01);
          }
        }
      }
    }

    // small triangle fan to close each of the 8 corners
    for (let sx = -1; sx <= 1; sx += 2) {
      for (let sy = -1; sy <= 1; sy += 2) {
        for (let sz = -1; sz <= 1; sz += 2) {
          const s = [sx, sy, sz];
          const k = 1 / Math.sqrt(3);
          const cp = [0, 0, 0];
          const cn = [0, 0, 0];
          for (let ax = 0; ax < 3; ax++) {
            cp[ax] = s[ax] * (half[ax] - r) + r * s[ax] * k;
            cn[ax] = s[ax] * k;
          }
          const corner = { p: cp, n: cn };
          const verts = [];
          for (let fa = 0; fa < 3; fa++) {
            const a = (fa + 1) % 3;
            const b = (fa + 2) % 3;
            const ia = s[a] > 0 ? TOTAL - 1 : 0;
            const ib = s[b] > 0 ? TOTAL - 1 : 0;
            verts.push(vertex(fa, s[fa], ia, ib));
          }
          // cyclic order around the diagonal
          const u = [sx * k, sy * k, sz * k];
          const ref = Math.abs(u[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
          let e1 = [u[1] * ref[2] - u[2] * ref[1], u[2] * ref[0] - u[0] * ref[2], u[0] * ref[1] - u[1] * ref[0]];
          const l1 = Math.hypot(e1[0], e1[1], e1[2]);
          e1 = [e1[0] / l1, e1[1] / l1, e1[2] / l1];
          const e2 = [u[1] * e1[2] - u[2] * e1[1], u[2] * e1[0] - u[0] * e1[2], u[0] * e1[1] - u[1] * e1[0]];
          verts.forEach(function (v) {
            const q = [v.p[0] - cp[0], v.p[1] - cp[1], v.p[2] - cp[2]];
            v.ang = Math.atan2(q[0] * e2[0] + q[1] * e2[1] + q[2] * e2[2], q[0] * e1[0] + q[1] * e1[1] + q[2] * e1[2]);
          });
          verts.sort(function (m, n) { return m.ang - n.ang; });
          tri(corner, verts[0], verts[1]);
          tri(corner, verts[1], verts[2]);
        }
      }
    }

    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(normals, 3));
    return g;
  }

  window.RoundedBox = { create: roundedBoxGeometry };
})();
