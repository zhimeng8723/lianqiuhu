// Swipe up to look up on touchscreens. Mouse drags still pan the scene.
export function dragPitch(startPitchRad,deltaRad,pointerType){
  return startPitchRad+(pointerType==='touch'?-deltaRad:deltaRad);
}

// Only the interior owns this lock. The host has its own lock on the park
// canvas, so never release a lock belonging to a different element.
export function mountMouseLook(view,signal,turn,reset,onUnlock){
  const modal=view.closest('dialog, #lift-modal');
  const locked=()=>document.pointerLockElement===view;
  let wanted=false,active=false,failed=!view.requestPointerLock;
  function release(){
    wanted=false;
    if(locked())document.exitPointerLock();
  }
  function failedRequest(){
    if(wanted && !locked()){wanted=false;failed=true;}
  }
  function request(){
    if(wanted || document.pointerLockElement || !view.requestPointerLock || signal.aborted)return;
    wanted=true;
    try{
      view.requestPointerLock()?.then(()=>{
        if(!wanted && locked())release();
      },failedRequest);
    }catch{failedRequest();}
  }
  document.addEventListener('pointerlockchange',()=>{
    if(locked()){
      if(!wanted)return release();
      active=true;failed=false;
      reset();
      modal.focus({preventScroll:true});
    }else if(active){
      // Browsers can consume Escape entirely while the pointer is locked.
      // Explicit releases (map, assistant, blur, teardown) clear wanted first.
      const spontaneous=wanted;
      active=wanted=false;
      reset();
      modal.classList.remove('lift-clean');
      if(spontaneous && onUnlock && !document.hidden && document.hasFocus())onUnlock();
    }
  },{signal});
  document.addEventListener('pointerlockerror',failedRequest,{signal});
  document.addEventListener('mousemove',event=>{
    if(wanted && locked())turn(event.movementX,event.movementY);
  },{signal});
  // Some browsers consume Escape themselves, others dispatch it to the
  // dialog. The first Escape must keep the current walk alive.
  function unlock(event){
    if(!wanted && !locked())return;
    event.preventDefault();
    event.stopImmediatePropagation();
    release();
  }
  if(!onUnlock){
    modal.addEventListener('cancel',unlock,{capture:true,signal});
    window.addEventListener('keydown',event=>{
      if(event.code==='Escape')unlock(event);
    },{signal});
  }
  signal.addEventListener('abort',release,{once:true});
  return {request,release,locked,get failed(){return failed;}};
}
