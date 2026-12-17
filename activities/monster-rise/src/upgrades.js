import {UPGRADES,STAGES,UPGRADE_SPACING_SECONDS,upgradeInterval} from './config.js';
import {damageArea} from './destruction.js';
export function offerUpgrades(game) {
  const eligible=UPGRADES.filter(d=>(game.state.player.upgrades[d.id]||0)<2);
  game.state.choices=[];
  while(eligible.length&&game.state.choices.length<3){
    let roll=game.rng()*eligible.reduce((sum,d)=>sum+(d.weight||1),0),index=0;
    for(;index<eligible.length-1;index++){roll-=eligible[index].weight||1;if(roll<0)break;}
    game.state.choices.push(eligible.splice(index,1)[0].id);
  }
  if(game.state.choices.length) game.state.status='upgrade';
}
export function applyUpgrade(game,id) {
  const s=game.state,p=s.player;
  if(s.status!=='upgrade'||!s.choices.includes(id)||(p.upgrades[id]||0)>=2) return false;
  const stages=p.upgradeStages[id]??Array(p.upgrades[id]||0).fill(-1);
  p.upgradeStages[id]=[...stages,p.stage];
  p.upgrades[id]=(p.upgrades[id]||0)+1;p.level++;p.nextUpgrade+=upgradeInterval(p.level);s.choices=[];s.status='playing';
  p.nextUpgradeTime=s.time+UPGRADE_SPACING_SECONDS;
  game.emit('upgrade',{id,rank:p.upgrades[id]}); game.checkProgress();return true;
}
export function checkProgress(game) {
  const s=game.state,p=s.player;
  if(s.status!=='playing') return;
  if(p.stage<3 && p.energy>=STAGES[p.stage+1].energy) {
    const ratio=p.hp/p.maxHp;p.stage++;p.maxHp=STAGES[p.stage].hp;p.hp=Math.min(p.maxHp,Math.max(.75,ratio+.4)*p.maxHp);
    // Enter a new body ready to use its full moveset immediately.
    for(const key of ['attackCooldown','dashCooldown','skillCooldown','throwCooldown','dashTime','attackAnim','skillAnim'])p[key]=0;
    game.damageQueue=game.damageQueue.filter(q=>!q.followPlayer);
    s.stats.maxStage=Math.max(s.stats.maxStage,p.stage);s.status='evolving';s.evolutionRemaining=game.config.evolutionDuration;
    game.emit('evolve',{x:p.x,z:p.z,stage:p.stage});return;
  }
  // Let the new body and its shockwave play before the next choice freezes time.
  if(p.energy>=p.nextUpgrade&&s.time>=Math.max(p.invulnerableUntil,p.nextUpgradeTime??0)) { offerUpgrades(game); if(!s.choices.length) p.nextUpgrade=Infinity; }
}
export function finishEvolution(game) {
  const s=game.state,p=s.player;if(s.status!=='evolving')return false;
  s.status='playing';s.evolutionRemaining=0;p.invulnerableUntil=Math.max(p.invulnerableUntil,s.time+1.5);
  const d=STAGES[p.stage],r=d.reach*1.45;
  // Apply once when the frozen transformation ends, so the new power is visible.
  damageArea(game,p.x,p.z,r,d.damage*2.1,'evolution');
  game.emit('evolutionBurst',{x:p.x,z:p.z,r,stage:p.stage});
  game.checkProgress();return true;
}
