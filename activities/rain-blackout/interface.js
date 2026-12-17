import {maps} from './maps.js';
import {equipment} from './rules.js';
import {upgrades} from './missions.js';
import {railTotal} from './rail.js';
import {defenceHint} from './weakness.js';
import {trace} from './collision.js';
import {crossings} from './dialogue.js';

export const defaults = {sensitivity:1, fov:72, shake:.68, blur:false};
const ranks = ['剧情','标准','极限'];
const chapterNo = id=>id===3?'幕间':'0'+(id+1);
const chapter = id=>chapterNo(id)+' / '+maps[id].title;
const controlIcons = {
  jump:'M5 11l7-7 7 7M12 5v12M5 21h14',
  fire:'M12 2v4m0 12v4M2 12h4m12 0h4M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0M14 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
  dash:'M4 5l7 7-7 7M13 5l7 7-7 7',
  aim:'M3 9V4h5m8 0h5v5m0 6v5h-5m-8 0H3v-5M12 9v6m-3-3h6',
  reload:'M20 9a8.5 8.5 0 1 0 0 6M20 3v6h-6',
  freeze:'M12 2v20M3.34 7l17.32 10M3.34 17L20.66 7M9 4l3 3 3-3M9 20l3-3 3 3',
  interact:'M13 2L4 14h7l-1 8 10-13h-8z'
};
function touchButton(key,label,attributes='') {
  return `<button data-key="${key}" ${attributes}><svg aria-hidden="true" viewBox="0 0 24 24"><path d="${controlIcons[key]}"/></svg>${label}</button>`;
}
export function duration(time) {
  return [Math.floor(time/60),Math.floor(time%60)].map(value=>String(value).padStart(2,'0')).join(':');
}
export function saveBest(storage,difficulty,result) {
  const key='rain-blackout.v2.'+difficulty;
  try {
    const stored=Number(storage.getItem(key));
    const best=Number.isFinite(stored)&&stored>0?stored:0;
    if(result.score>best) storage.setItem(key,String(result.score));
    return Math.max(best,result.score);
  } catch {return null;}
}
export function createUI(root,settings,quality) {
  root.innerHTML=`
    <canvas aria-label="雨幕断电战役" tabindex="-1"></canvas>
    <div class="rb-lens"></div>
    <section class="rb-loading">
      <b>雨幕断电</b><i></i><p>连接红豆站信号…</p>
    </section>
    <section class="rb-menu" hidden>
      <div class="rb-stamp"><i></i> 练秋湖 <span>/</span> 单人战役</div>
      <div class="rb-cover">
        <div class="rb-eyebrow">G2 <em></em> BLACKOUT &nbsp; / &nbsp; 23:47</div>
        <h1>雨幕<span>断电</span></h1>
        <p>最后一班列车，停在了湖面上。<br>穿过失控的街区，重启练秋湖。</p>
        <div class="rb-levels" role="group" aria-label="难度">
          ${ranks.map((label,i)=>'<button data-difficulty="'+['story','standard','extreme'][i]+'" aria-pressed="'+(i===1)+'">'+label+'</button>').join('')}
        </div>
        <button class="rb-primary" data-action="start">开始战役 <b>⟶</b></button>
        <div class="rb-links"><button data-action="options">设置与操作</button><button data-action="exit">返回二层横街</button></div>
      </div>
      <div class="rb-corner">G 区 · 红豆站 <em></em> 暴雨</div>
    </section>
    <section class="rb-hud" hidden>
      <div class="rb-objective"><b></b><p></p></div>
      <div class="rb-boss"><b></b><div><i></i></div></div>
      <div class="rb-vitals">
        <div class="rb-heart"><small>机体</small> <b></b><div><i></i></div></div>
        <div class="rb-power"><small></small><div><i></i></div></div>
        <div class="rb-dashes"></div>
      </div>
      <div class="rb-warning" hidden></div>
      <div class="rb-defense" hidden></div>
      <div class="rb-choices" hidden><b></b><b></b><b></b></div>
      <div class="rb-energy"><small></small><strong></strong><span></span><div><i></i></div></div>
      <div class="rb-reticle"><i></i><i></i><i></i><i></i><span></span><b></b></div>
      <div class="rb-hit">×</div><div class="rb-bearing"></div>
      <div class="rb-target" hidden><i></i><span></span></div>
      <div class="rb-prompt" hidden>按 E 瘫痪巡逻队</div>
      <div class="rb-toast"></div>
      <div class="rb-touch">
        <div class="rb-stick" data-key="stick"><i></i></div>
        ${touchButton('jump','跳跃')}${touchButton('fire','射击')}
        ${touchButton('dash','闪移')}${touchButton('aim','瞄准','aria-pressed="false"')}
        ${touchButton('reload','充能')}${touchButton('freeze','凝时')}
        ${touchButton('interact','接通','hidden')}
        <div class="rb-picks">${equipment.map(({name},i)=>'<button data-key="'+i+'">'+name+'</button>').join('')}</div>
      </div>
    </section>
    <div class="rb-film" hidden><h2></h2></div>
    <div class="rb-sub" hidden></div>
    <div class="rb-cut" hidden>
      <div class="rb-veil"></div>
      <div class="rb-slate" role="status">
        <div class="rb-stamp"><i></i><b></b><span>/</span><em></em></div>
        <h2></h2>
        <p></p>
      </div>
    </div>
    <button class="rb-skip" data-action="skip" hidden>跳过演出　›</button>
    <button class="rb-pause" data-action="pause" aria-label="暂停" hidden>Ⅱ</button>
    <section class="rb-sheet" hidden>
      <div class="rb-pane">
        <div class="rb-stamp"><i></i> 雨幕断电 <span>/</span> <em></em></div>
        <h2></h2>
        <div class="rb-results" hidden></div>
        <div class="rb-options" hidden>
          <div class="rb-settings">
            <label>转向灵敏度<input type="range" name="sensitivity" min=".25" max="2.5" step=".05"><output></output></label>
            <label>垂直视野<input type="range" name="fov" min="52" max="92" step="1"><output></output></label>
            <label>镜头晃动<input type="range" name="shake" min="0" max="1" step=".01"><output></output></label>
            <label>动态模糊<input type="checkbox" name="blur"></label>
            <label>游戏声音<input type="checkbox" name="sound"></label>
          </div>
          <div class="rb-guide">
            <p class="rb-keys">WASD 移动　Shift 冲刺　空格跳跃　鼠标转向<br>左键射击　右键瞄准　1 / 2 / 3 切换　R 充能<br>Q 凝时　C 闪移　E 接通　Esc / P 暂停</p>
            <p class="rb-mobile-help">左侧移动，摇杆向上推满冲刺。拖动画面或射击键瞄准，点下方名称切换装备。</p>
            <p>命中机械体积累能量。凝时可冻结敌人和光球 2.5 秒。闪移擦过光球可反弹，凝时期间反弹更强。长按「极光」蓄能，松开发射。</p>
            <p>潮汐四连击能连锁放电并让相移蜂显形。震岳直击壁垒破甲，还能震退敌人、清除光球。凝时会暴露两者的青色核心，极光蓄满可贯穿三台机体。</p>
          </div>
        </div>
        <button class="rb-primary" data-action="continue"></button>
        <div class="rb-links"><button data-action="options">设置与操作</button><button data-action="exit">返回二层横街</button></div>
      </div>
    </section>`;
  const find=s=>root.querySelector(s), ui={};
  for(const el of root.querySelectorAll('[class^="rb-"]')) ui[el.classList[0].slice(3)]=el;
  const title=ui.sheet.querySelector('h2'),stamp=ui.sheet.querySelector('em');
  const caption=ui.slate.querySelector('p');
  const controls=[...ui.options.querySelectorAll('input')];
  const interact=find('[data-key="interact"]'), freeze=find('[data-key="freeze"]');
  const picks=[...ui.picks.children], dash=find('[data-key="dash"]');
  const touch=matchMedia('(pointer:coarse)');
  const cont=find('[data-action="continue"]');
  const bars=[ui.heart,ui.power,ui.energy,ui.boss].map(node=>node.querySelector('i'));
  const setText=(el,v)=>{if(el.textContent!==v) el.textContent=v;};
  const setBar=(i,value)=>{bars[i].style.transform='scaleX('+Math.max(0,Math.min(1,value))+')';};
  function options(sound) {
    for(const input of controls) {
      const k=input.name;
      if(input.type==='checkbox') input.checked=k==='sound'?sound.getEnabled():settings[k];
      else {
        input.value=settings[k];
        input.nextElementSibling.textContent=k==='fov'?settings[k]+'°':Math.round(settings[k]*100)+'%';
      }
    }
  }
  function show(mode,g,result,best) {
    const crossing=mode==='transit';
    root.dataset.mode=mode;
    ui.loading.hidden=mode!=='loading';
    ui.menu.hidden=mode!=='menu';
    ui.sheet.hidden=!['dead','complete','options','paused'].includes(mode);
    ui.options.hidden=mode!=='options';
    ui.results.hidden=mode!=='complete';
    ui.hud.hidden=mode!=='play'&&!crossing;
    ui.hud.inert=crossing;
    if(mode!=='paused'&&mode!=='options')ui.cut.hidden=!crossing;
    ui.film.hidden=!['intro','outro'].includes(mode);
    ui.skip.hidden=ui.film.hidden&&!crossing;
    ui.pause.hidden=ui.skip.hidden&&mode!=='play';
    if(ui.hud.hidden)ui.sub.hidden=true;
    if(crossing) {
      setText(ui.slate.querySelector('b'),chapterNo(g.mapId));
      setText(ui.slate.querySelector('em'),maps[g.mapId].location);
      setText(ui.slate.querySelector('h2'),maps[g.mapId].title);
      setText(caption,crossings[g.mapId]);
    }
    ui.sheet.querySelector('.rb-links').hidden=mode==='options';
    if(!ui.film.hidden) ui.film.querySelector('h2').textContent=mode==='intro'?'序幕　最后一班车':'尾声　复电';
    if(ui.sheet.hidden) return;
    stamp.textContent=mode==='options'?'控制台 · '+quality:maps[g.mapId].location;
    title.textContent={paused:'已暂停',dead:'信号中断',complete:'全区复电',options:'设置与操作'}[mode];
    cont.textContent={paused:'继续战役',dead:'从检查点重试',complete:'再次挑战',options:'返回'}[mode];
    if(mode==='complete') {
      ui.results.innerHTML='<strong>'+result.grade+'</strong><b>得分　'+result.score+
        '</b><p>历次最佳　'+(best??'存储不可用')+'</p>'+
        '<p>完成时间　'+duration(result.time)+'　　命中率　'+result.accuracy+'%</p>'+
        '<p>凝时连击　'+result.combo+'　　受损　'+Math.round(result.damage)+'　　清除　'+result.kills+'</p>'+
        '<p>绕过守卫　'+result.bypassed+'　　完美闪避　'+result.dodges+'　　高架　'+result.rail+'/'+railTotal+'</p>';
    }
  }
  let hitUntil=0,noticeUntil=0,bearingUntil=0;
  function event(e,g) {
    if(e.type==='hit') {
      hitUntil=g.time+.13;
      ui.hit.style.color=e.shield?'#ffc368':e.critical?'#55ffff':'white';
      ui.hit.classList.toggle('critical',e.critical);
    }
    if(e.type==='hurt') {
      const p=g.player;
      const angle=Math.atan2(e.x-p.x,p.z-e.z)+p.yaw;
      ui.bearing.style.transform='rotate('+angle+'rad)';
      bearingUntil=g.time+.65;
    }
    const notice={terminal:e.kind==='escort'?'救援机已抵达':e.kind==='crystals'?'电芯已回收':'中继站已接通',
      reflect:e.end?'光球反弹':'光球拦截',
      fracture:e.upgrade||'晶体破碎 · 凝时就绪',bossDodge:e.bonus?'完美闪避':e.phase===2&&e.index===0?'注意第二环':'闪避成功',
      freeze:'凝时启动',thaw:e.combo>1?'凝时连击 × '+e.combo:'',
      gateOpen:e.supply?'机体修复 · 能量充满':'封锁解除',
      break:'壁垒破甲',bind:'相位锁定',arc:'潮汐连锁',pierce:'极光贯穿',shock:e.cleared?'震散光球 × '+e.cleared:'',
      phase:e.shieldBroken?'护盾已解除':'巨像发生异变',switch:equipment[g.player.weapon].name};
    if(notice[e.type]) {
      noticeUntil=g.time+1.18;
      setText(ui.toast,notice[e.type]);
    }
  }
  function update(g,target) {
    const p=g.player,w=equipment[p.weapon],frozen=g.freeze>0;
    root.style.setProperty('--hurt',p.hurt);
    root.classList.toggle('rb-frozen',frozen);
    setText(ui.sub,g.dialogue||'');
    ui.sub.hidden=!g.dialogue;
    if(g.stage!=='play') {
      ui.film.querySelector('h2').style.opacity=Math.max(0,Math.min(1,g.elapsed,5-g.elapsed));
      return;
    }
    setText(ui.objective.firstElementChild,chapter(g.mapId)+(g.mod?'　'+upgrades[g.mod]:''));
    setText(ui.objective.lastElementChild,g.pattern?.warning?(g.enemies[0]?.shield?'击落护盾浮游体':'躲避攻击，争取双倍伤害'):g.objective);
    const boss=g.enemies.find(e=>e.kind==='boss');
    ui.boss.hidden=!boss;
    if(boss) {
      setText(ui.boss.firstElementChild,'湖心巨像　/　'+(boss.shield?'护盾在线':['护盾','过载','核心暴露'][g.phase-1]));
      setBar(3,boss.hp/boss.maxHp);
    }
    setText(ui.heart.children[1],String(Math.ceil(p.hp)));
    setBar(0,p.hp/p.maxHp);
    ui.heart.classList.toggle('critical',p.hp<p.maxHp*.3);
    const keys=!touch.matches;
    setText(ui.energy.children[0],(keys?(p.weapon+1)+'　':'')+w.name+' · '+(p.refill>0?'充能中':w.mode));
    setText(ui.energy.children[1],String(Math.ceil(p.energy)).padStart(2,'0'));
    setText(ui.energy.children[2],' / '+w.capacity);
    setBar(2,p.charge>0?p.charge:p.energy/w.capacity);
    setText(ui.power.firstElementChild,frozen?'凝时　'+g.freeze.toFixed(1)+' s':(g.power>=100?(keys?'Q　':'')+'凝时就绪':'凝时　'+Math.floor(g.power)+'%'));
    setBar(1,frozen?g.freeze/2.5:g.power/100);
    freeze.classList.toggle('ready',g.power>=100);
    dash.classList.toggle('ready',p.dashCharges>0);
    setText(ui.dashes,(keys?'C　':'')+'闪移 '+['◇◇','◆◇','◆◆'][p.dashCharges]+
      (p.dashCooldown?' '+(p.dashCooldown/60).toFixed(1)+'s':''));
    const pattern=g.pattern, surge=g.mission?.kind==='escape' && g.mission.wallZ-p.z<9;
    const warning=g.mission?.warning||(surge?'电墙接近 · 加速！':pattern?.warning?g.objective:pattern?.bonus?'双倍输出':'');
    ui.warning.hidden=!warning;
    ui.warning.classList.toggle('bonus',!!pattern?.bonus);
    setText(ui.warning,warning);
    const sight=g.enemies.length?trace(maps[g.mapId],p,g.enemies):null;
    const a=sight?.enemy;
    const hint=a?defenceHint(g,a):'';
    const core=sight?.core && a && !a.shield && (a.kind==='boss'?p.weapon===2:a.broken||a.bound||frozen);
    ui.defense.hidden=!hint;
    ui.defense.classList.toggle('open',!!core);
    ui.reticle.classList.toggle('core',!!core);
    ui.reticle.dataset.weapon=p.weapon;
    ui.reticle.classList.toggle('charged',p.charge===1);
    const progress=p.weapon===2?p.charge:p.weapon===0?(a?.pulses||0)/4:0;
    ui.reticle.style.setProperty('--sweep',Math.round(progress*360)+'deg');
    setText(ui.reticle.lastElementChild,p.charge===1?'松开贯穿':'');
    setText(ui.defense,hint);
    picks.forEach((node,i)=>node.classList.toggle('ready',p.weapon===i));
    ui.reticle.style.setProperty('--gap',Math.round(7+5*p.speed-4*p.aim+6*p.charge)+'px');
    ui.hit.hidden=hitUntil<=g.time;
    ui.bearing.hidden=bearingUntil<=g.time;
    ui.toast.hidden=noticeUntil<=g.time;
    interact.hidden=ui.prompt.hidden=!g.interactable;
    ui.choices.hidden=!target?.choices;
    target?.choices?.forEach((mark,i)=>{
      const label=ui.choices.children[i];
      label.hidden=mark.edge;
      label.style.left=mark.x+'%';
      label.style.top=mark.y+'%';
      setText(label,upgrades[mark.mod]);
    });
    ui.target.hidden=!target||g.interactable||target.choices?.some(mark=>!mark.edge);
    if(target) {
      ui.target.style.left=target.x+'%';ui.target.style.top=target.y+'%';
      ui.target.classList.toggle('machine',['bastion','boss','drone','wraith','crystal'].includes(target.kind));
      ui.target.classList.toggle('ally',target.kind==='ally');
      setText(ui.target.lastElementChild,(target.edge?target.x>50?'› ':'‹ ':'')+target.metres+' m');
    }
  }
  return {show,options,event,update,canvas:find('canvas'),
    progress(text) {setText(ui.loading.querySelector('p'),text);},
    transit(state,g){
      ui.veil.style.opacity=state.veil;
      ui.slate.style.opacity=state.caption;
      ui.cut.style.setProperty('--progress',state.progress);
      ui.hud.style.opacity=ui.sub.style.opacity=state.hud;
      setText(caption,state.waiting?'列车到站，正在载入湖心巨像…':crossings[g.mapId]);
    },
    clear(){
      hitUntil=noticeUntil=bearingUntil=0;
      root.classList.remove('rb-frozen');root.style.setProperty('--hurt',0);
    }
  };
}
