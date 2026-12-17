import * as T from '../monster-rise/assets/three.module.js';
import {GRENADE,SMOKE} from '../cf-trial/weapons.js';
import {THROW_FRAG,THROW_SMOKE} from './commands.js';
import {STEP_MS,zoneAt} from './rules.js';
import {ABOARD,FLIGHT_HEIGHT,GLIDING,GROUND,WAITING,planeAt} from './flight.js';
import {createCampusDepth} from './campus-depth.js';
import {createFrameBudget,renderProfile,surfaceScale} from './render-budget.js';
import {createZoneWall} from './zone-wall.js';
import {createRoyaleActors} from './actors.js';
import {createMedicalKitView,medicalKitProgress} from './medical-kit-view.js';
import {createWorldFirearms} from './weapon-models.js';
import {createFieldArt} from './field-art.js';
import {createCombatFeedback} from './combat-feedback.js';
import {cfFirearms,yawRadians,pitchRadians} from './rifle.js';
import {eyeHeight} from './camera-height.js';
import {drawDamageIndicator} from './damage-indicator.js';
import {createEliminationEffects,ELIMINATION_MS,FALL_MS} from './elimination.js';
import {PARACHUTE_MAX_NEAR,createParachuteView,frameParachute} from './parachute-view.js';

const throwableWeapons={[THROW_FRAG]:GRENADE,[THROW_SMOKE]:SMOKE};

