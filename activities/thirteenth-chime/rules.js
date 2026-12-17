import {levels} from './levels.js';
export {levels};

export const HZ = 60;
export const TICKS = HZ * 12;
const rewindTicks = 54;
const speed = 4.2;
const turnStep = Math.PI / (2 * 66);
const inside = (p,spot) => Math.hypot(p.x-spot.x,p.z-spot.z) <= spot.r;
const powered = (part,pressed) => part.needs.every(i => pressed[i]);
const fresh = level => ({...level.spawn,yaw:Math.PI,moving:false,action:-1});

function onDeck(x,z,part,angle=0) {
  const dx=x-part.x,dz=z-part.z;
  // Allow shoe tips to overhang so a player sliding along a seam cannot snag.
  const margin=.08;
  if(part.r) return Math.hypot(dx,dz) <= part.r+margin;
  const c=Math.cos(angle),s=Math.sin(angle);
  return Math.abs(dx*c-dz*s) <= part.w/2+margin && Math.abs(dx*s+dz*c) <= part.d/2+margin;
}

function supported(g,x,z) {
  return g.level.platforms.some(part => onDeck(x,z,part)) ||
    g.level.bridges.some((part,i) => g.bridges[i] && onDeck(x,z,part)) ||
    g.level.rotors.some((part,i) => onDeck(x,z,part,g.angles[i]));
}

function move(g,input) {
  const p=g.player;
  const x=input.x || 0,z=input.z || 0;
  const stride=speed/HZ/Math.max(1,Math.hypot(x,z));
  const nextX=p.x+x*stride,nextZ=p.z+z*stride;
  p.action=-1;
  p.moving=false;
  if(x || z) {
    p.yaw=Math.atan2(x,z);
    if(supported(g,nextX,nextZ)) {
      p.x=nextX;p.z=nextZ;p.moving=true;
    } else if(x && supported(g,nextX,p.z)) {
      p.x=nextX;p.moving=true;
    } else if(z && supported(g,p.x,nextZ)) {
      p.z=nextZ;p.moving=true;
    }
  }
  if(g.pendulums.some(bob => Math.hypot(bob.x-p.x,bob.z-p.z) < bob.r+.25) ||
    !supported(g,p.x,p.z)) {
    Object.assign(p,fresh(g.level));
    g.events.push('hit');
  } else if(input.interact) {
    p.action=g.level.plates.findIndex(plate => plate.kind==='lever' && inside(p,plate));
  }
}

function turn(g) {
  const p=g.player;
  g.level.rotors.forEach((part,i) => {
    const from=g.angles[i],target=powered(part,g.pressed) ? 0 : Math.PI/2;
    if(from===target) return;
    const angle=g.angles[i]=Math.max(from-turnStep,Math.min(target,from+turnStep));
    if(!onDeck(p.x,p.z,part,from)) return;
    const dx=p.x-part.x,dz=p.z-part.z,c=Math.cos(angle-from),s=Math.sin(angle-from);
    p.x=part.x+dx*c+dz*s;
    p.z=part.z+dz*c-dx*s;
    p.yaw+=angle-from;
  });
}

function power(g) {
  const {level,player,ghosts,pressed,events}=g;
  const active=level.plates.map((plate,i) => {
    if(plate.kind==='lever') return !!pressed[i] || player.action===i || ghosts.some(p => p.action===i);
    if(plate.kind==='bird') return false;
    return inside(player,plate) || ghosts.some(p => inside(p,plate));
  });
  const perch=level.plates.findIndex(p => p.kind==='bird');
  if(perch>=0) {
    const called=active.every((lit,i) => i===perch || lit);
    if(called && !g.bird) events.push('bird');
    g.bird=called;
    g.birdTicks=called ? g.birdTicks+1 : 0;
    active[perch]=g.birdTicks>=90;
  }
  if(active.some((lit,i) => lit && !pressed[i])) events.push('press');
  g.pressed=active;
  const open=level.bridges.map(part => powered(part,active));
  if(open.some((up,i) => up && !g.bridges[i])) events.push('bridge');
  g.bridges=open;
}

