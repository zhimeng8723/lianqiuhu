import { createDistrictGrid } from '../world/district-map.js';
import { Vector3 } from 'three';
import { DISTRICTS, LAMPS, PLANET_RADIUS, INTERACTION_DISTANCE, STARTER_CANDLE } from './config.js';
import { isAvailable } from './state.js';
import { getExplorationStep } from './exploration.js';
import { getRequiredPuzzleObjective } from './puzzles.js';
import { EXPLORATION_POINTS } from './exploration-config.js';
import { PUZZLE_POINTS, PUZZLE_DISTRICTS } from './puzzle-config.js';
import { arcDistance, dir, slerp, sphereTangent } from '../sphere.js';
import { collidesOnSphere } from '../collision.js';

const R = PLANET_RADIUS, CLEARANCE = .35, SAMPLE = .25;
const districts = new Map(DISTRICTS.map(district => [district.id, district.name]));
const definitions = LAMPS.map(lamp => ({ ...lamp, normal: dir(lamp.lat, lamp.lon) }));
const explorationPoints = new Map(EXPLORATION_POINTS.map(point => [point.id, { ...point, normal: dir(point.lat, point.lon) }]));
explorationPoints.set(STARTER_CANDLE.id, { ...STARTER_CANDLE, normal: dir(STARTER_CANDLE.lat, STARTER_CANDLE.lon) });
const puzzlePoints = new Map(PUZZLE_POINTS.map(point => [point.id, { ...point, normal: dir(point.lat, point.lon) }]));
const puzzleDistricts = new Map(PUZZLE_DISTRICTS.map(district => [district.id, district.name]));
const stepKey = step => step ? `${step.kind || ''}:${step.stageId || step.id}:${step.pointId || step.id}` : '';

class MinHeap {
  values = [];
  push(item) {
    let index = this.values.length; this.values.push(item);
    while (index) {
      const parent = (index - 1) >> 1;
      if (this.values[parent].cost <= item.cost) break;
      this.values[index] = this.values[parent]; index = parent;
    }
    this.values[index] = item;
  }
  pop() {
    const first = this.values[0], last = this.values.pop();
    if (this.values.length) {
      let index = 0;
      while (index * 2 + 1 < this.values.length) {
        let child = index * 2 + 1;
        if (child + 1 < this.values.length && this.values[child + 1].cost < this.values[child].cost) child++;
        if (this.values[child].cost >= last.cost) break;
        this.values[index] = this.values[child]; index = child;
      }
      this.values[index] = last;
    }
    return first;
  }
}

