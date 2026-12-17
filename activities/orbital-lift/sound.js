import {durationSec,rendezvousSec,contactSec,lockedSec,driveState,ease} from './flight.js?v=drive-1';
import {transferSec} from './watch.js';
import {launchSec,launchPower} from './wing-flight.js';

// A short, non-looping launch sweep follows the shot even if the assistant
// pauses it. Never leave a running source behind a hidden page or a retry.
export function launchSound(context,api){
  if(!context || !api.getEnabled())return;
  const rate=16000,buffer=context.createBuffer(1,rate*launchSec,rate);
  const data=buffer.getChannelData(0);
  let noise=0,phase=0,source,origin;
  for(let i=0;i<data.length;i+=80){
    const t=i/rate,{thrust,clear}=launchPower(t);
    const motor=Math.sin(ease(0,1.65,t)*Math.PI);
    const flyby=Math.exp(-((t-4.36)**2)/.19)+.6*Math.exp(-((t-7.6)**2)/.27);
    const amp=(.11*motor+.2*thrust+.19*flyby)*(1-.57*clear)*(1-ease(9.65,launchSec,t));
    const pitch=2*Math.PI*(39+motor*24+thrust*36+clear*22)/rate;
    for(let j=i;j<i+80;j++){
      noise+=.12*(Math.random()*2-1-noise);
      phase+=pitch;
      data[j]=amp*(noise+.32*Math.sin(phase)+.12*Math.sin(phase*2.03));
    }
  }
  function stop(){
    source?.stop();source?.disconnect();source=null;
  }
  function update(t){
    if(document.hidden || !api.getEnabled())return stop();
    const now=context.currentTime;
    if(source && Math.abs(now-origin-t)<.28)return;
    stop();
    source=context.createBufferSource();source.buffer=buffer;
    source.connect(context.destination);source.start(now,t);origin=now-t;
  }
  return {update,stop};
}

// Interior sound transmitted through the cabin. Pre-mix the short docking tail
// once so dragging the timeline never leaves a running motor or a delayed cue.
export function dockingAudio(context){
  const rate=22050,length=durationSec-rendezvousSec;
  const buffer=context.createBuffer(1,rate*length,rate),samples=buffer.getChannelData(0);
  const tau=Math.PI*2;
  let seed=77,noise=0;
  for(let i=0;i<samples.length;i++){
    const s=i/rate,t=s+rendezvousSec;
    const braking=Math.max(0,1-s/13);
    const drive=Math.sin(tau*(54*s+4.5*s*braking));
    seed=(Math.imul(1664525,seed)+1013904223)>>>0;
    noise=.91*noise+.09*(seed/2147483648-1);
    const motor=t>69 && t<75 ? Math.sin((t-69)*Math.PI/2)**2 : 0;
    samples[i]=Math.min(1,s*2,length-s)*(
      (.026+.072*braking)*drive+.026*Math.sin(tau*81*s)+.018*Math.sin(tau*108.2*s)
      +(.12+.27*braking+.32*motor)*noise+.022*motor*Math.sin(tau*228*s+4*drive));
  }
  function cue(t,hz,volume,decay,impact=false){
    const first=Math.round(rate*(t-rendezvousSec));
    for(let i=first;i<Math.min(samples.length,first+rate*3);i++){
      const s=(i-first)/rate;
      const phase=tau*hz*s+(impact?2.3*Math.sin(s*73)*Math.exp(-s*9):0);
      samples[i]+=volume*Math.min(1,600*s)*Math.exp(-s*decay)*
        (Math.sin(phase)+.26*Math.sin(phase*2.13)+.16*Math.sin(phase*5.07));
    }
  }
  for(const t of [63,65,67,68,69])cue(t,660,.053,10);
  for(const t of [contactSec,72.1,73.4,74.88]){
    cue(t,73,.32,5,true);cue(t+.043,347,.084,13,true);
  }
  cue(lockedSec+.24,554.37,.08,3);cue(lockedSec+.48,830.61,.067,2.3);
  return buffer;
}

