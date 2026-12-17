import {landingDelay} from './collapse.js';
import {OBJECTS} from './config.js';

// Timbre describes the material; pitch and mass distinguish objects within it.
export const IMPACT_PROFILES={
  bush:{material:'foliage',pitch:1.25,mass:.45},
  crate:{material:'wood',pitch:1.3,mass:.65},
  tree:{material:'wood',pitch:.8,mass:1.15},
  fence:{material:'wood',pitch:1.7,mass:.4},
  hut:{material:'wood',pitch:.55,mass:1.7},
  stall:{material:'wood',pitch:1.1,mass:.8},
  car:{material:'vehicle',pitch:1.1,mass:1},
  tractor:{material:'vehicle',pitch:.72,mass:1.4},
  lamp:{material:'metal',pitch:1.8,mass:.45},
  hydrant:{material:'metal',pitch:1.25,mass:.8},
  barrel:{material:'hollow',pitch:1.15,mass:.65},
  container:{material:'hollow',pitch:.72,mass:1.4},
  fuelTank:{material:'hollow',pitch:.5,mass:1.85},
  warehouse:{material:'structure',pitch:.72,mass:1.7},
  shop:{material:'masonry',pitch:1.1,mass:1.2},
  building:{material:'masonry',pitch:.75,mass:1.8},
  landmark:{material:'masonry',pitch:.5,mass:2.4},
  hunter:{material:'body',pitch:1.3,mass:.5},
  police:{material:'body',pitch:1.15,mass:.65},
  swat:{material:'body',pitch:.95,mass:.85},
  policecar:{material:'vehicle',pitch:1,mass:1.15},
  armored:{material:'metal',pitch:.65,mass:1.8},
  tank:{material:'metal',pitch:.45,mass:2.3},
  helicopter:{material:'vehicle',pitch:1.4,mass:1.3}
};
const fallback={material:'body',pitch:1,mass:1};
export const impactProfile=kind=>IMPACT_PROFILES[kind]??fallback;
export const isImpact=e=>['hit','enemyHit','destroy','enemyDestroy','blocked'].includes(e.type);

export function impactSound(audio,event){
  const {material,pitch,mass}=impactProfile(event.kind),broken=event.type==='destroy'||event.type==='enemyDestroy',blocked=event.type==='blocked';
  const force=blocked?.42:event.source==='dash'?1.15:event.source==='skill'?1.2:event.source==='walk'?.7:1;
  const volume=Math.min(.28,.11+mass*.055)*force*(broken?1.2:1)*(1+(event.stage??0)*.05);
  const length=(broken?.28:.095)*(1+mass*.2),p=pitch*(blocked?1.2:1);
  const noise=(duration,gain,filter,freq,end=freq,delay=0,q=.7)=>audio.noiseBurst(duration,volume*gain,{filter,freq:freq*p,end:end*p,delay,q});
  const tone=(freq,duration,gain,end=freq,delay=0,type='sine')=>audio.tone(freq*p,duration,volume*gain,type,end*p,delay);
  if(broken&&event.height>0&&OBJECTS[event.kind]?.building){
    const landing=landingDelay(event.height);
    noise(.19,.4,'highpass',5100,2500,.03);
    noise(.68,.8,'lowpass',950,110,landing);
    audio.tone(84,.5,volume*.74,'sine',29,landing);
    noise(.32,.36,'bandpass',2700,470,landing+.1);
  }
  if(material==='foliage'){
    noise(broken?.32:.13,.7,'highpass',1300,2100);noise(.07,.22,'bandpass',700,350,.035,1.4);
  }else if(material==='wood'){
    // A dry crack and short hollow knock; broken wood adds staggered splinters.
    noise(length,.6,'bandpass',1100,420,0,1.6);tone(175,length,.6,80);
    if(broken){noise(.12,.45,'highpass',1800,900,.045);tone(115,.2,.22,65,.1);}
  }else if(material==='metal'){
    noise(.055,.3,'highpass',2000,1300);
    for(const [freq,gain] of [[720,.5],[1163,.25],[1897,.12]])tone(freq,broken?.48:.25,gain,freq*.94);
    if(broken)noise(.22,.5,'bandpass',1400,320,.09,1.1);
  }else if(material==='hollow'){
    // Lower inharmonic resonances identify a drum, tank or container panel.
    noise(.06,.4,'bandpass',900,250,0,1.8);
    for(const [freq,gain] of [[155,.65],[347,.35],[583,.18]])tone(freq,broken?.55:.32,gain,freq*.9);
    if(broken){noise(.28,.55,'lowpass',1800,250,.05);tone(210,.3,.2,95,.12);}
  }else if(material==='vehicle'){
    noise(length,.7,'bandpass',1700,450,0,1);tone(95,length,.6,45);tone(540,.17,.2,310);
    if(broken){noise(.24,.45,'highpass',3600,1600,.035);noise(.25,.3,'bandpass',950,280,.12,1.5);}
  }else if(material==='structure'){
    noise(length*1.3,.7,'bandpass',1250,250);tone(100,length*1.5,.7,35);tone(390,.28,.3,235);
    if(broken){noise(.55,.65,'lowpass',950,90,.07);tone(265,.45,.2,115,.12);}
  }else if(material==='masonry'){
    noise(length*1.2,.75,'lowpass',1700,180);tone(75,length*1.4,.75,28);
    noise(broken?.28:.06,broken?.4:.15,'highpass',3500,1800,broken?.06:0);
    if(broken){noise(Math.min(1,.3+mass*.25),.65,'lowpass',700,55,.08);noise(.2,.25,'bandpass',900,220,.18);}
  }else{
    noise(length,.45,'lowpass',500,95);tone(100,length,.65,45);
  }
}
