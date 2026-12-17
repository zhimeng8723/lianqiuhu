import {mountGameAssistant,landmarkGuide} from '../../game-assistant/index.js?v=virtual-trials-1';
import {bindInput} from './input.js';
import {createSound} from './sound.js';
import {createUI,defaults,saveBest} from './interface.js';
import {createGame,step,retry,results,cancelActions} from './rules.js';
import {createDisplay} from './display.js';
import {loadModels} from './models.js';
import {createTransit} from './transit.js';
import {createBlackout} from './blackout.js';

const labels={ray:'极高',high:'高',balanced:'均衡',low:'流畅'};
const playing=mode=>['intro','play','outro','transit'].includes(mode);
const tick=1/60;
export function start({host,signal,finish}) {
  const modal=host.surface, loading=modal.querySelector(':scope > p'), back=modal.querySelector('#rain-back');
  const root=document.createElement('div'),style=document.createElement('link');
  root.className='rb-game';
  root.hidden=true;
  modal.append(root);
  const quality=host.quality??{mode:'auto',level:'balanced'};
  const settings={...defaults},ui=createUI(root,settings,labels[quality.level]);
  const audio=createSound(host.sound,signal);
  const input=bindInput(root,signal,{settings,pause,skip});
  const debug=new URLSearchParams(location.search).get('debug')==='1';
  let frameId,display,game=createGame(),difficulty='standard',mode='loading',returnMode;
  let lastMs=0,debt=0,skipPending=false,assistant=false,ended=false,best=null,result=null;
  let bossReady=false,transit=null,blackout=null;
  function leave() {
    if(ended||signal.aborted)return;
    ended=true;
    finish(result?{status:'completed',score:result.score}:{status:'exit'});
  }
  function fail(error) {
    if(ended||signal.aborted)return;
    ended=true;
    console.error('雨幕断电加载或绘制失败',error);
    finish({status:'error'});
  }
  function screen(next) {
    mode=next;
    const run=playing(mode);
    if(!run)cancelActions(game);
    input.enable(run,mode==='play');
    audio.activate(run||mode==='blackout',mode);
    if(!run)skipPending=false;
    if(mode==='options')ui.options(host.sound);
    ui.show(mode,game,result,best);
    lastMs=0;debt=0;
    if(run) ui.canvas.focus({preventScroll:true});
  }
  function pause() {
    if(playing(mode))screen('paused');
  }
  function skip() {
    if(mode==='intro'||mode==='outro'||mode==='transit') {
      skipPending=true;
      audio.skipVoice();
    }
  }
  function resume() {
    audio.unlock();
    screen(transit?'transit':game.stage);
    input.capture();
  }
  function updateBest() {
    result=results(game);best=null;
    try {best=saveBest(localStorage,difficulty,result);} catch { /* Storage can be disabled. */ }
  }
  function startRun() {
    game=createGame(difficulty);result=null;best=null;
    input.face(game.player);
    ui.clear();display.reset();resume();
  }
  function onAction(e) {
    const button=e.target.closest('button');
    if(!button||assistant)return;
    if(button.dataset.difficulty) {
      difficulty=button.dataset.difficulty;
      for(const choice of root.querySelectorAll('[data-difficulty]'))
        choice.setAttribute('aria-pressed',String(choice===button));
    }
    switch(button.dataset.action) {
      case 'start': startRun();break;
      case 'pause':pause();break;
      case 'skip':skip();break;
      case 'exit':leave();break;
      case 'options':returnMode=mode;screen('options');break;
      case 'continue':
        if(mode==='options')screen(returnMode);
        else if(mode==='complete'){ui.clear();game=createGame(difficulty);display.reset();screen('menu');}
        else {
          if(mode==='dead'){retry(game);input.face(game.player);ui.clear();display.reset();}
          resume();
        }
        break;
    }
  }
  root.addEventListener('click',onAction,{signal});
  root.addEventListener('input',e=>{
    const control=e.target;
    if(control.name==='sound') {
      host.sound.setEnabled(control.checked);
    } else if(Object.hasOwn(settings,control.name)) {
      settings[control.name]=control.type==='checkbox'?control.checked:Number(control.value);
    }
    ui.options(host.sound);
  },{signal});
  window.addEventListener('resize',()=>cancelActions(game),{signal});
  window.addEventListener('park-sound-change',()=>ui.options(host.sound),{signal});
  ui.canvas.addEventListener('webglcontextlost',event=>{
    if(!signal.aborted){event.preventDefault();fail(new Error('WebGL context lost'));}
  },{signal});
  signal.addEventListener('abort',()=>{
    cancelAnimationFrame(frameId);
    display?.dispose();root.remove();style.remove();
    loading.hidden=false;back.hidden=false;
  },{once:true});
  function transfer(previousMap) {
    input.face(game.player);
    if(game.mapId!==previousMap) {
      transit=createTransit(matchMedia('(prefers-reduced-motion: reduce)').matches);
      audio.transit(game.mapId);
      screen('transit');
      return;
    }
    ui.clear();
    if(game.stage==='dead') {
      blackout=createBlackout(game,settings.shake,matchMedia('(prefers-reduced-motion: reduce)').matches);
      screen('blackout');
      return;
    }
    if(game.stage==='complete')updateBest();
    screen(game.stage);
  }
  function advanceTransit(deltaMs) {
    const state=transit(deltaMs,game.mapId!==2||bossReady,skipPending);
    skipPending=false;
    if(state.prepare)ui.clear();
    if(state.draw) {
      const target=display.draw(game,Math.min(deltaMs*.001,.1),input.view,false,state.approach);
      if(!state.prepare)audio.update(game);
      if(state.hud>0)ui.update(game,target);
    }
    ui.transit(state,game);
    if(state.done) {
      transit=null;
      screen('play');
    }
  }
  function simulate(dt) {
    debt+=dt;
    // A press can borrow at most one tick at high refresh rates. The debt is
    // repaid before advancing again, so auto-fire never follows the render rate.
    while(debt>=tick-1e-9||(debt>=0&&input.pending())) {
      const frame=input.read(),previousMap=game.mapId;
      frame.skip=skipPending;skipPending=false;
      step(game,frame);debt-=tick;
      let transition=false;
      for(const e of game.events) {
        display.event(e,game);audio.event(e,game);
        if(game.mapId===previousMap)ui.event(e,game);
        if(e.type==='stage')transition=true;
      }
      if(transition) {transfer(previousMap);break;}
    }
  }
  function frame(ms) {
    if(ended||signal.aborted)return;
    try {
      const delta=lastMs?Math.max(0,ms-lastMs):0;
      lastMs=ms;
      const dt=Math.min(delta*.001,.125);
      if(mode==='menu')display.draw(game,dt,input.view,true);
      else if(playing(mode)) {
        if(!transit)simulate(dt);
        if(transit)advanceTransit(delta);
        else if(playing(mode)) {
          const target=display.draw(game,dt,input.view);
          ui.update(game,target);audio.update(game);
          if(mode==='play')display.sample(delta);
          if(debug)ui.canvas.dataset.metrics=JSON.stringify({...display.metrics(),map:game.mapId,
            seconds:game.time,freeze:game.freeze,shots:game.stats.shots,weapon:game.player.weapon,
            dash:game.player.dashCharges,mission:game.mission?.kind});
        }
      }
      if(blackout) {
        const state=blackout(lastMs?delta:0);
        // screen() reset the clock on impact. Count the very next frame.
        lastMs=ms;
        display.draw(state.scene,0,input.view,false,0,state);
        if(state.done) {
          blackout=null;
          screen('dead');
        }
      }
      input.endFrame();
      frameId=requestAnimationFrame(frame);
    } catch(error){fail(error);}
  }
  async function boot() {
    style.rel='stylesheet';style.href=new URL('./style.css',import.meta.url).href;
    await new Promise((resolve,reject)=>{
      style.onload=resolve;style.onerror=()=>reject(new Error('style.css'));
      signal.addEventListener('abort',resolve,{once:true});
      document.head.append(style);
    });
    if(signal.aborted)return;
    loading.hidden=true;root.hidden=false;
    screen('loading');ui.progress('正在载入第一人称装备与巡逻机…');
    const models=await loadModels(signal);
    if(signal.aborted)return;
    ui.progress('正在点亮红豆站…');
    display=createDisplay(ui.canvas,models,quality,settings);
    display.warm();
    screen('menu');
    frameId=requestAnimationFrame(frame);
    models.preloadBoss().then(()=>{bossReady=true;}).catch(fail);
    await mountGameAssistant({
      playArea:root,container:modal,backButton:back,signal,onExit:leave,rotatesWithTour:true,
      onOpenChange(open){assistant=open;if(open)pause();},
      game:landmarkGuide('rain-blackout','雨幕断电','返回二层横街',[
        '靠近中继站按 E 可直接瘫痪守卫。留在救援机光圈内护送，之后击破壁垒，进入升降梯。',
        '潮汐四连击会引发连锁电弧，锁定相移蜂。震岳直击壁垒破甲，震退附近守卫并震散光球。也可凝时让两种敌人露出青色核心，再用极光蓄满瞄准，可贯穿三台机体。',
        '地下首枚击碎的晶体决定本局强化。击碎全部三枚后回收电芯，用凝时阻挡电墙，冲向出口。',
        '抢修车上穿过蓝色缺口、跳过黄线、击破红晶体，蓝晶体可以修复机体并补满能力。',
        '先击落巨像的护盾浮游体，护盾期也有冲击环。过载时连续跳过双环，最后等追踪圈变红后再变向闪移。完整闪避可获得 2.5 秒双倍伤害。',
        'WASD 移动，Shift 冲刺，空格跳跃，C 闪移。鼠标左键射击、右键瞄准，1 / 2 / 3 切换，R 充能。',
        '命中积累能量，按 Q 凝时 2.5 秒。闪移擦过光球可反弹，凝时中反弹更强。触屏左侧摇杆移动，右侧拖动或拖动射击键瞄准。',
        'Esc 暂停，可在设置中调整灵敏度、视野和晃动。'
      ].join(' '))
    }).catch(()=>{back.hidden=false;});
  }
  boot().catch(fail);
  return {leave,pause(){
    if(assistant)return;
    if(mode==='loading'||mode==='menu')leave();
    else if(mode==='options')screen(returnMode);
    else pause();
  }};
}
