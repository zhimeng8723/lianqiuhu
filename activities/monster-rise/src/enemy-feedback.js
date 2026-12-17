import {ENEMIES,clamp,solidObject} from './config.js';
import {heightAt,clampPosition,constrainWorldMovement,entityDistance,regionAt,keepOutsideForest} from './world.js';

const REST_POSE=Object.freeze({x:0,y:0,z:0,rx:0,ry:0,rz:0,flash:0});
const heavySources=new Set(['dash','skill','rock','fuel','explosion','overload','vehicle','treeFall']);
const profiles={
  foot:{speed:4.4,stun:.18,duration:.3,lean:.32,lift:.16},
  policecar:{speed:2.6,stun:.16,duration:.3,lean:.13,lift:.06},
  armored:{speed:1.3,stun:.12,duration:.24,lean:.075,lift:.025},
  tank:{speed:.65,stun:.1,duration:.22,lean:.045,lift:.01},
  helicopter:{speed:.7,stun:.09,duration:.28,lean:.14,lift:0},
  guardian:{speed:.08,stun:.025,duration:.22,lean:.025,lift:0}
};
const profileFor=enemy=>profiles[enemy.kind]||profiles.foot;
const smooth=value=>{const t=clamp(value,0,1);return t*t*(3-2*t);};

/** One bounded reaction per enemy. Existing enemies and saves need no new fields. */
export function reactToEnemyHit(enemy,{amount=0,source='attack',stage=0,origin=null}={},time=0){
  if(enemy.dead||amount<=0||!Number.isFinite(time))return null;
  const d=ENEMIES[enemy.kind];if(!d)return null;
  const profile=profileFor(enemy),heavy=heavySources.has(source),fraction=amount/(enemy.maxHp||d.hp);
  const strength=clamp(.48+Math.min(1,fraction)*.7+clamp(stage,0,3)*.1+(heavy?.35:0),.48,1.65);
  let dx=enemy.x-(origin?.x??enemy.x),dz=enemy.z-(origin?.z??enemy.z),length=Math.hypot(dx,dz);
  if(length<.001){dx=Math.sin(origin?.yaw??enemy.yaw??0);dz=Math.cos(origin?.yaw??enemy.yaw??0);length=1;}
  const stun=profile.stun*(heavy?1.35:1),duration=Math.max(profile.duration,stun+.07);
  const reaction={at:time,duration,stun,dx:dx/length,dz:dz/length,speed:profile.speed*strength,lean:profile.lean*strength,lift:profile.lift*strength*(heavy?1.7:1),movedUntil:time};
  enemy.hitReaction=reaction;
  // A route computed before recoil starts from the wrong position afterward.
  if(!d.boss){enemy.path=[];enemy.pathTime=0;}
  return reaction;
}

/** Visual recoil uses simulation time, so pause and evolution freeze the pose. */
export function enemyHitPose(enemy,time){
  const r=enemy.hitReaction,elapsed=r?time-r.at:0;
  if(!r||elapsed<0||elapsed>=r.duration)return REST_POSE;
  const pulse=Math.sin(Math.PI*clamp(elapsed/r.duration,0,1)),yaw=enemy.yaw||0;
  const localX=r.dx*Math.cos(yaw)-r.dz*Math.sin(yaw),localZ=r.dx*Math.sin(yaw)+r.dz*Math.cos(yaw);
  return {x:0,y:r.lift*pulse,z:0,rx:localZ*r.lean*pulse,ry:0,rz:-localX*r.lean*pulse,flash:.88*(1-clamp(elapsed/.115,0,1))};
}

const impulseIntegral=(elapsed,duration)=>{const t=clamp(elapsed,0,duration);return t-t*t/duration+t*t*t/(3*duration*duration);};

/** Advance recoil without tunnelling through a footprint, shoreline or world edge.
 * Returns true while recoil owns the movement/firing turn instead of enemy AI.
 */
