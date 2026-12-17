import { lines } from './dialogue.js';
import { emit, hurtPlayer, hz } from './ai.js';

// One short run, with each cue appearing once. Distances are track metres.
const route = [
  [46,'lane',-4], [96,'jump'], [132,'supply',-2], [178,'lock',2.6]
];
const destination = 206;
export const railTotal = route.length;
const speed = {story:11,standard:14,extreme:17};
const cue = {lane:'穿过左侧缺口',jump:'跳过黄色电弧',supply:'可选 · 击中蓝晶体补给',lock:'击碎红色封锁晶体'};

export function beginRail(g) {
  const gates = [];
  for (const [at,kind,x=0] of route) {
    const maxHp = kind==='lock' ? 64 : kind==='supply' ? 16 : 0;
    const y = kind==='supply' ? 2.7 : 1.85;
    gates.push({at,kind,x,y,z:-at,id:++g.nextId,hp:maxHp,maxHp,flash:0,open:false,passed:false});
  }
  g.mission = {kind:'rail',railDistance:0,gates,warning:''};
  return lines.rail;
}

export function railTargets(g) {
  const targets = [];
  for (const a of g.mission.gates) {
    if (a.z < -98) break;
    if (a.hp>0 && !a.passed)
      targets.push({x:a.x,y:a.y-1.1,z:a.z,radius:1.1,height:2.2,id:a.id,kind:'gate',source:a});
  }
  return targets;
}

export function hitGate(g,a,amount) {
  if (a.passed || !a.hp) return;
  a.hp = Math.max(0,a.hp-amount);
  a.flash = 1;
  if (a.hp) return;
  a.open = true;
  const supply = a.kind==='supply';
  if (supply) {
    const p = g.player;
    p.hp = Math.min(p.maxHp,p.hp+35);
    g.power = 100;
    p.dashCharges = 2;
    p.dashCooldown = 0;
  }
  emit(g,'gateOpen',a,{supply});
}

function pass(g,a) {
  const p = g.player;
  a.passed = true;
  const perfect = a.open || (a.kind==='jump' && p.y>=.6) ||
    (a.kind==='lane' && Math.abs(p.x-a.x)<=2-p.radius);
  if (perfect) {
    g.stats.rail++;
    g.power = Math.min(100,g.power+15);
    if (!a.open) emit(g,'pass',p);
  } else if (a.kind!=='supply' && g.difficulty!=='story') {
    hurtPlayer(g,g.difficulty==='extreme'?25:18,a,'rail');
  }
}

export function tickRail(g,input) {
  const m = g.mission, p = g.player, pace = speed[g.difficulty];
  if (input && !g.freeze) m.railDistance += pace/hz;
  let next;
  for (const a of m.gates) {
    a.z = m.railDistance-a.at;
    if (input) a.flash = Math.max(0,a.flash-.08);
    if (a.passed) continue;
    // Walking across a frozen gate is possible. Resolve a crossing once
    // regardless of whether the player or the train caused the movement.
    if (a.z>=p.z) {
      if (input) pass(g,a);
    }
    else if (!next && !a.open) next = a;
  }
  m.warning = '';
  g.target = null;
  g.objective = '驶向湖心平台　'+Math.max(0,Math.ceil(destination-m.railDistance))+' m';
  if (next) {
    const eta = (p.z-next.z)/pace;
    if (eta<4.1) {
      m.warning = next.kind==='jump' && eta<=.46 && !g.freeze ? '现在跳！' :
        cue[next.kind]+(g.freeze?'':' · '+eta.toFixed(1)+' s');
      if (next.hp) g.target = {...next,kind:'gate'};
    }
  }
  return m.railDistance>=destination;
}
