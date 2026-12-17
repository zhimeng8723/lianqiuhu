import { maps } from './maps.js';
import { actorHit, clamp, distance, free, move, wall, waypoint } from './collision.js';
import { tickStatus } from './weakness.js';

export const hz = 60;
export const balance = {
  story:    {hull:.68, damage:.5,  tempo:.82, recovery:16},
  standard: {hull:1,   damage:.86, tempo:1,   recovery:10},
  extreme:  {hull:1.2, damage:1.3, tempo:1.2, recovery:7}
};

const bodies = {
  drone:{height:1.15,radius:.75, hp:84,   pace:4.6, range:11, wind:.68, delay:3.6, speed:10, damage:8},
  guard:{height:2.15,radius:.7,  hp:182,  pace:3.4, range:9,  wind:.86, delay:3.3, speed:13, damage:13},
  heavy:{height:3,   radius:1.15,hp:370,  pace:2.4, range:14, wind:1.2, delay:4.3, speed:10, damage:20},
  wraith:{height:1.15,radius:.75,hp:156,  pace:6.1, range:9,  wind:.58, delay:2.3, speed:14, damage:11},
  bastion:{height:3, radius:1.15,hp:490,  pace:3,   range:10, wind:1.05,delay:3.1, speed:14, damage:18},
  boss: {height:9,   radius:4.5, hp:5250, pace:0,   range:50, wind:.92, delay:2.15, speed:20, damage:23}
};

export function emit(g, type, pos, extra) {
  g.events.push({type,x:pos.x,y:pos.y ?? 0,z:pos.z,...extra});
}

const kinds = {d:'drone',g:'guard',h:'heavy',b:'boss',w:'wraith',a:'bastion'};
const flying = kind=>kind==='drone'||kind==='wraith';
function spawn(g, kind, x, z) {
  const map = maps[g.mapId], {radius,height,hp} = bodies[kind];
  const y = flying(kind) ? 2.2 : 0;
  // Expand from the desired formation slot. Avoid spawning in the player,
  // in geometry, or in a machine from the previous encounter.
  let sx,sz;
  for (let i=0;i<400;i++) {
    sx = x+Math.cos(i*2.4)*Math.sqrt(i);
    sz = z+Math.sin(i*2.4)*Math.sqrt(i);
    if (free(map,sx,sz,y,radius) && distance(g.player,{x:sx,z:sz}) > radius+6 &&
        !g.enemies.some(e => Math.hypot(sx-e.x,sz-e.z)<e.radius+radius+.5)) break;
  }
  const id = ++g.nextId, maxHp = Math.ceil(hp*balance[g.difficulty].hull);
  const a = {
    id,kind,radius,height,x:sx,y,z:sz,hp:maxHp,maxHp,
    yaw:Math.atan2(g.player.x-sx,g.player.z-sz),speed:0,windup:0,flash:0,
    phase:1,shield:false,cooldown:55+id*37%100,volley:0,stun:0,turn:id%2 ? 1 : -1,
    mark:0,pulses:0,broken:0,bound:0
  };
  g.enemies.push(a);
  return a;
}

export function spawnSquad(g, line, originZ, spread) {
  for (let i=0;i<line.length;i++) {
    const x = line.length === 1 ? 0 : (2*i/(line.length-1)-1)*spread;
    const z = originZ+(i%2 ? 2 : -2);
    spawn(g,kinds[line[i]],x,z);
  }
  emit(g,'wave',g.enemies.at(-1),{wave:g.wave});
}

export function spawnBoss(g) {
  const boss = spawn(g,'boss',0,-15);
  boss.shield = true;
  boss.y = -9;
  boss.cooldown = 120;
  return boss;
}

function steer(g, a, body, dist, canSee) {
  const map = maps[g.mapId], p = g.player;
  // Separate advance, orbit and retreat. Seek a route around cover when the
  // target disappears, instead of walking against a wall.
  const nav = !canSee || dist > body.range*1.2;
  const goal = nav ? waypoint(map,a,p) : p;
  const len = distance(a,goal) || 1;
  const dx = (goal.x-a.x)/len, dz = (goal.z-a.z)/len;
  const forward = nav ? 1 : clamp((dist-body.range)*.32,-.65,.6);
  const blink = a.kind==='wraith' && !a.bound && (g.worldTick+a.id*7)%126<16;
  const side = nav || a.kind==='bastion' ? 0 : a.turn*(blink ? 2.4 : flying(a.kind) ? .92 : .45);
  const stride = body.pace*(a.windup || a.bound ? .15 : 1)/hz;
  const oldX = a.x, oldZ = a.z;
  const others = g.enemies;
  move(map,a,(dx*forward-dz*side)*stride,(dz*forward+dx*side)*stride,a.radius,others,p);
  if (oldX===a.x && oldZ===a.z) {
    move(map,a,-dz*a.turn*stride,dx*a.turn*stride,a.radius,others,p);
    if (oldX===a.x && oldZ===a.z) a.turn *= -1;
  }
  if ((g.worldTick+a.id*23)%162===0) a.turn *= -1;
  a.speed = Math.min(1,Math.hypot(a.x-oldX,a.z-oldZ)*hz/body.pace);
}

