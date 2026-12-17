import * as T from '../floor-battle/vendor/three.module.min.js';
import {batchCombatAirframe,createModularAirframe} from './thunder-wing/modular-airframes.js';
import {attachEquipment} from './thunder-wing/hangar-equipment.js';
import {defaultLoadout,normalizeLoadout} from './thunder-wing/hangar-loadout.js';
import {launchPose} from './wing-flight.js';

const sides=[-1,1],tau=Math.PI*2,up=new T.Vector3(0,1,0);
const rubber=0x181b21,iron=0x43474b,alloy=0x969da1,gold=0xe8a63c;
const parkedY=1.8;
const livery={
  bullet:{name:'游隼',span:12.5,hull:0x62676d,trim:0xf2b145},
  missile:{name:'苍穹',span:15.5,hull:0xacb0b5,trim:0x73c6ec},
  laser:{name:'磐石',span:18,hull:0x4a5563,trim:0xff8039}
};

// CPU-only templates copied into the part buffers and never uploaded.
const cube=new T.BoxGeometry(),cylinder=new T.CylinderGeometry(1,1,1,16);

// One indexed, vertex-coloured draw per rigid assembly, including its fasteners.
function hardware(){
  const position=[],normal=[],color=[],index=[];
  const v=new T.Vector3(),n=new T.Matrix3(),rgb=new T.Color(),transform=new T.Object3D();
  function add(geometry,matrix,tint){
    const base=position.length/3,p=geometry.attributes.position,q=geometry.attributes.normal;
    n.getNormalMatrix(matrix);rgb.set(tint);
    for(let i=0;i<p.count;i++){
      v.fromBufferAttribute(p,i).applyMatrix4(matrix);position.push(v.x,v.y,v.z);
      v.fromBufferAttribute(q,i).applyNormalMatrix(n);normal.push(v.x,v.y,v.z);
      color.push(rgb.r,rgb.g,rgb.b);
    }
    if(geometry.index)for(const i of geometry.index.array)index.push(base+i);
    else for(let i=0;i<p.count;i++)index.push(base+i);
  }
  function box(x,y,z,w,h,d,tint,angleZ=0,angleX=0){
    transform.position.set(x,y,z);transform.scale.set(w,h,d);
    transform.rotation.set(angleX,0,angleZ);transform.updateMatrix();
    add(cube,transform.matrix,tint);
  }
  function rod(a,b,r,tint){
    const from=new T.Vector3(...a),to=new T.Vector3(...b);
    transform.scale.set(r,from.distanceTo(to),r);
    transform.position.addVectors(from,to).multiplyScalar(.5);
    transform.quaternion.setFromUnitVectors(up,to.sub(from).normalize());transform.updateMatrix();
    add(cylinder,transform.matrix,tint);
  }
  function build(parent,material=new T.MeshStandardMaterial({vertexColors:true,metalness:.41,roughness:.56})){
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(position,3));
    geometry.setAttribute('normal',new T.Float32BufferAttribute(normal,3));
    geometry.setAttribute('color',new T.Float32BufferAttribute(color,3));
    geometry.setIndex(index);
    const mesh=new T.Mesh(geometry,material);
    parent.add(mesh);return mesh;
  }
  return {add,box,rod,build};
}

function radialMap(){
  const pixels=new Uint8Array(64*64*4);
  for(let i=0;i<4096;i++){
    const u=(i%64-31.5)/32,v=(Math.floor(i/64)-31.5)/32;
    pixels.set([255,255,255,Math.round(255*Math.max(0,1-u*u-v*v)**3)],i*4);
  }
  const map=new T.DataTexture(pixels,64,64);
  map.magFilter=map.minFilter=T.LinearFilter;map.needsUpdate=true;
  return map;
}

