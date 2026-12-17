import {STAGES,OBJECTS,ENEMIES,stompCooldown,solidObject} from './config.js';
import {segmentDistance} from './spatial.js';
import {damageObject,damageEnemy,damageArea} from './destruction.js';
import {forestProtected,entityDistance,entityCollisionPush,constrainWorldMovement} from './world.js';
import {clearSight} from './sight.js';
import {beginDeath} from './player.js';
import {CLAW_MOTION,STOMP_MOTION} from './attack-motion.js';
export function resolveMovement(game,oldX,oldZ,dash) {
  const p=game.state.player,d=STAGES[p.stage],distance=Math.hypot(p.x-oldX,p.z-oldZ),deaths=game.state.stats.deaths;
  const near=game.grid.query((p.x+oldX)/2,(p.z+oldZ)/2,d.radius+(game.state.world.collisionRadius||8)+distance/2);
  for(const e of near) {
    if(e.destroyed) continue;const def=OBJECTS[e.kind];
    let touch=segmentDistance(e.x,e.z,oldX,oldZ,p.x,p.z)<d.radius+e.radius;
    if(e.footprint){
      const steps=Math.max(1,Math.ceil(distance/.35));touch=false;
      for(let i=0;i<=steps;i++)if(entityDistance(e,oldX+(p.x-oldX)*i/steps,oldZ+(p.z-oldZ)*i/steps)<d.radius){touch=true;break;}
    }
    if(!touch) continue;
    if(dash && p.stage>=def.minStage && (e.dashHitAt??-10)+.45<game.state.time) {e.dashHitAt=game.state.time;damageObject(game,e,d.damage*(p.upgrades.charge===2?4:3.2),'dash');if(p.upgrades.charge) damageArea(game,e.x,e.z,d.reach*.65,d.damage*.5,'shockwave');}
    else if(p.stage===3 && def.minStage<=2 && distance>.001) damageObject(game,e,d.damage*2,'walk');
    else if(p.stage>=2 && distance>.001 && ['bush','crate','fence','hydrant'].includes(e.kind)) damageObject(game,e,e.hp,'walk');
    else if(p.upgrades.devour===2 && def.minStage<p.stage && ['bush','crate','fence'].includes(e.kind)) damageObject(game,e,e.hp,'devour');
    if(e.destroyed) continue;
    if(def.vehicle&&p.stage<2&&e.traffic) {game.emit('danger',{x:e.x,z:e.z});game.damagePlayer(22);}
    if(game.state.stats.deaths!==deaths)return;
    // Resources are soft obstacles; solid buildings and vehicles stop an underpowered charge.
    const throughWall=dash&&p.upgrades.charge===2&&def.building&&p.stage>=def.minStage;
    if(!throughWall&&(solidObject(e)||def.vehicle)) {
      if(e.footprint){const safe=entityCollisionPush(e,p.x,p.z,d.radius);if(safe.x!==p.x||safe.z!==p.z){Object.assign(p,safe);p.vx*=.3;p.vz*=.3;}continue;}
      const dx=p.x-e.x,dz=p.z-e.z,len=Math.hypot(dx,dz)||.01,min=d.radius+e.radius;
      if(len<min) {p.x=e.x+dx/len*min;p.z=e.z+dz/len*min;p.vx*=.3;p.vz*=.3;}
    }
  }
  for(const e of game.state.enemies) if(!e.dead && ENEMIES[e.kind].movement!=='air'&&segmentDistance(e.x,e.z,oldX,oldZ,p.x,p.z)<d.radius+e.radius) {
    if(dash) { if((e.dashHitAt??-10)+.5<game.state.time) {e.dashHitAt=game.state.time;damageEnemy(game,e,d.damage*2.5,'dash');} }
    else if(distance>.001 && !ENEMIES[e.kind].boss && (p.stage===3 && !['tank','armored'].includes(e.kind)||p.stage>=2 && ENEMIES[e.kind].movement==='foot')) damageEnemy(game,e,d.damage*2,'walk');
    else if(ENEMIES[e.kind].vehicle && p.stage<2) game.damagePlayer(15);
    if(game.state.stats.deaths!==deaths)return;
  }
  if(game.state.world.authored)Object.assign(p,constrainWorldMovement(game.state.world,oldX,oldZ,p.x,p.z,d.radius,{ignoreRivers:p.stage>=2}));
}
export function attackPlayer(game,input) {
  const p=game.state.player,d=STAGES[p.stage];
  if(input.attackHeld && p.attackCooldown<=0) {
    const range=d.reach*(p.upgrades.tail?1.4+.15*(p.upgrades.tail-1):1),tail=!!p.upgrades.tail;
    p.attackCooldown=d.attackTime/(p.rageTime>0?1.5:1);p.attackAnim=CLAW_MOTION.duration;p.attackCount++;
    game.damageQueue.push({x:p.x,z:p.z,r:range,damage:d.damage,source:'attack',delay:CLAW_MOTION.contact,queuedAt:game.state.time,followPlayer:true,strike:'attack',stage:p.stage,cone:!tail,tail,
      combo:!!p.upgrades.combo&&p.attackCount%(p.upgrades.combo===2?2:3)===0});
    game.emit('attackStart',{x:p.x,z:p.z,stage:p.stage});
  }
  // Anti-air fire has its own cooldown, so city rubble and melee never prevent a throw.
  if(input.attackHeld&&p.stage>=2&&p.throwCooldown<=0){
    const giant=p.stage===3,range=giant?60:48,launch={x:p.x,y:p.y+d.height*.8,z:p.z};
    const target=game.state.enemies.filter(e=>!e.dead&&e.kind==='helicopter'&&Math.hypot(e.x-p.x,e.z-p.z)<=range&&clearSight(game,launch,e)).sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))[0];
    if(target){const flight=giant?.55:.65,gravity=12;
      const rock=game.projectiles.acquire({kind:'rock',...launch,vx:(target.x-launch.x+(target.vx||0)*flight)/flight,vz:(target.z-launch.z+(target.vz||0)*flight)/flight,vy:(target.y-launch.y)/flight+gravity*flight/2,gravity,life:2,damage:giant?600:400,friendly:true,r:giant?.8:.6});
      if(rock){p.throwCooldown=giant?1.2:1.6;if(p.attackAnim<=0)p.attackAnim=CLAW_MOTION.duration;game.emit('throw',{...launch,tx:target.x,tz:target.z});}
    }
  }
  if(input.skillPressed && p.skillCooldown<=0) {
    p.skillCooldown=stompCooldown(p.stage);p.skillAnim=STOMP_MOTION.duration;const rank=p.upgrades.stomp||0,r=d.reach*(1.35+.4*rank),damage=d.damage*(2.1+.4*rank);
    game.damageQueue.push({x:p.x,z:p.z,r,damage,source:'skill',delay:STOMP_MOTION.contact,queuedAt:game.state.time,followPlayer:true,strike:'stomp',stage:p.stage,secondWave:rank===2,roar:p.upgrades.roar||0});
    game.emit('stompStart',{x:p.x,z:p.z,stage:p.stage});
  }
}
export function damagePlayer(game,amount,source=null) {
  const s=game.state,p=s.player;if(s.status!=='playing'||s.time<p.invulnerableUntil||s.time-p.lastHit<.32||p.hp<=0) return;
  if(source&&forestProtected(s))return;
  // Foot units fire small arms. The same owner is passed by projectiles, so
  // this keeps growth armor consistent without weakening tank shells or airstrikes.
  const attacker=ENEMIES[source?.kind];
  if(attacker?.movement==='foot'&&p.stage>=2)amount*=p.stage===3?0:.35;
  else if(source?.kind==='policecar'&&p.stage>=2)amount*=p.stage===3?.08:.5;
  if(amount<=0)return;
  const shell=p.upgrades.shell||0;
  let damage=amount*(shell===2?.55:shell===1?.7:1);
  if(p.shieldRemaining>0&&p.shieldHp>0){
    const absorbed=Math.min(p.shieldHp,damage);p.shieldHp=Math.max(0,p.shieldHp-absorbed);damage-=absorbed;
    if(p.shieldHp===0)p.shieldRemaining=0;
    game.emit('shieldHit',{x:p.x,z:p.z,amount:absorbed,remaining:p.shieldHp,broken:p.shieldHp===0});
  }
  p.lastHit=s.time;
  if(damage>0){p.hp=Math.max(0,p.hp-damage);p.hitFlash=.2;game.emit('hurt',{x:p.x,z:p.z,amount:damage,shell});}
  if(shell===2&&source&&!source.dead) {damageEnemy(game,source,amount*.7,'reflect');game.emit('reflect',{x:p.x,z:p.z,tx:source.x,tz:source.z});}
  if(p.upgrades.spikes&&source&&Math.hypot(source.x-p.x,source.z-p.z)<STAGES[p.stage].reach*1.5) {damageEnemy(game,source,STAGES[p.stage].damage*.5*p.upgrades.spikes,'spikes');if(p.upgrades.spikes===2&&!attacker?.boss) source.fear=1.5;}
  if(p.hp<=0)beginDeath(game);
}
