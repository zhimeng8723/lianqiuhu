/** Keep preview clicks and rotation tied to one captured pointer at a time. */
export function createPreviewInteraction({canvas,canInteract=()=>true,onDrag=()=>{},onPick=()=>{},slop=5}) {
  let active=null,disposed=false;
  const threshold=Number.isFinite(slop)?Math.max(0,slop):5;

  function release(pointerId) {
    // Capture may already have been lost when the browser cancels a gesture.
    try {
      if(!canvas.hasPointerCapture||canvas.hasPointerCapture(pointerId))canvas.releasePointerCapture?.(pointerId);
    } catch {}
  }
  function cancel() {
    if(!active)return false;
    const pointerId=active.pointerId;
    // Clear first: releasePointerCapture can synchronously report lost capture.
    active=null;release(pointerId);
    return true;
  }
  function down(event) {
    if(disposed||active||!canInteract())return;
    if(event.pointerType!=='touch'&&event.button!==0)return;
    active={pointerId:event.pointerId,startX:event.clientX,startY:event.clientY,lastX:event.clientX,dragging:false};
    try {canvas.setPointerCapture?.(event.pointerId);} catch {}
  }
  function move(event) {
    if(disposed||!active||event.pointerId!==active.pointerId)return;
    if(!canInteract()){cancel();return;}
    const dx=event.clientX-active.lastX;
    active.lastX=event.clientX;
    if(Math.hypot(event.clientX-active.startX,event.clientY-active.startY)>threshold)active.dragging=true;
    if(active.dragging)onDrag(dx,event);
  }
  function up(event) {
    if(disposed||!active||event.pointerId!==active.pointerId)return;
    const click=!active.dragging&&Math.hypot(event.clientX-active.startX,event.clientY-active.startY)<=threshold;
    const allowed=canInteract();
    cancel();
    if(click&&allowed)onPick(event.clientX,event.clientY,event);
  }
  function interrupted(event) {
    if(!active||event.pointerId!==active.pointerId)return;
    if(event.type==='lostpointercapture')active=null;
    else cancel();
  }
  const listeners={pointerdown:down,pointermove:move,pointerup:up,pointercancel:interrupted,lostpointercapture:interrupted};
  for(const [type,handler] of Object.entries(listeners))canvas.addEventListener(type,handler);
  return {
    cancel,
    dispose() {
      if(disposed)return;
      disposed=true;
      for(const [type,handler] of Object.entries(listeners))canvas.removeEventListener(type,handler);
      cancel();
    },
  };
}
