import {OBJECTS,STAGES} from './config.js';
import {MAP,regionAt,walkableAt} from './world.js';

const renewableKinds=new Set(['bush','crate','tree','fence']);

/** Refill the forest refuge only when its supplies cannot support another evolution. */
export function replenishRespawnResources(game){
  const {world,player:p}=game.state,next=STAGES[p.stage+1];
  if(!next)return {count:0,energy:0};
  const reserve=Math.ceil((next.energy-STAGES[p.stage].energy)*1.5),radius=p.stage===0?70:110;
  const candidates=world.objects.filter(e=>renewableKinds.has(e.kind)&&OBJECTS[e.kind].minStage<=p.stage
    &&['forest','rural'].includes(regionAt(e.x,e.z))&&walkableAt(e.x,e.z,STAGES[p.stage].radius,{ignoreRivers:p.stage>=2}))
    .map(e=>({e,distance:Math.hypot(e.x-MAP.spawn.x,e.z-MAP.spawn.z)}))
    .sort((a,b)=>a.distance-b.distance||a.e.id-b.e.id);
  const refuge=[];let capacity=0;
  // Keep the birth clearing and nearby camps supplied; extend only if that area is too small.
  for(const entry of candidates){
    if(entry.distance>radius&&capacity>=reserve)break;
    refuge.push(entry.e);capacity+=OBJECTS[entry.e.kind].energy;
  }
  const target=Math.min(reserve,capacity);let available=refuge.reduce((n,e)=>n+(e.destroyed?0:OBJECTS[e.kind].energy),0);
  let count=0,energy=0;
  for(const e of refuge){
    if(available>=target)break;
    if(!e.destroyed)continue;
    Object.assign(e,{hp:e.maxHp,state:0,destroyed:false,version:e.version+1});
    game.vegetation.cancel(e);
    delete e.blockedAt;delete e.dashHitAt;
    const value=OBJECTS[e.kind].energy;available+=value;energy+=value;count++;
    game.emit('damageState',{id:e.id,state:0,restored:true});
  }
  if(count){game.grid.rebuild(world.objects);game.gridClock=.2;game.navigation.invalidate();}
  return {count,energy};
}
