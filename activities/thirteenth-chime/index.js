import {mountGameAssistant,landmarkGuide} from '../../game-assistant/index.js?v=virtual-trials-1';
import {createGame,step,pause as freeze,HZ} from './rules.js';
import {createProgress} from './progress.js';
import {createInterface} from './interface.js';
import {createView} from './view.js';
import {createMusic} from './music.js';

const moves=new Set(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowLeft','ArrowDown','ArrowRight']);
const actions={KeyE:'interact',KeyZ:'undo',Space:'record',KeyR:'reset'};

export function start({host,level,signal,finish}){
  const surface=host.surface,standalone=!!host.standalone;
  const back=surface.querySelector('#chime-back'),loading=surface.querySelector(':scope > p');
  const coarse=matchMedia('(pointer:coarse)');
  const root=document.createElement('div');
  const ui=createInterface(root,standalone,coarse.matches);
  const music=createMusic(host.sound,signal);
  let storage;
  try{storage=window.localStorage;}catch{/* Session-only play. */}
  const progress=createProgress(storage);
  const pressed=new Set(),input={x:0,z:0};
  let game=createGame(progress.unlocked),screen='menu',overlay='',assistant=false,ended=false;
  let saved=true,completed=false,view,style,raf,stickId,hint=0,lastMs=0,debt=0;
  let clock=0,age=0,notice='',noticeUntil=0;
  const bind=(target,type,handler)=>target.addEventListener(type,handler,target===signal?{once:true}:{signal});
  function neutralStick(){
    if(stickId!=null&&ui.stick.hasPointerCapture(stickId))ui.stick.releasePointerCapture(stickId);
    stickId=null;
    ui.stick.firstElementChild.style.transform='none';
    input.x=input.z=0;
  }
  function clear(){
    pressed.clear();neutralStick();
    input.record=input.undo=input.interact=false;
    debt=lastMs=0;
  }
  function leave(){
    if(signal.aborted||ended)return;
    ended=true;
    finish(completed?{status:'completed',score:13}:{status:'exit'});
  }
  function fail(error){
    if(signal.aborted||ended)return;
    ended=true;
    console.error('第十三响载入或绘制失败',error);
    finish({status:'error'});
  }
  bind(signal,'abort',()=>{
    cancelAnimationFrame(raf);
    clear();view?.dispose();root.remove();style?.remove();
    if(loading)loading.hidden=false;
    if(document.pointerLockElement===ui.canvas)document.exitPointerLock();
  });

  function show(panel=''){
    clear();overlay=panel;
    freeze(game,!!overlay||assistant);
    ui.overlay(panel,game,progress,hint,saved);
    if(panel)root.querySelector('.tc-sheet .gold, .tc-grid button:enabled')?.focus({preventScroll:true});
    else ui.canvas.focus({preventScroll:true});
    syncMusic();
  }
  function mode(next){
    age=0;noticeUntil=0;screen=next;
    ui.mode(screen,game,progress);
    show();
  }
  function pause(){
    if(assistant||ended)return;
    if(!view){leave();return;}
    if(overlay){
      if(!['coda','ending','win'].includes(overlay))show(overlay==='guide'&&screen==='play'?'pause':'');
    }else if(screen==='play')show('pause');
    else if(screen==='menu'&&!standalone)leave();
    else if(screen==='intro')mode('play');
  }
  function syncMusic(){
    const muted=assistant||['pause','hint','guide'].includes(overlay);
    music.sync(muted?'pause':screen==='play'?game.mode:screen==='intro'?'menu':screen,
      game.tick/HZ,game.tapes.length,game.level.act-1);
  }
  function begin(index,transition=false){
    game=createGame(index);hint=0;
    mode(transition?'intro':'play');music.cue('start');
  }
  function perform(key,index){
    if(ended||assistant||!view)return;
    music.unlock();
    if(key==='sound'){
      music.sound.setEnabled(!music.sound.getEnabled());
      ui.sound(music.sound.getEnabled());return;
    }
    if(key==='leave'){leave();return;}
    if(key==='full'){
      if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
      else surface.requestFullscreen?.().catch(()=>{});
      return;
    }
    if(key==='start'){
      if(progress.completed)show('chapters');
      else begin(progress.unlocked,true);
    }else if(key==='level')begin(index,screen==='menu');
    else if(key==='next')begin(game.index+1);
    else if(key==='reset')begin(game.index);
    else if(key==='menu')mode('menu');
    else if(key==='pause'||key==='back')pause();
    else if(key==='more'){hint++;show('hint');}
    else if(key==='final'){
      saved=progress.save(game);
      completed=true;mode('ending');music.cue('final');
    }
    else if(['guide','chapters','hint'].includes(key))show(key);
    else if(screen==='play'&&!overlay&&game.mode==='play'){
      input[key]=true;
      if(key==='interact')music.cue('interact');
    }
    if(['guide','chapters','back','more'].includes(key))music.cue('click');
  }
  bind(root,'click',e=>{
    const button=e.target.closest('button[data-do]');
    if(!button||button.disabled)return;
    if(overlay&&!button.closest('.tc-sheet'))return;
    perform(button.dataset.do,Number(button.dataset.level));
    if(!overlay&&!ended)ui.canvas.focus({preventScroll:true});
  });
  bind(window,'keydown',e=>{
    if(ended||assistant||!view||e.ctrlKey||e.metaKey||e.altKey)return;
    if(e.code==='Escape'){
      if(standalone){e.preventDefault();if(!e.repeat)pause();}
      return; // The tour's dialog handles cancel.
    }
    if(overlay||screen!=='play'){
      if(!overlay&&e.code==='Enter'&&screen==='menu'&&e.target===ui.canvas)perform('start');
      return;
    }
    if(!moves.has(e.code)&&!actions[e.code])return;
    e.preventDefault();
    if(e.repeat||game.mode!=='play')return;
    if(moves.has(e.code))pressed.add(e.code);
    else perform(actions[e.code]);
  });
  bind(window,'keyup',e=>pressed.delete(e.code));
  function lost(){
    clear();
    if(screen==='play'&&!overlay&&!assistant)show('pause');
  }
  bind(window,'blur',lost);
  bind(document,'visibilitychange',()=>{if(document.hidden)lost();});
  bind(coarse,'change',()=>{clear();root.classList.toggle('tc-touch',coarse.matches);});
  bind(window,'resize',clear);
  function stickMove(e){
    if(stickId!==e.pointerId)return;
    const r=ui.stick.getBoundingClientRect();
    let dx=e.clientX-r.left-r.width/2,dz=e.clientY-r.top-r.height/2;
    if(!standalone&&document.documentElement.dataset.forceLandscape==='true')[dx,dz]=[dz,-dx];
    const radius=r.width*.32,length=Math.hypot(dx,dz),scale=Math.max(radius,length);
    input.x=length<radius*.12?0:dx/scale;
    input.z=length<radius*.12?0:dz/scale;
    ui.stick.firstElementChild.style.transform='translate('+input.x*radius+'px,'+input.z*radius+'px)';
  }
  bind(ui.stick,'pointerdown',e=>{
    if(stickId!=null||overlay||assistant||game.mode!=='play')return;
    stickId=e.pointerId;ui.stick.setPointerCapture(stickId);stickMove(e);
  });
  bind(ui.stick,'pointermove',stickMove);
  for(const event of ['pointerup','lostpointercapture','pointercancel'])
    bind(ui.stick,event,e=>{if(e.pointerId===stickId)neutralStick();});

  function note(text){notice=text;noticeUntil=clock+1.25;}
  function advance(){
    const down=(a,b)=>Number(pressed.has(a)||pressed.has(b));
    step(game,{...input,x:input.x+down('KeyD','ArrowRight')-down('KeyA','ArrowLeft'),
      z:input.z+down('KeyS','ArrowDown')-down('KeyW','ArrowUp')});
    input.record=input.undo=input.interact=false;
    for(const event of game.events){
      switch(event){
        case 'press':music.cue('plate',Math.max(0,game.pressed.filter(Boolean).length-1));break;
        case 'bridge':music.cue('interact');break;
        case 'bird':music.cue('start');break;
        case 'hit':music.cue('undo');note('被钟摆碰到了，重新出发');break;
        case 'full':note(coarse.matches?'留影已满 · 点撤销重试':'留影已满 · 按 Z 撤销');break;
        case 'undo':case 'rewind':
          clear();noticeUntil=0;music.cue(event);break;
        case 'loop':clear();break;
        case 'win':
          if(game.index!==11)saved=progress.save(game);
          mode('win');music.cue('win');break;
      }
    }
  }
  let lastPaintMs=0;
  function frame(now){
    if(signal.aborted||ended)return;
    try{
      // A covered diorama is stationary. Keep the sound switch responsive
      // but let the graphics card rest when reading hints or switching tabs.
      if((overlay||assistant)&&now-lastPaintMs<150){
        raf=requestAnimationFrame(frame);return;
      }
      lastPaintMs=now;
      const delta=lastMs?Math.min(.25,(now-lastMs)/1000):0;lastMs=now;
      if(!assistant&&!overlay){
        clock+=delta;age+=delta;
        if(screen==='intro'&&age>=1.42)mode('play');
        if(screen==='play'){
          debt+=delta;
          while(debt>=1/HZ&&screen==='play'){debt-=1/HZ;advance();}
        }
        if(screen==='win'&&age>(game.index===1?2.55:1.37))show(game.index===11?'coda':'win');
        if(screen==='ending'&&age>=8.2)show('ending');
      }
      syncMusic();ui.sound(music.sound.getEnabled());
      ui.update(game,screen,age,noticeUntil>clock?notice:'');
      view.draw(game,screen,clock,age,overlay||assistant?0:delta);
      raf=requestAnimationFrame(frame);
    }catch(error){fail(error);}
  }
  async function boot(){
    if(!standalone){
      style=document.createElement('link');style.rel='stylesheet';
      style.href=new URL('./style.css',import.meta.url).href;
      await new Promise((resolve,reject)=>{
        style.onload=resolve;style.onerror=reject;bind(signal,'abort',resolve);
        document.head.append(style);
      });
    }
    if(signal.aborted)return;
    root.hidden=true;surface.append(root);
    view=createView(ui.canvas,{coarse:coarse.matches,level:host.quality?.level});
    bind(ui.canvas,'webglcontextlost',fail);
    root.hidden=false;
    if(loading)loading.hidden=true;
    mode('menu');frame(performance.now());
    if(!standalone&&!signal.aborted)await mountGameAssistant({
      playArea:root,container:surface,backButton:back,signal,onExit:leave,rotatesWithTour:true,
      onOpenChange(open){
        assistant=open;clear();
        if(open&&screen==='play'&&!overlay)show('pause');
        freeze(game,!!overlay||assistant);syncMusic();
      },
      game:landmarkGuide('thirteenth-chime','第十三响','返回钟楼广场',
        '每轮十二秒，移动才开始计时。用 WASD 或左下摇杆走到蓝色踏板，按空格或留影结束本轮。分身会原路重走，最后留在踏板上。靠近发条按 E 或交互，分身也会重复上弦。机关全亮后到钟边按 E。按 Z 撤销最近的留影，R 重来，Esc 暂停。右上灯泡有两级提示。')
    }).catch(()=>{if(back)back.hidden=false;});
  }
  boot().catch(fail);
  return {leave,pause};
}
