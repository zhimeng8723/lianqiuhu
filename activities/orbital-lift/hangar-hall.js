import * as T from '../floor-battle/vendor/three.module.min.js';
import {hullFinish,chamferedBox} from './station.js?v=drive-1';
import {lampScatter} from './reflections.js?v=capture-1';
import {buildApron} from './hangar-floor.js';
import {hall,launchGate,rampDoor} from './hangar-port.js';
import {buildDepartureDock} from './hangar-shell.js';

const sides=[-1,1],half=Math.PI/2;
const seal=0x11161c,dark=0x283039,steel=0x53606b,zinc=0x8c969b,brass=0xce8728,ivory=0xd1cebf;
const warm=0xffd09a,white=0xfff4dd,ice=0xc0e3ff;

// Reuse the station's milled metal and lamp scatter. Only the final instance
// buffers remain in the scene, including the many fine pipes and railings.
function shipyard(scene,finish){
  const cube=new T.BoxGeometry(),bevel=chamferedBox(),cylinder=new T.CylinderGeometry(1,1,1,10);
  const lit=new T.MeshBasicMaterial({toneMapped:false});
  const parts=new Map(),pose=new T.Object3D(),dir=new T.Vector3(),axis=new T.Vector3(0,1,0);
  const glints=[];
  function put(shape,paint,color){
    if(!parts.has(shape))parts.set(shape,new Map());
    const bins=parts.get(shape);
    if(!bins.has(paint))bins.set(paint,[]);
    pose.updateMatrix();bins.get(paint).push([pose.matrix.clone(),color]);
  }
  function box(x,y,z,w,h,d,color,rx=0,ry=0,rz=0,shape=cube,paint=finish.coated){
    pose.position.set(x,y,z);pose.scale.set(w,h,d);pose.rotation.set(rx,ry,rz);
    put(shape,paint,color);
  }
  function block(x,y,z,w,h,d,color,rx=0,ry=0,rz=0){
    box(x,y,z,w,h,d,color,rx,ry,rz,bevel);
  }
  function light(x,y,z,w,h,d,color,size=0){
    box(x,y,z,w,h,d,color,0,0,0,cube,lit);
    if(size)glints.push([x,y,z,size,size*.62,color]);
  }
  function pipe(x,y,z,u,v,t,r,color){
    dir.set(u-x,v-y,t-z);
    pose.position.set((x+u)/2,(y+v)/2,(z+t)/2);pose.scale.set(r,dir.length(),r);
    pose.quaternion.setFromUnitVectors(axis,dir.normalize());
    put(cylinder,finish.metal,color);
  }
  function flush(){
    const tint=new T.Color();
    for(const [shape,bins] of parts)for(const [paint,items] of bins){
      const mesh=new T.InstancedMesh(shape,paint,items.length);
      items.forEach(([matrix,color],i)=>{
        mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,tint.setHex(color));
      });
      scene.add(mesh);
    }
    parts.clear();
    scene.add(lampScatter(glints));
  }
  return {box,block,light,pipe,flush};
}

