import * as T from '../floor-battle/vendor/three.module.min.js';
import {hullFinish} from './station.js?v=drive-1';
import {radiusM as R,bearingM,serviceM,spokes,tau,berths,accents,berthAt,eyeM} from './wheel.js';
import {createLockDoor} from './lock-door.js';
import {buildCore,buildRing} from './inner-decks.js';

const ink=0x111c29,seal=0x263442,alloy=0x71889b,pearl=0xd2d7d5,
  gold=0xd18740,ice=0xd8f6ff,warm=0xffcf8e,sides=[-1,1];
const pitch=tau/spokes,steps=40,da=pitch/steps;

function label(text,subtitle,tint,title='辐条升降舱'){
  const sheet=document.createElement('canvas');
  sheet.width=1024;sheet.height=224;
  const c=sheet.getContext('2d');
  c.fillStyle='#061526';c.fillRect(0,0,1024,224);
  c.fillStyle='#'+tint.toString(16);c.fillRect(0,0,16,224);
  c.font='bold 167px monospace';c.fillText(text,43,169);
  c.fillRect(186,30,4,163);
  c.font='bold 41px monospace';c.fillText(subtitle,239,174);
  c.font='bold 90px sans-serif';c.fillStyle='#e8fbff';c.fillText(title,232,103);
  for(let i=0;i<3;i++)c.fillRect(863+i*37,53,19,115);
  const map=new T.CanvasTexture(sheet);
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  return map;
}

