import {WEAPON_SILHOUETTES} from '../cf-trial/hud.js';
import {THROW_FRAG,THROW_SMOKE} from './commands.js';
import {ABOARD,BOARD_TICK,EXIT_TICK,GLIDING,GROUND,WAITING} from './flight.js';
import {DROP,isTaken,packUsed,supplyLimits} from './loot.js';
import {cfFirearms,weapons} from './rifle.js';
import {HEAL_TICKS,circles,zoneAt} from './rules.js';
import {closestPass} from './guidance.js';
import {STEP_MS} from './timing.js';

const weaponSlots=[
  ['lr-primary','1','主武器'],['lr-secondary','2','副武器'],
  ['lr-frag','G','手雷','grenade'],['lr-smoke','T','烟雾弹','smoke']
];
const gearIcons={
  helmet:`<svg viewBox="0 0 40 40" aria-hidden="true"><path fill="currentColor" d="M6 21a14 14 0 0 1 28 0v3h-5v6h-5v-5H12v-3H6zm6 0h16a8 8 0 0 0-16 0z"/></svg>`,
  vest:`<svg viewBox="0 0 40 40" aria-hidden="true"><path fill="currentColor" d="M11 5h6l3 4 3-4h6l4 7-3 3v18H10V15l-3-3zm6 9v3h6v-3zm-3 7v8h12v-8z"/></svg>`
};

export const battleHudMarkup=`
  <div class="lr-hud" hidden>
    <header class="lr-topbar">
      <div class="lr-topbar-main">
        <div class="lr-counter lr-alive"><span>存活</span><strong></strong></div>
        <div class="lr-counter lr-kills"><span>淘汰</span><strong></strong></div>
        <div class="lr-clock"><time></time><span></span><i></i></div>
      </div>
      <div class="lr-mission" hidden><strong></strong><span></span></div>
    </header>
    <div class="lr-feed" role="status" hidden></div>
    <div class="lr-kit" hidden>
      <div class="lr-throwable-hint" hidden></div>
      <div class="lr-kit-actions">
        <div class="lr-gear" role="group" aria-label="装备状态">
          <button class="lr-inventory-toggle" type="button" aria-haspopup="dialog" aria-expanded="false" aria-controls="lr-inventory" hidden>
            ${WEAPON_SILHOUETTES.backpack}<span class="lr-pack-info"><span><b class="lr-pack-level"></b> <span class="lr-pack-count"></span></span><span class="lr-pack-track"><i></i></span></span>
          </button>
          <div class="lr-gear-item lr-helmet">${gearIcons.helmet}<span>头盔 <b></b></span></div>
          <div class="lr-gear-item lr-vest">${gearIcons.vest}<span>防弹衣 <b></b></span></div>
        </div>
        <button class="lr-heal" type="button" aria-keyshortcuts="H" disabled><span class="lr-med-icon" aria-hidden="true"></span><span class="lr-med-stock"></span><kbd aria-hidden="true">H</kbd></button>
      </div>
      <div class="lr-equipment" role="group" aria-label="快捷装备" hidden>
        ${weaponSlots.map(([className,key,name,icon])=>`
          <button class="${className}" type="button" aria-label="${name}" aria-pressed="false">
            <kbd aria-hidden="true">${key}</kbd><span class="lr-slot-icon">${WEAPON_SILHOUETTES[icon] || ''}</span>
            <span class="lr-slot-label">${name}</span>
          </button>`).join('')}
      </div>
      <div class="lr-vitals">
        <div class="lr-vital-row"><span>HP</span><span class="lr-health-track"><i></i></span><b class="lr-health"></b></div>
        <div class="lr-vital-row lr-treatment" hidden><span>治疗</span><progress aria-label="医疗包治疗进度" max="${HEAL_TICKS}"></progress><b></b></div>
      </div>
    </div>
    <div class="lr-help"></div>
  </div>`;

const seconds=ticks=>Math.max(0,Math.ceil(ticks*STEP_MS/1000));
const clockText=sec=>`${String(Math.floor(sec/60)).padStart(2,'0')}:${String(sec%60).padStart(2,'0')}`;
const setText=(node,value)=>{
  const text=String(value);
  if(node.textContent!==text) node.textContent=text;
};

export function gearStatus(player) {
  const used=packUsed(player), capacity=supplyLimits(player.pack).total;
  return {used,capacity,percent:Math.min(100,used/capacity*100),full:used>=capacity};
}

