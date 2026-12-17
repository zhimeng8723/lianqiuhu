import {landmarkGuide} from '../../game-assistant/index.js';
import {liftAssistant} from './assistant.js';
import {clamp} from './flight.js?v=drive-1';
import {arrival,atRampExit,berths,nearbyBerth,walkHangar} from './hangar-plan.js';
import {start as startGame} from './thunder-wing.js';
import {combatOrbit} from './hangar-orbit.js';
import {mountMouseLook} from './mouse-look.js';

const guide=landmarkGuide('thunder-wing','雷霆战机','返回空间站',
  '点击机身或下方泊位查看实机。拖动环绕观察，在机旁面板选择部位和零件，确认后按 E 或点登机出击。出舱后移动战机避开弹幕，护送白鹭号回到空间站。');
const byId=id=>berths.find(b=>b.id===id)??berths[0];

export function start({host,level,signal,finish}){
  signal.throwIfAborted();
  const station=host.surface,stage=document.createElement('section');
  stage.className='flight-deck';
  stage.setAttribute('aria-label','星槎空间站 · 战机库');
  const touch=matchMedia('(pointer:coarse)').matches;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  stage.innerHTML=`
    <div class="deck-look"><i class="deck-reticle" hidden aria-hidden="true"></i></div>
    <div class="deck-top">
      <button data-deck="leave">‹　返回空间站</button>
      <button data-deck="walk" hidden>自由行走</button>
      <div><small>星槎空间站　/　战机库 01</small>雷霆战机 · <span></span></div>
    </div>
    <p class="deck-message" role="status">正在进入战机库…</p>
    <div class="deck-stick" aria-label="移动摇杆" hidden><i></i></div>
    <aside class="deck-panel" aria-label="战机数据与装配" hidden></aside>
    <div class="deck-dock" hidden>
      <div class="deck-berths" role="group" aria-label="选择泊位">
        ${berths.map(b=>`<button data-berth="${b.id}"><span>${b.number}</span><b>${b.name}</b><small>${b.role}</small></button>`).join('')}
      </div>
      <div class="deck-board">
        <button data-deck="launch" hidden>登机出击</button>
      </div>
    </div>
    <div class="deck-help"></div>`;
  station.append(stage);
  const find=q=>stage.querySelector(q),look=find('.deck-look'),pad=find('.deck-stick'),knob=find('.deck-stick i');
  const choices=stage.querySelectorAll('[data-berth]'),message=find('.deck-message');
  const walk=find('[data-deck=walk]'),launch=find('[data-deck=launch]'),help=find('.deck-help');
  const objective=find('.deck-top span');
  const player=arrival(),keys=new Set();
  const listen=(node,type,fn)=>node.addEventListener(type,fn,{signal});
  const panel=find('.deck-panel');
  let selected=byId(level.fighter),view,refit,child,inspect,stick,drag,near,exiting=false;
  let frameId,lastMs,timeSec=0,side=0,forward=0,outcome={status:'exit'};
  const active=()=>!child && !stage.inert && !signal.aborted && !!view;
  const reticle=find('.deck-reticle');
  const mouse=mountMouseLook(look,signal,(x,y)=>{
    if(!active() || inspect)return;
    const [dx,dy]=delta(x,y);
    turn(dx*.0025,dy*.0025);
  },()=>{
    clearInput();
    reticle.hidden=!mouse.locked();
    updateHelp();
  });
  function clearInput(){
    keys.clear();drag=stick=lastMs=null;
    side=forward=0;knob.style.transform='';
  }
  function reset(){
    clearInput();
    mouse.release();
  }
  const leave=()=>{reset();if(!signal.aborted)finish(outcome);};
  const assistant=liftAssistant({host,stage,signal,game:guide,reset,onExit:leave});
  signal.addEventListener('abort',()=>{
    child?.abort();
    cancelAnimationFrame(frameId);
    view?.dispose();
    stage.remove();
  },{once:true});
  function refresh(){
    choices.forEach((button,i)=>button.setAttribute('aria-pressed',String(berths[i]===selected)));
    walk.hidden=!inspect;
    pad.hidden=!touch || !!inspect;
    exiting=!inspect && atRampExit(player);
    refit.show(inspect?selected:null);
    launch.hidden=!inspect && !exiting;
    launch.textContent=(exiting?'返回空间站':selected.name+' · 登机出击')+(touch?'':'　E');
    objective.textContent=level.rescued || outcome.status==='completed'?'白鹭号已靠港':'救援白鹭号';
    updateHelp();
  }
  function updateHelp(){
    help.textContent=mouse.locked()?(exiting?'E / F 离开机库':'WASD 行走　·　对准战机点击装配')+'　·　Esc 解锁鼠标':
      exiting?(touch?'点「返回空间站」离开机库':'按 E / F 离开机库'):
      inspect?(touch?'拖动环绕查看':'拖动环绕查看　·　按 Esc 继续行走'):
      (touch?'摇杆行走　·　拖动环视　·　点战机装配':
        'WASD 行走　·　'+(mouse.failed?'拖动环视':'点击空白处锁定鼠标')+'　·　点击战机或按 1 / 2 / 3 查看装配');
  }
  function select(b,focus){
    selected=b;host.selectFighter(b.id);
    if(focus){
      reset();
      inspect={angle:b===berths[2]?-.83:.85,height:6.4,focusSec:reduced.matches?null:timeSec};
    }
    message.hidden=true;
    refresh();
  }
  function resumeWalk(){
    reset();inspect=null;near=nearbyBerth(player);
    refresh();
  }
  function board(){
    if(!active() || !inspect)return;
    reset();assistant.hide();
    cancelAnimationFrame(frameId);
    const run=child=new AbortController();
    message.hidden=true;
    stage.hidden=true;
    const back=result=>{
      if(signal.aborted || run.signal.aborted)return;
      run.abort();child=null;
      if(outcome.status!=='completed')outcome=result;
      stage.hidden=false;
      reset();refresh();
      if(result.status==='error'){
        message.textContent='连接中断，请重新出击或返回空间站。';
        message.hidden=false;
      }
      station.focus({preventScroll:true});
      assistant.show();
      frameId=requestAnimationFrame(tick);
    };
    try{
      startGame({host:{...host,selectFighter:id=>select(byId(id),!!inspect && id!==selected.id),equip:view.equip,
        createBackdrop:(T,scene)=>combatOrbit(T,scene,selected,timeSec),
        drawSortie:(id,t)=>view.depart(timeSec,byId(id),t)},
        level:{fighter:selected.id,direct:true,loadout:refit.loadout(selected.id)},signal:run.signal,finish:back});
    }catch(error){
      console.error('雷霆战机',error);back({status:'error'});
    }
  }

  listen(find('[data-deck=leave]'),'click',leave);
  const interact=()=>exiting?leave():inspect?board():select(selected,true);
  listen(launch,'click',interact);
  listen(walk,'click',resumeWalk);
  choices.forEach((button,i)=>listen(button,'click',()=>select(berths[i],true)));
  station.addEventListener('cancel',event=>{
    if(child || stage.inert)return;
    event.preventDefault();event.stopImmediatePropagation();
    if(inspect)resumeWalk();else leave();
  },{capture:true,signal});
  listen(window,'blur',reset);
  listen(document,'visibilitychange',reset);
  listen(window,'keydown',e=>{
    if(!active() || e.ctrlKey || e.metaKey || e.altKey || e.isComposing)return;
    const code=e.code;
    if(['KeyE','KeyF'].includes(code)){
      e.preventDefault();
      if(!e.repeat)interact();
    }else if(/^Digit[123]$/.test(code)){
      e.preventDefault();
      if(!e.repeat)select(berths[Number(code.at(-1))-1],true);
    }else if(/^(Key[WASD]|Arrow(Up|Down|Left|Right)|Shift(Left|Right))$/.test(code)){
      e.preventDefault();
      if(inspect && code.startsWith('Key'))resumeWalk();
      keys.add(code);
    }
  });
  listen(window,'keyup',e=>keys.delete(e.code));
  function turn(dx,dy){
    if(inspect){
      inspect.angle+=dx;
      inspect.height=clamp(inspect.height+dy*8,3.5,15);
    }else{
      player.yawRad-=dx;
      player.pitchRad=clamp(player.pitchRad-dy,-1.35,1.3);
    }
  }
  const delta=(dx,dy)=>window.LakeOrientation.delta(dx,dy);
  function pick(e){
    const r=look.getBoundingClientRect();
    const [x,y]=delta(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2);
    return view.pick(x*2/look.clientWidth,-y*2/look.clientHeight);
  }
  listen(look,'pointerdown',e=>{
    if(!active() || e.button!==0 || drag)return;
    if(mouse.locked()){
      const b=view.pick(0,0);
      if(b)select(b,true);
      return;
    }
    look.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,distance:0};
  });
  listen(look,'pointermove',e=>{
    if(mouse.locked())return;
    if(!drag && e.pointerType==='mouse' && active()){
      look.classList.toggle('over-ship',!!pick(e));
      return;
    }
    if(e.pointerId!==drag?.id)return;
    const [dx,dy]=delta(e.clientX-drag.x,e.clientY-drag.y);
    drag.distance+=Math.hypot(dx,dy);
    drag.x=e.clientX;drag.y=e.clientY;
    turn(dx*4/look.clientWidth,dy*2.5/look.clientHeight);
  });
  listen(look,'pointerup',e=>{
    if(e.pointerId!==drag?.id || drag.distance>7)return;
    const b=pick(e);
    if(b && (!inspect || selected!==b))select(b,true);
    else if(!b && !inspect && e.pointerType==='mouse')mouse.request();
  });
  listen(look,'lostpointercapture',()=>{drag=null;});
  listen(pad,'pointerdown',e=>{
    if(stick || !active())return;
    pad.setPointerCapture(e.pointerId);
    stick={id:e.pointerId,x:e.clientX,y:e.clientY};
  });
  listen(pad,'pointermove',e=>{
    if(e.pointerId!==stick?.id)return;
    const [x,y]=delta(e.clientX-stick.x,e.clientY-stick.y),r=Math.max(32,Math.hypot(x,y));
    side=x/r;forward=-y/r;
    knob.style.transform='translate('+side*27+'px,'+(-forward*27)+'px)';
  });
  listen(pad,'lostpointercapture',()=>{stick=null;side=forward=0;knob.style.transform='';});
  function tick(nowMs){
    if(signal.aborted || child)return;
    if(active() && !document.hidden){
      const dt=lastMs==null?0:clamp((nowMs-lastMs)/1000,0,.15);
      timeSec+=dt;
      turn((keys.has('ArrowRight')-keys.has('ArrowLeft'))*dt*1.6,
        (keys.has('ArrowDown')-keys.has('ArrowUp'))*dt*1.2);
      if(!inspect){
        walkHangar(player,side+keys.has('KeyD')-keys.has('KeyA'),forward+keys.has('KeyW')-keys.has('KeyS'),
          dt,keys.has('ShiftLeft')||keys.has('ShiftRight'));
        const b=nearbyBerth(player);
        if(b && near!==b)select(b,false);
        near=b;
        if(atRampExit(player)!==exiting)refresh();
      }
      try{
        if(inspect){
          inspect.right=1-panel.offsetLeft/stage.clientWidth;
          inspect.bottom=1-panel.offsetTop/stage.clientHeight;
        }
        view.visit(timeSec,selected,player,inspect,stage.clientWidth/stage.clientHeight);
      }catch(error){
        console.error('战机库绘制失败',error);finish({status:'error'});return;
      }
    }
    lastMs=nowMs;
    frameId=requestAnimationFrame(tick);
  }
  station.focus({preventScroll:true});
  Promise.all([import('./hangar-view.js'),import('./hangar-panel.js')]).then(([{createHangarView},{mountPanel}])=>{
    if(signal.aborted)return;
    view=createHangarView(host.drawHangar);
    refit=mountPanel(panel,view,signal);
    message.hidden=true;find('.deck-dock').hidden=false;
    refresh();assistant.show();
    frameId=requestAnimationFrame(tick);
  }).catch(error=>{
    if(signal.aborted)return;
    console.warn('战机库加载失败',error);
    message.textContent='战机库加载失败，请返回空间站重试。';
  });
}
