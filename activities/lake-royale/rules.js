import {ABOARD,BOARD_TICK,createRoute,ELIMINATED,flyPlayer,GLIDING,GROUND,PENDING,seedRandom,WAITING} from './flight.js';
import {collect,collectAll,createLoot,dropFromPack,equip} from './loot.js';
import {armorReduction,useRifle,yawByte,pitchByte} from './rifle.js';
import {DROP_ITEM,HEAL,ITEM_TARGET,LOOT_ALL,PICKUP,SELECT_FIRST,SELECT_SECOND,SWITCH,THROW_FRAG,THROW_SMOKE} from './commands.js';
import {moveOnFoot} from './movement.js';
import {bearingRad,bearingSector} from './bearing.js';
import {STEP_MS} from './timing.js';
import {circles,createZonePlan,LAST_TICK,zoneAt} from './zone.js';

export {STEP_MS};
export const MAX_PLAYERS=40, MAX_THROWS=16;
export const FRAG_FUSE=24, SMOKE_FUSE=14, SMOKE_DURATION=120, SMOKE_RADIUS=6.5, FRAG_RADIUS=8.5, FRAG_MAX_DAMAGE=95;
export {circles,LAST_TICK,zoneAt};
export const HEAL_TICKS=23;
const firstBotTick=505, lastBotTick=circles.at(-2)[0];
const earlyBotLimit=4, earlyBotSpacingTicks=35;

export function newRound(arena,humanCount,seed) {
  const route=createRoute(arena.perimeter,seed), zonePlan=createZonePlan(arena,seed);
  const loot=createLoot(arena,seed,zonePlan);
  const players=Array.from({length:MAX_PLAYERS},(_,i)=>{
    const [x,z]=arena.rallySites[i] || arena.rally;
    const stage=i<humanCount?WAITING:PENDING;
    return {x,z,y:stage===WAITING?arena.heightAt(x,z):0,stage,swimming:false,hp:100,rank:0,shot:-1,yaw:route.yaw,pitch:0,weapons:[0,0],loaded:[0,0],active:0,
      reserve:[0,0,0],pack:0,helmet:0,vest:0,meds:0,frags:0,smokes:0,reloadUntil:0,healUntil:0,hit:0,kills:0,hurtTick:0,hurtSector:0};
  });
  const random=seedRandom(seed+'/bots'), bots=players.slice(humanCount).map((_,i,list)=>({
    slot:humanCount+i,
    tick:Math.floor(firstBotTick+(lastBotTick-firstBotTick)*((i+random()*.45)/list.length)**1.25),
    seed:random()
  }));
  return {tick:0,players,route,zonePlan,loot,taken:new Uint8Array(Math.ceil(loot.length/8)),drops:[],dropId:0,throws:[],throwId:0,bots,nextBot:0,over:false};
}

function placeBots(state,arena,zone) {
  const humanCount=state.bots[0]?.slot ?? MAX_PLAYERS;
  const earlySlots=Math.min(earlyBotLimit,state.bots.length);
  let early=state.nextBot<earlySlots && state.tick>=BOARD_TICK+60 && state.tick%earlyBotSpacingTicks===0 &&
    state.players.slice(0,humanCount).some(p=>p.stage===GROUND && p.weapons[p.active] && !p.swimming);
  while(state.bots[state.nextBot] && (state.bots[state.nextBot].tick<=state.tick || early)) {
    const {slot,seed}=state.bots[state.nextBot], p=state.players[slot];
    const sites=arena.lootSites, targets=state.players.filter(q=>q.stage===GROUND);
    const humanTargets=state.nextBot<earlySlots?state.players.slice(0,humanCount).filter(q=>q.stage===GROUND):[];
    let best, score=-Infinity;
    const start=Math.floor(seed*sites.length);
    for(let j=0;j<sites.length;j++) {
      const point=sites[(start+j)%sites.length], [x,z]=point;
      const radius=Math.hypot(x-zone.x,z-zone.z);
      if(radius>zone.radius*.88) continue;
      const distance=targets.reduce((n,q)=>Math.min(n,(q.x-x)**2+(q.z-z)**2),130**2);
      if(distance<42**2) continue;
      const humanDistance=humanTargets.reduce((n,q)=>Math.min(n,(q.x-x)**2+(q.z-z)**2),160**2);
      const rating=humanTargets.length?-Math.abs(humanDistance-70**2)-j*.3:
        Math.min(distance,85**2)-Math.abs(radius-zone.radius*.61)*8-j*.3;
      if(rating>score) {best=point; score=rating;}
    }
    if(!best && early && state.bots[state.nextBot].tick>state.tick) break;
    early=false;
    state.nextBot++;
    best ??= arena.nearest(zone.x,zone.z);
    [p.x,p.z]=best; p.y=arena.heightAt(...best); p.stage=GROUND;
    equip(p,slot%3===0?1:2); p.reserve[slot%3===0?0:1]=42;
    if(slot%4===0) p.vest=1;
  }
}

