// Equipment lives in its own subtree. Hull geometry and materials can
// therefore remain shared by the hangar, thumbnails and combat clones.
const ROOT_NAME = 'hangar-equipment';
const BODY_LENGTH = 68;

function equipmentRoots(model) {
  return model.children.filter(child => child.name === ROOT_NAME && child.userData.ownedEquipment);
}

export function disposeEquipment(model) {
  const geometries = new Set(), materials = new Set();
  for (const root of equipmentRoots(model)) {
    model.remove(root);
    root.traverse(object => {
      if (!object.userData.ownedEquipment) return;
      if (object.geometry) geometries.add(object.geometry);
      for (const material of (Array.isArray(object.material) ? object.material : [object.material])) {
        if (material) materials.add(material);
      }
    });
  }
  geometries.forEach(geometry => geometry.dispose());
  materials.forEach(material => material.dispose());
}

function modelFrame(THREE, model) {
  model.updateWorldMatrix(true, true);
  const inverse = model.matrixWorld.clone().invert(), bounds = new THREE.Box3();
  model.traverse(object => {
    if (!object.isMesh || object.userData.ownedEquipment || !object.geometry) return;
    object.geometry.computeBoundingBox();
    const local = object.geometry.boundingBox.clone();
    local.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inverse, object.matrixWorld));
    bounds.union(local);
  });
  if (bounds.isEmpty()) bounds.set(new THREE.Vector3(-24, -34, -6), new THREE.Vector3(24, 34, 6));
  const size = bounds.getSize(new THREE.Vector3());
  const forwardZ = Boolean(model.userData.canonicalAxes);
  const length = Math.max(forwardZ ? size.z : size.y, .001);
  const unit = length / BODY_LENGTH;
  return {
    center:bounds.getCenter(new THREE.Vector3()), forwardZ, unit,
    width:Math.max(18, size.x / unit),
    height:Math.max(5, Math.min(24, (forwardZ ? size.y : size.z) / unit)),
    length:BODY_LENGTH,
  };
}

