import {ENEMIES,STAGES,RESPONSE_CAPS,RESPONSE_WAVES,clamp,angleDelta,solidObject} from './config.js';
import {regionAt,heightAt,forestProtected,nearestRoad,roadPath,clampPosition,keepOutsideForest,walkableAt,constrainWorldMovement,entityCollisionPush,entityDistance} from './world.js';
import {clearSight} from './sight.js';
import {markSeen} from './wanted.js';
import {updateProjectiles} from './projectiles.js';
import {stepEnemyReaction} from './enemy-feedback.js';
import {updateGuardian} from './guardian.js';
export {updateThreat} from './wanted.js';

export function spawnEnemy(game,kind,x,z,{alert=false}={}) {
  const s=game.state,d=ENEMIES[kind];
  if(!d||['won','lost','celebrating'].includes(s.status)||s.status==='paused'&&s.resumeStatus==='celebrating'||d.boss&&s.enemies.some(e=>!e.dead&&e.kind===kind))return null;
  if(d.boss&&(!s.finalAlert||!s.world.landmark.destroyed))return null;
  if(s.enemies.filter(e=>!e.dead).length>=(s.finalAlert?game.config.finalEnemyCap:game.config.enemyCap))return null;
  if(!s.finalAlert&&s.player.stage<2&&regionAt(x,z)==='forest')return null;
  if(d.movement==='road'){const road=nearestRoad(s.world,x,z);if(!road)return null;x=road.x;z=road.z;}
  const bounded=clampPosition(x,z,d.radius+1);if(bounded.x!==x||bounded.z!==z)return null;
  if(d.movement!=='air'&&(!walkableAt(x,z,d.radius)||game.grid.query(x,z,d.radius+(s.world.collisionRadius||8)).some(o=>!o.destroyed&&solidObject(o)&&entityDistance(o,x,z)<d.radius+.2)))return null;
  const known=alert?(s.finalAlert||s.threat===6?s.player:s.wanted.lastKnown):null;
  const e={id:game.nextEnemyId++,kind,x,z,yaw:0,y:heightAt(x,z)+(d.altitude||0),vx:0,vz:0,hp:d.hp,maxHp:d.hp,radius:d.radius,cooldown:d.boss?1.8:1+game.rng()*d.interval,fear:0,path:[],pathTime:0,mode:known?'search':'patrol',home:{x,z},patrolIndex:0,lastSeen:known?{x:known.x,z:known.z,time:s.time,reported:true}:null};
  s.enemies.push(e);game.emit('enemySpawn',{id:e.id,kind});return e;
}
export function lineOfSight(game,e,p) {
  const d=ENEMIES[e.kind];
  return clearSight(game,{x:e.x,z:e.z,y:(e.y??heightAt(e.x,e.z))+(d.movement==='air'?0:d.vehicle?1.7:1.3)},{x:p.x,z:p.z,y:(p.y??heightAt(p.x,p.z))+Math.min(2,STAGES[p.stage].height*.65)});
}
function shoot(game,e) {
  const p=game.state.player,d=ENEMIES[e.kind],dx=p.x-e.x,dz=p.z-e.z,l=Math.hypot(dx,dz)||1;
  if(e.kind==='tank'||e.kind==='helicopter'){
    const air=e.kind==='helicopter',x=p.x+p.vx*.5,z=p.z+p.vz*.5,r=air?4.2:3.5;
    const origin={x:e.x,y:e.y+1.7,z:e.z},y=heightAt(x,z)+Math.min(2,STAGES[p.stage].height*.65);
    if(!air&&!clearSight(game,origin,{x,y,z}))return false;
    if(!game.projectiles.acquire({kind:air?'airstrike':'shell',x,z,life:air?1.1:1.35,damage:d.damage,owner:e,r,...(!air?{origin,y}:{})}))return false;
    game.emit('warning',{x,z,r,air});
  }else{
    const y=e.y+(d.vehicle?1.7:1.3),targetY=p.y+Math.min(2,STAGES[p.stage].height*.65),offset=e.radius+.2;
    if(!game.projectiles.acquire({kind:'bullet',x:e.x+dx/l*offset,z:e.z+dz/l*offset,y:y+(targetY-y)*offset/l,vx:dx/l*29,vz:dz/l*29,vy:(targetY-y)/l*29,life:1.5,damage:d.damage,owner:e}))return false;
    game.emit('shot',{x:e.x,z:e.z});
  }
  return true;
}
/** Dense local fallback candidates prevent sparse authored spawners starving a siege. */
function nearbyResponseSites(game,d){
  const {player:p,world}=game.state,sites=[],seen=new Set(),phase=(game.nextEnemyId%16)*Math.PI/8;
  for(const radius of [44,62,86,112])for(let i=0;i<24;i++){
    const angle=phase+i*Math.PI/12;let site=clampPosition(p.x+Math.sin(angle)*radius,p.z+Math.cos(angle)*radius,d.radius+2);
    if(d.movement==='road'){const road=nearestRoad(world,site.x,site.z);if(!road)continue;site=road;}
    const distance=Math.hypot(site.x-p.x,site.z-p.z),key=`${Math.round(site.x)},${Math.round(site.z)}`;
    if(distance<28||distance>145||seen.has(key))continue;seen.add(key);sites.push({x:site.x,z:site.z,region:regionAt(site.x,site.z)});
  }
  return sites;
}
function reinforce(game) {
  const s=game.state,p=s.player,hardCap=s.finalAlert?game.config.finalEnemyCap:game.config.enemyCap;
  let cap=Math.min(hardCap,s.finalAlert?48:RESPONSE_CAPS[s.threat]);
  if(s.threat>=5||s.finalAlert){
    let retire=s.enemies.filter(e=>!e.dead).length-(cap-8);
    const weak=new Set(['hunter','police','policecar','swat']);
    for(const e of s.enemies.filter(e=>!e.dead&&weak.has(e.kind)&&Math.hypot(e.x-p.x,e.z-p.z)>65).sort((a,b)=>Math.hypot(b.x-p.x,b.z-p.z)-Math.hypot(a.x-p.x,a.z-p.z))){
      if(retire--<=0)break;e.dead=true;game.navigation.cancelPath(e);
    }
  }
  // A screen full of living infantry should not block the tower's final guardian.
  // Ordinary six-star pursuit keeps its heavy units without unlocking the boss.
  const live=s.enemies.filter(e=>!e.dead).length;
  const guardianUnlocked=s.finalAlert&&s.world.landmark.destroyed;
  if(guardianUnlocked&&!s.enemies.some(e=>!e.dead&&ENEMIES[e.kind].boss)&&s.time>=(s.reinforcementReadyAt.guardian??0)&&live>=cap&&live<hardCap)cap=live+1;
  let remaining=cap-s.enemies.filter(e=>!e.dead).length;if(remaining<=0)return;
  const known=s.finalAlert||s.threat===6?p:s.wanted.lastKnown;if(!known)return;
  const heliCap=s.threat===6?4:s.threat===5?2:1;
  for(let kind of RESPONSE_WAVES[s.threat]){
    if(remaining<=0)break;
    if(s.region==='forest'&&kind==='police')kind='hunter';
    if(s.time<(s.reinforcementReadyAt[kind]??0))continue;
    const d=ENEMIES[kind];
    if(d?.boss&&!guardianUnlocked)continue;
    if(!d||d.boss&&s.enemies.some(e=>!e.dead&&e.kind===kind))continue;
    if(kind==='helicopter'&&s.enemies.filter(e=>!e.dead&&e.kind===kind).length>=heliCap)continue;
    const sites=s.world.spawnPoints.filter(site=>{
      const dist=Math.hypot(site.x-p.x,site.z-p.z);
      if(dist<28||dist>145||(p.stage<2&&site.region==='forest')||Math.hypot(site.x-known.x,site.z-known.z)>145)return false;
      return d.movement==='air'?site.kind==='air':d.movement==='road'?site.kind==='road':kind==='hunter'?site.kind==='hunter'||site.kind==='foot':site.kind==='foot'||site.kind==='road';
    });
    sites.sort((a,b)=>Math.hypot(a.x-known.x,a.z-known.z)-Math.hypot(b.x-known.x,b.z-known.z));
    if(s.threat>=5||s.finalAlert)sites.push(...nearbyResponseSites(game,d));
    for(const site of sites){
      if(!s.finalAlert&&p.stage<2&&regionAt(site.x,site.z)==='forest')continue;
      if(s.enemies.some(e=>!e.dead&&Math.hypot(e.x-site.x,e.z-site.z)<Math.max(5,e.radius+d.radius+1)&&ENEMIES[e.kind].movement===d.movement))continue;
      if(spawnEnemy(game,kind,site.x,site.z,{alert:true})){remaining--;break;}
    }
  }
}
function patrolTarget(game,e) {
  const offsets=[[12,0],[0,12],[-12,0],[0,-12]],offset=offsets[e.patrolIndex%4];
  let {x,z}=clampPosition(e.home.x+offset[0],e.home.z+offset[1],10);
  if(game.state.player.stage<2&&!game.state.finalAlert)({x,z}=keepOutsideForest(x,z));
  if(ENEMIES[e.kind].movement==='road'){const road=nearestRoad(game.state.world,x,z);x=road.x;z=road.z;}
  if(Math.hypot(x-e.x,z-e.z)<1.2){e.patrolIndex++;e.pathTime=0;}
  return {x,z};
}
export function updateEnemies(game,dt) {
  if(game.state.status!=='playing')return;
  const s=game.state,p=s.player,protectedNow=forestProtected(s),avoidForest=p.stage<2&&!s.finalAlert;
  if(game.config.enemySpawns&&s.threat>0&&!protectedNow){
    game.spawnClock-=dt;
    if(game.spawnClock<=0){reinforce(game);game.spawnClock=s.finalAlert?1.2:s.threat>=5?1.8:Math.max(2.5,8-s.threat*.8);}
  }
  // Navigation work is shared across the whole frame, including all late waves.
  // Keep following the old route until its replacement is ready.
  for(const owner of game.navigation.requests.keys())if(owner.dead||!s.enemies.includes(owner))game.navigation.cancelPath(owner);
  game.navigation.advance();
  const roadJobs=[];
  for(const e of s.enemies){
    if(e.dead)continue;
    const d=ENEMIES[e.kind],dx=p.x-e.x,dz=p.z-e.z,dist=Math.hypot(dx,dz),oldMode=e.mode;
    // Older saves could contain a giant dispatched by six stars before the tower fell.
    if(d.boss&&(!s.finalAlert||!s.world.landmark.destroyed)){e.dead=true;game.navigation.cancelPath(e);continue;}
    if(dist>180){e.dead=true;game.navigation.cancelPath(e);continue;}
    if(d.boss){updateGuardian(game,e,dt,{protectedNow,avoidForest});continue;}
    e.fear=Math.max(0,e.fear-dt);e.cooldown-=dt;e.pathTime-=dt;
    if(stepEnemyReaction(game,e,dt))continue;
    const visible=!protectedNow&&dist<=d.detection&&lineOfSight(game,e,p);
    if(visible){e.lastSeen={x:p.x,z:p.z,time:s.time};e.mode='chase';markSeen(game);}
    else if(e.lastSeen&&!protectedNow&&dist<=(e.lastSeen.reported?180:d.detection*1.6)&&s.time-e.lastSeen.time<=(e.lastSeen.reported?20:10))e.mode='search';
    else {e.lastSeen=null;e.mode='patrol';}
    const fleeing=e.fear>0;
    if(oldMode!==e.mode||e.fleeing!==fleeing){e.path=[];e.pathTime=0;game.navigation.cancelPath(e);}e.fleeing=fleeing;
    let target=e.lastSeen||patrolTarget(game,e);
    if(fleeing)target={x:e.x-dx,z:e.z-dz};
    if(avoidForest&&regionAt(target.x,target.z)==='forest')target=keepOutsideForest(target.x,target.z);
    const oldX=e.x,oldZ=e.z;
    const moving=fleeing||e.mode!=='chase'||dist>d.range*.78;
    if(moving){
      if(d.movement==='air'){
        const ax=target.x-e.x,az=target.z-e.z,len=Math.hypot(ax,az)||1,travel=Math.min(d.speed*dt,len);
        Object.assign(e,clampPosition(e.x+ax/len*travel,e.z+az/len*travel,6));
        e.yaw+=clamp(angleDelta(e.yaw,Math.atan2(ax,az)),-2*dt,2*dt);
      }else{
        if(e.pathTime<=0){
          if(d.movement==='road')roadJobs.push({e,target});
          else {
            const path=game.navigation.requestPath(e,e.x,e.z,target.x,target.z,e.radius,{avoidForest,urgent:fleeing||e.mode!=='patrol'&&dist<=d.detection});
            if(path!==null){e.path=path;e.pathTime=1.5+(e.id%7)*.025;}
          }
        }
        while(e.path.length&&Math.hypot(e.path[0].x-e.x,e.path[0].z-e.z)<.2)e.path.shift();
        if(e.path.length){
          const point=e.path[0],mx=point.x-e.x,mz=point.z-e.z,len=Math.hypot(mx,mz)||1,speed=d.speed*(e.mode==='patrol'?.55:1),travel=Math.min(speed*dt,len);
          let nx=e.x+mx/len*travel,nz=e.z+mz/len*travel;
          if(d.movement==='foot')for(const o of game.grid.query(nx,nz,e.radius+8))if(!o.destroyed&&solidObject(o)){
            if(o.authored){({x:nx,z:nz}=entityCollisionPush(o,nx,nz,e.radius+.15));continue;}
            const ox=nx-o.x,oz=nz-o.z,l=Math.hypot(ox,oz)||.01,min=o.radius+e.radius+.15;
            if(l<min){nx=o.x+ox/l*min;nz=o.z+oz/l*min;}
          }
          if(avoidForest)({x:nx,z:nz}=keepOutsideForest(nx,nz,.5));
          const move=constrainWorldMovement(s.world,oldX,oldZ,nx,nz,e.radius);Object.assign(e,clampPosition(move.x,move.z,e.radius+1));
          e.yaw+=clamp(angleDelta(e.yaw,Math.atan2(mx,mz)),-3*dt,3*dt);
        }
      }
    }else {game.navigation.cancelPath(e);e.yaw+=clamp(angleDelta(e.yaw,Math.atan2(dx,dz)),-3*dt,3*dt);}
    if(d.movement==='air'){
      let floor=heightAt(e.x,e.z)+d.altitude;
      for(const o of game.grid.query(e.x,e.z,8))if(!o.destroyed&&solidObject(o)&&Math.hypot(o.x-e.x,o.z-e.z)<o.radius+6)floor=Math.max(floor,o.y+o.height+5);
      e.y=Math.max(floor,e.y-dt*5);
    }else e.y=heightAt(e.x,e.z);
    e.vx=(e.x-oldX)/dt;e.vz=(e.z-oldZ)/dt;
    if(e.cooldown<=0&&!fleeing&&e.mode==='chase'&&visible&&dist<d.range)e.cooldown=shoot(game,e)?d.interval/(1+s.threat*.035):.5;
  }
  // Stationary firing vehicles never occupy a route slot needed by a pursuer.
  for(const {e,target} of roadJobs.sort((a,b)=>a.e.pathTime-b.e.pathTime||a.e.id-b.e.id).slice(0,2)){
    e.path=roadPath(s.world,e.x,e.z,target.x,target.z);e.pathTime=1.5+(e.id%7)*.025;
  }
  s.enemies=s.enemies.filter(e=>!e.dead);
  updateProjectiles(game,dt);
}
