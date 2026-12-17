import {GROUND} from './flight.js';
import {RELOAD} from './commands.js';
import {STEP_MS as CF_STEP_MS} from '../cf-trial/rules.js';
import {WEAPONS as cfWeapons} from '../cf-trial/weapons.js';
import {STEP_MS} from './timing.js';

export const EYE_HEIGHT=1.72, MAX_PITCH=1.25;
export const armorReduction=level=>[0,.1,.3,.5][level] || 0;

export const cfFirearms=[null,cfWeapons[0],cfWeapons[1],cfWeapons[3],cfWeapons[2]];
export const weapons=[
  null,
  {ammoType:0,magazine:26,reload:14,range:43,damage:15},
  {ammoType:1,magazine:24,reload:17,range:83,damage:26},
  {ammoType:2,magazine:5,reload:22,range:140,damage:61},
  {ammoType:2,magazine:10,reload:19,range:120,damage:45}
].map((stats,id)=>{
  if(!stats) return null;
  const {name,fireTicks}=cfFirearms[id];
  return {name,...stats,interval:Math.ceil(fireTicks*CF_STEP_MS/STEP_MS)};
});
export const ammoNames=['轻型子弹','步枪子弹','远射子弹'];
const turn=2*Math.PI;
export const yawByte=angle=>Math.round(angle/turn*256)&255;
export const pitchByte=angle=>Math.round((angle/MAX_PITCH+1)*127.5);
export const yawRadians=byte=>byte*turn/256;
export const pitchRadians=byte=>(byte/127.5-1)*MAX_PITCH;

// Resolve the closest player along the crosshair, then test cover and terrain.
export function rifleHit(arena,players,shooter,range) {
  const dx=Math.sin(shooter.yaw), dz=-Math.cos(shooter.yaw), slope=Math.tan(shooter.pitch);
  const eye=(shooter.feet ?? arena.heightAt(shooter.x,shooter.z))+EYE_HEIGHT;
  let best=range*Math.cos(shooter.pitch), target=-1, headshot=false;
  for(const [i,p] of players.entries()) {
    if(p===shooter || !p.hp || p.stage!==GROUND) continue;
    const x=p.x-shooter.x,z=p.z-shooter.z,along=x*dx+z*dz,across=x*dz-z*dx;
    if(along<0 || Math.abs(across)>.65) continue;
    const half=Math.sqrt(.65**2-across**2);
    let near=Math.max(0,along-half),far=Math.min(best,along+half);
    const floor=p.feet ?? arena.heightAt(p.x,p.z);
    if(Math.abs(slope)<.00001) {
      if(eye<floor+.08 || eye>floor+2.2) continue;
    } else {
      const a=(floor+.08-eye)/slope,b=(floor+2.2-eye)/slope;
      near=Math.max(near,Math.min(a,b)); far=Math.min(far,Math.max(a,b));
    }
    if(near<=far && near<best) {
      const height=eye+Math.max(near,Math.min(far,along))*slope-floor;
      target=i; best=near;
      headshot=height>=1.52 && height<=1.85 && Math.abs(across)<=.30;
    }
  }
  if(target>=0) for(let d=.35;d<best;d+=.45) {
    const x=shooter.x+dx*d,z=shooter.z+dz*d;
    if((arena.blocksShot||((x,z)=>!arena.contains(x,z)))(x,z,eye+d*slope)) return null;
    const height=eye+d*slope, ground=arena.floorAt?arena.floorAt(x,z,height):arena.heightAt(x,z);
    if(ground!==null && height<=ground+.03) return null;
  }
  return target<0?null:{target,headshot,distance:best/Math.cos(shooter.pitch)};
}

export function rifleTarget(arena,players,shooter,range) {
  return rifleHit(arena,players,shooter,range)?.target ?? -1;
}

export function useRifle(p,input,tick,arena,players,recordHit) {
  const slot=p.active, gun=weapons[p.weapons[slot]];
  if(!gun) return;
  const type=gun.ammoType;
  if(p.reloadUntil && tick>=p.reloadUntil) {
    const load=Math.min(gun.magazine-p.loaded[slot],p.reserve[type]);
    p.loaded[slot]+=load; p.reserve[type]-=load; p.reloadUntil=0;
  }
  if(p.reloadUntil || p.healUntil) return;
  if((input?.[RELOAD] || input?.[2] && !p.loaded[slot]) && p.loaded[slot]<gun.magazine && p.reserve[type]) {
    p.reloadUntil=tick+gun.reload; return;
  }
  if(!input?.[2] || !p.loaded[slot] || tick-p.shot<gun.interval) return;
  p.shot=tick; p.loaded[slot]--;
  const hit=rifleHit(arena,players,p,gun.range);
  p.hit=Number(Boolean(hit));
  if(hit) {
    const q=players[hit.target], level=hit.headshot?q.helmet:q.vest;
    const falloff=1-.3*Math.max(0,Math.min(1,(hit.distance/gun.range-.5)*2));
    recordHit(hit.target,gun.damage*(hit.headshot?2:1)*falloff*(1-armorReduction(level)));
  }
}
