import { districtHeight } from './district-terrain.js';

// Fit the four original combat formations into the open strip between the A buildings.
// The tier identifies a formation. Every elevation comes from the campus floor grid.
const WORLD_SCALE = 1.6;
const formationCenter = {0:0, 3:-13, 7:12, 12:-4};
function point(column, tier, row) {
  const x = (column - formationCenter[tier]) * .76, z = row * WORLD_SCALE;
  return { x, y:districtHeight(x,z), z };
}
function platform(id, regionId, tier, left, right, front, back) {
  const {x:minX,z:minZ} = point(left,tier,front), {x:maxX,z:maxZ} = point(right,tier,back);
  return {id,regionId,kind:'platform',height:districtHeight((minX+maxX)/2,(minZ+maxZ)/2),
    minX,maxX,minZ,maxZ,polygon:[[minX,minZ],[maxX,minZ],[maxX,maxZ],[minX,maxZ]]};
}
const ramp = (id, regionId, from, to, width, kind = 'ramp') => {
  const dx = to.x - from.x, dz = to.z - from.z, length = Math.hypot(dx, dz);
  const nx = -dz / length * width / 2, nz = dx / length * width / 2;
  const landingLength = (Math.abs(dx / length) * width / 2 + .2) / Math.abs(dz / length);
  return { id, regionId, kind, from, to, width, length, landingLength,
    polygon: [[from.x + nx, from.z + nz], [to.x + nx, to.z + nz], [to.x - nx, to.z - nz], [from.x - nx, from.z - nz]] };
};
const graveSlots = [
  ['camp-1', 'camp', -6, 0, 40], ['camp-2', 'camp', 6, 0, 40], ['camp-3', 'camp', 0, 0, 47],
  ['farm-1', 'farm', -21, 3, 14], ['farm-2', 'farm', -13, 3, 14], ['farm-3', 'farm', -5, 3, 14],
  ['water-1', 'water', 5, 7, -12], ['water-2', 'water', 12, 7, -12], ['water-3', 'water', 20, 7, -12]
].map(([id, regionId, x, y, z]) => ({ id, slotId: id, regionId, ...point(x, y, z) }));
const regions = [
  { id: 'camp', name: 'A7 西侧营地', height: 0, center: point(0, 0, 40), spawn: point(0, 0, 44), rally: point(0, 0, 35), flag: point(0, 0, 38) },
  { id: 'farm', name: 'A7 东侧林荫道', height: 3, center: point(-13, 3, 10), spawn: point(-13, 3, 15), rally: point(-13, 3, 13), flag: point(-13, 3, 4) },
  { id: 'water', name: 'A6 东侧路口', height: 7, center: point(12, 7, -17), spawn: point(12, 7, -12), rally: point(12, 7, -14), flag: point(12, 7, -23) },
  { id: 'fort', name: 'A4 西侧核心阵地', height: 12, center: point(-4, 12, -44), spawn: point(-4, 12, -39), rally: point(-4, 12, -40), flag: point(-4, 12, -49) }
].map(region => ({ ...region, height: region.flag.y, capture: region.flag, graveSlots: graveSlots.filter(slot => slot.regionId === region.id) }));
const surfaces = [
  platform('camp-ground', 'camp', 0, -12, 7, 30, 51),
  platform('farm-ground', 'farm', 3, -25, -2, 2, 18),
  platform('water-ground', 'water', 7, 1, 24, -25, -9),
  platform('fort-ground', 'fort', 12, -16, 8, -53, -37),
  ramp('camp-farm-main', 'farm', point(-8, 0, 30), point(-17, 3, 18), 4.2),
  ramp('farm-water-main', 'water', point(-2, 3, 3), point(5, 7, -9), 4.2, 'bridge'),
  ramp('water-fort-main', 'fort', point(9, 7, -25), point(-6, 12, -37), 4.2)
];
const spawnSlots = [];
function defender(regionId, kind, x, y, z, type = 'shooter', key = true) {
  const id = `${regionId}-${kind}-${spawnSlots.filter(slot => slot.regionId === regionId && slot.kind === kind).length + 1}`;
  spawnSlots.push({ id, regionId, key, kind, ...point(x, y, z), type });
}
for (const x of [-21, -15, -9, -4]) defender('farm', 'shooter', x, 3, 9);
for (const [x, z] of [[4, -17], [9, -20], [14, -17], [19, -20], [22, -16], [5, -23]]) defender('water', 'shooter', x, 7, z, x === 9 || x === 19 ? 'frost' : 'shooter');
defender('water', 'control', 9, 7, -23, 'sun');
defender('water', 'control', 18, 7, -23, 'sun');
for (const [x, z] of [[-13, -40], [-6, -40], [3, -40], [-11, -44], [1, -44], [-13, -49], [-7, -47], [4, -49]]) defender('fort', 'shooter', x, 12, z, z < -44 ? 'repeater' : x < -8 ? 'frost' : 'shooter');
const gateGroups = [], chokeRocks = [], trapBands = [], sentrySupports = [];
const roads = surfaces.filter(surface => surface.kind !== 'platform');
const rowFractions = { farm: [.6], water: [.34, .72], fort: [.27, .53, .79] };
export function roadPoint(road, t, across = 0) {
  const dx = road.to.x - road.from.x, dz = road.to.z - road.from.z;
  const x = road.from.x + dx*t - dz/road.length*across;
  const z = road.from.z + dz*t + dx/road.length*across;
  return {x,y:districtHeight(x,z),z};
}
const onRoad = roadPoint;
for (const [routeIndex, road] of roads.entries()) {
  for (const [rowIndex, t] of rowFractions[road.regionId].entries()) {
    const id = `${road.regionId}-gate-row-${rowIndex + 1}`, center = onRoad(road, t);
    const yaw = Math.atan2(road.from.x - road.to.x, road.from.z - road.to.z);
    gateGroups.push({ id, regionId: road.regionId, roadId: road.id, rowIndex: rowIndex + 1, gateOrder: rowIndex + 1,
      routeIndex: routeIndex + 1, t, width: road.width, yaw, ...center });
    for (const [acrossIndex, across] of [-1.3, 0, 1.3].entries()) {
      spawnSlots.push({ id: `${id}-${acrossIndex + 1}`, regionId: road.regionId, kind: 'gate', type: 'wall', key: true,
        gateGroup: id, gateOrder: rowIndex + 1, rowIndex: rowIndex + 1, acrossIndex, routeIndex: routeIndex + 1,
        gateWidth: road.width, roadId: road.id, radius: .86, yaw, ...onRoad(road, t, across) });
    }
    for (const side of [-1, 1]) chokeRocks.push({ id: `${id}-rock-${side}`, kind: 'rock', regionId: road.regionId,
      radius: 1, height: 2.6, supportBase: -3, ...onRoad(road, t, side * 3.1) });
  }
  const bands = [{ id: `${road.regionId}-approach-trap`, t: .08 }, ...gateGroups.filter(row => row.roadId === road.id).map(row => ({
    id: `${row.id}-trap`, t: row.t - 2 / road.length, gateGroup: row.id
  }))];
  const yaw = Math.atan2(road.to.x - road.from.x, road.to.z - road.from.z);
  for (const band of bands) {
    const groundPitch = -Math.atan2(onRoad(road,band.t+.01).y - onRoad(road,band.t-.01).y, road.length*.02);
    trapBands.push({ ...band, regionId: road.regionId, roadId: road.id, width: road.width, depth: 1.3, yaw, ...onRoad(road, band.t) });
    for (const [acrossIndex, across] of [-1.3, 0, 1.3].entries()) spawnSlots.push({
      id: `${band.id}-${acrossIndex + 1}`, trapBandId: band.id, gateGroup: band.gateGroup,
      regionId: road.regionId, kind: 'hazard', type: 'spikes', key: false,
      roadId: road.id, surfaceId: road.id, routeIndex: routeIndex + 1, acrossIndex,
      hazardHalfWidth: .8, hazardHalfDepth: .65, hazardYaw: yaw, yaw, groundPitch,
      visualScaleX: 1.6 / 1.3, visualScaleZ: 1 / Math.cos(groundPitch),
      ...onRoad(road, band.t, across), groundY: onRoad(road, band.t).y
    });
  }
}
// A plant's physical wooden support is not a second playable branch. Its melee approach
// stays on the existing road, and its muzzle clears this row without looking through nuts.
for (const row of gateGroups) {
  const road = roads.find(road => road.id === row.roadId), t = row.t + 2 / road.length;
  const side = row.rowIndex % 2 ? 1 : -1, across = side * 2.45;
  const center = onRoad(road, t, across), groundHeight = center.y, height = groundHeight + .7;
  const support = { id: `${row.id}-sentry-support`, kind: 'support', walkable: false, regionId: row.regionId,
    roadId: road.id, t, across, width: .65, depth: 1.25, height, groundHeight, ...center, y: height };
  const dx = (road.to.x - road.from.x) / road.length, dz = (road.to.z - road.from.z) / road.length;
  support.polygon = [[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b]) => [center.x - dz * a * support.width / 2 + dx * b * support.depth / 2, center.z + dx * a * support.width / 2 + dz * b * support.depth / 2]);
  sentrySupports.push(support); surfaces.push(support);
  const navApproach = { ...onRoad(road, t, side * 1.6), roadId: road.id, t, across: side * 1.6, surfaceId: road.id, regionId: road.regionId };
  Object.assign(spawnSlots.find(slot => slot.id === `${row.regionId}-shooter-${row.rowIndex}`), center, { y: height,
    supportId: support.id, surfaceId: support.id, roadId: road.id, sentry: true, navApproach, watchedGateGroup: row.id });
}
// A single chain through the actual road portals; there are no ledges or flank shortcuts.
const nodes = [], edges = [];
function routeNode(id, regionId, position, surfaceId) {
  const node = { id, regionId, surfaceId, ...position };
  if (nodes.length) edges.push([nodes[nodes.length - 1].id, id]);
  nodes.push(node);
}
routeNode('camp-center', 'camp', point(0, 0, 40), 'camp-ground');
routeNode('camp-main', 'camp', roads[0].from, 'camp-ground');
for (const road of roads) {
  for (const row of gateGroups.filter(group => group.roadId === road.id)) {
    routeNode(`${row.id}-before`, road.regionId, onRoad(road, row.t - .1), road.id);
    routeNode(`${row.id}-after`, road.regionId, onRoad(road, row.t + .1), road.id);
  }
  routeNode(`${road.regionId}-main`, road.regionId, road.to, `${road.regionId}-ground`);
  const center = road.regionId === 'farm' ? point(-13, 3, 12) : road.regionId === 'water' ? point(12, 7, -15) : point(-4, 12, -43);
  routeNode(`${road.regionId}-center`, road.regionId, center, `${road.regionId}-ground`);
  const next = roads[roads.indexOf(road) + 1];
  if (next) routeNode(`${road.regionId}-exit`, road.regionId, next.from, `${road.regionId}-ground`);
}
routeNode('fort-core', 'fort', point(-4, 12, -49), 'fort-ground');
const obstacles = [...chokeRocks];
for (const support of sentrySupports) for (const [index, [x,z]] of support.polygon.entries()) obstacles.push({
  id: `${support.id}-post-${index}`, kind: 'support-post', renderedBySupport: true, regionId: support.regionId,
  x, y: -3, z, radius: .1, height: support.height + 2.9
});
export const MOUNTAIN_MAP = {
  worldScale: WORLD_SCALE,
  bounds: { minX: -32 * WORLD_SCALE, maxX: 32 * WORLD_SCALE, minZ: -58 * WORLD_SCALE, maxZ: 54 * WORLD_SCALE, width: 64 * WORLD_SCALE, height: 112 * WORLD_SCALE },
  regions, surfaces, roads, graveSlots, spawnSlots, obstacles, gateGroups, trapBands, sentrySupports,
  graph: { nodes, edges }, connections: edges,
  spawn: point(0, 0, 44), base: { ...point(-4, 12, -49), radius: 2.1, hp: 3 }, core: point(-4, 12, -49),
  river: null
};

