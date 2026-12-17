import { lines } from './dialogue.js';
import { maps } from './maps.js';
import { clamp, distance, floor, move } from './collision.js';
import { balance, emit, hz, spawnBoss, spawnSquad, updateMachines } from './ai.js';
import { beginMission, fracture, tickMission } from './missions.js';
import { tickDash, reflectOrbs } from './dash.js';
import { hitGate, railTotal } from './rail.js';
import { beginBossPattern, tickBoss, bossMultiplier, bossHint } from './boss.js';
import { equipment, fire } from './arsenal.js';
import { resolveHit } from './weakness.js';

export { equipment };
const dt = 1/hz;
const freezeTicks = 150;

const intro = [
  [0,lines.departure],[5,lines.brake],[10,lines.blackout],
  [17,lines.signal],[24,lines.time],[30,lines.patrol]
];
const outro = [[0,lines.restart],[5,lines.lights],[12,lines.arrival],[20,lines.home]];
const bossObjectives = ['','击破巨像护盾','阻止过载','摧毁暴露的核心'];
const bossLines = ['',lines.shield,lines.rings,lines.tracking];

function makePlayer(pos,weapon=0,mod=null) {
  const maxHp = mod==='shell' ? 140 : 100;
  const reserves = equipment.map(item=>item.capacity);
  return {x:pos.x,y:pos.y??0,z:pos.z,yaw:0,pitch:0,vy:0,vx:0,vz:0,height:1.82,radius:.39,
    dashCharges:2,dashCooldown:0,dashLeft:0,hp:maxHp,maxHp,weapon,energy:reserves[weapon],reserves,
    aim:0,sprint:0,speed:0,charge:0,refill:0,swap:0,hurt:0,
    immunity:0,recovery:0,cooldown:0,refillLeft:0,swapLeft:0,queue:0,triggerHeld:false};
}

export function createGame(difficulty='standard') {
  return {
    difficulty:Object.hasOwn(balance,difficulty) ? difficulty : 'standard',
    stage:'intro',time:0,worldTime:0,elapsed:0,ticks:0,worldTick:0,stageTick:0,
    mapId:0,terminalIndex:0,wave:0,phase:1,mission:null,mod:null,pattern:null,nextId:0,
    player:makePlayer(maps[0].spawn),enemies:[],projectiles:[],events:[],
    power:100,freeze:0,freezeLeft:0,combo:0,interactable:false,target:null,
    objective:'最后一班车',dialogue:intro[0][1],voiceLeft:0,
    stats:{shots:0,hits:0,damage:0,kills:0,deaths:0,combo:0,dodges:0,bypassed:0,rail:0}
  };
}

function changeStage(g,stage) {
  g.stage = stage;
  g.stageTick = g.elapsed = 0;
  emit(g,'stage',g.player,{stage,mapId:g.mapId});
}

function say(g,line) {
  g.dialogue = line;
  g.voiceLeft = 5*hz;
}

function bossPhase(g,boss,phase) {
  g.phase = boss.phase = phase;
  g.wave = phase;
  boss.shield = phase===1;
  boss.cooldown = phase===1 ? 120 : 80;
  boss.windup = 0;
  g.projectiles.length = 0;
  g.power = 100;
  say(g,bossLines[phase]);
  emit(g,'phase',{x:boss.x,y:4.5,z:boss.z},{phase,kind:'boss'});
  beginBossPattern(g,boss);
  if (phase===1) spawnSquad(g,'dwd',-6,10);
}

function saveCheckpoint(g) {
  const {x,y,z,weapon} = g.player;
  const {kills,combo,dodges,bypassed,rail} = g.stats;
  g.checkpoint = {pos:{x,y,z},weapon,mod:g.mod,index:g.terminalIndex,wave:g.wave,
    rewards:{kills,combo,dodges,bypassed,rail}};
}

function startEncounter(g) {
  g.interactable = false;
  g.target = null;
  g.power = 100;
  saveCheckpoint(g);
  if (g.mapId===2) {
    spawnBoss(g);
    say(g,lines.rise);
    updateBossObjective(g);
  } else {
    say(g,beginMission(g));
    tickMission(g,null);
  }
}

