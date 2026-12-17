import {solidObject} from './config.js';

export const VEGETATION_RANGE=60;
export const VEGETATION_TIMING={bush:{delay:8,duration:8},tree:{delay:18,duration:16}};

/** Growth uses time spent in view, rather than elapsed world or offline time. */
export function vegetationScale(e){
  if(!e.destroyed)return 1;
  // A visible crown always means a live attack target. Keep the stump until
  // the simulation restores both the tree's health and its spatial entry.
  if(e.kind==='tree')return 0;
  const timing=VEGETATION_TIMING[e.kind];
  if(!timing||!(e.regrowthElapsed>timing.delay))return 0;
  const progress=Math.min(1,(e.regrowthElapsed-timing.delay)/timing.duration);
  return progress*progress*(3-2*progress);
}

/** Only destroyed vegetation is indexed; simulation visits the visible local subset. */
export class VegetationRegrowth {
  constructor(game){this.game=game;this.size=16;this.cells=new Map();this.pending=new Set();this.visible=new Set();}
  key(e){return Math.floor(e.x/this.size)+','+Math.floor(e.z/this.size);}
  schedule(e){
    if(!e.destroyed||!VEGETATION_TIMING[e.kind])return;
    e.regrowthElapsed??=0;
    const key=this.key(e);let cell=this.cells.get(key);
    if(!cell){cell=new Set();this.cells.set(key,cell);}cell.add(e);this.pending.add(e);
  }
  cancel(e){
    const key=this.key(e),cell=this.cells.get(key);cell?.delete(e);if(cell?.size===0)this.cells.delete(key);
    this.pending.delete(e);this.visible.delete(e);delete e.regrowthElapsed;
  }
  rebuild(objects){
    this.cells.clear();this.pending.clear();this.visible.clear();
    for(const e of objects)this.schedule(e);
  }
  query(x,z,range=VEGETATION_RANGE){
    const r=Math.min(VEGETATION_RANGE,Math.max(0,range)),out=[];
    for(let a=Math.floor((x-r)/this.size);a<=Math.floor((x+r)/this.size);a++)for(let b=Math.floor((z-r)/this.size);b<=Math.floor((z+r)/this.size);b++){
      for(const e of this.cells.get(a+','+b)||[])if(e.destroyed&&Math.hypot(e.x-x,e.z-z)<=r)out.push(e);
    }
    return out;
  }
  setVisible(entities){this.visible.clear();for(const e of entities)if(this.pending.has(e))this.visible.add(e);}
  step(dt){
    if(!(dt>0))return;
    const {player:p,world}=this.game.state;let restored=false,navigationChanged=false;
    for(const e of this.visible){
      if(!e.destroyed){this.cancel(e);continue;}
      if(Math.hypot(e.x-p.x,e.z-p.z)>VEGETATION_RANGE)continue;
      const timing=VEGETATION_TIMING[e.kind],before=vegetationScale(e);
      e.regrowthElapsed=Math.min(timing.delay+timing.duration,e.regrowthElapsed+dt);
      if(e.regrowthElapsed>=timing.delay+timing.duration){
        Object.assign(e,{hp:e.maxHp,state:0,destroyed:false});delete e.blockedAt;delete e.dashHitAt;
        this.cancel(e);restored=true;navigationChanged||=solidObject(e);
      }
      if(!e.destroyed||vegetationScale(e)!==before){e.version++;this.game.emit('regrowth',{id:e.id});}
    }
    if(restored){this.game.grid.rebuild(world.objects);this.game.gridClock=.2;if(navigationChanged)this.game.navigation.invalidate();}
  }
}
