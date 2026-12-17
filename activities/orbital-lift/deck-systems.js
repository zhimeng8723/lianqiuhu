import * as T from '../floor-battle/vendor/three.module.min.js';
import {beds,helms,exhibits,flightSeat} from './deck-plan.js';
import {buildFlightSeat} from './flight-seat.js';
import {durationSec} from './flight.js?v=drive-1';

const both=[-1,1],half=Math.PI/2,tau=2*Math.PI;
const dark=0x172330,steel=0x718492,bone=0xc9cbc7,gold=0xbe783d,cyan=0x62deff;

// A small globe using the same day map as the exterior. The texture belongs
// to the gallery's disposal pass, the pending image to the loading callback.
function orrery({room,graphic,rod,lamps,metal,box}){
  const {x,z}=exhibits[0];
  const map=graphic(512,256,c=>{c.fillStyle='#095087';c.fillRect(0,0,512,256);});
  const image=new Image();
  image.onload=()=>{
    const c=map.image.getContext('2d');
    c.drawImage(image,0,0,512,256);
    c.fillStyle='#099ddd44';c.fillRect(0,0,512,256);
    c.fillStyle='#89faff88';
    for(let i=0;i<512;i+=32){
      c.fillRect(i,0,1,256);
      c.fillRect(0,i,512,1);
    }
    map.needsUpdate=true;
  };
  image.src=new URL('./assets/day.jpg',import.meta.url).href;
  const planet=new T.Mesh(new T.SphereGeometry(1.09,56,36),new T.MeshStandardMaterial({
    map,emissiveMap:map,emissive:0xbfefff,emissiveIntensity:.8,roughness:.48
  }));
  planet.position.set(x,2.15,z);planet.rotation.z=.41;
  room.add(planet);
  const orbit=new T.Group();
  orbit.position.copy(planet.position);
  room.add(orbit);
  const path=new T.TorusGeometry(1.38,.011,6,96);
  for(const s of both){
    const ring=new T.Mesh(path,new T.MeshBasicMaterial({color:s>0?cyan:0xffb848}));
    ring.rotation.x=half+s*.49;orbit.add(ring);
    box(s*1.38,0,0,.11,.11,.11,0xffffff,lamps,0,0,0,orbit);
    for(const t of both)box(s*1.38,0,t*.14,.14,.022,.137,cyan,lamps,-s*.49,0,0,orbit);
  }
  for(const [base,top,r,c,m] of [[0,.14,1.51,dark],[.14,.21,1.4,steel,metal],[.21,.38,1.3,dark],
    [.38,.44,1.31,cyan,lamps],[.44,.52,1.36,steel],[.52,.56,1.23,dark],[.56,.58,.96,cyan,lamps],
    [.58,.61,.9,dark],[.61,.64,.44,cyan,lamps],[4.06,4.37,1.47,dark],[4,4.06,1.26,cyan,lamps],[3.96,4,1.15,steel]]){
    rod([x,base,z],[x,top,z],r,c,m);
  }
  for(let i=0;i<48;i++){
    const a=tau*i/48;
    box(x+1.12*Math.sin(a),.568,z+1.12*Math.cos(a),.04,.024,i%4?.11:.22,i%4?bone:cyan,lamps,0,a);
  }
  return {update(t){planet.rotation.y=t*.12;orbit.rotation.y=t*.32;},
    dispose(){image.onload=null;image.removeAttribute('src');}};
}

