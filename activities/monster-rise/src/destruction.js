import {OBJECTS,STAGES,ENEMIES,REINFORCEMENT_COOLDOWNS,solidObject} from './config.js';
import {segmentDistance} from './spatial.js';
import {addHeat,reportDamage} from './wanted.js';
import {entityDistance} from './world.js';
import {reactToEnemyHit} from './enemy-feedback.js';
import {launchVehicle} from './vehicle-flight.js';
import {recordDestruction} from './destruction-chain.js';
import {beginVictory} from './victory.js';
import {dropDamageEnergy} from './energy-rewards.js';
export function damageObject(game,e,amount,source='attack',context={}) {
  if(e.destroyed||amount<=0||['celebrating','won','lost'].includes(game.state.status)) return false;
  const p=game.state.player,d=OBJECTS[e.kind];
  if(p.stage<d.minStage) { if((e.blockedAt??-10)+.6<game.state.time) {e.blockedAt=game.state.time;game.emit('blocked',{id:e.id,x:e.x,z:e.z,kind:e.kind,name:d.name,required:d.minStage,stage:p.stage});} return false; }
  reportDamage(game,e.x,e.z);
  const previousHp=e.hp;
  e.hp=Math.max(0,e.hp-amount);const oldState=e.state;e.state=e.hp<=0?3:e.hp/e.maxHp<=.35?2:e.hp/e.maxHp<=.7?1:0;e.version++;
  const energy=dropDamageEnergy(game,e,d,previousHp);
  const hitYaw=context.fallYaw??(Math.hypot(e.x-p.x,e.z-p.z)>.01?Math.atan2(e.x-p.x,e.z-p.z):p.yaw);
  game.emit('hit',{id:e.id,x:e.x,y:e.y,z:e.z,kind:e.kind,amount,stage:p.stage,state:e.state,source,yaw:hitYaw,dx:Math.sin(hitYaw),dz:Math.cos(hitYaw)});
  if(e.state!==oldState) game.emit('damageState',{id:e.id,state:e.state});
  if(e.hp>0) return true;
  e.destroyed=true;game.vegetation.schedule(e);if(solidObject(e))game.navigation.invalidate();const s=game.state;
  if(d.building) s.stats.buildings++;if(d.vehicle) s.stats.vehicles++;s.stats.destroyed++;s.stats.value+=d.value;
  addHeat(game,d.value,e.x,e.z);
  const fallYaw=context.fallYaw??(Math.hypot(e.x-p.x,e.z-p.z)>.01?Math.atan2(e.x-p.x,e.z-p.z):p.yaw);
  const flight=d.vehicle?launchVehicle(game,e,{source,yaw:source==='dash'?p.yaw:fallYaw,depth:context.flightDepth||0}):null;
  game.emit('destroy',{id:e.id,x:e.x,y:e.y,z:e.z,yaw:e.yaw,fallYaw,dx:Math.sin(fallYaw),dz:Math.cos(fallYaw),kind:e.kind,color:e.color,stage:p.stage,height:e.height,source,...(flight?{flightId:flight.id}:{})});
  recordDestruction(game,{x:e.x,z:e.z,energy,kind:e.kind});
  if(e.kind==='tree'&&(context.depth||0)<3){
    game.damageQueue.push({type:'treeFall',x:e.x,z:e.z,fallYaw,length:e.height,damage:130,depth:(context.depth||0)+1,delay:.55,source:'treeFall'});
  }
  if(d.explosive){const r=e.kind==='fuelTank'?12:6,damage=e.kind==='fuelTank'?600:180;
    game.damageQueue.push({x:e.x,z:e.z,r,damage,source:'fuel',delay:.12});game.emit('explosion',{x:e.x,z:e.z,r});}
  if(p.upgrades.rage) { p.rage=game.state.time-p.lastDestroy<5?p.rage+22:22;if(p.rage>=100) {p.rageTime=6+3*p.upgrades.rage;p.rage=0;game.emit('rage',{x:p.x,z:p.z});} else if(p.rageTime>0) p.rageTime=Math.min(14,p.rageTime+.7*p.upgrades.rage); }
  p.lastDestroy=s.time;
  if(e.kind==='landmark' && !s.finalAlert) {s.finalAlert=true;s.finalRemaining=game.config.finalDuration;s.threat=6;s.stats.maxThreat=6;game.emit('finalAlert',{});}
  if(p.upgrades.core && (d.building||d.vehicle)) {game.damageQueue.push({x:e.x,z:e.z,r:5+3*p.upgrades.core,damage:STAGES[p.stage].damage*(.6+.4*p.upgrades.core),source:'explosion'});game.emit('explosion',{x:e.x,z:e.z,r:5+3*p.upgrades.core});}
  return true;
}
export function damageEnemy(game,e,amount,source='attack',origin=game.state.player) {
  if(e.dead||amount<=0||['celebrating','won','lost'].includes(game.state.status)) return false;
  reportDamage(game,e.x,e.z);
  if(e.kind==='tank'){
    const dx=origin.x-e.x,dz=origin.z-e.z,len=Math.hypot(dx,dz),dot=len>.01?(dx*Math.sin(e.yaw)+dz*Math.cos(e.yaw))/len:0;
    amount*=dot>.5?.5:dot<-.5?1:.8;
  }
  const previousHp=e.hp,d=ENEMIES[e.kind];
  e.hp-=amount;const energy=dropDamageEnergy(game,e,d,previousHp),s=game.state,hitYaw=Math.hypot(e.x-origin.x,e.z-origin.z)>.01?Math.atan2(e.x-origin.x,e.z-origin.z):s.player.yaw;
  reactToEnemyHit(e,{amount,source,stage:s.player.stage,origin},s.time);
  const contact={id:e.id,x:e.x,y:e.y,z:e.z,yaw:e.yaw,radius:e.radius,amount,kind:e.kind,source,stage:s.player.stage,dx:Math.sin(hitYaw),dz:Math.cos(hitYaw)};
  game.emit('enemyHit',contact);
  if(e.hp<=0) {e.dead=true;s.reinforcementReadyAt[e.kind]=s.time+REINFORCEMENT_COOLDOWNS[e.kind];s.stats.value+=d.value;s.stats.units++;if(d.vehicle) s.stats.vehicles++;addHeat(game,d.value*1.5,e.x,e.z);
    const flight=launchVehicle(game,e,{source,yaw:hitYaw,enemy:true,depth:origin.flightDepth||0});game.emit('enemyDestroy',{...contact,...(flight?{flightId:flight.id}:{})});recordDestruction(game,{x:e.x,z:e.z,energy,kind:e.kind,enemy:true});
    if(e.kind==='guardian'&&s.status==='playing'&&s.player.hp>0&&s.finalAlert&&s.world.landmark.destroyed){
      beginVictory(game,contact);
    }
  }
  return true;
}
export function damageArea(game,x,z,r,damage,source='attack',cone=false) {
  const p=game.state.player;
  const within=e=>entityDistance(e,x,z)<r && (!cone||Math.sin(p.yaw)*(e.x-x)+Math.cos(p.yaw)*(e.z-z)>-.35*r);
  for(const e of game.grid.query(x,z,r+(game.state.world.collisionRadius||8))) if(within(e)) damageObject(game,e,damage,source,{fallYaw:Math.hypot(e.x-x,e.z-z)>.01?Math.atan2(e.x-x,e.z-z):p.yaw});
  for(const e of game.state.enemies) if(ENEMIES[e.kind].movement!=='air'&&within(e)) damageEnemy(game,e,damage,source,{x,z});
}
export function processDamageQueue(game,dt=1/60) {
  // Player contacts must keep their animation clock even during a long chain.
  // Stable sorting preserves the order of chain work and the same 32-item budget.
  if(game.damageQueue.some(q=>q.followPlayer))game.damageQueue.sort((a,b)=>Number(!!b.followPlayer)-Number(!!a.followPlayer));
  const count=Math.min(32,game.damageQueue.length);
  for(let i=0;i<count;i++){
    const q=game.damageQueue.shift();
    // A new windup starts at this step's pose; do not spend its first frame twice.
    if(q.followPlayer&&q.queuedAt===game.state.time){game.damageQueue.push(q);continue;}
    if(q.delay>0){q.delay-=dt;if(q.delay>1e-9){game.damageQueue.push(q);continue;}}
    if(q.followPlayer){
      const p=game.state.player;if(q.stage!==p.stage)continue;
      damageArea(game,p.x,p.z,q.r,q.damage,q.source,!!q.cone);
      if(q.strike==='attack'){
        game.emit('attack',{x:p.x,z:p.z,yaw:p.yaw,stage:p.stage,r:q.r,tail:q.tail});
        if(q.combo)game.damageQueue.push({x:p.x,z:p.z,r:q.r,damage:q.damage*.65,source:'combo',delay:.16});
      }else{
        game.emit('stomp',{x:p.x,z:p.z,r:q.r,stage:p.stage});
        if(q.secondWave)game.damageQueue.push({x:p.x,z:p.z,r:q.r*1.2,damage:q.damage*.5,source:'skill',delay:.22});
        if(q.roar){for(const e of game.state.enemies)if(!e.dead&&!ENEMIES[e.kind].boss&&Math.hypot(e.x-p.x,e.z-p.z)<q.r*(1.3+.3*q.roar))e.fear=2*q.roar;game.emit('roar',{x:p.x,z:p.z,r:q.r*1.6});}
      }
      continue;
    }
    if(q.type==='treeFall'){
      const bx=q.x+Math.sin(q.fallYaw)*q.length,bz=q.z+Math.cos(q.fallYaw)*q.length;
      for(const e of game.grid.query((q.x+bx)/2,(q.z+bz)/2,q.length/2+(game.state.world.collisionRadius||8))){
        if(!e.destroyed&&segmentDistance(e.x,e.z,q.x,q.z,bx,bz)<e.radius+.65)damageObject(game,e,q.damage,q.source,q);
      }
      for(const e of game.state.enemies)if(ENEMIES[e.kind].movement!=='air'&&segmentDistance(e.x,e.z,q.x,q.z,bx,bz)<e.radius+.65)damageEnemy(game,e,q.damage,q.source,q);
      game.emit('treeFall',{x:q.x,z:q.z,length:q.length,depth:q.depth});
    }else{
      damageArea(game,q.x,q.z,q.r,q.damage,q.source);
      if(q.source==='skill')game.emit('secondWave',{x:q.x,z:q.z,r:q.r});
      if(q.source==='combo')game.emit('combo',{x:q.x,z:q.z,r:q.r});
    }
  }
}
