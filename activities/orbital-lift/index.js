import {journey,durationSec,ease,clamp,rendezvousSec,lockedSec} from './flight.js?v=drive-1';
import {ridePose,campusCamera} from './tracking.js?v=terminal-1';
import {createClimber} from './climber.js?v=atlas-1';
import {createClouds} from './clouds.js?v=drive-1';
import {createPlanet} from './planet.js?v=deck-1';
import {createSound} from './sound.js?v=hangar-1';
import {mountWatch} from './watch-panel.js?v=atlas-1';
import {dragPitch} from './mouse-look.js';
import {mountStationMenus} from './station-menus.js';
import {mountTerminalView} from './terminal-view.js';
import {start as startMission} from './hangar.js';
import {transferSec,panorama} from './watch.js';
import {landmarkGuide} from '../../game-assistant/index.js';
import {liftAssistant} from './assistant.js';
import {mountAscentVideo} from './ascent-video.js';

const guide=landmarkGuide('orbital-lift','太空电梯','返回发射场',
  '拖动画面环视，空格暂停或继续，点「跳过」直达电梯到达厅。点小地图或按 M 查看全站和各层路线，点齿轮或按 Esc 可切换音乐、返回发射舱。用 WASD 或摇杆沿橙线前往 01 出发厅，也可按 B 直达战机库。蓝线通往中央竖井，R / Q 或上浮、下潜按钮切换高度，空格或「制动」停下。按 T 切换固定舱段，按 G 前往观景舱。按 V 或点「舱外全景」查看各区，拖动环视，数字键 1–6 切换视角。');

function makeStage(level) {
  const stage=document.createElement('section');
  stage.className='lift';
  stage.innerHTML=`
    <div class="lift-view">
      <canvas class="lift-cloud"></canvas><canvas class="lift-earth"></canvas><canvas class="lift-car"></canvas>
      <div class="lift-shade"></div><div class="lift-transfer"></div>
    </div>
    <header>太空电梯</header>
    <footer>
      <div class="lift-readout"><strong></strong><span></span></div>
      <button data-action="skip" title="直接到达空间站">跳过</button>
      <input type="range" min="0" max="${durationSec}" step=".01" value="0" aria-label="升空进度">
    </footer>`;
  return stage;
}

