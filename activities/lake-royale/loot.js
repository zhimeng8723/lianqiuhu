import {ELIMINATED,seedRandom} from './flight.js';
import {ammoNames,weapons} from './rifle.js';
import {zoneAt} from './zone.js';

export const GUN=0, AMMO=1, MED=2, PACK=3, HELMET=4, VEST=5, DROP=6, FRAG=7, SMOKE=8;
const airdropGun=3, groundGuns=[1,2,4];
export const lootColors=[0xffb96a,0xacc9dc,0x9ae8b4,0xbdaaf3,0x94d0fa,0x84b0fa,0xff884d,0xe8a864,0x9ad4d6];
const packCapacity=[120,210,300,400], medWeight=10, fragWeight=12, smokeWeight=10, pickupRadius=3.6;
export const MAX_AMMO_PER_TYPE=255, MAX_STACK=20;
const pickupOffsets=[[2.2,0],[0,2.2],[-2.2,0],[0,-2.2]];
export const MAX_DROPS=64, NO_OWNER=255, CRATE_TARGET=126000, CRATE_SLOTS=11;
export const supplyLimits=pack=>({ammo:MAX_AMMO_PER_TYPE,meds:MAX_STACK,frags:MAX_STACK,smokes:MAX_STACK,total:packCapacity[pack]});
export const packUsed=p=>p.reserve.reduce((sum,count)=>sum+count,0)+p.meds*medWeight+(p.frags || 0)*fragWeight+(p.smokes || 0)*smokeWeight;
export const itemCount=item=>item.stock ?? (item.type===AMMO?(item.value===2?15:36):1);

export function createLoot(arena,seed,zonePlan) {
  const random=seedRandom(seed+'/loot'), loot=[];
  const place=(x,z,type,value,tick=0)=>loot.push({x,z,type,value,tick});
  const streetSites=arena.lootSites;
  streetSites.forEach(([x,z],i)=>{
    const gun=groundGuns[Math.floor(random()*groundGuns.length)];
    place(x,z,GUN,gun);
    const floor=arena.heightAt(x,z);
    const close=pickupOffsets.map(([dx,dz])=>[x+dx,z+dz]).filter(([sx,sz])=>{
      const nearbyFloor=arena.floorAt?arena.floorAt(sx,sz):arena.heightAt(sx,sz);
      return arena.contains(sx,sz) && nearbyFloor!==null && Math.abs(nearbyFloor-floor)<=1.2 &&
        !arena.blocksShot?.((x+sx)*.5,(z+sz)*.5,floor+.75);
    });
    const [ax,az]=close[0] ?? [x,z];
    place(ax,az,AMMO,weapons[gun].ammoType);
    const [gx,gz]=close[1] ?? [x,z];
    const type=MED+i%4, tier=random();
    place(gx,gz,type,type===MED?1:tier<.57?1:tier<.9?2:3);
    const [tx,tz]=close[2] ?? close[0] ?? [x,z];
    if(i%3!==2) place(tx,tz,i%3===0?FRAG:SMOKE,1);
  });
  for(const tick of [975,1650,2170]) {
    const zone=zoneAt(arena,tick,zonePlan);
    const candidates=streetSites.filter(([x,z])=>Math.hypot(x-zone.nextX,z-zone.nextZ)<zone.next*.72);
    const [x,z]=candidates[Math.floor(random()*candidates.length)] ?? [zone.nextX,zone.nextZ];
    place(x,z,DROP,airdropGun,tick);
  }
  return loot;
}

export const isTaken=(taken,i)=>!!(taken[i>>3] & (1<<(i&7)));
const take=(taken,i)=>{taken[i>>3]|=1<<(i&7);};

export function lootName(item) {
  switch(item.type) {
    case GUN:return weapons[item.value].name;
    case AMMO:return ammoNames[item.value];
    case MED:return '医疗包';
    case PACK:return item.value+' 级背包';
    case HELMET:return item.value+' 级头盔';
    case VEST:return item.value+' 级防弹衣';
    case DROP:return '空投箱 · '+weapons[airdropGun].name;
    case FRAG:return '破片手雷';
    case SMOKE:return '烟雾弹';
    default:return '空投箱';
  }
}