// The first raid teaches one action at a time on a single, level lawn.
const tutorialPoint = (x, z) => ({ x, y: districtHeight(x,z), z });
const tutorialGraveSlots = [-3, 0, 3].map((x, index) => ({
  id: `camp-${index + 1}`, slotId: `camp-${index + 1}`, regionId: 'camp', ...tutorialPoint(x, 7)
}));
const tutorialRegions = [
  { id: 'camp', name: 'A6 教学营地', height: 0, center: tutorialPoint(0, 8), spawn: tutorialPoint(0, 9), rally: tutorialPoint(0, 5), flag: tutorialPoint(-8, 10) },
  { id: 'farm', name: 'A6 射手练习场', height: 0, center: tutorialPoint(0, -4), spawn: tutorialPoint(0, -2), rally: tutorialPoint(0, -6), flag: tutorialPoint(0, -9) }
].map(region => ({ ...region, height: region.flag.y, capture: region.flag, graveSlots: tutorialGraveSlots.filter(slot => slot.regionId === region.id) }));
const tutorialSurfaces = [
  ['camp-ground', 'camp', 0, 14], ['farm-ground', 'farm', -14, 0]
].map(([id, regionId, minZ, maxZ]) => ({
  id, regionId, kind: 'platform', height: 0, minX: -9, maxX: 9, minZ, maxZ,
  polygon: [[-9, minZ], [9, minZ], [9, maxZ], [-9, maxZ]]
}));
const tutorialNodes = [
  { id: 'camp-center', regionId: 'camp', surfaceId: 'camp-ground', ...tutorialPoint(0, 9) },
  { id: 'camp-main', regionId: 'camp', surfaceId: 'camp-ground', ...tutorialPoint(0, 2) },
  { id: 'farm-main', regionId: 'farm', surfaceId: 'farm-ground', ...tutorialPoint(0, -2) },
  { id: 'farm-center', regionId: 'farm', surfaceId: 'farm-ground', ...tutorialPoint(0, -6) },
  { id: 'farm-flag', regionId: 'farm', surfaceId: 'farm-ground', ...tutorialPoint(0, -9) }
];
const tutorialEdges = tutorialNodes.slice(1).map((node, index) => [tutorialNodes[index].id, node.id]);
export const TUTORIAL_MAP = {
  worldScale: 1, tutorial: true, stages: ['farm'], regionStates: { camp: 'owned', farm: 'contested' },
  bounds: { minX: -9, maxX: 9, minZ: -14, maxZ: 14, width: 18, height: 28 },
  regions: tutorialRegions, surfaces: tutorialSurfaces, roads: [], graveSlots: tutorialGraveSlots,
  spawnSlots: [[-4, -2], [0, -5], [4, -2]].map(([x, z], index) => ({
    id: `farm-shooter-${index + 1}`, regionId: 'farm', kind: 'shooter', type: 'shooter', key: true,
    surfaceId: 'farm-ground', ...tutorialPoint(x, z)
  })),
  obstacles: [], gateGroups: [], trapBands: [], sentrySupports: [],
  graph: { nodes: tutorialNodes, edges: tutorialEdges }, connections: tutorialEdges,
  spawn: tutorialPoint(0, 9), base: { ...tutorialPoint(0, -9), radius: 2.1, hp: 3 }, core: tutorialPoint(0, -9),
  river: null
};

