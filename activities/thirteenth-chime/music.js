// Eight bars of 3/4 at 120 BPM fit precisely inside one turn of the clock.
// Each row contains bass, upper chord tones and six eighth notes (0 = rest).
const score=[
  [40,59,64,67, 83,0,79,0,76,78],
  [36,55,60,64, 79,0,0,74,76,0],
  [43,59,62,67, 71,0,74,76,0,79],
  [38,57,62,66, 78,0,0,0,74,0],
  [33,57,60,64, 76,0,81,0,84,83],
  [36,55,60,64, 79,0,76,0,0,74],
  [35,54,59,63, 75,0,78,81,83,0],
  [40,55,59,64, 76,0,0,0,0,78]
];
const keys=[0,3,-2,5,0], answer=[64,67,71,69,72,67,66,64], harp=[1,2,3,2,1,2];
const hz=midi=>440*2**((midi-69)/12);
const stepSec=.25;

function soloSound() {
  const override=new URLSearchParams(location.search).get('playloopSound');
  let enabled=override!=='0';
  if(override!=='1'&&override!=='0'){
    try{enabled=!document.cookie.split(';').some(c=>c.trim()==='playloop_sound=0');}
    catch { /* Cookies are optional. */ }
  }
  return {
    getEnabled:()=>enabled,
    setEnabled(value){
      enabled=Boolean(value);
      try{document.cookie='playloop_sound='+Number(enabled)+'; Path=/; SameSite=Lax';}
      catch { /* Retain the preference for this visit. */ }
      window.dispatchEvent(new Event('park-sound-change'));
    }
  };
}

