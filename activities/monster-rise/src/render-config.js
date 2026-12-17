const names={low:'流畅',balanced:'均衡',high:'高画质',ray:'极高画质'};
// Small props, fine scenery and simulation-only effects have independent budgets.
const desktop={
  low:     {props:95, detail:38, scenery:90, shadow:0,    debris:32, particles:64, clouds:12, shards:0},
  balanced:{props:150,detail:60, scenery:150,shadow:512,  debris:80, particles:160,clouds:28, shards:0},
  high:    {props:220,detail:95, scenery:215,shadow:1024, debris:100,particles:200,clouds:48, shards:0},
  ray:     {props:280,detail:135,scenery:290,shadow:2048, debris:120,particles:240,clouds:72, shards:640}
};
const touch={
  low:     {props:80, detail:30,scenery:70, shadow:0,   debris:0, particles:48, clouds:8, shards:0},
  balanced:{props:100,detail:45,scenery:110,shadow:256, debris:0, particles:80, clouds:16,shards:0},
  high:    {props:145,detail:65,scenery:155,shadow:512, debris:32,particles:128,clouds:28,shards:0},
  ray:     {props:180,detail:85,scenery:190,shadow:1024,debris:0, particles:160,clouds:40,shards:0}
};
export const BALANCED_PROFILES=Object.freeze({desktop:desktop.balanced,touch:touch.balanced});
export function renderProfile(quality,viewDistance,mobile=false) {
  const level=Object.hasOwn(names,quality?.level)?quality.level:'balanced';
  const tier=(mobile?touch:desktop)[level];
  const view=Number.isFinite(viewDistance)&&viewDistance>0?viewDistance:200;
  const label=(quality?.mode==='auto'?'自动 · ':'')+names[level]+' · '+(view>500?'全景':view+' 米');
  const debrisDensity=mobile ? (tier.debris ? .5 : 0) : 1;
  return {...tier,level,label,view,debrisDensity,shardDensity:tier.shards/desktop.ray.shards,
    props:Math.min(view,tier.props),detail:Math.min(view,tier.detail),
    scenery:Math.min(view,tier.scenery),grass:Math.min(view,tier.detail*.75),antialias:level!=='low',
    triangleBudget:mobile?12000:24000};
}
export const HYSTERESIS=8;
/** Keep high-refresh phones at 60 draws/sec, including a 2/1 cadence at 90Hz. */
export class RenderCadence {
  constructor(){this.reset();}
  reset(){this.next=0;this.last=null;this.interval=1/60;}
  due(now,force=false){if(!force&&now+.001<this.next)return false;this.interval=this.last===null?1/60:Math.max(0,now-this.last);this.last=now;if(force||now-this.next>.25)this.next=now+1/60;else do{this.next+=1/60;}while(this.next<=now+.001);return true;}
}