/** Decorate a hull before its preview/combat orientation parent is applied. */
export function attachEquipment(THREE, model, plane, loadout = {}) {
  disposeEquipment(model);
  if (model.userData.modularAirframe) return attachModularEquipment(THREE, model, plane, loadout);
  const frame = modelFrame(THREE, model);
  const root = new THREE.Group();
  root.name = ROOT_NAME;
  root.userData = {ownedEquipment:true, plane, loadout:{...loadout}, equipmentFrame:{width:frame.width, height:frame.height, length:frame.length}, parts:{}};
  root.position.copy(frame.center);
  root.scale.setScalar(frame.unit);
  // The generated backup hull uses +Y for its nose and +Z for its canopy.
  if (!frame.forwardZ) {root.rotation.x = -Math.PI / 2; root.scale.y *= -1;}
  model.add(root);
  const palette = new Map();
  const colors = {dark:0x233746, steel:0x859da9, shell:0xe1e9e9, warm:0xf0a16a, cyan:0x64d9e6};

  function material(slot, name, emissive = 0x000000, intensity = 0) {
    const key = `${slot}:${name}:${emissive}:${intensity}`;
    if (!palette.has(key)) {
      const item = new THREE.MeshStandardMaterial({color:colors[name] ?? name, metalness:.65, roughness:.3, emissive, emissiveIntensity:intensity});
      item.userData = {equipmentSlot:slot, baseEmissive:emissive, baseIntensity:intensity};
      palette.set(key, item);
    }
    return palette.get(key);
  }
  function part(slot, name, geometry, mat, x=0, y=0, z=0, parent=root) {
    const mesh = new THREE.Mesh(geometry, mat);
    mesh.name = name;
    mesh.position.set(x,y,z);
    mesh.userData = {ownedEquipment:true, equipmentPart:name, slot};
    mesh.castShadow = true; mesh.receiveShadow = true;
    parent.add(mesh);
    root.userData.parts[slot] = (root.userData.parts[slot] || 0) + 1;
    return mesh;
  }
  const block = (slot,name,w,h,d,mat,x,y,z,parent) => part(slot,name,new THREE.BoxGeometry(w,h,d),mat,x,y,z,parent);
  const tube = (slot,name,radius,length,mat,x,y,z,parent) => part(slot,name,new THREE.CylinderGeometry(radius,radius,length,10).rotateX(Math.PI/2),mat,x,y,z,parent);
  const rim = (slot,name,radius,mat,x,y,z,parent) => part(slot,name,new THREE.TorusGeometry(radius,.24,4,16),mat,x,y,z,parent);
  function muzzle(slot,x,y,z,parent=root) {
    const point=new THREE.Object3D();
    point.name=`${slot}-hardpoint`;
    point.position.set(x,y,z);
    point.userData={ownedEquipment:true,slot,[slot==='main'?'mainMuzzle':'missileMuzzle']:true};
    parent.add(point);
    return point;
  }
  const wingY = -frame.height * .2;

  // Retain each airframe's original gun layout, with a recognizable, replaceable
  // pair of external receivers and barrels alongside its front fuselage.
  const main = ['rapid','heavy'].includes(loadout.main) ? loadout.main : 'standard';
  const gunX = frame.width * (plane === 'laser' ? .22 : .24);
  for (const side of [-1,1]) {
    const x=side*gunX, z=main==='heavy'?10:12;
    block('main','gun-receiver',main==='heavy'?3.6:2.7,2.3,8,material('main','dark'),x,wingY,z-3);
    block('main','gun-mount',1.5,2.8,4.2,material('main','steel'),x,wingY+1.5,z-4.5);
    const offsets=main==='rapid'?[-.68,.68]:[0];
    for (const offset of offsets) {
      const radius=main==='heavy'?1.05:main==='rapid'?.43:.62;
      const barrelLength=main==='heavy'?15:main==='rapid'?12:9;
      tube('main',`${main}-barrel`,radius,barrelLength,material('main','steel'),x+offset,wingY,z+3);
      tube('main','barrel-collar',radius*1.32,1.1,material('main','dark'),x+offset,wingY,z+barrelLength*.5+2.2);
      tube('main','barrel-core',radius*.7,.2,material('main','cyan',0x2198a5,.65),x+offset,wingY,z+barrelLength*.5+2.8);
      muzzle('main',x+offset,wingY,z+barrelLength*.5+3.1);
    }
    block('main','receiver-status',.35,.12,3.3,material('main','cyan',0x2198a5,.55),x,wingY+1.21,z-2.3);
  }

  function missile(x,y,z,small=false) {
    const scale=small?.8:1, carrier=new THREE.Group();
    carrier.name=small?'swarm-round':'tracking-round';
    carrier.userData={ownedEquipment:true,equipmentPart:carrier.name,slot:'missile'};
    carrier.position.set(x,y,z);carrier.scale.setScalar(scale);root.add(carrier);
    tube('missile','missile-body',1.05,11.5,material('missile','shell'),0,0,0,carrier);
    part('missile','missile-seeker',new THREE.ConeGeometry(1.05,3.6,10).rotateX(Math.PI/2),material('missile','warm'),0,0,7.55,carrier);
    tube('missile','missile-band',1.09,.75,material('missile','dark'),0,0,3.8,carrier);
    tube('missile','missile-nozzle',.8,.75,material('missile','dark'),0,0,-6,carrier);
    for (const angle of [0,Math.PI/2]) {
      const fin=block('missile','missile-fin',3.1,.19,3.8,material('missile','steel'),0,0,-3.7,carrier);
      fin.rotation.z=angle;
    }
    muzzle('missile',0,0,9.4,carrier);
    return carrier;
  }
  if (loadout.missile==='tracking' || loadout.missile==='swarm') {
    const swarm=loadout.missile==='swarm', mountX=frame.width*.39;
    for (const side of [-1,1]) {
      const x=side*mountX;
      block('missile','wing-pylon',2.5,3.2,7.4,material('missile','dark'),x,wingY-1,-3);
      block('missile','pylon-latch',3.7,.8,4.4,material('missile','steel'),x,wingY-2.8,-3);
      if (swarm) {
        block('missile','swarm-launch-rail',6.1,.9,9.8,material('missile','dark'),x,wingY-3.2,-3);
        for (const offset of [-1.6,1.6]) missile(x+offset,wingY-4.45,-2.4,true);
      } else missile(x,wingY-4.1,-1.2);
    }
  }

  if (loadout.armor==='reinforced') {
    for (const side of [-1,1]) {
      for (let i=0;i<3;i++) {
        const panel=block('armor','reinforced-plate',frame.width*.19,1.5,7.8,material('armor','dark'),side*frame.width*.19,frame.height*.23,-11+i*7.4);
        panel.rotation.z=-side*.13;
        block('armor','plate-fastening',frame.width*.13,.18,.45,material('armor','steel'),side*frame.width*.19,frame.height*.23+.84,-13.9+i*7.4);
      }
      block('armor','armor-edge',.45,.35,22.5,material('armor','warm',0x754221,.2),side*frame.width*.27,frame.height*.28,-3.6);
    }
  } else if (loadout.armor==='shield') {
    for (const side of [-1,1]) {
      const x=side*frame.width*.25, y=frame.height*.23;
      tube('armor','shield-generator',2.1,5,material('armor','dark'),x,y,-8);
      rim('armor','shield-emitter-ring',1.65,material('armor','cyan',0x2897af,.9),x,y,-5.4);
      tube('armor','shield-core',1.15,.32,material('armor','cyan',0x54c5d4,.95),x,y,-5.15);
    }
  }

  // Exhausts extend the rear silhouette; the larger amber plume immediately
  // distinguishes an afterburner from the compact cyan cruise installation.
  const afterburner=loadout.engine==='afterburner';
  const engineZ=-frame.length*.38;
  for (const side of [-1,1]) {
    const x=side*frame.width*.17, y=-frame.height*.05;
    tube('engine','engine-casing',afterburner?2.25:1.8,6.2,material('engine','dark'),x,y,engineZ);
    rim('engine','exhaust-collar',afterburner?1.9:1.5,material('engine','steel'),x,y,engineZ-3.25);
    tube('engine','exhaust-core',afterburner?1.45:1.1,.3,material('engine',afterburner?'warm':'cyan',afterburner?0xf38b39:0x48c2d5,1.3),x,y,engineZ-3.45);
    const flameLength=afterburner?11.5:3.8;
    const flameMaterial=new THREE.MeshBasicMaterial({color:afterburner?0xff8134:0x68deee,transparent:true,opacity:afterburner?.65:.34,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false});
    const flame=part('engine',afterburner?'afterburner-plume':'cruise-plume',new THREE.ConeGeometry(afterburner?1.7:1.1,flameLength,10).rotateX(-Math.PI/2),flameMaterial,x,y,engineZ-3.6-flameLength*.5);
    flame.castShadow=false;
    const inner=part('engine','exhaust-inner-plume',new THREE.ConeGeometry(afterburner?.85:.55,flameLength*.72,8).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:afterburner?0xffd298:0xd9f8ff,transparent:true,opacity:afterburner?.28:.65,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}),x,y,engineZ-3.6-flameLength*.36);
    inner.castShadow=false;
  }
  model.updateWorldMatrix(true,true);
  return root;
}

