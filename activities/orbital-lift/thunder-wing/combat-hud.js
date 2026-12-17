/** Lightweight DOM tactical overlay. All contacts use simulation world positions. */
export function createCombatHUD({THREE,document}) {
  const get=id=>document.getElementById(id);
  const nodes={title:get('missionTitle'),kicker:get('missionKicker'),objectives:get('missionObjectives'),route:document.querySelectorAll('.mission-route i'),shield:get('shieldFill'),shieldNumber:get('shieldNumber'),mainWeapon:get('mainWeaponName'),missile:get('missileReadout'),missileFill:get('missileReloadFill'),lock:get('missileLockIndicator'),targets:get('cinematicTargets'),radar:get('combatRadar'),hud:get('hud'),hazard:get('hazardPanel'),hazardWave:get('hazardWave'),hazardCleared:get('hazardCleared'),hazardIntegrity:get('hazardIntegrity'),hazardProgress:get('hazardProgress'),hazardHint:get('hazardRouteHint')};
  const ctx=nodes.radar?.getContext?.('2d');
  const missileName=get('missileName'),roll=get('rollButton'),rollLabel=roll?.querySelector?.('span:not(.action-symbol)');
  const projection=new THREE.Vector3(),relative=new THREE.Vector3();
  const markers=[],contacts=[],weakpoints=[];
  const byDistance=(a,b)=>a.position.distanceToSquared(relative)-b.position.distanceToSquared(relative);
  let objectiveKey='',lastRadar=-Infinity,lastStage=0,renderedPositions=false;
  const positionOf=entity=>renderedPositions&&!entity.isBossPart&&entity.mesh?.position?entity.mesh.position:entity.position;
  function marker(index) {
    if(!markers[index]&&nodes.targets) {
      const element=document.createElement('div'),health=document.createElement('div'),fill=document.createElement('i');
      element.className='cinematic-target';health.className='target-health';
      health.append(fill);element.append(health);nodes.targets.append(element);markers[index]={element,health,fill};
    }
    return markers[index];
  }
  const living=entity=>entity?.position&&(entity.hp===undefined||entity.hp>0)&&entity.active!==false&&entity.mesh?.visible!==false&&!(entity.entry?.delay>0);
  const fraction=(value,max)=>Math.max(0,Math.min(1,Number(value||0)/Math.max(1,Number(max||1))));
  const write=(node,value)=>{if(node&&node.textContent!==String(value))node.textContent=String(value)};
  function updateRoll(player,maneuver) {
    if(!roll||!maneuver)return;
    const cost=maneuver.rollCost,remaining=Math.max(player.roll||0,player.rollCooldown||0);
    const state=player.hp<=0?'down':player.roll>0?'rolling':remaining>0?'cooldown':player.energy<cost?'energy':'ready';
    const seconds=remaining>0?Math.max(.1,remaining).toFixed(1):'';
    const label=state==='down'?'观战中':state==='rolling'?`翻滚中 ${seconds}s`:state==='cooldown'?`冷却 ${seconds}s`:
      state==='energy'?`还差 ${Math.ceil(cost-player.energy)} 能量`:`翻滚 · ${cost}能量`;
    const charge=state==='down'?0:state==='energy'?fraction(player.energy,cost):1-fraction(remaining,Math.max(maneuver.rollCooldown,maneuver.rollDuration));
    if(roll.dataset.state!==state){
      roll.dataset.state=state;
      roll.disabled=state!=='ready';
      roll.setAttribute('aria-label',state==='down'?'观战中':state==='energy'?`翻滚闪避，能量不足，需要 ${cost} 能量`:
        state==='ready'?`翻滚闪避，消耗 ${cost} 能量`:'翻滚闪避冷却中');
    }
    write(rollLabel,label);
    const size=`${Math.round(charge*100)}% 2px, auto`;
    if(roll.style.backgroundSize!==size)roll.style.backgroundSize=size;
  }
  function updateHazard(hazard,player) {
    const active=Boolean(hazard?.active);
    if(nodes.hazard&&nodes.hazard.hidden===active)nodes.hazard.hidden=!active;
    nodes.hud?.classList.toggle('hazard-active',active);
    if(!active)return;
    const total=Math.max(1,Math.floor(hazard.totalWaves||1)),wave=Math.max(1,Math.min(total,Math.floor(hazard.wave||1)));
    const cleared=Math.max(0,Math.min(total,Math.floor(hazard.clearedWaves||0))),hits=Math.max(0,Math.floor(hazard.hitCount||0));
    write(nodes.hazardWave,`第 ${wave} / ${total} 波`);write(nodes.hazardCleared,`${cleared} / ${total}`);
    write(nodes.hazardIntegrity,hits?`碰撞 ${hits} 次`:'无伤');nodes.hazardIntegrity?.classList.toggle('damaged',hits>0);
    if(nodes.hazardProgress)nodes.hazardProgress.style.transform=`scaleX(${cleared/total})`;
    let route=hazard.safeLane?.label;
    if(!route&&hazard.safePoint&&player?.position) {
      const point=hazard.safePoint,dx=(point.x??point[0]??0)-player.position.x,dy=(point.y??point[1]??0)-player.position.y;
      route=`${Math.abs(dx)>3?(dx<0?'左':'右'):''}${Math.abs(dy)>3?(dy<0?'下':'上'):''}`;
      route=route?`${route}方通道`:'保持当前通道';
    }
    write(nodes.hazardHint,route?`移向青色通路 · ${route}`:'移向青色通路 · 避开残骸');
  }
  function drawRadar(player,contacts,boss) {
    if(!ctx||!player?.position)return;
    const size=nodes.radar.width,center=size/2,radius=size*.43;
    ctx.clearRect(0,0,size,size);ctx.lineWidth=1;ctx.strokeStyle='#7ec7e63d';
    for(const scale of [.34,.67,1]){ctx.beginPath();ctx.arc(center,center,radius*scale,0,Math.PI*2);ctx.stroke()}
    ctx.beginPath();ctx.moveTo(center-radius,center);ctx.lineTo(center+radius,center);ctx.moveTo(center,center-radius);ctx.lineTo(center,center+radius);ctx.stroke();
    // The flight volume uses -Z forward. Rear contacts sit below the player.
    for(const contact of contacts) {
      relative.copy(positionOf(contact)).sub(positionOf(player));
      const x=relative.x*.78,y=relative.z*.28;
      const length=Math.hypot(x,y),scale=Math.min(1,radius/Math.max(1,length));
      const px=center+x*scale,py=center+y*scale;
      ctx.fillStyle=contact===boss?'#ff7264':'#ff4038';ctx.strokeStyle='#ff4439';
      ctx.beginPath();
      if(contact===boss){ctx.moveTo(px,py-8);ctx.lineTo(px+8,py);ctx.lineTo(px,py+8);ctx.lineTo(px-8,py);ctx.closePath();ctx.lineWidth=2;ctx.stroke();ctx.lineWidth=1}
      else {ctx.moveTo(px,py-5);ctx.lineTo(px+4,py+4);ctx.lineTo(px-4,py+4);ctx.closePath();ctx.fill()}
    }
    ctx.fillStyle='#dcf7ff';ctx.shadowColor='#4bc4ff';ctx.shadowBlur=9;ctx.beginPath();ctx.moveTo(center,center-8);ctx.lineTo(center+5,center+6);ctx.lineTo(center,center+3);ctx.lineTo(center-5,center+6);ctx.closePath();ctx.fill();ctx.shadowBlur=0;
  }
  function update({camera,mission,player,hazard,enemies=[],boss=null,stage=1,quality='high',elapsed=0,missileCooldown=0,missileInterval=0,missileLocked=false,missileInstalled=true,missilePod='tracking',mainWeapon='集中连射',maneuver,useRenderedPositions=false}={}) {
    renderedPositions=useRenderedPositions;
    updateHazard(hazard,player);
    if(!player)return;
    if(mission) {
      const stageNumber=mission.stage??stage;
      write(nodes.title,mission.title??'星渊突围');write(nodes.kicker,`航线 ${String(stageNumber).padStart(2,'0')} / 04 · STELLAR BREACH`);
      if(lastStage!==stageNumber){nodes.route?.forEach((item,index)=>{item.classList.toggle('active',index===stageNumber-1);item.classList.toggle('complete',index<stageNumber-1)});lastStage=stageNumber}
      const objectives=mission.objectives??[];
      let key='';
      for(const item of objectives)key+=`|${item.id}:${item.current}:${item.target}:${item.complete}:${item.label}`;
      if(nodes.objectives&&key!==objectiveKey){
        objectiveKey=key;nodes.objectives.replaceChildren();
        for(const objective of objectives){const row=document.createElement('div'),label=document.createElement('span'),count=document.createElement('b');row.className=`mission-objective${objective.complete?' complete':''}`;label.textContent=objective.label;row.append(label);if(objective.target>1){count.textContent=`${objective.current??0}/${objective.target}`;row.append(count)}nodes.objectives.append(row)}
      }
    }
    const shieldWidth=`${fraction(player.shield,player.maxShield)*100}%`;
    if(nodes.shield&&nodes.shield.style.width!==shieldWidth)nodes.shield.style.width=shieldWidth;
    write(nodes.shieldNumber,Math.max(0,Math.ceil(player.shield??0)));
    updateRoll(player,maneuver);
    write(nodes.mainWeapon,mainWeapon);
    write(missileName,!missileInstalled?'空载挂架':missilePod==='swarm'?'蜂群弹舱':'追踪导弹');
    if(!missileInstalled)missileLocked=false;
    const cooldown=Math.max(0,Number(missileCooldown)||0);
    write(nodes.missile,!missileInstalled?'关间强化可装配':cooldown>0?`装填 ${Math.max(.1,cooldown).toFixed(1)}s`:missileLocked?'目标锁定 · 自动发射':'搜索前方目标');
    write(nodes.lock,!missileInstalled?'—':missileLocked?'◆':'◇');nodes.lock?.classList.toggle('locked',missileLocked);
    const fill=!missileInstalled?0:cooldown<=0?1:Math.max(0,1-cooldown/Math.max(missileInterval,cooldown));
    const transform=`scaleX(${fill})`;
    if(nodes.missileFill&&nodes.missileFill.style.transform!==transform)nodes.missileFill.style.transform=transform;
    // Only sort the overlay's scratch list. Simulation order determines target selection.
    contacts.length=weakpoints.length=0;
    for(const enemy of enemies)if(enemy!==boss&&living(enemy))contacts.push(enemy);
    const showBoss=living(boss);
    if(elapsed<lastRadar||elapsed-lastRadar>=.075){
      if(showBoss)contacts.push(boss);
      drawRadar(player,contacts,boss);lastRadar=elapsed;
      if(showBoss)contacts.pop();
    }
    if(showBoss&&boss.parts)for(const part of boss.parts)if(living(part)&&part.id!=='core')weakpoints.push(part);
    if(camera&&contacts.length>1){relative.copy(player.position);contacts.sort(byDistance)}
    const limit=weakpoints.length+Math.min(contacts.length,quality==='low'?3:5);
    let count=0;
    if(camera)for(let index=0;index<limit;index++){
      const weak=index<weakpoints.length,target=weak?weakpoints[index]:contacts[index-weakpoints.length];
      projection.copy(positionOf(target)).project(camera);
      if(projection.z<-1||projection.z>1||Math.abs(projection.x)>.92||Math.abs(projection.y)>.86)continue;
      const item=marker(count++);if(!item)continue;
      if(item.element.hidden)item.element.hidden=false;
      item.element.classList.toggle('weakpoint',weak);item.element.style.left=`${(projection.x+1)*50}%`;item.element.style.top=`${(1-projection.y)*50}%`;
      const hideHealth=!weak||!Number.isFinite(target.lastDamage)||elapsed<target.lastDamage||elapsed-target.lastDamage>=3;
      if(item.health.hidden!==hideHealth)item.health.hidden=hideHealth;
      if(weak)item.fill.style.transform=`scaleX(${fraction(target.hp,target.maxHp)})`;
    }
    for(let index=count;index<markers.length;index++)if(!markers[index].element.hidden)markers[index].element.hidden=true;
  }
  return {update,dispose(){updateHazard(null);for(const item of markers)item.element.remove();ctx?.clearRect(0,0,nodes.radar.width,nodes.radar.height)}};
}