// A short precomputed stem follows the car, including at a backwards seek.
// Use the same 8/12 m bay pitches as the terminal and the upper guide rails.
// The air component dies out as density drops, leaving the supplied mix.
export function ascentAudio(context){
  const rate=16000,buffer=context.createBuffer(1,rate*32,rate);
  const samples=buffer.getChannelData(0);
  let low=0,mid=0,seed=732,phase=0;
  const stride=80;
  for(let i=0;i<samples.length;i+=stride){
    const t=i/rate,{heightM,speedMps:v}=driveState(t);
    const active=ease(1.65,5,t)*(1-ease(19,32,t));
    const wind=ease(4,155,v)*Math.exp(-heightM/11800);
    const hz=33+12*Math.log1p(v/4);
    const sweep=ease(4,17,v)*(1-ease(700,960,heightM));
    const pitch=heightM<58?8:12;
    const step=2*Math.PI*hz/rate;
    for(let j=0;j<stride;j++){
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      const noise=seed/2147483648-1;
      low+=.032*(noise-low);
      mid+=.17*(noise-mid);
      phase+=step;
      const height=heightM+v*j/rate;
      const gap=((height+(pitch===8?3:2))/pitch+.5)%1-.5;
      const pass=sweep/(1+gap*gap*78);
      const body=.071*Math.sin(phase+.42*low)+.035*Math.sin(phase*1.99)+.016*Math.sin(phase*5.01);
      samples[i+j]=active*(body+low*(.12+.83*wind)+(.23*wind+.61*pass)*(mid-low)+pass*.11*Math.sin(phase*.53));
    }
  }
  return buffer;
}

// The supplied mix has an 86 BPM pulse and a final hit around 55.9 s.
// Crossfade the last two beats into the matching phrase ten bars earlier,
// before the recording's long release. The loop boundary is the very next
// sample of that phrase. Only the overlap is rewritten, once per decode.
export function prepareRideLoop(buffer){
  const rate=buffer.sampleRate,beatSec=60/86;
  const end=Math.round(56*rate),start=end-Math.round(40*beatSec*rate);
  const overlap=Math.round(2*beatSec*rate);
  if(buffer.length<end)return null;
  for(let ch=0;ch<buffer.numberOfChannels;ch++){
    const data=buffer.getChannelData(ch);
    for(let i=0;i<overlap;i++){
      const a=i/(overlap-1)*Math.PI/2;
      data[end-overlap+i]=data[end-overlap+i]*Math.cos(a)+data[start-overlap+i]*Math.sin(a);
    }
  }
  return {startSec:start/rate,endSec:end/rate};
}

// Let the approach cues and latch impacts read through the same musical bed.
// Fade the entire ride mix (including its baked-in effects) out at handover.
const envelope=[[0,.8],[54,.8],[rendezvousSec+3,.7],[contactSec-2,.56],[lockedSec,.56],[durationSec,0]];
function applyLevel(gain,now,t){
  let level=envelope.at(-1)[1];
  for(let i=1;i<envelope.length;i++){
    const [a,from]=envelope[i-1],[b,to]=envelope[i];
    if(t<b){
      level=from+(to-from)*(t-a)/(b-a);
      break;
    }
  }
  gain.cancelScheduledValues(now);
  gain.setValueAtTime(0,now);
  gain.linearRampToValueAtTime(level,now+.012);
  for(const [at,value] of envelope)if(at>t+.012)gain.linearRampToValueAtTime(value,now+at-t);
}

