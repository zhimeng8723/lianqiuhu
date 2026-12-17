// Hold state and one-tick edges are separate so a tap between frames is never lost.
const actions={KeyE:'interact', KeyR:'reload', KeyQ:'freeze', Space:'jump',
  ControlLeft:'dash',ControlRight:'dash',KeyC:'dash',Digit1:'0',Digit2:'1',Digit3:'2'};
const movement=['KeyW','KeyS','KeyA','KeyD','ShiftLeft','ShiftRight'];
export function bindInput(root,signal,{settings,pause,skip}) {
  const canvas=root.querySelector('canvas'), stick=root.querySelector('.rb-stick');
  const held=new Set(), taps=new Set(), touches=new Map();
  const listen=(target,type,fn)=>target.addEventListener(type,fn,{signal});
  const locked=()=>document.pointerLockElement===canvas;
  let mouseAim=false, mouseFire=false, touchAim=false, stickX=0, stickY=0;
  let yaw=0,pitch=0,dx=0,dy=0,active=false,playing=false,hadLock=false,choice;
  const aiming=()=>mouseAim||touchAim;
  function moveStick(x,y) {
    stickX=x; stickY=y;
    stick.style.setProperty('--x',x*85+'%');
    stick.style.setProperty('--y',y*85+'%');
  }
  function reset() {
    for(const [id,t] of touches) if(t.node.hasPointerCapture(id)) t.node.releasePointerCapture(id);
    held.clear(); taps.clear(); touches.clear();
    choice=undefined;
    mouseAim=touchAim=mouseFire=false;
    dx=dy=0;
    moveStick(0,0);
    root.querySelector('[data-key="aim"]').setAttribute('aria-pressed','false');
  }
  function enable(value,play) {
    if(value!==active||play!==playing) reset();
    active=value; playing=play;
    if(!active) {
      hadLock=false;
      if(locked()) document.exitPointerLock();
    }
  }
  function capture() {
    if(!active || locked() || matchMedia('(pointer:coarse)').matches) return;
    try {
      canvas.requestPointerLock?.()?.then(()=>{
        if((signal.aborted||!active)&&locked())document.exitPointerLock();
      }).catch(()=>{});
    } catch { /* Keep drag controls. */ }
  }
  function turn(mx,my,touch=false) {
    const [x,y]=window.LakeOrientation?.delta(mx,my)??[mx,my];
    const sensitivity=settings.sensitivity*(aiming()?.59:1)*(touch?.0054:.00235);
    yaw-=x*sensitivity;
    pitch=Math.max(-1.38,Math.min(1.38,pitch-y*sensitivity));
    dx+=x; dy+=y;
  }
  function action(key) {
    if(key==='aim') {
      touchAim=!touchAim;
      root.querySelector('[data-key="aim"]').setAttribute('aria-pressed',String(touchAim));
    } else if(/^[012]$/.test(key)) choice=Number(key);
    else taps.add(key);
  }
  listen(window,'keydown',e=>{
    if(!active||e.isComposing||e.altKey||e.metaKey) return;
    if(e.ctrlKey&&e.code!=='ControlLeft'&&e.code!=='ControlRight'&&!movement.includes(e.code)) return;
    if(e.code==='Escape'||e.code==='KeyP') {
      e.preventDefault();
      if(!e.repeat) pause();
      return;
    }
    if(!playing) {
      if(['Space','Enter','KeyE'].includes(e.code)) {
        e.preventDefault();
        if(!e.repeat) skip();
      }
      return;
    }
    if(!movement.includes(e.code)&&!actions[e.code]) return;
    e.preventDefault();
    // A key held through a cut or pause must not re-arm after reset().
    if(e.repeat)return;
    held.add(e.code);
    if(actions[e.code]) action(actions[e.code]);
  });
  listen(window,'keyup',e=>held.delete(e.code));
  listen(document,'pointerlockchange',()=>{
    if(locked()&&!active) { document.exitPointerLock(); return; }
    if(hadLock&&!locked()&&active) pause();
    hadLock=locked();
  });
  listen(canvas,'contextmenu',e=>e.preventDefault());
  listen(canvas,'mousedown',e=>{
    if(!active||e.sourceCapabilities?.firesTouchEvents) return;
    e.preventDefault();
    if(!playing) return;
    if(e.button===0) {mouseFire=true;taps.add('fire');}
    if(e.button===2) mouseAim=true;
  });
  listen(window,'mouseup',e=>{
    if(e.button===0) mouseFire=false;
    if(e.button===2) mouseAim=false;
  });
  listen(document,'mousemove',e=>{
    if(active&&playing&&(locked()||mouseFire||mouseAim)) turn(e.movementX,e.movementY);
  });
  listen(root,'pointerdown',e=>{
    if(!active||!playing||e.pointerType==='mouse') return;
    const node=e.target.closest('[data-key],canvas');
    if(!node) return;
    e.preventDefault();
    const key=node.dataset.key||'look';
    if([...touches.values()].some(t=>t.key===key)) return;
    touches.set(e.pointerId,{key,node,x:e.clientX,y:e.clientY});
    node.setPointerCapture(e.pointerId);
    if(key!=='look'&&key!=='stick') action(key);
  });
  listen(root,'pointermove',e=>{
    const t=touches.get(e.pointerId);
    if(!t) return;
    const mx=e.clientX-t.x,my=e.clientY-t.y;
    if(t.key==='stick') {
      const [x,y]=window.LakeOrientation?.delta(mx,my)??[mx,my];
      const d=Math.max(stick.clientWidth*.33,Math.hypot(x,y));
      moveStick(x/d,y/d);
    } else if(t.key==='look'||t.key==='fire') {
      if(t.key==='look'||![...touches.values()].some(v=>v.key==='look')) turn(mx,my,true);
      t.x=e.clientX;t.y=e.clientY;
    }
  });
  for(const type of ['pointerup','pointercancel','lostpointercapture']) listen(root,type,e=>{
    const touch=touches.get(e.pointerId);
    if(touch?.key==='stick') moveStick(0,0);
    if(type==='pointercancel'&&touch) taps.delete(touch.key);
    touches.delete(e.pointerId);
  });
  listen(window,'blur',pause);
  listen(document,'visibilitychange',()=>{if(document.hidden) pause();});
  listen(window,'resize',reset);
  signal.addEventListener('abort',()=>enable(false,false),{once:true});
  return {
    enable,capture,reset,
    pending:()=>taps.has('fire')||taps.has('freeze')||taps.has('dash'),
    face(p) {yaw=p.yaw;pitch=p.pitch;},
    get view() {return {yaw,pitch,dx,dy};},
    endFrame() {dx=dy=0;},
    read() {
      const pressed=key=>Number(held.has(key));
      const input={yaw,pitch,forward:pressed('KeyW')-pressed('KeyS')-stickY,
        right:pressed('KeyD')-pressed('KeyA')+stickX,aim:aiming(),weapon:choice,
        sprint:held.has('ShiftLeft')||held.has('ShiftRight')||stickY<-.9,
        fire:mouseFire||[...touches.values()].some(t=>t.key==='fire')};
      for(const key of taps) input[key]=true;
      taps.clear();choice=undefined;
      return input;
    }
  };
}