function galleries({box,block,light,pipe}){
  for(const s of sides){
    const x=s*42;
    box(s*45,12,-1,.65,24,94,dark);
    for(let j=0;j<9;j++){
      const z=39-j*10;
      block(x,11,z,2.8,22,1.35,steel);
      box(x-s*1.45,12,z,.18,18,.72,zinc);
      block(x-s*1.5,2,z,1.4,4,1.93,dark);
      box(x-s*2.25,2.85,z,.1,.4,1.92,brass);
      box(x-s*.78,16,z-5,1,11,9.4,dark);
      for(const k of sides)box(s*40,16,z-5,.46,13,.37,steel,k*.72);
      block(x,16,z-5,4.7,1.36,1.36,zinc);
      for(const y of [4.5,10.1,18.3]){
        block(x-s*.85,y,z-5,5.5,.49,9.96,steel);
        box(s*38.28,y,z-5,.24,.43,9.94,dark);
        light(s*38.7,y-.32,z-5,.25,.14,2.47,white,1.8);
        for(const h of [.68,1.25])box(s*38.44,y+h,z-5,.055,.07,9.94,brass);
        for(let n=0;n<6;n++)box(s*38.44,y+.74,z-.7-n*1.65,.065,1.12,.065,brass);
      }
      if((j+(s===1?1:0))%3===0){
        block(s*41.9,7.1,z-5,5.1,4.47,8.17,seal);
        for(const k of sides)box(s*39.25,7.1,z-5,.31,11,.46,steel,k*1.035);
        for(let n=0;n<7;n++)box(s*39.25,3.85-n*.51,z-5,.4,.17,8,steel);
      }else{
        // Each control room has a lit back wall, consoles and mullions at
        // different depths so operators' decks have parallax from the apron.
        light(s*44.2,7.4,z-5,.2,4.9,8.56,j%2?0xbb6c31:0xd69255);
        for(let n=0;n<5;n++){
          const u=z-1-n*1.96;
          box(s*40.1,7.3,u,.23,5.1,.13,seal);
          light(s*42.2,9.47,u,3.9,.12,.22,warm,1.8);
          light(s*41.8,8.88,u-.14,2.6,.12,.17,white);
          box(s*43.5,7.35,u,.1,4.96,.1,dark);
          box(s*41,5.42,u,1.5,1.37,1.95,dark);
          box(s*40.94,6.38,u,.4,.8,1.38,seal);
          light(s*40.73,6.42,u,.05,.49,1.17,n%3?0x4e8591:0x5e492b);
          light(s*40.69,6.46,u,.1,.18,.45,n%2?0xd8f1ff:0xeba965,.42);
        }
        light(s*40.2,8.88,z-5,.2,.065,8,warm);
        box(s*40.1,8.65,z-5,.25,.16,8.52,seal);
      }
      for(let n=0;n<3;n++){
        const u=z-2.83-n*2.26,h=1.05+((j+n)%3)*.39;
        block(s*41,h/2,u,3.6,h,2.05,(n+j)%4?steel:brass);
        for(const k of sides)box(s*39.17,h/2,u+k*.68,.1,h,.11,seal);
        box(s*39.13,h*.7,u,.12,.17,.65,ivory);
      }
    }
    pipe(39*s,13,-47,39*s,13,45,.67,zinc);
    pipe(39*s,14.1,-47,39*s,14.1,45,.24,brass);
    for(let i=-46;i<45;i+=5)pipe(39*s,13,i,39*s,13,i+.25,.74,dark);
  }
}

function gantries({box,block,light,pipe}){
  box(0,24.4,-1,90,.8,94,dark);
  for(let x=-40;x<=40;x+=5){
    box(x,23.65,-1,.69,.63,94,steel);
    pipe(x+1,23,-47,x+1,23,45,.19,zinc);
  }
  for(let z=-45;z<46;z+=10){
    box(0,21.5,z,88,2.8,.43,dark);
    for(const k of sides)box(0,21.5+1.45*k,z,88,.28,1.5,steel);
    for(let x=-40;x<40;x+=4)box(x,21.5,z+.4,.25,4.6,.25,steel,0,0,x%8?.95:-.95);
    for(let x=-34;x<40;x+=12){
      if(z===-35 && Math.abs(x-launchGate.x)<9)continue;
      block(x,19.6,z,3.8,.65,1.58,seal);
      for(const k of sides)light(x,19.24,z+k*.34,3.2,.16,.35,ice,2.6);
    }
  }
  for(const z of [-13,28]){
    const x=z<0?6:22;
    for(const k of sides){
      const u=z+k*1.7;
      block(0,17.67,u,79,1.32,.85,brass);
      box(0,18.38,u,79,.15,1.2,zinc);
      box(0,16.93,u,79,.18,1.2,dark);
      for(let i=-36;i<=36;i+=3)box(i,17.66,u+.51,.19,1.35,.19,brass);
      for(const s of sides){
        block(37*s,17.61,u,3.2,1.86,1.1,steel);
        light(36*s,17.5,u+.57,.2,.2,.11,warm,.94);
        pipe(x+s*.73,16,u,x+s*.54,12.35,z+k*.32,.05,seal);
      }
      box(x,17.17,u,5,1.8,1.2,dark);
      light(x,16.2,u,1.1,.12,.42,white,1.6);
    }
    block(x,16.63,z,5.9,1.5,3.95,steel);
    pipe(x-2,15.86,z,x+2,15.86,z,.63,zinc);
    block(x,12.06,z,1.66,1.25,1,brass);
    pipe(x,12.14,z-.63,x,12.14,z+.63,.38,dark);
    pipe(x,11.65,z,x,11.1,z,.18,steel);
    for(let j=0;j<7;j++){
      const a=j*.67,b=a+.67;
      pipe(x+.41*Math.sin(a),10.69+.41*Math.cos(a),z,x+.41*Math.sin(b),10.69+.41*Math.cos(b),z,.108,brass);
    }
  }
}

