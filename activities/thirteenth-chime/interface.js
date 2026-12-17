import {levels,TICKS} from './rules.js';

const paths={
  sound:'M3 9h4l5-4v14l-5-4H3z M15.5 8a6 6 0 010 8 M18 5a10 10 0 010 14',
  mute:'M3 9h4l5-4v14l-5-4H3z M16 9l6 6m0-6l-6 6',
  full:'M3 9V4h5m8 0h5v5M3 15v5h5m8 0h5v-5',
  exit:'M20 12H4m7-7l-7 7 7 7',
  undo:'M9 4l-6 6 6 6 M4 10h10a6 6 0 010 12',
  pause:'M8 5v14m8-14v14',
  hint:'M9 17c0-4-4-4-4-9a7 7 0 0114 0c0 5-4 5-4 9z M10 21h4',
  clock:'M12 3a9 9 0 110 18 9 9 0 010-18 M12 6v6l4 2 M10 1h4',
  book:'M12 6C9 4 6 3 2 4v15c4-1 7 0 10 2 3-2 6-3 10-2V4c-4-1-7 0-10 2v15',
  stages:'M12 2l10 6-10 6L2 8z M2 12l10 6 10-6M2 16l10 6 10-6',
  chime:'M5 15c2-2 1-5 2-8a5 5 0 0110 0c1 3 0 6 2 8l1 2H4z M10 20a2 2 0 004 0 M12 1v2',
  cross:'M5 5l14 14 M19 5L5 19'
};
const icon=name=>`<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[name]}"/></svg>`;
const button=(key,label,symbol,cls='')=>`<button type="button" class="${cls}" data-do="${key}" aria-label="${label}">${symbol?icon(symbol):''}${cls==='round'?'':label}</button>`;
const emblem=`<svg viewBox="0 0 250 76" class="crest" aria-hidden="true">
  <path d="M0 38h80l15 8h59l16-8h80M28 44h48l14 8h70l14-8h48M55 50h18l12 8h80l12-8h18"/>
  <circle cx="125" cy="39" r="30"/><circle cx="125" cy="39" r="34" stroke-dasharray="1 4.34" stroke-width="4"/>
  <path d="M125 0l5 28 17-9-9 16 26 4-26 5 9 16-17-9-5 25-5-25-17 9 9-16-26-5 26-4-9-16 17 9z"/>
  <path fill="currentColor" stroke="none" d="M125 9l3 27 20 3-20 3-3 25-3-25-20-3 20-3zM15 38l5-3 5 3-5 3zM225 38l5-3 5 3-5 3z"/>
</svg>`;
const pad=n=>String(n).padStart(2,'0');
const title=(g)=>`第${'一二三四五'[g.level.act-1]}幕 · ${g.level.actTitle}　 /　${pad(g.index+1)}`;
function write(el,value){if(el.textContent!==value)el.textContent=value;}
export function createInterface(root,standalone,coarse){
  const close=button('back','返回','cross','round');
  root.className='tc-root';
  root.classList.toggle('tc-touch',coarse);
  root.innerHTML=`
    <canvas tabindex="0" aria-label="第十三响 · 三维钟楼"></canvas>
    <div class="tc-vignette"></div>
    <section class="tc-title">
      <div class="tc-logotype">
        ${emblem}
        <h1>第十三响</h1>
        <div class="tc-subtitle">THE THIRTEENTH CHIME</div>
        <p>每隔十二秒，过去的你都会回来。</p>
        ${button('start','拨动时间','clock','gold')}
        <div class="tc-links">${button('chapters','章节选择','stages')}${button('guide','操作指南','book')}</div>
      </div>
    </section>
    <section class="tc-hud">
      <div class="tc-location"><small></small><strong></strong><div></div></div>
      <div class="tc-time"><div><b>12</b><span>.00</span></div><i></i></div>
      <div class="tc-echo"></div>
      <div class="tc-prompt"></div>
      <div class="tc-tools">
        <span>${coarse?'':'<kbd>WASD</kbd> 移动'}</span>
        ${button('undo','撤销','undo')}${button('record','留影','clock')}${button('interact','交互','chime')}
      </div>
      <div class="tc-stick"><div></div></div>
    </section>
    <div class="tc-bar">
      ${button('sound','声音','sound','round')}
      ${button('full','全屏','full','round')}
      ${button('hint','提示','hint','round')}
      ${button('pause','暂停','pause','round')}
      ${standalone?'':button('leave','返回钟楼广场','exit','round')}
    </div>
    <div class="tc-shutter"></div>
    <div class="tc-farewell">这一次，谁也不必留下。</div>
    <section class="tc-cover" hidden><div class="tc-sheet"></div></section>
  `;
  const $=s=>root.querySelector(s),get=k=>$('[data-do="'+k+'"]');
  const cover=$('.tc-cover'),sheet=$('.tc-sheet'),code=$('.tc-location small'),name=$('.tc-location strong'),
    goal=$('.tc-location div'),echo=$('.tc-echo'),prompt=$('.tc-prompt'),time=$('.tc-time'),
    seconds=$('.tc-time b'),decimal=$('.tc-time span'),shutter=$('.tc-shutter');
  if(!coarse)for(const [key,k] of [['undo','Z'],['record','空格'],['interact','E']])
    get(key).insertAdjacentHTML('afterbegin','<kbd>'+k+'</kbd>');
  if(!document.fullscreenEnabled||!standalone)get('full').hidden=true;
  const wording=text=>coarse?text.replaceAll('空格','留影').replaceAll('E','交互').replaceAll('Z','撤销') : text;
  function sound(enabled){
    const el=get('sound');
    if(el.getAttribute('aria-pressed')===String(enabled))return;
    el.setAttribute('aria-pressed',String(enabled));el.innerHTML=icon(enabled?'sound':'mute');
    el.setAttribute('aria-label',enabled?'关闭声音':'开启声音');
  }
  function mode(next,g,save){
    root.dataset.mode=next;
    code.textContent=title(g);name.textContent=g.level.title;
    get('hint').hidden=get('pause').hidden=next!=='play';
    get('full').hidden=next!=='menu'||!document.fullscreenEnabled||!standalone;
    const label=save.completed?'自由挑战':save.unlocked?'继续旅程':'拨动时间';
    get('start').innerHTML=icon('clock')+label;
    get('start').setAttribute('aria-label',label);
    shutter.style.opacity='0';
  }
  function overlay(next,g,progress,hint,stored=true){
    for(const el of root.querySelectorAll('.tc-hud,.tc-title,.tc-bar,canvas'))el.inert=!!next;
    cover.hidden=!next;
    if(!next){sheet.innerHTML='';return;}
    cover.dataset.page=next;
    const head=(k,h)=>`<small>${k}</small><h2>${h}</h2>`;
    const primary=(k,l)=>button(k,l,null,'gold');
    const other=(k,l)=>button(k,l,null,'minor');
    const menu=other('menu','回到标题'),back=primary('back','继续');
    const best=progress.best[g.index];
    let body='';
    if(next==='pause')body=head('PAUSE','时间暂停')+
      '<p>'+g.level.title+'　·　'+wording(g.level.goal)+'</p>'+primary('back','继续游戏')+
      '<div>'+other('reset','重新开始')+other('guide','操作指南')+menu+'</div>';
    if(next==='guide')body=head('HOW TO PLAY','与过去的自己同行')+
      '<p>移动后才开始计时。'+(coarse?'拖动左下摇杆移动。':'按 WASD 或方向键移动。')+
      '站在蓝色踏板上，'+(coarse?'点「留影」':'按空格')+'提前结束这一轮。</p>'+
      '<p>分身会重走你的路，并停在最后的位置。等它踩住机关，你就能去其他地方。</p>'+
      '<p>'+(coarse?'点「交互」':'按 E')+'给金色发条上弦，或在所有机关亮起时敲钟。'+
      (coarse?'点「撤销」去掉最后一个分身。':'Z 撤销，R 重置，Esc 暂停。')+'</p>'+back;
    if(next==='hint')body=head('HINT　'+(hint+1)+' / '+g.level.hints.length,g.level.title)+
      '<p>'+wording(g.level.hints[hint])+'</p>'+back+(hint<g.level.hints.length-1?other('more','再给我一点提示'):'');
    if(next==='chapters')body=head('CHAPTERS',progress.completed?'自由挑战':'章节选择')+
      '<div class="tc-grid">'+levels.map((l,i)=>{
        const record=progress.best[i],open=progress.unlocked>=i;
        return `<button type="button" data-do="level" data-level="${i}" ${open?'':'disabled'}>
          <small>${pad(i+1)}　${l.actTitle}</small>${open?l.title:'尚未解锁'}
          <span>${record?record.rounds+' 次 · '+record.elapsed.toFixed(2)+' 秒':open?'开始挑战':''}</span></button>`;
      }).join('')+'</div>';
    if(next==='win'||next==='coda'||next==='ending'){
      body=head(next==='ending'?'XIII　·　THE THIRTEENTH CHIME':title(g),next==='ending'?'天亮了':g.level.title);
      body+='<p>'+(next==='ending'?'它衔着你的红围巾，第一次飞过了十二点。':next==='coda'?
        '原来，每次替你拨回指针的，都是那只小鸟。<br>它还在等你说，重来一次。':g.level.story)+'</p>';
      if(next!=='coda')body+='<div class="tc-stats">本关　'+g.rounds+' 次轮回 · '+g.elapsed.toFixed(2)+' 秒<br>最佳　'+best.rounds+' 次轮回 · '+best.elapsed.toFixed(2)+' 秒'+
        (stored?'':'<br>进度仅在本次游玩中保留')+'</div>';
      body+=next==='coda'?primary('final','让时间继续'):next==='ending'?primary('chapters','自由挑战')+menu:
        primary('next','下一响')+'<div>'+other('reset','再试一次')+menu+'</div>';
    }else body=close+body;
    sheet.innerHTML=body;
    sheet.scrollTop=0;
  }
  function update(g,screen,age,notice){
    if(screen==='intro')shutter.style.opacity=String(Math.max(0,(age-1.08)*3));
    if(screen==='ending')shutter.style.opacity=String(Math.max(0,1-Math.abs(age-3.4)*1.5));
    if(screen!=='play')return;
    const remaining=Math.ceil((TICKS-g.tick)*100/60);
    write(seconds,pad(Math.floor(remaining/100)));write(decimal,'.'+pad(remaining%100));
    time.style.setProperty('--arc',remaining*.3+'deg');
    time.classList.toggle('warn',remaining<=300);
    write(echo,'留影　'+g.tapes.length+' / '+g.level.limit);
    write(goal,wording(g.index===0&&g.tapes.length?'和分身一起，去右侧敲钟':g.level.goal));
    write(prompt,notice||wording(g.prompt)||(g.tick===0?(coarse?'拖动摇杆，时间开始流动':'按 WASD 或方向键，让时间流动'):''));
    root.classList.toggle('tc-reverse',g.mode==='rewind');
    get('record').classList.toggle('ready',g.prompt.startsWith('空格'));
    get('interact').classList.toggle('ready',g.prompt.startsWith('E'));
    get('undo').disabled=!g.tapes.length;
  }
  return {canvas:$('canvas'),stick:$('.tc-stick'),mode,overlay,update,sound};
}
