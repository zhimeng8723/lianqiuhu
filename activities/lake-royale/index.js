import {readCampusData} from '../monster-rise/src/campus-data.js';
import {installCampus} from '../monster-rise/src/campus-world.js';
import {landmarkGuide,mountGameAssistant} from '../../game-assistant/index.js?v=virtual-trials-1';
import {createArena} from './arena.js';
import {createView} from './view.js';
import {mountNavigation,navigationMarkup} from './navigation.js';
import {renderProfile} from './render-budget.js';
import {selectSpectator,spectatorTargets} from './spectating.js';
import {bindInput} from './input.js';
import {mountTouchSettings} from './touch-settings.js';
import {mountInventory} from './inventory.js';
import {RoyaleMatch} from './match.js';
import {RoomDirectory} from './directory.js';
import {MAX_PLAYERS,STEP_MS} from './rules.js';
import {ABOARD,BOARD_TICK,GLIDING,GROUND,WAITING} from './flight.js';
import {autoPickup,nearbyItems} from './loot.js';
import {battleHudMarkup,mountBattleHud} from './hud.js';
import {weapons} from './rifle.js';
import {createCfAudio} from '../cf-trial/audio.js';
import {createShotHud} from '../cf-trial/shot-hud.js';
import {createSoundFeedback} from './sound-feedback.js';
import {createFootsteps} from './footsteps.js';

const guide=landmarkGuide('lake-royale','吃鸡生存赛','返回临轨广场',
  '创建房间邀请好友，或从房间列表加入。预热 10 秒后登机。点小地图或按 M 展开地图，标记落点并查看最近飞越时间。按空格或点跳伞离机。落地后按 V 或点自动跑持续前进，手动移动即停止。WASD 或摇杆可在水中游泳，靠岸时用空格或上岸按钮攀上低岸。靠近物资/盒子可点选，E 快捡，F 一键拾取，Tab/B 打开背包。点快捷栏或按 G 拿起手雷、按 T 拿起烟雾弹，再按开火投掷。点医疗包或按 H 治疗。');

const arenaCache=new WeakMap();

export function start({host,level,signal,finish}) {
  // Local rematches share the host and cached arena but own a fresh frame loop,
  // input listeners, WebGL context and audio lifetime.
  let round,game;
  function launch(solo) {
    if(signal.aborted) return;
    round?.abort();
    round=new AbortController();
    game=mountRound({host,level,signal:round.signal,finish,solo,replay:()=>launch(true)});
  }
  signal.addEventListener('abort',()=>round?.abort(),{once:true});
  launch(false);
  return {leave:()=>game?.leave(),get closed(){return game?.closed;}};
}

