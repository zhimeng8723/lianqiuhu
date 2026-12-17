import * as T from '../monster-rise/assets/three.module.js';
import {weatherTexture,createDeck,addRain} from './world-surface.js';
import {environment,addSky,addLake,builder} from './world-art.js';
import {skyline} from './world-architecture.js';

const steel=0x52677c,black=0x152433,pearl=0xb4c7cc,orange=0xf59432;
const ice=0x76eaff,warm=0xffac46,red=0xff3631,sides=[-1,1];
const night=new T.Color(.037,.096,.164);

// The inspection car is the reference frame for gameplay. There are no
// uprights inside the playable strip, including at the very front of the car.
function inspectionCar({box,pipe,pool,halo,sign}){
  box(black,0,-1.25,0,12.4,2.46,13.1);
  box(pearl,0,-.55,0,12.56,.81,13.18);
  for(const s of sides){
    const x=s*6.22;
    box(orange,x,.07,0,.21,.19,13);
    box(black,x,.19,0,.16,.13,13);
    box(ice,x-s*.089,.2,0,.017,.046,12.94,'bloom');
    for(const y of [.52,.86,1.14])pipe(y===1.14?orange:steel,x,y,-6.5,x,y,6.5,y===1.14?.069:.028);
    for(let j=-3;j<=3;j++){
      const z=j*2.09;
      box(steel,x,.57,z,.119,1.14,.132);
      box(pearl,x,.32,z,.19,.5,.234);
      box(ice,x,.52,z,.205,.069,.25,'bloom');
      if(j%3===0){
        pool(ice,s*5.94,z,2.6,3.9);
        halo(ice,x,.52,z,.83,.46);
      }
    }
    for(let j=-12;j<=12;j++){
      box(orange,x*.94,.007,j*.51,.35,.012,.17,'metal',0,s*.53);
    }
    box(black,0,-.05,s*6.5,12.2,.095,.12);
    box(ice,0,-.017,s*6.42,11.42,.04,.036,'bloom');
    box(black,s*6.29,.59,3.1,.08,.72,2.17);
    sign('抢修车 07','G  /  LAKE   LINE',s*6.23,.59,3.1,2.15,.7,-s*Math.PI/2);
    // A parallel track to port carries the oncoming express.
    for(const center of [0,-17.5]){
      const wide=center?3.1:6.95;
      box(steel,center+s*wide,-3.45,0,.45,1.53,300);
      box(black,center+s*wide,-2.77,0,.6,.21,300);
      box(ice,center+s*wide,-2.7,0,.22,.11,300,'bloom');
      box(pearl,center+s*wide*.58,-2.97,0,.25,.21,300);
    }
  }
  box(black,0,-3.64,0,14,.71,300);
  box(black,-17.5,-3.64,0,6.2,.71,300);
}

