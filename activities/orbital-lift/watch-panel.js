import {clamp} from './flight.js?v=orbit-2';
import {arriveAtDock,newWatch,nearbySystem,interact,walk,brake,jumpDeck,deckRadius,passengerLoad,floatingBody,slowDrift} from './watch.js';
import {boardWheel,stops,deckM,eyeM,jumpWheel,canBoard,berthAt,berths,accents,gravityAt,gravity,
  radiusM,tau,spokes,toBerthM,liftLoad} from './wheel.js';
import {speedOf} from './station-physics.js';
import {sections,cabins,cabinAt,gallery,hub,garden,drive,bridge,flightSeat,pad as liftPad} from './deck-plan.js';
import {dragPitch,mountMouseLook} from './mouse-look.js';
import {cellPoints} from './atlas-fixed.js';

import {beginPassage,hitsDoor,nearDoor} from './airlock.js';
import {hangarLift} from './hangar-port.js';
import {destinations,levels,cells,enterSpine,exitSpine,cellAt,shaftAt,levelAt,
  lockX,lockY,atDepartureGate} from './spine-plan.js';

function atStationPad(w){
  return canBoard(w) && (w.floorM!==0 || Math.max(Math.abs(w.sideM),Math.abs(w.crossM))<2.6);
}

function spineLocator(){
  return `<svg class="watch-spine" role="img" aria-label="固定舱区平面图">
    ${levels.map(level=>`<g fill="#${level.tint.toString(16)}" stroke="#061729" stroke-width=".22">
      ${cells.filter(c=>c.level===level).map(c=>
        `<polygon opacity="${c.kind ? .5 : .78}" points="${cellPoints(c)}"/>`).join('')}
      ${level.y===lockY?'<circle cx="'+lockX+'" cy="0" r="2.35" fill="#ffb453" stroke="#172438" stroke-width=".75"/>':''}
      ${level.code==='DOCK'?`<circle r="3.5" fill="#4fcabe" stroke="#072236" stroke-width=".8"/>
        <line x1="0" y1="4" x2="0" y2="20" stroke="#5ad8ff" stroke-width="2"/>
        <line x1="0" y1="-4" x2="${hangarLift.x}" y2="${hangarLift.z}" stroke="#ffb352" stroke-width="2"/>
        <circle cx="${hangarLift.x}" cy="${hangarLift.z}" r="3.6" fill="#ffb453" stroke="#071329" stroke-width=".8"/>`:''}
    </g>`).join('')}
    <circle cx="0" cy="20" r="2.1" stroke="#ffc66c" fill="#071c35" stroke-width=".9"/>
    <path d="M0 -3 L2.1 2 L0 1 L-2.1 2Z" fill="white" stroke="#041423" stroke-width=".6"/>
  </svg>`;
}

function locator(){
  return `<svg class="watch-map" viewBox="-24 -5 58 41" role="img" aria-label="空间站平面图">
    ${sections.map(c=>`<rect x="${c.x0}" y="${c.z0}" width="${c.x1-c.x0}" height="${c.z1-c.z0}"
      fill="${c.color?'#'+c.color.toString(16):'#7396ac'}" opacity="${c.id ? .49 : .33}"/>`).join('')}
    ${cabins.map(c=>`<text x="${(c.x0+c.x1)/2}" y="${(c.z0+c.z1)/2+1.5}">${c.id}</text>`).join('')}
    <circle cx="${flightSeat.x}" cy="${flightSeat.z}" r="1.32" fill="#ffb04a" stroke="#382106" stroke-width=".38"/>
    <path d="M0 -2.5 L1.6 1.7 L0 1 L-1.6 1.7Z"/>
  </svg>`;
}