const EPS = 1e-6;
const open = (game, regionId) => game?.regionStates?.[regionId] !== 'locked';
function inside(surface, x, z, padding = 0, map = MOUNTAIN_MAP) {
  if (surface.kind === 'platform') return x >= surface.minX + padding - EPS && x <= surface.maxX - padding + EPS && z >= surface.minZ + padding - EPS && z <= surface.maxZ - padding + EPS;
  if (surface.kind === 'support') {
    const road = map.roads.find(road => road.id === surface.roadId), dx = (road.to.x - road.from.x) / road.length, dz = (road.to.z - road.from.z) / road.length;
    return Math.abs((x - surface.x) * -dz + (z - surface.z) * dx) <= surface.width / 2 - padding + EPS &&
      Math.abs((x - surface.x) * dx + (z - surface.z) * dz) <= surface.depth / 2 - padding + EPS;
  }
  const dx = surface.to.x - surface.from.x, dz = surface.to.z - surface.from.z;
  const along = ((x - surface.from.x) * dx + (z - surface.from.z) * dz) / surface.length;
  const across = Math.abs((x - surface.from.x) * -dz + (z - surface.from.z) * dx) / surface.length;
  return along >= -EPS && along <= surface.length + (surface.landingLength || 0) + EPS && across <= surface.width / 2 - padding + EPS;
}
function heightAt(surface, x, z) {
  return surface.kind === 'support' ? surface.height : districtHeight(x,z);
}

