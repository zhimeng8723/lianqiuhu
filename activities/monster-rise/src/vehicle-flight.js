import {OBJECTS,ENEMIES,STAGES,solidObject,clamp} from './config.js';
import {MAP,heightAt,entityDistance,clampPosition} from './world.js';
import {clearSight} from './sight.js';
import {damageObject,damageEnemy} from './destruction.js';

export const VEHICLE_FLIGHT_CAP=16;
export const FLYING_VEHICLE_KINDS=['car','tractor','policecar'];
const directSources=new Set(['attack','combo','dash','skill','evolution']);
export function launchVehicle(game,entity,{source='attack',yaw=game.state.player.yaw,enemy=false,depth=0}={}){
  const p=game.state.player;
  if(p.stage<2||!FLYING_VEHICLE_KINDS.includes(entity.kind)||depth>2||!(directSources.has(source)||source==='vehicle'))return null;
  const empowered=(source==='attack'||source==='combo')&&p.upgrades.tail===2||source==='skill'&&p.upgrades.stomp===2;
  const height=entity.height??(enemy?1.9:OBJECTS[entity.kind].height),halfHeight=Math.max(.5,height*.5),radius=Math.min(1,entity.radius*.52);
  const q=game.flyingVehicles.acquire({kind:entity.kind,originType:enemy?'enemy':'object',entityId:entity.id,stage:p.stage,depth,
    sx:entity.x,sy:(entity.y??heightAt(entity.x,entity.z))+halfHeight+.25,sz:entity.z,x:entity.x,y:(entity.y??heightAt(entity.x,entity.z))+halfHeight+.25,z:entity.z,
    dx:Math.sin(yaw),dz:Math.cos(yaw),yaw:entity.yaw??0,elapsed:0,duration:1.1,travel:p.stage===3?16:12,lift:p.stage===3?3.6:2.7,
    halfHeight,radius,empowered,damage:STAGES[p.stage].damage*.9*(empowered?1.35:1),hits:[]});
  if(q)game.emit('vehicleLaunch',{id:q.id,kind:q.kind,x:q.x,y:q.y,z:q.z,stage:q.stage});
  return q;
}

export function vehicleFlightPose(q,elapsed=q.elapsed){
  const t=clamp(elapsed/q.duration,0,1);
  return {x:q.sx+q.dx*q.travel*t,y:q.sy+4*q.lift*t*(1-t)-.25*t,z:q.sz+q.dz*q.travel*t};
}
function verticalContact(q,point,entity,enemy=false){
  const bottom=entity.y??heightAt(entity.x,entity.z),height=enemy?(ENEMIES[entity.kind].height??(ENEMIES[entity.kind].vehicle?2:1.9)):entity.height;
  return point.y+q.halfHeight>=bottom&&point.y-q.halfHeight<=bottom+height;
}
function hitTarget(game,q,entity,point,enemy=false,scale=1){
  const key=(enemy?'e:':'o:')+entity.id;if(q.hits.includes(key)||q.hits.length>=64)return false;
  q.hits.push(key);
  const origin={x:point.x-q.dx,y:point.y,z:point.z-q.dz,flightDepth:q.depth+1};
  if(enemy)return damageEnemy(game,entity,q.damage*scale,'vehicle',origin);
  if(q.stage<OBJECTS[entity.kind].minStage)return false;
  return damageObject(game,entity,q.damage*scale,'vehicle',{fallYaw:Math.atan2(q.dx,q.dz),flightDepth:q.depth+1});
}
function finishFlight(game,q,point,reason){
  // A small, sheltered impact burst catches nearby fuel and troops, without hitting twice.
  const range=2.8,origin={...point,y:Math.max(point.y,heightAt(point.x,point.z)+.4)};
  const objects=game.grid.query(point.x,point.z,range+(game.state.world.collisionRadius||8));
  for(const entity of objects){
    if(entity.destroyed)continue;const targetY=clamp(point.y,entity.y,entity.y+entity.height);
    if(Math.hypot(entityDistance(entity,point.x,point.z),targetY-point.y)>=range)continue;
    const footprint=entity.footprint,target={x:footprint?footprint.reduce((n,p)=>n+p[0],0)/footprint.length:entity.x,y:targetY,z:footprint?footprint.reduce((n,p)=>n+p[1],0)/footprint.length:entity.z};
    const view={state:game.state,grid:{query:(...args)=>game.grid.query(...args).filter(o=>o!==entity)}};
    if(clearSight(view,origin,target))hitTarget(game,q,entity,point,false,.45);
  }
  for(const entity of game.state.enemies){
    if(entity.dead||ENEMIES[entity.kind].movement==='air')continue;const targetY=clamp(point.y,entity.y,entity.y+(ENEMIES[entity.kind].height??(ENEMIES[entity.kind].vehicle?2:1.9)));
    if(Math.hypot(Math.max(0,Math.hypot(entity.x-point.x,entity.z-point.z)-entity.radius),targetY-point.y)>=range)continue;
    if(clearSight(game,origin,{x:entity.x,y:targetY,z:entity.z}))hitTarget(game,q,entity,point,true,.45);
  }
  game.emit('vehicleImpact',{id:q.id,kind:q.kind,x:point.x,y:point.y,z:point.z,stage:q.stage,r:range,reason,dx:q.dx,dz:q.dz});
  game.flyingVehicles.release(q);
}

