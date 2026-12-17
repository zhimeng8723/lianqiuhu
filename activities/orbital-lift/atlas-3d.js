import {createAtlasScene,atlasPoint,stationPins,berthPins} from './atlas-scene.js';
import {berths} from './wheel.js';
import {clamp} from './flight.js?v=drive-1';

const home={yaw:2.66,tilt:.35,zoom:1,focus:[14,51,0]},maxZoom=7;
const mix=(from,to,f)=>from+(to-from)*f;
const blend=(from,to,f)=>from.map((v,i)=>mix(v,to[i],f));
const limitTilt=value=>clamp(value,-1.4,1.4);

export function mountOverview(root,areas,listen,signal,select){
  const touch=matchMedia('(pointer:coarse)').matches;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  root.innerHTML=`
    <div class="orbit-top">
      <strong></strong>
      <div>
        <button data-atlas="minus" aria-label="缩小">−</button><output></output>
        <button data-atlas="plus" aria-label="放大">+</button>
        <button data-atlas="reset" title="恢复全站视角">复位</button>
      </div>
    </div>
    <div class="orbit-scene">
      <canvas tabindex="0" aria-label="空间站三维地图，方向键旋转，加减键缩放"></canvas>
      <svg aria-hidden="true">
        ${areas.map(()=>'<g><path/><circle r="3"/></g>').join('')}
        ${berths.map(name=>`<text>${name}</text>`).join('')}
      </svg>
      ${areas.map(a=>`<button data-focus="${a.id}">${a.name}</button>`).join('')}
      <i title="当前位置"></i>
    </div>
    <div class="orbit-bottom">
      <span>点选放大 · 拖动旋转 · ${touch?'双指':'滚轮'}缩放</span>
      <button data-atlas="detail">查看平面图 ↗</button>
    </div>`;
  const find=q=>root.querySelector(q);
  const canvas=find('canvas'),labels=find('svg'),marker=find('i'),title=find('strong'),scale=find('output');
  const control=id=>find('[data-atlas='+id+']');
  const plus=control('plus'),minus=control('minus'),detail=control('detail');
  const tags=areas.map((area,i)=>({
    ...area,button:find('[data-focus='+area.id+']'),line:labels.children[i].firstChild,
    dot:labels.children[i].lastChild
  }));
  const letters=labels.querySelectorAll('text'),pointers=new Map();
  let scene,here,playerPoint,width,height,view,selected,animation,frameId=0;

  function labelScene(){
    const [px,py]=scene.project(playerPoint);
    marker.style.left=px+'px';marker.style.top=py+'px';
    const wide=view.zoom<1.22;
    for(const tag of tags){
      tag.button.hidden=!wide;
      tag.line.parentNode.style.display=wide?'':'none';
      if(wide)[tag.x,tag.y]=tag.id===here.id?[px,py]:scene.project(stationPins[tag.id]);
    }
    letters.forEach((el,i)=>{
      const [x,y]=scene.project(berthPins[i]);
      el.setAttribute('x',x);el.setAttribute('y',y);
    });
    if(!wide)return;
    // Split the projected points evenly, then route leaders in screen order.
    // Five labels on each edge remain tappable even at low viewing angles.
    const sorted=[...tags].sort((a,b)=>a.x-b.x);
    const w=sorted[0].button.offsetWidth,pad=width<650?5:12;
    for(const side of [-1,1]){
      const column=sorted.splice(0,tags.length/2).sort((a,b)=>a.y-b.y);
      const gap=height/column.length;
      const edge=side<0?w+pad:width-w-pad;
      column.forEach((tag,i)=>{
        const y=(i+.5)*gap;
        tag.button.style.left=(side<0?pad:width-pad-w)+'px';
        tag.button.style.top=y+'px';
        tag.line.setAttribute('d',`M${tag.x} ${tag.y} L${edge-side*12} ${y} H${edge}`);
        tag.dot.setAttribute('cx',tag.x);tag.dot.setAttribute('cy',tag.y);
      });
    }
  }
  function draw(){
    scene.draw(view,home.focus);
    labelScene();
    root.dataset.zoom=view.zoom.toFixed(3);
    scale.textContent=view.zoom.toFixed(1)+'×';
    plus.disabled=view.zoom>=maxZoom;
    minus.disabled=view.zoom<=1;
  }
  function tick(now){
    frameId=0;
    if(animation){
      const {from,to,start}=animation;
      const t=clamp((now-start)/390),f=t*t*(3-2*t);
      view={yaw:mix(from.yaw,to.yaw,f),tilt:mix(from.tilt,to.tilt,f),
        zoom:mix(from.zoom,to.zoom,f),focus:blend(from.focus,to.focus,f)};
      if(t===1){view=to;animation=null;}
      else requestDraw();
    }
    draw();
  }
  function requestDraw(){
    if(!frameId && !root.hidden)frameId=requestAnimationFrame(tick);
  }
  function moveTo(next){
    if(reduced.matches){animation=null;view=next;}
    else{
      const delta=next.yaw-view.yaw;
      const yaw=view.yaw+Math.atan2(Math.sin(delta),Math.cos(delta));
      animation={from:view,to:{...next,yaw},start:performance.now()};
    }
    requestDraw();
  }
  function highlight(id){
    selected=id;
    root.dataset.selection=id??'';
    scene.highlight(id);
    const area=areas.find(a=>a.id===id);
    title.textContent=area?area.name+' · '+area.scale:'全站总览';
    detail.hidden=!area && here.id==='all';
    detail.textContent=area?'查看平面图 ↗':'当前区域 ↗';
  }
  function reset(){
    highlight(null);
    moveTo(home);
  }
  function focus(id,point){
    highlight(id);
    // A below-deck view exposes the hub under the three concentric tracks.
    const tilt=id==='DOCK'?-.69:id==='CARGO'?-.53:id==='POWER'?1.03:
      id==='DRIVE'||id==='R0'?1.13:view.tilt;
    const minimum=id==='R0'||id==='DRIVE'?4.8:id==='DOCK'||id==='R88'||id==='hangar'?3.2:2.35;
    const zoom=clamp(Math.max(view.zoom*1.9,minimum),1,maxZoom);
    moveTo({...view,tilt,zoom,focus:point});
  }
  function magnify(factor,pivot){
    animation=null;
    const zoom=clamp(view.zoom*factor,1,maxZoom);
    let focus=view.focus;
    if(zoom===1){focus=home.focus;highlight(null);}
    else if(zoom<view.zoom)focus=blend(home.focus,focus,(zoom-1)/(view.zoom-1));
    else if(pivot)focus=blend(focus,pivot,1-view.zoom/zoom);
    view={...view,zoom,focus};
    requestDraw();
  }
  for(const tag of tags)listen(tag.button,'click',()=>{
    focus(tag.id,tag.id===here.id?playerPoint:stationPins[tag.id]);
  });
  listen(plus,'click',()=>magnify(1.4));
  listen(minus,'click',()=>magnify(1/1.4));
  listen(control('reset'),'click',reset);
  listen(detail,'click',()=>select(selected??here.id));
  function local(event){
    const rect=canvas.getBoundingClientRect();
    const x=event.clientX-rect.left-rect.width/2,y=event.clientY-rect.top-rect.height/2;
    const [u,v]=window.LakeOrientation?.delta(x,y)??[x,y];
    return [width/2+u,height/2+v];
  }
  listen(canvas,'wheel',e=>{
    e.preventDefault();
    const amount=e.deltaY*(e.deltaMode?.04:.0017);
    magnify(Math.exp(clamp(-amount,-.6,.6)),scene.pick(...local(e)).point);
  });
  listen(canvas,'keydown',e=>{
    const dx=(e.code==='ArrowRight')-(e.code==='ArrowLeft');
    const dy=(e.code==='ArrowUp')-(e.code==='ArrowDown');
    if(dx||dy){
      animation=null;
      view={...view,yaw:view.yaw+dx*.14,tilt:limitTilt(view.tilt+dy*.12)};
      requestDraw();
    }else if(e.key==='+' || e.key==='=')magnify(1.4);
    else if(e.key==='-')magnify(1/1.4);
    else if(e.key==='Home')reset();
    else return;
    e.preventDefault();
  });
  listen(canvas,'pointerdown',e=>{
    if(e.button!==0 || pointers.size>=2)return;
    animation=null;
    canvas.setPointerCapture(e.pointerId);
    const [x,y]=local(e);
    pointers.set(e.pointerId,{x,y,x0:x,y0:y,moved:false});
    if(pointers.size>1)for(const p of pointers.values())p.moved=true;
  });
  listen(canvas,'pointermove',e=>{
    const p=pointers.get(e.pointerId);
    if(!p)return;
    const [x,y]=local(e);
    if(!p.moved && Math.hypot(x-p.x0,y-p.y0)<5)return;
    p.moved=true;
    if(pointers.size===2){
      const [a,b]=pointers.values(),other=p===a?b:a;
      const old=Math.hypot(p.x-other.x,p.y-other.y);
      if(old>4)magnify(Math.hypot(x-other.x,y-other.y)/old);
    }else{
      view={...view,yaw:view.yaw-(x-p.x)*5/width,tilt:limitTilt(view.tilt+(y-p.y)*3/height)};
      requestDraw();
    }
    p.x=x;p.y=y;
  });
  listen(canvas,'pointerup',e=>{
    const p=pointers.get(e.pointerId);
    pointers.delete(e.pointerId);
    if(!p || p.moved)return;
    const [x,y]=local(e);
    const [px,py]=scene.project(playerPoint);
    if(Math.hypot(x-px,y-py)<12)return focus(here.id==='all'?null:here.id,playerPoint);
    const pin=view.zoom<1.22 && tags.find(tag=>Math.hypot(x-tag.x,y-tag.y)<6);
    if(pin)return focus(pin.id,stationPins[pin.id]);
    const hit=scene.pick(x,y);
    focus(hit.id,hit.point);
  });
  for(const type of ['lostpointercapture','pointercancel'])listen(canvas,type,e=>pointers.delete(e.pointerId));
  const clear=()=>pointers.clear();
  listen(window,'blur',clear);
  listen(document,'visibilitychange',clear);
  function resize(){
    if(root.hidden || !canvas.clientWidth || !canvas.clientHeight)return;
    width=canvas.clientWidth;height=canvas.clientHeight;
    scene.resize(width,height);
    draw();
  }
  const observer=new ResizeObserver(resize);
  function hide(){
    observer.disconnect();
    root.hidden=true;
    cancelAnimationFrame(frameId);
    animation=null;frameId=0;clear();
  }
  signal.addEventListener('abort',()=>{hide();scene?.dispose();},{once:true});
  function show(location){
    scene??=createAtlasScene(canvas);
    if(!scene)return false;
    here=location;
    playerPoint=atlasPoint(here);
    view=home;
    highlight(null);
    for(const tag of tags){
      tag.button.classList.toggle('is-here',tag.id===here.id);
      tag.line.parentNode.classList.toggle('is-here',tag.id===here.id);
    }
    root.hidden=false;
    observer.observe(canvas);
    resize();
    return true;
  }
  return {show,hide};
}