function mountRound({host,level,signal,finish,solo,replay}) {
  const root=document.createElement('section');
  root.className='lr-stage';
  root.innerHTML=`
    <canvas class="lr-field" tabindex="-1" aria-label="练秋湖园区三维赛场"></canvas>
    <span class="lr-stats" hidden></span>
    <div class="lr-shot-hud" aria-hidden="true">
      <div class="cf-muzzle-glow"></div>
      <div class="cf-scope" hidden></div>
      <div class="cf-crosshair" hidden><i></i><i></i><i></i><i></i><b></b></div>
      <div class="cf-hitmarker" hidden><i></i><i></i><i></i><i></i></div>
      <div class="lr-incoming" hidden></div>
    </div>
    <section class="lr-panel">
      <div class="lr-kicker">练秋湖 <b>生存赛</b><span class="lr-quality"></span></div>
      <h2>吃鸡生存赛</h2>
      <p class="lr-rules">40 人单排 · 全园跳伞 · 六轮缩圈</p>
      <div class="lr-room" hidden><span>房间号</span> <strong class="lr-room-code"></strong>
        <button class="lr-copy" type="button" hidden>复制</button></div>
      <div class="lr-roster" aria-label="大厅选手" hidden></div>
      <p class="lr-status" role="status">正在载入练秋湖地图…</p>
      <section class="lr-directory" aria-label="房间列表" hidden>
        <header><strong>房间列表</strong><button class="lr-refresh" type="button">刷新</button></header>
        <div class="lr-room-list" aria-live="polite"></div>
      </section>
      <div class="lr-actions"><button class="lr-action" type="button" hidden></button>
        <button class="lr-replay" type="button" hidden>再来一局</button>
        <button class="lr-create" type="button" hidden>创建房间</button><button class="lr-practice" type="button" hidden>单人练习</button></div>
    </section>
    <button class="lr-touch-settings" type="button" aria-haspopup="dialog" aria-expanded="false" aria-controls="lr-controls" hidden>触屏设置</button>
    ${battleHudMarkup}
    ${navigationMarkup}
    <button class="lr-run" type="button" aria-label="自动跑" aria-pressed="false" aria-keyshortcuts="V" hidden>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 7-7 7 7M5 19l7-7 7 7"/></svg>
      <span>自动跑</span><kbd>V</kbd>
    </button>
    <p class="lr-sync-notice" role="status" hidden></p>
    <div class="lr-elimination" role="status" hidden><strong>你已被淘汰</strong><span></span></div>
    <nav class="lr-spectator" aria-label="切换观战选手" hidden>
      <button type="button" aria-label="上一位选手" title="上一位（←）">←</button>
      <span aria-live="polite"></span>
      <button type="button" aria-label="下一位选手" title="下一位（→）">→</button>
      <button class="lr-replay" type="button" hidden>再来一局</button>
    </nav>
    <button class="lr-jump" type="button" hidden>跳伞</button>
    <section class="lr-nearby" aria-label="附近物资" hidden>
      <header><strong>附近物资</strong><button class="lr-loot-all" type="button">一键拾取 <kbd>F</kbd></button></header><div class="lr-pickup-list"></div>
    </section>
    <div class="lr-pad" hidden>
      <div class="lr-stick" aria-label="移动摇杆"><i></i></div>
      <button class="lr-fire" type="button">开火</button>
      <div class="lr-battle-controls">
        <button class="lr-aim" type="button" aria-pressed="false">瞄准</button>
        <button class="lr-hop" type="button">跳跃</button>
        <button class="lr-reload" type="button">换弹</button>
      </div>
    </div>
    <div class="lr-controls-overlay" hidden>
      <section id="lr-controls" role="dialog" aria-modal="true" aria-labelledby="lr-controls-title">
        <header><h3 id="lr-controls-title">触屏设置</h3><button class="lr-controls-close" type="button">完成</button></header>
        <label class="lr-control-range" for="lr-look-sensitivity">转向灵敏度 <output for="lr-look-sensitivity" aria-hidden="true"></output>
          <input id="lr-look-sensitivity" name="look" type="range"></label>
        <label class="lr-control-range" for="lr-ads-sensitivity">瞄准灵敏度 <output for="lr-ads-sensitivity" aria-hidden="true"></output>
          <input id="lr-ads-sensitivity" name="ads" type="range"></label>
        <label class="lr-control-range" for="lr-fire-size">开火按钮大小 <output for="lr-fire-size" aria-hidden="true"></output>
          <input id="lr-fire-size" name="fireSize" type="range"></label>
        <fieldset class="lr-fire-position"><legend>开火按钮位置</legend>
          <label><input name="firePosition" type="radio" value="corner">右下</label>
          <label><input name="firePosition" type="radio" value="raised">右侧偏上</label>
        </fieldset>
      </section>
    </div>
    <div class="lr-inventory-overlay" hidden>
      <section id="lr-inventory" role="dialog" aria-modal="true" aria-labelledby="lr-inventory-title">
        <header><h3 id="lr-inventory-title">背包</h3>
          <label class="lr-auto"><input type="checkbox" checked> 自动拾取</label>
          <button class="lr-inventory-close" type="button" aria-label="关闭背包">关闭</button></header>
        <div class="lr-bag-grid">
          <section class="lr-bag-section"><h4>已装备</h4>
            <div class="lr-inventory-armor"></div>
            <div class="lr-inventory-slots"><button class="lr-inventory-slot" type="button"></button>
              <button class="lr-inventory-slot" type="button"></button></div>
          </section>
          <section class="lr-bag-section"><h4>随身物资</h4>
            <div class="lr-storage"><progress aria-label="背包容量"></progress><span></span></div>
            <div class="lr-supplies">
              <button type="button"></button><button type="button"></button><button type="button"></button>
              <button type="button"></button><button type="button"></button><button type="button"></button>
            </div>
          </section>
          <section class="lr-bag-section"><div class="lr-bag-nearby-head"><h4>附近物资 / 盒子</h4><button class="lr-loot-all" type="button">一键拾取</button></div><div class="lr-pickup-list"></div></section>
        </div>
        <div class="lr-item-actions" hidden>
          <strong></strong>
          <button class="lr-inventory-equip" type="button" hidden>装备</button>
          <button class="lr-inventory-heal" type="button" hidden>使用</button>
          <label>数量 <input type="number" inputmode="numeric" min="1" step="1" value="1"></label>
          <button class="lr-inventory-drop" type="button">丢弃</button>
        </div>
      </section>
    </div>`;
  const style=document.createElement('link');
  style.rel='stylesheet'; style.href=new URL('./style.css?v=lake-compass-1',import.meta.url).href;
  document.head.append(style);
  const loading=host.surface.querySelector('#royale-loading');
  loading.hidden=true; host.surface.append(root);
  const el=selector=>root.querySelector(selector), canvas=el('.lr-field'), panel=el('.lr-panel'), action=el('.lr-action');
  const practice=el('.lr-practice'), roster=el('.lr-roster'), map=el('.lr-map-toggle'), hud=mountBattleHud(root);
  const run=el('.lr-run'), chart=el('.lr-chart'), radar=el('.lr-radar'), closeMap=el('.lr-map-close');
  const create=el('.lr-create'), directoryPanel=el('.lr-directory'), roomList=el('.lr-room-list'), refresh=el('.lr-refresh');
  const roomInfo=el('.lr-room'), roomCode=el('.lr-room-code'), copy=el('.lr-copy');
  const pad=el('.lr-pad'), fire=el('.lr-fire'), aim=el('.lr-aim');
  const coarse=matchMedia('(pointer:coarse)');
  const controls=bindInput(root,signal,{coarse,touchSensitivity:aim=>touchSettings.sensitivity(aim),onThrowableChange:syncThrowableControls});
  const jump=el('.lr-jump'), hop=el('.lr-hop'), syncNotice=el('.lr-sync-notice');
  const elimination=el('.lr-elimination');
  const spectatorBar=el('.lr-spectator'), spectatorLabel=spectatorBar.querySelector('span');
  const [previousTarget,nextTarget]=spectatorBar.querySelectorAll('button');
  const replays=root.querySelectorAll('.lr-replay');
  for(const button of replays) button.addEventListener('click',()=>{
    if(match?.localSimulation && (result || !lastState?.players[match.mine].hp)) replay();
  },{signal});
  let targets=[], spectator=-1;
  let eliminationTimer, resultTimer;
  const audio=createCfAudio(host.sound,null,signal), shotHud=createShotHud(root);
  const footsteps=createFootsteps(host.sound,signal);
  const unlockAudio=()=>footsteps.unlock(audio.unlock());
  let arena,campusView,overviewFrame,view,navigation,match,soundFeedback,result,lastHealth=100,mode=false,assistantOpen=false,expanded=false;
  let lastState,lastSession,lastStage,lastNearby=[],nextAuto=0,survivedTicks=0;
  let directory, directoryTimer, directoryRequest, directoryClosing, choosing=false;
  window.addEventListener('park-sound-change',()=>{
    audio.syncEnabled(); footsteps.syncEnabled();
    if(match) unlockAudio();
  },{signal});
  const leave=()=>finish(result || {status:'exit'});
  const overlaysFree=()=>!assistantOpen && !expanded && !result;
  const gameplayAvailable=()=>overlaysFree() && match?.phase!=='migrating';
  function focusInput() {
    const playing=gameplayAvailable() && !inventory.open && !touchSettings.open;
    controls.activate(playing && mode);
    run.hidden=!playing || mode!=='ground' && mode!=='swim';
    spectatorBar.hidden=spectator<0 || !elimination.hidden || !gameplayAvailable() || inventory.open || touchSettings.open;
  }
  const syncInventory=()=>inventory.setAvailable(gameplayAvailable() && !touchSettings.open && mode==='ground');
  const showTouchSettings=()=>touchSettings.setAvailable(overlaysFree() && !inventory.open);
  const inventory=mountInventory(root,signal,{
    onToggle(open) {
      showTouchSettings(); focusInput();
      if(open) inventory.update(lastState.players[lastSession.mine],lastNearby,lastState.drops.length,lastSession.names);
      else if(mode && gameplayAvailable()) canvas.focus();
    },
    onAction:controls.queue
  });
  const touchSettings=mountTouchSettings(root,signal,{coarse,onToggle(){focusInput(); syncInventory();}});
  function setSpectator(step=0) {
    spectator=selectSpectator(targets,spectator,step);
    view.spectate(spectator);
    const label=spectator<0?'':'观战 · '+lastSession.names[spectator];
    if(spectatorLabel.textContent!==label) spectatorLabel.textContent=label;
    previousTarget.disabled=nextTarget.disabled=targets.length<2;
  }
  function drawRadar() {
    const target=spectator>=0 && elimination.hidden?spectator:lastSession.mine;
    navigation.update(lastState,lastSession,lastState.players[target],expanded);
  }
  function cycleSpectator(step) {
    if(spectatorBar.hidden || targets.length<2) return;
    setSpectator(step); drawRadar();
  }
  previousTarget.addEventListener('click',()=>cycleSpectator(-1),{signal});
  nextTarget.addEventListener('click',()=>cycleSpectator(1),{signal});
  function toggleMap() {
    if(chart.hidden || inventory.open || touchSettings.open || assistantOpen || result) return;
    expanded=!expanded;
    map.setAttribute('aria-expanded',String(expanded));
    map.setAttribute('aria-label',expanded?'点按标记目的地':'展开战术地图');
    root.classList.toggle('lr-expanded',expanded);
    showTouchSettings(); focusInput(); syncInventory();
    drawRadar();
    (expanded?closeMap:canvas).focus();
  }
  map.addEventListener('click',event=>{
    if(!expanded) return toggleMap();
    if(event.target!==radar || !lastState.players[lastSession.mine].hp) return;
    // offsetX/Y are in the canvas's local CSS coordinates, including in forced landscape.
    navigation.select(event.offsetX/radar.clientWidth,event.offsetY/radar.clientHeight);
    drawRadar();
  },{signal});
  closeMap.addEventListener('click',toggleMap,{signal});
  el('.lr-map-clear').addEventListener('click',()=>{navigation.clear(); drawRadar();},{signal});
  chart.addEventListener('click',event=>{if(expanded && event.target===chart) toggleMap();},{signal});
  window.addEventListener('keydown',event=>{
    if(assistantOpen || event.defaultPrevented) return;
    if(expanded && event.code==='Escape') {event.preventDefault(); toggleMap(); return;}
    if(event.code==='KeyM' && !event.repeat) toggleMap();
    if(!event.repeat && !spectatorBar.hidden && (event.code==='ArrowLeft' || event.code==='ArrowRight')) {
      event.preventDefault(); cycleSpectator(event.code==='ArrowLeft'?-1:1);
    }
  },{signal});
  mountGameAssistant({playArea:root,game:guide,sound:host.sound,signal,onExit:leave,rotatesWithTour:true,
    backButton:host.surface.querySelector('#royale-back'),
    onOpenChange(open) {
      assistantOpen=open;
      showTouchSettings(); focusInput(); syncInventory();
    }
  }).catch(error=>console.warn(error));
  function status(message) {el('.lr-status').textContent=message; action.hidden=true;}
  function notice(message) {
    syncNotice.textContent=message; syncNotice.hidden=!message;
    focusInput(); syncInventory();
  }
  function fail(reason) {if(!signal.aborted) finish({status:'error',reason});}
  function button(label,disabled=false) {action.textContent=label; action.disabled=disabled; action.hidden=false;}
  function showRoomOptions(show) {create.hidden=directoryPanel.hidden=practice.hidden=!show;}
  function lobby(members,owner,ready,code) {
    view.lobby(members); roster.hidden=false;
    roomInfo.hidden=!code;
    if(roomCode.textContent!==String(code ?? '')) roomCode.textContent=code ?? '';
    copy.hidden=!navigator.clipboard?.writeText;
    const count=members.filter(member=>member.ready).length;
    el('.lr-rules').textContent='好友可从房间列表加入。满员后自动开赛，房主也可用 AI 补位。';
    status('房间 '+members.length+' / '+MAX_PLAYERS+' 人 · 已就绪 '+count+' 人');
    const slots=Array.from({length:MAX_PLAYERS},(_,i)=>{
      const item=document.createElement('i'), member=members[i];
      if(member) {
        item.className=member.self?'lr-self':member.ready?'lr-ready':'lr-present';
        item.title=member.name+(member.ready?' · 已就绪':' · 进入中');
        item.setAttribute('aria-label',item.title);
      }
      return item;
    });
    roster.replaceChildren(...slots);
    if(owner && members.length<MAX_PLAYERS) button('以 AI 补位开赛',!ready);
  }
  copy.addEventListener('click',async()=>{
    try {await navigator.clipboard.writeText(roomCode.textContent);}
    catch {
      const range=document.createRange();
      range.selectNodeContents(roomCode);
      const selection=window.getSelection();
      selection.removeAllRanges(); selection.addRange(range);
      return;
    }
    copy.textContent='已复制';
  },{signal});
  function syncThrowableControls(equipped) {
    const me=lastState?.players[lastSession.mine], gun=me?.weapons[me.active];
    hud.setEquippedThrowable(equipped);
    const label=equipped?'投掷':'开火';
    if(fire.textContent!==label) fire.textContent=label;
    fire.disabled=!equipped && !gun;
    aim.disabled=Boolean(equipped || !gun);
  }
  function update(state,session) {
    if(signal.aborted || result) return;
    const {tick,players,taken}=state, me=players[session.mine];
    soundFeedback.update(state,session.mine);
    if(me.hp || lastHealth>0) survivedTicks=tick;
    lastState=state; lastSession=session;
    if(!panel.hidden) {
      panel.hidden=true;
      for(const button of replays) button.hidden=!session.localSimulation;
      controls.face(session.world.route.yaw); canvas.focus();
    }
    if(!me.hp) {
      targets=spectatorTargets(players);
      setSpectator();
    }
    view.update(state,session);
    if(!me.hp && lastHealth>0 && view.eliminationRemaining()>0) {
      if(expanded) toggleMap();
      elimination.querySelector('span').textContent='本局第 '+me.rank+' 名';
      elimination.hidden=false;
      eliminationTimer=setTimeout(()=>{elimination.hidden=true; focusInput();},view.eliminationRemaining());
    }
    const start=me.stage===WAITING, flight=me.stage===ABOARD, glide=me.stage===GLIDING, ground=me.stage===GROUND;
    const swim=me.swimming, equipped=me.weapons[me.active], weapon=weapons[equipped];
    controls.setWeapon(equipped);
    mode=flight?'flight':glide?'glide':swim?'swim':ground?'ground':start?'waiting':false;
    root.dataset.phase=mode || 'spectating';
    focusInput();
    const canEquipThrowables=mode==='ground' && !me.heal;
    controls.setThrowableAvailability(canEquipThrowables && me.frags>0,canEquipThrowables && me.smokes>0);
    syncThrowableControls(controls.equippedThrowable);
    syncInventory();
    drawRadar();
    hud.update(state,session,arena,mode,gameplayAvailable() && !inventory.open && !touchSettings.open,navigation.pin);
    pad.hidden=!glide && !ground && !start;
    hop.textContent=swim?'上岸':'跳跃'; jump.hidden=!flight;
    lastNearby=ground && !swim?nearbyItems(session.world.loot,taken,state.drops,tick,me,arena,state.players):[];
    inventory.update(me,lastNearby,state.drops.length,session.names);
    if(ground) {
      if(inventory.auto && !inventory.open && !touchSettings.open && gameplayAvailable() && tick>=nextAuto) {
        const target=autoPickup(lastNearby,me,tick,session.mine);
        if(target) {
          controls.autoCollect(target);
          nextAuto=tick+2;
        }
      }
      if(lastStage===GROUND && me.hp<lastHealth) root.animate([
        {boxShadow:'inset 0 0 80px 16px #cb482782'},{boxShadow:'inset 0 0 0 transparent'}],270);
      el('.lr-reload').disabled=!weapon || !!me.reload || !me.reserve[weapon.ammoType];
    }
    lastHealth=me.hp; lastStage=me.stage;
  }
  function end(state,session) {
    const me=state.players[session.mine], winner=state.players.findIndex(p=>p.rank===1);
    if(expanded) toggleMap();
    result={status:'completed',score:MAX_PLAYERS-me.rank+1,reason:'吃鸡生存赛 · 第 '+me.rank+' 名'};
    syncNotice.hidden=true;
    showTouchSettings(); focusInput(); syncInventory();
    hud.hide();
    navigation.hide(); pad.hidden=jump.hidden=true;
    const reveal=()=>{panel.hidden=false; action.focus();};
    roster.hidden=roomInfo.hidden=true;
    el('h2').textContent=me.rank===1?'成功吃鸡':'试炼结束';
    el('.lr-rules').textContent=winner<0?'最后的选手同时淘汰。':'本局冠军 · '+session.names[winner];
    const seconds=Math.max(0,Math.floor((survivedTicks-BOARD_TICK)*STEP_MS/1000));
    status('第 '+me.rank+' / '+MAX_PLAYERS+' 名　·　淘汰 '+me.kills+' 人　·　生存 '+Math.floor(seconds/60)+' 分 '+seconds%60+' 秒');
    button('返回临轨广场');
    const delay=view.eliminationRemaining();
    if(delay) resultTimer=setTimeout(reveal,delay);
    else reveal();
  }
  function makeMatch() {
    unlockAudio();
    soundFeedback=createSoundFeedback({playStep:footsteps.playStep,playBeep:audio.playBeep},arena);
    showRoomOptions(false);
    if(!view) {
      cancelAnimationFrame(overviewFrame);
      try {view=createView(canvas,arena,campusView,controls,shotHud,audio,el('.lr-incoming'),navigation);}
      catch(error) {fail(error.message || '战斗画面初始化失败。'); return;}
    }
    return match=new RoyaleMatch({arena,name:host.playerName,input:controls.sample,lobby,status,notice,update,end,fail});
  }
  practice.addEventListener('click',async()=>{
    if(match || choosing) return;
    unlockAudio();
    choosing=true; showRoomOptions(false);
    await closeDirectory();
    if(!signal.aborted) makeMatch()?.practice();
  },{signal});
  action.addEventListener('click',()=>{
    if(result) return leave();
    match?.start({fill:true});
  },{signal});
  async function enterRoom(code) {
    if(match || choosing) return;
    unlockAudio();
    choosing=true; showRoomOptions(false);
    status(code?'正在加入房间…':'正在创建房间…');
    await closeDirectory();
    if(signal.aborted) return;
    const joining=makeMatch();
    if(!joining) return;
    try {
      if(code) await joining.join(code);
      else await joining.create();
    } catch(error) {
      await joining.close();
      if(signal.aborted) return;
      match=null; choosing=false;
      status(error?.message || '联机房间暂时无法连接，请重试。');
      showRoomOptions(true);
      create.focus(); startDirectory();
    }
  }
  create.addEventListener('click',()=>enterRoom(),{signal});
  function renderRooms(rooms) {
    if(!rooms.length) {roomList.textContent='暂无可加入的房间，创建一个吧。'; return;}
    roomList.replaceChildren(...rooms.map(({code,count})=>{
      const row=document.createElement('div'), label=document.createElement('span'), join=document.createElement('button');
      row.className='lr-room-row';
      label.textContent='房间 '+code+' · '+count+' / '+MAX_PLAYERS+' 人';
      join.type='button'; join.textContent='加入'; join.dataset.code=code; join.setAttribute('aria-label','加入房间 '+code);
      row.append(label,join); return row;
    }));
  }
  roomList.addEventListener('click',event=>{
    const join=event.target.closest('button[data-code]');
    if(join && roomList.contains(join)) enterRoom(join.dataset.code);
  },{signal});
  async function refreshRooms() {
    if(!directory || directoryRequest || choosing || signal.aborted) return;
    const current=directory;
    refresh.disabled=true;
    const request=directoryRequest=current.list();
    try {
      const rooms=await request;
      if(current===directory && !signal.aborted && !choosing) renderRooms(rooms);
    } catch {
      if(current===directory && !signal.aborted && !choosing) roomList.textContent='房间列表加载失败，请刷新重试。';
    } finally {
      if(directoryRequest===request) directoryRequest=null;
      if(current===directory) refresh.disabled=false;
    }
  }
  function startDirectory() {
    directory=new RoomDirectory(host.playerName);
    refresh.disabled=false;
    roomList.textContent='正在加载房间列表…';
    refreshRooms();
    directoryTimer=setInterval(refreshRooms,10000);
  }
  async function closeDirectory() {
    clearInterval(directoryTimer);
    const previous=directory; directory=null;
    if(previous) directoryClosing=previous.close();
    await directoryClosing;
    directoryRequest=null;
  }
  refresh.addEventListener('click',refreshRooms,{signal});
  canvas.addEventListener('webglcontextlost',()=>fail('赛场画面已中断，可在广场重新进入。'),{signal});
  signal.addEventListener('abort',()=>{
    clearTimeout(eliminationTimer); clearTimeout(resultTimer);
    cancelAnimationFrame(overviewFrame);
    closeDirectory(); match?.close(); view?.dispose(); root.remove(); style.remove(); loading.hidden=false;
  },{once:true});
  let nextOverviewMs=0;
  function drawOverview(now) {
    try {
      if(now>=nextOverviewMs) {
        campusView.draw(campusView.overview,now);
        nextOverviewMs=now+1000/renderProfile(campusView.quality.level).lobbyFps-1;
      }
      if(!signal.aborted) overviewFrame=requestAnimationFrame(drawOverview);
    } catch(error) {fail(error.message || '园区画面初始化失败。');}
  }
  (async()=>{
    campusView=host.mountCampusView(root,signal);
    el('.lr-quality').textContent=campusView.quality.label;
    overviewFrame=requestAnimationFrame(drawOverview);
    const center=level.center.join(','), saved=arenaCache.get(host.terrain);
    if(saved?.center===center) arena=saved.arena;
    else {
      const {manifest,bytes}=await readCampusData(signal);
      signal.throwIfAborted();
      installCampus(manifest,bytes,level);
      arena=createArena(level,manifest,host.terrain);
      arenaCache.set(host.terrain,{center,arena});
    }
    navigation=mountNavigation(root,arena,renderProfile(campusView.quality.level).mapPixels);
    if(solo) {makeMatch()?.practice(); return;}
    status('预热时打开地图，提前标记跳伞落点。'); showRoomOptions(true); practice.focus(); startDirectory();
  })().catch(error=>fail(error.message || '地图载入失败。'));
  return {leave,get closed(){return Promise.all([match?.closing,directoryClosing].filter(Boolean));}};
}