function clearEncounter(g) {
  if (g.freeze) emit(g,'thaw',g.player,{combo:g.combo});
  g.enemies.length = g.projectiles.length = 0;
  g.pattern = g.mission = null;
  g.freezeLeft = g.freeze = g.combo = 0;
  g.target = null;
  g.interactable = false;
}

function startMap(g,id) {
  clearEncounter(g);
  g.mapId = id;
  g.terminalIndex = g.wave = 0;
  g.player = makePlayer(maps[id].spawn,g.player.weapon,g.mod);
  changeStage(g,'play');
  startEncounter(g);
}

export function retry(g) {
  if (g.stage!=='dead') return;
  g.events.length = 0;
  clearEncounter(g);
  // Roll back rewards and upgrades, retaining time, damage and retries.
  const cp = g.checkpoint;
  Object.assign(g.stats,cp.rewards);
  g.wave = cp.wave;
  g.mod = cp.mod;
  g.phase = 1;
  g.terminalIndex = cp.index;
  g.player = makePlayer(cp.pos,cp.weapon,cp.mod);
  changeStage(g,'play');
  startEncounter(g);
}

function updateBossObjective(g) {
  const boss = g.enemies[0], p = g.player;
  let nearest = boss;
  if (boss.shield && g.enemies.length>1) {
    nearest = g.enemies[1];
    for (const a of g.enemies) if (!a.shield && distance(p,a)<distance(p,nearest)) nearest = a;
  }
  g.target = {x:nearest.x,y:nearest.y+nearest.height*.5,z:nearest.z,kind:nearest.kind};
  g.objective = bossHint(g) || (boss.shield ? (boss.y<0 ? '湖心巨像正在苏醒' : '击落护盾浮游体')
    : bossObjectives[g.phase]);
}

function resolveMission(g) {
  const {kind} = g.mission;
  if (kind==='rail') {
    startMap(g,2);
    return;
  }
  const final = kind==='hunt' || kind==='escape';
  const point = kind==='crystals' ? g.mission.pickup : maps[g.mapId].terminals[g.terminalIndex];
  emit(g,'terminal',point,{kind,index:g.terminalIndex,mapId:g.mapId,count:g.enemies.length});
  // Cutting the local link disables survivors. Both routes count, never
  // twice on retry. Only direct eliminations count towards the combo.
  g.stats.bypassed += g.enemies.length;
  if (final) {
    startMap(g,kind==='escape' ? 3 : 1);
    return;
  }
  for (const a of g.enemies)
    emit(g,'offline',{x:a.x,y:a.y+a.height*.5,z:a.z},{kind:a.kind,id:a.id});
  clearEncounter(g);
  if (g.mapId===0) g.terminalIndex++;
  const p = g.player;
  p.hp = p.maxHp;
  p.dashCharges = 2;
  p.dashCooldown = 0;
  startEncounter(g);
}

function updateEncounter(g,input) {
  if (g.mapId!==2) {
    if (tickMission(g,input)) resolveMission(g);
    return;
  }
  const boss = g.enemies[0];
  if (!boss || boss.kind!=='boss') {
    clearEncounter(g);
    changeStage(g,'outro');
    g.objective = '复电';
    g.dialogue = outro[0][1];
    return;
  }
  if (boss.y<0 && !g.freeze) {
    boss.y = Math.min(0,boss.y + 9/(4*hz));
    if (boss.y>=-1e-6) {
      boss.y=0;
      bossPhase(g,boss,1);
    }
  } else if (boss.shield && boss.y===0 && g.enemies.length===1) {
    boss.shield=false;
    say(g,lines.exposed);
    emit(g,'phase',{x:boss.x,y:boss.height*.5,z:boss.z},{phase:1,shieldBroken:true,kind:'boss'});
  }
  tickBoss(g,boss);
  updateBossObjective(g);
}