// A multiple of the repeating span is always visible beyond the fog line.
// Move one batched parent per period instead of rebaking instance matrices.
function spans({box,pipe,halo,rig},quality){
  const track=rig(0,0,0,()=>{
    for(let i=-10;i<=9;i++){
      const z=i*16;
      box(steel,0,-3.07,z,13.7,.24,.55);
      for(let j=1;j<10;j++)box(steel,0,-3.15,z+j*1.6,11,.22,.31);
      for(const s of sides){
        const x=s*7.98,tone=s>0?warm:ice;
        box(steel,x,.79,z,.28,8.18,.42);
        box(pearl,x,-1.54,z,.62,3.59,.86);
        box(black,x,-.12,z,.71,.7,.94);
        box(tone,x,-.11,z,.74,.12,.97,'bloom');
        box(steel,x-s*.69,4.79,z,1.6,.21,.6);
        box(tone,x-s*1.03,4.66,z,.98,.13,.5,'bloom');
        box(tone,x-s*.148,2.67,z,.031,2.91,.16,'bloom');
        pipe(steel,x,3.45,z,x-s*1.12,4.76,z,.071);
        if(Math.abs(i)<6)halo(tone,x-s*1.05,4.58,z,2.96,1.54);
        box(black,x,1.24,z+8,.12,.16,16);
        for(let j=0;j<4;j++){
          box(steel,x,-.72,z+j*4,.11,4,.18);
          box(tone,x,.87,z+j*4,.092,.041,2.63,'bloom');
          if(quality!=='low')box(tone,x,-.61,z+j*4,.09,.093,.45,'bloom');
        }
      }
    }
  });
  const suspension=rig(0,0,0,()=>{
    for(let j=-2;j<=1;j++){
      const z=j*98;
      for(const s of sides){
        const x=s*9.7;
        box(steel,x,5,z,1.92,34.4,3.1);
        box(black,x,9,z,2.1,24,1.76);
        box(pearl,x,10,z,1.1,24,3.36);
        box(ice,x-s*.62,11,z,.19,20,3.34,'bloom');
        box(red,x,22.58,z,.5,.71,.5,'bloom');
        halo(red,x,22.71,z,1.8,1.9);
        box(steel,x,1.5,z,2.34,2.7,3.8);
        for(let n=1;n<=7;n++)for(const dir of sides){
          const end=z+dir*n*6.3;
          pipe(pearl,x,13+n,z,x,-2,end,.113);
          pipe(warm,x,13+n,z,x,12+n,z+dir*n*6.3/(15+n),.126,'bloom');
          box(steel,x,-2,end,.57,.74,1.29);
        }
        box(black,x,-2.47,z,1.33,1.52,98);
        box(warm,x,-1.68,z,.39,.095,98,'bloom');
        box(steel,s*6.8,-4,z,7.9,1.21,4.3);
        if(s<0)box(steel,-17.5,-7.71,z,2,8.91,2);
      }
    }
  });
  return {track,suspension};
}

function crossing({box,pipe,rig,halo}){
  const viaduct=rig(0,0,0,()=>{
    box(steel,0,-6.97,0,235,1.16,10);
    box(black,0,-6.24,0,235,.34,9.12);
    for(const s of sides){
      box(warm,0,-5.64,s*4.71,235,.09,.13,'bloom');
      for(let i=1;i<=12;i++){
        const x=s*i*8;
        box(steel,x,-9.1,0,1.19,6.3,5);
        box(pearl,x,-6.1,4.71,.086,1.13,.16);
        if(i<5)continue;
        pipe(black,x,-6,-3,x,1,-3,.11);
        box(warm,x,1,-3,1.09,.13,.32,'bloom');
        halo(warm,x,1,-3,1.64,1.38);
      }
    }
  });
  viaduct.rotation.y=.48;
  return viaduct;
}

function express({box,rig,halo}){
  return rig(-17.5,0,-200,()=>{
    for(let car=0;car<5;car++){
      const z=-car*16;
      box(pearl,0,-.22,z,4.8,4.7,15.26);
      box(steel,0,2.01,z,4.31,.54,14.9);
      box(black,0,.45,z,4.91,1.54,15.28);
      box(orange,0,-.98,z,4.87,.52,15.41);
      box(ice,0,-1.34,z,4.9,.082,15.44,'bloom');
      for(let i=-4;i<=4;i++)box((i+car)%3?0xffdba8:0x536c78,2.47,.32,z+i*1.53,.04,.95,1.2,'bloom');
      if(car)box(black,0,-.11,z+8,4.1,4.26,1.28);
    }
    box(pearl,0,-1.21,8.43,4.63,1.96,3.24,'metal',.19);
    box(black,0,.33,7.85,4.37,1.66,1.26,'glass',.37);
    for(const s of sides){
      box(ice,s*1.71,-.88,10.12,1.08,.21,.26,'bloom');
      halo(ice,s*1.71,-.88,10.28,4,2.41);
    }
  });
}

