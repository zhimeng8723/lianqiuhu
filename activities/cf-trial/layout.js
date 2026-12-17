import { NavGrid } from './nav.js';
import { collidesSolid, surfaceAt } from './map.js';

const offsets = [[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1]];
const navCache = new WeakMap();

export function districtNav(terrain, boundary) {
  const cached = navCache.get(boundary);
  if (cached && cached.terrain === terrain) return cached.grid;
  const grid = new NavGrid(terrain, boundary);
  navCache.set(boundary, { terrain, grid });
  return grid;
}

// Each cluster provides five separate arrivals on ground connected to the entrance.
function reachableClusters(grid, center) {
  const { cols, rows, walkable, heights } = grid;
  let nearest = -1, nearestDist = Infinity;
  for (let i = 0; i < walkable.length; i++) {
    if (!walkable[i]) continue;
    const { x, z } = grid.cellToWorld(i % cols, Math.floor(i / cols));
    const d = Math.hypot(x - center[0], z - center[1]);
    if (d < nearestDist) { nearestDist = d; nearest = i; }
  }
  if (nearest < 0) throw new Error('G 区缺少可达地面');
  const seen = new Uint8Array(walkable.length);
  const queue = [nearest], candidates = [];
  seen[nearest] = 1;
  for (let k = 0; k < queue.length; k++) {
    const i = queue[k], cx = i % cols, cz = Math.floor(i / cols);
    const cluster = [];
    for (const [dx, dz] of offsets) {
      const nx = cx + dx, nz = cz + dz, j = nz * cols + nx;
      if (nx < 0 || nx >= cols || nz < 0 || nz >= rows || !walkable[j] || Math.abs(heights[j] - heights[i]) > 0.58) continue;
      cluster.push({ ...grid.cellToWorld(nx, nz), y: heights[j] });
      if (!seen[j]) { seen[j] = 1; queue.push(j); }
    }
    if (cluster.length === offsets.length) candidates.push(cluster);
  }
  return candidates;
}

export function createFixedLayout(grid, center, anchors) {
  const candidates = reachableClusters(grid, center);
  if (!candidates.length) throw new Error('当前区域可用的试炼点不足');
  const clusters = Array.from(anchors, ([x, z]) => {
    const distance = ([point]) => Math.hypot(point.x - x, point.z - z);
    let nearest = candidates[0];
    for (const cluster of candidates) {
      if (distance(cluster) < distance(nearest)) nearest = cluster;
    }
    return nearest;
  });
  return layoutFromClusters(clusters);
}

export function createAnchorPool(grid, center, seed) {
  const candidates = reachableClusters(grid, center);
  let state = seed >>> 0;
  for (let i = candidates.length - 1; i > 0; i--) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    const j = Math.floor(state / 4294967296 * (i + 1));
    [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
  }
  const pool = [];
  for (const range of [48, 72, Infinity]) {
    for (const cluster of candidates) {
      const p = cluster[0];
      if (Math.hypot(p.x - center[0], p.z - center[1]) > range) continue;
      if (pool.some(([q]) => Math.hypot(p.x - q.x, p.z - q.z) < 16)) continue;
      pool.push(cluster);
      if (pool.length === 10) return pool;
    }
  }
  if (pool.length < 4) throw new Error('当前区域可用的试炼点不足');
  return pool;
}

export function roundLayout(pool, round) {
  const clusters = Array.from({ length: 4 }, (_, i) =>
    pool[(round - 1 + Math.floor(i * pool.length / 4)) % pool.length]);
  return layoutFromClusters(clusters);
}

function layoutFromClusters(clusters) {
  const points = clusters.map(([{ x, y, z }]) => [x, y, z]);
  const sites = readMarkers(points).slice(0, 2);
  const spawns = clusters.slice(2).map(cluster => cluster.map(p => ({
    ...p, yaw: Math.atan2((sites[0].x + sites[1].x) / 2 - p.x, p.z - (sites[0].z + sites[1].z) / 2),
  })));
  return { points, sites, spawns };
}

export function readMarkers(points) {
  return points.map(([x, y, z], i) => ({
    id: ['A', 'B', '警', '匪'][i], name: ['A 包点', 'B 包点', '保卫者出生点', '潜伏者出生点'][i],
    x, y, z, radius: i < 2 ? 5.2 : 3,
  }));
}

export function createSiteCover(points, terrain, boundary) {
  const cover = [];
  const halfWidth = 1.13, halfDepth = 1;
  const clearance = 0.55;
  const directions = [[1, 0], [1, 1], [0, 1], [1, -1]];
  for (const [siteX, siteY, siteZ] of points.slice(0, 2)) {
    for (const side of [1, -1]) {
      for (const [dx, dz] of directions) {
        const offset = side * 3.55 / Math.hypot(dx, dz);
        const x = siteX + dx * offset, z = siteZ + dz * offset;
        if (points.slice(2).some(([sx, , sz]) => Math.hypot(x - sx, z - sz) < 4.5)) continue;
        if (cover.some(({ min, max }) => x + halfWidth + clearance > min[0] && x - halfWidth - clearance < max[0] &&
            z + halfDepth + clearance > min[2] && z - halfDepth - clearance < max[2])) continue;
        const samples = [[x, z]];
        for (const ox of [-halfWidth, halfWidth]) {
          for (const oz of [-halfDepth, halfDepth]) samples.push([x + ox, z + oz]);
        }
        const floors = samples.map(([px, pz]) => {
          const y = surfaceAt(px, pz, siteY, terrain);
          return y !== null && !collidesSolid(px, y, pz, clearance, 2.2, terrain, boundary) ? y : -Infinity;
        });
        const low = Math.min(...floors), high = Math.max(...floors);
        if (low < 0.25 || high - low > 0.45 || Math.abs(siteY - high) > 0.6) continue;
        cover.push({ min: [x - halfWidth, low - 0.06, z - halfDepth], max: [x + halfWidth, high + (side === 1 ? 2.15 : 1.85), z + halfDepth] });
        break;
      }
    }
  }
  return cover;
}
