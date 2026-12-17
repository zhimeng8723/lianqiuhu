import {cfFirearms,MAX_PITCH} from './rifle.js';
import {DROP_ITEM,FIRST_ACTION,HEAL,ITEM_TARGET,JUMP,LAST_ACTION,LOOT_ALL,PARACHUTE,PICKUP,RELOAD,SELECT_FIRST,SELECT_SECOND,SWITCH,THROW_FRAG,THROW_SMOKE} from './commands.js';

const isThrowable=id=>id===THROW_FRAG || id===THROW_SMOKE;

export function bindInput(root,signal,{coarse=matchMedia('(pointer:coarse)'),touchSensitivity=()=>1,onThrowableChange=()=>{}}={}) {
  const canvas=root.querySelector('canvas'),stick=root.querySelector('.lr-stick'),fire=root.querySelector('.lr-fire');
  const aimButton=root.querySelector('.lr-aim'), runButton=root.querySelector('.lr-run'), keys=new Set();
  const actions=new Set(), uiActions=[], codes={KeyR:RELOAD,KeyE:PICKUP,KeyF:LOOT_ALL,KeyH:HEAL,KeyQ:SWITCH,KeyG:THROW_FRAG,KeyT:THROW_SMOKE,
    Digit1:SELECT_FIRST,Digit2:SELECT_SECOND};
  const movementKeys=new Set(['KeyA','KeyD','KeyW','KeyS','ArrowLeft','ArrowRight','ArrowUp','ArrowDown']);
  let yaw=0,pitch=0,active=false,hasScope=false,x=0,z=0;
  let viewKick=null, pressKick;
  let mouseAim=false,touchAim=false,mouseFire=false,mouseTap=false,touchTap=false,firePress=0;
  let fragAvailable=false, smokeAvailable=false, equippedThrowable=0, pendingThrow=0, suppressHeldFire=false;
  let stickId=null,lookId=null,fireId=null,stickOrigin,lookPoint,firePoint;
  let portrait=window.innerWidth<window.innerHeight;
  let running=false;
  const listen=(node,type,callback)=>node.addEventListener(type,callback,{signal});
  const locked=()=>document.pointerLockElement===canvas;
  const firstPerson=()=>active==='ground' || active==='waiting' || active==='swim';
  const canLook=()=>firstPerson() || active==='flight' || active==='glide';
  const isAiming=()=>!equippedThrowable && (mouseAim || touchAim);
  const isFiring=()=>!equippedThrowable && !suppressHeldFire && !pendingThrow &&
    (mouseFire || mouseTap || touchTap || fireId!==null);
  const available=id=>id===THROW_FRAG?fragAvailable:smokeAvailable;
  const aimYaw=kick=>kick?Math.atan2(Math.sin(yaw+kick.yaw),Math.cos(yaw+kick.yaw)):yaw;
  const aimPitch=kick=>kick?Math.max(-MAX_PITCH,Math.min(MAX_PITCH,pitch+kick.pitch)):pitch;
  function setRunning(value) {
    if(running===value) return;
    running=value;
    runButton.setAttribute('aria-pressed',String(value));
  }
  function toggleRun() {
    if((active==='ground' || active==='swim') && stickId===null && !isAiming() && !isFiring()) setRunning(!running);
  }
  function equipThrowable(id) {
    if(equippedThrowable===id) return;
    equippedThrowable=id;
    onThrowableChange(id);
  }
  function cancelThrow() {
    const id=pendingThrow;
    pendingThrow=0;
    if(id && available(id)) equipThrowable(id);
  }
  function centerStick() {
    stickId=null; x=z=0;
    stick.style.removeProperty('--x'); stick.style.removeProperty('--y');
  }
  function clear() {
    const captures=[[stick,stickId],[canvas,lookId],[fire,fireId]];
    keys.clear(); actions.clear(); centerStick(); setRunning(false);
    viewKick=null; pressKick=undefined;
    mouseAim=touchAim=mouseFire=mouseTap=touchTap=suppressHeldFire=false;
    lookId=fireId=null;
    pendingThrow=0;
    equipThrowable(0);
    aimButton.setAttribute?.('aria-pressed','false');
    for(const [node,id] of captures) if(id!==null && node.hasPointerCapture?.(id)) node.releasePointerCapture(id);
  }
  function turn(dx,dy,touch=false) {
    const aim=isAiming();
    const base=aim && hasScope ? (touch ? .0022 : .00085) : aim ? .002 : .004;
    const speed=base*(touch?touchSensitivity(aim):1);
    yaw=Math.atan2(Math.sin(yaw+dx*speed),Math.cos(yaw+dx*speed));
    pitch=Math.max(-MAX_PITCH,Math.min(MAX_PITCH,pitch-dy*speed));
  }
  function act(id) {
    if(!(id===PARACHUTE?active==='flight':id===JUMP?firstPerson():active==='ground')) return;
    if(id===HEAL) setRunning(false);
    if(isThrowable(id)) {
      if(!available(id) || pendingThrow) return;
      mouseAim=touchAim=false;
      aimButton.setAttribute?.('aria-pressed','false');
      // A fire button already held when switching cannot fire again until released.
      if(mouseFire || fireId!==null) suppressHeldFire=true;
      mouseTap=touchTap=false;
      equipThrowable(equippedThrowable===id?0:id);
      return;
    }
    if([RELOAD,HEAL,SELECT_FIRST,SELECT_SECOND,SWITCH].includes(id)) equipThrowable(0);
    actions.add(id);
  }
  function pressControl(button,actOnPress) {
    let lastTouchAtMs=-Infinity;
    listen(button,'pointerdown',e=>{
      if(button.disabled || e.button!==0 || e.pointerType==='mouse') return;
      e.preventDefault(); lastTouchAtMs=e.timeStamp; actOnPress();
    });
    listen(button,'click',e=>{
      const touchClick=e.pointerType!=='mouse' || e.sourceCapabilities?.firesTouchEvents;
      if(button.disabled || e.detail && touchClick && e.timeStamp-lastTouchAtMs<750) return;
      actOnPress();
    });
  }
  const jump=()=>act(active==='flight'?PARACHUTE:JUMP);
  pressControl(runButton,toggleRun);
  listen(window,'keydown',e=>{
    if(active && e.code==='KeyV' && !e.ctrlKey && !e.metaKey && !e.altKey) {
      if(!e.repeat) toggleRun();
      return;
    }
    if(!active || (e.target?.closest?.('button,input') && e.code==='Space') ||
      !(codes[e.code] || e.code==='Space' || movementKeys.has(e.code))) return;
    e.preventDefault();
    if(e.code==='Space') {if(!e.repeat) jump();}
    else if(codes[e.code]) {if(!e.repeat) act(codes[e.code]);}
    else {if(!e.repeat) setRunning(false); keys.add(e.code);}
  });
  listen(window,'keyup',e=>keys.delete(e.code));
  listen(stick,'pointerdown',e=>{
    if(!canLook() || active==='flight' || e.button!==0 || stickId!==null) return;
    setRunning(false);
    if(e.pointerType!=='mouse') e.preventDefault();
    stickId=e.pointerId; stickOrigin=[e.clientX,e.clientY]; stick.setPointerCapture(stickId);
  });
  listen(stick,'pointermove',e=>{
    if(e.pointerId!==stickId) return;
    const [dx,dy]=window.LakeOrientation.delta(e.clientX-stickOrigin[0],e.clientY-stickOrigin[1]);
    const distance=Math.hypot(dx,dy), scale=Math.min(1,Math.max(0,(distance-4)/24))/Math.max(1,distance);
    x=dx*scale; z=dy*scale;
    stick.style.setProperty('--x',x*22+'px'); stick.style.setProperty('--y',z*22+'px');
  });
  listen(canvas,'contextmenu',e=>e.preventDefault());
  function startFire() {
    setRunning(false);
    suppressHeldFire=Boolean(equippedThrowable || pendingThrow);
    if(!suppressHeldFire) {
      // The immediate muzzle preview can kick the camera before the next simulation tick.
      pressKick=viewKick; firePress++; return;
    }
    if(equippedThrowable) {
      pendingThrow=equippedThrowable;
      equipThrowable(0);
    }
  }
  function startMouseFire() {
    if(!mouseFire) {
      mouseFire=mouseTap=true;
      startFire();
    }
  }
  listen(canvas,'pointerdown',e=>{
    if(!canLook()) return;
    const mouse=e.pointerType==='mouse';
    if(mouse && e.button===2) {setRunning(false); mouseAim=active==='ground'; return;}
    if(e.button!==0) return;
    if(!mouse) e.preventDefault();
    if(mouse && active==='ground') startMouseFire();
    if(lookId===null) {
      lookId=e.pointerId; lookPoint=[e.clientX,e.clientY];
      if(!mouse) canvas.setPointerCapture(lookId);
    }
    if(mouse && !locked()) {
      try {canvas.requestPointerLock?.()?.catch(()=>{});} catch {}
    }
  });
  listen(canvas,'pointermove',e=>{
    if(locked() || e.pointerId!==lookId) return;
    const delta=window.LakeOrientation.delta(e.clientX-lookPoint[0],e.clientY-lookPoint[1]);
    lookPoint=[e.clientX,e.clientY]; turn(...delta,e.pointerType!=='mouse');
  });
  listen(fire,'pointerdown',e=>{
    if(active!=='ground' || e.button!==0 || fireId!==null || fire.disabled) return;
    if(e.pointerType==='mouse') {startMouseFire(); return;}
    e.preventDefault();
    fireId=e.pointerId; firePoint=[e.clientX,e.clientY]; touchTap=true; startFire();
    fire.setPointerCapture(fireId);
  });
  listen(fire,'pointermove',e=>{
    if(e.pointerId!==fireId) return;
    const delta=window.LakeOrientation.delta(e.clientX-firePoint[0],e.clientY-firePoint[1]);
    firePoint=[e.clientX,e.clientY];
    if(lookId===null && !locked()) turn(...delta,true);
  });
  function releasePointer(e,cancelled) {
    if(e.pointerId===stickId) centerStick();
    if(e.pointerId===lookId) lookId=null;
    if(e.pointerId!==fireId) return;
    fireId=null;
    if(cancelled) {
      touchTap=false;
      cancelThrow();
    }
  }
  for(const node of [stick,canvas,fire]) listen(node,'lostpointercapture',e=>{if(e.target===node) releasePointer(e,true);});
  listen(window,'pointerup',e=>{
    if(e.pointerType==='mouse' || e.pointerType===undefined) {
      if(e.button===2) mouseAim=false;
      if(e.button===0) mouseFire=false;
    }
    if(e.button===0) releasePointer(e,false);
  });
  listen(window,'pointercancel',e=>{
    if(e.pointerType==='mouse') {
      mouseAim=mouseFire=mouseTap=false;
      cancelThrow();
    }
    releasePointer(e,true);
  });
  // Mouse buttons can be chorded. Pointerdown only reports the first pressed button.
  listen(window,'mousedown',e=>{
    if(active!=='ground' || e.sourceCapabilities?.firesTouchEvents || (e.target!==canvas && !locked())) return;
    if(e.button===2) {setRunning(false); mouseAim=true;}
    if(e.button===0) startMouseFire();
  });
  listen(window,'mouseup',e=>{
    if(e.sourceCapabilities?.firesTouchEvents) return;
    if(e.button===0) mouseFire=false;
    if(e.button===2) mouseAim=false;
  });
  listen(document,'mousemove',e=>{if(active && locked()) turn(e.movementX,e.movementY);});
  listen(document,'pointerlockchange',()=>{if(!locked()) clear(); else if(!canLook()) release();});
  for(const [selector,id] of [['.lr-reload',RELOAD],['.lr-heal',HEAL],['.lr-primary',SELECT_FIRST],['.lr-secondary',SELECT_SECOND],['.lr-frag',THROW_FRAG],['.lr-smoke',THROW_SMOKE]])
    pressControl(root.querySelector(selector),()=>act(id));
  pressControl(root.querySelector('.lr-jump'),jump);
  pressControl(root.querySelector('.lr-hop'),jump);
  pressControl(aimButton,()=>{
    if(active!=='ground' || equippedThrowable) return;
    setRunning(false);
    touchAim=!touchAim;
    aimButton.setAttribute?.('aria-pressed',String(touchAim));
  });
  const release=()=>{if(locked()) document.exitPointerLock();};
  const deviceChanged=()=>{clear(); root.classList.toggle('lr-touch',coarse.matches);};
  listen(coarse,'change',deviceChanged); deviceChanged();
  listen(window,'resize',()=>{
    const next=window.innerWidth<window.innerHeight;
    if(next!==portrait) {portrait=next; clear();}
  });
  listen(window,'blur',clear); listen(document,'visibilitychange',clear);
  signal.addEventListener('abort',()=>{clear(); release();},{once:true});
  return {
    queue(command,target=0) {
      if(isThrowable(command)) {act(command); return;}
      if(uiActions.length<8) uiActions.push({command,target});
    },
    autoCollect(target) {
      if(!uiActions.length && !actions.has(PICKUP)) uiActions.push({command:PICKUP,target});
    },
    face(direction) {yaw=direction; pitch=0;},
    setWeapon(gun) {hasScope=Boolean(cfFirearms[gun]?.scopeFov);},
    setThrowableAvailability(frags,smokes) {
      fragAvailable=frags; smokeAvailable=smokes;
      if(equippedThrowable && !available(equippedThrowable)) equipThrowable(0);
    },
    get equippedThrowable(){return equippedThrowable;},
    setViewKick(kick) {
      // Let idle network input settle once the spring moves less than a visible angle.
      viewKick=active==='ground' && kick && (Math.abs(kick.yaw)>1e-5 || Math.abs(kick.pitch)>1e-5)?kick:null;
    },
    get yaw(){return aimYaw(viewKick);}, get pitch(){return aimPitch(viewKick);}, get aim(){return isAiming();},
    get firing(){return isFiring();}, get firePress(){return firePress;},
    activate(mode) {
      if(mode===true) mode='ground';
      if(active!==mode) {clear(); active=mode; if(!canLook()) release();}
    },
    sample() {
      const has=(a,b)=>Number(keys.has(a)||keys.has(b));
      const strafe=x+has('KeyD','ArrowRight')-has('KeyA','ArrowLeft');
      const forward=running?1:-z+has('KeyW','ArrowUp')-has('KeyS','ArrowDown');
      const scale=Math.max(1,Math.hypot(strafe,forward)), cos=Math.cos(yaw), sin=Math.sin(yaw);
      const axis=v=>Math.max(-1,Math.min(1,v/scale));
      const firing=isFiring(), kick=firing && pressKick!==undefined?pressKick:viewKick;
      pressKick=undefined;
      const value=[axis(cos*strafe+sin*forward),axis(sin*strafe-cos*forward),Number(firing),aimYaw(kick),aimPitch(kick)];
      for(let i=FIRST_ACTION;i<=LAST_ACTION;i++) value.push(Number(actions.has(i)));
      if(pendingThrow) {value[pendingThrow]=1; pendingThrow=0;}
      const ui=uiActions.shift();
      if(ui) {
        if(ui.command===DROP_ITEM || ui.command===PICKUP) value[PICKUP]=0;
        value[ui.command]=1; value[ITEM_TARGET]=ui.target;
      }
      mouseTap=touchTap=false; actions.clear(); return value;
    }
  };
}
