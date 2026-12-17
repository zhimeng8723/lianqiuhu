import {landmarkGuide,mountGameAssistant} from '../../game-assistant/index.js';
import {fighters,launchSec} from './wing-flight.js';
import {launchSound} from './sound.js?v=hangar-1';

const guide=landmarkGuide('thunder-wing','雷霆战机','返回战机库',
  '在机旁面板装配零件后登机。移动战机避开弹幕，穿过残骸带时留出换道空间，护送白鹭号回到空间站。');

// The cabinet already ships the complete GK2026 Thunder Wing build. Keep
// station-only navigation inside this frame so arcade visits are unaffected.
const gameUrl=new URL('./thunder-wing/index.html',import.meta.url);

// The cabinet's own launch handler starts the simulation immediately. Hold it
// until the last frame so the pilot never loses control time during the shot.
export function installSortie(frame,surface,host,signal){
  const doc=frame.contentDocument,app=doc.getElementById('app'),preview=doc.getElementById('preview3d');
  const choice=()=>fighters.find(item=>item.id===preview.dataset.plane);
  const observer=new MutationObserver(()=>{
    const selected=choice();
    if(!selected || signal.aborted)return;
    host.selectFighter(selected.id);
    if(preview.dataset.loadout)host.equip(selected.id,JSON.parse(preview.dataset.loadout));
  });
  observer.observe(preview,{attributes:true,attributeFilter:['data-plane','data-loadout']});
  const overlay=surface.querySelector('.wing-launch'),caption=overlay.querySelector('strong');
  const skip=overlay.querySelector('button');
  let active=null;
  function release(run){
    active=null;
    cancelAnimationFrame(run.frameId);
    run.audio?.stop();
    app.inert=false;
  }
  function finish(run){
    if(!run || run!==active || signal.aborted)return;
    release(run);
    surface.classList.remove('departing');
    overlay.hidden=true;
    frame.inert=false;frame.focus();
    run.start();
    frame.classList.add('in-flight');
  }
  function depart(start){
    if(signal.aborted || active)return;
    const selected=choice();
    if(!selected)return start();
    const run=active={start};
    frame.inert=true;app.inert=true;overlay.hidden=false;
    frame.classList.remove('in-flight');
    caption.textContent=selected.name+'　/　准备出舱';
    skip.focus({preventScroll:true});
    const reduced=doc.documentElement.classList.contains('reduced-motion');
    let lastMs,elapsed=0;
    function step(nowMs){
      if(active!==run)return;
      if(!surface.inert && !document.hidden){
        if(lastMs!=null)elapsed+=Math.min(.25,(nowMs-lastMs)/1000);
        const done=elapsed>=(reduced ? .85 : launchSec);
        try{
          run.audio?.update(elapsed);
          const phase=host.drawSortie(selected.id,reduced || done?launchSec:elapsed);
          if(phase!==run.phase){
            run.phase=phase;
            caption.textContent=selected.name+'　/　'+phase;
          }
        }catch(error){
          console.warn('出舱镜头不可用',error);
          return finish(run);
        }
        if(done)return finish(run);
      }else run.audio?.stop();
      lastMs=nowMs;
      run.frameId=requestAnimationFrame(step);
    }
    try{
      host.equip(selected.id,JSON.parse(preview.dataset.loadout));
      if(!reduced)run.audio=launchSound(host.audioContext,host.sound);
      surface.classList.add('departing');
    }catch(error){
      console.warn('出舱场景不可用',error);
      return finish(run);
    }
    run.frameId=requestAnimationFrame(step);
  }
  for(const id of ['launch','again']){
    const button=doc.getElementById(id),start=button.onclick;
    button.onclick=event=>{
      if(button.disabled || active || signal.aborted)return;
      // Co-op owns its start time and reuses #again to return to the lobby.
      if(id==='again' && button.textContent!=='再次出击')return start.call(button,event);
      depart(()=>start.call(button,event));
    };
  }
  skip.addEventListener('click',()=>finish(active),{signal});
  const mute=()=>active?.audio?.stop();
  window.addEventListener('park-sound-change',mute,{signal});
  document.addEventListener('visibilitychange',mute,{signal});
  signal.addEventListener('abort',()=>{
    observer.disconnect();
    if(active)release(active);
  },{once:true});
}

