import {OBJECTS,ENEMIES,clamp} from './config.js';

/** One impact profile for actual contacts; empty swings and soft plants never stop time. */
export function impactFeedback(event){
  const enemy=event.type==='enemyHit'||event.type==='enemyDestroy',destroyed=event.type==='destroy'||event.type==='enemyDestroy';
  if(!enemy&&!['hit','destroy'].includes(event.type))return null;
  if(!enemy&&['bush','crate','fence','lamp'].includes(event.kind))return null;
  if(['walk','devour','reflect','spikes','treeFall','fuel','explosion','overload'].includes(event.source))return null;
  const def=enemy?ENEMIES[event.kind]:OBJECTS[event.kind];if(!def)return null;
  const heavy=['skill','dash','combo','rock'].includes(event.source),stage=event.stage||0;
  if(!heavy&&!destroyed&&stage<2)return null;
  const mass=event.kind==='tank'||def.building?1:def.vehicle||event.kind==='helicopter'?.8:enemy?.45:.55;
  const strength=clamp(.22+mass*.4+stage*.06+(heavy?.14:0)+(destroyed?.1:0),.25,1);
  return {duration:clamp(.026+mass*.026+(heavy?.012:0)+(destroyed?.006:0),.035,.07),strength,
    dx:event.dx??Math.sin(event.yaw??0),dz:event.dz??Math.cos(event.yaw??0)};
}

/** Wall-clock pause with no simulation backlog. A burst of contacts shares one pause. */
export class ImpactStop {
  constructor(){this.reset();}
  reset(){this.remaining=0;this.cooldown=0;}
  advance(dt,playing=true){
    if(!playing)return dt;
    this.cooldown=Math.max(0,this.cooldown-dt);
    const held=Math.min(dt,this.remaining);this.remaining=Math.max(0,this.remaining-dt);
    return dt-held;
  }
  observe(events,playing=true){
    if(!playing||this.cooldown>0)return null;
    let strongest=null;
    for(const event of events){const impact=impactFeedback(event);if(impact&&(!strongest||impact.strength>strongest.strength))strongest=impact;}
    if(strongest){this.remaining=strongest.duration;this.cooldown=.18;}
    return strongest;
  }
}