// New airframes expose physical attachment surfaces in their native +Z/+Y frame.
// Each removable module starts exactly at that interface, including empty rails.
function attachModularEquipment(THREE, model, plane, loadout) {
  const root=new THREE.Group();
  root.name=ROOT_NAME;
  root.userData={ownedEquipment:true,plane,loadout:{...loadout},explicitHardpoints:true,parts:{}};
  model.add(root);
  const palette=new Map();
  const colors={dark:0x1b2730,steel:0x81949b,shell:0xc5cecd,warm:0xd69558,cyan:0x59c9df,black:0x060d13};
  function material(slot,name,emissive=0,intensity=0) {
    const key=`${slot}:${name}:${emissive}:${intensity}`;
    if(!palette.has(key)) {
      const mat=new THREE.MeshStandardMaterial({color:colors[name]??name,metalness:.72,roughness:.34,emissive,emissiveIntensity:intensity,side:THREE.DoubleSide});
      mat.userData={equipmentSlot:slot,baseEmissive:emissive,baseIntensity:intensity};palette.set(key,mat);
    }
    return palette.get(key);
  }
  function part(slot,name,geometry,mat,x=0,y=0,z=0,parent=root) {
    const mesh=new THREE.Mesh(geometry,mat);mesh.name=name;mesh.position.set(x,y,z);
    mesh.userData={ownedEquipment:true,equipmentPart:name,slot};mesh.castShadow=true;mesh.receiveShadow=true;
    parent.add(mesh);root.userData.parts[slot]=(root.userData.parts[slot]||0)+1;return mesh;
  }
  const box=(slot,name,w,h,d,mat,x,y,z,parent)=>part(slot,name,new THREE.BoxGeometry(w,h,d),mat,x,y,z,parent);
  const tube=(slot,name,radius,length,mat,x,y,z,parent,open=false)=>part(slot,name,new THREE.CylinderGeometry(radius,radius,length,12,1,open).rotateX(Math.PI/2),mat,x,y,z,parent);
  const ring=(slot,name,radius,width,mat,x,y,z,parent)=>part(slot,name,new THREE.TorusGeometry(radius,width,4,16),mat,x,y,z,parent);
  function prism(slot,name,w,h,d,mat,x,y,z,parent) {
    const shape=new THREE.Shape(),cut=Math.min(w*.2,d*.12);
    const points=[[-w/2+cut,-d/2],[w/2-cut,-d/2],[w/2,-d/2+cut],[w/2,d/2-cut],[w/2-cut,d/2],[-w/2+cut,d/2],[-w/2,d/2-cut],[-w/2,-d/2+cut]];
    points.forEach(([px,pz],i)=>i?shape.lineTo(px,-pz):shape.moveTo(px,-pz));shape.closePath();
    const geometry=new THREE.ExtrudeGeometry(shape,{depth:h,bevelEnabled:true,bevelSize:Math.min(.14,h*.25),bevelThickness:Math.min(.12,h*.2),bevelSegments:1,steps:1});
    geometry.rotateX(-Math.PI/2);geometry.translate(0,-h/2,0);return part(slot,name,geometry,mat,x,y,z,parent);
  }
  function module(slot,point,index) {
    const group=new THREE.Group();group.name=`${slot}-module-${index}`;group.position.fromArray(point.position);
    group.userData={ownedEquipment:true,equipmentPart:`${slot}-module`,slot,mountPosition:[...point.position],mountIndex:index};
    if(point.rotation)group.rotation.fromArray(point.rotation);
    root.add(group);return group;
  }
  function muzzle(slot,x,y,z,parent) {
    const point=new THREE.Object3D();point.name=`${slot}-hardpoint`;point.position.set(x,y,z);
    point.userData={ownedEquipment:true,slot,[slot==='main'?'mainMuzzle':'missileMuzzle']:true};parent.add(point);return point;
  }
  const points=slot=>model.userData.hardpoints?.[slot]||[];
  const main=['rapid','heavy'].includes(loadout.main)?loadout.main:'standard';
  points('main').forEach((point,index)=>{
    const g=module('main',point,index),heavy=main==='heavy',rapid=main==='rapid';
    prism('main','gun-receiver',heavy?4.4:3.5,heavy?2.6:2.1,8,material('main','dark'),0,0,0,g);
    prism('main','gun-mount',2.6,.6,5.9,material('main','steel'),0,1.1,-.7,g);
    box('main','receiver-status',.28,.16,3.2,material('main','cyan',0x236c7d,.38),1.2,1.5,-.2,g);
    const length=heavy?8.5:rapid?11:10,radius=heavy?1.1:rapid?.43:.62;
    for(const offset of rapid?[-.67,.67]:[0]) {
      tube('main',`${main}-barrel`,radius,length,material('main','steel'),offset,0,7.1,g);
      tube('main','barrel-jacket',radius*1.28,heavy?4:2.4,material('main','dark'),offset,0,5.1,g);
      tube('main','barrel-collar',radius*1.32,.8,material('main','dark'),offset,0,7.1+length*.5-.6,g);
      tube('main','barrel-core',radius*.72,.16,material('main','black'),offset,0,7.1+length*.5+.05,g);
      muzzle('main',offset,0,7.1+length*.5+.24,g);
    }
    if(heavy) {
      for(const side of [-1,1])box('main','recoil-brace',.55,.75,5.6,material('main','steel'),side*1.6,-.35,1.2,g);
    }
  });
  function missile(parent,x,y,z,small) {
    const g=new THREE.Group();g.name=small?'swarm-round':'tracking-round';g.position.set(x,y,z);g.scale.setScalar(small?.68:1);
    g.userData={ownedEquipment:true,equipmentPart:g.name,slot:'missile'};parent.add(g);
    tube('missile','missile-body',.94,11.5,material('missile','shell'),0,0,0,g);
    part('missile','missile-seeker',new THREE.ConeGeometry(.94,3.6,12).rotateX(Math.PI/2),material('missile','dark'),0,0,7.55,g);
    tube('missile','missile-band',.98,.65,material('missile','warm'),0,0,3.8,g);
    tube('missile','missile-nozzle',.73,.75,material('missile','black'),0,0,-6,g);
    for(const angle of [0,Math.PI/2]){const fin=box('missile','missile-fin',2.9,.16,3.5,material('missile','steel'),0,0,-3.7,g);fin.rotation.z=angle;}
    muzzle('missile',0,0,9.4,g);return g;
  }
  points('missile').forEach((point,index)=>{
    const g=module('missile',point,index);
    prism('missile','wing-pylon',2.3,2.2,7.2,material('missile','dark'),0,-1.05,0,g);
    box('missile','pylon-latch',3.4,.55,5.5,material('missile','steel'),0,-2.35,0,g);
    if(loadout.missile==='swarm') {
      prism('missile','swarm-launch-rail',6.1,.75,12.4,material('missile','dark'),0,-2.9,-.8,g);
      for(const side of [-1,1]) {
        prism('missile','pod-sidewall',.65,2.6,11.2,material('missile','steel'),side*2.8,-4.1,-.8,g);
        missile(g,side*1.4,-4.1,.1,true);
        ring('missile','launch-cell',.84,.14,material('missile','dark'),side*1.4,-4.1,4.3,g);
      }
      box('missile','pod-status',2.1,.13,.45,material('missile','cyan',0x236c7d,.45),0,-2.48,3.8,g);
    } else if(loadout.missile==='tracking')missile(g,0,-3.45,.4,false);
    else box('missile','empty-rail-cap',1.6,.35,2.4,material('missile','black'),0,-2.75,1.2,g);
  });
  points('armor').forEach((point,index)=>{
    const g=module('armor',point,index),width=point.width||7;
    if(loadout.armor==='shield') {
      prism('armor','shield-generator',width*.97,1.5,13.6,material('armor','dark'),0,.45,0,g);
      const core=part('armor','shield-core',new THREE.CylinderGeometry(2.05,2.05,.26,6),material('armor','cyan',0x3692ac,.78),0,1.37,-.5,g);
      const emitter=ring('armor','shield-emitter-ring',2.3,.22,material('armor','steel'),0,1.44,-.5,g);emitter.rotation.x=Math.PI/2;
      box('armor','shield-bus',.35,.18,3.3,material('armor','cyan',0x3692ac,.6),0,1.31,4.3,g);
    } else if(loadout.armor==='reinforced') {
      prism('armor','armor-subframe',width*1.05,.42,16.9,material('armor','steel'),0,.2,0,g);
      for(const z of [-5.4,0,5.4]) {
        prism('armor','reinforced-plate',width,1.15,4.95,material('armor','dark'),0,.92,z,g);
        box('armor','plate-fastening',width*.64,.13,.34,material('armor','steel'),0,1.57,z-1.7,g);
      }
      for(const side of [-1,1])box('armor','armor-edge',.27,.25,14.2,material('armor','warm',0x432b12,.16),side*width*.46,1.3,0,g);
    } else {
      prism('armor','lightweight-plate',width*.94,.34,15.5,material('armor','steel'),0,.19,0,g);
      box('armor','light-plate-seam',.18,.06,12.6,material('armor','dark'),0,.43,0,g);
    }
  });
  const afterburner=loadout.engine==='afterburner';
  points('engine').forEach((point,index)=>{
    const g=module('engine',point,index),baseRadius=point.radius||2.85,radius=baseRadius*(afterburner?1.03:.98),length=(point.length||8)*(afterburner?1.07:1);
    tube('engine','engine-casing',radius,length,material('engine','dark'),0,0,0,g,true);
    ring('engine','engine-forward-collar',radius+.05,.21,material('engine','steel'),0,0,3.2,g);
    ring('engine','exhaust-collar',radius,.34,material('engine','steel'),0,0,-length*.5,g);
    tube('engine','nozzle-throat',radius*.79,1.6,material('engine','black'),0,0,-length*.5+.55,g,true);
    tube('engine','exhaust-core',radius*.57,.16,material('engine',afterburner?'warm':'cyan',afterburner?0xf38b39:0x48c2d5,1.3),0,0,-length*.5+1.25,g);
    for(const angle of [0,Math.PI/2,Math.PI,Math.PI*1.5]) {
      const rib=box('engine','casing-rib',.5,.4,4.8,material('engine','steel'),Math.sin(angle)*(radius+.12),Math.cos(angle)*(radius+.12),.1,g);rib.rotation.z=-angle;
    }
    const flameLength=afterburner?11.5:4.6,outerColor=afterburner?0xff8134:0x68deee;
    const profile=[[1.6,0],[1.45,.18],[1.05,.48],[.57,.78],[.025,1]].map(([r,t])=>new THREE.Vector2(r*(afterburner?1:.76),t*flameLength));
    const geometry=new THREE.LatheGeometry(profile,16).rotateX(-Math.PI/2);
    const outer=part('engine',afterburner?'afterburner-plume':'cruise-plume',geometry,new THREE.MeshBasicMaterial({color:outerColor,transparent:true,opacity:afterburner?.45:.25,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,toneMapped:false}),0,0,-length*.5-.1,g);
    outer.castShadow=false;
    const inner=part('engine','exhaust-inner-plume',geometry.clone(),new THREE.MeshBasicMaterial({color:afterburner?0xffd298:0xd9f8ff,transparent:true,opacity:afterburner?.28:.34,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,toneMapped:false}),0,0,-length*.5-.12,g);inner.scale.set(.52,.52,.64);inner.castShadow=false;
  });
  model.updateWorldMatrix(true,true);return root;
}

/** Highlight only independently owned equipment materials. */
export function setEquipmentHighlight(model, slot) {
  for (const root of equipmentRoots(model)) {
    root.traverse(object => {
      if (!object.isMesh || !object.userData.ownedEquipment) return;
      const materials=Array.isArray(object.material)?object.material:[object.material];
      for (const material of materials) {
        if (!material.emissive || material.userData.baseEmissive===undefined) continue;
        // Preserve the color identity of live emitters, especially warm engine
        // nozzles and cyan shield cores. Selection lights only unlit metal.
        const active=Boolean(slot && object.userData.slot===slot && material.userData.baseIntensity===0);
        material.emissive.setHex(active?0x2d9aaa:material.userData.baseEmissive);
        material.emissiveIntensity=active?Math.max(.62,material.userData.baseIntensity):material.userData.baseIntensity;
      }
    });
  }
}
