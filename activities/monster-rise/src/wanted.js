import {WANTED_THRESHOLDS} from './config.js';
import {forestProtected,regionAt} from './world.js';

export function createWanted() {
  return {heat:0,phase:'calm',lastCrime:-100,lastSeen:-100,lastFloorExit:-100,lastKnown:null,nextDecay:null,lastRegion:'forest'};
}
export function addHeat(game,value,x,z) {
  const s=game.state;
  if(forestProtected(s)||value<=0)return;
  const w=s.wanted;
  w.heat=Math.min(WANTED_THRESHOLDS[6],w.heat+value);
  w.lastCrime=s.time;w.lastKnown={x,z,time:s.time};w.nextDecay=null;
}
export function reportDamage(game,x,z) {
  if(forestProtected(game.state))return;
  const s=game.state,w=s.wanted;w.lastCrime=s.time;w.lastKnown={x,z,time:s.time};w.nextDecay=null;
}
export function markSeen(game) {
  const s=game.state,w=s.wanted;
  w.lastSeen=s.time;w.lastKnown={x:s.player.x,z:s.player.z,time:s.time};w.nextDecay=null;
}
export function updateThreat(game) {
  const s=game.state,w=s.wanted,p=s.player,region=regionAt(p.x,p.z),protectedNow=forestProtected(s);
  const protectionChanged=s.forestProtection!==undefined&&s.forestProtection!==protectedNow;
  s.forestProtection=protectedNow;
  if(protectedNow){w.heat=0;w.lastKnown=null;w.nextDecay=null;}
  if(region==='industrial'&&w.lastRegion!==region&&!s.finalAlert){
    w.heat=Math.max(w.heat,WANTED_THRESHOLDS[3]);w.lastCrime=s.time;w.lastKnown={x:p.x,z:p.z,time:s.time};w.nextDecay=null;
    game.emit('industrialEntry',{});
  }
  if(w.lastRegion==='industrial'&&region!=='industrial'){w.lastFloorExit=s.time;w.nextDecay=null;}
  w.lastRegion=region;s.region=region;
  const floor=region==='industrial'?3:0;
  let level=WANTED_THRESHOLDS.reduce((level,t,i)=>w.heat>=t?i:level,0);
  const quietSince=Math.max(w.lastCrime,w.lastSeen,w.lastFloorExit),quiet=s.time-quietSince;
  if(level>floor&&!s.finalAlert&&!protectedNow&&quiet>=10){
    if(w.nextDecay===null)w.nextDecay=quietSince+10;
    while(s.time+1e-8>=w.nextDecay&&level>floor){level--;w.heat=WANTED_THRESHOLDS[level];w.nextDecay+=8;}
  }
  const threat=s.finalAlert?6:protectedNow?0:Math.max(level,floor);
  const phase=threat===0?'calm':s.time-w.lastSeen<.15?'chase':quiet>=10?'escaping':'search';
  if(threat!==s.threat){s.threat=threat;s.stats.maxThreat=Math.max(threat,s.stats.maxThreat);game.emit('threat',{level:threat});}
  if(phase!==w.phase){w.phase=phase;game.emit('wantedState',{phase});}
  if(protectionChanged)game.emit('forestProtection',{enabled:protectedNow,stage:p.stage});
}
