import {LaunchSite} from './launch-site.js?v=drive-1';
import {buildGuide} from './guide-frame.js';
import {buildFreightBase} from './freight-car.js';
import {fleet,towerAngles,towerM,parkedM} from './fleet-plan.js';
import {SpaceTerminal} from './space-terminal.js';
import {buildHarbor} from './harbor.js';
import {landmarkGuide} from '../../game-assistant/index.js';
import {liftAssistant} from './assistant.js';

const guide=landmarkGuide('launch-base','太空电梯发射场','返回南二门',
  '拖动环视，使用 WASD 或摇杆飞行，空格上升、Q 下降。按 V 查看三座塔的货运电梯。按 E、F 或点乘坐按钮搭乘 S1 前往空间站。');

let styles;
export function loadStyles(){
  return styles??=new Promise((resolve,reject)=>{
    const link=document.createElement('link');
    link.rel='stylesheet';
    link.href=new URL('./lift.css?v=atlas-1',import.meta.url).href;
    link.onload=()=>resolve();
    link.onerror=()=>{link.remove();styles=null;reject(new Error('发射场样式加载失败'));};
    document.head.append(link);
  });
}

// Only the base controller and the exterior meshes are needed at the gate.
// The ride reuses the deck but replaces the parked car and the launch clamps.
export function buildBase(site,Mesh,chunks,upload,visible){
  const deck=new Mesh(96,true),dock=new Mesh(16,true),car=new Mesh(16,true);
  const harbor=new Mesh(640,true);
  buildHarbor(harbor,site);
  site.build(deck);
  buildFreightBase(deck,car,site);
  SpaceTerminal.build(dock,site.anchor,site.floor,-Math.PI/2,car);
  const xyz=([x,y,z])=>[site.anchor[0]-x,site.floor+6.2+y,site.anchor[1]-z];
  buildGuide((x,y,z,w,h,d,c)=>car.box(...xyz([x,y-h/2,z]),w,h,d,c,29),
    (a,b,r,c)=>car.beam(xyz(a),xyz(b),r,c,5,1,28),false);
  const pack=mesh=>chunks(mesh).map(({min,max,data})=>({min,max,mesh:upload(data)}));
  const shoreline=pack(harbor),platform=pack(deck),gantry=pack(dock),parked=pack(car);
  return {campus(planes,eye,range,draw,detailLimit,{orbitalLift}){
    const render=cells=>{
      for(const cell of cells)if(visible(cell,planes))draw(cell.mesh);
    };
    render(platform);
    render(shoreline);
    if(orbitalLift!=="dock")render(gantry);
    if(!orbitalLift)render(parked);
  }};
}

