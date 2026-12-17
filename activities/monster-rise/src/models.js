import * as T from '../assets/three.module.js';
import {createGuardian} from './guardian-model.js';
export {createGuardian};
export {createMonster} from './monster-model.js';

T.ColorManagement.legacyMode = false;
const materials=new Map(),geometries=new Map();
export function material(color,extra={}) {const key=color+JSON.stringify(extra);if(!materials.has(key)) materials.set(key,new T.MeshLambertMaterial({color,flatShading:true,...extra}));return materials.get(key);}
const geo=(key,make)=>{if(!geometries.has(key)) geometries.set(key,make());return geometries.get(key);};
export function box(w,h,d,color,x=0,y=0,z=0) {const m=new T.Mesh(geo('box',()=>new T.BoxGeometry(1,1,1)),material(color));m.scale.set(w,h,d);m.userData.height=h;m.position.set(x,y,z);return m;}
export function ellipsoid(w,h,d,color,x=0,y=0,z=0,detail=0) {const m=new T.Mesh(geo('i:'+detail,()=>new T.IcosahedronGeometry(1,detail)),material(color));m.scale.set(w,h,d);m.position.set(x,y,z);return m;}
export function cone(r,h,color,x=0,y=0,z=0,sides=5) {const m=new T.Mesh(geo('cone:'+sides,()=>new T.ConeGeometry(1,1,sides)),material(color));m.scale.set(r,h,r);m.userData.baseScale=m.scale.clone();m.userData.height=h;m.position.set(x,y,z);return m;}
export function cylinder(r,h,color,x=0,y=0,z=0,sides=7) {const m=new T.Mesh(geo('cylinder:'+sides,()=>new T.CylinderGeometry(1,1,1,sides)),material(color));m.scale.set(r,h,r);m.userData.height=h;m.position.set(x,y,z);return m;}
function roof(w,h,d,color,y) {const geometry=geo(`roof:${w}:${h}:${d}`,()=>{const p=[-w/2,0,-d/2,w/2,0,-d/2,0,h,-d/2,-w/2,0,d/2,w/2,0,d/2,0,h,d/2];const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex([0,2,1,3,4,5,0,3,5,0,5,2,2,5,4,2,4,1,0,1,4,0,4,3]);const flat=g.toNonIndexed();flat.computeVertexNormals();g.dispose();return flat;});const m=new T.Mesh(geometry,material(color));m.position.y=y;return m;}
const CAR_COLORS=[0xe79059,0x6cb4c4,0xf3d38b,0x8697b2,0xd98288];
export function createObject(kind,variant=0,state=0) {
  const g=new T.Group(),damaged=state>0,wall=damaged?0x939eaa:[0xb8c8cf,0xc6ba9f,0x95aebc,0xd5ccbd][variant%4];
  if(kind==='bush') {g.add(ellipsoid(.8,.65,.7,0x71964b,0,.45,0),ellipsoid(.55,.48,.5,0x9db656,.4,.5,.15));}
  else if(kind==='tree') {
    g.add(cylinder(.28,3.5,0x7b604b,0,1.75,0));
    if(variant===1) {
      g.add(ellipsoid(1.9,1.9,1.7,0x59804e,-.55,3.9,0),
        ellipsoid(1.8,2.2,1.6,0x789257,.5,4.8,.2));
    } else for(let i=0;i<3;i++) g.add(cone(2-i*.45,3.5-i*.25,[0x3f7358,0x52845b,0x779753][i],0,3+i*1.35,0,5));
  }
  else if(kind==='crate') {g.add(box(1.15,1.05,1.15,0xb18a57,0,.53,0));for(const z of [-.59,.59]) {g.add(box(1.22,.1,.08,0xe0bd7d,0,.15,z),box(1.22,.1,.08,0xe0bd7d,0,.91,z));const brace=box(.1,1.15,.08,0x725538,0,.53,z);brace.rotation.z=.65;g.add(brace);}}
  else if(kind==='fence') {for(const x of [-1.35,1.35]) g.add(box(.17,1.2,.2,0xa68d66,x,.6,0));g.add(box(2.9,.18,.13,0xc6b284,0,.48,0),box(2.9,.18,.13,0xc6b284,0,.96,0));}
  else if(kind==='barrel') {
    g.add(cylinder(.48,1.05,damaged?0x795b43:0xd79539,0,.53,0,8));
    for(const y of [.15,.9])g.add(cylinder(.5,.09,0x434c54,0,y,0,8));
    g.add(box(.45,.4,.025,0xffd86b,0,.57,.49),cone(.14,.25,0x8c3f2a,0,.59,.52,3));
  }else if(kind==='fuelTank'){
    g.add(cylinder(2,4.6,damaged?0x7c807a:0xc5c4ae,0,2.6,0,12),cylinder(2.12,.3,0x687875,0,.35,0,12));
    g.add(cone(2,.6,0x9daa9b,0,5.2,0,12),box(1.2,.95,.06,0xe7ab4c,0,2.7,2.04));
    for(let i=0;i<6;i++)g.add(box(.9,.07,.15,0x586466,-1.4,.6+i*.65,1.55));
  }else if(kind==='container'){
    const paint=damaged?0x7e8788:[0x557d8c,0xb4794d,0x828d5b][variant%3];
    g.add(box(3.1,2.5,3.3,paint,0,1.25,0));
    for(let i=-3;i<=3;i++)for(const z of [-1.68,1.68])g.add(box(.1,2.4,.06,0x394f55,i*.4,1.25,z));
    g.add(box(.06,2.1,.07,0xd0c9aa,.15,1.2,1.73));
  }else if(kind==='warehouse'){
    g.add(box(8.5,6.5,8,wall,0,3.25,0),roof(9.1,2.3,8.6,0x677d81,6.5));
    g.add(box(4,4,.08,0x526a72,0,2,4.04));
    for(const x of [-2.5,2.5])g.add(box(.5,1.2,.12,0xe2ae4c,x,1.5,4.08));
    for(const x of [-3,3])g.add(box(.2,6.5,8.1,0x809394,x,3.25,0));
  }else if(kind==='stall'){
    g.add(box(1.8,.8,1.3,0xb89463,0,.4,0),box(2.3,.16,1.8,0xc87556,0,1.9,0));
    for(const x of [-.85,.85])g.add(box(.1,1.8,.1,0xe0c496,x,.95,0));
    g.add(box(1.2,.25,.8,0x97b067,0,.95,0));
  }else if(kind==='hydrant'){
    g.add(cylinder(.22,.65,0xbd6c4d,0,.35,0),ellipsoid(.25,.15,.25,0xd19b62,0,.75,0));
    g.add(box(.7,.2,.2,0xb76d4c,0,.45,0));
  }
  else if(kind==='hut') {
    g.add(box(5.1,2.7,4.7,damaged?0x947f69:0xc48c6c,0,1.35,0));g.add(roof(5.7,1.8,5.3,0x697984,2.7));
    g.add(box(.9,1.8,.08,0x655b52,0,.9,2.39));for(const x of [-1.6,1.6]) g.add(box(.85,.8,.08,0xa4d8df,x,1.6,2.39));
    g.add(box(.55,1.2,.5,0x856e65,1.5,3.5,-.8));
  } else if(['car','tractor','policecar','tank','armored'].includes(kind)) {
    const tank=kind==='tank',armored=kind==='armored',tractor=kind==='tractor',police=kind==='policecar',paint=tank?0x7b8b67:armored?0x3c5668:tractor?0xd3a55c:police?0xe6e9e4:CAR_COLORS[variant%5];
    const width=tank?3:armored?2.8:1.6,length=tank?4.3:armored?4.2:tractor?2.7:3.3;
    g.add(box(width,.58,length,paint,0,.67,0),box(width*.82,.65,length*.5,tank?paint:0x466177,0,1.24,-.13));
    g.add(box(width*.86,.16,length*.53,paint,0,1.63,-.15));
    for(const x of [-1,1]) for(const z of [-1,1]) {const wheel=cylinder(tractor&&z<0?.62:.37,.3,0x35404a,x*(width/2+.06),tractor&&z<0?.62:.4,z*length*.31,8);wheel.rotation.z=Math.PI/2;g.add(wheel);g.add(ellipsoid(.09,.19,.19,0x87949b,x*(width/2+.23),wheel.position.y,z*length*.31));}
    if(tank) {g.add(box(1.9,.75,2,paint,0,1.73,0));const barrel=cylinder(.13,2.8,0x475845,0,1.82,2);barrel.rotation.x=Math.PI/2;g.add(barrel);for(const x of [-1.4,1.4]) g.add(box(.6,.8,4.5,0x3c4641,x,.45,0));}
    else if(armored){g.add(box(1.5,.45,1.8,0x263c48,0,1.85,0),box(.15,.15,2,0x1f303a,0,2.12,1.3));for(const x of [-1.45,1.45])g.add(box(.12,.6,2,0x7e9a9e,x,.85,0));}
    else {for(const x of [-.5,.5]) g.add(box(.23,.18,.06,0xffedb9,x,.76,length/2+.03));if(police) {g.add(box(.4,.18,.4,0xeb7067,-.25,1.8,0),box(.4,.18,.4,0x71b8ef,.25,1.8,0));g.add(box(.03,.5,1.2,0x385a81,width/2+.02,.8,0));}}
  } else if(kind==='lamp') {g.add(cylinder(.095,4.9,0x586576,0,2.45,0),box(1.3,.1,.1,0x586576,.55,4.9,0),box(.6,.13,.3,0xffe9b1,1.04,4.81,0));}
  else if(kind==='shop') {
    g.add(box(7.2,4.3,6.5,wall,0,2.15,0),box(7.6,.3,6.9,0x748894,0,4.48,0));
    g.add(box(6.8,2,.08,0x5f8797,0,1.2,3.29));g.add(box(7.6,.65,.8,0xd88761,0,3.3,3.65));for(const x of [-2.5,0,2.5]) g.add(box(.1,2.6,.1,0xccd3c6,x,1.3,3.34));
  } else if(kind==='building'||kind==='landmark') {
    const landmark=kind==='landmark',width=landmark?10:7.5,height=landmark?29:15,depth=landmark?10:7;
    g.add(box(width,height,depth,wall,0,height/2,0));g.add(box(width+.3,.4,depth+.3,0x8295a0,0,height+.1,0));
    const rows=landmark?9:5;for(let j=0;j<rows;j++) {const y=1.8+j*(height/rows);g.add(box(width+.02,1.1,depth+.02,damaged?0x667b88:0x7fa1b2,0,y,0));}
    for(const x of [-width*.32,0,width*.32]) g.add(box(.32,height,.12,wall,x,height/2,depth/2+.06));
    for(const z of [-depth*.3,0,depth*.3]) g.add(box(.12,height,.28,wall,width/2+.06,height/2,z));
    if(landmark) {for(const crown of [box(6,4,6,0x98b5bb,0,31,0),cone(3.8,7,0xe6bd7c,0,35,0,4),cylinder(.15,5,0x71879a,0,39,0)]){crown.userData.silhouette=true;g.add(crown);}}
  }
  if(state>0 && ['hut','shop','building','landmark','warehouse'].includes(kind)) {
    for(let j=0;j<state+1;j++) {const crack=box(.1+state*.1,kind==='hut'?1.8:4,.08,0x4a5865,(j-1)*1.8,kind==='hut'?1.7:4+j*2,kind==='hut'?2.4:kind==='shop'?3.3:kind==='landmark'?5.1:3.6);crack.rotation.z=j%2?.5:-.35;g.add(crack);}
    if(state===2) g.rotation.z=.035;
  }
  if(['hut','shop','building','landmark','warehouse'].includes(kind)) {
    g.children[0].userData.silhouette=true;g.children[1].userData.silhouette=true;
  }
  g.traverse(m=>{if(!m.isMesh)return;const h=m.userData.height;m.userData.lodDetail=(['hut','warehouse','building','landmark','shop'].includes(kind)&&!m.userData.silhouette)||(kind==='tree'&&variant!==1&&m.position.y>3.5&&m.position.y<5)||(kind==='car'&&h<.25);});
  return g;
}
export function createEnemy(kind) {
  if(['policecar','tank','armored'].includes(kind)) return createObject(kind);
  if(kind==='guardian')return createGuardian();
  if(kind==='helicopter'){
    const g=new T.Group();
    g.add(ellipsoid(1.6,.9,2.5,0x455f68),ellipsoid(1.3,.65,1.1,0x8aafb4,0,.1,1.55));
    g.add(box(.35,.4,4.5,0x455f68,0,.1,-3),box(1.8,.1,.6,0x92a8a1,0,.3,-4.8),box(.12,1.2,.6,0x697f7f,0,.7,-4.8));
    for(const x of [-1.3,1.3]){g.add(box(.12,.12,3.8,0x263c45,x,-1.15,0));g.add(box(.12,.6,.12,0x576c6e,x,-.85,0));}
    g.add(cylinder(.16,.5,0x263c45,0,1.05,0));
    for(const blade of [box(9,.08,.28,0xa4b4ae,0,1.3,0),box(.28,.08,9,0xa4b4ae,0,1.3,0)]){blade.userData.rotor=true;g.add(blade);}
    return g;
  }
  const g=new T.Group(),uniform=kind==='hunter'?0xa68c61:kind==='swat'?0x2e4350:0x53718c;
  g.add(box(.45,.75,.28,uniform,0,.96,0),ellipsoid(.23,.26,.22,0xd9b692,0,1.59,0),box(.5,.13,.4,uniform,0,1.79,0));
  for(const x of [-.15,.15]) g.add(box(.17,.55,.2,0x414c58,x,.3,0));
  if(kind==='swat')g.add(box(.48,.45,.36,0x223640,0,1.1,0),box(.48,.18,.48,0x243b44,0,1.78,0));
  g.add(box(.1,.12,.7,0x34404c,.3,1.16,.25),box(.2,.3,.23,uniform,.29,1.2,0));return g;
}