export function createView(canvas,arena,campus,controls,shotHud,audio,damageIndicator,navigation) {
  const level=campus.quality.level;
  const profile=renderProfile(level), coarse=matchMedia('(pointer:coarse)').matches;
  const budget=createFrameBudget(level,coarse);
  const parkSettings=LakeRender.controller(campus.quality.backend,level,coarse,matchMedia('(any-pointer:fine)').matches);
  const stats=canvas.parentElement.querySelector('.lr-stats');
  const debug=new URLSearchParams(location.search).get('debug')==='1';
  let statsMs=performance.now(), frames=0;
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:level==='high' || level==='ray',powerPreference:'high-performance'});
  renderer.outputEncoding=T.sRGBEncoding;
  renderer.setClearColor(0,0);
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(), direction=new T.Vector3();
  const sunlight=new T.DirectionalLight(0xffead0,.84);
  sunlight.position.set(-150,200,110);
  scene.add(new T.HemisphereLight(0xdcefff,0x5f6661,.72),sunlight);
  camera.rotation.order='YXZ'; renderer.autoClear=false;
  const combat=createCombatFeedback(scene,arena,level,shotHud,audio);
  const actors=createRoyaleActors(scene,renderer,combat.tier), medicalKit=createMedicalKitView();
  actors.overlay.add(medicalKit.group);
  const firearms=createWorldFirearms();
  const art=createFieldArt(scene,arena,firearms,profile.lootRange), parachutes=createParachuteView(scene), {heightAt}=arena;
  const wall=createZoneWall(scene,profile.wallSegments,level);
  const eliminations=createEliminationEffects();
  const crateAgeMs=i=>eliminations.age(i,lastFrame)-FALL_MS;
  let spectator=-1, viewYaw=0, worldScale=1, cssWidth=0, cssHeight=0;

  let previous,current,match,authority,arrival=0,frame,depth,lobby=[],lastFrame=performance.now(),aimFov=66;
  function resize({width,height}) {
    if(canvas.width!==width || canvas.height!==height) renderer.setSize(width,height,false);
  }
  function draw(now) {
    frame=requestAnimationFrame(draw);
    const idle=!current || current.over || navigation.expanded;
    if(idle && now-lastFrame<1000/profile.lobbyFps-1) return;
    if(idle) budget.reset();
    else budget.sample(now-lastFrame);
    if(worldScale!==budget.scale || cssWidth!==canvas.clientWidth || cssHeight!==canvas.clientHeight) {
      worldScale=budget.scale;
      cssWidth=canvas.clientWidth; cssHeight=canvas.clientHeight;
      // The park measures its canvas in CSS pixels. The stage scales only that
      // surface, leaving the HUD, pointer coordinates and park settings intact.
      canvas.parentElement.style.setProperty('--lr-world-scale',surfaceScale(parkSettings,canvas,worldScale));
    }
    const dt=Math.min(.05,Math.max(0,(now-lastFrame)/1000));
    lastFrame=now;
    if(!current && !lobby.length) {
      resize(campus.draw(campus.overview,now)); renderer.clear();
      return;
    }
    const blend=Math.max(0,Math.min(1,(now-arrival)/STEP_MS)), tick=current?current.tick-1+blend:0;
    const [rx,rz]=arena.rally;
    wall.update(zoneAt(arena,tick,match?.world.zonePlan),arena.radius,now);
    art.airframe(match?.world.route,tick,now);
    actors.begin(); parachutes.begin();
    const deathAge=current?eliminations.age(match.mine,now):Infinity;
    const dying=deathAge<ELIMINATION_MS;
    const index=current && (dying || current.players[match.mine].hp)?match.mine:spectator;
    const focus=current?.players[index], own=index===match?.mine;
    const gliding=focus?.stage===GLIDING;
    const firstPerson=focus?.stage===WAITING || focus?.stage===GROUND;
    const armed=focus?.stage===GROUND && !focus.swimming && !current.over;
    const gun=armed?focus.weapons[focus.active]:0, spec=cfFirearms[gun];
    const healProgress=armed?medicalKitProgress(focus.heal,blend):null;
    const throwable=own && armed && healProgress===null?throwableWeapons[controls.equippedThrowable]:0;
    const ready=Boolean(gun) && healProgress===null && !throwable;
    const fragProgress=armed && !throwable?combat.fragProgress(index,now):null;
    const aim=Boolean(own && ready && fragProgress===null && controls.aim && !focus.reload);
    let x=rx,z=rz,y=heightAt(rx,rz),yaw=0,pitch=0,moveSpeed=0;
    const localAttack=own && ready && match.phase==='playing' && controls.firing;
    combat.previewShot(localAttack?focus:null,current?.tick,index,aim,controls.firePress,actors,now);
    const kick=combat.shotCamera.update(now,dt);
    controls.setViewKick(own && ready?kick:null);
    if(current) {
      const rows=current.players;
      rows.forEach((p,i)=>{
        if(eliminations.age(i,now)<FALL_MS) {
          actors.setPlayer(i,{x:p.x,y:p.y,z:p.z,yaw:yawRadians(p.yaw),alive:false});
          return;
        }
        if(p.stage!==WAITING && p.stage!==GLIDING && p.stage!==GROUND) return;
        const before=previous?.players[i], interpolate=before?.stage===p.stage;
        const px=interpolate?before.x+(p.x-before.x)*blend:p.x;
        const pz=interpolate?before.z+(p.z-before.z)*blend:p.z;
        const py=interpolate?before.y+(p.y-before.y)*blend:p.y;
        const heading=yawRadians(p.yaw), elevation=pitchRadians(p.pitch);
        if(i===index) {
          x=px; z=pz; y=py; yaw=own?controls.yaw:heading; pitch=own?controls.pitch:elevation;
          if(interpolate && armed) moveSpeed=Math.hypot(p.x-before.x,p.z-before.z)*1000/STEP_MS;
        }
        if(p.stage===GLIDING) {
          const vx=interpolate?(p.x-before.x)*1000/STEP_MS:0, vz=interpolate?(p.z-before.z)*1000/STEP_MS:0;
          parachutes.glide(i,px,py,pz,i===index?yaw:heading,vx,vz,dt,before?.stage===ABOARD);
          return;
        }
        const held=i===index && firstPerson?gun:p.stage===GROUND && !p.swimming?p.weapons[p.active]:0;
        const heldThrowable=i===index?throwable:0;
        actors.setPlayer(i,{x:px,y:py,z:pz,yaw:i===index?yaw:heading,pitch:i===index?pitch:elevation,
          gun:held,ammo:p.loaded[p.active],reload:held && !heldThrowable?p.reload:0,blend,aim:i===index && aim,
          throwable:heldThrowable,
          shotTick:current.tick-p.shot<=2?p.shot:-100,shotSide:combat.muzzleSide(i,held,now),
          noShadow:p.swimming});
      });
      if(focus?.stage===ABOARD) [x,z]=planeAt(match.world.route,tick);
      if(dying) {x=focus.x; y=focus.y; z=focus.z; yaw=yawRadians(focus.yaw);}
      if(focus?.stage===GROUND || dying) art.markLoot(match.world.loot,current.taken,current.drops,tick,x,z,current.players,crateAgeMs);
      else
        art.markLoot(match.world.loot,current.taken,current.drops,tick,Infinity,Infinity,current.players);
    }
    if(!current) lobby.forEach((member,i)=>{
      const [px,pz]=arena.rallySites[i] || arena.rally;
      actors.setPlayer(i,{x:px,y:heightAt(px,pz),z:pz,yaw:Math.atan2(rx-px,pz-rz)});
    });
    parachutes.end();
    const baseFov=aim?spec.adsFov:(ready?70:66);
    const fov=baseFov+(ready?kick.fov:0);
    aimFov+=(fov-aimFov)*Math.min(1,dt*22);
    shotHud.update({now,dt,weaponId:spec?.id,scoped:aim,enabled:own && ready,
      showCrosshair:own && (ready || Boolean(throwable) || focus.stage===WAITING)});
    if(dying) {
      const t=T.MathUtils.smoothstep(deathAge,0,FALL_MS);
      const distance=2.6+t*1.7;
      const cx=x-Math.sin(yaw)*distance, cz=z+Math.cos(yaw)*distance;
      camera.position.set(cx,Math.max(heightAt(cx,cz)+1,y+2.1+t),cz);
      camera.lookAt(x,y+1-t*.65,z);
    } else if(firstPerson) {
      camera.position.set(x,y+eyeHeight(focus.swimming),z);
      camera.rotation.set(pitch,-yaw,0,'YXZ');
    } else if(focus?.stage===ABOARD) {
      const dir=own?controls.yaw:match.world.route.yaw;
      camera.position.set(x-Math.sin(dir)*31+Math.cos(dir)*34,FLIGHT_HEIGHT+13,z+Math.cos(dir)*31+Math.sin(dir)*34);
      camera.lookAt(x+Math.sin(dir)*6,FLIGHT_HEIGHT-15+(own?controls.pitch*30:0),z-Math.cos(dir)*6);
    } else if(gliding) {
      frameParachute(camera,x,y,z,yaw,pitch,cssWidth/cssHeight);
    } else {
      const drift=Math.sin(now*.00022)*11;
      camera.position.set(rx-25+drift,heightAt(rx,rz)+56,rz+38);
      camera.lookAt(rx+4,heightAt(rx,rz)+1,rz-7);
    }
    camera.getWorldDirection(direction);
    viewYaw=Math.atan2(direction.x,-direction.z);
    drawDamageIndicator(damageIndicator,own?focus:null,current?.tick,viewYaw,now-arrival);
    const viewPitch=Math.atan2(direction.y,Math.hypot(direction.x,direction.z));
    const baseFy=cssWidth<cssHeight?1.46:1.79;
    const zoom=1/(baseFy*Math.tan(aimFov*Math.PI/360));
    const view=campus.draw({eye:camera.position.toArray(),yaw:viewYaw,pitch:viewPitch,zoom,aerial:!firstPerson},now);
    resize(view);
    camera.aspect=view.width/view.height; camera.fov=2*Math.atan(1/view.fy)*180/Math.PI;
    // The aerial terrain near plane grows with altitude and can clip the close parachute rig.
    camera.near=gliding?Math.min(view.near,PARACHUTE_MAX_NEAR):view.near;
    // The park projection can extend past its selected sight range.
    camera.far=view.sightFar;
    camera.updateProjectionMatrix();
    depth ??= createCampusDepth(scene,campus.geometry);
    const farPlane=view.aerialFarPlane ?? LakeRender.distantPlane(view,view.height,1,parkSettings.tier.farErrorPixels);
    // While everyone is airborne there is nothing behind the aircraft and
    // gliders to occlude. Keep the full landscape on the park's color pass.
    const depthRange=art.depthRange(camera.position,focus,current);
    depth.update(camera,firstPerson?campus.quality.foliage:0,farPlane,depthRange);
    navigation.frame(view,viewYaw);
    combat.draw(camera,depth,actors,index,now,dt,blend);
    const lower=healProgress===null?0:T.MathUtils.smoothstep(healProgress,0,.15)*
      (1-T.MathUtils.smoothstep(healProgress,.86,1));
    actors.update(camera,firstPerson?index:-1,ready?gun:0,now,current?.tick ?? 0,moveSpeed,lower,fragProgress);
    medicalKit.pose(healProgress,camera.aspect);
    renderer.clear(); renderer.render(scene,camera);
    if(gun || throwable || healProgress!==null || fragProgress!==null) actors.draw();
    if(debug) {
      frames++;
      if(now-statsMs>=1000) {
        stats.hidden=false;
        stats.textContent=campus.quality.label+' · '+Math.round(frames*1000/(now-statsMs))+' FPS · '+view.width+'×'+view.height;
        statsMs=now; frames=0;
      }
    }
  }
  frame=requestAnimationFrame(draw);
  return {
    lobby(members) {lobby=members;},
    spectate(index) {spectator=index;},
    eliminationRemaining() {return Math.max(0,ELIMINATION_MS-eliminations.age(match.mine,performance.now()));},
    update(state,session) {
      const resumed=current && authority!==session.owner;
      match=session; authority=session.owner;
      arrival=performance.now();
      eliminations.update(state.players,current?.players,arrival);
      previous=resumed?null:current; current=state;
      if(resumed) combat.reset(controls.firePress);
      const index=state.players[session.mine].hp || eliminations.age(session.mine,arrival)<ELIMINATION_MS?session.mine:spectator;
      combat.updateThrows(state,previous,session.mine,index,session.recentActions,arrival);
      const listener=state.players[index];
      const soundYaw=listener?.stage===GROUND?(index===session.mine?controls.yaw:yawRadians(listener.yaw)):viewYaw;
      if(!resumed) combat.update(state,previous,session.mine,index,controls.aim,arrival,controls.firePress,actors.triggerHitFlinch,soundYaw);
    },
    dispose() {
      cancelAnimationFrame(frame); medicalKit.dispose(); actors.dispose(); combat.dispose(); depth?.dispose(); art.dispose(); parachutes.dispose();
      for(const model of firearms) model?.geometry.dispose();
      wall.dispose(); renderer.dispose(); renderer.forceContextLoss();
    }
  };
}