function fittingCount(p,item) {
  const {type,value}=item, limits=supplyLimits(p.pack), free=Math.max(0,limits.total-packUsed(p));
  if(type===AMMO) return Math.max(0,Math.min(itemCount(item),limits.ammo-p.reserve[value],free));
  if(type===MED) return Math.max(0,Math.min(itemCount(item),limits.meds-p.meds,Math.floor(free/medWeight)));
  if(type===FRAG) return Math.max(0,Math.min(itemCount(item),limits.frags-(p.frags || 0),Math.floor(free/fragWeight)));
  if(type===SMOKE) return Math.max(0,Math.min(itemCount(item),limits.smokes-(p.smokes || 0),Math.floor(free/smokeWeight)));
  return 0;
}

function canCollect(p,item) {
  const {type,value}=item;
  switch(type) {
    case GUN:return !p.weapons.includes(value);
    case AMMO:case MED:case FRAG:case SMOKE:return fittingCount(p,item)>0;
    case PACK:return value>p.pack;
    case HELMET:return value>p.helmet;
    case VEST:return value>p.vest;
    default:return true;
  }
}

function pickupDistance(item,tick,p,arena) {
  const distance=(item.x-p.x)**2+(item.z-p.z)**2;
  if(distance>=pickupRadius**2 || tick<(item.tick ?? 0)) return Infinity;
  if(arena && Math.abs((item.y ?? arena.heightAt(item.x,item.z))-p.y)>2.1) return Infinity;
  if(arena?.blocksShot) for(const t of [.25,.5,.75]) {
    if(arena.blocksShot(p.x+(item.x-p.x)*t,p.z+(item.z-p.z)*t,p.y+.75)) return Infinity;
  }
  return distance;
}

export function crateItems(player) {
  if(player.stage!==ELIMINATED) return [];
  const items=[];
  for(let slot=0;slot<2;slot++) if(player.weapons[slot]) items.push({slot,type:GUN,value:player.weapons[slot],stock:player.loaded[slot]});
  for(let slot=0;slot<3;slot++) if(player.reserve[slot]) items.push({slot:slot+2,type:AMMO,value:slot,stock:player.reserve[slot]});
  if(player.meds) items.push({slot:5,type:MED,value:1,stock:player.meds});
  for(const [slot,type,key] of [[6,PACK,'pack'],[7,HELMET,'helmet'],[8,VEST,'vest']])
    if(player[key]) items.push({slot,type,value:player[key]});
  if(player.frags) items.push({slot:9,type:FRAG,value:1,stock:player.frags});
  if(player.smokes) items.push({slot:10,type:SMOKE,value:1,stock:player.smokes});
  return items.map(item=>({...item,x:player.x,y:player.y,z:player.z}));
}

function rowPriority(p,row) {
  if(!row.available) return -1;
  const {type,value}=row.item;
  if(type===PACK) return 8;
  if(type===HELMET || type===VEST) return 7;
  if(type===DROP) return 6;
  if(type===GUN) return p.weapons.includes(0)?5:1;
  if(type===MED) return 4;
  if(type===AMMO && p.weapons.some(id=>weapons[id]?.ammoType===value)) return 4;
  if(type===FRAG || type===SMOKE) return 3;
  return 2;
}

export function nearbyItems(loot,taken,drops,tick,p,arena,players=[]) {
  const rows=[];
  function add(item,target,source) {
    const distance=pickupDistance(item,tick,p,arena);
    if(Number.isFinite(distance)) rows.push({item,target,distance,available:canCollect(p,item),source});
  }
  loot.forEach((item,i)=>{if(!isTaken(taken,i)) add(item,i+1,item.type===DROP?{kind:'drop'}:{kind:'ground'});});
  drops.forEach(item=>add(item,-item.id,{kind:'ground'}));
  players.forEach((player,index)=>crateItems(player).forEach(item=>
    add(item,-CRATE_TARGET-1-index*CRATE_SLOTS-item.slot,{kind:'crate',ownerIndex:index})));
  return rows.sort((a,b)=>{
    const distDiff=a.distance-b.distance;
    if(Math.abs(distDiff)>0.04) return distDiff;
    return rowPriority(p,b)-rowPriority(p,a);
  });
}

