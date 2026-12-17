import { emit, hz } from './ai.js';
import { maps } from './maps.js';
import { trace, wall } from './collision.js';
import { shotTargets } from './missions.js';

export const equipment = [
  {name:'潮汐',mode:'连射引弧',capacity:32,damage:16,interval:6,refillTicks:83},
  {name:'震岳',mode:'点按破甲',capacity:7,damage:94,interval:39,refillTicks:119},
  {name:'极光',mode:'蓄能松发',capacity:5,damage:202,interval:22,refillTicks:100}
];
const centre=a=>({x:a.x,y:a.y+a.height*.5,z:a.z});
const special=a=>a.kind==='crystal'||a.kind==='gate';

function connected(map,from,to,radius) {
  const dx=to.x-from.x,dy=to.y-from.y,dz=to.z-from.z;
  return Math.hypot(dx,dy,dz)<radius &&
    wall(map,from.x+dx*.001,from.y+dy*.001,from.z+dz*.001,dx,dy,dz,.999)>=.999;
}

function bind(g,a) {
  if (a.kind!=='wraith') return;
  a.bound=2*hz;
  a.windup=0;
  a.stun=24;
  emit(g,'bind',centre(a));
}

// Build a charge on the same target. The fourth hit can catch a second
// phased machine even when the primary target is shielded.
function pulse(g,hit,amount,damage) {
  const a=hit.enemy;
  if (special(a)) return damage(g,a,amount,hit,'pulse');
  a.mark=hz;
  const discharge=++a.pulses>=4;
  if (discharge) {
    a.pulses=a.mark=0;
    bind(g,a);
  }
  damage(g,a,amount,hit,'pulse',hit.core);
  if (!discharge) return;
  const start=centre(a), map=maps[g.mapId];
  let count=0;
  for (const b of [...g.enemies]) {
    const end=centre(b);
    if (b===a || b.shield || !connected(map,start,end,12)) continue;
    bind(g,b);
    emit(g,'arc',start,{end});
    damage(g,b,49,end,'arc');
    if (++count===2) break;
  }
}

function repel(g,a) {
  if (a.kind==='boss'||(a.kind==='wraith'&&!a.bound&&!g.freeze)) return;
  a.windup=0;
  a.stun=Math.max(a.stun,25);
  const p=g.player, dx=a.x-p.x,dz=a.z-p.z;
  const stride=(a.kind==='bastion'?.6:2.1)/Math.max(.01,Math.hypot(dx,dz))/8;
  a.shove=8;
  a.shoveX=dx*stride;
  a.shoveZ=dz*stride;
}

// A direct shock opens armour. The area pulse interrupts machines and
// erases hostile orbs, but never propagates through solid cover.
function shock(g,hit,amount,damage) {
  const map=maps[g.mapId], a=hit.enemy;
  if (a) {
    if (a.kind==='bastion') {
      if (!a.broken) emit(g,'break',hit);
      a.broken=4*hz;
    }
    damage(g,a,amount,hit,'shock',hit.core);
    if (!special(a) && a.hp>0) repel(g,a);
  }
  for (const b of [...g.enemies]) {
    if (b===a) continue;
    const end=centre(b);
    if (!connected(map,hit,end,5.5)) continue;
    damage(g,b,48,end,'blast');
    if (b.hp>0) repel(g,b);
  }
  let cleared=0;
  for (let i=g.projectiles.length-1;i>=0;i--) {
    if (!connected(map,hit,g.projectiles[i],5.5)) continue;
    g.projectiles.splice(i,1);
    cleared++;
  }
  if (a || hit.wall || cleared) emit(g,'shock',hit,{cleared});
}

// A full charge traverses at most three bodies, using the same clipped
// ray for every contact. A closed shield stops it, even if a target beyond
// the shield is on the same sightline.
function focus(g,hit,amount,targets,damage) {
  for (let i=0;i<3 && hit.enemy;i++) {
    const a=hit.enemy;
    const blocked=damage(g,a,amount,hit,'focus',hit.core);
    if (special(a)||blocked||i===2) break;
    targets=targets.filter(b=>b!==a);
    const next=trace(maps[g.mapId],g.player,targets);
    if (next.enemy) emit(g,'pierce',hit,{end:next});
    hit=next;
  }
}

export function fire(g,item,damage) {
  const p=g.player, targets=shotTargets(g);
  const hit=trace(maps[g.mapId],p,targets);
  hit.wall=!hit.enemy && Math.hypot(hit.x-p.x,hit.y-p.y-1.65,hit.z-p.z)<119.99;
  emit(g,'shot',hit,{weapon:p.weapon,charge:p.charge,hit:!!hit.enemy,wall:hit.wall});
  g.stats.shots++;
  if (hit.enemy) g.stats.hits++;
  if (p.weapon===1) shock(g,hit,item.damage,damage);
  else if (p.weapon===0 && hit.enemy) pulse(g,hit,item.damage,damage);
  else if (p.weapon===2 && hit.enemy) {
    const amount=Math.round(item.damage*(.22+.78*p.charge));
    if (p.charge>=.9) focus(g,hit,amount,targets,damage);
    else damage(g,hit.enemy,amount,hit,'tap',hit.core);
  }
  p.reserves[p.weapon]=--p.energy;
  p.cooldown=item.interval;
  p.charge=p.queue=0;
}
