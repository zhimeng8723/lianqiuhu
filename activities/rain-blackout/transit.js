// Keep the chapter caption up through the narration before the first radio call.
const closeMs=460, revealMs=760, revealEndMs=2040, hudMs=2360, endMs=2620;
function ease(start,end,time) {
  const t=Math.max(0,Math.min(1,(time-start)/(end-start)));
  return t*t*(3-2*t);
}

// The simulation has already reached the new checkpoint. Only advance the
// presentation clock until the camera and controls are back in place.
export function createTransit(reducedMotion) {
  let elapsedMs=0,skipping=false;
  return function advance(deltaMs,ready,skip) {
    skipping||=skip;
    // Always present one fully covered frame before the expensive first draw,
    // including when skipping or waiting for the platform model.
    const covered=elapsedMs>=closeMs;
    const prepare=elapsedMs===closeMs&&ready&&deltaMs>0;
    const stepMs=Math.min(deltaMs*(skipping?7:1),skipping?240:100);
    elapsedMs=Math.min(elapsedMs+stepMs,covered&&ready?endMs:closeMs);
    const close=ease(0,closeMs,elapsedMs);
    const reveal=ease(revealMs,revealEndMs,elapsedMs);
    const caption=ease(180,closeMs,elapsedMs)*(1-ease(revealEndMs,hudMs,elapsedMs));
    return {
      prepare,draw:prepare||reveal>0,waiting:covered&&!ready,done:elapsedMs===endMs,
      veil:close*(1-reveal),caption,
      hud:1-ease(0,260,elapsedMs)+ease(hudMs,endMs,elapsedMs),
      progress:reducedMotion?1:ease(240,revealEndMs,elapsedMs),
      approach:reducedMotion?0:1-ease(revealMs,endMs,elapsedMs)
    };
  };
}
