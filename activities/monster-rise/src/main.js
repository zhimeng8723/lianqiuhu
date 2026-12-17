import {createGame} from './engine.js';
import {Renderer} from './render.js';
import {Input} from './input.js';
import {AudioManager} from './audio.js';
import {UI} from './ui.js';
import {loadCampus,disposeCampus} from './campus-scene.js';

let stop=()=>{};
async function play({level,quality,viewDistance,campus,sound,audioContext,signal,finish}) {
  await loadCampus(level,signal);
  if(signal.aborted) {disposeCampus();return;}
  const canvas=document.getElementById('game'),game=createGame(),audio=new AudioManager();
  audio.hostSound=sound;
  if(audioContext)audio.unlock(audioContext);
  window.parent.addEventListener('park-sound-change',()=>audio.setEnabled(sound.getEnabled()),{signal});
  if(campus)document.documentElement.style.background=document.body.style.background='transparent';
  const render=new Renderer(canvas,game,quality,viewDistance,campus);
  document.getElementById('render-label').textContent=render.profile.label;
  let input,animation=0,assistantOpen=false;
  stop=()=>{
    cancelAnimationFrame(animation);
    input?.clear();audio.setActive(false);
    if(audio.context!==audioContext)audio.context?.close().catch(()=>{});
    if(document.pointerLockElement===canvas)document.exitPointerLock();
    render.dispose();
    disposeCampus();
  };
  canvas.addEventListener('webglcontextlost',()=>{if(!signal.aborted)finish({status:'error'});},{signal});
  const gesture=()=>audio.unlock();
  function command(action) {
    input.clear();game.dispatch(action);input.syncPointerLock();render.resetPresentation();
  }
  const actions={
    pause:()=>command('pause'),
    resume(){gesture();command('resume');input.requestPointerLock();},
    restart(){gesture();command({type:'restart',seed:game.state.seed+1});render.reset();input.requestPointerLock();},
    choose(id){gesture();command({type:'chooseUpgrade',id});input.requestPointerLock();},
    activateSkill(id){gesture();return game.dispatch({type:'activateSkill',id});}
  };
  input=new Input(canvas,{
    active:()=>!assistantOpen && game.state.status==='playing',
    lockAllowed:()=>!assistantOpen && ['playing','evolving','dying'].includes(game.state.status),
    gesture,pause:()=>game.state.status==='paused'?actions.resume():actions.pause(),
    drag:(dx,dy)=>render.rig.drag(dx,dy,game.state.time),activateSkill:actions.activateSkill,
    hasActiveSkills:()=>!!(game.state.player.upgrades.heal||game.state.player.upgrades.shield)
  });
  const ui=new UI(game,render,audio,actions);
  const suspend=()=>{command('pause');audio.setActive(false);};
  window.addEventListener('blur',suspend,{signal});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend();},{signal});
  document.getElementById('loading').hidden=true;
  ui.update(0);
  ui.arrivalTarget=ui.guide.selectTarget(game);
  command('start');
  ui.update(0);
  let last=performance.now(),accumulator=0,previousStatus=game.state.status;
  animation=requestAnimationFrame(frame);
  function frame(now) {
    const frameInterval=Math.max(0,(now-last)/1000),dt=Math.min(.1,frameInterval);
    last=now;
    if(document.hidden||assistantOpen){accumulator=0;animation=requestAnimationFrame(frame);return;}
    accumulator+=render.impactStop.advance(dt,game.state.status==='playing');
    let steps=0,simulatedDt=0;
    const events=[];
    while(accumulator>=1/60&&steps<6){
      const active=['playing','evolving','dying','celebrating'].includes(game.state.status);render.presentation.capture(game.state.player);game.step(1/60,input.read(render.rig.yaw));accumulator-=1/60;steps++;if(active)simulatedDt+=1/60;
      const contacts=game.consumeEvents();events.push(...contacts);const impact=render.impactStop.observe(contacts,game.state.status==='playing');
      if(impact){render.rig.kick(impact.dx,impact.dz,impact.strength);render.presentation.reset(game.state.player);accumulator=0;break;}
    }
    if(steps===6)accumulator=0;
    if(previousStatus!==game.state.status){input.clear();input.syncPointerLock();render.resetPresentation();previousStatus=game.state.status;}
    audio.setActive(['playing','evolving','dying','celebrating'].includes(game.state.status));
    events.push(...game.consumeEvents());
    if(events.some(e=>e.type==='respawn')) input.clear();
    render.handle(events);audio.handle(events);ui.handle(events);audio.update(dt,game.state.threat);
    render.frame(dt,now/1000,render.impactStop.remaining>0?1:accumulator*60,frameInterval,simulatedDt);
    ui.update(dt);
    animation=requestAnimationFrame(frame);
  }
  return {
    result:()=>['won','lost'].includes(game.state.status) ? {status:'completed',score:game.state.stats.value} : {status:'exit'},
    setAssistantOpen(open) {
      assistantOpen=open;input.clear();input.syncPointerLock();
      if(open) audio.setActive(false);
      else canvas.focus({preventScroll:true});
    }
  };
}
window.MonsterRise={play,stop:()=>stop()};