/** Narrow collision uses actual footprints and height; sample spacing is at most 0.2m. */
export function updateFlyingVehicles(game,dt){
  if(game.state.status!=='playing'||dt<=0)return;
  // Newly launched secondary cars start on the following step, keeping recursion bounded.
  for(const q of [...game.flyingVehicles.active]){
    if(!q.active)continue;
    const from=q.elapsed,to=Math.min(q.duration,from+dt),a=vehicleFlightPose(q,from),b=vehicleFlightPose(q,to);
    const span=Math.hypot(b.x-a.x,b.z-a.z),steps=Math.max(1,Math.ceil(span/.2),Math.ceil((to-from)*120));
    const objects=game.grid.query((a.x+b.x)/2,(a.z+b.z)/2,span/2+q.radius+(game.state.world.collisionRadius||8));
    for(let i=1;i<=steps&&q.active;i++){
      q.elapsed=from+(to-from)*i/steps;const point=vehicleFlightPose(q);Object.assign(q,point);
      if(point.x<MAP.bounds.minX+q.radius||point.x>MAP.bounds.maxX-q.radius||point.z<MAP.bounds.minZ+q.radius||point.z>MAP.bounds.maxZ-q.radius){
        const edge=clampPosition(point.x,point.z,q.radius);finishFlight(game,q,{...point,...edge},'boundary');break;
      }
      let obstacle=null;
      for(const entity of objects){
        if(entity.destroyed||q.originType==='object'&&entity.id===q.entityId||entityDistance(entity,point.x,point.z)>q.radius||!verticalContact(q,point,entity))continue;
        const stops=solidObject(entity)||OBJECTS[entity.kind].vehicle||OBJECTS[entity.kind].building;
        hitTarget(game,q,entity,point);
        if(stops){obstacle=entity;break;}
      }
      if(!obstacle)for(const entity of game.state.enemies){
        if(entity.dead||ENEMIES[entity.kind].movement==='air'||q.originType==='enemy'&&entity.id===q.entityId||Math.hypot(entity.x-point.x,entity.z-point.z)>q.radius+entity.radius||!verticalContact(q,point,entity,true))continue;
        hitTarget(game,q,entity,point,true);
        if(ENEMIES[entity.kind].vehicle){obstacle=entity;break;}
      }
      if(obstacle){finishFlight(game,q,point,'collision');break;}
      if(q.elapsed>=q.duration||q.elapsed>.045&&point.y-q.halfHeight<=heightAt(point.x,point.z)+.06){finishFlight(game,q,point,'ground');break;}
    }
  }
}
