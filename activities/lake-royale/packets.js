import {ELIMINATED,GLIDING,GROUND,PENDING,WAITING} from './flight.js';
import {HEAL_TICKS,LAST_TICK,MAX_PLAYERS,MAX_THROWS} from './rules.js';
import {pitchRadians,weapons,yawRadians} from './rifle.js';
import {AMMO,FRAG,GUN,MAX_AMMO_PER_TYPE,MAX_DROPS,MAX_STACK,MED,NO_OWNER,SMOKE} from './loot.js';

const rowSize=32;
const dropSize=16;
const throwSize=10;
const continuationRow=7, continuationSize=4+continuationRow*MAX_PLAYERS;
const noFall=-32768;
const encode=bytes=>btoa(String.fromCharCode(...bytes));
function decode(text,length) {
  if(typeof text!=='string' || text.length!==Math.ceil(length/3)*4) return null;
  try {
    const bytes=Uint8Array.from(atob(text),c=>c.charCodeAt(0));
    return bytes.length===length?bytes:null;
  } catch {return null;}
}

function packDrops(drops) {
  const buffer=new ArrayBuffer(dropSize*drops.length), view=new DataView(buffer);
  drops.forEach((item,i)=>{
    const at=i*dropSize;
    view.setUint32(at,item.id); view.setInt16(at+4,item.x*16); view.setInt16(at+6,item.z*16); view.setInt16(at+8,item.y*16);
    view.setUint16(at+10,item.tick);
    new Uint8Array(buffer,at+12,4).set([item.type,item.value,item.stock,item.owner]);
  });
  return encode(new Uint8Array(buffer));
}

function unpackDrops(encoded,tick,{minX,maxX,minZ,maxZ}) {
  if(typeof encoded!=='string' || encoded.length>Math.ceil(MAX_DROPS*dropSize/3)*4) return null;
  const length=encoded.length/4*3-(encoded.endsWith('==')?2:encoded.endsWith('=')?1:0);
  if(length%dropSize || length/dropSize>MAX_DROPS) return null;
  const bytes=decode(encoded,length);
  if(!bytes) return null;
  const view=new DataView(bytes.buffer), drops=[], ids=new Set();
  for(let at=0;at<length;at+=dropSize) {
    const id=view.getUint32(at), x=view.getInt16(at+4)/16,z=view.getInt16(at+6)/16,y=view.getInt16(at+8)/16;
    const added=view.getUint16(at+10), [type,value,stock,owner]=bytes.subarray(at+12,at+16);
    if(!id || id>MAX_PLAYERS*LAST_TICK || ids.has(id) || x<minX || x>maxX || z<minZ || z>maxZ || y< -32 || y>180 ||
      added>tick || owner>=MAX_PLAYERS && owner!==NO_OWNER) return null;
    if(type===GUN?(!weapons[value] || stock>weapons[value].magazine):
      type===AMMO?(value>2 || stock<1 || stock>MAX_AMMO_PER_TYPE):
      (type!==MED && type!==FRAG && type!==SMOKE) || value!==1 || stock<1 || stock>MAX_STACK) return null;
    ids.add(id); drops.push({id,x,y,z,type,value,stock,tick:added,owner});
  }
  return drops;
}

function packThrows(throws=[]) {
  const list=throws.slice(0,MAX_THROWS);
  const buffer=new ArrayBuffer(throwSize*list.length), view=new DataView(buffer);
  list.forEach((t,i)=>{
    const at=i*throwSize;
    view.setUint16(at,t.id); view.setInt16(at+2,Math.round(t.x*16)); view.setInt16(at+4,Math.round(t.y*16)); view.setInt16(at+6,Math.round(t.z*16));
    new Uint8Array(buffer,at+8,2).set([t.type,(t.active?128:0)|Math.min(127,Math.max(0,t.timer))]);
  });
  return encode(new Uint8Array(buffer));
}

function unpackThrows(encoded,{minX,maxX,minZ,maxZ}) {
  if(typeof encoded!=='string' || encoded.length>Math.ceil(MAX_THROWS*throwSize/3)*4) return null;
  const length=encoded.length/4*3-(encoded.endsWith('==')?2:encoded.endsWith('=')?1:0);
  if(length%throwSize || length/throwSize>MAX_THROWS) return null;
  const bytes=decode(encoded,length);
  if(!bytes) return null;
  const view=new DataView(bytes.buffer), throws=[];
  for(let at=0;at<length;at+=throwSize) {
    const id=view.getUint16(at), x=view.getInt16(at+2)/16, y=view.getInt16(at+4)/16, z=view.getInt16(at+6)/16;
    const [type,stateByte]=bytes.subarray(at+8,at+10);
    if(!id || x<minX-50 || x>maxX+50 || z<minZ-50 || z>maxZ+50 || y< -32 || y>180 || type>1) return null;
    throws.push({id,x,y,z,type,active:stateByte>>7,timer:stateByte&127});
  }
  return throws;
}

export function packState({tick,over,taken,drops,throws,players}) {
  const buffer=new ArrayBuffer(rowSize*MAX_PLAYERS), view=new DataView(buffer);
  players.forEach((p,i)=>{
    const offset=i*rowSize;
    view.setInt16(offset,Math.round(p.x*16));
    view.setInt16(offset+2,Math.round(p.z*16));
    view.setInt16(offset+4,Math.round(p.y*16));
    view.setUint16(offset+6,p.shot+1);
    view.setUint16(offset+8,p.command);
    new Uint8Array(buffer,offset+10,rowSize-10).set([
      p.hp,p.rank,p.stage,p.yaw,p.pitch,p.active|(p.hit<<1)|(Number(p.swimming)<<2),...p.weapons,...p.loaded,...p.reserve,
      p.pack|(p.helmet<<2)|(p.vest<<4),p.meds,p.kills,p.reload,p.heal,p.frags || 0,p.smokes || 0
    ]);
    // One 12-bit round tick and one of 16 horizontal bearings. Tick zero means no source.
    view.setUint16(offset+30,(p.hurtTick<<4)|p.hurtSector);
  });
  return [tick,Number(over),encode(taken),encode(new Uint8Array(buffer)),packDrops(drops),packThrows(throws)];
}

