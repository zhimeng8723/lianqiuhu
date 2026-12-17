import {mountAtlas} from './atlas.js';

const gear=`<svg viewBox="0 0 24 24" aria-hidden="true">
  <path d="M10 2h4l.6 2.4 1.8.8 2.2-1.3 2.8 2.9-1.3 2.1.7 1.7 2.2.5v3.2l-2.5.6-.8 1.7 1.2 2.1-2.6 2.6-2.2-1.3-1.7.6-.5 2.4h-4l-.6-2.5-1.7-.7-2.1 1.3-2.7-2.8 1.3-2.1-.7-1.7-2.4-.6v-3.6l2.4-.6.7-1.7-1.3-2.1 2.7-2.7 2.1 1.2 1.8-.7Z"/>
  <circle cx="12" cy="12" r="3.8"/></svg>`;

export function mountStationMenus({stage,host,signal,listen,watch,reset,leave}){
  const {surface:modal,sound,audioContext}=host;
  const settings=document.createElement('button');
  settings.dataset.action='settings';
  settings.setAttribute('aria-label','空间站设置');
  settings.title='设置 (Esc)';
  settings.innerHTML=gear;
  stage.append(settings);
  const shade=document.createElement('div');
  shade.className='station-overlay';
  shade.hidden=true;
  shade.innerHTML=`
    <section class="station-settings" role="dialog" aria-modal="true" aria-label="空间站设置" hidden>
      <h2>${gear}空间站设置</h2>
      <button data-action="music" role="switch" aria-label="音乐">音乐<span></span><i></i></button>
      <button data-action="return-base">返回发射舱<small>S1 发射场</small></button>
      <button data-action="resume">继续探索</button>
    </section>
    <section class="station-atlas" role="dialog" aria-modal="true" aria-label="空间站地图" hidden></section>`;
  modal.append(shade);
  const preferences=shade.querySelector('.station-settings'),atlas=shade.querySelector('.station-atlas');
  const music=shade.querySelector('[data-action=music]'),resume=shade.querySelector('[data-action=resume]');
  const map=mountAtlas(atlas,listen,close,signal);
  const active=()=>stage.classList.contains('on-station') && !stage.inert;
  function syncMusic(){
    const enabled=sound.getEnabled();
    music.setAttribute('aria-checked',String(enabled));
    music.querySelector('span').textContent=enabled?'已开启':'已关闭';
  }
  function open(panel){
    if(!active())return;
    reset();
    modal.classList.remove('lift-clean');
    stage.inert=true;
    shade.hidden=panel.hidden=false;
    if(panel===atlas)map.show(watch.player,watch.mapYaw);
    else{
      syncMusic();
      resume.focus({preventScroll:true});
    }
  }
  function close(){
    map.hide();
    preferences.hidden=atlas.hidden=shade.hidden=true;
    stage.inert=false;
    reset();
    modal.focus({preventScroll:true});
  }
  function openSettings(){open(preferences);}
  function escape(event){
    if(shade.hidden && !active())return;
    event.preventDefault();
    event.stopImmediatePropagation();
    if(event.repeat)return;
    if(!shade.hidden)close();
    else if(watch.choosing())reset();
    else openSettings();
  }
  listen(settings,'click',openSettings);
  listen(stage.querySelector('[data-action=map]'),'click',()=>open(atlas));
  listen(resume,'click',close);
  listen(shade,'click',e=>{if(e.target===shade)close();});
  listen(shade.querySelector('[data-action=return-base]'),'click',leave);
  listen(music,'click',()=>{
    const enabled=!sound.getEnabled();
    if(enabled)audioContext?.resume().catch(()=>{});
    sound.setEnabled(enabled);
    syncMusic();
  });
  listen(window,'park-sound-change',syncMusic);
  // Intercept the host dialog's native cancel only during station exploration.
  // The ascent, assistant and hangar keep their own Escape handling.
  modal.addEventListener('cancel',escape,{capture:true,signal});
  listen(window,'keydown',event=>{
    if(event.defaultPrevented || event.ctrlKey || event.altKey || event.metaKey || event.isComposing)return;
    if(event.code==='Escape')return escape(event);
    if(event.code!=='KeyM' || (atlas.hidden && !active()))return;
    event.preventDefault();
    if(!event.repeat){
      if(atlas.hidden)open(atlas);
      else close();
    }
  });
  signal.addEventListener('abort',()=>shade.remove(),{once:true});
  return {openSettings,get open(){return !shade.hidden;}};
}