export function start({host,level,signal,finish}) {
  signal.throwIfAborted();
  const modal=host.surface,stage=makeStage(level);
  const find=query=>stage.querySelector(query);
  modal.append(stage);
  let frameId=0,drag=null,paused=false,timeSec=0,lastMs=null;
  let yawRad=0,pitchRad=0,goalYaw=0,goalPitch=0;
  const keys=new Set(),resources=[];
  const listen=(node,type,fn)=>node.addEventListener(type,fn,{signal});
  const watch=mountWatch(stage,listen,keys,signal,openMission,()=>menus.openSettings()),transfer=find('.lift-transfer');
  let aboard=false,mission=null;
  let film;
  const reset=()=>{drag=null;lastMs=null;watch.reset();film?.pause();};
  const leave=()=>finish({status:timeSec>=durationSec?'completed':'exit'});
  const menus=mountStationMenus({stage,host,signal,listen,watch,reset,leave});
  const assistant=liftAssistant({host,signal,stage,game:guide,reset,onExit:leave});
  function handover(active){
    aboard=active;
    watch.enter(active);
    reset();
    travel.hidden=active;
    modal.querySelector('#lift-back').hidden=active;
    paused=false;
    if(active){
      film?.stop();
      modal.classList.remove('lift-clean');
      modal.focus({preventScroll:true});
    }
    modal.querySelector('#lift-back').title=active?'返回发射场':'返回发射场 (Esc)';
  }
  signal.addEventListener('abort',()=>{
    mission?.abort();
    modal.querySelector('#lift-back').hidden=false;
    cancelAnimationFrame(frameId);reset();
    stage.remove();modal.classList.remove('lift-clean');
    for(const resource of resources.reverse())resource.dispose();
  },{once:true});
  const view=find('.lift-view'),campus=host.mountCampusView(view);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mobile=matchMedia('(pointer:coarse)').matches;
  if(mobile && !reduced){
    film=mountAscentVideo(view,transferSec);
    resources.push(film);
  }
  const terminal=mountTerminalView(stage,watch,listen,mobile);
  const progress=find('input'),readout=find('strong');
  const label=find('.lift-readout span'),travel=find('[data-action="skip"]');
  const mix=createSound(host.audioContext,host.sound,signal);
  function openMission(){
    if(!aboard || mission || stage.inert || signal.aborted)return;
    assistant.hide();
    const run=mission=new AbortController();
    cancelAnimationFrame(frameId);
    reset();
    mix(timeSec,false);
    stage.inert=true;
    run.signal.addEventListener('abort',()=>{
      stage.inert=false;
    },{once:true});
    const finishMission=result=>{
      if(run.signal.aborted || signal.aborted)return;
      run.abort();
      mission=null;
      if(result.status==='completed')watch.player.systems.rescued=true;
      reset();
      modal.focus({preventScroll:true});
      assistant.show();
      frameId=requestAnimationFrame(render);
    };
    try{
      const systems=watch.player.systems;
      startMission({host:{...host,drawHangar:(scene,camera)=>climber.drawHangar(scene,camera,carWidth,carHeight),
        selectFighter:id=>{systems.fighter=id;}},
        level:{rescued:systems.rescued,fighter:systems.fighter},signal:run.signal,finish:finishMission});
    }catch(error){
      console.error('战机库',error);
      finishMission({status:'error'});
    }
  }
  // Render the dock while decoding. Allow playback without audio on slow links.
  let waitingForCue=!!mix.ready && host.sound.getEnabled();
  let waitUntilMs;
  mix.ready?.then(()=>{if(waitingForCue){waitingForCue=false;lastMs=null;}});
  const fail=error=>{
    if(signal.aborted)return;
    console.error('S1 轨道站',error);
    finish({status:'error'});
  };
  const cloud=find('.lift-cloud'),earth=find('.lift-earth'),car=find('.lift-car');
  for(const canvas of [cloud,earth,car])listen(canvas,'webglcontextlost',fail);
  function layer(canvas,create){
    const gl=canvas.getContext('webgl2',{alpha:canvas===cloud,premultipliedAlpha:false,depth:false,antialias:false});
    if(!gl)throw new Error('WebGL 2 unavailable');
    resources.push({dispose:()=>gl.getExtension('WEBGL_lose_context')?.loseContext()});
    const renderer=create(gl);
    resources.push(renderer);
    return renderer;
  }
  let dirty=true;
  let clouds=film?null:layer(cloud,createClouds);
  const planet=layer(earth,gl=>createPlanet(gl,()=>{dirty=true;},fail));
  const climber=createClimber(car);
  resources.push(climber);
  function resize(canvas,w,h,pixels) {
    const scale=Math.min(devicePixelRatio,Math.sqrt(pixels/(w*h)));
    const width=Math.max(1,Math.round(w*scale)),height=Math.max(1,Math.round(h*scale));
    if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;}
  }
  let width,height,carWidth,carHeight;
  function layout(){
    dirty=true;
    width=view.clientWidth;height=view.clientHeight;
    resize(cloud,width,height,mobile?410000:1040000);
    resize(earth,width,height,mobile?1050000:2800000);
    const scale=Math.min(devicePixelRatio,Math.sqrt((mobile?1050000:3000000)/(width*height)));
    carWidth=Math.round(width*scale);carHeight=Math.round(height*scale);
  }
  layout();listen(window,'resize',layout);
  const clean=()=>{drag=null;watch.clearInput();modal.classList.toggle('lift-clean');};
  listen(travel,'click',()=>{
    timeSec=durationSec;
    handover(true);
    dirty=true;
  });
  listen(progress,'input',()=>{
    if(aboard)handover(false);
    timeSec=Number(progress.value);lastMs=null;dirty=true;
    if(!goalYaw && !goalPitch)film?.seek(timeSec);
  });
  listen(window,'blur',reset);
  listen(document,'visibilitychange',reset);
  listen(window,'keydown',e=>{
    if(stage.inert||e.defaultPrevented||e.ctrlKey||e.altKey||e.metaKey||e.isComposing)return;
    if(e.code==='KeyH'&&!e.repeat)clean();
    if(e.target===progress&&e.code.startsWith('Arrow'))return;
    if(aboard){
      if(['KeyF','KeyE','KeyG','KeyT','KeyB','KeyV','Space'].includes(e.code) || /^Digit[0-9]$/.test(e.code)){
        e.preventDefault();
        if(!e.repeat){
          if(watch.player.exterior && e.code.startsWith('Digit'))terminal.select(Number(e.code.at(-1))-1);
          else watch.use(e.code);
        }
      }else if(e.code.startsWith('Arrow') || ['KeyW','KeyA','KeyS','KeyD','KeyR','KeyQ','ShiftLeft','ShiftRight'].includes(e.code)){
        e.preventDefault();
        keys.add(e.code);
      }
      return;
    }
    if(e.code==='Space' && e.target!==travel){
      e.preventDefault();
      if(!e.repeat){paused=!paused;dirty=true;reset();}
    }
    if(e.code.startsWith('Arrow')){e.preventDefault();film?.stop();keys.add(e.code);}
  });
  listen(window,'keyup',e=>keys.delete(e.code));
  listen(view,'pointerdown',e=>{
    if(aboard)return watch.lookDown(e);
    if(e.button!==0||drag)return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw:goalYaw,pitch:goalPitch};
    view.setPointerCapture(e.pointerId);
  });
  listen(view,'pointermove',e=>{
    if(aboard)return watch.lookMove(e);
    if(e.pointerId!==drag?.id)return;
    if(mobile && Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6)return;
    film?.stop();
    dirty=true;
    const [dx,dy]=window.LakeOrientation.delta(e.clientX-drag.x,e.clientY-drag.y);
    goalYaw=drag.yaw-dx*3.3/width;
    goalPitch=dragPitch(drag.pitch,dy*1.8/height,e.pointerType);
  });
  listen(view,'pointerup',e=>{
    if(aboard){
      if(modal.classList.contains('lift-clean')){clean();watch.clearDrag();}
      else watch.lookUp(e);
      return;
    }
    if(e.pointerId!==drag?.id)return;
    if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6 && modal.classList.contains('lift-clean'))clean();
    drag=null;
  });
  listen(view,'lostpointercapture',()=>{drag=null;watch.clearDrag();});

  function render(nowMs) {
    try{
      // Keep the independent station music running while the map or settings
      // holds the current pose, including mid-transfer and mid-jump.
      if(menus.open){
        lastMs=null;
        frameId=requestAnimationFrame(render);
        return;
      }
      if(waitingForCue){
        if(timeSec>0 || !host.sound.getEnabled() || nowMs>=waitUntilMs)waitingForCue=false;
        else if(waitUntilMs!==undefined){
          frameId=requestAnimationFrame(render);
          return;
        }
        lastMs=null;
      }
      const dt=lastMs===null?0:clamp((nowMs-lastMs)/1000,0,.25);
      lastMs=nowMs;
      const playing=!paused&&!stage.inert&&!document.hidden;
      const movie=film?.update(dt,playing&&!waitingForCue);
      if(movie)timeSec=movie.sec;
      else if(playing)timeSec+=dt;
      if(!aboard && timeSec>=durationSec){
        timeSec=durationSec;
        handover(true);
      }
      const t=timeSec;
      if(!movie && !dirty && paused && !keys.size &&
          Math.abs(goalPitch-pitchRad)+Math.abs(goalYaw-yawRad)<.00001){
        frameId=requestAnimationFrame(render);
        return;
      }
      const draw=!movie || (!movie.visible && dirty);
      dirty=movie?!!movie.visible:!paused;
      const shot=journey(t);
      shot.reducedMotion=reduced;
      if(aboard && playing)watch.update(dt);
      transfer.style.opacity=aboard?(watch.player.passage?.fade??0):1-ease(.065,.65,Math.abs(t-transferSec));
      if(draw)drawScene(shot,dt,nowMs);
      mix(t,movie?movie.playing:playing);
      if(waitingForCue)waitUntilMs=performance.now()+5000;
      if(!aboard)updateReadout(shot);
      frameId=requestAnimationFrame(render);
    }catch(error){fail(error);}
  }
  function drawScene(shot,dt,nowMs){
    const t=shot.timeSec;
    if(aboard){
      shot.player=watch.player;
    }else{
      const arriving=ease(39,56,t),limit=.31+arriving*1.14;
      goalYaw+=dt*(keys.has('ArrowRight')-keys.has('ArrowLeft'));
      goalPitch+=dt*(keys.has('ArrowUp')-keys.has('ArrowDown'));
      goalPitch=clamp(goalPitch,-limit-arriving*.66,limit-arriving*.43);
      if(t<42)goalYaw=clamp(goalYaw,-.52,.52);
      else goalYaw=clamp(goalYaw,-Math.PI,Math.PI);
      const follow=1-Math.exp(-dt*8);
      yawRad+=(goalYaw-yawRad)*follow;pitchRad+=(goalPitch-pitchRad)*follow;
      shot.yawRad=yawRad;shot.pitchRad=pitchRad;
    }
    const aspect=carWidth/carHeight;
    const pose=shot.player?.exterior?panorama(shot.player,aspect):ridePose(shot,aspect);
    terminal.update(pose,width,height,t);
    shot.pose=pose;
    if(t<19)campus.draw(campusCamera(level.anchor,level.center,host.floor,shot,pose,aspect),nowMs);
    cloud.style.opacity=shot.cloud;earth.style.opacity=shot.planet;
    if(shot.cloud>0&&shot.planet<1){
      clouds??=layer(cloud,createClouds);
      clouds.draw(shot);
    }
    if(shot.planet>0)planet.draw(shot);
    climber.draw(shot,carWidth,carHeight,pose);
  }
  function updateReadout(shot){
    const t=shot.timeSec;
    readout.textContent=shot.altitudeKm<1?Math.round(shot.altitudeKm*1000)+' m':
      (shot.altitudeKm<100?shot.altitudeKm.toFixed(1):Math.round(shot.altitudeKm).toLocaleString('en-US'))+' km';
    if(t>=rendezvousSec && t<lockedSec){
      const gap=shot.stationDistanceM;
      readout.textContent=gap>=10 ? Math.round(gap)+' m' : gap.toFixed(2)+' m';
      label.textContent='接驳距离 · '+shot.phase;
    }else label.textContent=t>=transferSec?'星槎空间站 · S1 电梯到达厅':shot.phase;
    if(t>=2 && t<18)label.textContent+=' · '+Math.round(shot.speedMps)+' m/s';
    if(paused)label.textContent+=' · 已暂停';
    progress.value=t;
    progress.style.setProperty('--travel',t/durationSec*100+'%');
  }
  frameId=requestAnimationFrame(render);
  assistant.show();
  return {leave};
}
