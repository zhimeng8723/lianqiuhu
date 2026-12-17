// Isolated offline film stage. Imports the real game; never loads a player's save.
import {createGame} from '../../activities/monster-rise/src/engine.js';
import {Renderer} from '../../activities/monster-rise/src/render.js';
import {heightAt} from '../../activities/monster-rise/src/world.js';
import {STAGES,random} from '../../activities/monster-rise/src/config.js';
import {damageObject} from '../../activities/monster-rise/src/destruction.js';
import {spawnEnemy} from '../../activities/monster-rise/src/enemies.js';
import {clawPose} from '../../activities/monster-rise/src/attack-motion.js';

import {loadCampus} from '../../activities/monster-rise/src/campus-scene.js';
const level={center:[27.95,16.34],axis:[0.4622435816439469,-0.8867529933577759],yaw:2.6610690097420657};
await loadCampus(level);
const game=createGame({seed:20261026,config:{enemySpawns:false,traffic:false}});
const canvas=document.querySelector('canvas'),render=new Renderer(canvas,game);
render.renderer.setPixelRatio(1);
render.renderer.setSize(1920,1080,false);
render.camera.aspect=16/9;render.camera.updateProjectionMatrix();
let shot='',clock=0,frame=0,marks=new Set(),enemy=null;
let towerPart=null,collapseStart=null;
const p=()=>game.state.player;
const once=(name,time,fn)=>{if(clock>=time&&!marks.has(name)){marks.add(name);fn();}};
const lerp=(a,b,t)=>a+(b-a)*t;
const ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
function pose(stage,x,z,yaw=0,energy=STAGES[stage].energy){
  Object.assign(p(),{stage,visualStage:stage,energy,maxHp:STAGES[stage].hp,hp:STAGES[stage].hp,nextUpgrade:Infinity,invulnerableUntil:0,x,z,y:heightAt(x,z),yaw,vx:0,vz:0,attackCooldown:0,skillCooldown:0,dashCooldown:0});
  render.smoothedHeight=STAGES[stage].height;
}
function camera(position,target,fov=50){
  render.camera.fov=fov;render.camera.updateProjectionMatrix();
  render.camera.position.set(...position);render.camera.lookAt(...target);
}
function follow(dx,dy,dz,tx=0,ty=1,tz=0,fov=50){
  const q=p();camera([q.x+dx,q.y+dy,q.z+dz],[q.x+tx,q.y+ty,q.z+tz],fov);
}
render.rig.update=()=>{
  const q=p(),t=shot==='defeat'?Math.min(clock,2.17):clock;
  if(shot==='small')follow(3.8-t*.15,2.3,4.3,0,.55,0,45);
  if(shot==='reborn'){
    const a=ease(t/3);follow(lerp(1.6,3.2,a),lerp(.92,2.6,a),lerp(-2.5,-4.8,a),0,lerp(.48,.8,a),0,49);
  }
  if(shot==='beast')follow(10,4,2,0,1,-1,49);
  if(shot==='evolve'){
    const a=ease((t-.25)/1.15);follow(lerp(-12,-18,a),lerp(7,13,a),lerp(13,20,a),0,lerp(3,6.6,a),0,50);
  }
  if(shot==='cars')follow(11-t*.5,7,14,3,2,0,48);
  if(shot==='chain')follow(4-t*.5,9,-15,5,2,1,50);
  if(shot==='city')follow(10+t*.8,16,25,2,6,-3,54);
  if(shot==='defeat'||shot==='revenge'){
    const g=enemy??{x:q.x+24,z:q.z};
    const cx=(q.x+g.x)*.5,cz=(q.z+g.z)*.5;
    if(shot==='revenge'){
      const turn=ease((t-.55)/1.2);
      camera([cx+lerp(8,-4,turn)+t*.35,q.y+lerp(14,12,turn),cz+lerp(34,29,turn)],[cx,q.y+7,cz],53);
    }
    else camera([cx+8+t*.35,q.y+14,cz+34-t*.55],[cx,q.y+7,cz],55);
  }
  if(shot==='end'){
    const angle=-.50+t*.045,distance=25-t*.6;
    // Offset the look point to place the monster in the right half of the logo card.
    camera([q.x+Math.sin(angle)*distance,q.y+13,q.z+Math.cos(angle)*distance],[q.x-8,q.y+6,q.z],48);
  }
};
function receive(){
  const events=game.consumeEvents();
  render.handle(events);
  if(shot==='chain'){
    for(const e of events.filter(event=>event.type==='explosion')){
      render.effects.burst(e.x,e.z,11,true,0xffb756,heightAt(e.x,e.z)+2.8);
    }
    for(const debris of render.animations){
      if(debris.e.kind==='fuelTank')debris.duration=.55;
    }
  }
}
function inputAt(){
  const q=p(),input={};
  if(shot==='small'){
    input.attackHeld=clock>.3;
    if(clock>1.2){input.moveX=.36;input.moveZ=.12;}
  }
  if(shot==='reborn'){
    input.attackHeld=clock>.85&&clock<1.3;
  }
  if(shot==='beast'){
    if(clock<.32)input.moveZ=-.4;
    once('dash',.35,()=>input.dashPressed=true);
    input.attackHeld=clock>1.3&&clock<2.2;
  }
  if(shot==='evolve')once('grow',.4,()=>{q.energy=1500;game.checkProgress();});
  if(shot==='cars'){
    input.attackHeld=clock>.35&&clock<1.25;
    once('stomp',1.6,()=>input.skillPressed=true);
  }
  if(shot==='chain')input.attackHeld=clock>.35&&clock<1.8;
  if(shot==='city'){
    if(clock>.08&&clock<.33)input.attackHeld=true;
    once('stomp',.42,()=>input.skillPressed=true);
    if(clock>1.6&&clock<3.2){input.moveX=.18;input.moveZ=.55;input.attackHeld=true;}
    once('dash',2.6,()=>input.dashPressed=true);
  }
  if(shot==='revenge'){
    // Sidestep the already locked opening beam, then charge back into claw range.
    if(clock>.18&&clock<1.2)input.moveX=1;
    if(clock>1.3&&clock<3.2){
      const dx=enemy.x-q.x,dz=enemy.z-q.z,distance=Math.hypot(dx,dz)||1;
      q.yaw=Math.atan2(dx,dz);
      if(distance>10){input.moveX=dx/distance*.65;input.moveZ=dz/distance*.65;}
    }
    once('return-charge',1.4,()=>input.dashPressed=true);
    input.attackHeld=clock>1.95;
    once('return-stomp',3.25,()=>input.skillPressed=true);
  }
  if(shot==='end')q.yaw=-.45;
  return input;
}
function setup(id){
  Math.random=random(20261026);
  shot=id;clock=0;frame=0;marks.clear();enemy=null;
  game.restart(20261026);game.dispatch('start');
  const objs=game.state.world.objects;
  const near=(kind,x,z)=>objs.filter(o=>o.kind===kind&&!o.traffic&&!o.authored).sort((a,b)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(b.x-x,b.z-z))[0];
  const position=(e,x,z)=>Object.assign(e,{x,z,y:heightAt(x,z)});
  if(id==='reborn'||id==='small'){
    pose(0,...level.center,level.yaw,0);
    if(id==='small'){const supply=near('crate',p().x,p().z);p().yaw=Math.atan2(supply.x-p().x,supply.z-p().z);}
    if(id==='reborn'){
      const q=p(),box=near('crate',q.x,q.z);
      for(const prop of objs.filter(o=>o.supplyCamp===0&&o!==box&&Math.hypot(o.x-q.x,o.z-q.z)<6)){
        position(prop,q.x+3*(prop.x-q.x),q.z+3*(prop.z-q.z));
      }
      position(box,q.x+1.8,q.z+.5);
      q.yaw=Math.atan2(box.x-q.x,box.z-q.z);
    }
  }
  if(id==='beast'){
    const tree=near('tree',82,-31);pose(1,tree.x,tree.z+5,Math.PI);
  }
  if(id==='cars'){const car=near('car',76,-55);pose(2,car.x-3.5,car.z,Math.PI/2);}
  if(id==='chain'){
    pose(2,70,-38,Math.PI/2);
    const tanks=objs.filter(o=>o.kind==='fuelTank');
    position(tanks[0],74,-37);position(tanks[1],82,-33);
    tanks[0].hp=STAGES[2].damage*1.25;
    position(near('car',77,-39),81,-30);
  }
  if(id==='evolve')pose(2,level.center[0]-level.axis[0]*27,level.center[1]-level.axis[1]*27,-.42,1499);
  if(id==='city'){const b=objs.find(o=>o.campusBuilding===103);pose(3,b.x-12,b.z+8,Math.PI/2);}
  if(id==='defeat'||id==='revenge'){
    const tower=game.state.world.landmark;
    pose(3,tower.x+9,tower.z+21,0);
    damageObject(game,tower,tower.hp,'attack');game.consumeEvents();
    for(const [dx,dz] of [[-10,11],[-6,15],[0,17],[-14,9],[2,23]]){enemy=spawnEnemy(game,'guardian',tower.x+dx,tower.z+dz,{alert:true});if(enemy)break;}
    if(!enemy)throw Error('Guardian location unavailable');
    p().yaw=Math.atan2(enemy.x-p().x,enemy.z-p().z);enemy.cooldown=0;enemy.yaw=p().yaw+Math.PI;
    spawnEnemy(game,'helicopter',p().x+19,p().z-20,{alert:true});
    if(id==='defeat')p().hp=200;
    else p().hp=p().maxHp*3;
  }
  if(id==='end')pose(3,level.center[0]-level.axis[0]*27,level.center[1]-level.axis[1]*27,-.45);
  game.grid.rebuild(objs);game.navigation.rebuildObstacles();
  render.reset();render.resetPresentation();
  towerPart=id==='city'?render.landscape.parts.find(part=>part.building?.campusBuilding===103):null;
  collapseStart=null;
  receive();render.frame(1/60,0,1,1/60,0);
  return state();
}
function tick(draw=true){
  const freeze=shot==='defeat'&&clock>=2.17;
  for(let i=0;i<2;i++){
    clock+=1/60;if(freeze)continue;render.presentation.capture(p());
    const input=inputAt();game.step(1/60,input);receive();
    if(towerPart?.building.destroyed && collapseStart===null)collapseStart=clock;
    // Keep both silhouettes in profile through the contact and recoil.
    if(shot==='revenge' && clock>1.4 && p().x<enemy.x+9){
      const swing=clawPose(p().attackAnim).swing;
      p().x=enemy.x+7.6-3*swing;p().dashTime=0;p().vx=0;
      p().yaw=Math.atan2(enemy.x-p().x,enemy.z-p().z);
      if(enemy.hitReaction){
        enemy.hitReaction.lean=.29;
        enemy.hitReaction.duration=.38;
      }
    }
  }
  frame++;if(!draw)return state();render.frame(freeze?0:1/30,clock,1,1/30,freeze?0:1/30);
  // The tower marker is gameplay HUD; keep the offline film free of HUD elements.
  render.landmarkBeacon.visible=false;
  if(collapseStart!==null){
    const {mesh,building}=towerPart;
    mesh.scale.y=lerp(1,.07,ease((clock-collapseStart)/1.18));
    mesh.position.y=building.y*(1-mesh.scale.y);
    mesh.updateMatrix();
  }
  render.renderer.render(render.scene,render.camera);
  return state();
}
function state(){return {shot,clock,frame,status:game.state.status,stage:p().stage,position:[p().x,p().z],destroyed:game.state.stats.destroyed,vehicles:game.state.stats.vehicles,buildings:game.state.stats.buildings,guardian:enemy?{position:[enemy.x,enemy.z],hp:enemy.hp,move:enemy.guardianAttack?.move}:null};}
window.__promo={setup,tick,state};