function updatePlayer(g,input) {
  const p = g.player, map = maps[g.mapId];
  if (Number.isFinite(input.yaw)) p.yaw = input.yaw;
  if (Number.isFinite(input.pitch)) p.pitch = clamp(input.pitch,-1.52,1.52);
  const forward = input.forward || 0, right = input.right || 0;
  const run = input.sprint && !input.fire && !input.aim && forward>0;
  p.sprint += ((run ? 1 : 0)-p.sprint)*.21;
  p.aim += ((input.aim && !p.swapLeft && !p.refillLeft ? 1 : 0)-p.aim)*.25;
  const speed = (4.75+p.sprint*2.95-p.aim*1.94)/Math.max(1,Math.hypot(forward,right));
  const sin = Math.sin(p.yaw), cos = Math.cos(p.yaw);
  const blend = p.vy ? .16 : .39;
  p.vx += ((right*cos-forward*sin)*speed-p.vx)*blend;
  p.vz += ((-forward*cos-right*sin)*speed-p.vz)*blend;
  const x = p.x, z = p.z;
  if (input.jump && p.y<=floor(map,p,p.radius)) p.vy=7.45;
  move(map,p,p.vx*dt,p.vz*dt,p.radius,g.enemies);
  p.speed = Math.min(1,Math.hypot(p.x-x,p.z-z)*hz/7.7);
  const ground = floor(map,p,p.radius);
  p.vy -= 20*dt;
  p.y = Math.max(ground,p.y+p.vy*dt);
  if (p.y===ground) p.vy=0;
  p.hurt = Math.max(0,p.hurt-.032);
  if (p.immunity) p.immunity--;
  if (p.recovery) p.recovery--;
  else if (g.mapId!==3) {
    const pressured = g.mapId===2 && g.difficulty!=='story';
    const limit = pressured ? p.maxHp*.45 : p.maxHp;
    if (p.hp<limit) p.hp = Math.min(limit,p.hp+balance[g.difficulty].recovery*dt*(pressured?.55:1));
  }
}

function damage(g,a,amount,pos,source='reflect',core=false) {
  const hit = resolveHit(g,a,amount,source,core);
  const impact = {id:a.id,kind:a.kind,shield:!!hit.blocked,critical:!!hit.critical,weapon:g.player.weapon};
  emit(g,'hit',pos,impact);
  if (a.kind==='crystal') return fracture(g,a.source,amount);
  if (a.kind==='gate') return hitGate(g,a.source,amount);
  if (hit.blocked) {
    if (!a.shield && !g.freeze) g.power = Math.min(100,g.power+3);
    return true;
  }
  a.flash = 1;
  amount = hit.amount;
  if (a.kind==='boss') amount *= bossMultiplier(g);
  const threshold = a.kind==='boss' ? Math.floor((3-a.phase)*a.maxHp/3) : 0;
  a.hp = Math.max(threshold,a.hp-amount);
  if (!g.freeze) g.power = Math.min(100,g.power+amount*(g.mod==='flux' ? .21 : .105));
  if (a.kind!=='boss' && amount>=50) a.stun = a.kind==='heavy' ? 6 : 15;
  if (a.hp<=0) {
    emit(g,'kill',{x:a.x,y:a.y+a.height*.5,z:a.z},impact);
    g.stats.kills++;
    g.player.hp = Math.min(g.player.maxHp,g.player.hp+(g.difficulty==='extreme' ? 4 : 8));
    if (g.freeze) g.stats.combo = Math.max(g.stats.combo,++g.combo);
    else g.power = Math.min(100,g.power+6);
    g.enemies.splice(g.enemies.indexOf(a),1);
  } else if (a.hp===threshold) {
    bossPhase(g,a,a.phase+1);
  }
}

export function cancelActions(g) {
  const p = g.player;
  p.dashLeft = 0;
  p.triggerHeld = false;
  p.queue = p.charge = p.vx = p.vz = p.speed = p.aim = p.sprint = 0;
}