function airframe(id){
  const hull=createModularAirframe(T,id),skin=livery[id];
  // The arcade targets legacy colour management. Set the finishes in the
  // station's sRGB space before batching and retain the authored panel shader.
  const body=hull.getObjectByName('central-fuselage').material;
  const panels=hull.getObjectByName('wing-service-panel').material;
  body.color.setHex(skin.hull);body.roughness=.54;
  panels.color.setHex(skin.hull).multiplyScalar(1.34);panels.roughness=.59;
  const markings=hull.getObjectByName('wing-identification-stripe').material;
  markings.color.setHex(skin.trim);
  const glass=hull.getObjectByName('canopy-glass').material;
  glass.color.setHex(0x394457);glass.roughness=.14;
  for(const part of [...hull.children]){
    if(part.name==='wing-navigation-light')part.position.y=.05;
    if(part.name==='wing-identification-stripe')part.position.y=.21;
    if(part.name==='tail-fin-leading-edge'){
      part.removeFromParent();part.geometry.dispose();
    }
    if(part.name!=='canted-tail-fin')continue;
    const sign=Math.sign(part.position.x),vertices=part.geometry.attributes.position;
    for(let i=0;i<vertices.count;i++){
      const h=vertices.getY(i);
      vertices.setY(i,h*1.59);vertices.setZ(i,vertices.getZ(i)-h*.51);
    }
    part.geometry.computeVertexNormals();
    function stripe(y,z,w,angle=0){
      const trim=new T.Mesh(new T.BoxGeometry(.69,.31,w),markings);
      trim.userData.airframePart='tail-identification';
      trim.position.set(.01*sign,y,z);trim.rotation.x=angle;part.add(trim);
    }
    stripe(8.95,-.94,3.5);
    stripe(8.95,1.34,.63);
    stripe(4.5,.52,2.73);
    stripe(5.52,-.18,2.6,-1.01);
    stripe(5.52,1.22,2.6,1.01);
  }
  batchCombatAirframe(T,hull);
  hull.scale.set(.25,.212,.25);hull.rotation.y=Math.PI;
  return hull;
}