export function unpackState(packet,world,arena) {
  if(!Array.isArray(packet) || packet.length!==6) return null;
  const [tick,over,takenData,rows,dropped,thrown]=packet;
  if(!Number.isInteger(tick) || tick<0 || tick>LAST_TICK || (over!==0 && over!==1)) return null;
  const taken=decode(takenData,world.taken.length), bytes=decode(rows,rowSize*MAX_PLAYERS);
  const drops=unpackDrops(dropped,tick,arena.bounds), throws=unpackThrows(thrown,arena.bounds);
  if(!taken || !bytes || !drops || !throws) return null;
  const view=new DataView(bytes.buffer), players=[];
  const {minX,maxX,minZ,maxZ}=arena.bounds;
  for(let i=0;i<bytes.length;i+=rowSize) {
    const x=view.getInt16(i)/16,z=view.getInt16(i+2)/16,y=view.getInt16(i+4)/16,shot=view.getUint16(i+6)-1;
    const command=view.getUint16(i+8);
    const hurt=view.getUint16(i+30), hurtTick=hurt>>4, hurtSector=hurt&15;
    const [hp,rank,stage,yaw,pitch,flags,gun1,gun2,load1,load2,reserve0,reserve1,reserve2,gear,meds,kills,reload,heal,frags,smokes]=
      bytes.subarray(i+10,i+rowSize);
    if(x<minX-200 || x>maxX+200 || z<minZ-200 || z>maxZ+200 || y< -32 || y>180 || shot>tick || hp>100 || rank>MAX_PLAYERS ||
      stage>ELIMINATED || (!hp)!==(stage===ELIMINATED) || !rank && over || flags>7 ||
      (flags&4) && stage!==GROUND && stage!==WAITING || gun1>=weapons.length || gun2>=weapons.length ||
      load1>(weapons[gun1]?.magazine || 0) || load2>(weapons[gun2]?.magazine || 0) ||
      Math.max(reserve0,reserve1,reserve2)>MAX_AMMO_PER_TYPE || gear>63 || meds>MAX_STACK || frags>MAX_STACK || smokes>MAX_STACK ||
      kills>=MAX_PLAYERS || reload>22 || heal>HEAL_TICKS || command>tick || hurtTick>tick || !hurtTick && hurtSector) return null;
    players.push({x,z,y,hp,rank,stage,shot,yaw,pitch,active:flags&1,hit:flags>>1&1,swimming:Boolean(flags&4),weapons:[gun1,gun2],loaded:[load1,load2],
      reserve:[reserve0,reserve1,reserve2],pack:gear&3,helmet:gear>>2&3,vest:gear>>4,meds,frags,smokes,kills,reload,heal,command,hurtTick,hurtSector});
  }
  return {tick,over:Boolean(over),taken,drops,throws,players};
}

// Rendering snapshots round positions and health. Keep the extra simulation state needed for handoff.
export function packContinuation(world) {
  const buffer=new ArrayBuffer(continuationSize), view=new DataView(buffer);
  view.setUint32(0,world.dropId);
  world.players.forEach((p,i)=>{
    const at=4+i*continuationRow;
    view.setInt16(at,p.fallSpeed==null?noFall:Math.round(p.fallSpeed*128));
    view.setInt16(at+2,Math.round((p.landingX ?? 0)*16));
    view.setInt16(at+4,Math.round((p.landingZ ?? 0)*16));
    view.setUint8(at+6,Math.floor((Math.ceil(p.hp)-p.hp)*256));
  });
  return encode(new Uint8Array(buffer));
}

export function restoreRound(world,state,continuation,arena) {
  const data=decode(continuation,continuationSize);
  if(!data || state.over) return false;
  const view=new DataView(data.buffer), dropId=view.getUint32(0);
  if(dropId>MAX_PLAYERS*LAST_TICK || state.drops.some(item=>item.id>dropId)) return false;
  const {minX,maxX,minZ,maxZ}=arena.bounds, players=[];
  for(const [i,p] of state.players.entries()) {
    const at=4+i*continuationRow, fall=view.getInt16(at);
    const landingX=view.getInt16(at+2)/16, landingZ=view.getInt16(at+4)/16;
    if(p.stage===GLIDING && (landingX<minX || landingX>maxX || landingZ<minZ || landingZ>maxZ)) return false;
    players.push({...p,hp:p.hp? p.hp-view.getUint8(at+6)/256 : 0,
      yaw:yawRadians(p.yaw),pitch:pitchRadians(p.pitch),
      weapons:p.weapons.slice(),loaded:p.loaded.slice(),reserve:p.reserve.slice(),
      feet:p.stage===GROUND || p.stage===WAITING?p.y:undefined,
      fallSpeed:fall===noFall?null:fall/128,landingX,landingZ,
      reloadUntil:p.reload?state.tick+p.reload:0,healUntil:p.heal?state.tick+p.heal:0});
  }
  const nextBot=world.bots.findIndex(({slot})=>players[slot].stage===PENDING);
  Object.assign(world,{tick:state.tick,players,dropId,taken:state.taken.slice(),
    drops:state.drops.map(item=>({...item})),throws:state.throws.map(t=>({...t})),
    nextBot:nextBot<0?world.bots.length:nextBot});
  return true;
}