function updateEquipment(g,input) {
  const p = g.player;
  if (Number.isInteger(input.weapon) && equipment[input.weapon] && input.weapon!==p.weapon) {
    p.weapon = input.weapon;
    p.energy = p.reserves[p.weapon];
    p.charge = p.queue = p.refill = p.refillLeft = p.cooldown = 0;
    p.swapLeft = 20;
    p.triggerHeld = false;
    emit(g,'switch',p,{weapon:p.weapon});
  }
  const item = equipment[p.weapon];
  if (p.cooldown) p.cooldown--;
  if (p.swapLeft) p.swapLeft--;
  p.swap = p.swapLeft/20;
  if (input.fire && !p.triggerHeld) p.queue = 8+(p.weapon===1?p.swapLeft:0);
  else if (p.queue) p.queue--;
  p.triggerHeld = !!input.fire;
  if (p.refillLeft) {
    if (input.fire && p.energy) {
      p.refillLeft = p.refill = 0;
    } else {
      p.refillLeft--;
      p.refill = 1-p.refillLeft/item.refillTicks;
      if (p.refillLeft) return;
      p.energy = p.reserves[p.weapon] = item.capacity;
      p.refill = 0;
    }
  }
  if (p.swapLeft) return;
  if ((!p.energy || (input.reload && !input.fire)) && p.energy<item.capacity) {
    p.refillLeft = item.refillTicks;
    p.charge = 0;
    emit(g,'reload',p,{weapon:p.weapon});
    return;
  }
  if (p.cooldown || (!input.fire && !p.queue && !p.charge)) return;
  // Shock consumes a press, while focus can be held at full power until
  // release. Only the pulse unit keeps firing from an uninterrupted hold.
  if (p.weapon===1 && !p.queue) return;
  if (p.weapon===2 && input.fire) {
    if (p.charge<1) {
      p.charge = Math.min(1,p.charge+1/49);
      if (p.charge===1) emit(g,'charged',p);
    }
    return;
  }
  fire(g,item,damage);
}

function advanceWorld(g,input) {
  if (g.freezeLeft && --g.freezeLeft===0) {
    emit(g,'thaw',g.player,{combo:g.combo});
    g.combo = 0;
  }
  if (g.stage==='play' && input.freeze && g.power>=100 && !g.freezeLeft) {
    g.freezeLeft = freezeTicks;
    g.power = 0;
    emit(g,'freeze',g.player);
  }
  g.freeze = g.freezeLeft*dt;
  if (!g.freeze) g.worldTime = ++g.worldTick*dt;
}

// Advance exactly one fixed step. Events belong to this step only; consume
// before the next simulation tick, including during a low-frame-rate catch-up.
export function step(g,input={}) {
  g.events.length = 0;
  if (g.stage==='dead' || g.stage==='complete') return;
  g.time = ++g.ticks*dt;
  g.elapsed = ++g.stageTick*dt;
  advanceWorld(g,input);
  if (g.stage==='intro' || g.stage==='outro') {
    const opening = g.stage==='intro';
    for (const [sec,text] of opening ? intro : outro) if (g.elapsed>=sec) g.dialogue = text;
    if (input.skip || g.elapsed >= (opening ? 36 : 25)) {
      if (opening) startMap(g,0);
      else changeStage(g,'complete');
    }
    return;
  }
  if (g.voiceLeft && --g.voiceLeft===0) g.dialogue = '';
  for (const a of g.enemies) a.flash = Math.max(0,a.flash-.105);
  updatePlayer(g,input);
  if (tickDash(g,input)) reflectOrbs(g,damage);
  updateEquipment(g,input);
  updateEncounter(g,input);
  if (g.stage!=='play') return;
  if (!g.freeze) updateMachines(g);
  if (g.player.hp<=0) {
    g.stats.deaths++;
    g.dialogue = '';
    changeStage(g,'dead');
  }
}

export function results(g) {
  const {shots,hits,damage,kills,deaths,combo} = g.stats;
  const accuracy = Math.round(hits*100/Math.max(1,shots));
  const rating = 68+accuracy*.30+Math.min(12,combo*4)-deaths*4-damage*.014-Math.max(0,g.time-780)*.03;
  const grade = rating>=92 ? 'S' : rating>=80 ? 'A' : rating>=66 ? 'B' : rating>=48 ? 'C' : 'D';
  // Preserve the former route's maximum contribution to existing best scores.
  const bonus = (kills+g.stats.bypassed)*120+Math.min(10,g.stats.dodges)*100+1650*g.stats.rail/railTotal;
  const score = Math.round(Math.max(0,rating*100+bonus)*balance[g.difficulty].hull);
  return {score,grade,time:g.time,accuracy,combo,damage:Math.round(damage),kills,deaths,
    dodges:g.stats.dodges,bypassed:g.stats.bypassed,rail:g.stats.rail};
}
