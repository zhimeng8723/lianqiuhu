// Geometry shared by the camera ray, moving energy orbs and machine navigation.
import { lampLayout, maps } from './maps.js';
import { corePosition } from './weakness.js';

export const clamp = (v, a, b) => Math.max(a, Math.min(v, b));
export const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const solids = maps.map(map => [
  ...map.boxes, ...map.terminals.map(t => ({...t, w:1, d:.8, h:1.55}))
].map(b => ({x0:b.x-b.w/2, x1:b.x+b.w/2, z0:b.z-b.d/2, z1:b.z+b.d/2, h:b.h})));
// The housing remains after the lamp breaks. Only a player's shot collides
// with it, so it never blocks a machine's ground route or line of sight.
const shotSolids = maps.map(map => solids[map.id].concat(
  lampLayout(map).map(({x,y,z}) => ({x0:x-.41,x1:x+.41,z0:z-.78,z1:z+.78,y0:y-.07,h:y+.32}))
));

export function free(map, x, z, y, r) {
  if (Math.abs(x) > map.halfWidth-r || z < map.farZ+r || z > map.nearZ-r) return false;
  return !solids[map.id].some(b => y < b.h && x > b.x0-r && x < b.x1+r && z > b.z0-r && z < b.z1+r);
}

export function floor(map, a, r) {
  let top = 0;
  for (const b of solids[map.id]) {
    if (a.y >= b.h && a.x > b.x0-r && a.x < b.x1+r && a.z > b.z0-r && a.z < b.z1+r) top = Math.max(top,b.h);
  }
  return top;
}

export function move(map, a, dx, dz, radius, enemies, player) {
  function valid(x, z) {
    if (!free(map,x,z,a.y,radius)) return false;
    for (let i=0;i<=enemies.length;i++) {
      const b = i===enemies.length ? player : enemies[i];
      if (!b || a === b || b.y >= a.y+a.height || a.y >= b.y+b.height) continue;
      const d2 = (x-b.x)**2 + (z-b.z)**2;
      if (d2 < (radius+b.radius)**2 && d2 < (a.x-b.x)**2 + (a.z-b.z)**2) return false;
    }
    return true;
  }
  if (valid(a.x+dx,a.z)) a.x += dx;
  if (valid(a.x,a.z+dz)) a.z += dz;
}

// Return parameter t along origin + direction*t. The same test works with a
// normalized aim direction (metres), and an entire movement segment (0..1).
export function wall(map, x, y, z, dx, dy, dz, limit, includeLamps=false) {
  const ix = 1/(dx || 1e-12), iy = 1/(dy || 1e-12), iz = 1/(dz || 1e-12);
  if (dy < 0) limit = Math.min(limit,-y*iy);
  const boxes = includeLamps ? shotSolids[map.id] : solids[map.id];
  for (const b of boxes) {
    const enter = Math.max(((dx<0 ? b.x1 : b.x0)-x)*ix, ((dz<0 ? b.z1 : b.z0)-z)*iz, ((dy<0 ? b.h : b.y0 ?? 0)-y)*iy);
    if (enter >= limit) continue;
    const exit = Math.min(((dx<0 ? b.x0 : b.x1)-x)*ix, ((dz<0 ? b.z0 : b.z1)-z)*iz, ((dy<0 ? b.y0 ?? 0 : b.h)-y)*iy);
    if (exit >= Math.max(0,enter)) limit = Math.max(0,enter);
  }
  return limit;
}

export function actorHit(a, x, y, z, dx, dy, dz, padding=0) {
  // Scale the vertical axis into a sphere, including the orb's own radius.
  const radius = a.radius+padding, stretch = radius/(a.height*.5+padding);
  const ox = x-a.x, oy = (y-a.y-a.height*.5)*stretch, oz = z-a.z;
  dy *= stretch;
  const scale = dx*dx + dy*dy + dz*dz;
  const dot = ox*dx + oy*dy + oz*dz, c = ox*ox + oy*oy + oz*oz - radius*radius;
  if (c < 0) return 0;
  const disc = dot*dot - scale*c;
  return dot >= 0 || disc < 0 ? Infinity : (-dot - Math.sqrt(disc))/scale;
}

export function trace(map, player, enemies) {
  const {x, z, yaw, pitch} = player, y = player.y+1.65;
  const dx = -Math.sin(yaw)*Math.cos(pitch), dy = Math.sin(pitch), dz = -Math.cos(yaw)*Math.cos(pitch);
  const boundary = wall(map,x,y,z,dx,dy,dz,120,true);
  let length = boundary, enemy = null, core = false;
  for (const a of enemies) {
    const hit = actorHit(a,x,y,z,dx,dy,dz);
    const c = corePosition(a);
    const spot = c ? actorHit({...c,y:c.y-c.radius,height:c.radius*2},x,y,z,dx,dy,dz) : Infinity;
    const contact = Math.min(hit,spot);
    if (contact>=length) continue;
    length = contact;
    enemy = a;
    core = spot<boundary && spot<=hit+(a.kind==='boss' ? 4.5 : .13);
  }
  return {x:x+dx*length, y:y+dy*length, z:z+dz*length, enemy,core};
}

// A small flood field per body size. Rebuild only when the player changes
// grid cells. Machines can follow a corner even after losing line of sight.
const fields = new Map();
function field(map,radius,ground) {
  const key = map.id+'-'+radius+'-'+ground;
  if (fields.has(key)) return fields.get(key);
  const stride = 2*map.halfWidth+1, size = stride*(map.nearZ-map.farZ+1);
  const cells = new Array(size);
  for (let i=0;i<size;i++) {
    const x = i%stride-map.halfWidth, z = map.farZ+Math.floor(i/stride);
    if (free(map,x,z,ground,radius)) cells[i] = {x,z};
  }
  const result = {stride,cells,queue:new Int32Array(size),cost:new Int32Array(size),offsets:[-1,1,stride,-stride]};
  fields.set(key,result);
  return result;
}

export function waypoint(map, a, target) {
  const f = field(map,a.radius,a.kind==='drone'||a.kind==='wraith' ? 1.8 : 0);
  const index = p => Math.round(p.x)+map.halfWidth+(Math.round(p.z)-map.farZ)*f.stride;
  const {cells,queue,cost,offsets} = f;
  if (f.goal !== index(target)) {
    f.goal = index(target);
    cost.fill(-1);
    let tail = 0;
    // The target can stand on a crate or closer to a wall than this machine.
    for (let i=0;i<cells.length;i++) {
      const c = cells[i];
      if (!c || (c.x-Math.round(target.x))**2+(c.z-Math.round(target.z))**2 > 9) continue;
      cost[i] = 0;
      queue[tail++] = i;
    }
    for (let h=0;h<tail;h++) {
      const at = queue[h];
      for (const d of offsets) {
        if (!cells[at+d] || cost[at+d] !== -1) continue;
        cost[at+d] = cost[at]+1;
        queue[tail++] = at+d;
      }
    }
  }
  const here = index(a);
  let next = here;
  for (const d of offsets) {
    const n = here+d;
    if (!cells[n] || cost[n] < 0) continue;
    if (cost[next] < 0 || cost[n] < cost[next] || (cost[n] === cost[next] && distance(cells[n],target)<distance(cells[next],target))) next = n;
  }
  return next === here ? target : cells[next];
}