// Trace the outside of the joined floors, leaving shared edges and road mouths open.
export function perimeterRuns(map) {
  const floors = map.surfaces.filter(surface => surface.kind === 'platform');
  for (const road of map.roads) {
    // Carry both sides into the adjoining grounds to leave the full opening on angled approaches.
    const overlap = road.landingLength / road.length;
    const from = roadPoint(road, -overlap), to = roadPoint(road, 1 + overlap);
    floors.push({ ...ramp(road.id, road.regionId, from, to, road.width, road.kind), landingLength: 0 });
  }
  const runs = [];
  for (const floor of floors) {
    const corners = floor.polygon;
    for (let edge = 0; edge < corners.length; edge++) {
      // Road ends are portals.
      if (floor.kind !== 'platform' && edge % 2 === 1) continue;
      const [ax, az] = corners[edge], [bx, bz] = corners[(edge + 1) % corners.length];
      const steps = Math.ceil(Math.hypot(bx - ax, bz - az) / .12);
      const at = t => [ax + (bx - ax) * t, az + (bz - az) * t];
      let start = null;
      for (let i = 0; i <= steps; i++) {
        const [x, z] = at((i + .5) / steps);
        const exposed = i < steps && !floors.some(other => other !== floor && inside(other, x, z));
        if (exposed && start === null) start = at(i / steps);
        if (!exposed && start !== null) {
          runs.push([start, at(i / steps)]);
          start = null;
        }
      }
    }
  }
  return runs;
}
function acrossDistance(surface, x, z) {
  if (!surface || surface.kind === 'platform') return 0;
  return Math.abs((x - surface.from.x) * -(surface.to.z - surface.from.z) + (z - surface.from.z) * (surface.to.x - surface.from.x)) / surface.length;
}
export function sampleSurface(x, z, surfaceId, map = MOUNTAIN_MAP) {
  const support = map.sentrySupports.find(surface => surface.id === surfaceId && inside(surface, x, z, 0, map));
  if (support) return { x, z, y: support.height, groundY: support.height, surfaceId: support.id, regionId: support.regionId, walkable: false };
  let chosen = null;
  for (const surface of map.surfaces) {
    if (surface.walkable === false) continue;
    if (!inside(surface, x, z, 0, map)) continue;
    const height = heightAt(surface, x, z), bestHeight = chosen ? heightAt(chosen, x, z) : -Infinity;
    // Old ramp ownership must not keep feet below a real terrace at a portal overlap.
    const equal = Math.abs(height - bestHeight) <= EPS;
    if (height > bestHeight + EPS || equal && surface.kind === 'platform' && chosen?.kind !== 'platform' ||
      equal && surface.kind === chosen?.kind && surface.id === surfaceId) chosen = surface;
  }
  if (!chosen) return null;
  const y = heightAt(chosen, x, z);
  return { x, z, y, groundY: y, surfaceId: chosen.id, regionId: chosen.regionId };
}
export function actorInRegionCombatArea(actor, regionId, map = MOUNTAIN_MAP) {
  if (!actor || !Number.isFinite(actor.x) || !Number.isFinite(actor.y) || !Number.isFinite(actor.z)) return false;
  const ground = sampleSurface(actor.x, actor.z, undefined, map);
  if (!ground || Math.abs(actor.y - ground.y) > .25) return false;
  // Test the real footprint, including the bridge entrance where the previous
  // plateau can still own the sampled surface at the shared boundary.
  return map.surfaces.some(surface => surface.walkable !== false && surface.regionId === regionId &&
    inside(surface, actor.x, actor.z, 0, map) && Math.abs(heightAt(surface, actor.x, actor.z) - ground.y) <= EPS);
}
function circleBox(x, z, radius, box) {
  const px = Math.max(box.x - box.width / 2, Math.min(box.x + box.width / 2, x));
  const pz = Math.max(box.z - box.depth / 2, Math.min(box.z + box.depth / 2, z));
  return Math.hypot(x - px, z - pz) < radius;
}
function blockedByObjects(game, entity, x, y, z) {
  const radius = entity.radius || .45;
  for (const obstacle of (game?.map || MOUNTAIN_MAP).obstacles) {
    if (y > obstacle.y + obstacle.height || y + 1.8 < (obstacle.supportBase ?? obstacle.y)) continue;
    if (obstacle.width ? circleBox(x, z, radius, obstacle) : Math.hypot(x - obstacle.x, z - obstacle.z) < radius + obstacle.radius) return true;
  }
  for (const plant of game?.plants || []) {
    if (!(plant.hp > 0) || plant.blocking === false || plant.type === 'spikes' || plant.type === 'mine') continue;
    if (Math.abs((plant.y || 0) - y) > 1.5) continue;
    if (Math.hypot(x - plant.x, z - plant.z) < radius + (plant.radius || .7) - .025) return true;
  }
  return false;
}
function tryPosition(game, entity, x, z) {
  const map = game?.map || MOUNTAIN_MAP;
  const current = sampleSurface(entity.x, entity.z, entity.surfaceId, map);
  let candidate = sampleSurface(x, z, entity.surfaceId, map);
  if (!candidate || candidate.walkable === false || !open(game, candidate.regionId)) return false;
  const currentY = entity.y ?? current?.y ?? candidate.y;
  const shape = map.surfaces.find(surface => surface.id === candidate.surfaceId);
  if (shape.kind !== 'platform' && !inside(shape, x, z, (entity.radius || .45) + .035, map)) {
    // Existing saved positions at an edge may move inward, but never farther over the cliff.
    const currentShape = map.surfaces.find(surface => surface.id === current?.surfaceId);
    if (currentShape !== shape || acrossDistance(shape, x, z) >= acrossDistance(shape, entity.x, entity.z) - EPS) return false;
  }
  // Small substeps admit ramps but reject a lateral snap onto a cliff top.
  if (Math.abs(candidate.y - currentY) > .55) return false;
  if (blockedByObjects(game, entity, x, candidate.y, z)) return false;
  entity.x = x; entity.y = candidate.y; entity.z = z; entity.surfaceId = candidate.surfaceId; entity.regionId = candidate.regionId;
  return true;
}
export function moveActor(game, entity, dx, dz) {
  const startX = entity.x, startZ = entity.z;
  const steps = Math.max(1, Math.ceil(Math.hypot(dx, dz) / .12));
  let blocked = false;
  for (let i = 0; i < steps; i++) {
    const sx = dx / steps, sz = dz / steps;
    if (!tryPosition(game, entity, entity.x + sx, entity.z + sz)) {
      blocked = true;
      if (Math.abs(sx) > EPS) tryPosition(game, entity, entity.x + sx, entity.z);
      if (Math.abs(sz) > EPS) tryPosition(game, entity, entity.x, entity.z + sz);
    }
  }
  return { moved: Math.hypot(entity.x - startX, entity.z - startZ) > EPS, blocked, surfaceId: entity.surfaceId, x: entity.x, y: entity.y, z: entity.z };
}
function segmentNavigable(game, from, to, skipPlants = false, radius = .36) {
  const map = game?.map || MOUNTAIN_MAP;
  const steps = Math.max(1, Math.ceil(Math.hypot(to.x - from.x, to.z - from.z) / .12));
  let surfaceId = from.surfaceId, lastY = from.y ?? sampleSurface(from.x, from.z, undefined, map)?.y;
  let lastX = from.x, lastZ = from.z;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps, x = from.x + (to.x - from.x) * t, z = from.z + (to.z - from.z) * t;
    const surface = sampleSurface(x, z, surfaceId, map);
    if (!surface || !open(game, surface.regionId) || Math.abs(surface.y - lastY) > .65) return false;
    const shape = map.surfaces.find(candidate => candidate.id === surface.surfaceId);
    if (i > 0 && shape.kind !== 'platform' && !inside(shape, x, z, radius + .035, map)) {
      if (surface.surfaceId !== surfaceId || acrossDistance(shape, x, z) >= acrossDistance(shape, lastX, lastZ) - EPS) return false;
    }
    if (blockedByObjects(skipPlants ? { map, plants: [] } : game, { radius: radius + (i === 0 ? 0 : .035) }, x, surface.y, z)) return false;
    surfaceId = surface.surfaceId; lastY = surface.y;
    lastX = x; lastZ = z;
  }
  return true;
}
const mapNavigation = new WeakMap();
export function findPath(game, from, to) {
  const map = game?.map || MOUNTAIN_MAP;
  const { nodes, edges } = map.graph;
  if (!mapNavigation.has(map)) mapNavigation.set(map, {
    edgeClearance: new Map(), nodesById: new Map(nodes.map(node => [node.id, node]))
  });
  const { edgeClearance, nodesById } = mapNavigation.get(map);
  if (to.navApproach) {
    const approach = to.navApproach, road = map.roads.find(road => road.id === approach.roadId);
    if (road) {
      const across = Math.sign(approach.across) * Math.min(Math.abs(approach.across), road.width / 2 - (from.radius || .36) - .045);
      to = { ...onRoad(road, approach.t, across), surfaceId: road.id, regionId: road.regionId };
    }
  }
  const startSurface = sampleSurface(from.x, from.z, from.surfaceId, map), goalSurface = sampleSurface(to.x, to.z, to.surfaceId, map);
  if (!startSurface || !goalSurface || !open(game, goalSurface.regionId)) return [];
  const radius = from.radius || .36;
  const end = { ...to, y: goalSurface.y, surfaceId: goalSurface.surfaceId, regionId: goalSurface.regionId };
  if (segmentNavigable(game, from, end, true, radius)) return [end];
  const eligible = nodes.filter(node => open(game, node.regionId));
  const startNodes = eligible.filter(node => node.regionId === startSurface.regionId && segmentNavigable(game, from, node, true, radius));
  const endNodes = eligible.filter(node => node.regionId === goalSurface.regionId && segmentNavigable(game, node, end, true, radius));
  const costs = new Map(startNodes.map(node => [node.id, Math.hypot(node.x - from.x, node.z - from.z)])), previous = new Map();
  const pending = new Set(eligible.map(node => node.id));
  while (pending.size) {
    let id = null, cost = Infinity;
    for (const candidate of pending) if ((costs.get(candidate) ?? Infinity) < cost) { id = candidate; cost = costs.get(candidate); }
    if (!id) break;
    pending.delete(id);
    const node = nodesById.get(id);
    for (const edge of edges) {
      const nextId = edge[0] === id ? edge[1] : edge[1] === id ? edge[0] : null;
      if (!nextId || !pending.has(nextId)) continue;
      const next = nodesById.get(nextId), key = `${[id, nextId].sort().join('|')}|${radius.toFixed(3)}`;
      if (!edgeClearance.has(key)) edgeClearance.set(key, segmentNavigable({ map, plants: [] }, node, next, true, radius));
      if (!edgeClearance.get(key)) continue;
      const total = cost + Math.hypot(next.x - node.x, next.z - node.z);
      if (total < (costs.get(nextId) ?? Infinity)) { costs.set(nextId, total); previous.set(nextId, id); }
    }
  }
  let final = null, best = Infinity;
  for (const node of endNodes) {
    const cost = (costs.get(node.id) ?? Infinity) + Math.hypot(end.x - node.x, end.z - node.z);
    if (cost < best) { final = node.id; best = cost; }
  }
  if (!final) return [];
  const path = [];
  for (let id = final; id; id = previous.get(id)) path.unshift({ ...nodesById.get(id) });
  path.push(end);
  // A group can straddle a portal without every member touching its centre.
  // Start with the furthest consecutive waypoint this unit can already walk to.
  while (path.length > 1 && segmentNavigable(game, from, path[1], true, radius)) path.shift();
  return path;
}
function rayBox(from, to, box) {
  let near = 0, far = 1;
  for (const [axis, min, max] of [['x', box.minX, box.maxX], ['y', box.minY, box.maxY], ['z', box.minZ, box.maxZ]]) {
    const delta = to[axis] - from[axis];
    if (Math.abs(delta) < EPS) { if (from[axis] < min || from[axis] > max) return null; continue; }
    let a = (min - from[axis]) / delta, b = (max - from[axis]) / delta;
    if (a > b) [a, b] = [b, a];
    near = Math.max(near, a); far = Math.min(far, b);
    if (near > far) return null;
  }
  return near;
}
function rayCylinder(from, to, obstacle) {
  const dx = to.x - from.x, dz = to.z - from.z, px = from.x - obstacle.x, pz = from.z - obstacle.z;
  const a = dx * dx + dz * dz, b = 2 * (px * dx + pz * dz), c = px * px + pz * pz - obstacle.radius ** 2;
  let near = 0, far = 1;
  if (a < EPS) { if (c > 0) return null; }
  else {
    const discriminant = b * b - 4 * a * c;
    if (discriminant < 0) return null;
    const root = Math.sqrt(discriminant);
    near = Math.max(near, (-b - root) / (2 * a)); far = Math.min(far, (-b + root) / (2 * a));
  }
  const dy = to.y - from.y, min = obstacle.supportBase ?? obstacle.y, max = obstacle.y + obstacle.height;
  if (Math.abs(dy) < EPS) { if (from.y < min || from.y > max) return null; }
  else {
    const ta = (min - from.y) / dy, tb = (max - from.y) / dy;
    near = Math.max(near, Math.min(ta, tb)); far = Math.min(far, Math.max(ta, tb));
  }
  return near <= far ? near : null;
}
export function raycastWorld(game, from, to) {
  const map = game?.map || MOUNTAIN_MAP;
  let nearest = null;
  for (const obstacle of map.obstacles) {
    const halfX = obstacle.width ? obstacle.width / 2 : obstacle.radius, halfZ = obstacle.depth ? obstacle.depth / 2 : obstacle.radius;
    const t = obstacle.width ? rayBox(from, to, { minX: obstacle.x - halfX, maxX: obstacle.x + halfX, minY: obstacle.supportBase ?? obstacle.y, maxY: obstacle.y + obstacle.height, minZ: obstacle.z - halfZ, maxZ: obstacle.z + halfZ }) : rayCylinder(from, to, obstacle);
    if (t !== null && (nearest === null || t < nearest)) nearest = t;
  }
  // Ground heights also describe the solid cliff below every terrace and ramp.
  const length = Math.hypot(to.x - from.x, to.y - from.y, to.z - from.z), steps = Math.max(1, Math.ceil(length / .2));
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    if (nearest !== null && t >= nearest) break;
    const x = from.x + (to.x - from.x) * t, y = from.y + (to.y - from.y) * t, z = from.z + (to.z - from.z) * t;
    const solid = map.surfaces.some(surface => {
      if (!inside(surface, x, z, 0, map)) return false;
      const top = heightAt(surface, x, z);
      return y < top + .025 && y > (surface.kind === 'bridge' ? top - .26 : surface.kind === 'support' ? top - .16 : -3);
    });
    if (solid) { nearest = t; break; }
  }
  return nearest;
}
export const hasLineOfSight = (game, from, to) => raycastWorld(game, from, to) === null;
