import {OBJECTS,ENEMIES,clamp} from './config.js';

export const DESTRUCTION_CHAIN_WINDOW=4;
export const DESTRUCTION_CHAIN_DISPLAY=1.8;
export const DESTRUCTION_CHAIN_LIMIT=999;
export const DESTRUCTION_CHAIN_TIERS=[
  {count:3,bonus:2,name:'连锁破坏'},
  {count:6,bonus:4,name:'连锁爆发'},
  {count:10,bonus:8,name:'势不可挡'},
  {count:15,bonus:16,name:'横扫街区'}
];

// Destruction feeds the next attack. Old scenery still counts toward a chain,
// but only targets from the current or previous stage replenish the monster.
function sustainDestruction(game,kind,enemy){
  const p=game.state.player,def=enemy?ENEMIES[kind]:OBJECTS[kind];
  if(!enemy&&def.minStage<Math.max(0,p.stage-1))return;
  const heavy=enemy||def.building||def.vehicle||def.explosive;
  const restored=Math.min(p.maxHp-p.hp,p.maxHp*(heavy?.018:.004));
  p.hp+=restored;
  p.dashCooldown=Math.max(0,p.dashCooldown-(heavy?.4:.16));
  p.skillCooldown=Math.max(0,p.skillCooldown-(heavy?.6:.25));
}

// Only simulation time is stored, so pausing, choosing an upgrade and evolving
// freeze both the chain window and its final score display.
export function createDestructionChain(){return {active:false,count:0,tier:0,totalBonus:0,startedAt:0,lastAt:0,expiresAt:0,endedAt:0,displayUntil:0,x:0,z:0};}

function finishChain(game){
  const chain=game.state.destructionChain;
  if(!chain?.active)return;
  chain.active=false;chain.endedAt=chain.expiresAt;chain.displayUntil=chain.endedAt+DESTRUCTION_CHAIN_DISPLAY;
  game.emit('destructionChainEnd',{count:chain.count,tier:chain.tier,totalBonus:chain.totalBonus,x:chain.x,z:chain.z});
}

export function recordDestruction(game,{x,z,energy,kind,enemy=false}){
  const s=game.state;
  if(s.status!=='playing'||!Number.isFinite(x)||!Number.isFinite(z)||!Number.isFinite(energy)||energy<=0||
    (enemy?!Object.hasOwn(ENEMIES,kind):!Object.hasOwn(OBJECTS,kind)))return false;
  sustainDestruction(game,kind,enemy);
  let chain=s.destructionChain??(s.destructionChain=createDestructionChain());
  if(chain.active&&s.time>=chain.expiresAt)finishChain(game);
  if(!chain.active){chain=createDestructionChain();s.destructionChain=chain;chain.active=true;chain.startedAt=s.time;}
  chain.count=Math.min(DESTRUCTION_CHAIN_LIMIT,chain.count+1);
  chain.lastAt=s.time;chain.expiresAt=s.time+DESTRUCTION_CHAIN_WINDOW;chain.x=x;chain.z=z;
  let bonus=0;
  const threshold=DESTRUCTION_CHAIN_TIERS[chain.tier];
  if(threshold&&chain.count>=threshold.count){
    chain.tier++;bonus=threshold.bonus;chain.totalBonus+=bonus;
    game.dropEnergy(x,z,bonus);
  }
  const p=s.player,dashReady=bonus>0,skillReady=bonus>0&&chain.tier>=2||chain.count>15&&chain.count%10===0;
  if(dashReady||skillReady)p.dashCooldown=0;
  if(skillReady)p.skillCooldown=0;
  game.emit('destructionChain',{count:chain.count,tier:chain.tier,bonus,totalBonus:chain.totalBonus,dashReady:dashReady||skillReady,skillReady,x,z,expiresAt:chain.expiresAt});
  return true;
}

export function updateDestructionChain(game){
  const s=game.state,chain=s.destructionChain;
  if(s.status==='playing'&&chain?.active&&s.time>=chain.expiresAt)finishChain(game);
}

// Shared with the DOM HUD so timing, pause behavior and summary fading can be
// verified without constructing a browser or a Three.js renderer.
export function destructionChainHud(chain,time){
  if(!chain||chain.count<2||!chain.active&&time>=chain.displayUntil)return {visible:false};
  const remaining=chain.active?Math.max(0,chain.expiresAt-time):0;
  const tier=clamp(chain.tier,0,DESTRUCTION_CHAIN_TIERS.length),name=DESTRUCTION_CHAIN_TIERS[tier-1]?.name||'连续破坏';
  return {visible:true,count:chain.count,tier,name,ended:!chain.active,remaining,
    progress:chain.active?clamp(remaining/DESTRUCTION_CHAIN_WINDOW,0,1):0,
    opacity:chain.active?1:clamp((chain.displayUntil-time)/.6,0,1),
    detail:chain.active?(chain.count<3?'3 连锁刷新冲刺 · 破坏回血':chain.count<6?'6 连锁刷新双技能 · 破坏回血':`破坏回血 · 技能加速 · 能量 +${chain.totalBonus}`):(chain.totalBonus?`本次额外能量 +${chain.totalBonus}`:'继续破坏，冲击 3 连锁'),
    ariaLabel:chain.active?`破坏连锁 ${chain.count}，${name}，剩余 ${remaining.toFixed(1)} 秒，破坏恢复生命并加快技能恢复，已掉落额外能量 ${chain.totalBonus}`:`连锁结束，连续摧毁 ${chain.count} 个目标，额外能量 ${chain.totalBonus}`};
}