export function createMusic(sound,signal){
  if(!sound)sound=window.PlayloopAudio??=soloSound();
  let context,output,room,strings,closed=false,mode='menu',chapter=0;
  let audible=false,originSec=0,nextStep=0,lastSec=-1;
  const voices=new Set();
  function gain(target,amount){
    const g=context.createGain();
    g.gain.value=amount;
    g.connect(target);
    return g;
  }
  function updateVolume(){
    if(!context)return;
    const on=mode!=='pause'&&!document.hidden&&sound.getEnabled();
    if(on===audible)return;
    audible=on;
    output.gain.cancelScheduledValues(context.currentTime);
    output.gain.setTargetAtTime(on?.86:0,context.currentTime,.009);
    if(!on){
      for(const voice of voices)voice.stop(context.currentTime+.03);
      voices.clear();
    }
    lastSec=-1;
  }
  function unlock(){
    if(closed)return;
    if(!context){
      const Audio=window.AudioContext||window.webkitAudioContext;
      if(!Audio)return;
      try{context=new Audio();}
      catch{return;}
      const limiter=context.createDynamicsCompressor();
      limiter.threshold.value=-15;
      limiter.ratio.value=3;
      limiter.connect(context.destination);
      output=gain(limiter,0);
      room=gain(output,1);
      // Staggered reflections give the small, dry tines a sense of height.
      const reflections=context.createBiquadFilter();
      reflections.type='lowpass';
      reflections.frequency.value=2600;
      room.connect(reflections);
      for(const time of [.19,.375]){
        const tap=context.createDelay();
        tap.delayTime.value=time;
        reflections.connect(tap);
        tap.connect(gain(output,.16));
        tap.connect(gain(reflections,.17));
      }
      strings=context.createPeriodicWave(new Float32Array(7),
        Float32Array.of(0,1,.4,.24,.085,.054,.024));
      originSec=context.currentTime;
    }
    if(context.state==='suspended')context.resume().catch(()=>{});
    updateVolume();
  }
  function tone(f,t,duration,peak,attack=.004,pan=0,timbre='sine',endHz=f){
    const osc=context.createOscillator();
    if(timbre===strings)osc.setPeriodicWave(strings);
    else osc.type=timbre;
    osc.frequency.setValueAtTime(f,t);
    if(endHz!==f)osc.frequency.exponentialRampToValueAtTime(endHz,t+duration);
    let target=room;
    if(pan && context.createStereoPanner){
      target=context.createStereoPanner();
      target.pan.value=pan;
      target.connect(room);
    }
    const envelope=gain(target,0);
    envelope.gain.setValueAtTime(0,t);
    envelope.gain.linearRampToValueAtTime(peak,t+attack);
    envelope.gain.exponentialRampToValueAtTime(.00005,t+duration);
    osc.connect(envelope);
    voices.add(osc);
    osc.onended=()=>{
      voices.delete(osc);
      osc.disconnect();
      envelope.disconnect();
      if(target!==room)target.disconnect();
    };
    osc.start(t);
    osc.stop(t+duration+.01);
  }
  function tine(f,t,v,pan=0){
    tone(f,t,1.84,v,.007,pan);
    tone(f*2.005,t,.63,v*.32,.003,pan);
    tone(f*4.12,t,.11,v*.21,.002,pan);
  }
  function bell(f,t,size){
    // Slightly split partials beat against one another on the long decay.
    for(const [ratio,duration,volume] of [[.5,4,.8],[1,4.8,1],[1.004,3,.42],
      [1.197,3.2,.35],[1.5,2.3,.26],[2.001,1.7,.48],[2.77,.91,.2],[4.2,.32,.18]])
      tone(f*ratio,t,duration,volume*size,.009);
  }
  function tick(t,high,volume){
    tone(high?2540:1750,t,.044,volume,.001,high?.23:-.23,'triangle',780);
    tone(high?420:330,t,.071,volume*.6,.002,0,'sine',180);
  }
  function playStep(step,t,voices){
    const bar=Math.floor(step/6)%8,beat=step%6,row=score[bar],offset=keys[chapter];
    const lead=row[4+beat];
    if(lead)tine(hz(lead+offset),t,beat===0?.061:.046,-.14);
    if(mode==='play' && step%4===0)tick(t,step%8===0,step>=36?.07:.033);
    // Each echo brings another musician: harp, cello, answering flute,
    // bowed harmony and finally the mechanical bird's high descant.
    if(voices>=1)tone(hz(row[harp[beat]]+offset),t,.96,.034,.008,.37,'triangle');
    if(voices>=2&&beat===0)tone(hz(row[0]+offset),t,2.9,.076,.18,-.22,strings);
    if(voices>=3&&beat===2){
      const f=hz(answer[bar]+offset);
      tone(f,t,1.49,.044,.15,.28);
      tone(f*2.003,t,.92,.012,.13,.28);
    }
    if(voices>=4&&beat===0){
      tone(hz(row[2]+offset)*1.003,t,2.8,.04,.52,-.56,strings);
      tone(hz(row[3]+offset)*.997,t,2.8,.035,.52,.56,strings);
    }
    if(voices>=5&&(beat===1||beat===5))tine(hz(row[beat===1?2:3]+24+offset),t,.024,.62);
  }
  function sync(nextMode,timeSec=0,echoCount=0,act=0){
    act=Math.max(0,Math.min(keys.length-1,Math.trunc(act)||0));
    const changed=mode!==nextMode||act!==chapter;
    mode=nextMode;
    chapter=act;
    if(!context)return;
    updateVolume();
    if(!audible)return;
    const now=context.currentTime;
    if(changed){originSec=now;lastSec=-1;}
    if(mode==='rewind'||mode==='win')return;
    // In game the simulation clock is authoritative, including on very slow
    // devices. Never play a backlog of ticks after a tab has been suspended.
    const currentSec=mode==='play'?Math.max(0,timeSec):now-originSec;
    if(lastSec<0||currentSec<lastSec||currentSec-lastSec>.35)
      nextStep=Math.max(0,Math.ceil((currentSec-.055)/stepSec));
    lastSec=currentSec;
    const layers=mode==='menu'?2:mode==='ending'?5:echoCount;
    while(nextStep*stepSec<=currentSec+.096 && (mode!=='play'||nextStep<48)){
      playStep(nextStep,now+Math.max(0,nextStep*stepSec-currentSec),layers);
      nextStep++;
    }
  }
  function cue(name,index=0){
    if(!context||closed)return;
    updateVolume();
    if(!audible)return;
    const t=context.currentTime,offset=keys[chapter];
    switch(name){
      case 'click':tick(t,true,.06);break;
      case 'start':bell(hz(52+offset),t,.089);break;
      case 'plate':
        tine(hz(([64,67,71,74,78,83][index%6]??64)+offset),t,.122);
        tick(t,false,.064);
        break;
      case 'interact':
        tick(t,false,.096);
        tick(t+.073,true,.092);
        tone(710,t,.32,.056,.021,.18,'sine',1280);
        break;
      case 'rewind':case 'undo':{
        const span=name==='undo'?.32:.69;
        for(let i=0;i<4;i++){
          const f=hz(52+offset+7*i);
          tone(f,t,span,.045,span*.85,.26*(i-2),'sine',f*1.983);
          tick(t+i*span*.23,i%2===0,.049);
        }
        tone(216,t,span,.13,.046,0,'sine',42);
        break;
      }
      case 'win':case 'final':{
        const final=name==='final';
        bell(hz((final?40:52)+offset),t,final?.2:.12);
        const notes=final?[52,59,64,68,71,76,80,83,88]:[64,67,71,76];
        notes.forEach((m,i)=>tine(hz(m+offset),t+.087*i,.071));
        break;
      }
    }
  }
  function dispose(){
    if(closed)return;
    closed=true;
    window.removeEventListener('park-sound-change',updateVolume);
    document.removeEventListener('visibilitychange',updateVolume);
    signal?.removeEventListener('abort',dispose);
    if(context){
      output.disconnect();
      for(const voice of voices)voice.stop();
      voices.clear();
      context.close().catch(()=>{});
      context=null;
    }
  }
  window.addEventListener('park-sound-change',updateVolume);
  document.addEventListener('visibilitychange',updateVolume);
  signal?.addEventListener('abort',dispose,{once:true});
  if(signal?.aborted)dispose();
  return {sound,unlock,sync,cue,dispose};
}
