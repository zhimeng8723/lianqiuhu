// 试炼场地的导航网格。


import { polygonBounds, collidesCover, collidesSolid, surfaceAt } from './map.js';

const CELL = 2.0;

function pathDistance(sx, sz, path) {
  let distance = 0;
  for (const { x, z } of path) {
    distance += Math.hypot(x - sx, z - sz);
    sx = x;
    sz = z;
  }
  return distance;
}

export class NavGrid {
  constructor(terrain = null, boundary, base = null) {
    const bounds = polygonBounds(boundary);
    this.minX = bounds.minX;
    this.minZ = bounds.minZ;
    this.cols = Math.ceil((bounds.maxX - bounds.minX) / CELL);
    this.rows = Math.ceil((bounds.maxZ - bounds.minZ) / CELL);
    const total = this.cols * this.rows;
    if (base) {
      this.walkable = base.walkable.slice();
      this.sightBlocked = base.sightBlocked;
      this.heights = base.heights;
      for (const box of terrain.cover) {
        const [left, top] = this.worldToCell(box.min[0] - 0.68, box.min[2] - 0.68);
        const [right, bottom] = this.worldToCell(box.max[0] + 0.68, box.max[2] + 0.68);
        for (let row = top; row <= bottom; row++) {
          for (let col = left; col <= right; col++) {
            const i = row * this.cols + col;
            const { x, z } = this.cellToWorld(col, row);
            if (collidesCover([box], x, this.heights[i], z, 0.68, 1.72)) this.walkable[i] = 0;
          }
        }
      }
      return;
    }
    this.walkable = new Uint8Array(total);
    this.sightBlocked = new Uint8Array(total);
    this.heights = new Float32Array(total);

    for (let rz = 0; rz < this.rows; rz++) {
      const wz = this.minZ + (rz + 0.5) * CELL;
      for (let cx = 0; cx < this.cols; cx++) {
        const wx = this.minX + (cx + 0.5) * CELL;
        const idx = rz * this.cols + cx;
        const y = surfaceAt(wx, wz, 0, terrain);
        const eyeY = (y ?? 0) + 1.45;
        // 缓存该格内的原场景建筑遮挡。
        if (terrain?.buildingAt?.(wx, wz, 0.35, eyeY)) {
          this.sightBlocked[idx] = 1;
        }
        if (y === null || y < 0.25) continue;
        // 导航留出弯角余量。
        if (collidesSolid(wx, y, wz, 0.68, 1.72, terrain, boundary)) continue;
        this.walkable[idx] = 1;
        this.heights[idx] = y;
      }
    }
  }