function portal(scene,{box,block,light,pipe}){
  box(0,hall.height/2,hall.rear,hall.width,hall.height,.65,dark);
  for(let x=-40;x<=40;x+=5){
    block(x,11,44.7,.78,22,2.3,dark);
    if(x%10===0)light(x,12,43.48,.4,1.65,.18,white,2);
    if(x>=40 || x>=-20 && x<=-5)continue;
    for(let i=0;i<3;i++){
      const y=i*2.1+1.05;
      block(x+2.55,y,42.5,4.28,2,4,i%2?dark:steel);
      for(let k=0;k<11;k++)box(x+.78+k*.35,y,40.48,.16,1.83,.072,seal);
      box(x+3.8,y+.65,40.4,1,.22,.15,i%2?ivory:brass);
    }
  }
  for(const y of [7.5,15.5]){
    box(0,y,43,85,.53,2.5,steel);
    for(let i=-40;i<42;i+=3){
      box(i,y+.7,41.8,.055,1.13,.055,dark);
      light(i,y-.4,41.87,1.28,.12,.26,warm,1);
    }
    for(const h of [.76,1.27])box(0,y+h,41.8,84,.065,.065,brass);
  }
  const gate=launchGate;
  box(0,(hall.height+gate.height)/2,gate.z,hall.width,hall.height-gate.height,.9,dark);
  for(const s of sides){
    const edge=gate.x+s*gate.width/2,wall=s*hall.width/2;
    box((edge+wall)/2,gate.height/2,gate.z,Math.abs(wall-edge),gate.height,.9,dark);
  }
  for(let i=0;i<3;i++){
    const z=gate.z+.6+i*1.46;
    block(gate.x,gate.height+.42+i*.39,z,gate.width+2,1.1,1.3,i===1?dark:steel);
    for(const s of sides){
      const x=gate.x+s*(gate.width/2+.45+i*.47);
      block(x,9.6,z,1.24,19.2,1.33,i===1?dark:steel);
      box(x-s*1.52,17.56+i*.39,z,1.23,5.95,1.48,steel,0,0,-s*.785);
      block(x,2.8,z,2.25,5.7,1.6,dark);
      if(i===2)for(let n=0;n<4;n++)light(x,6.43+n*2.8,z+.72,.43,1.5,.22,warm,1.7);
    }
  }
  for(const s of sides){
    for(let i=0;i<3;i++)light(gate.x+s*(15+i*6),19.74,-43.8,3.68,.24,.13,white,1.8);
  }
  block(gate.x,20.36,gate.z+5.1,20,3.2,1.22,seal);
  placard(scene,gate.x,20.36,gate.z+5.74,0,18,'01   出 发 口',true);
  for(let x=-40;x<-24;x+=4){
    pipe(x,0,-45,x,19,-45,1.08,steel);
    for(let y=2;y<18;y+=4)pipe(x,y,-45,x,y+.36,-45,1.2,brass);
  }
}

function placard(scene,x,y,z,yawRad,width,caption,gate=false){
  const canvas=document.createElement('canvas');
  canvas.width=768;canvas.height=gate?128:448;
  const c=canvas.getContext('2d');
  c.fillStyle='#291e14';c.fillRect(0,0,768,canvas.height);
  if(gate){
    c.fillStyle='#ffb454';
    for(const s of sides)for(let j=0;j<2;j++){
      const u=384+s*(280+j*56);
      c.beginPath();c.moveTo(u,12);c.lineTo(u+42*s,12);c.lineTo(u+4*s,64);
      c.lineTo(u+42*s,116);c.lineTo(u,116);c.lineTo(u-38*s,64);c.fill();
    }
    c.fillStyle='#fff1cf';c.font='bold 98px sans-serif';c.textAlign='center';
    c.fillText(caption,384,100,437);
  }else{
    c.fillStyle='#ffe0a9';c.font='600 62px sans-serif';c.fillText('星槎空间站',49,105);
    c.fillRect(49,151,658,4);c.font='700 129px sans-serif';c.fillText(caption,42,348);
    c.fillRect(46,408,656,7);
  }
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  const sign=new T.Mesh(new T.PlaneGeometry(width,width*canvas.height/canvas.width),new T.MeshBasicMaterial({map,toneMapped:false}));
  sign.rotation.y=yawRad;sign.position.set(x,y,z);
  scene.add(sign);
}

