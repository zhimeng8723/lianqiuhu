import { balance, emit, hurtPlayer, hz } from './ai.js';
import { distance, clamp } from './collision.js';
import { maps } from './maps.js';

const waveStart = 3.5, waveSpeed = 17, waveEnd = 46;
export const waveHeight = .5, fieldRadius = 3.6, flashTicks = 24;
const bonusTicks = 150, waveGap = Math.round(1.25*hz);
const lockWindow = {story:1.4,standard:1.25,extreme:1.1};

// Two overlapping fields cover the present position and the projected exit.
// Stop updating BOTH at lock, leaving a full reaction window to change course.
function track(g,s) {
  const p = g.player, [origin,intercept] = s.fields, map = maps[2];
  const vx = p.vx ?? (p.x-origin.x)*hz, vz = p.vz ?? (p.z-origin.z)*hz;
  const speed = Math.hypot(vx,vz);
  const reach = Math.min(fieldRadius*2,speed*(s.chargeTicks-s.trackTicks)/hz);
  const dx = speed>.5 ? reach*vx/speed : s.side*fieldRadius*1.6;
  const dz = speed>.5 ? reach*vz/speed : 0;
  origin.x = p.x;
  origin.z = p.z;
  intercept.x = clamp(p.x+dx,-map.halfWidth,map.halfWidth);
  intercept.z = clamp(p.z+dz,map.farZ,map.nearZ);
}

function warn(g,boss) {
  const s = g.pattern;
  s.elapsed = 0;
  s.warning = true;
  s.urgent = s.locked = s.missed = false;
  s.index = 0;
  if (s.phase===3) {
    s.side *= -1;
    track(g,s);
  }
  for (const wave of s.waves) wave.radius = waveStart;
  emit(g,'bossWarn',boss,{phase:s.phase});
}

export function beginBossPattern(g,boss) {
  const phase = boss.phase, tempo = balance[g.difficulty].tempo;
  const trackTicks = Math.round(.9*hz/tempo);
  const chargeTicks = phase===3 ? trackTicks+Math.round(lockWindow[g.difficulty]*hz)
    : Math.round(1.25*hz/tempo);
  const waves = [];
  if (phase!==3) waves.push({start:chargeTicks,radius:waveStart});
  if (phase===2) waves.push({start:chargeTicks+waveGap,radius:waveStart});
  const travelTicks = Math.ceil((waveEnd-waveStart)*hz/waveSpeed);
  const end = waves.length ? waves.at(-1).start+travelTicks : chargeTicks;
  g.pattern = {phase,x:boss.x,z:boss.z,side:-1,trackTicks,chargeTicks,bonus:0,
    elapsed:phase===1 ? -Math.round(3.5*hz) : 0,cycleTicks:end+bonusTicks,
    warning:false,urgent:false,locked:false,index:0,waves,fields:[{x:g.player.x,z:g.player.z},{x:0,z:0}]};
  if (phase!==1) warn(g,boss);
}

function resolve(g,boss,dodged) {
  const s = g.pattern, index = s.index++;
  s.warning = s.index<s.waves.length;
  s.urgent = false;
  if (dodged) {
    g.stats.dodges++;
    // The twin waves count individually, but only a clean pair opens the core.
    if (!s.warning && !s.missed && !boss.shield) s.bonus = bonusTicks;
    g.power = Math.min(100,g.power+(s.phase===2 ? 10 : 20));
    emit(g,'bossDodge',g.player,{phase:s.phase,index,bonus:!!s.bonus});
  } else {
    s.missed = true;
    const amount = [0,20,24,32][s.phase];
    hurtPlayer(g,Math.round(amount*balance[g.difficulty].damage),boss,'boss');
  }
}

function arrival(s,p) {
  const wave = s.waves[s.index];
  const range = distance(p,s);
  const radial = ((p.x-s.x)*(p.vx||0)+(p.z-s.z)*(p.vz||0))/(range||1);
  const wait = Math.max(0,wave.start-s.elapsed)/hz;
  return Math.max(wait,(range-wave.radius+wait*waveSpeed)/(waveSpeed-radial));
}

function tickWaves(g,boss,s) {
  const p = g.player, range = distance(p,s);
  for (let i=0;i<s.waves.length;i++) {
    const wave = s.waves[i], active = s.elapsed-wave.start;
    if (active<0) break;
    if (active===0) emit(g,'bossWave',boss,{phase:s.phase,index:i});
    const previous = wave.radius;
    wave.radius = waveStart+active*waveSpeed/hz;
    if (s.index===i && range<=wave.radius) {
      // Ordinary movement cannot cross .2 m in one step. A dash or crossing
      // an immobilized wave in stopped time can also clear the ring.
      resolve(g,boss,p.y>=waveHeight || range<previous-.2);
    }
  }
  if (s.warning) s.urgent = arrival(s,p)<=.51;
}

export function tickBoss(g,boss) {
  const s = g.pattern;
  if (!s || g.freeze || boss.y<0) return;
  if (s.bonus) s.bonus--;
  if (++s.elapsed<0) return;
  if (!s.elapsed || s.elapsed>=s.cycleTicks) warn(g,boss);
  if (s.phase!==3) return tickWaves(g,boss,s);
  if (!s.warning) return;
  if (!s.locked) {
    track(g,s);
    if (s.elapsed===s.trackTicks) {
      s.locked = true;
      emit(g,'bossLock',s.fields[0],{phase:s.phase});
    }
  }
  s.urgent = (s.chargeTicks-s.elapsed)/hz<=.55;
  if (s.elapsed===s.chargeTicks) {
    emit(g,'bossStrike',s.fields[0],{phase:s.phase});
    s.locked = false;
    resolve(g,boss,s.fields.every(f=>distance(g.player,f)>fieldRadius));
  }
}

export function bossMultiplier(g) {
  return g.pattern?.bonus ? 2 : 1;
}

export function bossHint(g) {
  const s = g.pattern;
  if (!s) return '';
  if (s.bonus) return '双倍输出 · '+(s.bonus/hz).toFixed(1)+' 秒';
  if (!s.warning) return '';
  if (s.phase===3) {
    if (!s.locked) return '正在追踪 · 准备变向';
    const action = s.fields.every(f=>distance(g.player,f)>fieldRadius) ? '保持圈外' : '已锁定 · 变向冲刺';
    return action+' · '+((s.chargeTicks-s.elapsed)/hz).toFixed(1)+' 秒';
  }
  const wave = s.waves[s.index];
  if (g.freeze && s.elapsed>=wave.start) {
    return distance(g.player,s)<wave.radius-.2 ? '已穿过静止冲击环' : '穿过静止的冲击环';
  }
  if (s.urgent) return '现在跳！';
  const name = s.phase===1 ? '跳过冲击环' : (s.index ? '第二环' : '双环 · 第一环');
  return name+' · '+arrival(s,g.player).toFixed(1)+' 秒';
}

export function waveVisible(wave) {
  return wave.radius<=waveEnd;
}