export function clearShot(arena,from,to,throws=[]) {
  const dx=to.x-from.x,dz=to.z-from.z,steps=Math.ceil(Math.hypot(dx,dz)/2);
  const y=(from.feet ?? arena.heightAt(from.x,from.z))+1.7,dy=(to.feet ?? arena.heightAt(to.x,to.z))+1.4-y;
  const smokes=throws.filter(t=>t.type===1 && t.active===1);
  for(let i=1;i<steps;i++) {
    const x=from.x+dx*i/steps,z=from.z+dz*i/steps,h=y+dy*i/steps;
    if(arena.blocksShot?.(x,z,h) || h<=arena.heightAt(x,z)) return false;
    for(const s of smokes) if((x-s.x)**2+(z-s.z)**2+(h-s.y-1.2)**2<(SMOKE_RADIUS*.85)**2) return false;
  }
  return true;
}

function throwProjectile(state,p,owner,type) {
  if(!state.throws) state.throws=[];
  if(state.throws.length>=MAX_THROWS) return;
  const stockKey=type===0?'frags':'smokes';
  if(!(p[stockKey]>0)) return;
  p[stockKey]--;
  p.healUntil=0;
  const launchPitch=Math.max(-0.5,Math.min(0.95,p.pitch+0.22)), speed=18;
  const horiz=Math.cos(launchPitch)*speed;
  state.throwId=((state.throwId || 0)%65534)+1;
  state.throws.push({
    id:state.throwId,type,active:0,timer:type===0?FRAG_FUSE:SMOKE_FUSE,owner,
    x:p.x+Math.sin(p.yaw)*.5,y:(p.feet ?? p.y)+1.55,z:p.z-Math.cos(p.yaw)*.5,
    vx:Math.sin(p.yaw)*horiz,vy:Math.sin(launchPitch)*speed,vz:-Math.cos(p.yaw)*horiz
  });
}

function stepThrows(state,arena,players,recordHit) {
  if(!state.throws?.length) return;
  const subDt=STEP_MS/2000;
  for(let k=state.throws.length-1;k>=0;k--) {
    const t=state.throws[k];
    if(t.active===1) {
      if(t.type===0) {state.throws.splice(k,1); continue;}
      t.timer--;
      if(t.timer<=0) state.throws.splice(k,1);
      continue;
    }
    for(let sub=0;sub<2;sub++) {
      t.vy-=14*subDt;
      const nx=t.x+t.vx*subDt, nz=t.z+t.vz*subDt, ny=t.y+t.vy*subDt;
      if(arena.blocksShot?.(nx,nz,ny)) {t.vx*=-.35; t.vz*=-.35;}
      else {t.x=nx; t.z=nz;}
      const ground=arena.floorAt?.(t.x,t.z,t.y) ?? arena.heightAt(t.x,t.z);
      if(ny<=ground+.08) {
        t.y=ground+.08;
        if(Math.abs(t.vy)>2.2) t.vy=-t.vy*.35; else t.vy=0;
        t.vx*=.55; t.vz*=.55;
      } else t.y=ny;
    }
    t.timer--;
    if(t.timer<=0) {
      if(t.type===0) {
        t.active=1; t.timer=1;
        for(const [j,q] of players.entries()) {
          if(!q.hp || q.stage!==GROUND) continue;
          const qy=(q.feet ?? q.y)+1;
          const dist=Math.hypot(q.x-t.x,qy-(t.y+.25),q.z-t.z);
          if(dist>=FRAG_RADIUS) continue;
          let blocked=false;
          if(arena.blocksShot) for(const s of [.25,.5,.75]) {
            if(arena.blocksShot(t.x+(q.x-t.x)*s,t.z+(q.z-t.z)*s,t.y+.3+(qy-t.y-.3)*s)) {blocked=true; break;}
          }
          if(blocked) continue;
          const hit=FRAG_MAX_DAMAGE*(1-dist/FRAG_RADIUS)*(1-armorReduction(q.vest));
          recordHit(j,hit,t.owner,t);
        }
      } else {
        t.active=1; t.timer=SMOKE_DURATION;
      }
    }
  }
}

function eliminate(p,rank) {
  p.hp=0; p.rank=rank; p.stage=ELIMINATED;
  p.reloadUntil=p.healUntil=0; p.swimming=false;
}