function wheelLocator(){
  return `<svg class="watch-wheel" viewBox="-62 -62 124 124" role="img" aria-label="旋转轮辐条位置">
    <circle r="42" stroke="#5488a8" stroke-width="5" fill="none"/>
    ${berths.map((name,i)=>{
      const a=tau*i/spokes,x=Math.sin(a),y=-Math.cos(a);
      return `<line x2="${42*x}" y2="${42*y}" stroke="#5488a8" stroke-width="1.6"/>
        <circle cx="${42*deckM/radiusM*x}" cy="${42*deckM/radiusM*y}" r="2.5" fill="#ffbf6b"/>
        <circle cx="${42*x}" cy="${42*y}" r="3.6" fill="#${accents[i].toString(16)}"/>
        <text x="${54*x}" y="${54*y+3.5}">${name}</text>`;
    }).join('')}
    ${stops.filter(({r})=>r && r!==deckM && r!==radiusM).map(({r})=>`<circle r="${42*r/radiusM}" fill="none" stroke="#a0e4ff" stroke-width="1.4"/>`).join('')}
    <circle r="3" fill="#1e455a" stroke="#a0e4ff"/>
    <circle class="wheel-dot" r="4" fill="white" stroke="#081927" stroke-width="1.5"/>
  </svg>`;
}

