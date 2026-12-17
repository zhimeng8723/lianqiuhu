import * as T from '../monster-rise/assets/three.module.js';
import { weatherTexture, addRain, createDeck } from './world-surface.js';
import { environment, addSky, addLake, builder } from './world-art.js';
import { streetKit, skyline, beanStation, pavilion, promenade, lab, platform, fixtures } from './world-architecture.js';

const clamp=x=>Math.min(1,Math.max(0,x));
const ease=x=>{const u=clamp(x);return u*u*(3-2*u);};
const dark=new T.Color(0),active=new T.Color(0x49eaff),completed=new T.Color(0x39ff98),waiting=new T.Color(0x536a84);
const morning=new T.Color(.42,.24,.19),night=new T.Color(.031,.088,.127),basement=new T.Color(.011,.032,.053);

export function createWorld(ctx){
  const {scene,renderer,camera,map,quality}=ctx;
  const indoor=map.id===1,lake=map.id===2;
  const group=new T.Group();
  group.name='Blackout environment / '+map.title;
  scene.add(group);
  let seed=61509+map.id;
  function rng(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;}
  const state={
    weather:{value:weatherTexture(rng)},rainClock:{value:0},still:{value:0},rainPower:{value:indoor?0:1},
    lightning:{value:0},cityPower:{value:.22},dawn:{value:0},reflectionPower:{value:1}
  };
  const saved={fog:scene.fog,environment:scene.environment,background:scene.background};
  const fog=new T.FogExp2(indoor?basement:night,indoor?.022:lake?.013:.015);
  scene.fog=fog;
  scene.background=fog.color;
  const probe=saved.environment?null:environment(renderer,indoor);
  if(probe)scene.environment=probe.texture;
  const skip=[];
  const deckDispose=createDeck(ctx,group,state,rng,skip);
  const builder3D=builder(group,state);
  const {materials,tint}=builder3D;
  const terminals=streetKit(builder3D,map,quality);
  const lamps=fixtures(builder3D,map,quality);
  let train,turbines,arena;
  if(indoor){
    turbines=lab(builder3D,map);
  }else{
    addSky(group,state);
    skip.push(addLake(group,state));
    skyline(builder3D,rng,map,quality);
    train=beanStation(builder3D,map);
    pavilion(builder3D,map);
    if(lake)arena=platform(builder3D,map);
    else promenade(builder3D,map,rng);
    // Particle count varies by quality. Consume its random stream after the
    // architecture so that adaptive quality changes preserve the skyline.
    skip.push(addRain(group,state,rng,quality));
  }
  builder3D.build();
  const sky=new T.HemisphereLight(0x89b8ff,0x354366,.56);
  const key=new T.DirectionalLight(indoor?0x7bc3ff:0x96cdff,.86);
  if(T.ColorManagement.legacyMode){
    sky.color.convertSRGBToLinear();sky.groundColor.convertSRGBToLinear();key.color.convertSRGBToLinear();
  }
  key.castShadow=quality==='high'||quality==='ray';
  if(key.castShadow){
    const size=quality==='ray'?2048:1536;
    key.shadow.mapSize.set(size,size);
    Object.assign(key.shadow.camera,{top:26,bottom:-26,left:-26,right:26,near:.2,far:94});
    key.shadow.camera.updateProjectionMatrix();
    key.shadow.bias=-.00015;
    key.shadow.normalBias=.047;
  }
  group.add(sky,key,key.target);
  const accents=[new T.PointLight(0xff8540,0,14,2),new T.PointLight(0x5cdcff,0,16,2)];
  group.add(...accents);
  let lastTerminal=-1,disposed=false;
  function impact(x,y,z){
    for(const lamp of lamps){
      if(lamp.broken||Math.abs(x-lamp.x)>.96||Math.abs(y-lamp.y)>.8||Math.abs(z-lamp.z)>1.08)continue;
      lamp.broken=true;
      for(const ref of lamp.refs)tint(ref,dark);
      return true;
    }
    return false;
  }
  function update({time,dt,frozen,restored,phase=1,player,stage,elapsed=0,terminalIndex=0}){
    if(disposed)return;
    if(stage==='complete'){restored=true;elapsed=25;}
    const opening=stage==='intro',t=opening?elapsed:time;
    const dawn=restored?ease(elapsed/13):0;
    const blackout=opening?ease((elapsed-5)*4.6):1;
    const city=1-blackout*.87+.87*(restored?ease(elapsed/7):0);
    const thunder=opening?Math.abs(elapsed-5):Math.abs((time+8)%31-18);
    const lightning=indoor||restored?0:Math.max(0,1-thunder*4.4)*(.72+.27*Math.sin(thunder*65));
    state.rainClock.value=time;
    state.rainPower.value=indoor?0:1-dawn;
    state.still.value=frozen?1:0;
    state.lightning.value=lightning;
    state.dawn.value=dawn;
    state.cityPower.value=city;
    materials.mains.color.setScalar(indoor?.11+terminalIndex*.31:Math.pow(city,1.8)*1.1);
    if(!indoor){
      fog.color.copy(night).lerp(morning,dawn).addScalar(lightning*.32);
      fog.density=(lake?.013:.015)-dawn*.0045;
      train.position.z=opening?11+Math.max(0,5-elapsed)**2*.83:
        restored?11-Math.pow(Math.max(0,elapsed-11.2),1.66):11;
      if(arena){
        arena.rotor.rotation.z+=dt*(phase===3?.34:.081);
        for(const {support,phase:raise} of arena.lifts){
          const y=phase>=raise&&!restored?0:-12;
          support.position.y+=(y-support.position.y)*(1-Math.exp(-dt*1.31));
        }
      }
    }else{
      for(const fan of turbines)fan.rotation.z=t*.9;
    }
    const x=player?.x??camera.position.x, z=player?.z??camera.position.z;
    key.position.set(x-14,35,z-20);
    key.target.position.set(x,0,z-7);
    key.intensity=(indoor?.38:.54+city*.27+dawn*.7)+lightning*3.1;
    sky.intensity=(indoor?.46+terminalIndex*.08:.34+city*.17+dawn*.48)+lightning*1.76;
    // Only the nearest intact lamp on each side is a dynamic light. The rest
    // use pooled shafts and ground radiance baked into batched cards.
    for(let i=0;i<2;i++){
      let closest=null,d=Infinity,second=Infinity;
      for(const lamp of lamps){
        if(lamp.broken||(lamp.x>0)!==(i===1))continue;
        const next=(lamp.x-x)**2+(lamp.z-z)**2;
        if(next<d){closest=lamp;second=d;d=next;}
        else if(next<second)second=next;
      }
      const light=accents[i];
      // Fade at a cell boundary instead of snapping warm light to cold.
      light.intensity=closest?4.7*ease((second-d)/58):0;
      if(closest){
        light.position.set(closest.x,closest.y-.3,closest.z);
        light.color.set(closest.color);
        if(T.ColorManagement.legacyMode)light.color.convertSRGBToLinear();
      }
    }
    if(terminalIndex!==lastTerminal){
      lastTerminal=terminalIndex;
      terminals.forEach((refs,i)=>{
        const powered=indoor ? lastTerminal===3 && i<3 : i<lastTerminal;
        const marked=i===lastTerminal && (!indoor || i===3);
        for(const ref of refs)tint(ref,powered?completed:marked?active:waiting);
      });
    }
  }
  function dispose(){
    if(disposed)return;
    disposed=true;
    group.removeFromParent();
    if(scene.fog===fog)scene.fog=saved.fog;
    if(scene.background===fog.color)scene.background=saved.background;
    if(scene.environment===probe?.texture)scene.environment=saved.environment;
    group.traverse(object=>{
      if(object.isInstancedMesh)object.dispose();
      else if(object.isMesh){object.geometry.dispose();object.material.dispose();}
    });
    builder3D.dispose();deckDispose();probe?.dispose();
    state.weather.value.dispose();
    key.shadow.dispose();
  }
  return {update,impact,dispose,
    reduce(level) {
      state.reflectionPower.value=level==='low'?0:.88;
      key.castShadow=false;
    }
  };
}
