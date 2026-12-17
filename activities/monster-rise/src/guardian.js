import {ENEMIES,STAGES,angleDelta,clamp,solidObject} from './config.js';
import {heightAt,clampPosition,constrainWorldMovement,entityDistance,keepOutsideForest,regionAt} from './world.js';
import {clearSight} from './sight.js';
import {markSeen} from './wanted.js';

/** Every shot locks before its own warning. Later combo shots acquire a new target once. */
function launchStrike(game,e,p,{pulse=false,life=1.1,r=3,damage=ENEMIES[e.kind].damage,move}={}){
  const d=ENEMIES[e.kind];
  const dx=p.x-e.x,dz=p.z-e.z,length=Math.hypot(dx,dz)||1;
  let projectile;
  if(pulse){
    const reach=Math.min(move==='volley'?d.range:14,length),x=e.x+dx/length*reach,z=e.z+dz/length*reach;
    projectile={kind:'guardianPulse',x,z,y:heightAt(x,z),life,r,damage,owner:e};
  }else{
    const tx=e.x+dx/length*d.range,tz=e.z+dz/length*d.range;
    projectile={kind:'guardianBeam',x:e.x,z:e.z,y:heightAt(tx,tz)+Math.min(2,STAGES[p.stage].height*.65),tx,tz,life,r,damage,owner:e,origin:{x:e.x,y:e.y+8,z:e.z}};
  }
  if(!game.projectiles.acquire(projectile))return false;
  e.yaw=Math.atan2(dx,dz);
  e.attackTargetX=projectile.tx??projectile.x;e.attackTargetZ=projectile.tz??projectile.z;
  game.emit('guardianWarning',{x:projectile.x,z:projectile.z,tx:projectile.tx??projectile.x,tz:projectile.tz??projectile.z,r:projectile.r,beam:!pulse,life,move});
  return true;
}

const comboShot=(e,move)=>move==='volley'?{pulse:true,life:1,r:4.5,damage:ENEMIES[e.kind].damage*.8,move}:{move};
function beginStrike(game,e,p,dist){
  const d=ENEMIES[e.kind],step=e.guardianStep||0,enraged=e.hp<=e.maxHp*.5;
  const rotation=enraged?['volley','sweep','basic','sweep']:['basic','volley','sweep'];
  const selected=rotation[step%rotation.length],move=selected==='basic'?(dist<=16?'pulse':'beam'):selected;
  const shot=move==='pulse'?{pulse:true,life:1,r:8,damage:d.damage*1.1,move}:comboShot(e,move);
  if(!launchStrike(game,e,p,shot))return false;
  const duration=move==='volley'?1.8:move==='sweep'?1.9:shot.life||1.1;
  e.guardianStep=step+1;e.attackKind=shot.pulse?'pulse':'beam';e.attackRemaining=duration;e.attackDuration=duration;
  e.guardianAttack={kind:e.attackKind,move,at:game.state.time,duration};
  if(move==='volley'||move==='sweep')e.guardianSequence={move,remaining:move==='volley'?2:1,delay:move==='volley'?.4:.8};
  game.emit('guardianMove',{id:e.id,move,enraged,at:game.state.time});
  game.navigation.cancelPath(e);return true;
}

function updateSequence(game,e,p,dt,protectedNow){
  const sequence=e.guardianSequence;if(!sequence)return;
  sequence.delay-=dt;
  while(sequence.delay<=0&&sequence.remaining>0){
    const visible=!protectedNow&&Math.hypot(p.x-e.x,p.z-e.z)<=ENEMIES[e.kind].range&&clearSight(game,{x:e.x,y:e.y+8,z:e.z},{x:p.x,y:p.y+Math.min(2,STAGES[p.stage].height*.65),z:p.z});
    if(visible)launchStrike(game,e,p,comboShot(e,sequence.move));
    sequence.remaining--;sequence.delay+=sequence.move==='volley'?.4:.8;
  }
  if(sequence.remaining===0)delete e.guardianSequence;
}