export function mountWatch(stage,listen,keys,signal,openMission,onUnlock){
  const panel=document.createElement('div');
  panel.className='lift-watch';
  panel.hidden=true;
  const touch=matchMedia('(pointer:coarse)').matches;
  panel.innerHTML=`
    <div class="watch-locator">
      <button data-action="map" aria-label="打开空间站地图" title="空间站地图${touch?'':' (M)'}">
        ${locator()}${wheelLocator()}${spineLocator()}
        <span>${touch?'地图':'M'}<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 2H2v4m8-4h4v4M2 10v4h4m8-4v4h-4"/></svg></span>
      </button>
      <output></output>
      <button data-action="spine">固定舱区${touch?'':'　T'}</button>
      <button data-action="wheel">径向升降舱${touch?'':'　G'}</button>
    </div>
    <section class="watch-stops" hidden aria-label="选择径向升降舱目的地">
      <strong>径向升降舱</strong><button data-action="close">取消${touch?'':'　G'}</button>
      ${stops.map(({r,name},i)=>`<button data-stop="${r}"><b>${touch?'':(i+1)+'　'}${name}</b>
        <span>${r} m</span><span>${(gravityAt(r)/gravity).toFixed(2)} g</span></button>`).join('')}
    </section>
    <section class="watch-stops spine-picker" hidden aria-label="固定舱区快速通行">
      <strong>固定舱区 · 快速通行</strong><button data-action="dismiss">取消${touch?'':'　T'}</button>
      ${destinations.map(({name,y},i)=>`<button data-spine="${i}"><b>${touch?'':(i+1)+'　'}${name}</b><span>${y} m</span></button>`).join('')}
    </section>
    <button data-action="hangar">战机库${touch?'':'　B'}</button>
    <button data-action="orbit"></button>
    <div class="watch-stick" aria-label="移动摇杆"><i></i></div>
    <div class="watch-thrust"><button></button><button></button><button data-action="brake" hidden>制动</button></div>
    <section class="watch-prompt">
      <p></p>
      <button data-action="interact" hidden></button>
    </section>`;
  stage.append(panel);
  const find=q=>panel.querySelector(q);
  const pad=find('.watch-stick'),knob=pad.querySelector('i');
  const action=find('[data-action=interact]'),orbit=find('[data-action=orbit]');
  const hint=find('p'),header=stage.querySelector('header'),title=header.innerHTML;
  const player=newWatch();
  const hangar=find('[data-action=hangar]');
  listen(hangar,'click',()=>use('KeyB'));
  const map=find('.watch-map'),marker=find('.watch-map path'),view=stage.querySelector('.lift-view');
  const nav=find('.watch-locator'),wheelMap=find('.watch-wheel'),dot=find('.wheel-dot');
  const gauge=find('output'),board=find('[data-action=wheel]'),thrust=find('.watch-thrust');
  const picker=find('.watch-stops'),choices=picker.querySelectorAll('[data-stop]');
  const spineMenu=find('.spine-picker'),spineButton=find('[data-action=spine]');
  const spineMap=find('.watch-spine'),spineMarker=find('.watch-spine path'),floors=spineMap.querySelectorAll('g');
  const choosing=()=>!picker.hidden || !spineMenu.hidden;
  const [up,down,stop]=thrust.querySelectorAll('button');
  const numbers=map.querySelectorAll('text');
  let drag,stick,side=0,forward=0,savedLook,lastState,held=null;
  const clearInput=(stabilize=false)=>{
    keys.clear();
    drag=stick=held=null;
    // Changing the HUD or pointer lock releases thrust without cancelling drift.
    if(stabilize || !floatingBody(player))brake(player);
    side=forward=0;
    knob.style.transform='';
  };
  const mouse=mountMouseLook(view,signal,(x,y)=>{
    if(player.passage)return;
    const [dx,dy]=window.LakeOrientation.delta(x,y);
    player.yaw-=dx*.0025;
    player.pitch=clamp(player.pitch-dy*.0025,-1.36,1.36);
  },clearInput,onUnlock);
  function reset(){
    picker.hidden=spineMenu.hidden=true;
    clearInput(true);
    mouse.release();
  }
  function enter(active){
    panel.hidden=!active;
    stage.classList.toggle('on-station',active);
    if(!active)header.innerHTML=title;
    lastState=null;
    Object.assign(player,newWatch());
    if(active)arriveAtDock(player);
    reset();
  }
  function crossLock(u=0,v=0){
    reset();
    beginPassage(player,u,v);
  }
  function lookDown(e){
    if(choosing() || player.passage || e.button!==0 || drag)return;
    if(mouse.locked()){
      if(!player.exterior && hitsDoor(player))crossLock();
      return;
    }
    e.currentTarget.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw:player.yaw,pitch:player.pitch};
  }
  function lookUp(e){
    if(e.pointerId!==drag?.id)return;
    const click=Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6;
    drag=null;
    if(!click || player.exterior)return;
    const rect=view.getBoundingClientRect();
    const [x,y]=window.LakeOrientation.delta(e.clientX-rect.left-rect.width/2,e.clientY-rect.top-rect.height/2);
    const u=2*x/view.clientHeight,v=-2*y/view.clientHeight;
    if(hitsDoor(player,u,v))return crossLock(u,v);
    if(e.pointerType==='mouse')mouse.request();
  }
  function lookMove(e){
    if(e.pointerId!==drag?.id)return;
    const [dx,dy]=window.LakeOrientation.delta(e.clientX-drag.x,e.clientY-drag.y);
    player.yaw=drag.yaw-dx*4.4/stage.clientWidth;
    player.pitch=clamp(dragPitch(drag.pitch,dy*2.5/stage.clientHeight,e.pointerType),-1.36,1.36);
  }
  listen(pad,'pointerdown',e=>{
    if(stick)return;
    pad.setPointerCapture(e.pointerId);
    stick={id:e.pointerId,x:e.clientX,y:e.clientY};
  });
  listen(pad,'pointermove',e=>{
    if(e.pointerId!==stick?.id)return;
    const [x,y]=window.LakeOrientation.delta(e.clientX-stick.x,e.clientY-stick.y);
    const r=Math.max(32,Math.hypot(x,y));
    side=x/r;forward=-y/r;
    knob.style.transform='translate('+side*32+'px,'+(-forward*32)+'px)';
  });
  listen(pad,'lostpointercapture',()=>{stick=null;forward=side=0;knob.style.transform='';});
  for(const button of [up,down]){
    listen(button,'pointerdown',e=>{
      if(held || e.button!==0)return;
      if(!player.spine && player.wheel?.floorM!==0 && button===up)return jump();
      held=button;
      button.setPointerCapture(e.pointerId);
    });
    listen(button,'lostpointercapture',()=>{if(held===button)held=null;});
  }
  function decelerate(){
    if(!floatingBody(player) || choosing())return;
    clearInput();
    slowDrift(player);
  }
  listen(stop,'pointerdown',decelerate);
  function jump(){
    if(player.wheel)jumpWheel(player.wheel);
    else jumpDeck(player);
  }
  function chooseSpine(){
    if(player.passage)return;
    if(!spineMenu.hidden)return reset();
    if(player.exterior || player.jump || player.wheel?.jump || player.wheel?.direction)return;
    reset();
    spineMenu.hidden=false;
    stage.closest('#lift-modal').classList.remove('lift-clean');
  }
  function visit(i){
    if(spineMenu.hidden || !destinations[i])return;
    reset();
    enterSpine(player,i);
  }
  listen(spineButton,'click',chooseSpine);
  listen(find('[data-action=dismiss]'),'click',reset);
  spineMenu.querySelectorAll('[data-spine]').forEach((b,i)=>listen(b,'click',()=>visit(i)));
  function transfer(){
    if(player.passage || player.exterior)return;
    if(player.spine){
      reset();
      exitSpine(player);
      return;
    }
    if(!picker.hidden)return reset();
    if(player.jump || (player.wheel && !canBoard(player.wheel)))return;
    reset();
    picker.hidden=false;
    stage.closest('#lift-modal').classList.remove('lift-clean');
    const current=player.wheel?.floorM??deckM;
    choices.forEach((button,i)=>{button.disabled=stops[i].r===current;});
  }
  function selectStop(i){
    if(picker.hidden || !stops[i] || choices[i].disabled)return;
    reset();
    boardWheel(player,stops[i].r);
  }
  choices.forEach((button,i)=>listen(button,'click',()=>selectStop(i)));
  listen(find('[data-action=close]'),'click',reset);
  listen(board,'click',transfer);
  function toggleOrbit(){
    if(choosing() || player.passage || player.wheel?.direction || player.wheel?.jump || player.jump)return;
    reset();
    player.exterior=!player.exterior;
    if(player.exterior){
      savedLook=[player.yaw,player.pitch];
      player.sector='station';player.zoom=1;
      player.yaw=player.pitch=0;
    }else [player.yaw,player.pitch]=savedLook;
  }
  function use(code){
    if(player.passage)return;
    if(code==='KeyV' || (player.exterior && ['KeyE','KeyF','Space'].includes(code)))return toggleOrbit();
    if(player.exterior)return;
    if(code==='KeyB'){
      if(!choosing() && !player.wheel?.direction)openMission();
      return;
    }
    if(code==='KeyT')return chooseSpine();
    if(!spineMenu.hidden){
      if(code?.startsWith('Digit'))visit(Number(code.at(-1))-1);
      return;
    }
    if(code==='KeyG')return transfer();
    if(!picker.hidden)return selectStop(Number(code?.at(-1))-1);
    if(code?.startsWith('Digit'))return;
    if(code==='Space' && floatingBody(player))return decelerate();
    if(atDepartureGate(player.spine))return openMission();
    if(nearDoor(player))return crossLock();
    if(player.spine || player.jump)return;
    if(player.wheel){
      if(code==='Space')return jumpWheel(player.wheel);
      if(atStationPad(player.wheel))return transfer();
      return;
    }
    if(code==='Space' && !nearbySystem(player))return jump();
    const request=interact(player);
    if(request==='wheel')return transfer();
    if(request==='thunder-wing')return openMission();
  }
  listen(action,'click',()=>use('KeyE'));
  listen(orbit,'click',toggleOrbit);
  function update(dt){
    if(player.passage){
      walk(player,0,0,dt);
      if(!player.passage)clearInput(true);
    }else if(!choosing()){
      player.yaw+=1.6*dt*(keys.has('ArrowLeft')-keys.has('ArrowRight'));
      player.pitch=clamp(player.pitch+dt*(keys.has('ArrowUp')-keys.has('ArrowDown')),-1.36,1.36);
      const riding=player.wheel?.direction;
      const lift=(held===up || keys.has('KeyR'))-(held===down || keys.has('KeyQ'));
      const fast=(!floatingBody(player) && held===down) || keys.has('ShiftLeft') || keys.has('ShiftRight');
      walk(player,side+keys.has('KeyD')-keys.has('KeyA'),forward+keys.has('KeyW')-keys.has('KeyS'),
        dt,lift,fast);
      if(riding && !player.wheel?.direction)clearInput();
    }
    const f=player.spine,w=f?null:player.wheel,cabin=w || f?null:cabinAt(player),system=nearbySystem(player);
    const floor=f && levelAt(f.y),shaft=f && shaftAt(f);
    const cell=floor && cellAt(f.x,floor.y,f.z);
    const enabled=system && player.systems[system.key];
    const lock=nearDoor(player),facingDoor=lock && hitsDoor(player),passing=player.passage;
    const gate=atDepartureGate(f),approach=cell?.kind==='departure' && !gate;
    const remainingM=approach?Math.round(f.z-hangarLift.z):0;
    const berth=w && berths[berthAt(w)],atPad=w && !lock && atStationPad(w);
    const current=w && stops.find(s=>s.r===w.floorM),zero=!!f || current?.r===0;
    const location=player.exterior?'舱外全景':gate?'01 出发厅':approach?'机库连廊':
      f?(cell?.name??shaft?.name??'固定舱区'):w?(w.direction?berth+' 辐条升降舱':current.name+' · '+berth):
      cabin?.name??'环形连廊';
    let r=deckRadius(player);
    if(f){
      const level=floor??levels.reduce((a,b)=>Math.abs(a.y-f.y)<Math.abs(b.y-f.y)?a:b);
      const span=level.y===51?140:level.y===179?122:76;
      const cx=f.x-clamp(f.x,-span*.25,span*.25),cz=f.z-clamp(f.z,-span*.25,span*.25);
      spineMap.setAttribute('viewBox',[cx-span/2,cz-span/2,span,span].join(' '));
      spineMarker.setAttribute('transform','translate('+f.x+' '+f.z+') rotate('+(-player.yaw*180/Math.PI)+') scale('+span/61+')');
      floors.forEach((g,i)=>{g.style.display=levels[i]===level?'':'none';});
    }else if(w){
      const a=w.arcM/radiusM;
      const out=w.radiusM-(zero && !w.direction?eyeM:0);
      r=Math.hypot(w.sideM,out);
      dot.setAttribute('cx',42/radiusM*(out*Math.sin(a)+w.sideM*Math.cos(a)));
      dot.setAttribute('cy',42/radiusM*(-out*Math.cos(a)+w.sideM*Math.sin(a)));
    }
    const body=floatingBody(player);
    const load=passengerLoad(player),weight=(load/gravity).toFixed(2)+' g';
    const distance=f?'轴向 '+Math.round(f.y)+' m':w && !w.direction && !zero?
      '距 '+berth+'　'+Math.round(Math.abs(toBerthM(w)))+' m':'半径 '+Math.round(r)+' m';
    let status;
    if(body){
      const mode=body.braking?'制动':body.thrust>.001?'推进':load>.001?'贴壁':'漂移';
      status=mode+' '+speedOf(body).toFixed(1)+' m/s';
    }else if(w?.direction){
      const {down,side}=liftLoad(w);
      status=w.aligning?'进入升降舱':(down<0?'反向载荷':'侧向 '+(Math.abs(side)/gravity).toFixed(2)+' g');
    }else if(player.jump || w?.jump)status='腾空 · 失重';
    else if(w)status=Math.abs(w.vMps)>=.05?(w.vMps>0?'顺转 ':'逆转 ')+Math.abs(w.vMps).toFixed(1)+' m/s':'与环道同步';
    else status='侧向 '+(gravityAt(Math.abs(player.x-liftPad.x))/gravity).toFixed(2)+' g';
    const readout=distance+' · '+weight+'\n'+status;
    if(gauge.textContent!==readout)gauge.textContent=readout;
    const markerPose='translate('+player.x.toFixed(2)+' '+player.z.toFixed(2)+') rotate('+Math.round(-player.yaw*180/Math.PI)+')';
    if(marker.getAttribute('transform')!==markerPose)marker.setAttribute('transform',markerPose);
    const {rescued}=player.systems;
    const jumping=!!(player.jump || w?.jump);
    const state=[passing?.toFixed,picker.hidden,spineMenu.hidden,shaft?.name,lock,facingDoor,location,w?.direction,atPad,system?.key,enabled,rescued,mouse.locked(),mouse.failed,remainingM,jumping].join('/');
    if(state===lastState)return;
    lastState=state;
    panel.classList.toggle('choosing',choosing());
    header.innerHTML='<span>星槎空间站'+(cabin&&!player.exterior?' &nbsp; / &nbsp; '+berths[player.berth]+cabin.id:'')+'</span>'+location;
    nav.hidden=player.exterior||!!passing;
    map.style.display=w || f?'none':'';
    spineMap.style.display=f?'':'none';
    spineButton.hidden=!!w?.direction;
    spineButton.textContent=(f?'切换舱段':'固定舱区')+(touch?'':'　T');
    board.textContent=(f?(f.fromLift?'前往观景舱':'返回原位'):'径向升降舱')+(touch?'':'　G');
    wheelMap.style.display=w?'':'none';
    board.hidden=!!w || system?.key==='wheel';
    map.querySelector('circle').setAttribute('fill',rescued?'#6affcc':'#ffb04a');
    numbers.forEach((label,i)=>{label.style.display=cabins[i]===cabin?'none':'';});
    thrust.hidden=pad.hidden=player.exterior||!!w?.direction||!!passing;
    stop.hidden=!body;
    up.textContent=zero?'上浮':'跳跃';down.textContent=zero?'下潜':'加速';
    action.hidden=player.exterior || !!passing || (!gate&&!lock&&!system&&!atPad);
    hangar.hidden=nav.hidden || !!w?.direction;
    orbit.hidden=!!passing||!!w?.direction||jumping;
    orbit.textContent=(player.exterior?'返回舱内':'舱外全景')+(touch?'':'　V');
    const shortcut=touch?'':'　E';
    const look=mouse.locked()?'鼠标环视 · Esc 设置':touch||!view.requestPointerLock?'拖动环视':
      mouse.failed?'拖动环视 · 点击重试锁定':'点击画面锁定鼠标';
    const motion=(touch?'摇杆行走':'WASD 行走 · Shift 加速')+' · '+look;
    if(player.exterior){
      hint.textContent='';
    }else if(passing){
      hint.textContent=passing.toFixed?'气闸换乘 · 前往转轴机房':'气闸换乘 · 前往轴心舱';
    }else if(gate){
      action.textContent='进入战机库'+shortcut;
      hint.textContent='01 出发厅 · 登机闸';
    }else if(lock){
      action.textContent=(f?'返回轴心舱':'通过气闸 · 转轴机房')+shortcut;
      hint.textContent=facingDoor?'点舱门可通过气闸':f?'沿橙色灯带进入环廊':'移到中央平台可选层';
    }else if(f){
      const controls=touch?'摇杆推进 · 松开滑行 · 点制动停下':'WASD 漂移 · R / Q 升降 · 空格制动';
      const guidance=approach?'01 出发厅　'+remainingM+' m · '+(touch?'点战机库直达':'Shift 加速 · B 直达'):
        shaft?shaft.name+' · 上下穿行，平移出舱':floor?.y===lockY?'橙色圆点通往轴心舱气闸':
        floor?.code==='DOCK'?'橙线通往 01 出发厅 · 蓝线通往中央竖井':'沿灯带探索 · 橙色方框通往竖井';
      hint.textContent=controls+'\n'+guidance;
    }else if(w){
      action.textContent=berth+' 站 · 选层'+shortcut;
      hint.textContent=w.direction?'前往'+stops.find(s=>s.r===w.targetM).name+' · 扶稳把手，可环视':
        zero?(touch?'松开摇杆滑行 · 点制动停下':'WASD 漂移 · R / Q 升降 · 空格制动')+'\n舱门通往固定舱区 · 中央平台选层':
        (touch?'摇杆行走 · 按住加速':'WASD 行走 · Shift 加速 · 空格跳跃')+(atPad?'':'\n沿灯带前往任一辐条站');
    }else if(system?.key==='wheel'){
      action.textContent='径向升降舱 · 选层'+shortcut;
      hint.textContent='轴心舱 · 轴承内环 · 冷却环 · 居住外环';
    }else if(system?.key==='thunder-wing'){
      action.textContent='雷霆战机 · 前往战机库'+shortcut;
      hint.textContent='11.01　出击席　/　'+(rescued?'白鹭号已靠港':'白鹭号求救中');
    }else if(system){
      action.textContent=system.actions[Number(enabled)]+shortcut;
      hint.textContent=system.key==='shades'?'点「战机库」可直达雷霆战机':system.key==='grow'&&rescued?'白鹭号送来的种子已入舱':look;
    }else{
      const guide=cabin===gallery?'经 08、09 舱去 12 号升降厅，或直接选层':
        cabin===hub?'09 生态舱　10 动力舱　11 舰桥 · 雷霆战机':
        cabin===garden?(rescued?'白鹭号送来的种子已入舱':'穿过生态舱前往 12 号升降厅'):
        cabin===drive?'靠近中央飞轮调节转速':
        cabin===bridge?'面向舷窗，左侧是雷霆战机出击席':'';
      hint.textContent=motion+(guide?'\n'+guide:'');
    }
  }
  return {player,enter,update,lookDown,lookMove,lookUp,reset,clearInput,use,choosing,
    get mapYaw(){return player.exterior?savedLook[0]:player.yaw;},clearDrag:()=>{drag=null;}};
}