function entry(scene,{box,block,light,pipe}){
  const slopeRad=-Math.atan(.25),length=Math.hypot(16,4);
  box(-11,3.76,40,10,.48,12,dark);
  box(-11,1.77,26,10,.45,length,dark,slopeRad);
  box(-11,3.96,34,10,.1,.25,steel);
  for(let n=0;n<36;n++){
    const z=18+n*.445;
    box(-11,(z-18)*.25+.012,z,8.56,.022,.066,steel,slopeRad);
  }
  for(const s of sides){
    const x=-11+s*4.87;
    box(x,2.09,26,.29,.23,length,steel,slopeRad);
    box(x,4.07,40,.29,.16,12,steel);
    box(x-s*.48,2.026,26,.132,.028,length,brass,slopeRad);
    box(x-s*.48,4.018,40,.132,.038,11.98,brass);
    for(let i=0;i<15;i++){
      const y=Math.min(4,i*.5),z=18+i*2;
      pipe(x,y,z,x,y+1.13,z,.056,dark);
      block(x,y+.16,z,.37,.32,.67,seal);
      light(x-s*.194,y+.166,z,.04,.106,.33,warm,.84);
    }
    for(const h of [.47,.82,1.13]){
      const r=h===1.13?.052:.029;
      pipe(x,h,18,x,4+h,34,r,brass);
      pipe(x,4+h,34,x,4+h,46,r,brass);
    }
    block(x,2,40,.38,4,11.95,dark);
    for(let z=20;z<=34;z+=2)block(x,(z-18)*.125,z,.3,(z-18)*.25,.3,dark);
    // The door to the fixed arrival corridor, behind the viewer on entry.
    const p=rampDoor.x+s*1.28;
    block(p,rampDoor.y+.55,rampDoor.z,2.54,5,1,steel);
    block(p,6.55,39.46,2.23,4.51,.29,dark);
    light(p,7.5,39.3,1.68,.06,.08,ice);
    block(-11+s*3.2,6.67,39.94,1.28,5.58,1.56,steel);
    light(-11+s*2.94,6.5,39.1,.13,3.6,.12,warm,1);
  }
  block(-11,9.37,39.94,7.8,1.19,1.51,dark);
  placard(scene,rampDoor.x+1.28,5.8,39.22,Math.PI,1.46,'接驳环');
  placard(scene,rampDoor.x-1.28,5.8,39.22,Math.PI,1.46,'S1  ↑');
  // Cantilevered from the port pillar, leaving the view of berth 02 clear.
  block(-20.1,5.5,20.5,2.4,11,1.4,steel);
  for(const s of sides)block(-20.1+s*1.2,5,20.75,.32,10,1,dark);
  block(-18,8,20.5,4,.57,.73,dark);
  block(-16.53,7.18,20.84,3.46,2.29,.46,seal,0,.35);
  light(-16.46,8.48,21.24,1.1,.13,.29,warm,1.1);
  placard(scene,-16.43,7.18,21.1,.35,3.18,'战机库  01');
}

function towingUnits({box,block,light,pipe},tugs){
  for(const [x,z] of tugs){
    for(const s of sides){
      for(const k of sides){
        const u=x+k*1.47;
        pipe(u,.54,z+s*.9,u,.54,z+s*1.38,.54,seal);
        pipe(u,.54,z+s*1.38,u,.54,z+s*1.45,.27,zinc);
      }
      box(x-1.35,1.58,z+s*.84,1.24,.15,.16,dark);
      pipe(x-1.88,.92,z+s*.84,x-1.88,1.63,z+s*.84,.068,dark);
      light(x-2.41,.85,z+s*.81,.12,.2,.36,warm,.66);
      block(x+.8,1.13,z+s,2.49,.58,.21,brass);
      for(let n=0;n<5;n++)box(x+.82+n*.19,1.15,z+s*1.133,.068,.29,.064,dark);
    }
    block(x,.66,z,4.8,.62,2.29,steel);
    block(x+.75,1.12,z,2.86,.55,1.96,brass);
    block(x-.6,1.43,z,.22,.84,1,dark);
    block(x-2.1,1.13,z,.45,.48,2.23,brass);
    pipe(x+1.69,1.13,z,x+1.69,2.1,z,.062,seal);
    light(x+1.69,2.24,z,.16,.27,.16,0xff8034,.66);
    pipe(x+2.2,.62,z,x+3.9,.62,z,.098,dark);
    block(x+5.19,.58,z,3.85,.37,2.13,steel);
    for(const k of sides){
      block(x+5.19+k*.9,1.45,z,1.7,1.36,1.86,dark);
      for(const s of sides){
        box(x+5.19+k*.9+s*.53,1.45,z,.094,1.39,1.88,brass);
        pipe(x+5.19+k*.9,.33,z+s*.85,x+5.19+k*.9,.33,z+s*1.11,.33,seal);
      }
    }
  }
}

export function buildHall(scene){
  const finish=hullFinish(),kit=shipyard(scene,finish);
  // Keep the servicing train out of the walkable area, behind the taxi line.
  const tugs=[[9,20.6],[-31,24],[29,-41]];
  galleries(kit);gantries(kit);portal(scene,kit);entry(scene,kit);towingUnits(kit,tugs);
  buildDepartureDock(kit);
  kit.flush();
  return buildApron(scene,finish.map,tugs);
}