function exhaustMaterial(hot,inner){
  const tint=inner?(hot?0xffecd3:0xcbeaff):(hot?0xf8883e:0x4c99ff);
  return new T.ShaderMaterial({
    uniforms:{tint:{value:new T.Color(tint).convertLinearToSRGB()},power:{value:inner ? .57 : .32}},
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`
      varying float taper;
      varying float facing;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        taper=uv.y;
        facing=abs(dot(normalize(normalMatrix*normal),normalize(-p.xyz)));
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader:`
      uniform vec3 tint;
      uniform float power;
      varying float taper;
      varying float facing;
      void main(){
        float fade=pow(max(0.,1.-taper),1.4)*smoothstep(.0,.58,facing);
        gl_FragColor=vec4(tint,power*fade);
      }`
  });
}

function equipment(ship,id,loadout,map){
  // Batch the equipment at identity so that the resulting vertices remain in
  // local airframe coordinates even when changing parts in a rotated berth.
  const donor=new T.Group(),parts=hardware();
  donor.userData=ship.userData;
  const mounted=attachEquipment(T,donor,id,loadout);
  const group=new T.Group(),flames=[],halos=[],paints=new Set();
  const hot=loadout.engine==='afterburner',color=hot?0xff9954:0x488ac8;
  group.name='hangar-equipment';group.userData.loadout=loadout;
  mounted.traverse(part=>{
    if(!part.isMesh)return;
    paints.add(part.material);
    if(part.name.endsWith('-plume')){
      const flame=part.clone();
      flame.material=exhaustMaterial(hot,part.name==='exhaust-inner-plume');
      flame.position.setFromMatrixPosition(part.matrixWorld);
      flames.push({flame,length:part.scale.z,width:part.scale.x});
      group.add(flame);
    }else{
      parts.add(part.geometry,part.matrixWorld,part.name==='exhaust-core'?rubber:part.material.color);
      part.geometry.dispose();
    }
  });
  for(const material of paints)material.dispose();
  const rings=hardware();
  for(const {position:[x,y,z],radius,length} of ship.userData.hardpoints.engine){
    const tip=z-length*.5*(hot?1.07:1);
    // The arcade nozzle is an open shell. Close the inner gap and silhouette
    // the exhaust vanes against its illuminated concentric rings.
    parts.rod([x,y,tip+.61],[x,y,tip+.75],radius*.99,rubber);
    const halo=new T.Sprite(new T.SpriteMaterial({map,color,depthWrite:false,
      toneMapped:false,blending:T.AdditiveBlending}));
    halo.position.set(x,y,tip-.64);halos.push(halo);group.add(halo);
    for(let i=0;i<24;i++){
      const angle=tau*i/24,c=Math.cos(angle),s=Math.sin(angle);
      const ring=radius*.62,rim=radius*.88;
      rings.box(x+ring*c,y+ring*s,tip+.01,.22,ring*.21,.08,0xffffff,angle);
      parts.box(x+rim*c,y+rim*s,tip-.02,radius*.19,.19,.49,i%2?iron:alloy,angle);
      parts.box(x+radius*c,y+radius*s,tip+1.39,.14,radius*.23,2.32,i%3?iron:rubber,angle);
    }
    rings.rod([x,y,tip+.28],[x,y,tip+.38],radius*.31,0xffffff);
    parts.rod([x,y,tip+.17],[x,y,tip+.21],radius*.19,iron);
  }
  parts.build(group);
  const light=rings.build(group,new T.MeshBasicMaterial({toneMapped:false,color}));
  ship.add(group);
  return {group,loadout,flames,halos,light};
}

function removeEquipment(group){
  group.removeFromParent();
  group.traverse(node=>{
    if(node.isMesh)node.geometry.dispose();
    node.material?.dispose();
  });
}

export function buildShips(scene,berths){
  const map=radialMap(),fleet=new Map();
  for(const berth of berths){
    const {id,x,z,yawRad}=berth;
    const parking=new T.Group(),plane=new T.Group();
    parking.position.set(x,0,z);parking.rotation.y=yawRad;
    plane.name='hangar-'+id;
    scene.add(parking,plane);
    const ship=airframe(id);
    plane.add(ship);
    const {gear,footprints}=touchdown(plane,livery[id].span,map);
    scene.add(footprints);
    const stairs=boardingStairs(parking);
    const screen=terminal(parking,id,berth.number);
    const route=launchMarkers(scene,berth);
    const {lamp,glows}=parkingLights(parking,berth,map);
    fleet.set(id,{berth,plane,ship,gear,footprints,stairs,screen,lamp,glows,route,
      equipment:equipment(ship,id,defaultLoadout(),map)});
  }
  function equip(id,value){
    const entry=fleet.get(id);
    if(!entry)return;
    const next=normalizeLoadout(id,value);
    if(Object.keys(next).every(key=>entry.equipment.loadout[key]===next[key]))return;
    removeEquipment(entry.equipment.group);
    entry.equipment=equipment(entry.ship,id,next,map);
  }
  function update(timeSec,selectedId,pose){
    for(const {berth,plane,gear,footprints,stairs,screen,lamp,glows,route,equipment} of fleet.values()){
      const selected=berth.id===selectedId,flight=selected?pose:null;
      const p=flight??berth,thrust=flight?.thrust??0,down=flight?.gear??1;
      plane.position.set(p.x,p.y??parkedY,p.z);
      plane.rotation.set(p.pitchRad??0,p.yawRad,p.rollRad??0,'YXZ');
      for(const leg of gear){
        leg.visible=down>.01;leg.rotation.x=-1.55*(1-down);
      }
      footprints.position.set(p.x,0,p.z);footprints.rotation.y=p.yawRad;
      const distance=Math.max(0,plane.position.y-parkedY);
      footprints.visible=p.z> -43 && distance<6;
      footprints.material.opacity=.72/(1+distance*.62)*T.MathUtils.smoothstep(p.z,-43,-33);
      stairs.position.x=5*(1-(flight?.stairs??1));
      screen.material.color.setScalar(selected?1:.48);
      lamp.material.color.setHex(selected?0xc3edff:0x796951);
      glows.visible=selected;
      route.visible=selected;
      glows.material.opacity=.6+.18*Math.sin(timeSec*2.4);
      const {flames,halos,light,loadout}=equipment;
      const power=thrust*(1+.033*Math.sin(timeSec*56));
      for(const {flame,length,width} of flames){
        flame.visible=thrust>.002;
        const beam=width*(1+power*.37);
        flame.scale.set(beam,beam,length*power*(loadout.engine==='afterburner'?2.4:6));
      }
      for(const halo of halos){
        halo.visible=selected;halo.scale.setScalar(11+power*7.5);
        halo.material.opacity=.27+.19*power;
      }
      light.visible=selected;
      light.material.color.setHex(loadout.engine==='afterburner'?0xff9954:0x488ac8).multiplyScalar(1+power);
    }
  }
  update(0,berths[0].id,null);
  // The owner traverses all live geometry, materials and maps on exit.
  return {update,equip,dispose(){fleet.clear();}};
}

function touchdown(parent,span,map){
  const gear=[];
  const tile=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2);
  const footprints=new T.InstancedMesh(tile,new T.MeshBasicMaterial({
    color:0x060912,map,transparent:true,depthWrite:false,opacity:.68
  }),6);
  const transform=new T.Object3D();
  function pool(i,x,z,w,d){
    transform.position.set(x,.024,z);transform.scale.set(w,1,d);transform.updateMatrix();
    footprints.setMatrixAt(i,transform.matrix);
  }
  pool(0,0,0,11,23);pool(1,0,2,span*1.4,12);pool(2,-1.3,2,span,19);
  // Three twin-wheel bogies retract into the keel as the craft lifts off.
  for(const [i,x,z] of [[3,-1.62,3.4],[4,1.62,3.4],[5,0,-4.1]]){
    const contacts=hardware();
    const r=x===0?.24:.32;
    pool(i,x,z,1.8,1.5);
    const y=r-parkedY;
    contacts.rod([x,y,z],[x,-.73,z],.068,alloy);
    contacts.rod([x,-.96,z],[x,-.28,z],.102,iron);
    contacts.rod([x,y+.08,z],[x*.82,-.33,z-.91],.045,alloy);
    contacts.rod([x,y+.16,z],[x*.85,-.48,z+.67],.04,iron);
    contacts.box(x,-1.02,z,.21,.08,.19,gold);
    for(const s of sides){
      const center=x+s*.17;
      contacts.rod([center-.095,y,z],[center+.095,y,z],r,rubber);
      contacts.rod([center-.1,y,z],[center+.1,y,z],r*.63,alloy);
      contacts.rod([center-.12,y,z],[center+.12,y,z],r*.43,iron);
      contacts.rod([x,y,z],[x+s*.31,y,z],r*.22,alloy);
    }
    const leg=contacts.build(parent);
    leg.geometry.translate(-x,.28,-z);leg.position.set(x,-.28,z);
    gear.push(leg);
  }
  return {gear,footprints};
}

function boardingStairs(parent){
  const parts=hardware();
  const top=2.37,z=-4.52;
  for(let i=0;i<11;i++){
    const x=4.67-i*.26,y=.2+i*.21;
    parts.box(x,y,z,.29,.06,.85,iron);
    parts.box(x+.135,y+.025,z,.025,.02,.84,gold);
  }
  parts.box(1.71,top-.04,z,.73,.1,.92,iron);
  for(const sign of sides){
    const side=z+.43*sign;
    parts.box(3.37,1.1,side,3.64,.16,.085,alloy,-.68);
    parts.box(3.27,.18,side,3.1,.09,.08,iron);
    for(const x of [1.83,4.64]){
      parts.rod([x,0,side-.04],[x,0,side+.04],.09,rubber);
      parts.rod([x,.05,side],[x,x<2?2.35:.22,side],.045,iron);
    }
    parts.rod([1.82,.25,side],[3.8,.92,side],.036,alloy);
    for(const i of [0,5,10]){
      const x=4.67-i*.26,y=.2+i*.21;
      parts.rod([x,y,side],[x,y+.83,side],.028,gold);
    }
    parts.rod([4.67,1.03,side],[2.07,3.13,side],.032,gold);
    parts.rod([2.07,3.13,side],[1.37,3.13,side],.032,gold);
  }
  const stairs=parts.build(parent);
  stairs.position.y=.09;
  return stairs;
}

function display(id,number){
  if(typeof document==='undefined')return null;
  const canvas=document.createElement('canvas');
  canvas.width=480;canvas.height=320;
  const c=canvas.getContext('2d');
  c.fillStyle='#031320';c.fillRect(0,0,480,320);
  c.strokeStyle='#123852';
  for(let x=0;x<480;x+=24)c.strokeRect(x,0,24,320);
  for(let y=0;y<320;y+=24)c.strokeRect(0,y,480,24);
  c.fillStyle='#aeeaff';c.font='bold 34px sans-serif';c.fillText(livery[id].name,22,49);
  c.fillStyle='#ffca77';c.font='bold 34px monospace';c.fillText(number,416,49);
  c.translate(240,155);c.strokeStyle='#6cdcff';c.lineWidth=3;
  c.shadowBlur=12;c.shadowColor='#32adff';
  for(const s of sides){
    const edge=livery[id].span*9.3;
    c.save();c.scale(s,1);c.beginPath();c.moveTo(0,-124);
    for(const [x,y] of [[22,-50],[44,-36],[edge,61],[edge*.66,66],[50,48],[42,108],[17,108],[12,84],[0,118]])
      c.lineTo(x,y);
    c.stroke();c.strokeRect(17,-3,21,106);c.restore();
  }
  c.strokeRect(-10,-64,20,55);
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  return map;
}

function terminal(parent,id,number){
  const stand=new T.Group(),parts=hardware();
  stand.position.set(7.25,0,5.8);
  stand.rotation.y=-.22;parent.add(stand);
  parts.box(0,.055,0,.85,.11,.59,rubber);
  parts.box(0,.55,0,.59,1,.37,iron);
  parts.box(0,.58,.19,.46,.71,.04,alloy);
  parts.box(0,1,.19,.71,.09,.37,iron);
  parts.box(.22,1.06,.28,.16,.04,.07,gold);
  for(let i=0;i<5;i++)parts.box(-.106,.76-.05*i,.214,.16,.018,.012,rubber);
  parts.box(0,1.29,.01,.82,.58,.14,rubber,0,-.26);
  parts.build(stand);
  const screen=new T.Mesh(new T.PlaneGeometry(.735,.49),new T.MeshBasicMaterial({
    map:display(id,number),toneMapped:false
  }));
  screen.rotation.x=-.26;screen.position.set(0,1.313,.083);stand.add(screen);
  return screen;
}

// Recessed guidance lamps project the chosen departure path onto the apron.
// Bake one line per berth, switching visibility when the pilot changes ships.
function launchMarkers(scene,berth){
  const markers=hardware();
  for(let i=0;i<11;i++){
    const p=launchPose(2.7+i*.12,berth);
    const c=Math.cos(p.yawRad),s=Math.sin(p.yawRad);
    for(const side of sides){
      const x=p.x+side*.54*c,z=p.z-side*.54*s;
      markers.rod([x,.045,z],[x+side*.75*c+.57*s,.045,z-side*.75*s+.57*c],.088,0xaff3ff);
    }
  }
  const mesh=markers.build(scene,new T.MeshBasicMaterial({vertexColors:true,toneMapped:false}));
  mesh.name='Departure lane '+berth.number;
  return mesh;
}

function parkingLights(parent,berth,map){
  const lights=hardware(),points=[];
  for(const sign of sides){
    for(let z=-8;z<=8;z+=4)points.push([sign*8.8,z]);
    for(let x=-7;x<=7;x+=3.5)points.push([x,sign*9.8]);
  }
  const glows=new T.InstancedMesh(new T.PlaneGeometry(1.4,1.4).rotateX(-Math.PI/2),
    new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,color:0x349bef,blending:T.AdditiveBlending}),points.length);
  glows.count=0;parent.add(glows);
  for(const [x,z] of points){
    if(berth.z-x*Math.sin(berth.yawRad)+z*Math.cos(berth.yawRad)>17.95)continue;
    lights.box(x,.039,z,.21,.058,.16,0xffffff);
    glows.setMatrixAt(glows.count++,new T.Matrix4().makeTranslation(x,.027,z));
  }
  const lamp=lights.build(parent,new T.MeshBasicMaterial({toneMapped:false}));
  return {lamp,glows};
}