// The station track has its own two-second fade-in. Schedule it on the same
// audio clock as the ride so a slow frame at the camera cut cannot leave a gap.
export function createSound(context,api,signal) {
  if(!context || signal.aborted)return ()=>{};
  const bus=context.createGain(),effects=context.createGain(),stationBus=context.createGain();
  effects.gain.value=.32;
  bus.connect(context.destination);
  effects.connect(context.destination);
  stationBus.connect(context.destination);
  let buffer=null,loop=null,tail=null,rise=null,music=null,motor=null,drive=null,origin=0,timeSec=0,playing=false;
  let stationBuffer=null,station=null,stationRequested=false;
  function stop(){
    if(music){music.stop();music.disconnect();music=null;}
    if(motor){motor.stop();motor.disconnect();motor=null;}
    if(drive){drive.stop();drive.disconnect();drive=null;}
    if(station){station.stop();station.disconnect();station=null;}
  }
  function startStation(now){
    if(!stationBuffer || station)return;
    const start=origin+transferSec;
    station=context.createBufferSource();
    station.buffer=stationBuffer;
    station.loop=true;
    station.connect(stationBus);
    stationBus.gain.cancelScheduledValues(now);
    stationBus.gain.setValueAtTime(0,now);
    stationBus.gain.linearRampToValueAtTime(.48,now+.25);
    station.start(Math.max(now,start),Math.max(0,now-start)%stationBuffer.duration);
  }
  function sync(){
    if(signal.aborted)return;
    if(!playing || document.hidden || !api.getEnabled()){
      stop();return;
    }
    if(!stationRequested){
      stationRequested=true;
      loadStation();
    }
    // Wait for all ride stems together, but a direct skip needs only the station.
    if(!tail && timeSec<durationSec){
      stop();return;
    }
    const now=context.currentTime;
    // Once aboard, let the music run independently of frame-rate limits.
    if(station && timeSec>=durationSec && now>=origin+durationSec)return;
    if((music || motor) && Math.abs(now-origin-timeSec)<.13){
      startStation(now);
      return;
    }
    stop();
    origin=now-timeSec;
    if(buffer && timeSec<durationSec && (loop || timeSec<buffer.duration)){
      music=context.createBufferSource();
      music.buffer=buffer;
      music.connect(bus);
      let offset=timeSec;
      if(loop){
        const {startSec,endSec}=loop;
        music.loop=true;
        music.loopStart=startSec;
        music.loopEnd=endSec;
        if(offset>=endSec)offset=startSec+(offset-endSec)%(endSec-startSec);
      }
      applyLevel(bus.gain,now,timeSec);
      music.start(now,offset);
      music.stop(origin+durationSec);
    }
    if(rise && timeSec<rise.duration){
      drive=context.createBufferSource();
      drive.buffer=rise;
      drive.connect(effects);
      drive.start(now,timeSec);
    }
    if(tail && timeSec<durationSec){
      motor=context.createBufferSource();
      motor.buffer=tail;
      motor.connect(effects);
      motor.start(Math.max(now,origin+rendezvousSec),Math.max(0,timeSec-rendezvousSec));
    }
    startStation(now);
  }
  window.addEventListener('park-sound-change',sync,{signal});
  document.addEventListener('visibilitychange',sync,{signal});
  signal.addEventListener('abort',()=>{
    stop();bus.disconnect();effects.disconnect();stationBus.disconnect();
    buffer=null;tail=null;rise=null;stationBuffer=null;
  },{once:true});
  async function load(path){
    const response=await fetch(new URL(path,import.meta.url),{signal});
    if(!response.ok)throw new Error('HTTP '+response.status);
    const bytes=await response.arrayBuffer();
    if(!signal.aborted)return context.decodeAudioData(bytes);
  }
  const ready=load('./assets/c1-ride.m4a').then(decoded=>{
    if(!signal.aborted){loop=prepareRideLoop(decoded);buffer=decoded;}
  }).catch(error=>{if(!signal.aborted)console.warn('S1 音轨加载失败',error);}).then(()=>{
    if(signal.aborted)return;
    rise=ascentAudio(context);
    tail=dockingAudio(context);
    sync();
  });
  // Keep the longer exploration track off the launch readiness path.
  async function loadStation(){
    try{
      const decoded=await load('./assets/music/space.mp3');
      if(signal.aborted)return;
      stationBuffer=decoded;
      sync();
    }catch(error){if(!signal.aborted)console.warn('星槎空间站配乐加载失败',error);}
  }
  return Object.assign((t,active)=>{timeSec=t;playing=active;sync();},{ready});
}