export function autoPickup(rows,p,tick,owner) {
  let choice, best=0;
  for(const row of rows) {
    const {item,available}=row;
    if(!available || item.owner===owner && tick-item.tick<100) continue;
    let priority=0;
    if(item.type===GUN && p.weapons.includes(0)) priority=6;
    if(item.type===PACK || item.type===VEST || item.type===HELMET) priority=5;
    if(item.type===AMMO && p.reserve[item.value]<(item.value===2?45:120) &&
      p.weapons.some(id=>weapons[id]?.ammoType===item.value)) priority=4;
    if(item.type===MED && p.meds<5) priority=3;
    if(item.type===FRAG && (p.frags || 0)<3) priority=2;
    if(item.type===SMOKE && (p.smokes || 0)<2) priority=1;
    if(priority>best) {best=priority; choice=row;}
  }
  return choice?.target ?? 0;
}

export function equip(p,id,loaded=weapons[id].magazine) {
  if(p.weapons.includes(id)) return;
  const free=p.weapons.indexOf(0), slot=free<0?p.active:free;
  p.weapons[slot]=id; p.loaded[slot]=loaded;
  p.active=slot; p.reloadUntil=0;
}

function leaveOnGround(state,p,owner,type,value,stock) {
  const {x,y,z}=p;
  state.drops.push({id:++state.dropId,x,y,z,type,value,stock,tick:state.tick,owner});
}

const dropPosition=(p,arena)=>({x:p.x,z:p.z,y:arena.floorAt?.(p.x,p.z,p.y) ?? p.y});

export function quickPickupTarget(rows,p) {
  let bestRow=null, bestScore=0;
  for(const row of rows) {
    if(!row.available) continue;
    const {type,value}=row.item;
    if(type===GUN && !p.weapons.includes(0)) continue;
    let score=rowPriority(p,row);
    if(score>bestScore) {bestScore=score; bestRow=row;}
  }
  return bestRow?.target ?? 0;
}

export function collect(state,p,arena,owner,target=0) {
  const {loot,taken,drops,tick}=state;
  if(!target) {
    const rows=nearbyItems(loot,taken,drops,tick,p,arena,state.players);
    target=quickPickupTarget(rows,p);
  }
  if(!target) return false;
  const crateOffset=-target-CRATE_TARGET-1;
  const cratePlayer=crateOffset>=0?state.players[Math.floor(crateOffset/CRATE_SLOTS)]:null;
  const crateSlot=crateOffset%CRATE_SLOTS;
  const dropIndex=target<0 && !cratePlayer?drops.findIndex(item=>item.id===-target):-1;
  const item=cratePlayer?crateItems(cratePlayer).find(row=>row.slot===crateSlot):target>0?loot[target-1]:drops[dropIndex];
  if(!item || target>0 && isTaken(taken,target-1) || !canCollect(p,item) ||
    !Number.isFinite(pickupDistance(item,tick,p,arena))) return false;
  const {type,value}=item, gun=type===DROP?airdropGun:value;
  const replacing=(type===GUN || type===DROP) && !p.weapons.includes(gun) && !p.weapons.includes(0);
  if(replacing && dropIndex<0 && drops.length>=MAX_DROPS) return false;
  const oldGun=p.weapons[p.active], oldMagazine=p.loaded[p.active];
  const count=fittingCount(p,item);
  switch(type) {
    case GUN:equip(p,value,item.stock); break;
    case AMMO:case MED:case FRAG:case SMOKE: {
      const remaining=itemCount(item)-count;
      if(remaining && dropIndex<0 && !cratePlayer && drops.length>=MAX_DROPS) return false;
      if(type===AMMO) p.reserve[value]+=count;
      else if(type===MED) p.meds+=count;
      else if(type===FRAG) p.frags=(p.frags || 0)+count;
      else p.smokes=(p.smokes || 0)+count;
      if(cratePlayer && remaining) {
        if(type===AMMO) cratePlayer.reserve[value]=remaining;
        else if(type===MED) cratePlayer.meds=remaining;
        else if(type===FRAG) cratePlayer.frags=remaining;
        else cratePlayer.smokes=remaining;
        return true;
      }
      if(remaining && dropIndex>=0) {item.stock=remaining; return true;}
      if(remaining) {
        const {x,z}=item;
        leaveOnGround(state,{x,y:item.y ?? arena.heightAt(x,z),z},NO_OWNER,type,value,remaining);
      }
      break;
    }
    case PACK:p.pack=value; break;
    case HELMET:p.helmet=value; break;
    case VEST:p.vest=value; break;
    case DROP: {
      const {ammoType}=weapons[gun];
      equip(p,gun); p.pack=p.vest=p.helmet=3;
      p.reserve[ammoType]+=fittingCount(p,{type:AMMO,value:ammoType,stock:32});
      p.meds+=fittingCount(p,{type:MED,value:1,stock:2});
      p.frags=(p.frags || 0)+fittingCount(p,{type:FRAG,value:1,stock:1});
      p.smokes=(p.smokes || 0)+fittingCount(p,{type:SMOKE,value:1,stock:1});
      break;
    }
  }
  if(cratePlayer) {
    if(crateSlot<2) cratePlayer.weapons[crateSlot]=cratePlayer.loaded[crateSlot]=0;
    else if(crateSlot<5) cratePlayer.reserve[crateSlot-2]=0;
    else if(crateSlot===5) cratePlayer.meds=0;
    else if(crateSlot<9) cratePlayer[['pack','helmet','vest'][crateSlot-6]]=0;
    else if(crateSlot===9) cratePlayer.frags=0;
    else cratePlayer.smokes=0;
  } else if(dropIndex>=0) drops.splice(dropIndex,1);
  else take(taken,target-1);
  if(replacing) leaveOnGround(state,dropPosition(p,arena),owner,GUN,oldGun,oldMagazine);
  return true;
}