// The room owner resolves movement and item claims before simultaneous damage.
export function stepRound(state,arena,inputs,departed=new Set()) {
  if(state.over) return;
  const tick=++state.tick, {players,route}=state, zone=zoneAt(arena,tick,state.zonePlan);
  placeBots(state,arena,zone);
  const alive=players.reduce((n,p)=>n+Number(p.hp>0),0);
  const damage=players.map(()=>0), attackers=players.map(()=>-1), largestHit=players.map(()=>0);
  const botSlots=new Set(state.bots.map(bot=>bot.slot));
  function recordHit(target,hit,owner,source) {
    if(botSlots.has(owner)) hit*=.5;
    damage[target]+=hit;
    if(hit<=largestHit[target]) return;
    largestHit[target]=hit; attackers[target]=owner;
    const victim=players[target];
    const directional=source.x!==victim.x || source.z!==victim.z;
    victim.hurtTick=directional?tick:0;
    victim.hurtSector=directional?bearingSector(bearingRad(victim,source)):0;
  }
  for(const [i,p] of players.entries()) {
    if(!p.hp || p.stage===PENDING) continue;
    if(departed.has(i)) {eliminate(p,alive); continue;}
    const input=inputs[i];
    if(input?.length>=5) {p.yaw=input[3]; p.pitch=input[4];}
    if(p.stage===WAITING && tick<BOARD_TICK) {
      moveOnFoot(p,arena,input,STEP_MS/1000); continue;
    }
    if(p.stage!==GROUND) {flyPlayer(p,arena,route,tick,input,i); continue;}
    moveOnFoot(p,arena,input,STEP_MS/1000);
    if(p.swimming) {p.reloadUntil=p.healUntil=0; continue;}
    if(input?.[PICKUP]) collect(state,p,arena,i,input[ITEM_TARGET]);
    if(input?.[LOOT_ALL]) collectAll(state,p,arena,i);
    if(input?.[DROP_ITEM]) dropFromPack(state,p,arena,i,input[ITEM_TARGET]);
    if(input?.[THROW_FRAG]) throwProjectile(state,p,i,0);
    if(input?.[THROW_SMOKE]) throwProjectile(state,p,i,1);
    const slot=input?.[SELECT_FIRST]?0:input?.[SELECT_SECOND]?1:input?.[SWITCH]?1-p.active:p.active;
    if(slot!==p.active && p.weapons[slot]) {p.active=slot; p.reloadUntil=0;}
    if(p.healUntil && tick>=p.healUntil) {
      p.hp=Math.min(100,p.hp+52); p.meds--; p.healUntil=0;
    }
    if(input?.[HEAL] && p.meds && p.hp<100 && !p.healUntil && !p.reloadUntil) p.healUntil=tick+HEAL_TICKS;
    if(input?.[2]) p.healUntil=0;
  }
  for(const [i,p] of players.entries()) {
    if(!p.hp || p.stage!==GROUND) continue;
    if(Math.hypot(p.x-zone.x,p.z-zone.z)>zone.radius) damage[i]+=zone.damage;
    if(!p.swimming) useRifle(p,inputs[i],tick,arena,players,(target,hit)=>recordHit(target,hit,i,p));
  }
  stepThrows(state,arena,players,recordHit);
  for(const [i,p] of players.entries()) {
    if(damage[i]<=0) continue;
    if(largestHit[i]) p.healUntil=0;
    p.hp=Math.max(0,p.hp-damage[i]);
    if(!p.hp) {
      eliminate(p,alive);
      if(attackers[i]>=0) players[attackers[i]].kills++;
    }
  }
  const remaining=players.filter(p=>p.hp>0);
  if(tick>=BOARD_TICK && (remaining.length<=1 || tick>=LAST_TICK)) {
    remaining.sort((a,b)=>b.hp-a.hp || Math.hypot(a.x-zone.x,a.z-zone.z)-Math.hypot(b.x-zone.x,b.z-zone.z));
    remaining.forEach((p,i)=>{p.rank=i+1;});
    state.over=true;
  }
}

const coordinate=n=>Math.round(n*16)/16;
export function snapshot(state) {
  return {tick:state.tick,over:state.over,taken:state.taken.slice(),
    drops:state.drops.map(item=>({...item,x:coordinate(item.x),y:coordinate(item.y),z:coordinate(item.z)})),
    throws:(state.throws || []).map(t=>({id:t.id,x:coordinate(t.x),y:coordinate(t.y),z:coordinate(t.z),type:t.type,active:t.active,timer:t.timer})),
    players:state.players.map(p=>({
    x:coordinate(p.x),z:coordinate(p.z),y:coordinate(p.y),hp:Math.ceil(p.hp),rank:p.rank,stage:p.stage,shot:p.shot,
    swimming:p.swimming,
    yaw:yawByte(p.yaw),pitch:pitchByte(p.pitch),
    weapons:p.weapons.slice(),loaded:p.loaded.slice(),reserve:p.reserve.slice(),
    active:p.active,hit:p.hit,pack:p.pack,helmet:p.helmet,vest:p.vest,meds:p.meds,frags:p.frags || 0,smokes:p.smokes || 0,
    kills:p.kills,command:p.command || 0,hurtTick:p.hurtTick || 0,hurtSector:p.hurtSector || 0,
    reload:Math.max(0,p.reloadUntil-state.tick),heal:Math.max(0,p.healUntil-state.tick)
  }))};
}

export const airborne=p=>p.stage===ABOARD || p.stage===GLIDING;