function greenhouse({box,rod,lamps,metal,emit,room,transform}){
  const light=new T.MeshBasicMaterial(),leaves=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.69});
  const leaf=new T.BufferGeometry();
  // A folded blade with a rising midrib and a drooping tip.
  leaf.setAttribute('position',new T.Float32BufferAttribute([
    0,0,0, -.16,.3,.32, 0,.395,.32, .16,.3,.32, -.11,.46,.71, 0,.53,.71, .11,.46,.71, 0,.33,1
  ],3));
  leaf.setIndex([0,1,2,0,2,3,1,4,2,4,5,2,2,5,6,2,6,3,4,7,5,5,7,6]);
  leaf.computeVertexNormals();
  let seed=17;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(const {x,z,w,d} of beds){
    box(x,.4,z,w,.8,d,bone);
    box(x,.11,z,w+.07,.19,d+.07,dark);
    box(x,.82,z,w+.09,.15,d+.09,steel,metal);
    box(x,.905,z,w-.12,.04,d-.12,0x25352b);
    box(x,3.64,z,w,.19,d,dark);
    for(const s of both){
      box(x+s*.42,3.52,z,.57,.06,d-.12,0xffffff,light);
      box(x+s*w/2,.39,z,.04,.23,d-.22,dark);
      box(x+s*w/2,.55,z,.04,.05,d-.22,0x7efab5,lamps);
      for(const t of both){
        const u=x+s*(w/2-.048),v=z+t*(d/2-.047);
        rod([u,.86,v],[u,4.36,v],.039,steel);
        box(u,3.71,v,.14,.4,.14,bone);
      }
    }
    for(let i=0;i<6;i++)for(const s of both){
      const u=x+s*.316,v=z-1.39+.55*i,h=.38+random()*.77;
      rod([u,.92,v],[u,.92+h,v],.019,0x548b34,leaves);
      for(let k=0;k<12;k++){
        const a=k*2.4+i+s*1.4,size=.28+random()*.36;
        transform.position.set(u,1+h*k/12,v);
        transform.rotation.set(.22-k*.089,a,.15,'YXZ');
        transform.scale.set(size*(1+random()),size,size);
        emit(room,leaf,leaves,[0x4abc70,0x9cca39,0x198969,0x449840,0xc2df64][(i+k)%5]);
      }
      if(i%2===0)for(let j=0;j<4;j++){
        const a=j*half;
        box(u+.063*Math.sin(a),1+h,v+.063*Math.cos(a),.087,.069,.145,0xff9662,lamps,.42,a);
      }
    }
  }
  return light;
}

function generator({room,box,rod,metal,lamps,glints}){
  const {x,z}=exhibits[1],rotor=new T.Group(),core=new T.MeshBasicMaterial();
  rotor.position.set(x,2.2,z);room.add(rotor);
  rod([x,.3,z],[x,4,z],.65,0xffffff,core);
  for(const s of both){
    const y=2.2+s*1.89;
    rod([x,y-.31,z],[x,y+.31,z],1.65,dark);
    rod([x,y-.13,z],[x,y+.13,z],1.7,steel,metal);
    for(let j=0;j<4;j++){
      const v=2.2+s*(1.04+j*.14);
      rod([x,v-.045,z],[x,v+.045,z],1.28,gold,metal);
    }
    for(const v of [.22,.83]){
      const yy=v*s;
      rod([0,yy-.08,0],[0,yy+.08,0],1.09,steel,metal,rotor);
      rod([0,yy-.025,0],[0,yy+.025,0],1.102,0xffffff,core,rotor);
    }
    glints.push([x+s*.72,2.2,z,1.7,1.14,0xff8945]);
  }
  for(let i=0;i<16;i++){
    const a=tau*i/16,sn=Math.sin(a),cs=Math.cos(a);
    for(const s of both){
      box(sn,.53*s,cs,.168,.55,.26,i%4?gold:bone,metal,.23,a,0,rotor);
      box(sn*1.14,.53*s,cs*1.14,.092,.29,.022,i%4?0xff9031:cyan,lamps,0,a,0,rotor);
    }
    if(i%2)continue;
    const u=x+sn*1.43,v=z+cs*1.43;
    rod([u,.47,v],[u,3.93,v],.091,steel);
    box(u,2.2,v,.204,1.58,.191,dark,metal,0,a);
    box(u+sn*.1,2.2,v+cs*.1,.063,1.29,.032,0xffffff,core,0,a);
    for(const s of both)box(u,2.2+s*1.24,v,.34,.51,.39,bone,undefined,0,a);
  }
  return {rotor,core};
}