export function collectAll(state,p,arena,owner) {
  const {loot,taken,drops,tick}=state;
  // Pass 1: upgrade backpack first so extra capacity is unlocked immediately
  for(let pass=0;pass<24;pass++) {
    const rows=nearbyItems(loot,taken,drops,tick,p,arena,state.players);
    let picked=false;
    for(const row of rows) {
      if(!row.available) continue;
      const {type,value}=row.item;
      if(type===GUN && !p.weapons.includes(0)) continue;
      if(type===DROP && !p.weapons.includes(0) && p.pack===3 && p.helmet===3 && p.vest===3) continue;
      if(type===AMMO && !p.weapons.some(id=>weapons[id]?.ammoType===value) && p.reserve[value]>=36) continue;
      if(collect(state,p,arena,owner,row.target)) {picked=true; break;}
    }
    if(!picked) break;
  }
}

export function dropFromPack(state,p,arena,owner,target) {
  const slot=target>>8, count=target&255;
  if(!count || state.drops.length>=MAX_DROPS) return;
  if(slot<3 && count<=p.reserve[slot]) {
    p.reserve[slot]-=count;
    leaveOnGround(state,dropPosition(p,arena),owner,AMMO,slot,count);
  } else if(slot===3 && count<=p.meds-Number(Boolean(p.healUntil))) {
    p.meds-=count;
    leaveOnGround(state,dropPosition(p,arena),owner,MED,1,count);
  } else if((slot===4 || slot===5) && count===1 && p.weapons[slot-4]) {
    const weaponSlot=slot-4;
    leaveOnGround(state,dropPosition(p,arena),owner,GUN,p.weapons[weaponSlot],p.loaded[weaponSlot]);
    p.weapons[weaponSlot]=p.loaded[weaponSlot]=0;
    if(p.active===weaponSlot) {p.active=1-weaponSlot; p.reloadUntil=0;}
  } else if(slot===6 && count<=(p.frags || 0)) {
    p.frags-=count;
    leaveOnGround(state,dropPosition(p,arena),owner,FRAG,1,count);
  } else if(slot===7 && count<=(p.smokes || 0)) {
    p.smokes-=count;
    leaveOnGround(state,dropPosition(p,arena),owner,SMOKE,1,count);
  }
}