export function mountBattleHud(root) {
  const el=selector=>root.querySelector(selector);
  const hud=el('.lr-hud'), remaining=el('.lr-alive strong'), kills=el('.lr-kills strong');
  const clock=el('.lr-clock time'), clockLabel=el('.lr-clock span');
  const progress=el('.lr-clock i'), feed=el('.lr-feed');
  let prior, feedUntil=0;
  const mission=el('.lr-mission'), missionTitle=mission.querySelector('strong'), missionDetail=mission.querySelector('span');
  const kit=el('.lr-kit'), equipment=el('.lr-equipment'), help=el('.lr-help');
  const health=el('.lr-health'), healthBar=el('.lr-health-track i');
  const pack=el('.lr-inventory-toggle'), packLevel=el('.lr-pack-level'), packCount=el('.lr-pack-count'), packBar=el('.lr-pack-track i');
  const helmet=el('.lr-helmet'), vest=el('.lr-vest');
  const heal=el('.lr-heal'), medStock=el('.lr-med-stock'), treatment=el('.lr-treatment');
  const treatmentBar=treatment.querySelector('progress'), treatmentTime=treatment.querySelector('b');
  const throwableHint=el('.lr-throwable-hint');
  let equippedThrowable=0;
  const slots=[...equipment.querySelectorAll('button')].map(button=>({
    button, icon:button.querySelector('.lr-slot-icon'), label:button.querySelector('.lr-slot-label'), weaponId:null
  }));

  function message(title='',detail='',danger=false) {
    mission.hidden=!title;
    mission.classList.toggle('lr-danger',danger);
    setText(missionTitle,title);
    setText(missionDetail,detail);
  }

  return {
    hide() { hud.hidden=true; },
    setEquippedThrowable(id) {
      if(id===equippedThrowable) return;
      equippedThrowable=id;
      slots[2].button.setAttribute('aria-pressed',String(id===THROW_FRAG));
      slots[3].button.setAttribute('aria-pressed',String(id===THROW_SMOKE));
      throwableHint.hidden=!id;
      if(id) setText(throwableHint,`已手持${id===THROW_FRAG?'手雷':'烟雾弹'} · 按开火投掷`);
    },
    update(state,session,arena,mode,canAct,pin) {
      const {tick,players,taken}=state, me=players[session.mine];
      const waiting=me.stage===WAITING, aboard=me.stage===ABOARD, gliding=me.stage===GLIDING, ground=me.stage===GROUND;
      const phase=zoneAt(arena,tick,session.world.zonePlan);
      const outside=ground && Math.hypot(me.x-phase.x,me.z-phase.z)>phase.radius;
      const nextDistance=Math.ceil(Math.max(0,Math.hypot(me.x-phase.nextX,me.z-phase.nextZ)-phase.next));
      const time=seconds((waiting?BOARD_TICK:aboard?EXIT_TICK:phase.until)-tick);

      hud.hidden=false;
      setText(remaining,players.filter(p=>p.hp>0).length);
      setText(kills,me.kills);
      setText(clock,clockText(time));
      clock.classList.toggle('lr-danger',outside || ground && time<=15);
      const round=Math.min(circles.length,phase.phase+Number(!phase.shrinking));
      setText(clockLabel,waiting?'登机':aboard?'离机':(phase.shrinking?'缩圈 ':'安全区 ')+round+'/'+circles.length);
      const since=waiting?0:aboard?BOARD_TICK:phase.shrinking?circles[phase.phase-1][0]:circles[phase.phase-1]?.[1] ?? EXIT_TICK;
      const until=waiting?BOARD_TICK:aboard?EXIT_TICK:phase.until;
      progress.style.transform='scaleX('+Math.min(1,Math.max(0,(until-tick)/(until-since)))+')';
      if(prior && ground) {
        const killsGained=me.kills-prior.kills;
        const acquired=me.weapons.find(id=>id && !prior.weapons.includes(id));
        const update=killsGained>0?'淘汰 +'+killsGained:acquired?'已拾取 '+weapons[acquired].name:
          me.vest>prior.vest?'防弹衣升至 '+me.vest+' 级':me.helmet>prior.helmet?'头盔升至 '+me.helmet+' 级':
          me.pack>prior.pack?'背包升至 '+me.pack+' 级':me.hp>prior.hp?'恢复 '+(me.hp-prior.hp)+' 生命':'';
        if(update) {
          setText(feed,update); feed.classList.toggle('lr-scored',killsGained>0);
          feedUntil=tick+18;
        }
      }
      prior=me; feed.hidden=!ground || tick>=feedUntil;

      if(!me.hp) message(`第 ${me.rank} 名`,'正在观战');
      else if(waiting) message('预热中',pin?'已标记落点':'点小地图标记落点');
      else if(aboard && pin) {
        const {seconds:pass}=closestPass(session.world.route,pin,tick);
        message(pass>1?pass+' 秒后最接近落点':pass<-1?'已飞过最近点':'已到最近点','可跳伞');
      } else if(aboard) message('选择跳伞时机','点小地图标记落点');
      else if(gliding) message(`距地 ${Math.max(0,Math.round(me.y-arena.heightAt(me.x,me.z)))} m`,'调整方向，选择落点');
      else if(outside) message('已离开安全区',phase.damage?`每秒损失 ${Math.round(phase.damage*1000/STEP_MS*10)/10} 生命`:'',true);
      else if(me.swimming) message('游泳中','靠近低岸后可上岸');
      else if(ground) {
        const drop=session.world.loot.find((item,i)=>item.type===DROP && !isTaken(taken,i) && tick>=item.tick-100 && tick<=item.tick+55);
        if(drop) message(tick<drop.tick?'空投正在降落':'空投已落地','查看地图上的橙色标记');
        else if(nextDistance>0 && (pin || !me.weapons.some(Boolean))) message(`距下一安全区 ${nextDistance} m`);
        else if(time<=15 && phase.next<phase.radius && !phase.shrinking) message('即将缩圈');
        else message();
      } else message();

      kit.hidden=!ground;
      equipment.hidden=mode!=='ground';
      help.hidden=!(ground || waiting);
      setText(help,me.swimming?'WASD 游泳 · 空格上岸':waiting?'WASD 移动 · 空格跳跃 · M 地图':
        'E 拾取 · F 全捡 · B 背包 · R 换弹 · M 地图');
      if(!ground) return;

      setText(health,me.hp);
      healthBar.style.width=`${me.hp}%`;
      healthBar.classList.toggle('lr-warning',me.hp<=60);
      healthBar.classList.toggle('lr-critical',me.hp<36 || outside);
      const {used,capacity,percent,full}=gearStatus(me);
      const packName=me.pack?`${me.pack}级背包`:'基础背包';
      setText(packLevel,packName);
      setText(packCount,full?'已满':`${used}/${capacity}`);
      packBar.style.width=`${percent}%`;
      pack.dataset.full=String(full);
      pack.setAttribute('aria-label',`${packName}，容量 ${used} / ${capacity}${full?'，已满':''}，打开背包`);
      for(const [node,level,name] of [[helmet,me.helmet,'头盔'],[vest,me.vest,'防弹衣']]) {
        setText(node.querySelector('b'),level?`${level}级`:'—');
        node.dataset.equipped=String(Boolean(level));
        node.setAttribute('aria-label',`${name}，${level?`${level}级`:'未装备'}`);
      }
      setText(medStock,`医疗包 ×${me.meds}`);
      heal.setAttribute('aria-label',`使用医疗包，剩余 ${me.meds} 个`);
      heal.disabled=!canAct || me.swimming || !me.meds || me.hp>=100 || Boolean(me.heal || me.reload);
      treatment.hidden=!me.heal;
      if(me.heal) {
        treatmentBar.value=HEAL_TICKS-me.heal;
        setText(treatmentTime,`${(me.heal*STEP_MS/1000).toFixed(1)} 秒`);
      }

      me.weapons.forEach((id,i)=>{
        const {button,icon,label,weaponId}=slots[i], weapon=weapons[id], active=Boolean(weapon && me.active===i && !equippedThrowable);
        if(weaponId!==id) {
          slots[i].weaponId=id;
          icon.innerHTML=weapon?WEAPON_SILHOUETTES[cfFirearms[id].code]:'';
          button.title=weapon?.name || weaponSlots[i][2]+'空槽';
          button.setAttribute('aria-label',button.title);
        }
        button.disabled=!canAct || !weapon;
        button.setAttribute('aria-pressed',String(active));
        setText(label,active?(me.reload?'换弹中':`${me.loaded[i]} / ${me.reserve[weapon.ammoType]}`):weapon?.name || '空槽');
      });
      for(const [i,count] of [[2,me.frags || 0],[3,me.smokes || 0]]) {
        const {button,label}=slots[i], name=weaponSlots[i][2];
        button.disabled=!canAct || count===0 || Boolean(me.heal);
        setText(label,`${name} ×${count}`);
        button.setAttribute('aria-label',`${name}，剩余 ${count}`);
      }
    }
  };
}
