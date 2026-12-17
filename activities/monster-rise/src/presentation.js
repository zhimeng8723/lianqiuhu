import {angleDelta,clamp} from './config.js';
const pose=p=>({x:p.x,y:p.y,z:p.z,yaw:p.yaw});
export function deathProgress(state,duration){
  return state.status==='dying'||state.status==='paused'&&state.resumeStatus==='dying'?clamp(1-state.deathRemaining/duration,0,1):0;
}
/** Interpolates only presentation; gameplay always uses the current fixed-step state. */
export class PlayerPresentation {
  constructor(){this.previous=null;}
  reset(player){this.previous=pose(player);}
  capture(player){this.previous=pose(player);}
  sample(player,alpha){
    if(!this.previous||Math.hypot(player.x-this.previous.x,player.z-this.previous.z)>10)this.reset(player);
    const a=this.previous,t=clamp(alpha,0,1);
    return {...player,x:a.x+(player.x-a.x)*t,y:a.y+(player.y-a.y)*t,z:a.z+(player.z-a.z)*t,yaw:a.yaw+angleDelta(a.yaw,player.yaw)*t};
  }
}
