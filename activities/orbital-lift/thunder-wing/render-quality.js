const QUALITY_LEVELS=['low','medium','high'];
const RESOLUTION={low:{ratio:1.5,pixels:1200000},medium:{ratio:2,pixels:2400000},high:{ratio:2.5,pixels:4000000}};

export function resolveRenderQuality(preference='auto',coarsePointer=false) {
  return QUALITY_LEVELS.includes(preference)?preference:coarsePointer?'medium':'high';
}

/** Keep scene detail separate from effect density, bounded by framebuffer cost. */
export function getRenderPixelRatio({quality='high',devicePixelRatio=1,width=1,height=1,maxTextureSize=Infinity}={}) {
  const settings=RESOLUTION[quality]||RESOLUTION.high;
  const w=Math.max(1,Number(width)||1),h=Math.max(1,Number(height)||1);
  const device=Number.isFinite(devicePixelRatio)&&devicePixelRatio>0?devicePixelRatio:1;
  const textureLimit=Number.isFinite(maxTextureSize)&&maxTextureSize>0?maxTextureSize:Infinity;
  return Math.min(device,settings.ratio,Math.max(1,Math.sqrt(settings.pixels/(w*h))),textureLimit/Math.max(w,h));
}

/** Several sustained samples are needed to change quality; startup stalls do not count. */
export function createAdaptiveQuality({initialQuality='medium',maxQuality='high',windowSeconds=4,warmupSeconds=4,targetFps=30}={}) {
  let quality=resolveRenderQuality(initialQuality),ceiling=resolveRenderQuality(maxQuality);
  let duration=0,frames=0,slow=0,fast=0,longFrames=0,warmup=warmupSeconds,fps=0;
  function reset(value=quality,maximum=ceiling) {
    quality=resolveRenderQuality(value);ceiling=resolveRenderQuality(maximum);
    duration=frames=slow=fast=longFrames=0;warmup=warmupSeconds;fps=0;
  }
  function sample(frameTime) {
    if(!Number.isFinite(frameTime)||frameTime<=0)return null;
    // Ignore isolated loading/resume stalls, but count sustained very slow
    // rendering so struggling devices can still finish warmup and reduce work.
    longFrames=frameTime>.12?longFrames+1:0;
    if(longFrames>0&&longFrames<3)return null;
    if(warmup>0){warmup=Math.max(0,warmup-frameTime);return null;}
    duration+=frameTime;frames++;
    if(duration<windowSeconds)return null;
    const average=duration/frames;fps=Math.round(1/average);duration=frames=0;
    const index=QUALITY_LEVELS.indexOf(quality),maximum=QUALITY_LEVELS.indexOf(ceiling);
    const isSlow=index>0&&average>1/Math.max(targetFps*.86,quality==='high'?38:26);
    const isFast=index<maximum&&average<1/Math.max(targetFps*1.14,quality==='low'?44:57);
    slow=isSlow?slow+1:0;fast=isFast?fast+1:0;
    if(slow<2&&fast<3)return null;
    quality=QUALITY_LEVELS[index+(slow>=2?-1:1)];slow=fast=0;
    return quality;
  }
  return {sample,reset,get quality(){return quality;},get fps(){return fps;}};
}