function release(g, a, body) {
  const heavy = a.kind==='heavy'||a.kind==='bastion', boss = a.kind==='boss';
  const count = boss ? [0,3,5,5][a.phase] : a.kind==='bastion' ? 5 : heavy ? 3 : 1;
  const y = a.y+a.height*.55, {x,z} = a;
  const aim = Math.atan2(a.lockX-x,a.lockZ-z);
  const tilt = Math.atan2(a.lockY-y,Math.hypot(a.lockX-x,a.lockZ-z));
  const speed = body.speed*(boss && a.phase===3 ? 1.2 : 1);
  const damage = Math.round(body.damage*balance[g.difficulty].damage);
  const radius = boss ? .48 : heavy ? .24 : .16;
  for (let i=0;i<count;i++) {
    const yaw = aim+(i-(count-1)/2)*(boss ? .095 : .155);
    const vx = Math.sin(yaw)*speed*Math.cos(tilt), vz = Math.cos(yaw)*speed*Math.cos(tilt);
    g.projectiles.push({id:++g.nextId,source:a.id,kind:a.kind,x,y,z,vx,vy:Math.sin(tilt)*speed,vz,
      radius,damage,age:0,fromX:x,fromY:y,fromZ:z});
  }
  emit(g,'enemyShot',{x,y,z},{kind:a.kind,id:a.id});
  a.volley++;
  const gap = boss ? [0,1,.9,.8][a.phase] : 1;
  a.cooldown = Math.round(body.delay*gap*hz/balance[g.difficulty].tempo);
  a.windup = 0;
}

function updateMachine(g, a) {
  const body = bodies[a.kind], p = g.player, map = maps[g.mapId];
  const dist = distance(a,p);
  tickStatus(a);
  if (a.shove) {
    move(map,a,a.shoveX,a.shoveZ,a.radius,g.enemies,p);
    a.shove--;
  }
  if (flying(a.kind) && !a.bound) {
    const altitude = 2.38+.54*Math.sin(g.worldTime*1.78+a.id);
    if (free(map,a.x,a.z,altitude,a.radius)) a.y = altitude;
  }
  if (a.stun>0) { a.stun--; a.speed = 0; return; }
  const y = a.y+a.height*.55;
  const visible = wall(map,a.x,y,a.z,p.x-a.x,p.y+1.08-y,p.z-a.z,1)>=1;
  if (a.kind!=='boss') steer(g,a,body,dist,visible);
  if (!a.windup) {
    a.yaw = Math.atan2(p.x-a.x,p.z-a.z);
    if (a.cooldown>0) { a.cooldown--; return; }
    if (a.kind==='boss' && g.pattern?.urgent) return;
    if (!visible || dist > body.range*2.05) return;
    // The street machines show a stationary preview for their whole windup.
    a.lockX = p.x; a.lockZ = p.z; a.lockY = p.y+1.08;
  }
  if (a.kind==='boss' && a.windup<.68) {
    // The giant's orange preview follows momentum, then locks so a
    // reversal, stasis or lateral dash still has a clear response window.
    const lead = Math.min(2.25,dist/(body.speed*(a.phase===3?1.2:1))+.26);
    a.lockX = clamp(p.x+(p.vx||0)*lead,-map.halfWidth+.4,map.halfWidth-.4);
    a.lockZ = clamp(p.z+(p.vz||0)*lead,map.farZ+.4,map.nearZ-.4);
    a.lockY = 1.15;
    a.yaw = Math.atan2(p.x-a.x,p.z-a.z);
  }
  a.windup += 1/(hz*body.wind*(a.kind==='boss' && a.phase===3 ? .64 : 1));
  if (a.windup >= 1) release(g,a,body);
}

export function hurtPlayer(g, amount, source, kind) {
  const p = g.player;
  if (p.immunity || p.hp<=0) return;
  g.stats.damage += Math.min(p.hp,amount);
  p.hp = Math.max(0,p.hp-amount);
  p.hurt = 1;
  p.immunity = 15;
  p.recovery = g.difficulty==='extreme' ? 4*hz : 3*hz;
  emit(g,'hurt',source,{kind,amount});
}

export function updateMachines(g) {
  const p = g.player, map = maps[g.mapId];
  for (const a of g.enemies) {
    if (a.kind==='boss' && a.y<0) continue;
    updateMachine(g,a);
  }
  for (let i=g.projectiles.length-1;i>=0;i--) {
    const b = g.projectiles[i], dx=b.vx/hz, dy=b.vy/hz, dz=b.vz/hz;
    const stop = wall(map,b.x,b.y,b.z,dx,dy,dz,1.001);
    const hit = actorHit(p,b.x,b.y,b.z,dx,dy,dz,b.radius);
    if (hit<=1 && hit<stop) {
      hurtPlayer(g,b.damage,{x:b.fromX,y:b.fromY,z:b.fromZ},b.kind);
    } else if (stop>1 && ++b.age<6*hz) {
      b.x += dx; b.y += dy; b.z += dz;
      continue;
    }
    g.projectiles.splice(i,1);
  }
}