export function start({host,signal,finish}){
  signal.throwIfAborted();
  const site=LaunchSite.create(),[x,z]=site.anchor;
  const modal=host.surface,back=modal.querySelector('#lift-back');
  const stage=document.createElement('section');
  stage.className='launch-base';
  stage.innerHTML=`
    <div class="lift-view" tabindex="-1" aria-label="发射场视角"></div>
    <header><b>S1</b> <span>太空电梯发射场</span></header>
    <div class="base-controls">
      <button type="button" data-base="board">乘坐太空电梯</button>
    </div>
    <div class="base-flight">
      <div class="base-stick" aria-label="移动摇杆"><i></i></div>
      <div class="base-height"><button type="button" data-lift="1">上升</button><button type="button" data-lift="-1">下降</button></div>
      <p>拖动环视　WASD 飞行　空格上升　Q 下降　V 切换梯组</p>
    </div>`;
  modal.append(stage);
  const find=s=>stage.querySelector(s);
  const view=find('.lift-view'),board=find('[data-base=board]');
  const code=find('header b'),title=find('header span');
  const pad=find('.base-stick'),knob=find('i');
  const keys=new Set();
  let frame=0,lastMs=0,drag,stick,heightId,vertical=0,side=0,forward=0,ride;
  const on=(el,event,fn)=>el.addEventListener(event,fn,{signal});
  const reset=()=>{
    keys.clear();drag=stick=heightId=null;vertical=side=forward=lastMs=0;
    knob.style.transform='';
  };
  const assistant=liftAssistant({host,signal,stage,game:guide,reset,onExit:()=>finish({status:'exit'})});
  signal.addEventListener('abort',()=>{
    cancelAnimationFrame(frame);
    ride?.abort();
    stage.remove();
    back.textContent='← 返回南二门';back.title='返回南二门 (Esc)';
  },{once:true});
  const renderer=host.mountBase(view,(chunks,upload)=>buildBase(site,Lake3D.Mesh,chunks,upload,LakeRender.visible));
  const canvas=view.querySelector('canvas');
  const camera={far:4800};
  let tower=-1;
  function resetCamera(){
    reset();
    tower=-1;
    code.textContent='S1';
    title.textContent='太空电梯发射场';
    board.textContent='乘坐太空电梯';
    camera.eye=[x,site.floor+1.7,z-16];
    camera.yaw=Math.PI;
    camera.pitch=.21;
    camera.zoom=1;
    view.focus({preventScroll:true});
    assistant.show();
  }
  function nextGroup(){
    if(ride || stage.inert)return;
    if(tower===towerAngles.length-1)return resetCamera();
    reset();
    tower++;
    const lanes=fleet.filter(lane=>lane.tower===tower);
    const angle=towerAngles[tower],span=lanes.at(-1).offset+16;
    const aspect=view.clientWidth/view.clientHeight;
    const framing=Math.max(53,span*(aspect<1?1.68:2.12)/aspect);
    // Stay inside the apron, including on narrow screens facing the hangars.
    const distance=Math.min(framing,118);
    camera.zoom=distance/framing;
    const r=towerM+3-distance;
    camera.eye=[x-r*Math.sin(angle),site.floor+parkedM+11,z-r*Math.cos(angle)];
    camera.yaw=-angle;
    camera.pitch=-Math.atan2(11,distance);
    code.textContent=lanes[0].id+'–'+lanes.at(-1).id;
    title.textContent='货运电梯';
    board.textContent='乘坐 S1 客梯';
    view.focus({preventScroll:true});
  }
  function draw(now){
    if(ride || signal.aborted)return;
    const dt=lastMs?Math.min(.08,(now-lastMs)/1000):0;
    lastMs=now;
    const a=camera.yaw,p=camera.pitch;
    const f=forward+keys.has('KeyW')-keys.has('KeyS'),r=side+keys.has('KeyD')-keys.has('KeyA');
    const u=vertical+keys.has('Space')-keys.has('KeyQ');
    const d=dt*(keys.has('ShiftLeft')||keys.has('ShiftRight')?140:65)/Math.max(1,Math.hypot(f,r,u));
    if(f||r||u)site.move(camera.eye,d*(Math.sin(a)*Math.cos(p)*f+Math.cos(a)*r),
      d*(u+Math.sin(p)*f),d*(-Math.cos(a)*Math.cos(p)*f+Math.sin(a)*r));
    try{renderer.draw(camera,now);}
    catch(error){console.error(error);finish({status:'error'});return;}
    frame=requestAnimationFrame(draw);
  }
  function returnToBase(){
    if(!ride || signal.aborted)return;
    ride.abort();ride=null;
    view.prepend(canvas);
    stage.hidden=false;
    back.textContent='← 返回南二门';back.title='返回南二门 (Esc)';
    resetCamera();
    frame=requestAnimationFrame(draw);
  }
  async function boardLift(){
    if(ride || stage.inert || signal.aborted)return;
    reset();
    assistant.hide();
    const request=ride=new AbortController();
    cancelAnimationFrame(frame);
    stage.hidden=true;
    back.textContent='← 返回发射场';back.title='返回发射场 (Esc)';
    host.audioContext?.resume().catch(()=>{});
    try{
      const entry=await import('./index.js?v=atlas-1');
      if(request.signal.aborted)return;
      entry.start({signal:request.signal,level:{center:site.door,anchor:site.anchor},
        host:{...host,floor:site.floor,mountCampusView(target){target.prepend(canvas);return renderer;}},
        finish:result=>{
          if(request.signal.aborted)return;
          if(result.status==='error')finish(result);else returnToBase();
        }});
    }catch(error){
      if(!request.signal.aborted){console.error(error);finish({status:'error'});}
    }
  }
  on(board,'click',boardLift);
  on(window,'blur',reset);on(document,'visibilitychange',reset);
  on(window,'keydown',e=>{
    if(ride || stage.inert || e.altKey || e.metaKey || e.ctrlKey)return;
    if(e.code==='KeyV' && !e.repeat){
      e.preventDefault();
      nextGroup();
    }else if(['KeyF','KeyE'].includes(e.code) && !e.repeat){
      e.preventDefault();
      boardLift();
    }else{
      if(e.code==='Space')e.preventDefault();
      keys.add(e.code);
    }
  });
  on(window,'keyup',e=>keys.delete(e.code));
  on(view,'pointerdown',e=>{
    if(e.button!==0 || drag)return;
    view.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw:camera.yaw,pitch:camera.pitch};
  });
  on(view,'pointermove',e=>{
    if(e.pointerId!==drag?.id)return;
    const [dx,dy]=window.LakeOrientation.delta(e.clientX-drag.x,e.clientY-drag.y);
    camera.yaw=drag.yaw+dx*3.5/view.clientWidth;
    camera.pitch=Math.max(-1.48,Math.min(1.48,drag.pitch-dy*2/view.clientHeight));
  });
  on(view,'lostpointercapture',()=>{drag=null;});
  on(pad,'pointerdown',e=>{
    if(stick)return;
    pad.setPointerCapture(e.pointerId);stick={id:e.pointerId,x:e.clientX,y:e.clientY};
  });
  on(pad,'pointermove',e=>{
    if(stick?.id!==e.pointerId)return;
    const [dx,dy]=window.LakeOrientation.delta(e.clientX-stick.x,e.clientY-stick.y);
    const scale=Math.max(32,Math.hypot(dx,dy));
    side=dx/scale;forward=-dy/scale;
    knob.style.transform='translate('+side*32+'px,'+(-forward*32)+'px)';
  });
  on(pad,'lostpointercapture',()=>{stick=null;side=forward=0;knob.style.transform='';});
  for(const button of stage.querySelectorAll('[data-lift]')){
    on(button,'pointerdown',e=>{
      button.setPointerCapture(e.pointerId);heightId=e.pointerId;vertical=Number(button.dataset.lift);
    });
    on(button,'lostpointercapture',e=>{if(heightId===e.pointerId)vertical=0;});
  }
  resetCamera();
  frame=requestAnimationFrame(draw);
  return {leave(){if(ride)returnToBase();else finish({status:'exit'});}};
}
