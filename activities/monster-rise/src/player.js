import {STAGES,DASH_COOLDOWN,DASH_SPEED_MULTIPLIER,dashDurationSeconds,FIRST_UPGRADE_ENERGY,upgradeInterval,clamp,angleDelta} from './config.js';
import {heightAt,MAP,clampPosition} from './world.js';
import {createWanted} from './wanted.js';
import {replenishRespawnResources} from './recovery.js';
import {createDestructionChain} from './destruction-chain.js';
import {createActiveCooldowns} from './active-skills.js';
export function createPlayer() { return {x:MAP.spawn.x,z:MAP.spawn.z,y:heightAt(MAP.spawn.x,MAP.spawn.z),yaw:MAP.spawnYaw??Math.PI,vx:0,vz:0,hp:100,maxHp:100,energy:0,stage:0,visualStage:0,attackCooldown:0,dashCooldown:0,skillCooldown:0,throwCooldown:0,activeCooldowns:createActiveCooldowns(),shieldHp:0,shieldRemaining:0,dashTime:0,attackAnim:0,skillAnim:0,upgrades:{},upgradeStages:{},level:0,nextUpgrade:FIRST_UPGRADE_ENERGY,nextUpgradeTime:0,attackCount:0,pickups:0,lastHit:-100,lastDestroy:-100,rage:0,rageTime:0,hitFlash:0,invulnerableUntil:0}; }
export function beginDeath(game){
  const s=game.state,p=s.player;if(s.status!=='playing')return;
  Object.assign(p,{hp:0,vx:0,vz:0,dashTime:0,attackAnim:0,skillAnim:0,rage:0,rageTime:0,shieldHp:0,shieldRemaining:0});
  s.stats.deaths++;s.status='dying';s.deathRemaining=game.config.deathDuration;s.choices=[];s.evolutionRemaining=0;
  // Stop the siege and all pending damage before the death animation starts.
  s.finalRetry=s.finalAlert||s.finalRetry;s.finalAlert=false;s.finalRemaining=game.config.finalDuration;
  game.projectiles.clear();game.flyingVehicles.clear();game.damageQueue=[];s.destructionChain=createDestructionChain();
  game.emit('death',{x:p.x,z:p.z,stage:p.stage});
}
export function respawnPlayer(game){
  const s=game.state,p=s.player,previousStage=p.stage,stage=Math.max(0,previousStage-1),energy=STAGES[stage].energy;
  let removedUpgrades=0;
  for(const [id,rank] of Object.entries(p.upgrades)){
    // Older saves have no acquisition history; preserve those ranks rather than guess.
    const stages=p.upgradeStages[id]??Array(rank).fill(-1),kept=stages.filter(value=>value!==previousStage);
    removedUpgrades+=rank-kept.length;
    if(kept.length){p.upgrades[id]=kept.length;p.upgradeStages[id]=kept;}
    else {delete p.upgrades[id];delete p.upgradeStages[id];}
  }
  const nextUpgrade=Number.isFinite(p.nextUpgrade)?energy+Math.max(1,p.nextUpgrade-p.energy):removedUpgrades?energy+upgradeInterval(p.level):Infinity;
  Object.assign(p,{x:MAP.spawn.x,z:MAP.spawn.z,y:heightAt(MAP.spawn.x,MAP.spawn.z),yaw:MAP.spawnYaw??Math.PI,vx:0,vz:0,stage,visualStage:stage,energy,nextUpgrade,hp:STAGES[stage].hp,maxHp:STAGES[stage].hp,attackCooldown:0,dashCooldown:0,skillCooldown:0,throwCooldown:0,dashTime:0,attackAnim:0,skillAnim:0,rage:0,rageTime:0,hitFlash:0,lastHit:s.time,lastDestroy:-100,invulnerableUntil:s.time+5});
  Object.assign(p,{activeCooldowns:createActiveCooldowns(),shieldHp:0,shieldRemaining:0});
  s.status='playing';s.deathRemaining=0;delete s.resumeStatus;
  s.enemies=[];s.reinforcementReadyAt={};s.wanted=createWanted();s.threat=0;s.region='forest';s.forestProtection=stage<2;
  game.projectiles.clear();game.flyingVehicles.clear();game.damageQueue=[];s.destructionChain=createDestructionChain();game.spawnClock=3;
  const supplies=replenishRespawnResources(game);
  game.emit('respawn',{x:p.x,z:p.z,stage,previousStage,protection:5,finalRetry:s.finalRetry,removedUpgrades,suppliesRestored:supplies.count,supplyEnergy:supplies.energy});
}
export function playerHeight(p) { const a=STAGES[p.stage],b=STAGES[Math.min(3,p.stage+1)]; const fraction=p.stage===3?0:clamp((p.energy-a.energy)/(b.energy-a.energy),0,1); return a.height*(1+fraction*.18); }
export function movePlayer(game,dt,input) {
  const p=game.state.player,d=STAGES[p.stage],rage=p.rageTime>0;
  for(const k of ['attackCooldown','dashCooldown','skillCooldown','throwCooldown','attackAnim','skillAnim','hitFlash','rageTime']) p[k]=Math.max(0,(p[k]||0)-dt);
  let mx=input.moveX||0,mz=input.moveZ||0; const l=Math.hypot(mx,mz); if(l>1) {mx/=l;mz/=l;}
  if(l>.08) p.yaw+=clamp(angleDelta(p.yaw,Math.atan2(mx,mz)),-d.turn*dt,d.turn*dt);
  if(input.dashPressed && p.dashCooldown<=0) {
    if(l>.08) p.yaw=Math.atan2(mx,mz);
    p.dashTime=dashDurationSeconds(p.upgrades.charge||0);
    p.dashCooldown=DASH_COOLDOWN;game.emit('dash',{x:p.x,z:p.z,stage:p.stage});
  }
  const dash=p.dashTime>0; if(dash) {p.dashTime=Math.max(0,p.dashTime-dt);mx=Math.sin(p.yaw);mz=Math.cos(p.yaw);}
  const speed=d.speed*(rage?1.3:1)*(dash?DASH_SPEED_MULTIPLIER:1),smooth=1-Math.exp(-dt*(dash?30:12));
  p.vx+=(mx*speed-p.vx)*smooth;p.vz+=(mz*speed-p.vz)*smooth;
  const oldX=p.x,oldZ=p.z;
  Object.assign(p,clampPosition(p.x+p.vx*dt,p.z+p.vz*dt,d.radius+1));
  game.resolveMovement(oldX,oldZ,dash);if(game.state.status!=='playing')return;Object.assign(p,clampPosition(p.x,p.z,d.radius+1));p.y=heightAt(p.x,p.z,{ignoreRivers:p.stage>=2});
  if(p.hp<p.maxHp && game.state.time-p.lastHit>6) {p.hp=Math.min(p.maxHp,p.hp+p.maxHp*.009*(1+(p.upgrades.regen||0))*dt);if(game.state.time-(p.lastRegenEffect??-10)>1.5){p.lastRegenEffect=game.state.time;game.emit('regen',{x:p.x,z:p.z,r:d.radius*1.4});}}
}