export function createRailWorld({scene,renderer,camera,map,quality}){
  const group=new T.Group();
  group.name='高架飞驰 / 红豆检修线';
  scene.add(group);
  const saved={fog:scene.fog,background:scene.background,environment:scene.environment};
  const probe=saved.environment?null:environment(renderer,false);
  if(probe)scene.environment=probe.texture;
  const fog=new T.FogExp2(night,.0125);
  scene.fog=fog;scene.background=fog.color;
  let seed=1903,disposed=false;
  const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const state={
    weather:{value:weatherTexture(rng)},rainClock:{value:0},rainPower:{value:.91},still:{value:0},
    lightning:{value:0},cityPower:{value:.45},dawn:{value:0},reflectionPower:{value:1}
  };
  addSky(group,state);
  const lake=addLake(group,state);
  lake.position.y=-12;
  const rain=addRain(group,state,rng,quality);
  // At 14 m/s the car travels roughly one metre per metre of rainfall.
  // Shear around eye level to give both endpoints the same apparent motion.
  rain.matrixAutoUpdate=false;
  rain.matrix.makeShear(0,0,0,-.94,0,0).setPosition(0,0,1.6);
  const deck={...map,nearZ:6.5,farZ:-6.5,terminals:[]};
  const releaseDeck=createDeck({scene,renderer,camera,map:deck,quality},group,state,rng,[rain,lake]);
  const b=builder(group,state);
  const city=b.rig(0,-9,0,()=>skyline(b,rng,map,quality));
  city.scale.set(1.28,1,1.31);
  inspectionCar(b);
  const {track,suspension}=spans(b,quality);
  const bridge=crossing(b),passenger=express(b);
  b.build();
  const sky=new T.HemisphereLight(0x91c8ff,0x495675,.62);
  const moon=new T.DirectionalLight(0x96caff,.74);
  moon.position.set(-16,25,-18);
  const port=new T.PointLight(ice,0,13,2),starboard=new T.PointLight(warm,0,13,2);
  if(T.ColorManagement.legacyMode){
    for(const light of [sky,moon,port,starboard])light.color.convertSRGBToLinear();
    sky.groundColor.convertSRGBToLinear();
  }
  group.add(sky,moon,port,starboard);
  function update({time=0,frozen=false,railDistance=0}){
    if(disposed)return;
    const d=railDistance;
    track.position.z=d%16;
    suspension.position.z=d%98;
    bridge.position.z=(d+97)%365-182;
    passenger.position.z=(d*2.48+85)%748-299;
    passenger.visible=passenger.position.z>-136&&passenger.position.z<205;
    city.position.z=d*.018-9;
    const z=(d+8)%16-8;
    port.position.set(-6.74,4.46,z);
    starboard.position.set(6.74,4.46,z);
    port.intensity=starboard.intensity=8.8*(1-z*z/64);
    const interval=Math.abs((time+7)%18-12);
    const flash=Math.max(0,1-interval*3.2)*(.55+.37*Math.cos(interval*49));
    state.rainClock.value=time;
    state.still.value=frozen?1:0;
    state.lightning.value=flash;
    fog.color.copy(night).addScalar(flash*.28);
    sky.intensity=.63+flash*1.2;
    moon.intensity=.82+flash*3;
  }
  function reduce(level){
    const low=level==='low';
    state.reflectionPower.value=low?0:.82;
    rain.geometry.instanceCount=Math.min(rain.geometry.instanceCount,low?1550:3400);
  }
  function dispose(){
    if(disposed)return;
    disposed=true;
    group.removeFromParent();
    if(scene.fog===fog)scene.fog=saved.fog;
    if(scene.background===fog.color)scene.background=saved.background;
    if(scene.environment===probe?.texture)scene.environment=saved.environment;
    group.traverse(obj=>{
      if(obj.isInstancedMesh)obj.dispose();
      else if(obj.isMesh){obj.geometry.dispose();obj.material.dispose();}
    });
    b.dispose();releaseDeck();probe?.dispose();
    state.weather.value.dispose();
  }
  return {update,impact(){return false;},reduce,dispose};
}
