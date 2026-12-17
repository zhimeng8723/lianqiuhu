import {ACTIVE_SKILLS} from './config.js';

export function createActiveCooldowns(){return {heal:0,shield:0};}

export function activateSkill(game,id){
  const s=game.state,p=s.player;
  if(s.status!=='playing'||p.hp<=0||!Object.hasOwn(ACTIVE_SKILLS,id))return false;
  const def=ACTIVE_SKILLS[id],rank=p.upgrades[id]||0;
  if(!rank||p.activeCooldowns[id]>0)return false;
  if(id==='heal'&&p.hp>=p.maxHp)return false;
  if(id==='shield'&&p.shieldRemaining>0)return false;
  let amount,duration;
  if(id==='heal'){
    amount=Math.min(p.maxHp-p.hp,p.maxHp*def.heal[rank-1]);p.hp+=amount;
  }else{
    amount=p.maxHp*def.capacity[rank-1];duration=def.duration[rank-1];
    p.shieldHp=amount;p.shieldRemaining=duration;
  }
  p.activeCooldowns[id]=def.cooldown;
  game.emit('activeSkill',{id,rank,x:p.x,z:p.z,amount,...(duration?{duration}:{})});
  return true;
}

// Called only by the playing simulation: menus and evolution freeze both clocks.
export function updateActiveSkills(game,dt){
  const p=game.state.player;
  for(const id of Object.keys(ACTIVE_SKILLS))p.activeCooldowns[id]=Math.max(0,p.activeCooldowns[id]-dt);
  if(p.shieldRemaining>0){
    p.shieldRemaining=Math.max(0,p.shieldRemaining-dt);
    if(p.shieldRemaining===0){p.shieldHp=0;game.emit('shieldEnd',{x:p.x,z:p.z});}
  }
}
