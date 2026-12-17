import * as T from '../monster-rise/assets/three.module.js';
import {TAU,gold,light,brass,copper,dark,night,blue,teal,fire,ice,group,gear,glow,seeded} from './workshop.js';
import {clockFace} from './sky.js';

function turret(b,x,y,z,r,h,lit){
  b.cyl(x,y-h/2,z,r,h,night,8);
  for(let i=0;i<8;i++){
    const a=i*TAU/8+Math.PI/8,s=Math.sin(a),c=Math.cos(a);
    b.box(x+r*.925*s,y-r,z+r*.925*c,r*.38,r*1.4,r*.07,lit?fire:blue,a,0,0,lit);
    b.box(x+r*s,y-r,z+r*c,r*.058,r*1.62,r*.057,brass,a);
  }
  b.cyl(x,y-1.9*r,z,1.08*r,.14*r,gold,8);
  b.cyl(x,y,z,1.21*r,.32*r,gold,8,.93);
  b.cyl(x,y+.5*r,z,1.18*r,.86*r,teal,8,.63);
  b.cyl(x,y+.98*r,z,.83*r,.14*r,gold,8);
  b.cyl(x,y+2*r,z,.71*r,2*r,blue,8,.05);
  b.cyl(x,y+3.24*r,z,.055*r,1.25*r,gold,8);
  b.orb(x,y+3*r,z,.16*r,fire,lit);
}

export function skyline(shop,root,seed=273){
  const rand=seeded(seed),b=shop.batch(root);
  for(let i=0;i<23;i++){
    const x=(i-11)*3.4,y=rand()*8-13,z=-20-rand()*9;
    const r=.7+rand()*1.2;
    turret(b,x,y,z,r,32,i%3!==0);
    for(let k=0;k<5;k++){
      const h=rand()*6;
      const u=x+r*(rand()*2-1);
      b.box(u,y-8-h,z+2,1.45,13,1.7,night);
      b.cyl(u,y-1.24-h,z+2,1.12,.77,blue,4,.25,false,Math.PI/4);
      for(let j=0;j<4;j++)b.box(u,y-2.5-h-j*1.37,z+2.86,.6,.42,.01,j%2?fire:blue,0,0,0,j%2===1);
    }
  }
  return b.build();
}

function pointer(shop,parent,length,width,z,col){
  const b=shop.batch(parent,0,0,z);
  b.box(0,length*.31,0,width*.7,length*1.28,.082,dark);
  b.box(0,length*.31,.06,width*.44,length*1.28,.045,col);
  b.box(0,length*.88,.08,width*1.24,width*1.24,.09,col,0,Math.PI/4);
  b.box(0,length*.88,.136,width*.77,width*.77,.025,dark,0,Math.PI/4);
  b.cyl(0,length*.95,0,width*.68,length*.26,col,6,0);
  b.orb(0,-length*.28,.01,width*.95,col);
  return b.build();
}

