// Soft shoe contact: a rounded heel followed by a short, low-passed sole brush.
function makeStep(context,variant) {
  const rate=context.sampleRate, duration=.18, size=Math.floor(rate*duration);
  const buffer=context.createBuffer(1,size,rate), samples=buffer.getChannelData(0);
  let noise=0;
  for(let i=0;i<size;i++) {
    const t=i/rate, attack=1-Math.exp(-t/.008), fade=Math.max(0,1-t/duration);
    noise+=(Math.random()*2-1-noise)*Math.min(1,1100/rate*6.28);
    const heel=Math.sin(2*Math.PI*(85+variant*4)*t)*Math.exp(-t/.028)*.3;
    const brush=noise*Math.exp(-Math.max(0,t-.025)/.045)*Math.min(1,t/.025)*.25;
    samples[i]=(heel+brush)*attack*fade;
  }
  return buffer;
}

export function createFootsteps(soundApi,signal) {
  let context,bus,bank,variant=0,closed=false;
  const enabled=()=>soundApi?.getEnabled?Boolean(soundApi.getEnabled()):
    typeof window==='undefined' || !window.PlayloopAudio?.getEnabled || Boolean(window.PlayloopAudio.getEnabled());
  function syncEnabled() {
    if(bus) bus.gain.value=enabled()?1:0;
  }
  signal.addEventListener('abort',()=>{
    closed=true;
    if(bus) {bus.gain.value=0; bus.disconnect();}
    context=bus=bank=null;
  },{once:true});
  return {
    unlock(audioContext) {
      if(closed || !audioContext || context) return;
      context=audioContext;
      bus=context.createGain(); bus.connect(context.destination);
      bank=[0,1,2,3].map(i=>makeStep(context,i));
      syncEnabled();
    },
    syncEnabled,
    playStep() {
      if(closed || !enabled() || !context || !bank) return;
      const source=context.createBufferSource();
      source.buffer=bank[variant++%bank.length];
      source.connect(bus); source.start();
    }
  };
}