function prompt(g) {
  const {player,level,pressed,tapes}=g;
  if(g.mode==='won') return '钟声已响';
  if(g.mode==='rewind') return '时间倒流';
  if(g.bird && !pressed.every(Boolean)) return '听，是它的翅膀！';
  if(g.index===0 && tapes.length && !inside(tapes[0].at(-1),level.plates[0]))
    return 'Z · 撤销这次留影，站上左侧踏板再留影';
  const i=level.plates.findIndex(p => inside(player,p));
  if(i>=0 && level.plates[i].kind==='hold' && tapes.length<level.limit) return '空格 · 留在踏板上';
  if(pressed.every(Boolean)) return inside(player,level.bell) ? 'E · 敲响时钟' : '前往亮起的钟';
  if(i>=0 && level.plates[i].kind==='lever') return pressed[i] ? '发条已上弦' : 'E · 给发条上弦';
  if(inside(player,level.bell)) return '等所有机关同时亮起';
  if(g.index===0 && tapes.length) return '走到右侧的钟旁，按 E 敲钟';
  if(tapes.length===level.limit) return 'Z · 可撤销上一次留影';
  return '';
}

// Each tape stores world poses and one-shot actions. Later changes to a bridge
// or turntable must never alter the path that the player already recorded.
function sample(g) {
  g.tapes.forEach((tape,i) => {g.ghosts[i]=tape[g.tick];});
  g.level.pendulums.forEach(({x,period,phase},i) => {
    g.pendulums[i].x=x+2.4*Math.sin(2*Math.PI*g.tick/(period*HZ)+phase);
  });
}

function remember(g) {
  g.trail.push({...g.player});
  // Only the current take needs snapshots of the machinery for the rewind.
  g.history.push({pressed:g.pressed,bridges:g.bridges,angles:g.angles.slice(),
    bird:g.bird,birdTicks:g.birdTicks});
}

function begin(g) {
  const {level}=g;
  Object.assign(g,{mode:'play',tick:0,rewind:0,player:fresh(level),ghosts:[],
    trail:[],history:[],bird:false,birdTicks:0,pressed:[],bridges:[],
    angles:level.rotors.map(() => Math.PI/2),pendulums:level.pendulums.map(p => ({...p}))});
  sample(g);
  power(g);
  remember(g);
  g.prompt=prompt(g);
}

export function createGame(index=0) {
  if(!Number.isInteger(index) || !levels[index]) throw new RangeError('未知的钟楼关卡');
  const g={index,level:levels[index],paused:false,rounds:0,elapsed:0,playedTicks:0,tapes:[],events:[]};
  begin(g);
  g.events.length=0;
  return g;
}

function rewind(g) {
  g.mode='rewind';
  g.rewindFrom=g.tick;
  g.rewindAge=0;
  const rest={...g.player,moving:false,action:-1};
  // Pad the *next* take only. An early stop reverses exactly what was seen.
  while(g.trail.length<=TICKS) g.trail.push(rest);
  g.events.push('rewind');
}

function reverse(g) {
  g.rewind=++g.rewindAge/rewindTicks;
  if(g.rewindAge===rewindTicks) {
    if(g.tapes.length<g.level.limit) g.tapes.push(g.trail);
    else g.events.push('full');
    g.rounds++;
    begin(g);
    g.events.push('loop');
    return;
  }
  g.tick=Math.round(g.rewindFrom*(1+Math.cos(Math.PI*g.rewind))/2);
  g.player=g.trail[g.tick];
  Object.assign(g,g.history[g.tick]);
  sample(g);
}

export function pause(g,value) {
  g.paused=!!value;
  g.events.length=0;
}

export function step(g,input={}) {
  g.events.length=0;
  if(g.paused || g.mode==='won') return;
  if(input.reset) {
    Object.assign(g,createGame(g.index));
    g.events.push('reset');
    return;
  }
  if(g.mode==='rewind') {
    reverse(g);
    return;
  }
  if(input.undo) {
    if(g.tapes.length) {
      g.tapes.pop();
      begin(g);
      g.events.push('undo');
    }
    return;
  }
  // Time waits for the first deliberate input of each take.
  if(!g.tick && !input.x && !input.z && !input.interact && !input.record) return;
  g.tick++;
  g.elapsed=++g.playedTicks/HZ;
  sample(g);
  turn(g);
  move(g,input);
  power(g);
  remember(g);
  if(input.interact && powered(g.level.bell,g.pressed) && inside(g.player,g.level.bell)) {
    g.mode='won';
    g.events.push('win');
  } else if(g.tick===TICKS || (input.record && g.tapes.length<g.level.limit)) {
    rewind(g);
  } else if(input.record) {
    g.events.push('full');
  }
  g.prompt=prompt(g);
}