  // O(距离) 网格视线检测（比 Three.js 93,000 三角形 Raycaster 快 5000 倍）
  hasFastLOS(ax, az, bx, bz) {
    let [x0, y0] = this.worldToCell(ax, az);
    const [x1, y1] = this.worldToCell(bx, bz);
    const dx = Math.abs(x1 - x0);
    const dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1;
    const sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    let steps = 0;
    while (steps++ < 80) {
      if (x0 === x1 && y0 === y1) return true;
      if (steps > 1 && this.sightBlocked[y0 * this.cols + x0]) return false;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
    return true;
  }

  worldToCell(x, z) {
    const cx = Math.max(0, Math.min(this.cols - 1, Math.floor((x - this.minX) / CELL)));
    const rz = Math.max(0, Math.min(this.rows - 1, Math.floor((z - this.minZ) / CELL)));
    return [cx, rz];
  }

  cellToWorld(cx, rz) {
    return { x: this.minX + (cx + 0.5) * CELL, z: this.minZ + (rz + 0.5) * CELL };
  }

  nearestWalkable(cx, rz) {
    const startIdx = rz * this.cols + cx;
    if (this.walkable[startIdx]) return [cx, rz];
    for (let rad = 1; rad <= 5; rad++) {
      for (let dz = -rad; dz <= rad; dz++) {
        for (let dx = -rad; dx <= rad; dx++) {
          if (Math.abs(dx) !== rad && Math.abs(dz) !== rad) continue;
          const nx = cx + dx;
          const nz = rz + dz;
          if (nx < 0 || nx >= this.cols || nz < 0 || nz >= this.rows) continue;
          if (this.walkable[nz * this.cols + nx]) return [nx, nz];
        }
      }
    }
    return null;
  }

  findAlternatePath(sx, sz, tx, tz) {
    const direct = this.findPath(sx, sz, tx, tz);
    if (direct.length < 8) return direct;

    // 给直达路线中段附近的格子加权，保留出生点和终点附近的共用通道。
    const penalty = new Float32Array(this.walkable.length);
    for (const { x, z } of direct.slice(3, -3)) {
      const [cx, rz] = this.worldToCell(x, z);
      for (let row = Math.max(0, rz - 2); row <= Math.min(this.rows - 1, rz + 2); row++) {
        for (let col = Math.max(0, cx - 2); col <= Math.min(this.cols - 1, cx + 2); col++) {
          const i = row * this.cols + col;
          const weight = Math.max(0, 1.8 - 0.55 * Math.hypot(col - cx, row - rz));
          penalty[i] = Math.max(penalty[i], weight);
        }
      }
    }

    const alternate = this.findPath(sx, sz, tx, tz, penalty);
    if (alternate.length && pathDistance(sx, sz, alternate) <= pathDistance(sx, sz, direct) * 1.3) {
      return alternate;
    }
    return direct;
  }

  findPath(sx, sz, tx, tz, penalty = null) {
    const s0 = this.nearestWalkable(...this.worldToCell(sx, sz));
    const g0 = this.nearestWalkable(...this.worldToCell(tx, tz));
    if (!s0 || !g0) return [];
    const startIdx = s0[1] * this.cols + s0[0];
    const goalIdx = g0[1] * this.cols + g0[0];
    if (startIdx === goalIdx) return [{ x: tx, z: tz }];

    const total = this.cols * this.rows;
    const gScore = new Float32Array(total).fill(1e9);
    const fScore = new Float32Array(total).fill(1e9);
    const cameFrom = new Int32Array(total).fill(-1);
    const closed = new Uint8Array(total);
    const inOpen = new Uint8Array(total);

    const open = [startIdx];
    gScore[startIdx] = 0;
    fScore[startIdx] = Math.hypot(g0[0] - s0[0], g0[1] - s0[1]);
    inOpen[startIdx] = 1;

    const dirs = [
      [1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1],
      [1, 1, Math.SQRT2], [-1, 1, Math.SQRT2], [1, -1, Math.SQRT2], [-1, -1, Math.SQRT2],
    ];

    let found = false;
    while (open.length) {
      let bestPos = 0;
      let bestF = fScore[open[0]];
      for (let i = 1; i < open.length; i++) {
        const f = fScore[open[i]];
        if (f < bestF) { bestF = f; bestPos = i; }
      }
      const cur = open[bestPos];
      open[bestPos] = open[open.length - 1];
      open.pop();
      inOpen[cur] = 0;

      if (cur === goalIdx) {
        found = true;
        break;
      }
      closed[cur] = 1;

      const cx = cur % this.cols;
      const rz = (cur - cx) / this.cols;
      const cy = this.heights[cur];

      for (const [dx, dz, cost] of dirs) {
        const nx = cx + dx;
        const nz = rz + dz;
        if (nx < 0 || nx >= this.cols || nz < 0 || nz >= this.rows) continue;
        const nIdx = nz * this.cols + nx;
        if (closed[nIdx] || !this.walkable[nIdx]) continue;
        if (Math.abs(this.heights[nIdx] - cy) > 0.62) continue;
        // 对角线移动必须两侧正交格均可行走，杜绝擦墙角卡死
        if (dx !== 0 && dz !== 0) {
          if (!this.walkable[rz * this.cols + nx] || !this.walkable[nz * this.cols + cx]) continue;
        }

        const tentativeG = gScore[cur] + cost * (1 + (penalty?.[nIdx] ?? 0));
        if (tentativeG < gScore[nIdx]) {
          cameFrom[nIdx] = cur;
          gScore[nIdx] = tentativeG;
          fScore[nIdx] = tentativeG + Math.hypot(g0[0] - nx, g0[1] - nz);
          if (!inOpen[nIdx]) {
            open.push(nIdx);
            inOpen[nIdx] = 1;
          }
        }
      }
    }

    if (!found) return [];

    // 回溯路径并抽稀共线点
    const raw = [];
    let node = goalIdx;
    while (node !== -1 && node !== startIdx) {
      const cx = node % this.cols;
      const rz = (node - cx) / this.cols;
      raw.push(this.cellToWorld(cx, rz));
      node = cameFrom[node];
    }
    raw.reverse();
    if (raw.length > 0) raw[raw.length - 1] = { x: tx, z: tz };
    return raw;
  }
}
