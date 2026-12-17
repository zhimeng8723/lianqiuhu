import { lines } from './dialogue.js';
import { emit, hurtPlayer, hz, spawnSquad } from './ai.js';
import { distance } from './collision.js';
import { maps } from './maps.js';
import { beginRail, railTargets, tickRail } from './rail.js';

const path = [{x:-8,z:3},{x:-1,z:4},{x:-1,z:-8},{x:0,z:-17},{x:8,z:-20}];
const routeLength = path.slice(1).reduce((sum,end,i)=>sum+distance(path[i],end),0);
const crystals = [
  {x:-12,y:3.9,z:-10,mod:'flux'},
  {x:1,y:4.6,z:-19,mod:'shell'},
  {x:12,y:3.6,z:-11,mod:'shift'}
];
export const upgrades = {flux:'凝时充能 × 2',shell:'机体上限 + 40',shift:'闪移冷却减半'};

function ambush(g,line,z) {
  g.wave++;
  spawnSquad(g,line,z,g.mapId===0 ? 8 : 10);
}

export function beginMission(g) {
  if (g.mapId===3) return beginRail(g);
  if (g.mapId===0) {
    if (g.terminalIndex===0) {
      g.mission = {kind:'relay'};
      ambush(g,'ddg',6);
      return lines.relay;
    }
    if (g.terminalIndex===1) {
      const drone = {...path[0],y:1.63,yaw:-Math.PI/2,radius:6,inRange:true};
      g.mission = {kind:'escort',drone,travel:0,next:1};
      ambush(g,'gwg',-10);
      return lines.escort;
    }
    g.mission = {kind:'hunt'};
    ambush(g,'dgagd',-41);
    return lines.lift;
  }
  if (g.terminalIndex===3) {
    g.mission = {kind:'escape',wallZ:g.player.z+13,warning:0};
    emit(g,'surge',g.player);
    return lines.surge;
  }
  const nodes = crystals.map(c=>({...c,radius:1.2,hp:150,maxHp:150,flash:0,id:++g.nextId}));
  g.mission = {kind:'crystals',crystals:nodes};
  ambush(g,'wgag',2);
  return lines.crystals;
}

// The mesh origin is the crystal's centre. Collision bodies use the base.
export function shotTargets(g) {
  if (g.mission?.kind==='rail') return railTargets(g);
  if (g.mission?.kind!=='crystals') return g.enemies;
  const targets = g.enemies.slice();
  for (const c of g.mission.crystals) if (c.hp>0)
    targets.push({...c,kind:'crystal',y:c.y-c.radius,height:c.radius*2,source:c});
  return targets;
}

export function fracture(g,c,amount) {
  c.flash = 1;
  c.hp = Math.max(0,c.hp-amount);
  if (c.hp>0) return;
  if (!g.mod) {
    g.mod = c.mod;
    if (g.mod==='shift') g.player.dashCooldown = Math.ceil(g.player.dashCooldown/2);
    if (g.mod==='shell') {
      g.player.maxHp += 40;
      g.player.hp += 40;
    }
  }
  emit(g,'fracture',c,{upgrade:!g.terminalIndex ? upgrades[c.mod] : ''});
  g.terminalIndex++;
  g.power = 100;
  g.projectiles.length = 0;
  for (const a of g.enemies) {
    a.stun = 2*hz;
    a.windup = 0;
  }
  if (g.terminalIndex===1) ambush(g,'hw',-21);
  if (g.terminalIndex===3) {
    g.mission.pickup = c;
    g.dialogue = lines.pickup;
    g.voiceLeft = 5*hz;
  }
}

function terminal(g,text) {
  const t = maps[g.mapId].terminals[g.terminalIndex];
  g.target = {...t,y:1.55,kind:'terminal'};
  g.objective = text;
  return distance(g.player,t)<=3;
}

function escort(g,m,advance) {
  const d = m.drone;
  const range = distance(g.player,d);
  d.inRange = range<=d.radius;
  // Give the player a clear view when overtaking the drone.
  d.y = 1.63+Math.max(0,1-range/3)*2.3;
  if (advance && d.inRange) {
    const end = path[m.next], len = distance(end,d);
    const speed = g.freeze ? 4.9 : 2.05+g.player.sprint*1.5;
    const stride = Math.min(len,speed/hz);
    d.yaw = Math.atan2(d.x-end.x,d.z-end.z);
    d.x += (end.x-d.x)*stride/len;
    d.z += (end.z-d.z)*stride/len;
    m.travel += stride;
    if (len<=stride) {
      if (++m.next===path.length) return true;
      if (m.next===3) {
        ambush(g,'dhd',-25);
        g.dialogue = lines.reflect;
        g.voiceLeft = 5*hz;
      }
    }
  }
  g.target = {x:d.x,y:d.y,z:d.z,kind:'ally'};
  g.objective = (d.inRange?'护送救援机':'返回救援机光圈')+'　'+Math.floor(m.travel/routeLength*100)+'%';
  return false;
}

function escape(g,m,advance) {
  const p = g.player;
  if (terminal(g,'冲向平台闸门')) return true;
  if (advance && !g.freeze) {
    const speed = {story:3.3,standard:5.2,extreme:6.5}[g.difficulty];
    m.wallZ -= speed/hz;
    if (m.wallZ-p.z<9 && --m.warning<=0) {
      emit(g,'surge',{x:p.x,z:m.wallZ});
      m.warning = 32;
    }
    if (p.z>=m.wallZ) hurtPlayer(g,35,{x:p.x,z:m.wallZ},'surge');
  }
  g.objective += '　电墙 '+Math.max(0,Math.ceil(m.wallZ-p.z))+' m';
  return false;
}

// A null input refreshes guidance on arrival without advancing the simulation.
export function tickMission(g,input) {
  const m = g.mission, p = g.player;
  g.interactable = false;
  switch (m.kind) {
    case 'rail':
      return tickRail(g,input);
    case 'relay':
      g.interactable = terminal(g,'抢占中继站 · 可绕过守卫');
      return g.interactable && input?.interact;
    case 'escort':
      return escort(g,m,input);
    case 'hunt': {
      const heavy = g.enemies.find(a=>a.kind==='bastion');
      if (heavy) {
        g.target = {x:heavy.x,y:heavy.y+heavy.height*.5,z:heavy.z,kind:heavy.kind};
        g.objective = '击破壁垒　'+Math.ceil(heavy.hp/heavy.maxHp*100)+'%';
        return false;
      }
      return terminal(g,'升降梯已解锁 · 进入下潜梯');
    }
    case 'crystals': {
      let closest = null;
      for (const c of m.crystals) {
        if (input) c.flash = Math.max(0,c.flash-.065);
        if (c.hp>0 && (!closest || distance(p,c)<distance(p,closest))) closest = c;
      }
      g.target = closest ? {...closest,kind:'crystal'} : {...m.pickup,y:1.25,kind:'core'};
      g.objective = closest ? '击碎供能晶体　'+g.terminalIndex+' / 3' : '回收电芯 · 靠近标记';
      return !closest && distance(p,m.pickup)<3.4;
    }
    case 'escape':
      return escape(g,m,input);
  }
}
