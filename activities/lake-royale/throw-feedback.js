import * as T from '../monster-rise/assets/three.module.js';
import {addSmokeCloud,createGrenadeProjectileMesh,createSmokeCloudMesh,createSmokeProjectileMesh} from '../cf-trial/shot-effects.js';
import {THROW_FRAG,THROW_SMOKE,actionBit} from './commands.js';
import {GROUND} from './flight.js';
import {MAX_THROWS,SMOKE_RADIUS} from './rules.js';

const fragAction=actionBit(THROW_FRAG), smokeAction=actionBit(THROW_SMOKE), throwAnimationMs=350;

export function createThrowFeedback(scene,effects,audio) {
  const retain=asset=>asset;
  const fragMesh=createGrenadeProjectileMesh(MAX_THROWS,retain);
  const smokeMesh=createSmokeProjectileMesh(MAX_THROWS,retain);
  const clouds=createSmokeCloudMesh(new T.SphereGeometry(1,12,8),MAX_THROWS,retain);
  scene.add(fragMesh,smokeMesh,clouds);
  const pose=new T.Object3D(), explodedIds=new Set(), previousThrows=new Map();
  let currentThrows=[], localSlot=-1, thrownAt=-Infinity, playedCommand=0;

  function update(state,previous,mine,viewIndex,acknowledgedActions,now) {
    const listener=state.players[viewIndex];
    previousThrows.clear();
    for(const t of previous?.throws || []) previousThrows.set(t.id,t);
    currentThrows=state.throws || [];
    for(const t of currentThrows) {
      if(t.type!==0 || !t.active || explodedIds.has(t.id)) continue;
      explodedIds.add(t.id);
      effects.addGrenadeBlast(t.x,t.y+.12,t.z);
      const distance=listener?Math.hypot(listener.x-t.x,listener.y-t.y,listener.z-t.z):Infinity;
      if(distance<90) audio.playDetonation(distance);
    }

    const before=previous?.players[mine], player=state.players[mine];
    // A drop can also reduce stock. Require an acknowledged action and a new projectile.
    if(player.stage!==GROUND || !before) return;
    let released=0;
    for(const t of currentThrows) {
      if(t.active || previousThrows.has(t.id)) continue;
      if(t.type===0 && player.frags<before.frags) released|=fragAction;
      if(t.type===1 && player.smokes<before.smokes) released|=smokeAction;
    }
    if(!released) return;
    const confirmed=acknowledgedActions.find(({command,actions})=>
      command>Math.max(playedCommand,before.command) && command<=player.command && (actions&released));
    if(confirmed) {
      playedCommand=player.command;
      if(confirmed.actions&released&fragAction) {localSlot=mine; thrownAt=now;}
      audio.playThrow();
    }
  }

  function draw(blend,now) {
    fragMesh.count=smokeMesh.count=clouds.count=0;
    for(const t of currentThrows) {
      const prev=previousThrows.get(t.id) ?? t;
      const x=T.MathUtils.lerp(prev.x,t.x,blend), y=T.MathUtils.lerp(prev.y,t.y,blend), z=T.MathUtils.lerp(prev.z,t.z,blend);
      if(!t.active) {
        const mesh=t.type===0?fragMesh:smokeMesh;
        if(mesh.count>=MAX_THROWS) continue;
        pose.position.set(x,y,z);
        pose.rotation.set(now*.006+t.id,now*.004,0);
        pose.scale.setScalar(1);
        pose.updateMatrix();
        mesh.setMatrixAt(mesh.count++,pose.matrix);
      } else if(t.type===1) {
        addSmokeCloud(clouds,pose,x,y,z,SMOKE_RADIUS,now);
      }
    }
    if(fragMesh.count) fragMesh.instanceMatrix.needsUpdate=true;
    if(smokeMesh.count) smokeMesh.instanceMatrix.needsUpdate=true;
    if(clouds.count) clouds.instanceMatrix.needsUpdate=true;
  }

  return {
    update,draw,
    cancelRelease() {thrownAt=-Infinity;},
    progress(viewIndex,now) {
      const age=now-thrownAt;
      return viewIndex===localSlot && age<throwAnimationMs?Math.max(0,age/throwAnimationMs):null;
    },
    dispose() {
      for(const mesh of [fragMesh,smokeMesh,clouds]) {
        scene.remove(mesh); mesh.dispose(); mesh.geometry.dispose(); mesh.material.dispose();
      }
    }
  };
}