// Built in the co-rotating frame. Each short chord is tangent at its
// midpoint. Continue the backing skin a little past each joint so even
// a grazing ray sees a dark seam, never daylight under the tread.
export function createWheelDeck(scene){
  const root=new T.Group(),car=new T.Group(),temp=new T.Object3D();
  root.name='居住环 · 旋转轮';car.name='辐条升降舱';
  scene.add(root);root.add(car);
  const cube=new T.BoxGeometry(),plane=new T.PlaneGeometry();
  const leaf=new T.OctahedronGeometry(1);
  // Curl each blade from a narrow stem out to its tip.
  const vertices=leaf.attributes.position;
  for(let i=0;i<vertices.count;i++){
    const h=vertices.getY(i);
    vertices.setXYZ(i,vertices.getX(i),h,vertices.getZ(i)*.18+h*h*.51);
  }
  leaf.computeVertexNormals();
  const {coated:paint,metal}=hullFinish('wheel');
  const lamp=new T.MeshBasicMaterial({toneMapped:false});
  // Pressure glazing spans the gaps between ribs. Keep the roof panels
  // over each lift separate so only the active port opens for the car.
  const glass=new T.MeshStandardMaterial({color:0x99cfe7,roughness:.24,metalness:.22,
    transparent:true,opacity:.09,depthWrite:false,side:T.DoubleSide});
  glass.forceSinglePass=true;
  function pane(parent,geometry){
    const mesh=new T.Mesh(geometry,glass);
    parent.add(mesh);
    return mesh;
  }
  for(const [r,height,width,segments] of [[bearingM,5.34,3.44,12],[serviceM,5.34,3.44,32],[R,7.23,5.67,steps]]){
    const side=new T.RingGeometry(r-height,r,spokes*segments);
    for(const s of sides)pane(root,side).position.z=s*width;
  }
  const roofR=R-7.23,ports=[];
  const roof=new T.CylinderGeometry(roofR,roofR,11.34,steps-2,1,true,da,pitch-2*da);
  const cover=new T.CylinderGeometry(roofR,roofR,11.34,2,1,true,-da,2*da);
  for(let n=0;n<spokes;n++){
    pane(root,roof).rotation.set(Math.PI/2,0,n*pitch,'ZXY');
    const hatch=pane(root,cover);
    hatch.rotation.set(Math.PI/2,0,n*pitch,'ZXY');
    ports.push(hatch);
  }
  const shell=pane(car,cube);
  shell.scale.set(5.42,3.57,5.42);
  shell.position.y=1.785;
  const batches=new Map(),axis=new T.Vector3(0,0,1),up=new T.Vector3(0,1,0);
  const spin=new T.Quaternion(),direction=new T.Vector3();
  let parent;
  function put(color,lit=false,shape=cube){
    const mat=lit?lamp:color===alloy?metal:paint,key=parent.id+'/'+mat.id+'/'+shape.id;
    if(!batches.has(key))batches.set(key,{parent,shape,mat,items:[]});
    temp.updateMatrix();
    batches.get(key).items.push([temp.matrix.clone(),new T.Color(color)]);
  }
  function frame(a){
    const sn=Math.sin(a),cs=Math.cos(a);
    spin.setFromAxisAngle(axis,a);
    function point(x,h,z){
      return [x*cs+(R-h)*sn,x*sn-(R-h)*cs,z];
    }
    function box(x,h,z,w,b,d,c,lit=false,tilt=0,yaw=0,shape=cube){
      temp.position.fromArray(point(x,h,z));temp.scale.set(w,b,d);
      temp.rotation.set(tilt,yaw,0);temp.quaternion.premultiply(spin);
      put(c,lit,shape);
    }
    function beam(p,q,r,c){
      temp.position.fromArray(point(...p));
      direction.fromArray(point(...q)).sub(temp.position);
      temp.position.addScaledVector(direction,.5);temp.scale.set(r,direction.length(),r);
      temp.quaternion.setFromUnitVectors(up,direction.normalize());
      put(c);
    }
    return {box,beam,point};
  }

  function garden(box,x,s,k){
    const z=s*4.99;
    box(x,.37,z,3.71,.73,1.03,pearl);
    box(x,.33,z-s*.521,3.52,.49,.03,alloy);
    box(x,.78,z,3.84,.14,1.12,seal);
    box(x,.73,z-s*.568,3.47,.042,.035,warm,true);
    for(let i=0;i<10;i++){
      const u=x-1.57+i*.35,h=.31+.28*Math.sin(i*17+k)**2;
      for(const t of sides){
        box(u,.85+h*.58,z+t*.14,.29,h,.21,i%3?0x308668:0x95c255,false,t*.58,i,leaf);
        box(u+.09,.86+h,z+t*.06,.16,h*.71,.14,i%2?0xa4ce64:0x53aa6d,false,t*.27,i,leaf);
      }
    }
  }

  function furnishings(box,s,n,j,tint){
    const z=s*5.01;
    const bay=(n+(s>0?1:0))%4;
    if(j%4===0 || bay===1){
      garden(box,0,s,j+n);
      if(bay===1){
        for(const t of sides)box(t*1.84,1.73,z,.065,2.9,.085,alloy);
        box(0,3.1,z,3.85,.19,.67,seal);
        box(0,2.97,z,3.54,.072,.47,0xffddce,true);
        for(let i=-4;i<=4;i++){
          const h=.53+.35*Math.cos(i*2+j)**2;
          box(i*.38,1.63,z,.24,h,.45,i%2?0x6fa653:0x399973,false,i*.13,i,leaf);
        }
      }
    }else if(bay===2){
      // Equipment lockers set behind the clear edge of the track.
      for(let i=-1;i<=1;i++){
        const x=i*1.14;
        box(x,1.23,z,1.13,2.46,.91,seal);
        box(x,1.31,z-s*.45,1.04,2.17,.12,pearl);
        box(x,1.25,z-s*.52,.91,1.7,.056,alloy);
        for(let k=0;k<4;k++)box(x,.62+k*.12,z-s*.56,.72,.046,.08,ink);
        box(x,1.91,z-s*.57,.72,.18,.071,seal);
        box(x,1.92,z-s*.61,.54,.056,.025,i?tint:warm,true);
      }
    }else{
      box(0,.21,z,3.18,.42,.73,ink);
      box(0,.47,z,3.36,.14,.86,pearl);
      box(0,.29,z-s*.39,2.99,.042,.046,tint,true);
      for(let u=-1;u<=1;u++){
        box(u*1.08,.76,s*5.34,1.03,.56,.16,gold,false,s*.14);
        box(u*1.08,.56,s*4.94,1.03,.096,.6,0x936044);
      }
    }
  }

  const core=new T.Group(),hatch=new T.Group(),inserts=[];
  core.name='轴心舱';root.add(core);core.add(hatch);
  parent=core;
  const coreFrame=frame(0);
  buildCore(coreFrame);
  const plate=new T.MeshBasicMaterial({map:label('0','AXIS   /   MICROGRAVITY',0x66f8ce,'轴心舱')});
  for(const s of sides){
    const face=new T.Mesh(plane,plate);
    face.position.set(s*4.47,.37,0);
    face.scale.set(5.34,1.17,1);
    face.rotation.y=-s*Math.PI/2;
    core.add(face);
    if(s<0)continue;
    // Axial view of the three rings, with the lift paths picked out in brass.
    for(let i=0;i<48;i++){
      const a=tau*i/48,sn=Math.sin(a),cs=Math.cos(a);
      for(const r of [.48,1.24,1.64]){
        coreFrame.box(r*sn,R+.32+r*cs,s*5.31,.072,.072,.048,i%6?ice:gold,true);
      }
      if(i%6===0)coreFrame.beam([.18*sn,R+.32+.18*cs,s*5.31],
        [1.62*sn,R+.32+1.62*cs,s*5.31],.047,gold);
    }
    coreFrame.box(0,R+.32,s*5.42,4.16,3.81,.11,ink);
  }
  // Transfer lock on the Earth-facing bulkhead of the zero-g cabin.
  const transferDoor=createLockDoor(core,cube,paint,lamp);
  transferDoor.frame.position.z=-5.38;
  for(const s of sides){
    for(let i=0;i<3;i++)coreFrame.box(s*.27,R-eyeM+.034,-3.44-i*.43,.69,.044,.114,warm,true,0,-s*.56);
  }
  const lockSign=new T.Mesh(plane,new T.MeshBasicMaterial({map:label('↔','FIXED   /   TRANSFER',warm,'固定舱区')}));
  lockSign.position.set(0,2,-5.26);lockSign.scale.set(3.92,.85,1);core.add(lockSign);
  parent=hatch;
  const coreBox=coreFrame.box;
  coreBox(0,R-eyeM-.14,0,6,.28,6,ink);
  for(let j=-2;j<=2;j++)coreBox(j*1.18,R-eyeM,0,1.16,.016,5.98,alloy);
  for(let n=0;n<spokes;n++){
    const a=n*pitch,tint=accents[n];
    const sign=new T.MeshBasicMaterial({map:label(berths[n],'RING   /   '+(n+1)+'   •   08',tint)});
    for(const r of [bearingM,serviceM]){
      const group=new T.Group(),insert=new T.Group(),inner=r===bearingM;
      group.name=(inner?'轴承内环 ':'冷却环 ')+berths[n];
      root.add(group);group.add(insert);inserts.push({insert,n,r});
      buildRing(r,n,frame,hatch=>{parent=hatch?insert:group;});
      const plate=new T.MeshBasicMaterial({map:label(berths[n],r+' M   /   RADIAL LIFT',
        tint,inner?'轴承内环':'冷却环')});
      const {point,box}=frame(a);
      for(const s of sides){
        const h=R-r+(inner?4.55:4.19),offset=6.28;
        box(s*offset,h,0,.26,1.02,4.65,ink);
        for(const t of sides){
          box(s*offset,h+.95,t*1.73,.14,1,.16,alloy);
          box(s*offset,h+.54,t*1.73,.24,.14,.35,gold);
        }
        for(const t of sides){
          const face=new T.Mesh(plane,plate);
          face.position.fromArray(point(s*offset+t*.14,h,0));
          face.scale.set(4.52,.99,1);face.rotation.set(0,t*Math.PI/2,a,'ZXY');
          group.add(face);
        }
      }
    }
    // Independent bounds keep the far side out of a tangential view.
    for(let j=-steps/2;j<steps/2;j++){
      if(j%10===0){parent=new T.Group();root.add(parent);}
      const b=a+da*(j+.5),{box,beam}=frame(b),width=2*R*Math.tan(da/2);
      const node=Math.abs(j+.5)<2,arch=j%4===1;
      box(0,-.28,0,width+.06,.44,11.6,ink);
      box(0,-1.24,0,width+.07,1.46,12.5,j%3?alloy:seal);
      for(const s of sides){
        for(let k=0;k<3;k++){
          const v=s*(k+.5)*1.84;
          box(0,-.044,v,width-.028,.088,1.821,k===0?0x52677a:k===1?0x435564:seal);
          for(const t of sides)box(t*(width/2-.18),.004,v+.67*s,.13,.009,.046,ink);
        }
        box(0,.006,s*2.33,width,.013,.24,ink);
        box(0,.013,s*2.33,width-.24,.012,.069,tint,true);
        box(0,.006,s*2.58,width-.02,.012,.041,pearl);
        box(0,.008,s*3.99,width-.05,.015,.09,alloy);
        box(0,.25,s*5.61,width,.54,.36,seal);
        box(0,.51,s*5.59,width,.13,.33,pearl);
        box(0,1.1,s*5.31,width,.075,.09,gold);
        box(-width/2,.8,s*5.31,.066,.68,.07,alloy);
        box(0,5.29,s*5.64,width-.06,.65,.51,seal);
        box(0,5.01,s*5.38,width-.46,.073,.09,ice,true);
        box(0,7.18,s*3.8,width-.07,.31,.72,ink);
        box(0,6.99,s*3.8,width-.58,.085,.24,j%3?ice:warm,true);
        box(0,7.33,s*4.15,width-.04,.14,.15,alloy);
        // Raised service galleries and outboard armour seen from the lift.
        box(0,3.53,s*6.14,width*.97,.21,.17,alloy);
        box(0,-.9,s*6.37,width*.98,.29,.28,j%4?ice:tint,true);
        if(!node && j%2===0)furnishings(box,s,n,j,tint);
        if(arch){
          box(0,2.71,s*5.56,.58,5.54,.52,ink);
          box(0,2.78,s*5.33,.45,5.34,.32,pearl);
          box(0,2.7,s*5.15,.24,3.59,.086,seal);
          box(0,2.8,s*5.09,.074,3.02,.053,tint,true);
          for(const t of sides){
            box(t*.34,2.81,s*5.38,.065,4.89,.13,alloy);
            box(t*.26,2.93,s*5.29,.082,2.51,.14,gold);
            for(const y of [1.61,4.24])box(t*.26,y,s*5.29,.19,.18,.26,seal);
          }
          for(const h of [1.04,4.48])box(0,h,s*5.25,.63,.26,.65,gold);
          beam([0,4.72,s*5.49],[0,7.23,s*3.61],.56,pearl);
          beam([0,4.81,s*5.02],[0,6.85,s*3.47],.12,alloy);
          box(0,7.23,s*3.51,.91,.78,.95,seal);
          box(0,6.78,s*3.51,.42,.12,.52,tint,true);
          box(0,2.58,s*6,.85,8.54,.45,j%8===1?gold:alloy);
          box(0,5.66,s*4.35,.19,.26,.31,ice,true);
        }else{
          box(0,2.83,s*5.74,.118,4.89,.17,alloy);
          beam([0,5.23,s*5.68],[0,7.23,s*3.81],.13,alloy);
        }
      }
      if(arch){
        box(0,7.2,0,.53,.41,7.3,pearl);
        box(0,6.94,0,.34,.16,6.27,seal);
        for(const s of sides)box(0,6.84,s*2.27,.21,.047,1.49,warm,true);
      }
      if(node){
        for(let i=-8;i<=8;i++)box(0,.021,i*.43,.16,.015,.25,tint,true);
      }else{
        for(const s of sides)box(.5,.012,s*.21,.11,.017,.53,0xbad3d8,false,0,-s*.7);
      }
    }

    parent=new T.Group();root.add(parent);
    const {box,beam,point}=frame(a);
    for(const s of sides){
      box(s*5,5.29,0,.37,1.29,5.66,ink);
      box(s*5,4.62,0,.42,.074,5.58,tint,true);
      for(const t of sides)box(s*5,6.54,t*2.38,.16,1.54,.16,alloy);
      for(const t of sides){
        const face=new T.Mesh(plane,sign);
        face.position.fromArray(point(s*5+t*.19,5.29,0));
        face.scale.set(5.41,1.18,1);face.rotation.set(0,t*Math.PI/2,a,'ZXY');
        parent.add(face);
      }
      // The four guide rails and cross braces leave an open radial shaft.
      for(const t of sides){
        box(t*3.32,(R-bearingM)/2+3,s*3.44,.42,R-bearingM-6,.43,alloy);
        box(t*3.05,(R-bearingM)/2+3,s*3.31,.13,R-bearingM-6,.12,tint,true);
      }
      for(let k=0;k<12;k++){
        const y=7+k*12.5;
        box(0,y,s*3.48,7.2,.53,.62,k%3?pearl:gold);
        // Do not run diagonal trusses across the two intermediate tracks.
        if(![bearingM,serviceM].some(r=>y<=R-r+5 && y+12.5>=R-r)){
          box(s*3.4,y,0,.62,.53,7.16,k%3?pearl:gold);
          box(s*3.06,y,0,.074,.21,4.56,ice,true);
          beam([s*3.54,y,-3.38],[s*3.54,y+12.5,3.38],.25,alloy);
        }
        beam([-3.38,y,s*3.54],[3.38,y+12.5,s*3.54],.25,alloy);
      }
    }
  }
  parent=car;
  const {box}=frame(0);
  // Waist rails and hand grips restrain the passenger when the effective
  // load tilts sideways or reverses near the axle.
  for(const s of sides){
    box(s*.51,R+.54,0,.082,1.08,.09,seal);
    box(s*.51,R+1.05,0,.07,.08,.93,gold);
    for(const t of sides){
      box(s*.51,R+1.13,t*.38,.062,.21,.065,pearl);
      box(s*.51,R+1.22,t*.26,.066,.061,.31,ink);
      box(s*.51,R+1.22,t*.39,.068,.064,.054,ice,true);
    }
  }
  box(0,R-.14,0,5.57,.28,5.57,ink);
  for(let i=-2;i<=2;i++)box(i*1.08,R,0,1.06,.022,5.42,alloy);
  for(const s of sides){
    for(const y of [.22,1.14,3.48]){
      box(0,R+y,s*2.69,5.45,.084,.11,y===1.14?gold:pearl);
      box(s*2.69,R+y,0,.11,.084,5.45,y===1.14?gold:pearl);
    }
    for(const t of sides){
      box(s*2.67,R+1.81,t*2.67,.22,3.74,.22,seal);
      box(s*2.56,R+1.83,t*2.56,.047,3.31,.047,ice,true);
    }
  }
  for(const {parent,shape,mat,items} of batches.values()){
    const mesh=new T.InstancedMesh(shape,mat,items.length);
    items.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c);});
    parent.add(mesh);
  }
  batches.clear();
  const light=new T.PointLight(0xd3f2ff,66,12);
  root.add(light);
  function update(w,opening=0){
    transferDoor.update(opening);
    const a=w.arcM/R,r=w.radiusM-eyeM-2.34;
    light.position.set(r*Math.sin(a),-r*Math.cos(a),w.crossM);
    const n=berthAt(w),b=n*pitch;
    core.visible=w.radiusM<=bearingM+5 && (w.floorM===0 || w.targetM===0);
    core.rotation.z=b;
    const travelling=!!w.direction && !w.aligning;
    hatch.visible=!travelling;
    for(let i=0;i<spokes;i++)ports[i].visible=!(travelling && n===i && w.radiusM>roofR-2);
    for(const entry of inserts){
      entry.insert.visible=!(travelling && n===entry.n && Math.abs(entry.r-w.radiusM)<9);
    }
    car.visible=travelling;
    car.rotation.z=b;
    car.position.set(w.radiusM*Math.sin(b),-w.radiusM*Math.cos(b),0);
  }
  function dispose(){
    root.removeFromParent();
    const resources=new Set();
    root.traverse(o=>{
      if(!o.isMesh)return;
      if(o.isInstancedMesh)o.dispose();
      resources.add(o.geometry);resources.add(o.material);
      if(o.material.map)resources.add(o.material.map);
    });
    for(const item of resources)item.dispose();
  }
  return {update,dispose};
}
