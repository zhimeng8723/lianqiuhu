import {impactProfile,impactSound,isImpact} from './impact-audio.js';
export function initialSound(search='',cookie='') {const p=new URLSearchParams(search).get('playloopSound');if(p==='1'||p==='0')return p==='1';const m=cookie.match(/(?:^|;\s*)playloop_sound=([01])(?:;|$)/);return m?m[1]==='1':true;}
export class AudioManager {
  constructor(env=globalThis){this.env=env;let cookie='';try{cookie=env.document?.cookie||'';}catch{}this.preview=!!env.PlayloopPreview?.enabled;this.enabled=!this.preview&&initialSound(env.location?.search||'',cookie);this.active=false;this.voices=new Set();this.last={};this.musicClock=0;this.note=0;env.PlayloopAudio={getEnabled:()=>this.enabled,setEnabled:v=>this.setEnabled(v)};}
  setEnabled(v){if(this.preview)return;this.enabled=Boolean(v);if(this.hostSound && this.hostSound.getEnabled()!==this.enabled)this.hostSound.setEnabled(this.enabled);try{this.env.document.cookie=`playloop_sound=${this.enabled?1:0}; Path=/; SameSite=Lax`;}catch{}this.apply();if(!this.enabled)this.stop();}
  unlock(sharedContext){
    if(this.preview)return;
    try{
      if(!this.context){
        const AudioDevice=this.env.AudioContext||this.env.webkitAudioContext;
        if(!AudioDevice&&!sharedContext)return;
        this.context=sharedContext??new AudioDevice();
        this.master=this.context.createGain();
        this.master.connect(this.context.destination);
        this.noise=this.context.createBuffer(1,this.context.sampleRate*.5,this.context.sampleRate);
        const data=this.noise.getChannelData(0);
        for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
      }
      if(this.context.state==='suspended')this.context.resume().catch(()=>{});
      this.apply();
    }catch{}
  }
  setActive(v){if(this.active===v)return;this.active=v;this.apply();if(!v)this.stop();}
  apply(){if(this.master)this.master.gain.value=this.enabled&&this.active?.3:0;}
  stop(){for(const s of this.voices){try{s.stop();}catch{}}this.voices.clear();}
  tone(freq,duration=.15,volume=.15,type='sine',end=freq,delay=0){if(!this.context||!this.enabled||!this.active||this.voices.size>=48)return;const c=this.context,t=c.currentTime+delay,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,end),t+duration);g.gain.setValueAtTime(volume,t);g.gain.exponentialRampToValueAtTime(.001,t+duration);o.connect(g);g.connect(this.master);this.voices.add(o);o.onended=()=>{this.voices.delete(o);o.disconnect();g.disconnect();};o.start(t);o.stop(t+duration);}
  noiseBurst(duration,volume,{filter='lowpass',freq=1000,end=freq,delay=0,q=.7}={}){if(!this.context||!this.enabled||!this.active||this.voices.size>=48)return;const c=this.context,t=c.currentTime+delay,o=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();o.buffer=this.noise;o.loop=duration>this.noise.duration;f.type=filter;f.Q.value=q;f.frequency.setValueAtTime(freq,t);f.frequency.exponentialRampToValueAtTime(Math.max(20,end),t+duration);g.gain.setValueAtTime(volume,t);g.gain.exponentialRampToValueAtTime(.001,t+duration);o.connect(f);f.connect(g);g.connect(this.master);this.voices.add(o);o.onended=()=>{this.voices.delete(o);o.disconnect();f.disconnect();g.disconnect();};o.start(t);o.stop(t+duration);}
  thud(freq=180,duration=.18,volume=.24){this.noiseBurst(duration,volume,{freq:freq*3,end:freq});this.tone(freq*.45,duration,volume*.5,'sine',35);}
  handle(events){if(!this.context||!this.enabled||!this.active)return;
    // Keep the strongest contact per material. A lethal hit gets one break sound.
    const destroyed=new Set(events.filter(e=>['destroy','enemyDestroy'].includes(e.type)&&e.id!==undefined).map(e=>`${e.type==='enemyDestroy'?'enemy':'object'}:${e.id}`)),impacts=new Map(),other=[];let chainReward=null;
    for(const e of events){
      // Explosions and falling trees can cross every milestone in one frame.
      // Let the highest milestone sound once, through the same master volume.
      if(e.type==='destructionChain'){if((e.bonus>0||e.skillReady)&&(!chainReward||e.count>chainReward.count))chainReward=e;continue;}
      if(e.type==='destructionChainEnd')continue;
      if(!isImpact(e)){other.push(e);continue;}if(['hit','enemyHit'].includes(e.type)&&e.id!==undefined&&destroyed.has(`${e.type==='enemyHit'?'enemy':'object'}:${e.id}`))continue;
      const key=`impact:${impactProfile(e.kind).material}`,score=impactProfile(e.kind).mass*(e.type.includes('estroy')?2:1)*(e.type==='blocked'?.25:1),previous=impacts.get(key);
      if(!previous||score>previous.score)impacts.set(key,{event:e,score});
    }
    if(chainReward)other.push(chainReward);
    const now=this.context.currentTime;
    for(const [key,{event}] of impacts){if(now-(this.last[key]??-5)<.085)continue;this.last[key]=now;impactSound(this,event);}
    for(const e of other){const key=e.type==='activeSkill'?`${e.type}:${e.id}`:e.type;if(now-(this.last[key]??-5)<(e.type==='pickup'?.06:e.type==='destructionChain'?.18:.1))continue;this.last[key]=now;
      if(e.type==='pickup')this.tone(660+(e.value%5)*80,.12,.08,'sine',1100);
      else if(e.type==='attackStart')this.noiseBurst(.1,.055,{filter:'bandpass',freq:1600,end:500});
      else if(e.type==='throw')this.thud(300,.22,.14);
      else if(e.type==='rockImpact')this.thud(120,.2,.2);
      else if(e.type==='vehicleImpact')this.thud(90,.28,.18);
      else if(e.type==='vehicleLaunch')this.noiseBurst(.16,.04,{filter:'bandpass',freq:900,end:300});
      else if(e.type==='guardianWarning'){this.tone(160,e.life||.9,.14,'sawtooth',850);this.tone(320,.5,.06,'sine',960);}
      else if(e.type==='victoryStart'){this.tone(392,.6,.13,'triangle',523);this.tone(523,.8,.1,'triangle',784,.2);this.tone(784,1.1,.08,'sine',1046,.45);}
      else if(e.type==='victoryImpact')this.thud(45,.7,.35);
      else if(e.type==='victoryRoar'){this.tone(110,.95,.2,'sawtooth',38);this.thud(90,.5,.22);}
      else if(e.type==='guardianImpact'){if(e.beam){this.noiseBurst(.38,.3,{filter:'bandpass',freq:2100,end:380});this.tone(880,.38,.15,'sawtooth',110);}else this.thud(45,.55,.5);}
      else if(e.type==='enemySpawn'&&e.kind==='guardian'){this.thud(45,.8,.38);this.tone(220,1.2,.16,'triangle',660);}
      else if(e.type==='stomp'||e.type==='explosion')this.thud(65,.45,.5);
      else if(e.type==='evolve'||e.type==='roar'){this.tone(110,.95,.24,'sawtooth',38);this.thud(140,.45,.3);}
      else if(e.type==='evolutionBurst'){this.thud(55,.5,.32);this.tone(220,.45,.09,'triangle',660);}
      else if(e.type==='armorDeflect')this.noiseBurst(.055,.035,{filter:'bandpass',freq:2800,end:1800});
      else if(e.type==='activeSkill'){
        if(e.id==='heal'){this.tone(440,.35,.1,'sine',660);this.tone(660,.45,.07,'sine',880,.1);}
        else{this.tone(220,.35,.1,'triangle',660);this.tone(880,.45,.06,'sine',660,.08);}
      }
      else if(e.type==='shieldHit'){this.tone(e.broken?500:1050,e.broken?.22:.1,.06,'sine',e.broken?170:700);this.noiseBurst(.06,.035,{filter:'bandpass',freq:2200,end:1300});}
      else if(e.type==='dash')this.thud(450,.22,.12);
      else if(e.type==='shot')this.thud(700,.065,.06);
      else if(e.type==='hurt')this.tone(170,.15,.2,'triangle',65);
      else if(e.type==='threat'||e.type==='finalAlert'){this.tone(440,.32,.12,'triangle',640);this.tone(660,.5,.06,'sine',480);}
      else if(e.type==='upgrade')this.tone(880,.4,.13,'sine',1320);
      else if(e.type==='destructionChain'){const note=[392,494,587,784][Math.max(0,Math.min(3,e.tier-1))];this.tone(note,.12,.045,'triangle',note*1.25);this.tone(note*1.5,.24,.04,'sine',note*2,.06);}
      else if(e.type==='ended')this.tone(e.won?440:180,1,.18,'triangle',e.won?880:45);
    }}
  update(dt,threat){if(!this.context||!this.active||!this.enabled)return;this.musicClock-=dt;if(this.musicClock<=0){const melody=[196,246.94,293.66,246.94,220,261.63,329.63,261.63];this.tone(melody[this.note++%8],1.8,.025,'sine');if(threat>2)this.thud(80,.18,.035);this.musicClock=threat>3?1.2:2.8;}}
}
