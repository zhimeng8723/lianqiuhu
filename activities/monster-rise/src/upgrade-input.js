export const UPGRADE_INPUT_DELAY=650;
const COMBAT_KEYS=new Set(['KeyJ','KeyK','Space']);

// Track physical input independently of Input.clear(): opening a menu must not
// turn an attack that is still held into a fresh ability-selection gesture.
export class UpgradeInputGuard {
  constructor(cards,hint,{choose,root=document,windowRoot=window,now=()=>performance.now(),touch=()=>matchMedia('(pointer:coarse)').matches}={}){
    Object.assign(this,{cards,hint,choose,root,now,touch});
    this.buttons=new Set();this.keys=new Set();this.pointers=new Set();this.active=false;this.lastMouse=null;
    root.addEventListener('pointerdown',e=>this.pointerDown(e),true);
    root.addEventListener('mousedown',e=>{if([0,2].includes(e.button))this.buttons.add(e.button);},true);
    root.addEventListener('pointerup',e=>this.pointerUp(e),true);
    root.addEventListener('pointercancel',e=>this.pointerUp(e,true),true);
    root.addEventListener('mouseup',e=>{this.buttons.delete(e.button);this.update();},true);
    for(const type of ['pointermove','mousemove'])root.addEventListener(type,e=>this.move(e),true);
    root.addEventListener('keydown',e=>this.keyDown(e),true);
    root.addEventListener('keyup',e=>{this.keys.delete(e.code);this.update();},true);
    cards.addEventListener('click',e=>this.click(e));
    windowRoot.addEventListener('blur',()=>{this.buttons.clear();this.keys.clear();this.pointers.clear();this.resetIntent();});
  }
  held(){return this.buttons.size+this.keys.size+this.pointers.size>0;}
  card(target){const card=target?.closest?.('[data-upgrade]');return card&&this.cards.contains(card)?card:null;}
  resetIntent(){this.ready=false;this.mouseArmed=false;this.keyboardArmed=false;this.token=null;this.origin=this.lastMouse&&{...this.lastMouse};}
  open(){this.active=true;this.openedAt=this.now();this.resetIntent();this.update();}
  close(){this.active=false;this.resetIntent();}
  update(){
    if(!this.active)return;
    if(!this.ready&&this.now()-this.openedAt>=UPGRADE_INPUT_DELAY&&!this.held()){this.ready=true;this.origin=this.lastMouse&&{...this.lastMouse};}
    const armed=this.ready&&(this.touch()||this.mouseArmed||this.keyboardArmed);
    for(const card of this.cards.querySelectorAll('[data-upgrade]')){card.disabled=!this.ready;card.setAttribute('aria-disabled',String(!armed));card.setAttribute('aria-describedby','upgrade-input-hint');}
    this.cards.dataset.inputReady=String(armed);
    this.hint.textContent=!this.ready?'请先松开攻击，稍候选择能力':armed?(this.touch()?'轻触能力卡片选择 · 世界已暂停':'点击能力卡片选择 · 也可按 Tab、Enter'): '松开攻击并移动鼠标后选择 · 或按 Tab、Enter';
  }
  pointerDown(e){
    const mouse=e.pointerType==='mouse'||!e.pointerType,card=this.card(e.target),free=!this.held();
    this.update();
    const allowed=this.active&&this.ready&&free&&card&&(mouse?e.button===0&&this.mouseArmed:true);
    if(mouse){if([0,2].includes(e.button))this.buttons.add(e.button);if(Number.isFinite(e.clientX))this.lastMouse={x:e.clientX,y:e.clientY};}
    else this.pointers.add(e.pointerId);
    if(!this.active)return;
    if(allowed)this.token={card,pointerId:e.pointerId,released:false};
    // Every leftover attack restarts the quiet interval: natural drift during
    // a continuing click stream must never become an intentional choice.
    else{this.openedAt=this.now();this.resetIntent();this.update();}
  }
  pointerUp(e,cancelled=false){
    if(e.pointerType==='mouse'||!e.pointerType)this.buttons.delete(e.button);
    this.pointers.delete(e.pointerId);
    if(this.token?.pointerId===e.pointerId){
      if(cancelled||this.card(e.target)!==this.token.card)this.token=null;
      else this.token.released=true;
    }
    this.update();
  }
  move(e){
    if(e.pointerType&&e.pointerType!=='mouse')return;
    this.update();
    const point={x:e.clientX,y:e.clientY};if(!Number.isFinite(point.x)||!Number.isFinite(point.y))return;
    this.lastMouse=point;
    if(!this.active||!this.ready||this.held()||e.buttons||this.root.pointerLockElement)return;
    if(!this.origin)this.origin=point;
    if(Math.hypot(point.x-this.origin.x,point.y-this.origin.y)>=8)this.mouseArmed=true;
    this.update();
  }
  keyDown(e){
    this.update();const card=this.card(e.target),free=!this.held();
    if(this.active&&this.ready&&free&&!e.repeat){
      if(e.code==='Tab'){
        const firstIntent=!this.keyboardArmed;this.keyboardArmed=true;this.update();
        // The first Tab enters the paused choice dialog instead of reaching the
        // still-visible sound/pause controls behind it.
        if(firstIntent){e.preventDefault();this.cards.querySelectorAll('[data-upgrade]')[0]?.focus?.();}
      }
      else if(card&&this.keyboardArmed&&['Enter','Space'].includes(e.code))this.token={card,key:e.code};
    }
    if(COMBAT_KEYS.has(e.code)){
      this.keys.add(e.code);
      if(this.active&&this.token?.key!==e.code){this.openedAt=this.now();this.resetIntent();this.update();}
    }
  }
  click(e){
    if(!this.active)return;
    const card=this.card(e.target),token=this.token;
    if(!card)return;
    const keyboard=e.detail===0&&!!token?.key;
    const allowed=this.ready&&card===token?.card&&(keyboard||token?.released&&(!e.pointerId||e.pointerId===token.pointerId));
    e.preventDefault();e.stopImmediatePropagation();this.token=null;
    if(allowed){this.close();this.choose(card.dataset.upgrade);}
  }
}