export function createTower(scene,shop,halo){
  const root=group(scene),city=skyline(shop,root);
  const tower=group(root),dial=group(tower);
  tower.rotation.y=-.35;
  const b=shop.batch(tower);
  b.box(0,-4,-4.86,10.8,23,7.7,night);
  for(let i=-4;i<=4;i++) {
    for(const y of [-7.65,6.9]){
      b.box(i*1.07,y,-.91,.78,3.18,.28,brass);
      b.box(i*1.07,y,-.74,.63,3.04,.12,i%3===0?gold:fire,0,0,0,true);
      b.box(i*1.07,y,-.62,.12,3.1,.18,dark);
      for(let t=-1;t<=1;t++)b.box(i*1.07,y+t*.87,-.63,.7,.11,.18,dark);
    }
  }
  for(const s of [-1,1]){
    for(const d of [-6.8,-3,-.8]){
      turret(b,s*5.53,5.9+(d===-.8?0:1.6),d,.65,22,true);
      b.cyl(s*5.53,-1,d,.74,.28,brass,8);
    }
    for(let i=0;i<5;i++){
      b.box(s*5.45,-3.05,-1.86-i*1.06,.2,14.6,.55,blue);
      for(let j=0;j<3;j++)b.box(s*5.48,2-j*4,-1.86-i*1.06,.23,2.7,.38,fire,0,0,0,true);
    }
    for(const y of [5.48,-5.66,-9.34]) {
      b.box(0,y,-4.63,11.44,.37,9.4,brass);
      b.box(0,y+.26,-4.63,11.85,.14,9.72,gold);
    }
    b.box(0,8,-4.6,12,.7,9.6,copper);
    for(let i=0;i<7;i++)b.box(s*4.65,2.9-i*.96,-.55,1.1,.8,.7,i%2?blue:night);
    for(const j of [-1,1]){
      b.box(s*4.16,j*4.13,-.44,1.76,1.76,.69,teal,0,Math.PI/4);
      b.orb(s*4.16,j*4.13,.06,.24,light,true);
      glow(tower,halo,s*4.16,j*4.13,.38,2.2,fire,.7);
    }
  }
  b.cyl(0,11,-4.6,7.5,6,teal,8,.34);
  b.build();
  const rim=shop.batch(dial);
  rim.root.rotation.x=Math.PI/2;
  rim.cyl(0,-.48,0,5.46,1.04,copper,96);
  for(const [r,h,t,col] of [[5.43,-.19,.15,gold],[5.2,.11,.1,light],[5.04,.05,.22,brass],[4.75,.11,.085,light],[4.52,.15,.14,gold],[4.36,.18,.046,copper]]){
    rim.ring(0,h,0,r,t,col,false,100);
  }
  for(let i=0;i<60;i++){
    const a=i*TAU/60;
    rim.box(Math.sin(a)*4.89,.24,Math.cos(a)*4.89,.17,.19,.37,i%5===0?light:gold,a,0,0,i%5===0);
    if(i%5===0)rim.orb(Math.sin(a)*5.23,.19,Math.cos(a)*5.23,.115,light,true);
  }
  rim.build();
  const tex=clockFace();
  const face=new T.Mesh(new T.CircleGeometry(4.5,128),new T.MeshBasicMaterial({map:tex}));
  face.position.z=.13;dial.add(face);
  const hour=pointer(shop,dial,2.95,.29,.28,gold),minute=pointer(shop,dial,3.72,.19,.49,light);
  const second=pointer(shop,dial,3.98,.085,.68,0xfc4323);
  const center=shop.batch(dial);
  center.orb(0,0,.86,.37,gold);center.orb(0,0,1.12,.17,light,true);center.build();
  glow(dial,halo,0,0,1.32,2.4,fire);
  const wheels=[
    gear(shop,tower,4.98,-4.58,.22,2.37,26,gold,true),
    gear(shop,tower,2.28,-5.73,.57,1.02,12,brass,true),
    gear(shop,tower,-4.53,-4.86,.31,1.84,20,brass,true),
    gear(shop,tower,-5.64,-2.39,.04,1.07,12,gold,true)
  ];
  const perch=group(root),p=shop.batch(perch);
  p.cyl(0,-.62,0,1.66,1.2,night,12,1.21);
  p.cyl(0,-.16,0,2,.15,gold,12);
  p.cyl(0,-.05,0,1.9,.1,blue,12);
  p.cyl(0,-3,0,1.3,4.6,night,12,1.14);
  p.ring(0,.015,0,1.67,.036,light);
  for(let i=0;i<12;i++){
    const a=i*TAU/12;
    p.box(1.4*Math.sin(a),-2.1,1.4*Math.cos(a),.16,3.76,.17,brass,a);
    p.orb(1.84*Math.sin(a),-.36,1.84*Math.cos(a),.086,light,true);
  }
  p.build();
  glow(perch,halo,0,1,-1,4,0x59d5ff,.72);
  const mist=glow(tower,halo,-4,-1.75,.51,11,0xff8123,.32);
  return {root,perch,dispose:()=>tex.dispose(),update(time,aspect,zoom,maker,bird,camera,dawn=0){
    const tall=aspect<.93,scale=tall?Math.min(aspect*1.19,.84):Math.min(1,aspect*.68);
    const x=tall?0:aspect*3.41,y=tall?3.78:1.05;
    tower.scale.setScalar(scale);
    tower.position.set(x,y,0);
    tower.rotation.y=-.32+Math.sin(time*.19)*.065+zoom*.3+dawn*.21;
    city.position.x=.44*Math.sin(time*.13);
    hour.rotation.z=dawn?-TAU/12:1.08+time*.00026;
    minute.rotation.z=dawn?0:-.71-time*.00314;
    second.rotation.z=-TAU/60*(Math.floor(time)+1-Math.pow(1-time%1,7))-zoom*12;
    wheels.forEach((wheel,i)=>wheel.rotation.y=(time*.18+zoom*5)*[1,-2.16,-1,1.67][i]);
    mist.material.opacity=.32+Math.sin(time)*.05;
    const k=tall?scale:Math.min(scale,1);
    perch.scale.setScalar(k);
    perch.position.set((x-(tall?4.52:6.68)*scale)*.67,tall?1.01:-4.17,8.2);
    maker.position.copy(perch.position);maker.rotation.y=2.36-dawn*2;maker.scale.setScalar(1.29*k);
    bird.position.set(perch.position.x+(tall?1.66:-1.73)*k+dawn*3,perch.position.y+(2.2+.27*Math.sin(time*2))*k+dawn*4,7.94+4*dawn);
    bird.rotation.y=tall?-1.12:1.12;bird.scale.setScalar(k*(.9+dawn*.35));
    camera.fov=39;
    camera.position.set(x*zoom,y*zoom+.1*Math.sin(time*.29),24-22.85*zoom);
    camera.lookAt(x*zoom,y*zoom,0);
  }};
}