export function stepEnemyReaction(game,enemy,dt){
  const r=enemy.hitReaction,s=game.state;if(!r||enemy.dead||s.status!=='playing'||dt<=0)return false;
  const elapsed=s.time-r.at;
  if(elapsed<0)return false;
  if(elapsed>=r.duration){delete enemy.hitReaction;return false;}
  // A giant can flash and brace under a hit while continuing its committed attack.
  if(ENEMIES[enemy.kind]?.boss)return false;
  const d=ENEMIES[enemy.kind],from=Math.max(0,(r.movedUntil??r.at)-r.at),to=Math.min(elapsed,r.stun);
  const travel=Math.max(0,r.speed*(impulseIntegral(to,r.stun)-impulseIntegral(from,r.stun)));
  r.movedUntil=s.time;
  if(to>=r.stun&&travel<=1e-8)return false;
  game.navigation?.cancelPath(enemy);
  const oldX=enemy.x,oldZ=enemy.z,steps=Math.max(1,Math.ceil(travel/.18)),step=travel/steps;
  const obstacles=game.grid.query(oldX+r.dx*travel*.5,oldZ+r.dz*travel*.5,travel*.5+enemy.radius+(s.world.collisionRadius||8));
  for(let i=0;i<steps;i++){
    let next=clampPosition(enemy.x+r.dx*step,enemy.z+r.dz*step,enemy.radius+1);
    if(d.movement!=='air'){
      if(s.player.stage<2&&!s.finalAlert&&regionAt(next.x,next.z)==='forest')next=keepOutsideForest(next.x,next.z,.5);
      next=constrainWorldMovement(s.world,enemy.x,enemy.z,next.x,next.z,enemy.radius);
      next=clampPosition(next.x,next.z,enemy.radius+1);
    }
    const blocked=obstacles.some(o=>{
      if(o.destroyed||!solidObject(o)||d.movement==='air'&&enemy.y>o.y+o.height+1)return false;
      const distance=entityDistance(o,next.x,next.z);
      return distance<enemy.radius+.12&&distance<entityDistance(o,enemy.x,enemy.z)-1e-6;
    });
    if(blocked)break;
    enemy.x=next.x;enemy.z=next.z;
  }
  if(d.movement!=='air')enemy.y=heightAt(enemy.x,enemy.z);
  enemy.vx=(enemy.x-oldX)/dt;enemy.vz=(enemy.z-oldZ)/dt;
  return true;
}

/** Relative transform for a separately retained, batched death model.
 * Helicopters accept groundY so the renderer can land them on local terrain.
 */
export function enemyDeathPose(event,elapsed){
  const d=ENEMIES[event.kind]||ENEMIES.police,foot=d.movement==='foot',air=d.movement==='air';
  const duration=air?1.65:event.kind==='tank'?1.3:foot?1.05:1.2,t=clamp(elapsed/duration,0,1);
  const heavy=heavySources.has(event.source)||event.stage>=2;
  let dx=event.dx??Math.sin(event.yaw||0),dz=event.dz??Math.cos(event.yaw||0),length=Math.hypot(dx,dz)||1;dx/=length;dz/=length;
  const yaw=event.yaw||0,localX=dx*Math.cos(yaw)-dz*Math.sin(yaw),localZ=dx*Math.sin(yaw)+dz*Math.cos(yaw);
  const fade=smooth((t-.79)/.21),scale=1-fade*.92;
  if(event.kind==='guardian'){
    const duration=2.1,t=clamp(elapsed/duration,0,1),fall=smooth((t-.12)/.58),fade=smooth((t-.78)/.22);
    return {x:dx*.55*fall,y:0,z:dz*.55*fall,rx:localZ*Math.PI*.48*fall,ry:0,rz:-localX*Math.PI*.48*fall,scale:1-fade*.96,done:elapsed>=duration,duration,landed:t>=.7,impactAt:duration*.7};
  }
  if(air){
    const impactAt=duration*.7,fall=clamp(elapsed/impactAt,0,1),drop=Math.max(0,(event.y??d.altitude)-(event.groundY??((event.y??d.altitude)-d.altitude))-.65);
    return {x:dx*3*smooth(t),y:-drop*fall*fall,z:dz*3*smooth(t),rx:.25+fall*.65,ry:Math.max(0,elapsed)*11,rz:.3+fall*1.15,scale,done:elapsed>=duration,duration,landed:elapsed>=impactAt,impactAt};
  }
  const flight=smooth(t/.7),distance=foot?(heavy?3.2:1.25):event.kind==='tank'?.65:2.5;
  const lift=foot?(heavy?2.1:.4):event.kind==='tank'?.12:.75;
  const lean=(foot?Math.PI*.48:event.kind==='tank'?Math.PI*.46:Math.PI*1.15)*smooth(t/.7);
  // The low ground pivot gives infantry a readable fall before they dissolve.
  return {x:dx*distance*flight,y:Math.sin(Math.min(1,t/.75)*Math.PI)*lift+(foot?.12:0),z:dz*distance*flight,rx:foot?localZ*lean:0,ry:foot?0:Math.sin(t*Math.PI)*.18,rz:foot?-localX*lean:lean*(localX<0?-1:1),scale,done:elapsed>=duration,duration,landed:t>=.75,impactAt:duration*.75};
}
