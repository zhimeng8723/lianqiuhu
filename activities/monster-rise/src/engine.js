import {DEFAULT_CONFIG,STAGES,random} from './config.js';
import {createWorld,heightAt,Navigation} from './world.js';
import {createPlayer,movePlayer,respawnPlayer} from './player.js';
import {SpatialGrid} from './spatial.js';
import {Pool} from './pool.js';
import {resolveMovement,attackPlayer,damagePlayer} from './combat.js';
import {damageArea,processDamageQueue} from './destruction.js';
import {checkProgress,applyUpgrade,finishEvolution} from './upgrades.js';
import {updateThreat,updateEnemies} from './enemies.js';
import {updateTraffic} from './traffic.js';
import {createWanted} from './wanted.js';
import {VegetationRegrowth} from './vegetation.js';
import {VEHICLE_FLIGHT_CAP,updateFlyingVehicles} from './vehicle-flight.js';
import {createDestructionChain,updateDestructionChain} from './destruction-chain.js';
import {activateSkill,updateActiveSkills} from './active-skills.js';
import {stepVictory} from './victory.js';
/** @typedef {{seed:number,status:string,time:number,player:object,world:object,enemies:object[],threat:number,finalAlert:boolean,finalRemaining:number,stats:object}} RunState */
export function createGame(options={}) {return new Game(options);}
export class Game {
  constructor({seed=2026,config={}}={}) {this.config={...DEFAULT_CONFIG,...config};this.restart(seed);}
  restart(seed) {
    this.rng=random(seed);this.events=[];this.damageQueue=[];this.nextEnemyId=1;this.spawnClock=3;this.gridClock=0;
    this.energy=new Pool(this.config.energyCap);this.projectiles=new Pool(this.config.projectileCap);this.flyingVehicles=new Pool(VEHICLE_FLIGHT_CAP);
    this.grid=new SpatialGrid();
    const world=createWorld(seed,this.grid);
    world.collisionRadius=Math.max(8,...world.objects.map(e=>e.radius));
    this.navigation=new Navigation(world);
    this.state={seed,status:'menu',time:0,player:createPlayer(),world,enemies:[],reinforcementReadyAt:{},wanted:createWanted(),threat:0,region:'forest',choices:[],finalAlert:false,finalRetry:false,finalRemaining:this.config.finalDuration,evolutionRemaining:0,deathRemaining:0,stats:{maxStage:0,buildings:0,vehicles:0,units:0,destroyed:0,value:0,maxThreat:0,deaths:0}};
    this.state.destructionChain=createDestructionChain();this.vegetation=new VegetationRegrowth(this);
  }
  getState() {return this.state;}
  consumeEvents() {const events=this.events;this.events=[];return events;}
  emit(type,data) {this.events.push({type,...data});}
  dispatch(command) {
    const s=this.state;const type=typeof command==='string'?command:command.type;
    if(type==='start'&&s.status==='menu') s.status='playing';
    else if(type==='pause'&&['playing','evolving','upgrade','dying','celebrating'].includes(s.status)) {s.resumeStatus=s.status;s.status='paused';}
    else if(type==='resume'&&s.status==='paused') {s.status=s.resumeStatus||'playing';delete s.resumeStatus;}
    else if(type==='chooseUpgrade') return applyUpgrade(this,command.id);
    else if(type==='activateSkill') return activateSkill(this,command.id);
    else if(type==='restart') {this.restart(command.seed??s.seed);this.state.status='playing';}
    return true;
  }
  resolveMovement(x,z,dash) {resolveMovement(this,x,z,dash);}
  damagePlayer(amount,source) {damagePlayer(this,amount,source);}
  checkProgress() {checkProgress(this);}
  dropEnergy(x,z,value) {
    const item=this.energy.acquire({x,z,y:heightAt(x,z),value});
    if(!item) {let nearest=null,distance=Infinity;for(const e of this.energy.active) {const d=Math.hypot(e.x-x,e.z-z);if(d<distance) {distance=d;nearest=e;}}if(nearest) nearest.value+=value;else this.state.player.energy+=value;}
  }
  step(dt,input={}) {
    dt=Math.max(0,Math.min(.1,dt));const s=this.state,p=s.player;
    if(s.status==='celebrating'){stepVictory(this,dt);return;}
    if(s.status==='dying') {s.deathRemaining=Math.max(0,s.deathRemaining-dt);if(s.deathRemaining<=1e-9)respawnPlayer(this);return;}
    if(s.status==='evolving') {s.evolutionRemaining-=dt;if(s.evolutionRemaining<=0) finishEvolution(this);return;}
    if(s.status!=='playing') return;
    const deaths=s.stats.deaths;
    s.time+=dt;updateActiveSkills(this,dt);movePlayer(this,dt,input);
    if(s.status!=='playing'||s.stats.deaths!==deaths)return;
    attackPlayer(this,input);processDamageQueue(this,dt);if(s.status!=='playing')return;
    updateFlyingVehicles(this,dt);if(s.status!=='playing')return;
    updateDestructionChain(this);
    this.vegetation.step(dt);
    if(this.config.traffic)updateTraffic(this,dt);
    this.gridClock-=dt;if(this.gridClock<=0) {this.grid.rebuild(s.world.objects);this.gridClock=.2;}
    // Pull drops from the whole area the monster can destroy, including a flying
    // car's impact. Collection remains visible as energy streams into the body.
    const radius=(STAGES[p.stage].radius+2.5)*(p.upgrades.devour?2.2:1);
    const attraction=Math.max(radius*3,STAGES[p.stage].reach*2.5+4);
    for(const e of this.energy.active) {
      const distance=Math.hypot(e.x-p.x,e.z-p.z);
      if(distance<radius) {const value=e.value;p.energy+=value;p.pickups++;this.energy.release(e);this.emit('pickup',{x:e.x,z:e.z,value});
        const rank=p.upgrades.overload||0;if(rank&&p.pickups%(rank===2?5:8)===0) {damageArea(this,p.x,p.z,STAGES[p.stage].reach*1.3,STAGES[p.stage].damage*(.8+.3*rank),'overload');this.emit('overload',{x:p.x,z:p.z,r:STAGES[p.stage].reach*1.3});if(s.status!=='playing')return;}
      } else if(distance<attraction) {const speed=Math.min(1,dt*10);e.x+=(p.x-e.x)*speed;e.z+=(p.z-e.z)*speed;}
    }
    if(s.finalRetry&&p.stage===3&&Math.hypot(p.x-s.world.landmark.x,p.z-s.world.landmark.z)<=40){
      s.finalRetry=false;s.finalAlert=true;s.finalRemaining=this.config.finalDuration;s.stats.maxThreat=6;this.spawnClock=0;this.emit('finalAlert',{});
    }
    updateThreat(this);updateEnemies(this,dt);
    if(s.stats.deaths!==deaths)return;
    updateThreat(this);
    if(s.status!=='playing') return;
    // finalRemaining is retained for old saves; only defeating the guardian wins.
    checkProgress(this);
  }
}