/** Find an unobstructed walking route, rather than an arrow through the planet or a house. */
export function createGuidance(footprints = [], options = {}) {
  let grid, target = null, route = [], routeIndex = 1, blocked = false, lastPlan = null, lastCheck = null;
  let revision, selectedStep = '';
  const edgeCache = new Map();
  const blockedAt = normal => collidesOnSphere(normal, footprints, CLEARANCE, R);
  function clear(a, b, margin = CLEARANCE) {
    const pieces = Math.max(1, Math.ceil(arcDistance(a, b, R) / SAMPLE));
    // Start may be inside the conservative margin after a player brushes a wall.
    for (let i = 1; i <= pieces; i++) if (collidesOnSphere(slerp(a, b, i / pieces), footprints, margin, R)) return false;
    return true;
  }
  function buildGrid() {
    return grid ??= createDistrictGrid(blockedAt);
  }
  function closestStart(start, nodes, open) {
    // Examine the closest clear candidates first; a nearest node across a wall is not a valid start.
    const nearby = [];
    for (let id = 0; id < nodes.length; id++) {
      if (!open[id]) continue;
      const distance = start.distanceToSquared(nodes[id]);
      if (nearby.length === 24 && distance >= nearby[23].distance) continue;
      const candidate = { id, distance };
      const index = nearby.findIndex(item => item.distance > distance);
      if (index < 0) nearby.push(candidate); else nearby.splice(index, 0, candidate);
      if (nearby.length > 24) nearby.pop();
    }
    return nearby.find(item => clear(start, nodes[item.id]))?.id ?? -1;
  }
  function edgeClear(a, b, nodes) {
    const key = Math.min(a, b) * nodes.length + Math.max(a, b);
    if (!edgeCache.has(key)) edgeCache.set(key, clear(nodes[a], nodes[b]));
    return edgeCache.get(key);
  }
  function smooth(points) {
    const result = [points[0]];
    let index = 0;
    while (index < points.length - 1) {
      let next = points.length - 1;
      while (next > index + 1 && !clear(points[index], points[next])) next--;
      result.push(points[next]); index = next;
    }
    return result;
  }
  function plan(start, destination) {
    if (clear(start, destination)) return [start.clone(), destination.clone()];
    const { nodes, open, adjacent } = buildGrid();
    const startId = closestStart(start, nodes, open);
    if (startId < 0) return null;
    const best = new Float64Array(nodes.length).fill(Infinity), previous = new Int32Array(nodes.length).fill(-1), heap = new MinHeap();
    best[startId] = 0; heap.push({ id: startId, walked: 0, cost: Math.max(0, arcDistance(nodes[startId], destination, R) - 1.7) });
    let reached = -1;
    while (heap.values.length) {
      const current = heap.pop();
      if (current.walked > best[current.id] + 1e-7) continue;
      if (arcDistance(nodes[current.id], destination, R) <= 1.7 && clear(nodes[current.id], destination, .03)) { reached = current.id; break; }
      for (const next of adjacent(current.id)) {
        if (!open[next] || !edgeClear(current.id, next, nodes)) continue;
        const walked = current.walked + arcDistance(nodes[current.id], nodes[next], R);
        if (walked >= best[next] - 1e-8) continue;
        best[next] = walked; previous[next] = current.id;
        heap.push({ id: next, walked, cost: walked + Math.max(0, arcDistance(nodes[next], destination, R) - 1.7) });
      }
    }
    if (reached < 0) return null;
    // Interactions have reach. A lamp beside a fence need not have room for a whole player at its center.
    const points = clear(nodes[reached], destination) ? [destination.clone()] : [];
    while (reached >= 0) { points.push(nodes[reached]); reached = previous[reached]; }
    points.push(start.clone()); points.reverse();
    return smooth(points);
  }
  function assignRoute(start, path) {
    route = path || []; routeIndex = 1; blocked = !path;
    lastPlan = start.clone(); lastCheck = start.clone();
  }
  function interactionRoute(start, destination) {
    if (!blockedAt(destination)) return plan(start, destination);
    // A statue, mural or closed gate occupies its anchor. End on a clear
    // approach instead of asking the player to stand inside that object.
    const north = sphereTangent(destination, new Vector3(0, 1, 0));
    const east = new Vector3().crossVectors(north, destination).normalize();
    const approaches = [];
    for (const distance of [1.25, 1.65]) for (let i = 0; i < 16; i++) {
      const angle = i * Math.PI / 8;
      const direction = north.clone().multiplyScalar(Math.cos(angle)).addScaledVector(east, Math.sin(angle));
      const normal = destination.clone().multiplyScalar(Math.cos(distance / R)).addScaledVector(direction, Math.sin(distance / R));
      if (!blockedAt(normal)) approaches.push(normal);
    }
    approaches.sort((a, b) => arcDistance(start, a, R) - arcDistance(start, b, R));
    for (const approach of approaches) {
      const path = plan(start, approach);
      // A path may end at its last clear grid node rather than the requested
      // approach; that endpoint must still reach the actual mechanism.
      if (path && arcDistance(path.at(-1), destination, R) <= INTERACTION_DISTANCE) return path;
    }
    return null;
  }
  function choose(state, normal, step) {
    selectedStep = stepKey(step);
    if (step) {
      const pointId = step.pointId || step.id;
      const definition = definitions.find(lamp => lamp.id === pointId) || explorationPoints.get(pointId) || puzzlePoints.get(pointId);
      if (definition) {
        const isLamp = definitions.some(lamp => lamp.id === pointId);
        const isPuzzle = step.kind === 'puzzle';
        target = { ...definition, ...step, id: pointId, stageId: step.stageId || step.id, kind: isPuzzle ? 'puzzle' : isLamp ? 'lamp' : 'exploration',
          districtName: isPuzzle ? puzzleDistricts.get(step.district || definition.district) || step.district : ['tutorial', 'starter-candle'].includes(pointId) ? '樱花小路' : pointId === 'photo' ? '樱花住宅巷' : '双生樱林 · 隐藏小祠',
          coarse: step.coarse ?? !['tutorial', 'photo'].includes(pointId) };
        assignRoute(normal, interactionRoute(normal, target.normal));
        return;
      }
    }
    const candidates = definitions.filter(lamp => isAvailable(state, lamp.id));
    candidates.sort((a, b) => arcDistance(normal, a.normal, R) - arcDistance(normal, b.normal, R));
    for (const lamp of candidates) {
      const path = plan(normal, lamp.normal);
      if (path) { target = { ...lamp, kind: 'lamp', coarse: false }; assignRoute(normal, path); return; }
    }
    target = candidates[0] || null; assignRoute(normal, null);
  }
  function distanceFromSegment(point, a, b) {
    const plane = new Vector3().crossVectors(a, b);
    if (plane.lengthSq() < 1e-12) return Math.min(arcDistance(point, a, R), arcDistance(point, b, R));
    plane.normalize();
    const projected = point.clone().addScaledVector(plane, -point.dot(plane));
    if (projected.lengthSq() < 1e-12) return Math.min(arcDistance(point, a, R), arcDistance(point, b, R));
    projected.normalize(); if (projected.dot(point) < 0) projected.negate();
    if (arcDistance(a, projected, R) + arcDistance(projected, b, R) <= arcDistance(a, b, R) + 1e-5) return arcDistance(point, projected, R);
    return Math.min(arcDistance(point, a, R), arcDistance(point, b, R));
  }
  return {
    get targetId() { return target?.id ?? null; },
    invalidate() { grid = undefined; edgeCache.clear(); target = null; selectedStep = ''; },
    update(state, value, { revision: nextRevision = options.getRevision?.() ?? 0, objective } = {}) {
      const normal = value.clone().normalize();
      if (revision !== nextRevision) {
        revision = nextRevision; grid = undefined; edgeCache.clear(); target = null;
      }
      const step = objective === undefined ? getRequiredPuzzleObjective(state) || getExplorationStep(state) : objective;
      if (!target || stepKey(step) !== selectedStep || (!step && !isAvailable(state, target.id))) choose(state, normal, step);
      if (!target) return null;
      if (blocked) {
        if (arcDistance(lastPlan, normal, R) > 2) assignRoute(normal, interactionRoute(normal, target.normal));
      } else {
        const checkRoute = arcDistance(lastCheck, normal, R) > .3 || arcDistance(normal, route[routeIndex], R) < .55;
        if (checkRoute) {
          // Re-smooth from the player's current position. A player can pass a
          // corner without touching it; never send them back to that old point.
          for (let i = route.length - 1; i > routeIndex; i--) {
            if (clear(normal, route[i])) { routeIndex = i; break; }
          }
          lastCheck = normal.clone();
        }
        let deviation = Infinity;
        for (let i = Math.max(1, routeIndex); i < route.length; i++) deviation = Math.min(deviation, distanceFromSegment(normal, route[i - 1], route[i]));
        let replan = deviation > 2;
        if (!replan && checkRoute) replan = !clear(normal, route[routeIndex]);
        if (replan) assignRoute(normal, interactionRoute(normal, target.normal));
      }
      const remaining = blocked ? [] : [normal.clone(), ...route.slice(routeIndex).map(point => point.clone())];
      let distance = blocked ? arcDistance(normal, target.normal, R) : 0;
      for (let i = 1; i < remaining.length; i++) distance += arcDistance(remaining[i - 1], remaining[i], R);
      return { id: target.id, stageId: target.stageId, kind: target.kind, label: target.label,
        district: target.districtName || districts.get(target.district), distance,
        objective: target.objective, detail: target.objective, hint: target.hint, coarse: target.coarse,
        direction: sphereTangent(normal, blocked ? target.normal : route[routeIndex]), waypoints: remaining, blocked };
    },
  };
}
