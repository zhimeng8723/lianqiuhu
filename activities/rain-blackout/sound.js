import {createVoice} from './voice.js';
import {crossings} from './dialogue.js';

// Original Web Audio score: two detuned pads, sequenced bass, transients and spatial tails.
export function createSound(sound,signal) {
  const voice=createVoice(signal);
  let crossing=false;
  let ac,output,bus,weather,score,lowpass,delaySend,noise,active=false;
  let beat=0,nextBeat=0,nextStep=0,nextThunder=0,wasFrozen=false,lastStage='';
  const enabled=()=>sound?.getEnabled()!==false;
  const set=(param,value,fade=.025)=>param.setTargetAtTime(value,ac.currentTime,fade);
  function sync() {
    if(!ac) return;
    output.gain.cancelScheduledValues(ac.currentTime);
    if(!active||!enabled()) output.gain.value=0;
    else set(output.gain,.68);
  }
  window.addEventListener('park-sound-change',()=>{
    if(active&&enabled()&&!ac)unlock();
    else sync();
  },{signal});
  signal.addEventListener('abort',()=>{
    if(ac) {output.disconnect();ac.close().catch(()=>{});ac=null;}
  },{once:true});
  function gain(target,amount=1) {
    const n=ac.createGain();n.gain.value=amount;n.connect(target);return n;
  }
  function filter(target,type,hz,q=.7) {
    const n=ac.createBiquadFilter();n.type=type;n.frequency.value=hz;n.Q.value=q;n.connect(target);return n;
  }
  function tone(freq,to,seconds,volume,type='sine',start=0,pan=0,target=bus) {
    const now=ac.currentTime+start;
    if(pan&&ac.createStereoPanner) {
      const p=ac.createStereoPanner();p.pan.value=Math.max(-1,Math.min(1,pan));p.connect(target);target=p;
    }
    const v=gain(target,0), osc=ac.createOscillator();
    osc.type=type;osc.frequency.setValueAtTime(freq,now);
    osc.frequency.exponentialRampToValueAtTime(to,now+seconds);
    v.gain.setValueAtTime(0,now);
    v.gain.linearRampToValueAtTime(volume,now+Math.min(.008,seconds/8));
    v.gain.exponentialRampToValueAtTime(.0001,now+seconds);
    osc.connect(v);osc.start(now);osc.stop(now+seconds+.01);
  }
  function hiss(freq,duration,vol,when=0,q=.72) {
    const start=ac.currentTime+when;
    const v=gain(bus,0),b=ac.createBufferSource();
    b.buffer=noise;b.loop=true;
    b.connect(filter(v,'bandpass',freq,q));
    v.gain.setValueAtTime(0,start);
    v.gain.linearRampToValueAtTime(vol,start+.004);
    v.gain.exponentialRampToValueAtTime(.0001,start+duration);
    b.start(start,Math.random());b.stop(start+duration);
  }
  function unlock() {
    if(!enabled()) return;
    if(!ac) {
      const Device=window.AudioContext||window.webkitAudioContext;
      if(!Device) return;
      try { ac=new Device(); } catch {return;}
      const limiter=ac.createDynamicsCompressor();
      limiter.connect(ac.destination);
      output=gain(limiter,0);
      const background=gain(output);
      voice.attach(ac,output,background);
      lowpass=filter(background,'lowpass',18000);
      bus=gain(lowpass);
      score=gain(lowpass,.45);
      const delay=ac.createDelay();
      delay.delayTime.value=.137;
      delaySend=gain(delay,.09);bus.connect(delaySend);
      const tail=filter(lowpass,'lowpass',3300);delay.connect(tail);tail.connect(gain(delay,.31));
      noise=ac.createBuffer(2,ac.sampleRate*3,ac.sampleRate);
      for(const ch of [0,1]) {
        const samples=noise.getChannelData(ch);
        for(let i=0;i<samples.length;i++) samples[i]=Math.random()*2-1;
      }
      weather=gain(bus,.16);
      const rain=ac.createBufferSource();rain.buffer=noise;rain.loop=true;
      rain.connect(filter(weather,'lowpass',3600));rain.connect(filter(weather,'bandpass',490,.32));
      rain.start();
    }
    ac.resume().catch(()=>{});sync();
  }
  function event(e,g) {
    if(!ac||!active||!enabled()) return;
    const p=g.player;
    const pan=Math.cos(p.yaw)*(e.x-p.x)/12-Math.sin(p.yaw)*(e.z-p.z)/12;
    switch(e.type) {
      case 'shot': {
        const i=e.weapon??p.weapon;
        const duration=[.15,.57,.78][i];
        tone([490,185,1430][i],55,duration,.28,'triangle');
        tone([152,94,168][i],34,duration,.47);
        hiss([2600,820,4200][i],duration*.8,.46);
        if(i!==0) {
          tone(i===2?2210:410,107,duration*.6,.09,'sawtooth',.018);
          hiss(245,duration*1.8,.55,.045);
        }
        break;
      }
      case 'enemyShot':tone(237,85,.33,.085,'triangle',0,pan);hiss(1540,.18,.05);break;
      case 'hit':
        if(e.shield)tone(230,124,.11,.093,'triangle',0,pan);
        else if(e.critical){tone(1120,2210,.16,.14,'sine',0,pan);tone(1820,1570,.14,.1,'sine',.04,pan);}
        else tone(1530,710,.06,.075,'sine',.018,pan);
        hiss(4900,.08,.15);break;
      case 'arc':tone(750,92,.18,.12,'sawtooth',0,pan);break;
      case 'charged':tone(760,1520,.24,.12,'sine',0,0,output);tone(1140,2280,.16,.09,'sine',.05,0,output);break;
      case 'break':case 'bind':hiss(1080,.31,.36);tone(255,983,.34,.21,'triangle');break;
      case 'bossLock':tone(870,511,.19,.2,'triangle');tone(870,511,.19,.2,'triangle',.19);break;
      case 'kill':tone(175,31,.78,.3,'triangle',0,pan);hiss(570,1.1,.49);tone(1250,1580,.12,.075,'sine',.06);break;
      case 'hurt':hiss(620,.3,.28);tone(90,34,.38,.34);break;
      case 'freeze':tone(440,1720,1.2,.24,'sine',0,0,output);tone(87,29,1,.55);break;
      case 'thaw':hiss(470,1,.6);tone(115,31,.9,.52);tone(1600,220,.42,.12);break;
      case 'switch':case 'reload':hiss(1800,.13,.14);tone(310,720,.24,.08,'triangle',.14);hiss(3300,.08,.08,.23);break;
      case 'terminal': [392,494,784].forEach((hz,i)=>tone(hz,hz,.68,.145,'sine',i*.115));break;
      case 'pass':hiss(1300,.28,.26);tone(340,715,.19,.09);break;
      case 'gateOpen':tone(422,880,.33,.2);hiss(3250,.24,.29);break;
      case 'dash':hiss(1700,.16,.4);tone(275,54,.21,.32,'triangle');break;
      case 'reflect':tone(545,2080,.28,.14,'sine',0,pan,output);hiss(2300,.21,.19);break;
      case 'fracture':
        hiss(5200,.43,.24);tone(138,33,.49,.41,'triangle');
        [932,1396,1864].forEach((hz,i)=>tone(hz,hz*.8,.55,.105,'sine',i*.041,pan));break;
      case 'surge':tone(412,303,.31,.15,'triangle');hiss(270,.45,.31);break;
      case 'bossWarn':
        for(let i=0;i<3;i++)tone(310,420+i*55,.21,.17,'triangle',i*.24);
        break;
      case 'bossWave':case 'bossStrike':hiss(220,.9,.6);tone(116,28,.9,.5);break;
      case 'bossDodge':tone(554,1108,.21,.19);tone(880,1318,.29,.14,'sine',.1);break;
      case 'phase':case 'wave':tone(67,38,2,.35,'triangle');hiss(150,1.7,.24);break;
    }
  }
  // Keep the rain and reverb tails alive under the cut. The next map's
  // first update restores the mix, even on a skip or a delayed reveal.
  function transit(mapId) {
    voice.update(crossings[mapId],0);
    if(!ac||!active||!enabled()) return;
    set(score.gain,.09,.13);
    set(lowpass.frequency,1450,.12);
    set(weather.gain,mapId===1?.018:mapId===3?.14:.065,.35);
    if(mapId===1) {
      // Lift doors and the descending motor.
      hiss(640,.65,.18,.18);
      tone(147,44,1.85,.16,'triangle',.27);
    } else if(mapId===3) {
      // Closer rail joints as the car accelerates.
      for(const at of [0,.21,.37,.49]) {
        hiss(520,.18,.14,at);
        tone(85,52,.34,.1,'sine',at);
      }
    } else if(mapId===2) {
      hiss(1260,1.25,.21);
      tone(494,494,.85,.08,'sine',.22);
      tone(329,329,1.25,.09,'sine',.43);
    }
  }
  function update(g) {
    if(active&&!crossing)voice.update(g.dialogue,g.time);
    if(!ac||!enabled()||!active) return;
    const now=ac.currentTime,indoor=g.mapId===1,frozen=g.freeze>0;
    const boss=g.mapId===2&&g.stage==='play',rail=g.mapId===3;
    const entering=lastStage!==g.stage+g.mapId;
    if(entering) {
      lastStage=g.stage+g.mapId;
      set(weather.gain,indoor?.018:g.stage==='outro'?.052:.14,.4);
      set(delaySend.gain,indoor?.32:.082);
      nextThunder=now+5;nextBeat=now;beat=0;
      if(g.stage==='intro'||g.stage==='outro') {
        const start=g.stage==='intro'?0:10;
        hiss(810,6,.32,start);tone(410,137,5,.14,'triangle',start,-.75);
        tone(329,329,1,.15,'sine',start+.43);tone(494,494,1.6,.12,'sine',start+.75);
      }
    }
    if(entering||wasFrozen!==frozen) {
      wasFrozen=frozen;
      set(lowpass.frequency,frozen?270:18000,frozen?.035:.08);
      set(score.gain,frozen?.09:.45,entering?.18:.025);
    }
    if(now>nextThunder&&!indoor&&!frozen) {
      nextThunder=now+14+Math.random()*17;hiss(128,4,.48);tone(69,28,3,.3);
    }
    if(g.player.speed>.2&&now>=nextStep&&g.stage==='play') {
      nextStep=now+(g.player.sprint>.4?.29:.42);
      hiss(indoor?790:1320,.16,.13);tone(115,54,.11,.15);
    }
    if(now<nextBeat) return;
    const i=beat++,tempo=rail?.17:boss?.204:.308;
    nextBeat=now+tempo;
    if(frozen) {
      if(i%3===0) {tone(69,45,.21,.55);tone(61,40,.22,.37,'sine',.18);}
      return;
    }
    const root=[73.42,55,65.41,49][(i>>4)%4];
    if(i%8===0) for(const ratio of [1,1.498,2.002,2.996]) {
      tone(root*ratio,root*ratio*1.002,tempo*15,.132,'sine',0,0,score);
    }
    if(rail) {
      hiss(i%2?520:320,.21,i%2?.13:.24);
      if(i%4===0)tone(68,57,.7,.19);
    }
    if(g.stage==='play'&&(g.enemies.length||rail)) {
      if(i%4===0||boss&&i%4===3) tone(118,35,.31,.39,'sine',0,0,score);
      if(i%2===1) hiss(7800,.08,.033);
      const freq=root*[2,4,3,2,3,4,6,3][i%8];
      tone(freq,freq*.982,.25,boss?.105:.065,'triangle',0,(i%2-.5)*.8,score);
    }
  }
  return {unlock,event,transit,update,skipVoice:voice.clear,activate(on,mode) {
    crossing=mode==='transit';
    if(mode==='blackout'||mode==='dead'||mode==='complete')voice.clear();
    active=on;sync();
    if(mode==='blackout'&&ac&&enabled()) {
      lastStage='';
      set(lowpass.frequency,220,.065);
      set(score.gain,0,.06);
      tone(145,32,.36,.42,'triangle');
      tone(1040,230,.32,.08,'sine',.035,0,output);
      if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
        tone(83,28,.29,.38,'sine',.55);
    }
    if(ac&&!on) ac.suspend().catch(()=>{});
  }};
}
