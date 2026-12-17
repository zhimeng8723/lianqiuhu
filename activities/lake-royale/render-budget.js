// Dimensions are relative to the park's already DPR-limited canvas.
const profiles={
  low:      {minScale:.65, maxScale:.90, lobbyFps:12, mapPixels:800,  lootRange:90,  wallSegments:96},
  balanced: {minScale:.72, maxScale:1,   lobbyFps:16, mapPixels:1120, lootRange:120, wallSegments:144},
  high:     {minScale:.80, maxScale:1,   lobbyFps:20, mapPixels:1440, lootRange:150, wallSegments:192},
  ray:      {minScale:.85, maxScale:1,   lobbyFps:24, mapPixels:1600, lootRange:150, wallSegments:224}
};

export const renderProfile=level=>profiles[level] ?? profiles.balanced;

// The park caps the long edge independently of DPR. On very large screens a
// CSS shrink alone could stay above that cap and never reduce the pixel count.
export function surfaceScale(controller,canvas,scale) {
  if(scale===1) return 1;
  const density=controller.size({clientWidth:100,clientHeight:100})[0]/100;
  const edge=Math.max(1,canvas.clientWidth,canvas.clientHeight);
  const cap=Math.max(...controller.size(canvas))/(edge*density);
  // Keep at least the requested fractional reduction in pixel area at the cap.
  return Math.min(scale,cap*Math.sqrt(scale));
}

export function createFrameBudget(level,coarse) {
  const {minScale,maxScale}=renderProfile(level);
  const targetMs=1000/(coarse?30:60);
  let scale=maxScale, elapsedMs=0, samples=0, slow=0, fast=0;
  function reset() {elapsedMs=samples=slow=fast=0;}
  return {
    get scale(){return scale;},
    reset,
    sample(frameMs) {
      // Ignore loading and tab suspension. A single dropped frame must not cause a resize.
      if(!Number.isFinite(frameMs) || frameMs<=0 || frameMs>250) {reset(); return;}
      elapsedMs+=frameMs; samples++;
      if(elapsedMs<900 || samples<10) return;
      const average=elapsedMs/samples;
      slow=average>targetMs*1.22?slow+1:0;
      fast=average<targetMs*1.06?fast+1:0;
      elapsedMs=samples=0;
      // Avoid several consecutive reallocations of both renderers on slow devices.
      if(slow>=2) {scale=average>targetMs*1.65?minScale:Math.max(minScale,scale-.09); reset();}
      else if(fast>=4) {scale=Math.min(maxScale,scale+.045); reset();}
    }
  };
}