function flightDeck({box,rod,room,graphic,decal,lamps,metal}){
  const shutters=new T.Group();
  room.add(shutters);
  for(let i=0;i<12;i++){
    const x=i-5.5;
    box(x,2.2,34.26,1.01,4.6,.18,dark,undefined,0,0,0,shutters);
    box(x,2.2,34.14,.965,4.4,.12,steel,undefined,0,0,0,shutters);
    for(const s of both){
      box(x,2.2+s*1.52,34.07,.79,.18,.053,dark,undefined,0,0,0,shutters);
      box(x,2.2+s*1.52,34.03,.58,.036,.029,0xbbaeff,lamps,0,0,0,shutters);
    }
  }
  for(const [i,helm] of helms.entries()){
    const {x,z,w,d}=helm;
    box(x,.42,z,w-.43,.84,d-.21,dark);
    box(x,.14,z,w-.2,.18,d-.14,steel,metal);
    box(x,.88,z,w,.21,d,bone);
    box(x,1.16,z+.19,w-.14,.84,.18,dark,undefined,.45);
    box(x,.98,z-.362,w-.1,.08,.28,steel);
    for(let j=-12;j<=12;j++){
      box(x+j*.093,1.032,z-.36,.068,.026,.127,j%5?dark:cyan,j%5?metal:lamps);
    }
    if(helm===flightSeat)continue;
    const plot=graphic(768,224,c=>{
      c.fillStyle='#092438';c.fillRect(0,0,768,224);
      c.fillStyle='#194557';
      for(let j=0;j<48;j++)c.fillRect(j*16,0,1,224);
      for(let j=0;j<14;j++)c.fillRect(0,j*16,768,1);
      c.fillStyle='#c9f6ff';c.font='bold 38px sans-serif';
      c.fillText(['轨道遥测','星槎空间站'][i],29,57);
      c.fillStyle='#76faf1';c.font='bold 25px monospace';c.fillText('XC  /  11.0'+(3-i),30,103);
      for(let j=0;j<6;j++)c.fillRect(32,132+j*12,105+j*19,4);
      c.strokeStyle='#87efef';c.lineWidth=3;
      for(let j=0;j<4;j++){
        c.beginPath();
        c.ellipse(511,112,204,27+j*13,(j-1)*.21,0,tau);c.stroke();
      }
      c.fillStyle='#ffb866';c.beginPath();c.arc(515,112,22,0,tau);c.fill();
    });
    decal(plot,x,1.205,z+.096,2.37,.695,-.45,Math.PI);
  }
  // A relay on a mast outside the aft glazing, seen from both return paths.
  rod([3,-9,45],[3,4.5,45],.23,steel);
  for(const s of both){
    rod([3,-5,45],[3+s*7,3.5,45],.084,steel);
    rod([3,3.5,45],[3+s*9,3.5,45],.16,bone);
    for(let j=0;j<4;j++){
      const x=3+s*(2.3+j*1.92);
      box(x,3.5,45,1.89,3.91,.1,bone,metal);
      for(let k=0;k<6;k++)box(x,1.91+k*.638,44.93,1.79,.595,.043,0x204c91);
      box(x,3.5,44.895,.039,3.92,.037,steel,metal);
    }
  }
  box(3,3.5,45,2.3,2.4,1.86,gold);
  rod([3,3.5,44.22],[3,3.5,43.39],.86,bone);
  rod([3,3.5,43.38],[3,3.5,43.21],.63,dark);
  rod([3,3.5,43.22],[3,3.5,43.19],.45,cyan,lamps);
  return shutters;
}

export function buildSystems(kit){
  const globe=orrery(kit),grow=greenhouse(kit),{rotor,core}=generator(kit),shutters=flightDeck(kit);
  const flight=buildFlightSeat(kit);
  const light=new T.PointLight(cyan,0,9,2);
  kit.room.add(light);
  let last=0,speed=0,closed=0;
  function update(t,systems={},eye){
    const dt=Math.max(0,Math.min(.25,t-last));
    last=t;
    globe.update(t);
    flight.update(t,systems.rescued,eye,systems.fighter);
    if(t<=durationSec){speed=closed=rotor.rotation.y=0;}
    speed+=((systems.spin?3.6:.28)-speed)*(1-Math.exp(-dt*2));
    rotor.rotation.y+=dt*speed;
    core.color.setHex(systems.spin?0x64faff:0xff8521).multiplyScalar(2.4);
    grow.color.setHex(systems.grow?0xffcaff:0x527788).multiplyScalar(systems.grow?3:.6);
    closed=T.MathUtils.clamp(closed+(systems.shades?1:-1)*dt*.84,0,1);
    shutters.position.y=4.6*(1-closed);
    shutters.visible=closed>0;
    // Keep a fixed light count. The pools of light don't reach the next
    // room, so the same practical can be reused in all three equipment bays.
    const x=eye?.[0]??0,side=x>9?1:x< -9?-1:0;
    light.position.set(side*17,side?3.15:1.42,14);
    light.color.setHex(side>0?(systems.grow?0xffc6ed:0xb7ffcd):side<0?(systems.spin?cyan:0xff7b26):cyan);
    light.intensity=(side>0?(systems.grow?108:29):side<0?65:24)*
      T.MathUtils.smoothstep(Math.abs(Math.abs(x)-9),0,4);
  }
  return {update,dispose(){globe.dispose();flight.dispose();}};
}
