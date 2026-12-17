export class Input {
  constructor(canvas,{active,gesture,pause,drag,lockAllowed=active,deviceChanged=()=>{},activateSkill=()=>{},hasActiveSkills=()=>false}) {
    this.canvas=canvas;this.active=active;this.gesture=gesture;this.lockAllowed=lockAllowed;this.hasActiveSkills=hasActiveSkills;this.cursorMode=false;
    this.keys=new Set();this.pointers=new Map();this.mouseButtons=new Set();this.joy={x:0,y:0};this.dash=false;this.skill=false;this.attackQueued=false;
    this.stick=document.querySelector('#joystick');this.knob=document.querySelector('#knob');this.lockHint=document.querySelector('#pointer-lock-hint');
    this.pointerMedia=matchMedia('(pointer:coarse)');this.touchControls=this.pointerMedia.matches;this.locked=false;this.lockPending=false;this.lockLostAt=-Infinity;
    const updateDevice=()=>{this.touchControls=this.pointerMedia.matches;document.documentElement.dataset.inputMode=this.touchControls?'touch':'mouse';for(const id of ['attack','dash','skill'])document.getElementById(id).tabIndex=this.touchControls?0:-1;this.clear();deviceChanged();this.syncPointerLock();};
    this.pointerMedia.addEventListener('change',updateDevice);updateDevice();
    const capture=(el,e,kind)=>{if(!active())return false;e.preventDefault();gesture();this.pointers.set(e.pointerId,{kind,x:e.clientX,y:e.clientY});try{el.setPointerCapture(e.pointerId);}catch{}return true;};
    this.stick.addEventListener('pointerdown',e=>{if(!this.touchControls||[...this.pointers.values()].some(p=>p.kind==='joy'))return;if(capture(this.stick,e,'joy'))this.moveStick(e);});
    for(const [id,kind] of [['attack','attack'],['dash','dash'],['skill','skill']])document.querySelector('#'+id).addEventListener('pointerdown',e=>{if(this.touchControls&&capture(e.currentTarget,e,kind)){if(kind==='dash')this.dash=true;else if(kind==='skill')this.skill=true;else this.attackQueued=true;}});
    canvas.addEventListener('pointerdown',e=>{if(this.touchControls||e.pointerType!=='mouse')capture(canvas,e,'look');});
    document.addEventListener('pointermove',e=>{const p=this.pointers.get(e.pointerId);if(!p||!active())return;if(p.kind==='joy')this.moveStick(e);else if(p.kind==='look'){drag(e.clientX-p.x,e.clientY-p.y);p.x=e.clientX;p.y=e.clientY;}});
    const release=e=>{const p=this.pointers.get(e.pointerId);if(p?.kind==='joy'){this.joy={x:0,y:0};this.knob.style.transform='';}this.pointers.delete(e.pointerId);};
    document.addEventListener('pointerup',release);document.addEventListener('pointercancel',release);document.addEventListener('lostpointercapture',release);
    canvas.addEventListener('mousedown',e=>{
      if(this.touchControls||!active()||![0,2].includes(e.button))return;
      e.preventDefault();gesture();if(this.cursorMode){this.requestPointerLock();return;}this.mouseButtons.add(e.button);
      if(e.button===0)this.attackQueued=true;else this.skill=true;
      if(!this.isPointerLocked())this.mouseLook={x:e.clientX,y:e.clientY};
      this.requestPointerLock();
    });
    document.addEventListener('mousemove',e=>{
      if(this.touchControls||!active())return;
      if(this.isPointerLocked())drag(e.movementX,e.movementY);
      else if(this.mouseLook){drag(e.clientX-this.mouseLook.x,e.clientY-this.mouseLook.y);this.mouseLook={x:e.clientX,y:e.clientY};}
    });
    document.addEventListener('mouseup',e=>{this.mouseButtons.delete(e.button);if(!this.mouseButtons.size)this.mouseLook=null;});
    document.addEventListener('pointerlockchange',()=>{
      const locked=this.isPointerLocked(),lost=this.locked&&!locked;this.locked=locked;this.lockPending=false;
      if(locked)this.mouseLook=null;
      // Browsers can consume Escape or deliver it after the unlock notification.
      if(lost){this.clear();if(!this.touchControls&&!this.cursorMode&&lockAllowed()){this.lockLostAt=performance.now();pause();}}
      this.syncPointerLock();
    });
    document.addEventListener('pointerlockerror',()=>this.lockFailed());
    document.addEventListener('keydown',e=>{
      if(e.code==='Escape'){if(!e.repeat&&performance.now()-this.lockLostAt>250){e.preventDefault();pause();}return;}
      if(!active())return;
      if(e.code==='Tab'&&!this.touchControls&&hasActiveSkills()){
        e.preventDefault();if(!e.repeat){gesture();this.clear();if(this.cursorMode)this.requestPointerLock();else{this.cursorMode=true;this.syncPointerLock();}}return;
      }
      if(['KeyQ','KeyE'].includes(e.code)){
        e.preventDefault();if(!e.repeat){gesture();activateSkill(e.code==='KeyQ'?'heal':'shield');}return;
      }
      if(['Enter','Space'].includes(e.code)&&e.target?.closest?.('[data-active-skill]'))return;
      if(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyJ','KeyK','Space'].includes(e.code)){e.preventDefault();gesture();this.keys.add(e.code);if(!e.repeat&&e.code==='Space')this.dash=true;if(!e.repeat&&e.code==='KeyK')this.skill=true;if(e.code==='KeyJ')this.attackQueued=true;}
    });
    document.addEventListener('keyup',e=>this.keys.delete(e.code));canvas.addEventListener('contextmenu',e=>e.preventDefault());
  }
  isPointerLocked(){return document.pointerLockElement===this.canvas;}
  requestPointerLock(){
    this.cursorMode=false;
    if(this.touchControls||!this.lockAllowed()||this.isPointerLocked()||this.lockPending)return;
    if(!this.canvas.requestPointerLock){this.lockFailed();return;}
    this.lockPending=true;
    try{this.canvas.requestPointerLock()?.catch(()=>this.lockFailed());}catch{this.lockFailed();}
  }
  lockFailed(){this.lockPending=false;if(this.lockHint)this.lockHint.textContent='点击画面重试锁定鼠标 · 左键攻击 / 右键践踏 · 未锁定时按住鼠标拖动视角';this.syncPointerLock();}
  syncPointerLock(){
    if(!this.lockAllowed()||this.touchControls)this.cursorMode=false;
    const allowed=!this.touchControls&&this.lockAllowed()&&!this.cursorMode;
    document.documentElement.dataset.skillCursor=String(this.cursorMode);
    // A request can finish after a menu opens; release that late lock as well.
    if(!allowed&&this.isPointerLocked())document.exitPointerLock();
    if(this.lockHint){this.lockHint.hidden=this.touchControls||!this.active()||this.isPointerLocked();if(this.cursorMode)this.lockHint.textContent='点击主动技能释放 · 点击画面或按 Tab 继续环视';else if(!this.lockPending)this.lockHint.textContent='点击画面开始操控 · Esc 暂停';}
  }
  moveStick(e){const r=this.stick.getBoundingClientRect(),range=r.width*.33;let x=(e.clientX-r.left-r.width/2)/range,y=(e.clientY-r.top-r.height/2)/range;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l;}this.joy={x:Math.abs(x)<.12?0:x,y:Math.abs(y)<.12?0:-y};this.knob.style.transform=`translate(${x*range}px,${y*range}px)`;}
  read(yaw=Math.PI){const k=this.keys;let x=this.joy.x+(k.has('KeyD')||k.has('ArrowRight')?1:0)-(k.has('KeyA')||k.has('ArrowLeft')?1:0),z=this.joy.y+(k.has('KeyW')||k.has('ArrowUp')?1:0)-(k.has('KeyS')||k.has('ArrowDown')?1:0);const l=Math.hypot(x,z);if(l>1){x/=l;z/=l;}const result={moveX:(-x*Math.cos(yaw)+z*Math.sin(yaw))||0,moveZ:(x*Math.sin(yaw)+z*Math.cos(yaw))||0,attackHeld:this.attackQueued||this.mouseButtons.has(0)||k.has('KeyJ')||[...this.pointers.values()].some(p=>p.kind==='attack'),dashPressed:this.dash,skillPressed:this.skill};this.dash=false;this.skill=false;this.attackQueued=false;return result;}
  clear(){this.keys.clear();this.pointers.clear();this.mouseButtons.clear();this.mouseLook=null;this.joy={x:0,y:0};this.knob.style.transform='';this.dash=false;this.skill=false;this.attackQueued=false;}
}