/** Boss movement is independent of infantry fear/recoil and respects solid geometry. */
export function updateGuardian(game,e,dt,{protectedNow=false,avoidForest=false}={}){
  const s=game.state,p=s.player,d=ENEMIES[e.kind],dx=p.x-e.x,dz=p.z-e.z,dist=Math.hypot(dx,dz);
  e.fear=0;e.cooldown-=dt;e.pathTime-=dt;e.vx=0;e.vz=0;
  if(e.attackRemaining>0){
    updateSequence(game,e,p,dt,protectedNow);
    e.attackRemaining=Math.max(0,e.attackRemaining-dt);e.y=heightAt(e.x,e.z);return;
  }
  const visible=!protectedNow&&dist<=d.detection&&clearSight(game,{x:e.x,y:e.y+8,z:e.z},{x:p.x,y:p.y+Math.min(2,STAGES[p.stage].height*.65),z:p.z});
  if(visible){e.mode='chase';e.lastSeen={x:p.x,z:p.z,time:s.time};markSeen(game);}
  // Six-star dispatch already knows the monster's location, even behind cover.
  else if(!protectedNow&&(s.finalAlert||s.threat===6)){e.mode='search';e.lastSeen={x:p.x,z:p.z,time:s.time,reported:true};}
  else if(!e.lastSeen||s.time-e.lastSeen.time>20){e.mode='patrol';e.lastSeen=null;}
  if(e.cooldown<=0&&visible&&dist<=d.range){
    if(beginStrike(game,e,p,dist)){e.cooldown=e.hp<=e.maxHp*.5?2.1:d.interval;return;}
    e.cooldown=.25;
  }
  const target=e.lastSeen||e.home;if(!target)return;
  let goal={x:target.x,z:target.z};if(avoidForest&&regionAt(goal.x,goal.z)==='forest')goal=keepOutsideForest(goal.x,goal.z);
  // Keep closing between beam attacks so standing still in melee is dangerous.
  if(dist<=e.radius+STAGES[p.stage].radius+1&&visible){
    game.navigation.cancelPath(e);e.yaw+=clamp(angleDelta(e.yaw,Math.atan2(dx,dz)),-2.5*dt,2.5*dt);return;
  }
  if(e.pathTime<=0){
    const path=game.navigation.requestPath(e,e.x,e.z,goal.x,goal.z,e.radius,{avoidForest,urgent:true});
    if(path!==null){e.path=path;e.pathTime=.8;}
  }
  while(e.path.length&&Math.hypot(e.path[0].x-e.x,e.path[0].z-e.z)<.3)e.path.shift();
  const point=e.path[0];if(!point)return;
  const mx=point.x-e.x,mz=point.z-e.z,len=Math.hypot(mx,mz)||1,travel=Math.min(d.speed*dt,len),oldX=e.x,oldZ=e.z;
  let next=clampPosition(e.x+mx/len*travel,e.z+mz/len*travel,e.radius+1);
  if(avoidForest&&regionAt(next.x,next.z)==='forest')next=keepOutsideForest(next.x,next.z,.5);
  next=constrainWorldMovement(s.world,e.x,e.z,next.x,next.z,e.radius);
  const obstacles=game.grid.query(next.x,next.z,e.radius+(s.world.collisionRadius||8));
  if(!obstacles.some(o=>!o.destroyed&&solidObject(o)&&entityDistance(o,next.x,next.z)<e.radius+.1&&entityDistance(o,next.x,next.z)<entityDistance(o,oldX,oldZ)-1e-6))Object.assign(e,next);
  else {e.path=[];e.pathTime=0;}
  e.y=heightAt(e.x,e.z);e.vx=(e.x-oldX)/dt;e.vz=(e.z-oldZ)/dt;
  e.yaw+=clamp(angleDelta(e.yaw,Math.atan2(mx,mz)),-2.5*dt,2.5*dt);
}
