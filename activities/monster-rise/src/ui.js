import * as T from '../assets/three.module.js';
import {STAGES,UPGRADES,ACTIVE_SKILLS,OBJECTS,clamp,DASH_COOLDOWN,stompCooldown} from './config.js';
import {heightAt,mapProjection} from './world.js';
import {deathProgress} from './presentation.js';
import {nearbyTargets,landmarkGuidance,placeTargetLabel,TargetTracker,GameplayGuide} from './guidance.js';
import {clearSight} from './sight.js';
import {destructionChainHud} from './destruction-chain.js';
import {MINIMAP_SIZE,MINIMAP_RADIUS,MINIMAP_SCREEN_RADIUS,minimapContains,minimapProjection} from './minimap.js';
import {UpgradeInputGuard} from './upgrade-input.js';
import {StageObjectives,objectiveRoute} from './objectives.js';
export const formatTime=t=>`${Math.floor(t/60).toString().padStart(2,'0')}:${Math.floor(t%60).toString().padStart(2,'0')}`;
export const compactHud=(width,height)=>width<=900||height<=520;
export class UI {
  constructor(game,render,audio,actions){this.game=game;this.render=render;this.audio=audio;this.lastStatus='';this.lastChoices='';this.toastTime=0;this.clock=0;this.savedState=null;this.point=new T.Vector3();this.map=document.querySelector('#minimap').getContext('2d');this.el={};for(const id of ['hud','menu','stage-name','health-text','health-fill','energy-text','energy-fill','threat-dots','evolution','evolution-name','upgrade-panel','upgrade-cards','pause-panel','result-panel','result-title','result-message','result-tag','result-stats','victory-closeup','toast','float-layer','hurt-vignette'])this.el[id]=document.getElementById(id);
    this.el['wanted-status']=document.getElementById('wanted-status');this.el['respawn-transition']=document.getElementById('respawn-transition');this.respawnFade=0;
    for(const id of ['target-label','target-name','target-hint','target-health','landmark-label','landmark-leader','landmark-name','landmark-distance','landmark-hint','landmark-direction','landmark-arrow','landmark-direction-distance','landmark-direction-hint'])this.el[id]=document.getElementById(id);
    for(const id of ['destruction-chain','destruction-chain-count','destruction-chain-name','destruction-chain-time','destruction-chain-detail','destruction-chain-fill','destruction-chain-announcement'])this.el[id]=document.getElementById(id);
    for(const id of ['guardian-health','guardian-name','guardian-health-text','guardian-health-fill','guardian-tactic'])this.el[id]=document.getElementById(id);
    for(const id of ['objective','objective-icon','objective-stage','objective-title','objective-hint','objective-progress','objective-fill','objective-announcement','pause-objectives','pause-objective-title','pause-objective-detail','pause-objective-progress'])this.el[id]=document.getElementById(id);
    this.objectives=new StageObjectives();
    for(const id of ['pause-objectives'])for(const item of objectiveRoute()){
      const row=document.createElement('li');row.dataset.stage=item.stage;
      const number=document.createElement('span');number.className='route-number';number.textContent=String(item.stage+1).padStart(2,'0');
      const copy=document.createElement('div'),heading=document.createElement('b'),condition=document.createElement('small');
      heading.textContent=`${item.name} · ${item.goal}`;condition.textContent=item.condition;copy.append(heading,condition);row.append(number,copy);this.el[id].append(row);
    }
    this.preview=!!window.PlayloopPreview?.enabled;
    this.guide=new GameplayGuide({storage:()=>window.localStorage,enabled:!this.preview});this.guide.update(game,{touch:matchMedia('(pointer:coarse)').matches});
    for(const [id,fn] of [['pause',actions.pause],['resume',actions.resume],['restart-pause',actions.restart]])document.getElementById(id).addEventListener('click',fn);
    document.querySelector('#sound').addEventListener('click',()=>{audio.unlock();audio.setEnabled(!audio.enabled);});
    this.upgradeInput=new UpgradeInputGuard(this.el['upgrade-cards'],document.getElementById('upgrade-input-hint'),{choose:actions.choose});
    this.activeSkillButtons={};for(const id of Object.keys(ACTIVE_SKILLS)){const button=document.getElementById('active-'+id);this.activeSkillButtons[id]=button;button.addEventListener('click',()=>actions.activateSkill(id));}
    for(const id of ['active-skills','active-shield-status','active-skill-announcement'])this.el[id]=document.getElementById(id);
    this.targetTracker=new TargetTracker();this.targetPlacement=null;
    const resize=()=>{this.compact=compactHud(innerWidth,innerHeight);this.el.hud.classList.toggle('compact',this.compact);this.targetPlacement=null;this.clock=0;};
    window.addEventListener('resize',resize);resize();
  }
  toast(text,duration=3){this.el.toast.textContent=text;this.toastTime=duration;this.el.toast.classList.add('show');}
  float(e,text,blocked=false){if(this.el['float-layer'].children.length>=24)return;this.point.set(e.x,(e.y??heightAt(e.x,e.z))+Math.max(1,(OBJECTS[e.kind]?.height||2)*.45),e.z).project(this.render.camera);if(Math.abs(this.point.x)>1||Math.abs(this.point.y)>1||this.point.z>1)return;const node=document.createElement('span');node.className='float-text'+(blocked?' blocked':'');node.textContent=text;node.style.left=(this.point.x*.5+.5)*100+'%';node.style.top=(-this.point.y*.5+.5)*100+'%';this.el['float-layer'].append(node);node.addEventListener('animationend',()=>node.remove(),{once:true});}
  blocked(e){
    const s=this.game.state,p=s.player;
    this.float(e,`需阶段 ${e.required+1}`,true);
    const last=this.blockedGuide;if(last?.state===s&&last.stage===p.stage&&last.required===e.required&&s.time-last.at<6)return;
    this.blockedGuide={state:s,stage:p.stage,required:e.required,at:s.time};
    const targets=['灌木、木箱、树木','树木、栅栏、木屋','车辆、仓库'][p.stage];
    this.toast(`先拆${targets} · 阶段 ${e.required+1} 再拆${e.name}`,3);
  }
  handle(events){this.handleActiveSkills(events);this.guide.observe(events,this.game.state);this.announceDestructionChain?.(events);for(const e of events){if(e.type==='pickup')this.float(e,'+'+e.value);else if(e.type==='hit'||e.type==='enemyHit')this.float(e,'−'+Math.round(e.amount));else if(e.type==='blocked')this.blocked(e);else if(e.type==='respawn'){this.respawnFade=.45;this.lastChoices='';this.el['float-layer'].replaceChildren();this.toast(`${e.previousStage>0?'降级为':'重生为'}${STAGES[e.stage].name}，已满血回到桥心 · 5 秒保护${e.suppliesRestored?'\n出生点与营地补充了可破坏资源，继续收集能量':''}${e.finalRetry?' · 成长后返回地标重试围剿':''}`,6);}else if(e.type==='threat')this.toast(['暂时无人关注','人类开始搜索','警车加入追击','特警与装甲车出动','直升机加入搜索','坦克进入战场','六星 · 空地联合围剿'][e.level]);else if(e.type==='industrialEntry')this.toast(this.game.state.world.authored?'进入北岸街区：至少三星警戒，离开后利用遮挡脱战':'进入工业区：至少三星警戒，离开后利用遮挡脱战',5);else if(e.type==='forestProtection')this.toast(e.enabled?'回到月亮桥：前两阶段可以安心成长':e.stage>=2?'月亮桥保护结束；躲开视线可以摆脱追击':'离开月亮桥：破坏会引起人类注意');else if(e.type==='finalAlert')this.toast('终极目标 · 击败光之巨人',3);else if(e.type==='evolve'&&e.stage===1)this.toast('进化为野兽',2);else if(e.type==='evolve'&&e.stage===2)this.toast('进化为大型怪兽',2);else if(e.type==='evolve'&&e.stage===3)this.toast('完全进化 · 城市巨兽',2);else if(e.type==='rage')this.toast('狂暴！继续破坏延长你的力量');else if(e.type==='danger')this.toast('车辆会撞伤小怪兽，先在桥心成长');else if(e.type==='upgrade'){const u=UPGRADES.find(d=>d.id===e.id);this.toast(`${u.name} · ${e.rank===2?'进阶':'已进化'}`);}}}
  announceDestructionChain(events){
    let milestone=null,ended=null;
    for(const e of events){if(e.type==='destructionChain'&&(e.bonus>0||e.skillReady)&&(!milestone||e.count>milestone.count))milestone=e;else if(e.type==='destructionChainEnd'&&e.count>=3)ended=e;}
    const el=this.el['destruction-chain-announcement'];if(!el)return;
    if(milestone)el.textContent=`连锁 ${milestone.count}，${milestone.skillReady?'冲刺与践踏已刷新':'冲刺已刷新'}，额外能量 ${milestone.totalBonus}`;
    else if(ended)el.textContent=`连锁结束，连续摧毁 ${ended.count} 个目标，额外能量 ${ended.totalBonus}`;
  }
  updateDestructionChain(s){
    const hud=destructionChainHud(s.destructionChain,s.time),el=this.el['destruction-chain'];el.hidden=!hud.visible||['menu','dying','won','lost'].includes(s.status);if(el.hidden)return;
    el.dataset.tier=hud.tier;el.dataset.ended=String(hud.ended);el.style.opacity=hud.opacity;el.setAttribute('aria-label',hud.ariaLabel);
    this.el['destruction-chain-count'].textContent=`连锁 ×${hud.count}`;
    this.el['destruction-chain-name'].textContent=hud.ended?'连锁结束':hud.name;
    this.el['destruction-chain-time'].textContent=hud.ended?'':`${hud.remaining.toFixed(1)}s`;
    this.el['destruction-chain-detail'].textContent=hud.detail;
    this.el['destruction-chain-fill'].style.transform=`scaleX(${hud.progress})`;
  }
  handleActiveSkills(events){
    for(const e of events){
      if(e.type==='activeSkill'){
        const name=UPGRADES.find(u=>u.id===e.id).name,text=e.id==='heal'?`${name} · 恢复 ${Math.ceil(e.amount)} 生命`:`${name} · 吸收 ${Math.ceil(e.amount)} 伤害，持续 ${e.duration} 秒`;
        this.toast(text,2.5);this.el['active-skill-announcement'].textContent=text;
        if(e.id==='heal')this.float(e,'+'+Math.ceil(e.amount)+' 生命');
      }else if(e.type==='shieldHit'&&e.broken)this.el['active-skill-announcement'].textContent='护盾已破碎';
      else if(e.type==='shieldEnd')this.el['active-skill-announcement'].textContent='护盾已结束';
    }
  }
  updateActiveSkills(s){
    const p=s.player,panel=this.el['active-skills'],learned=Object.keys(ACTIVE_SKILLS).some(id=>p.upgrades[id]);
    panel.hidden=this.preview||!learned||['menu','dying','won','lost'].includes(s.status);
    for(const [id,definition] of Object.entries(ACTIVE_SKILLS)){
      const button=this.activeSkillButtons[id],rank=p.upgrades[id]||0;button.hidden=!rank;if(!rank)continue;
      const upgrade=UPGRADES.find(u=>u.id===id),cooldown=p.activeCooldowns?.[id]||0,shielded=id==='shield'&&p.shieldRemaining>0&&p.shieldHp>0,full=id==='heal'&&p.hp>=p.maxHp;
      const state=shielded?`生效 ${Math.ceil(p.shieldRemaining)}s`:cooldown>0?`${Math.ceil(cooldown)}s`:full?'生命已满':'点击释放';
      button.disabled=s.status!=='playing'||cooldown>0||shielded||full;
      button.dataset.state=shielded?'active':cooldown>0?'cooldown':full?'full':'ready';
      button.querySelector('small').textContent=rank===2?'II':'I';button.querySelector('.active-skill-state').textContent=state;
      button.querySelector('i').style.transform=`scaleY(${clamp(cooldown/definition.cooldown,0,1)})`;
      button.setAttribute('aria-label',`${upgrade.name} ${rank===2?'二':'一'}级，${state}${id==='shield'&&shielded?'，剩余护盾 '+Math.ceil(p.shieldHp):''}`);
      button.title=upgrade.desc[rank-1];
    }
    const shield=this.el['active-shield-status'];shield.hidden=!(p.shieldHp>0&&p.shieldRemaining>0&&p.upgrades.shield);
    if(!shield.hidden){shield.querySelector('span').textContent=`护盾 ${Math.ceil(p.shieldHp)} · ${Math.ceil(p.shieldRemaining)}s`;shield.querySelector('i').style.width=clamp(p.shieldHp/(p.maxHp*ACTIVE_SKILLS.shield.capacity[p.upgrades.shield-1])*100,0,100)+'%';}
    panel.querySelector('.active-skill-hint').textContent=document.documentElement.dataset.skillCursor==='true'?'点击释放 · Tab 继续环视':'Q / E 释放 · Tab 显示鼠标';
  }
  update(dt){const s=this.game.state,p=s.player;if(this.runState!==s){this.runState=s;this.arrivalTarget=null;this.respawnFade=0;this.lastChoices='';this.savedState=null;this.target=null;this.targetTracker.reset();this.targetPlacement=null;this.clock=0;this.el['float-layer'].replaceChildren();}this.toastTime-=dt;if(this.toastTime<=0)this.el.toast.classList.remove('show');
    const status=s.status;this.el.menu.hidden=status!=='menu';this.el.hud.hidden=status==='menu';this.el['upgrade-panel'].hidden=status!=='upgrade';this.el['pause-panel'].hidden=status!=='paused';this.el['result-panel'].hidden=!['won','lost'].includes(status);this.el.evolution.hidden=status!=='evolving';this.el['evolution-name'].textContent=STAGES[p.stage].name;
    this.el.hud.dataset.celebrating=String(status==='celebrating');this.el['victory-closeup'].hidden=status!=='celebrating';
    const fade=deathProgress(s,this.game.config.deathDuration),opacity=fade?clamp((fade-.65)/.35,0,1):clamp(this.respawnFade/.45,0,1);
    const transition=this.el['respawn-transition'];transition.hidden=opacity<=0;transition.style.opacity=opacity;
    if(status==='playing')this.respawnFade=Math.max(0,this.respawnFade-dt);
    for(const id of ['attack','dash','skill'])document.getElementById(id).disabled=status!=='playing';
    this.updateActiveSkills(s);
    if(status==='upgrade'){
      const fresh=this.lastChoices!==s.choices.join(',')||!this.upgradeInput.active;
      if(fresh){this.lastChoices=s.choices.join(',');this.el['upgrade-cards'].replaceChildren();for(const id of s.choices){const u=UPGRADES.find(d=>d.id===id),rank=p.upgrades[id]||0,card=document.createElement('button');card.className='upgrade-card';card.dataset.upgrade=id;card.style.setProperty('--card-color',u.color);card.innerHTML=`<span class="rank">${u.active?'主动 · ':'被动 · '}${rank?'进阶 / II':'新进化 / I'}</span><div class="icon">${u.icon}</div><b>${u.name}</b><p>${u.desc[rank]}</p>`;this.el['upgrade-cards'].append(card);}this.upgradeInput.open();}
      this.upgradeInput.update();
    }else if(this.upgradeInput.active)this.upgradeInput.close();
    this.updateGuardian(s);
    this.updateObjective(s,dt);
    if(['won','lost'].includes(status)&&this.savedState!==s){this.savedState=s;const won=status==='won';this.el['result-title'].textContent=won?'城市，属于你了。':'进化尚未结束。';this.el['result-message'].textContent=won?'你击败了光之巨人，征服了这座城市。':'人类成功阻止了你。';this.el['result-tag'].textContent=won?'CITY CONQUERED / 胜利':'THE NEXT EVOLUTION / 本局失败';const data=[[formatTime(s.time),'征战时间'],[STAGES[s.stats.maxStage].name,'最大体型'],[s.stats.buildings,'摧毁建筑'],[s.stats.vehicles,'摧毁车辆'],[s.stats.maxThreat,'最高警戒'],[s.stats.value.toLocaleString(),'总破坏值']];this.el['result-stats'].innerHTML=data.map(([v,label])=>`<div class="result-stat"><b>${v}</b><span>${label}</span></div>`).join('');if(!this.preview)try{const best=JSON.parse(localStorage.getItem('lianqiu-monster-rise-best')||'null');if(!best||s.stats.value>best.value)localStorage.setItem('lianqiu-monster-rise-best',JSON.stringify({value:s.stats.value,won}));}catch{}}
    this.el['hurt-vignette'].style.opacity=p.hitFlash>0?.32:0;
    for(const [id,cool,total] of [['dash',p.dashCooldown,DASH_COOLDOWN],['skill',p.skillCooldown,stompCooldown(p.stage)]]){const el=document.getElementById(id);el.querySelector('i').style.transform=`translateY(${clamp(1-cool/total,0,1)*100}%)`;el.querySelector('em').textContent=cool>.1?Math.ceil(cool):'';}
    const sound=document.getElementById('sound');sound.textContent=this.audio.enabled?'♪':'♩';sound.setAttribute('aria-pressed',String(this.audio.enabled));sound.style.opacity=this.audio.enabled?1:.55;
    this.updateDestructionChain(s);this.updateWorldLabels(s);this.clock-=dt;if(this.clock>0&&this.hudStage===p.stage&&this.hudStatus===status)return;this.clock=.1;this.hudStage=p.stage;this.hudStatus=status;
    this.el['stage-name'].textContent=this.compact?`${p.stage+1} · ${['小兽','野兽','怪兽','巨兽'][p.stage]}`:STAGES[p.stage].name;this.el['health-text'].textContent=`${Math.ceil(p.hp)} / ${p.maxHp}`;this.el['health-fill'].style.width=clamp(p.hp/p.maxHp*100,0,100)+'%';
    const base=STAGES[p.stage].energy,next=STAGES[p.stage+1]?.energy;this.el['energy-text'].textContent=next?`${Math.floor(p.energy)} / ${next}`:this.compact?'完全进化':`${Math.floor(p.energy)} · 完全进化`;this.el['energy-fill'].style.width=(next?clamp((p.energy-base)/(next-base)*100,0,100):100)+'%';this.el['threat-dots'].parentElement.dataset.level=s.threat;this.el.hud.dataset.siege=String(s.finalAlert);this.el['threat-dots'].textContent=Array.from({length:6},(_,i)=>i<s.threat?'★':'☆').join(' ');
    const phaseText=({calm:'无人关注',chase:'追击中 · 利用遮挡脱身',search:'搜索中 · 停止破坏并躲藏',escaping:'正在摆脱 · 每 8 秒降星'})[s.wanted.phase];
    this.el['wanted-status'].textContent=this.compact&&!s.finalAlert?({calm:'无人关注',chase:'追击中',search:'搜索中',escaping:'正在摆脱'})[s.wanted.phase]+(s.region==='industrial'?(s.world.authored?' · 北岸街区 3★':' · 工业区 3★'):''):s.finalAlert?'六星围剿 · 无法降星':s.region==='industrial'&&s.threat===3?(s.wanted.phase==='chase'?'追击中':'搜索中')+(s.world.authored?' · 北岸街区最低三星':' · 工业区最低三星'):phaseText;
    this.el['wanted-status'].dataset.phase=s.wanted.phase;
    this.selectTarget(s);
    this.labelObstacles=['.top-left','.top-right','.actions','#active-skills','#joystick','#objective','#landmark-direction','#guardian-health','#toast.show'].map(selector=>document.querySelector(selector)).filter(el=>el&&!el.hidden&&el.getClientRects().length).map(el=>{const r=el.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom};});this.drawMap(s);
  }
  updateObjective(s,dt){
    const lesson=this.guide.update(this.game,{touch:matchMedia('(pointer:coarse)').matches}),mission=this.objectives.update(s,dt),panel=this.el.objective;
    if(this.arrivalTarget && (this.arrivalTarget.destroyed || s.stats.destroyed>0 ||
      Math.hypot(this.arrivalTarget.x-s.player.x,this.arrivalTarget.z-s.player.z)>14))this.arrivalTarget=null;
    const goal={...mission,entity:lesson?.entity??this.arrivalTarget??null,action:lesson?.action??'none'};
    this.objective=goal;panel.hidden=s.status!=='playing'||this.preview||!this.el['guardian-health'].hidden;this.render.guideTarget=panel.hidden?null:goal.entity;this.el.hud.dataset.guided=String(!panel.hidden||!this.el['guardian-health'].hidden);
    this.el.hud.dataset.objectiveExpanded=String(!panel.hidden&&(mission.brief||!!lesson));
    for(const [id,action] of [['joystick','move'],['attack','attack'],['dash','dash'],['skill','skill']])document.getElementById(id).classList.toggle('guide-action',!panel.hidden&&goal.action===action);
    if(s.status==='menu'||s.status==='paused'){
      for(const [id,value] of [['pause-objective-title',`${mission.stageTag} · ${mission.title}`],['pause-objective-detail',mission.detail],['pause-objective-progress',mission.progress]])if(this.el[id].textContent!==value)this.el[id].textContent=value;
      for(const row of this.el['pause-objectives'].children){const stage=Number(row.dataset.stage);row.classList.toggle('complete',stage<s.player.stage);row.classList.toggle('current',stage===s.player.stage);if(stage===s.player.stage)row.setAttribute('aria-current','step');else row.removeAttribute('aria-current');}
    }
    const announcement=`${s.player.stage}:${mission.step}:${s.stats.deaths}`;
    if(!this.preview&&mission.brief&&(this.announcedRun!==s||this.announcedObjective!==announcement)){this.announcedRun=s;this.announcedObjective=announcement;this.el['objective-announcement'].textContent=`${mission.stageTag}，${mission.title}。${mission.detail}`;}
    if(panel.hidden)return;
    panel.dataset.step=goal.step;panel.dataset.action=goal.action;panel.dataset.brief=String(mission.brief);panel.dataset.lesson=String(!!lesson);
    const next=STAGES[s.player.stage+1];
    const hint=lesson?lesson.hint:next?`累计 ${next.energy} 能量 → ${next.name}`:mission.step==='tower'?'拆塔后迎战光之巨人':mission.detail;
    const progress=this.compact?goal.progress.replace(/ 能量$/,''):goal.progress;
    for(const [id,value] of [['objective-stage',`${s.player.stage+1}/4`],['objective-title',goal.title],['objective-hint',hint],['objective-progress',progress]])if(this.el[id].textContent!==value)this.el[id].textContent=value;
    panel.setAttribute('aria-label',`${mission.stageTag}，${mission.title}，${mission.progress}`);
    this.el['objective-fill'].style.transform=`scaleX(${clamp(goal.ratio??0,0,1)})`;
    const icon=this.el['objective-icon'],target=goal.entity;
    icon.textContent=target?'↑':goal.icon;
    icon.style.transform=target?`rotate(${this.render.rig.yaw-Math.atan2(target.x-s.player.x,target.z-s.player.z)}rad)`:'none';
  }
  updateGuardian(s){
    const p=s.player,guardian=s.enemies.filter(e=>e.kind==='guardian'&&!e.dead&&e.hp>0).sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))[0],panel=this.el['guardian-health'];
    panel.hidden=(!guardian&&!s.finalAlert)||this.preview||!['playing','evolving'].includes(s.status);this.el.hud.dataset.guardian=String(!panel.hidden&&!!guardian);this.el.hud.dataset.combat=String(!panel.hidden);
    const tactic=this.el['guardian-tactic'];tactic.hidden=true;if(panel.hidden)return;
    panel.dataset.hasGuardian=String(!!guardian);this.el['guardian-name'].textContent='光之巨人';
    if(!guardian){this.el['guardian-health-text'].textContent='正在接近';panel.setAttribute('aria-label','最终目标：击败光之巨人，巨人正在接近');return;}
    const hp=Math.max(0,Math.ceil(guardian.hp)),max=Math.max(1,guardian.maxHp);this.el['guardian-health-text'].textContent=`${Math.ceil(guardian.hp/max*100)}%`;this.el['guardian-health-fill'].style.width=clamp(guardian.hp/max*100,0,100)+'%';panel.setAttribute('aria-label',`最终目标：击败光之巨人，生命 ${hp} / ${max}`);
    const attack=guardian.guardianAttack,move=attack&&s.time<attack.at+attack.duration?attack.move||attack.kind:null;
    tactic.hidden=!move;tactic.textContent=move?(guardian.hp<=max*.5?'加速 · ':'')+({beam:'光束 · 横移',pulse:'震击 · 冲刺离圈',volley:'三连光爆 · 保持移动',sweep:'二连光束 · 连续横移'}[move]||''):'';
  }
  targetPoint(e){return this.point.set(e.x,e.y+Math.min(e.height??2,STAGES[this.game.state.player.stage].height+1)+.5,e.z).project(this.render.camera);}
  selectTarget(s){
    if(s.status!=='playing'){this.target=null;this.targetTracker.reset();this.targetPlacement=null;this.render.focusTarget=null;return;}
    const camera=this.render.camera.position,current=this.target,candidates=[],nearby=nearbyTargets(this.game,current);
    const visible=e=>{
      const point=this.targetPoint(e),retained=e===current;if(point.z>1||Math.abs(point.x)>(retained?.92:.9)||point.y<(retained?-.65:-.55)||point.y>(retained?.65:.5))return false;
      const dx=e.x-camera.x,dz=e.z-camera.z,d=Math.hypot(dx,dz)||1,edge=Math.min(d,e.radius+.3),endpoint={x:e.x-dx/d*edge,z:e.z-dz/d*edge,y:e.y+Math.min(e.height??2,STAGES[s.player.stage].height+1)};
      return clearSight(this.game,camera,endpoint);
    };
    for(const e of nearby){if(visible(e)){candidates.push(e);break;}}
    if(current&&candidates[0]!==current&&nearby.includes(current)&&visible(current))candidates.push(current);
    this.target=this.targetTracker.update(candidates,s.player,s.time);if(this.target!==current)this.targetPlacement=null;
    this.render.focusTarget=this.target;
  }
  updateWorldLabels(s){
    const target=this.target,label=this.el['target-label'];label.hidden=s.status!=='playing'||!target||target.destroyed||target.dead||target.kind==='guardian'&&!this.el['guardian-health'].hidden;
    if(!label.hidden){
      const point=this.targetPoint(target),x=point.x,y=point.y;
      label.hidden=point.z>1||Math.abs(x)>.92||y<-.65||y>.65;
      if(!label.hidden){
        const info=this.targetTracker.info(s,target),state=info.unlocked?'available':'locked';if(label.dataset.state!==state)label.dataset.state=state;
        for(const [id,text] of [['target-name',info.name],['target-hint',this.compact?info.compactHint:info.hint],['target-health',`耐久 ${info.health}`]])if(this.el[id].textContent!==text)this.el[id].textContent=text;
        const p=s.player,body=this.point.set(p.x,p.y+STAGES[p.stage].height*.55,p.z).project(this.render.camera),distance=this.render.rig.distance||10;
        const placement=placeTargetLabel({x:(x*.5+.5)*innerWidth,y:(-y*.5+.5)*innerHeight+15},{x:(body.x*.5+.5)*innerWidth,y:(-body.y*.5+.5)*innerHeight,width:Math.max(28,STAGES[p.stage].radius/distance*innerWidth*1.2),height:Math.min(innerHeight*.52,STAGES[p.stage].height/distance*innerHeight*1.4)},{width:innerWidth,height:innerHeight},this.labelObstacles??[],label.offsetWidth,label.offsetHeight,this.targetPlacement);
        label.hidden=!placement;if(placement){if(placement!==this.targetPlacement){label.style.left=placement.x+'px';label.style.top=placement.y+'px';}this.targetPlacement=placement;}
      }
    }
    const waypoint=landmarkGuidance(s,this.render.rig.yaw),worldLabel=this.el['landmark-label'],direction=this.el['landmark-direction'],leader=this.el['landmark-leader'];worldLabel.hidden=direction.hidden=leader.hidden=true;if(!waypoint)return;
    const e=waypoint.entity,labelHeight=e.destroyed?3:Math.max(3,Math.min(e.height*.4,STAGES[s.player.stage].height+4)-3),point=this.point.set(e.x,e.y+labelHeight,e.z).project(this.render.camera),screenY=(-point.y*.5+.5)*innerHeight,screenX=(point.x*.5+.5)*innerWidth;
    if(point.z<1&&Math.abs(point.x)<.92&&Math.abs(point.y)<.88){
      this.el['landmark-name'].textContent=waypoint.name;this.el['landmark-distance'].textContent=`${waypoint.distance} 米`;this.el['landmark-hint'].textContent=waypoint.hint;worldLabel.hidden=false;
      const width=worldLabel.offsetWidth,height=worldLabel.offsetHeight,p=s.player,body=this.point.set(p.x,p.y+STAGES[p.stage].height*.55,p.z).project(this.render.camera),distance=this.render.rig.distance||10,bx=(body.x*.5+.5)*innerWidth,by=(-body.y*.5+.5)*innerHeight,bw=Math.max(28,STAGES[p.stage].radius/distance*innerWidth*1.2),bh=Math.min(innerHeight*.52,STAGES[p.stage].height/distance*innerHeight*1.4);
      const obstacles=[...(this.labelObstacles??[]),{left:bx-bw/2,right:bx+bw/2,top:by-bh/2,bottom:by+bh/2}];
      const candidates=[[screenX+18,screenY],[screenX-width-18,screenY],[screenX-width/2,screenY+20],[screenX-width/2,screenY-height-20]].map(([x,y])=>({left:clamp(x,8,innerWidth-width-8),top:clamp(y,8,innerHeight-height-8)}));
      const placement=candidates.find(r=>obstacles.every(o=>r.left+width<=o.left||r.left>=o.right||r.top+height<=o.top||r.top>=o.bottom));
      worldLabel.hidden=!placement;
      if(placement){
        worldLabel.style.left=placement.left+width/2+'px';worldLabel.style.top=placement.top+height+'px';
        const x=clamp(screenX,placement.left,placement.left+width),y=clamp(screenY,placement.top,placement.top+height);leader.hidden=false;leader.style.left=x+'px';leader.style.top=y+'px';leader.style.width=Math.hypot(screenX-x,screenY-y)+'px';leader.style.transform=`rotate(${Math.atan2(screenY-y,screenX-x)}rad)`;
      }
    }
    direction.hidden=!worldLabel.hidden;
    if(!direction.hidden){this.el['landmark-arrow'].style.transform=`rotate(${waypoint.angle}rad)`;this.el['landmark-direction-distance'].textContent=`· ${waypoint.distance} 米`;this.el['landmark-direction-hint'].textContent=waypoint.hint;}
  }
  drawMap(s){
    const c=this.map,p=s.player,b=s.world.bounds,span=Math.max(b.maxX-b.minX,b.maxZ-b.minZ),project=point=>{const q=minimapProjection(point,p);return [q.x,q.z];},near=point=>minimapContains(point,p);
    if(this.mapWorld!==s.world){this.mapWorld=s.world;const canvas=document.createElement('canvas');canvas.width=canvas.height=Math.min(1024,Math.ceil(span));this.mapBackground=canvas;this.drawMapBackground(canvas.getContext('2d'),s,point=>{const q=mapProjection(point.x,point.z,canvas.width);return [q.x,q.z];});}
    const center=MINIMAP_SIZE/2,edge=center-MINIMAP_SCREEN_RADIUS,scale=this.mapBackground.width/span,source=mapProjection(p.x,p.z,this.mapBackground.width),diameter=MINIMAP_RADIUS*2*scale;
    c.clearRect(0,0,MINIMAP_SIZE,MINIMAP_SIZE);c.fillStyle='#203c3e';c.fillRect(0,0,MINIMAP_SIZE,MINIMAP_SIZE);c.save();c.beginPath();c.arc(center,center,MINIMAP_SCREEN_RADIUS,0,Math.PI*2);c.clip();c.fillStyle='#246a86';c.fillRect(0,0,MINIMAP_SIZE,MINIMAP_SIZE);
    c.drawImage(this.mapBackground,source.x-diameter/2,source.z-diameter/2,diameter,diameter,edge,edge,MINIMAP_SCREEN_RADIUS*2,MINIMAP_SCREEN_RADIUS*2);
    // Quiet footprints show nearby structures; resource and target markers take priority.
    for(const e of this.game?.grid?.query(p.x,p.z,MINIMAP_RADIUS)??s.world.objects){if(e.destroyed||e.kind==='landmark'||!near(e)||!(OBJECTS[e.kind].building||OBJECTS[e.kind].vehicle))continue;const [x,y]=project(e),size=clamp(e.radius*.9,3,8);c.fillStyle=OBJECTS[e.kind].vehicle?'#c3ccb9':'#cbd3b66e';c.fillRect(x-size/2,y-size/2,size,size);}
    for(const e of s.world.interestPoints){if(e.kind!=='camp'||!near(e))continue;const [x,y]=project(e);c.fillStyle='#ffe59d';c.strokeStyle='#203c3e';c.lineWidth=2;c.fillRect(x-4,y-4,8,8);c.strokeRect(x-4,y-4,8,8);}
    for(const e of this.game?.energy.active??[]){if(!near(e))continue;const [x,y]=project(e);c.fillStyle='#ffe59d';c.beginPath();c.arc(x,y,2,0,Math.PI*2);c.fill();}
    for(const e of s.enemies){if(e.dead||!near(e))continue;const [x,y]=project(e);c.fillStyle=e.mode==='chase'?'#ff8067':'#e8b780';c.beginPath();c.arc(x,y,3,0,Math.PI*2);c.fill();}
    const guide=this.objective?.entity;if(guide&&!guide.destroyed&&guide.kind!=='landmark'&&near(guide)){const [x,y]=project(guide);c.strokeStyle='#bfff9c';c.lineWidth=2;c.setLineDash([3,4]);c.beginPath();c.moveTo(center,center);c.lineTo(x,y);c.stroke();c.setLineDash([]);c.beginPath();c.arc(x,y,5,0,Math.PI*2);c.stroke();}
    const landmark=s.world.landmark;
    if(near(landmark)&&!s.finalAlert&&(!landmark.destroyed||s.finalRetry)){
      const [x,y]=project(landmark);if(p.stage===3){c.strokeStyle='#ffe49b';c.lineWidth=2;c.setLineDash([4,4]);c.beginPath();c.moveTo(center,center);c.lineTo(x,y);c.stroke();c.setLineDash([]);}
      c.fillStyle='#ffdc78';c.strokeStyle='#203c3e';c.lineWidth=3;c.beginPath();c.moveTo(x,y-8);c.lineTo(x+7,y);c.lineTo(x,y+8);c.lineTo(x-7,y);c.closePath();c.fill();c.stroke();
    }
    c.save();c.translate(center,center);c.rotate(-p.yaw+Math.PI);c.fillStyle='#fff9dc';c.strokeStyle='#203c3e';c.lineWidth=2;c.beginPath();c.moveTo(0,-9);c.lineTo(-6,6);c.lineTo(0,3);c.lineTo(6,6);c.closePath();c.fill();c.stroke();c.restore();c.restore();
    c.strokeStyle='#ebedc688';c.lineWidth=1.5;c.beginPath();c.arc(center,center,MINIMAP_SCREEN_RADIUS,0,Math.PI*2);c.stroke();
  }
  drawMapBackground(c,s,project) {
    c.fillStyle='#7b946d';c.fillRect(0,0,c.canvas.width,c.canvas.height);
    c.beginPath();
    for(const outline of s.world.shorelines) {
      outline.forEach(([x,z],i)=>{const p=project({x,z});if(i)c.lineTo(...p);else c.moveTo(...p);});
      c.closePath();
    }
    c.fillStyle='#468394';c.fill('evenodd');
    c.lineWidth=2;c.strokeStyle='#d8cdae';
    for(const road of s.world.roads){c.beginPath();c.moveTo(...project(road.a));c.lineTo(...project(road.b));c.stroke();}
  }
}
