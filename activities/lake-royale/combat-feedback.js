import * as T from '../monster-rise/assets/three.module.js';
import {effectsForQuality} from '../cf-trial/quality.js';
import {createShotCamera} from '../cf-trial/shot-camera.js';
import {createShotEffects} from '../cf-trial/shot-effects.js';
import {buildBulletHoleTex,buildSmokeTex} from '../cf-trial/textures.js';
import {GROUND} from './flight.js';
import {MAX_PLAYERS,STEP_MS} from './rules.js';
import {cfFirearms,EYE_HEIGHT,pitchRadians,rifleTarget,weapons,yawRadians} from './rifle.js';
import {createThrowFeedback} from './throw-feedback.js';
import {bearingRad,sectorRadians} from './bearing.js';

export function createCombatFeedback(scene,arena,level,shotHud,audio) {
  const assets=[];
  const track=asset=>{assets.push(asset); return asset;};
  const tier=effectsForQuality(level);
  const textures={bulletHole:track(buildBulletHoleTex()),smoke:track(buildSmokeTex())};
  const effects=createShotEffects(scene,textures,tier,{low:level==='low',surface:arena.floorAt,track});
  const throws=createThrowFeedback(scene,effects,audio);
  const shotCamera=createShotCamera(), pending=Array(MAX_PLAYERS).fill(null);
  const gunSide=Array(MAX_PLAYERS).fill(1), muzzle=Array(MAX_PLAYERS).fill(null);
  const origin=new T.Vector3(), direction=new T.Vector3(), end=new T.Vector3();
  let seenPress=0, previewed=null;

  function nextSide(slot,spec) {
    if(!spec.dual) return 1;
    gunSide[slot]=-gunSide[slot];
    return gunSide[slot];
  }
  function previewShot(player,tick,mine,aim,press,weapon,now) {
    if(!(press>seenPress)) return;
    seenPress=press;
    if(!player || player.reload || player.heal || !player.loaded[player.active]) return;
    const gun=player.weapons[player.active], spec=cfFirearms[gun];
    if(!spec || tick+1-player.shot<weapons[gun].interval ||
      previewed?.gun===gun && tick<=previewed.tick+4) return;
    const side=nextSide(mine,spec);
    previewed={gun,side,tick};
    throws.cancelRelease();
    audio.playShot(spec.id);
    shotHud.onShot(spec.id);
    shotCamera.triggerRecoil(spec.id,aim);
    weapon.shot(gun,side,now);
  }

  function update(state,previous,mine,viewIndex,aim,now,press,onActorHit,viewYawRad) {
    const listener=state.players[viewIndex];
    if(!listener) return;
    const previousSelf=previous?.players[mine], self=state.players[mine], gun=self.weapons[self.active];
    const listenerYawRad=viewYawRad ?? yawRadians(listener.yaw);
    const newHit=previous && listener.hurtTick>previous.tick && listener.hurtTick<=state.tick &&
      state.tick-listener.hurtTick<=2;
    if(viewIndex===mine && (newHit || listener.hp<previousSelf?.hp)) {
      shotCamera.triggerDamageFlinch();
      audio.playHurt(newHit?sectorRadians(listener.hurtSector)-listenerYawRad:undefined);
    }
    if(self.stage===GROUND && !self.swimming && gun && previousSelf?.stage===GROUND) {
      if(gun!==previousSelf.weapons[previousSelf.active]) {previewed=null; audio.playSwap();}
      if(self.reload && !previousSelf.reload) audio.playReload(weapons[gun].reload*STEP_MS/1000);
    }

    let targets;
    for(const [i,shooter] of state.players.entries()) {
      const before=previous?.players[i], gun=shooter.weapons[shooter.active], spec=cfFirearms[gun];
      if(!spec || shooter.shot<0 || shooter.shot<=(before?.shot??-1) || state.tick-shooter.shot>1) continue;
      const distance=Math.hypot(listener.x-shooter.x,listener.y-shooter.y,listener.z-shooter.z);
      const audibleRange=Math.max(68,weapons[gun].range+2);
      if(distance>audibleRange) continue;
      const kill=shooter.kills>(before?.kills??shooter.kills), hitCode=kill?3:shooter.hit;
      const local=i===mine, scoped=local && aim;
      const matched=local && previewed?.gun===gun && shooter.shot>previewed.tick;
      const side=matched?previewed.side:nextSide(i,spec);
      if(matched) previewed=null;
      else {
        const bearing=i===viewIndex?undefined:bearingRad(listener,shooter)-listenerYawRad;
        audio.playShot(spec.id,distance,bearing,audibleRange);
        if(i===viewIndex) shotCamera.triggerRecoil(spec.id,scoped);
        if(local) shotHud.onShot(spec.id);
      }
      if(local) {
        throws.cancelRelease();
        if(press>seenPress) seenPress=press;
        if(hitCode) {
          shotHud.onHit(hitCode); shotCamera.triggerHitPunch(hitCode);
          audio.playHit(hitCode,shooter.kills);
        }
      }
      let target=null;
      if(hitCode) {
        targets ??= state.players.map((p,j)=>{
          const prior=previous?.players[j], justEliminated=!p.hp && prior?.stage===GROUND;
          return {...p,hp:justEliminated?prior.hp:p.hp,stage:justEliminated?GROUND:p.stage,
            feet:p.y,yaw:yawRadians(p.yaw),pitch:pitchRadians(p.pitch)};
        });
        const targetIndex=rifleTarget(arena,targets,targets[i],weapons[gun].range);
        target=targets[targetIndex];
        if(target) onActorHit?.(targetIndex,now,hitCode,target.x-shooter.x,target.z-shooter.z);
      }
      pending[i]={shooter,gun,side,local,scoped,target,matched};
      muzzle[i]={gun,side,at:now};
    }
  }

  function draw(camera,depth,weapon,viewIndex,now,dt,blend=1) {
    for(let i=0;i<pending.length;i++) {
      const shot=pending[i];
      if(!shot) continue;
      pending[i]=null;
      const {shooter,gun,side,local,scoped,target,matched}=shot, spec=cfFirearms[gun];
      const inView=i===viewIndex, yaw=yawRadians(shooter.yaw), pitch=pitchRadians(shooter.pitch);
      const fwdX=Math.sin(yaw), fwdZ=-Math.cos(yaw), rightX=Math.cos(yaw), rightZ=Math.sin(yaw);
      origin.set(shooter.x,shooter.y+EYE_HEIGHT,shooter.z);
      direction.set(fwdX*Math.cos(pitch),Math.sin(pitch),fwdZ*Math.cos(pitch));
      const range=weapons[gun].range;
      const targetDist=target?Math.max(.25,((target.x-shooter.x)*fwdX+(target.z-shooter.z)*fwdZ-.42)/Math.cos(pitch)):range;
      const impact=target?null:depth.trace(origin,direction,range);
      if(impact) end.copy(impact.point);
      else end.copy(origin).addScaledVector(direction,targetDist);

      if(inView && !matched) weapon.shot(gun,side,now);
      const frontOff=inView ? .72 : .65;
      const aimOff=spec.dual ? side*(scoped ? .16 : .28) : scoped ? .02 : .24;
      const sideOff=inView ? aimOff : side*.25;
      const sx=shooter.x+rightX*sideOff+fwdX*frontOff;
      const sz=shooter.z+rightZ*sideOff+fwdZ*frontOff;
      const sy=shooter.y+(inView ? EYE_HEIGHT-(scoped ? .07 : .14)+Math.sin(pitch)*.5 : 1.24);
      effects.addTracer(sx,sy,sz,end.x,end.y,end.z,{
        color:i%2===0 ? 0x94e3ff : 0xffcb84,
        width:spec.scopeFov ? 1.65 : spec.id===1 ? 1.2 : .95,speed:spec.scopeFov ? 380 : 250
      });
      if(inView && Math.random()<.45)
        effects.addPuff(sx,sy+.04,sz,{scale:.22,grow:.9,life:.26,color:0xe6ebf0,spread:.08,rise:.6});
      if(target) {
        effects.addSparks(end.x,end.y,end.z,{count:7,color:0x70d4ff,speed:7.8,life:.26,nx:-fwdX,ny:.45,nz:-fwdZ,scale:1.1});
        effects.addPuff(end.x,end.y,end.z,{count:2,scale:.46,grow:1.9,life:.28,color:0x79d9ff,spread:.25,rise:.7});
      } else if(impact?.face) {
        const normal=impact.face.normal;
        if(normal.dot(direction)>0) normal.negate();
        effects.addSparks(end.x,end.y,end.z,{count:6,color:0xffd796,speed:6.2,life:.2,nx:normal.x,ny:normal.y+.3,nz:normal.z,scale:.9});
        effects.addPuff(end.x,end.y,end.z,{scale:.45,grow:1.6,life:.34,color:0xd8d2c8,spread:.18,rise:.7});
        effects.addBulletDecal(end.x,end.y,end.z,normal.x,normal.y,normal.z,spec.scopeFov ? .32 : .22);
        if(local) audio.playSurfaceImpact('concrete',impact.distance);
      }
      muzzle[i].at=now;
    }
    throws.draw(blend,now);
    effects.update(dt,camera);
  }

  return {
    tier,shotCamera,update,draw,previewShot,updateThrows:throws.update,fragProgress:throws.progress,
    reset(press) {previewed=null; seenPress=press; pending.fill(null); muzzle.fill(null); throws.cancelRelease();},
    muzzleSide(index,gun,now) {
      const flash=muzzle[index];
      return flash && flash.gun===gun && (pending[index] || now-flash.at<48)?flash.side:0;
    },
    dispose() {throws.dispose(); effects.dispose(); for(const asset of assets) asset.dispose();}
  };
}
