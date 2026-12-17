/** Regeneration uses simulation time, so every pause freezes recovery as well. */
export function recoverShield(player,dt,now) {
  if(player.hp<=0||!Number.isFinite(dt)||dt<=0)return;
  const eligible=Math.max(0,Math.min(dt,now-player.lastDamage-player.shieldDelay));
  if(eligible>0)player.shield=Math.min(player.maxShield,player.shield+player.shieldRecovery*eligible);
}

export function absorbDamage(player,damage,now) {
  const amount=Math.max(0,Number.isFinite(damage)?damage:0);
  const absorbed=Math.min(player.shield,amount);
  player.shield-=absorbed;player.hp=Math.max(0,player.hp-(amount-absorbed));
  if(amount>0)player.lastDamage=now;
  return {absorbed,hullDamage:amount-absorbed};
}
