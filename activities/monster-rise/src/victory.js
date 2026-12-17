import {clamp} from './config.js';

export const VICTORY_DURATION=4.8;
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};

export function victorySequence(state){
  return state.status==='celebrating'||state.status==='paused'&&state.resumeStatus==='celebrating'?state.victory:null;
}

/** Keep the defeated giant's pose in the save, independent of live enemy removal. */
export function beginVictory(game,guardian){
  const s=game.state,p=s.player;
  if(s.status!=='playing')return;
  s.victory={elapsed:0,guardian:{...guardian}};s.status='celebrating';
  p.vx=0;p.vz=0;p.dashTime=0;p.attackAnim=0;p.skillAnim=0;p.hitFlash=0;
  p.yaw=Math.atan2(guardian.x-p.x,guardian.z-p.z);
  game.emit('victoryStart',{x:guardian.x,z:guardian.z});
}

export function stepVictory(game,dt){
  const v=game.state.victory,before=v.elapsed;v.elapsed=Math.min(VICTORY_DURATION,v.elapsed+dt);
  if(before<1.7&&v.elapsed>=1.7)game.emit('victoryImpact',{x:v.guardian.x,z:v.guardian.z});
  if(before<2.8&&v.elapsed>=2.8)game.emit('victoryRoar',{x:game.state.player.x,z:game.state.player.z});
  if(v.elapsed>=VICTORY_DURATION-1e-9){v.elapsed=VICTORY_DURATION;game.state.status='won';game.emit('ended',{won:true,reason:'guardian'});}
}

/** A deliberate fall, short ground hold, then a bright shrinking energy remnant. */
export function victoryGuardianPose(victory){
  const e=victory.guardian,t=victory.elapsed,fall=smooth((t-.18)/1.52),fade=smooth((t-2.5)/.8);
  const yaw=e.yaw||0,dx=e.dx??Math.sin(yaw),dz=e.dz??Math.cos(yaw),localX=dx*Math.cos(yaw)-dz*Math.sin(yaw),localZ=dx*Math.sin(yaw)+dz*Math.cos(yaw);
  return {x:dx*.55*fall,y:0,z:dz*.55*fall,rx:localZ*Math.PI*.48*fall,rz:-localX*Math.PI*.48*fall,scale:1-fade*.98,visible:t<3.3,fall};
}

/** Move from the defeated giant to a low, three-quarter portrait of the victor. */
export function victoryCameraPose(state,height,aspect=16/9){
  const v=state.victory,e=v.guardian,p=state.player,t=v.elapsed,fall=victoryGuardianPose(v),mix=smooth((t-2)/1.15),orbit=smooth(t/VICTORY_DURATION)*.2;
  const yaw=(e.yaw||0)+.48+orbit,zoom=Math.max(1,.85/Math.max(.35,aspect)),distance=25*zoom;
  const gx=e.x+(e.dx??0)*5.8*fall.fall,gz=e.z+(e.dz??0)*5.8*fall.fall,gy=e.y+8*(1-fall.fall)+1.3*fall.fall;
  const pyaw=p.yaw+.38+orbit,pdistance=(9+height*1.25)*zoom;
  const a={x:gx+Math.sin(yaw)*distance,y:e.y+10,z:gz+Math.cos(yaw)*distance};
  const b={x:p.x+Math.sin(pyaw)*pdistance,y:p.y+height*.72,z:p.z+Math.cos(pyaw)*pdistance};
  const lerp=(a,b)=>a+(b-a)*mix;
  return {position:{x:lerp(a.x,b.x),y:lerp(a.y,b.y),z:lerp(a.z,b.z)},target:{x:lerp(gx,p.x),y:lerp(gy,p.y+height*.62),z:lerp(gz,p.z)},mix};
}

export function victoryMonsterPose(elapsed){
  const lift=smooth((elapsed-2.15)/.65),roar=Math.sin(clamp((elapsed-2.7)/1.3,0,1)*Math.PI);
  return {lift,roar};
}