function connectHangar(frame,signal,ready,leave,report){
  const doc=frame.contentDocument;
  const loader=doc?.getElementById('modelLoader');
  if(!loader)return false;
  const observer=new MutationObserver(check);
  const result=doc.getElementById('resultModal');
  function check(){
    if(signal.aborted || !loader.classList.contains('done'))return;
    observer.disconnect();
    const back=doc.getElementById('back');
    // The standalone handler calls history.back(), which would leave the park.
    back.onclick=leave;
    back.textContent='返回战机库';
    back.setAttribute('aria-label',back.textContent);
    back.style.cssText='display:flex;align-items:center;justify-content:center;gap:5px;width:auto;padding:0 10px;font-size:12px';
    for(const id of ['quit','toHangar']){
      const button=doc.getElementById(id),original=button.onclick;
      button.onclick=event=>{
        if(doc.getElementById('again').textContent==='返回联机大厅')original.call(button,event);
        else leave();
      };
    }
    // Keep Escape for the game's own pause menu and co-op lobby.
    doc.defaultView.addEventListener('keydown',event=>{
      if(event.code!=='Escape' || event.defaultPrevented || event.repeat)return;
      if(!doc.querySelector('#app.hangar-mode') || doc.querySelector('#coopLobby:not(.hidden)'))return;
      event.preventDefault();
      const info=doc.querySelector('#infoModal:not(.hidden)');
      if(info)info.classList.add('hidden');
      else leave();
    },{signal});
    const results=new MutationObserver(()=>{
      if(signal.aborted || result.classList.contains('hidden'))return;
      const win=doc.getElementById('resultEyebrow').textContent==='MISSION COMPLETE';
      result.querySelector('.result-score-caption').textContent=win?
        '白鹭号已靠港 · 09 号生态舱签收了种子':'白鹭号仍在等待 · 星槎将保持引航灯常亮';
      const digits=doc.getElementById('resultScore').textContent.replace(/\D/g,'');
      report(win,digits?Number(digits):undefined);
    });
    results.observe(result,{attributes:true,attributeFilter:['class']});
    signal.addEventListener('abort',()=>results.disconnect(),{once:true});
    ready();
  }
  signal.addEventListener('abort',()=>observer.disconnect(),{once:true});
  observer.observe(loader,{attributes:true,attributeFilter:['class']});
  check();
  return true;
}

function mountGame(surface,host,level,signal,ready,leave,report,fail){
  const {sound}=host;
  const frame=document.createElement('iframe'),url=new URL(gameUrl);
  frame.title='雷霆战机 · 星渊突围';
  frame.inert=true;
  url.searchParams.set('playloopSound',Number(sound.getEnabled()));
  url.searchParams.set('stationPlane',level.fighter);
  let backdrop;
  if(level.direct){
    url.searchParams.set('direct','1');
    // Same-origin only. Pass the current fit even if browser storage is disabled.
    frame.stationSortie={loadout:level.loadout,createBackdrop:host.createBackdrop &&
      ((T,scene)=>backdrop=host.createBackdrop(T,scene))};
  }
  frame.src=url.href;
  const sync=()=>frame.contentWindow?.postMessage({type:'lake:sound',enabled:sound.getEnabled()},url.origin);
  window.addEventListener('park-sound-change',sync,{signal});
  window.addEventListener('message',event=>{
    if(event.source!==frame.contentWindow || event.origin!==url.origin)return;
    const data=event.data;
    if(data?.type==='lake:game-sound' && typeof data.enabled==='boolean' && data.enabled!==sound.getEnabled())
      sound.setEnabled(data.enabled);
  },{signal});
  let connected=false;
  const timeout=setTimeout(fail,45000);
  signal.addEventListener('abort',()=>{
    clearTimeout(timeout);
    backdrop?.dispose();
    delete frame.stationSortie;
    // A direct sortie only created the battle context. Never request unused contexts on exit.
    if(connected){
      for(const canvas of frame.contentDocument?.querySelectorAll(level.direct?'#game':'#game,#preview3d,.thumb3d')??[]){
        canvas.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext();
      }
    }
    frame.remove();
  },{once:true});
  frame.addEventListener('error',fail,{signal});
  frame.addEventListener('load',()=>{
    if(!connectHangar(frame,signal,()=>{
      connected=true;
      clearTimeout(timeout);
      installSortie(frame,surface,host,signal);
      sync();
      ready();
      if(level.direct)frame.contentDocument.getElementById('launch').click();
      else {frame.inert=false;frame.focus();}
      mountGameAssistant({frame,playArea:surface,game:guide,sound,signal,onExit:leave,
        rotatesWithTour:true}).catch(error=>console.warn(error));
    },leave,report))fail();
  },{signal,once:true});
  surface.append(frame);
}

export function start({host,level,signal,finish}){
  signal.throwIfAborted();
  const modal=host.surface,surface=document.createElement('section');
  surface.className='wing-mission';
  surface.setAttribute('aria-label','雷霆战机 · 星渊突围');
  surface.innerHTML=`
    <div class="wing-loading" role="status">
      <span>${level.direct?'正在接入战机…':'正在连接整备台…'}</span>
      <button type="button" data-wing="return">返回战机库</button>
    </div>
    <button type="button" data-wing="portrait" hidden>返回战机库</button>
    <div class="wing-launch" hidden>
      <div><span>星槎空间站　/　战机库 01</span><strong role="status"></strong></div>
      <button type="button">跳过动画　›</button>
    </div>`;
  const loading=surface.querySelector('.wing-loading'),portrait=surface.querySelector('[data-wing=portrait]');
  let outcome={status:'exit'};
  const leave=()=>{if(!signal.aborted)finish(outcome);};
  function report(win,score){
    if(win || outcome.status!=='completed')outcome={status:win?'completed':'failed',score};
  }
  const back=loading.querySelector('[data-wing=return]');
  back.addEventListener('click',leave,{signal});
  portrait.addEventListener('click',leave,{signal});
  modal.addEventListener('cancel',event=>{
    event.preventDefault();event.stopImmediatePropagation();leave();
  },{capture:true,signal});
  modal.append(surface);
  back.focus({preventScroll:true});
  try{
    mountGame(surface,host,level,signal,()=>{
      loading.hidden=true;portrait.hidden=false;
    },leave,report,()=>{if(!signal.aborted)finish({status:'error'});});
  }finally{
    signal.addEventListener('abort',()=>surface.remove(),{once:true});
  }
}
