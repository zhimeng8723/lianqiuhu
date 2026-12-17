import { DISTRICT_SCALE, mapAnchor, mapRadius, normalAt } from '../district-layout.js';
import * as THREE from 'three';
import { createCandleWorld } from './spring-candles.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { PLANET_RADIUS, LAMPS, DISTRICTS, SPAWN } from '../game/config.js';
import { dir, sphereTangent, sphereOrientation } from '../sphere.js';
import { cel, flat } from '../vendor/core/toon.js';
import { box, cyl } from '../vendor/core/util.js';
import { pigments } from '../festival-style.js';
import { driftingPetal, makeFestivalGate, makeFestivalStandard, makeFlowerBed, makeSilkLantern, makeWallHanging } from './festival-props.js';
import { buildSakura, buildGrove } from '../vendor/world/trees.js';
import { stoneLantern } from './shrine-parts.js';
import { createColorRevival } from './color-revival.js';
import { buildExplorationWorld } from './exploration-world.js';
import { buildExpandedWorld } from './expanded-world.js';

// The painted streets, sightseeing and collision share one radial frame.
const R = PLANET_RADIUS;
const UP = new THREE.Vector3(0, 1, 0);
const LIT = new THREE.Color(pigments.silk), UNLIT = new THREE.Color(0x927d82);
const STONE = pigments.stone, WOOD = pigments.oxblood;

function radialFrame(normal, bearing = 0, lift = 0, sampleRadius) {
  const n = normal.clone().normalize();
  const forward = sphereTangent(n, UP).applyAxisAngle(n, bearing);
  const quaternion = sphereOrientation(n, forward);
  return { normal: n, forward, right: new THREE.Vector3(1, 0, 0).applyQuaternion(quaternion),
    position: n.clone().multiplyScalar(sampleRadius(n) + lift), quaternion };
}
function offset(base, x, z) {
  const tangent = base.right.clone().multiplyScalar(x).addScaledVector(base.forward, z);
  const length = tangent.length();
  return length < 1e-8 ? base.normal.clone() : base.normal.clone().multiplyScalar(Math.cos(length / R))
    .addScaledVector(tangent.multiplyScalar(1 / length), Math.sin(length / R)).normalize();
}
function projectedRect(base, cx, cz, width, depth, lift, material, sampleRadius) {
  const nx = Math.max(1, Math.ceil(width / .65)), nz = Math.max(1, Math.ceil(depth / .65));
  const geometry = new THREE.PlaneGeometry(width, depth, nx, nz);
  const p = geometry.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const n = offset(base, cx + p.getX(i), cz + p.getY(i));
    const radius = sampleRadius(n) + lift;
    p.setXYZ(i, n.x * radius, n.y * radius, n.z * radius);
  }
  geometry.computeVertexNormals();
  const mesh = new THREE.Mesh(geometry, material);
  // PlaneGeometry starts in XY; rebuild winding to face out after projection.
  const index = geometry.index;
  for (let i = 0; i < index.count; i += 3) { const a = index.getX(i); index.setX(i, index.getX(i + 2)); index.setX(i + 2, a); }
  geometry.computeVertexNormals();
  mesh.receiveShadow = true;
  return mesh;
}
function textTexture(text, subtitle = '') {
  const canvas = document.createElement('canvas'); canvas.width = 512; canvas.height = 160;
  const c = canvas.getContext('2d'); c.fillStyle = '#843b35'; c.fillRect(0, 0, 512, 160);
  c.strokeStyle = '#eaba73'; c.lineWidth = 4; c.strokeRect(7, 7, 498, 146);
  c.fillStyle = '#ffe7bc'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = '600 47px "Songti SC","SimSun",serif'; c.fillText(text, 256, subtitle ? 61 : 82, 470);
  if (subtitle) { c.font = '23px "Microsoft YaHei",sans-serif'; c.fillText(subtitle, 256, 119, 470); }
  const texture = new THREE.CanvasTexture(canvas); texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}
function radialTexture() {
  const size = 32, pixels = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const d = Math.hypot((x + .5) / size * 2 - 1, (y + .5) / size * 2 - 1);
    const i = (x + y * size) * 4; pixels[i] = pixels[i + 1] = pixels[i + 2] = 255;
    pixels[i + 3] = Math.round(Math.pow(Math.max(0, 1 - d), 2.6) * 255);
  }
  const texture = new THREE.DataTexture(pixels, size, size); texture.needsUpdate = true; return texture;
}

export function createWorld(scene, district) {
  const { sampleRadius } = district;
  const localFrame = (n, bearing, lift) => radialFrame(n, bearing, lift, sampleRadius);
  const curveRect = (base,x,z,w,d,lift,material) => projectedRect(base,x,z,w,d,lift,material,sampleRadius);
  const group = new THREE.Group(); group.name = 'sakura-lantern-planet'; scene.add(group);
  const colorRevival = createColorRevival();
  const footprints = [district.footprint], decoration = [], lamps = [], petalsFrom = [];
  const staticRoot = new THREE.Group(); group.add(staticRoot);
  const obstacles=district.attach(group,(x,y,z,scale,yaw)=>{
    const tree=new THREE.Group(),normal=new THREE.Vector3(...normalAt(x,z));
    buildSakura({add:o=>tree.add(o)},[{x:0,y:0,z:0,scale:scale*DISTRICT_SCALE,seed:502,collide:false}]);
    put(tree,normal,yaw,mapRadius(y)-sampleRadius(normal));
  });
  const proxyRoot = new THREE.Group(); group.add(proxyRoot);
  const stoneMaterial = cel({ color: STONE, bands: 3, side: THREE.DoubleSide });
  const waterMaterial = district.water.material;
  const foundationMaterial = cel({ color: 0xa6aa9b, bands: 3 });
  function addFootprint(normal, forward, width, depth, height = 3, radius) {
    const f = { normal: normal.clone(), forward: sphereTangent(normal, forward), width, depth, height };
    if (radius) f.radius = radius;
    footprints.push(f);
    const geometry = radius ? new THREE.CylinderGeometry(radius, radius, height, 8) : new THREE.BoxGeometry(width, height, depth);
    const proxy = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }));
    const frame = localFrame(normal); proxy.quaternion.copy(sphereOrientation(normal, f.forward));
    proxy.position.copy(frame.position).addScaledVector(normal, height / 2); proxy.visible = false;
    proxy.name = 'collision-proxy'; proxyRoot.add(proxy); proxy.updateMatrixWorld(true); obstacles.push(proxy);
    return f;
  }
  function put(object, normal, bearing = 0, lift = 0) {
    const wrapper = new THREE.Group(), frame = localFrame(normal, bearing, lift);
    wrapper.position.copy(frame.position); wrapper.quaternion.copy(frame.quaternion); wrapper.add(object); staticRoot.add(wrapper);
    return wrapper;
  }
  function prop(base, x, z, object, bearing = 0, width = 0, depth = 0, height = 1) {
    const normal = offset(base, x, z);
    if(width>4&&depth>4){const sag=(width*width+depth*depth)/(8*R)+.12;object.add(box(width+.1,sag+.1,depth+.1,foundationMaterial,0,-sag/2,0));}
    put(object, normal, bearing);
    if (width) addFootprint(normal, localFrame(normal, bearing).forward, width, depth, height);
    return object;
  }
  function tree(base, x, z, scale = 1, seed = 1, green = false) {
    const normal = offset(base, x, z), object = new THREE.Group();
    const ctx = { add: child => object.add(child), collide() {} };
    (green ? buildGrove : buildSakura)(ctx, [{x:0,z:0,y:0,scale,seed,collide:false}]);
    if(!green && seed%3!==1){
      const bed=makeFlowerBed();bed.scale.setScalar(scale);bed.rotation.y=seed*1.37;object.add(bed);
    }
    district.water.tree(normal,scale,green);
    put(object, normal); addFootprint(normal, localFrame(normal).forward, .4 * scale, .4 * scale, 2.5 * scale, .23 * scale);
    if (!green) petalsFrom.push({ normal, frame: localFrame(normal), scale });
    return object;
  }
  function bench(base, x, z, bearing = 0) {
    const object = new THREE.Group(), wood = cel({color:WOOD,bands:3}), metal = cel({color:0x777585,bands:3});
    for (let i = 0; i < 4; i++) object.add(box(1.7,.075,.13,wood,0,.48,-.23+i*.15));
    for (const s of [-1,1]) { object.add(box(.08,.48,.55,metal,s*.62,.24,0)); object.add(box(.07,.74,.07,metal,s*.62,.7,-.27)); }
    for (const y of [.76,.96]) object.add(box(1.75,.13,.06,wood,0,y,-.27));
    prop(base,x,z,object,bearing,1.85,.65,1.05);
  }
  function sign(base, x, z, title, subtitle = '', bearing = 0) {
    const object = new THREE.Group(); object.add(box(.12,1.65,.12,cel({color:WOOD}),0,.825,0));
    const art=flat({map:textTexture(title,subtitle),cache:false});
    const panel = new THREE.Mesh(new THREE.BoxGeometry(2.35,.74,.1), [cel({color:WOOD}),cel({color:WOOD}),cel({color:WOOD}),cel({color:WOOD}),art,art]);
    panel.position.set(0,1.5,.07); object.add(panel); prop(base,x,z,object,bearing);
  }
  function lantern(base, x, z, y, district, index = 0, size = .21) {
    const object = makeSilkLantern({x:0,y,z:0,r:size,drop:.3,variant:index,lit:false});
    object.userData.glow.color.copy(UNLIT); prop(base,x,z,object);
    decoration.push({material:object.userData.glow,district,amount:0,delay:index*.08});
    return object;
  }
  // The campus supplies all buildings, paths and slopes. The original lamps and mechanisms sit on its walks.
  const anchor = ([x, z]) => { const { lat, lon } = mapAnchor([x, z]); return localFrame(dir(lat, lon)); };
  for(const {x,z,nx,nz,lift,scale} of district.hangings){
    const textile=makeWallHanging();textile.scale.setScalar(scale*DISTRICT_SCALE);
    put(textile,new THREE.Vector3(...normalAt(x,z)),Math.atan2(-nx,-nz),lift*DISTRICT_SCALE);
  }
  for(const [point,scale] of [[[615,704],.80],[[653,759],.91]]){
    const frame=localFrame(anchor(point).normal,Math.PI/2),gate=makeFestivalGate();
    gate.scale.setScalar(scale);put(gate,frame.normal,Math.PI/2);
    for(const side of [-1,1]){
      const foot=offset(frame,side*2.86*scale,0);
      addFootprint(foot,frame.forward,.78*scale,.78*scale,3.5*scale,.39*scale);
    }
  }
  for(const [i,point] of [[601,695],[615,716],[644,754],[674,752],[710,766],[780,753],[795,769]].entries()){
    const frame=anchor(point);
    if(district.footprint.contact(frame.normal,.25))continue;
    prop(frame,0,0,makeFestivalStandard(),i%2?-.32:Math.PI-.32,.20,.20,3.5);
  }
  for (const [i, point] of [[591, 702], [598, 710], [618, 702], [647, 750], [656, 768], [681, 769],
    [702, 752], [727, 752], [756, 753], [781, 769], [824, 747], [807, 778], [836, 702]].entries()) {
    const frame = anchor(point);
    if (!district.footprint.contact(frame.normal, 1.1)) tree(frame, 0, 0, .9 + i % 3 * .14, 501 + i);
  }
  const ancient = anchor([710, 707]);
  tree(ancient, 0, 0, 1.6, 190).name = 'ancient-sakura';
  for (const def of DISTRICTS) {
    const frame = localFrame(dir(def.lat, def.lon));
    for (const [i, x] of [-3, 0, 3].entries()) lantern(frame, x, 2.8, 2.6, def.id, i, .19);
  }

  const exploration=buildExplorationWorld({localFrame,offset,put,prop,tree,sign,curveRect,
    staticRoot,addFootprint,footprints,obstacles,stoneMaterial,waterMaterial,colorRevival,sampleRadius});
  const glowMap=radialTexture();
  const expanded=buildExpandedWorld({localFrame,offset,put,prop,tree,sign,bench,curveRect,
    staticRoot,addFootprint,footprints,obstacles,waterMaterial,glowMap,sampleRadius});
  for(const def of LAMPS){
    const normal=dir(def.lat,def.lon), frame=localFrame(normal);
    const object=new THREE.Group();object.name='target:'+def.id;
    const pedestal=new THREE.Group();
    if(def.id==='shrine'){
      stoneLantern({add:o=>pedestal.add(o),collide(){}},{x:0,y:0,z:0,scale:1.25});
    }else{
      pedestal.add(cyl(.14,.19,.2,8,cel({color:0x8d8f86}),0,.1,0));
      pedestal.add(cyl(.055,.08,2.1,8,cel({color:WOOD}),0,1.15,0));
      pedestal.add(box(.7,.07,.09,cel({color:WOOD}),.2,2.2,0));
      const paper=makeSilkLantern({x:.4,y:2.08,z:0,r:.3,drop:.15,variant:def.district==='market'?1:0,lit:false});
      paper.userData.glow.color.copy(UNLIT);object.add(paper);object.userData.glow=paper.userData.glow;
    }
    object.add(pedestal);
    const height=def.id==='shrine'?1.81:1.77;
    if(def.id==='shrine'){
      const core=new THREE.Mesh(new THREE.SphereGeometry(.17,10,8),flat({color:0x9b8995,cache:false}));core.position.y=height;object.add(core);object.userData.glow=core.material;
    }
    const halo=new THREE.Sprite(new THREE.SpriteMaterial({map:glowMap,color:0xffc973,transparent:true,opacity:.2,depthWrite:false}));
    halo.position.set(def.id==='shrine'?0:.4,height,0);halo.scale.setScalar(2.2);object.add(halo);
    const cue=new THREE.Mesh(new THREE.IcosahedronGeometry(.09,0),flat({color:0xffe9be,cache:false}));cue.position.set(0,2.8,0);object.add(cue);
    const wrapper=put(object,normal);wrapper.userData.dynamic=true;
    const position=frame.position.clone(),focus=position.clone().addScaledVector(normal,height).addScaledVector(frame.right,def.id==='shrine'?0:.4);
    lamps.push({...def,normal,position,focus,group:wrapper,material:object.userData.glow,halo,cue,amount:0,wanted:false});
  }

  // Shader shell outlines are redundant with the shared ink pass and prevent batching.
  const shells=[];staticRoot.traverse(o=>{if(o.isMesh&&o.material?.isShaderMaterial)shells.push(o);});for(const shell of shells)shell.removeFromParent();
  batchStatics(staticRoot);
  const localLights=[0,1].map(()=>{const light=new THREE.PointLight(0xffcd8a,0,5.5,2);group.add(light);return light;});
  const petalCount=190,petalMesh=new THREE.InstancedMesh(driftingPetal(),flat({color:0xffd0da,side:THREE.DoubleSide}),petalCount);
  petalMesh.name='radial-petals';petalMesh.frustumCulled=false;group.add(petalMesh);
  const petalData=Array.from({length:petalCount},(_,i)=>({anchor:petalsFrom[i%petalsFrom.length],phase:(i*.618)%1,x:Math.sin(i*8.2)*2.2,z:Math.cos(i*4.7)*2.2,speed:.13+(i%5)*.025}));
  const dummy=new THREE.Object3D(),burstMesh=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.035,0),flat({color:0xffdfa0}),32);
  burstMesh.frustumCulled=false;burstMesh.count=0;group.add(burstMesh);
  const lightOrb=new THREE.Mesh(new THREE.IcosahedronGeometry(.085,1),flat({color:0xffe4a8}));
  lightOrb.name='light-orb';lightOrb.visible=false;group.add(lightOrb);
  const orbHalo=new THREE.Sprite(new THREE.SpriteMaterial({map:glowMap,color:0xffce7d,transparent:true,opacity:.9,depthWrite:false}));
  orbHalo.scale.setScalar(.85);lightOrb.add(orbHalo);
  const candles=createCandleWorld(group, sampleRadius);
  let flight=null;
  let elapsed=0,finale=0,burstAt=-10,burstNormal=lamps[0].normal,view=localFrame(dir(SPAWN.lat,SPAWN.lon)).position,lastLit=new Set(),districtTargets={river:0,market:0,garden:0,shrine:0};
  function updateLights(){
    const near=lamps.filter(l=>l.amount>.01).sort((a,b)=>a.position.distanceToSquared(view)-b.position.distanceToSquared(view));
    for(let i=0;i<2;i++){
      const lamp=near[i],light=localLights[i];
      if(!lamp||lamp.position.distanceTo(view)>7){light.intensity=0;continue;}
      light.position.copy(lamp.focus).addScaledVector(lamp.normal,.1);light.intensity=5.5*lamp.amount;
    }
  }
  const api={group,root:group,radius:R,footprints,obstacles,lamps,colorRevival,exploration,expanded,candles,interactions:[candles.interaction,...exploration.interactions,...expanded.interactions],
    get navigationRevision(){return exploration.navigationRevision;},
    sampleRadius,
    district(normal) {
      const regions = [...expanded.regions, ...DISTRICTS.map(d => ({ ...d, normal: dir(d.lat, d.lon) }))];
      return regions.sort((a,b)=>a.normal.distanceToSquared(normal)-b.normal.distanceToSquared(normal))[0].name;
    },
    sync(state,{instant=false}={}){
      if(instant){flight=null;lightOrb.visible=false;burstAt=-Infinity;burstMesh.count=0;}
      const lit=new Set(state?.lit||[]);lastLit=lit;
      colorRevival.sync([...lit],{instant});
      exploration.sync(state,{instant});
      expanded.sync(state,{instant});
      candles.sync(state,{instant});
      for(const lamp of lamps){lamp.wanted=lit.has(lamp.id);if(instant){lamp.amount=lamp.wanted?1:0;lamp.material.color.copy(lamp.wanted?LIT:UNLIT);lamp.halo.material.opacity=lamp.wanted?.85:.16;}}
      for(const district of ['river','market','garden'])districtTargets[district]=LAMPS.filter(l=>l.district===district&&l.id!=='tutorial').every(l=>lit.has(l.id))?1:0;
      districtTargets.shrine=lit.has('shrine')?1:0;
      if(instant)for(const d of decoration){d.amount=districtTargets[d.district]||0;d.material.color.copy(d.base||UNLIT).lerp(LIT,d.amount);}
      updateLights();
    },
    setView(position){view.copy(position);updateLights();},
    setFinale(amount){finale=THREE.MathUtils.clamp(amount,0,1);},
    startLight(id,fromWorld,duration=.6){
      const lamp=lamps.find(l=>l.id===id);if(!lamp)return false;
      const start=fromWorld.clone(),end=lamp.focus.clone();
      flight={start,end,control:start.clone().add(end).multiplyScalar(.5).addScaledVector(lamp.normal,.48),at:elapsed,duration};
      lightOrb.position.copy(start);lightOrb.visible=true;return true;
    },
    burst(id){const lamp=lamps.find(l=>l.id===id);if(lamp){burstNormal=lamp.normal.clone();burstAt=elapsed;}},
    update(dt,state){
      elapsed+=dt;
      district.water.time.value=elapsed;
      colorRevival.update(dt);
      exploration.update(dt,state);
      expanded.update(dt,state);
      candles.update(dt,view);
      if(flight){
        const t=THREE.MathUtils.clamp((elapsed-flight.at)/flight.duration,0,1),u=1-t;
        lightOrb.position.copy(flight.start).multiplyScalar(u*u).addScaledVector(flight.control,2*u*t).addScaledVector(flight.end,t*t);
        lightOrb.scale.setScalar(.85+.15*Math.sin(Math.PI*t));
        if(t>=1){flight=null;lightOrb.visible=false;}
      }
      for(const lamp of lamps){lamp.amount=THREE.MathUtils.damp(lamp.amount,lamp.wanted?1:0,5,dt);lamp.material.color.copy(UNLIT).lerp(LIT,lamp.amount);lamp.halo.material.opacity=.14+.67*lamp.amount;
        lamp.halo.scale.setScalar(1.7+lamp.amount*.65);lamp.cue.position.y=2.8+Math.sin(elapsed*2.3+lamp.lon)*.08;
        lamp.cue.visible=!lamp.wanted&&(lamp.id==='tutorial'||lastLit.has('tutorial'))&&(lamp.id!=='shrine'||lastLit.size>=7);}
      for(const d of decoration){const target=districtTargets[d.district]||0;d.amount=THREE.MathUtils.damp(d.amount,target,2.2,dt);d.material.color.copy(d.base||UNLIT).lerp(LIT,THREE.MathUtils.smoothstep(d.amount,Math.min(.35,d.delay),1));}
      for(let i=0;i<petalData.length;i++){
        const p=petalData[i],a=p.anchor;const fall=(p.phase+elapsed*p.speed)%1;
        const x=p.x+Math.sin(elapsed*.7+i)*.55,z=p.z+Math.cos(elapsed*.5+i)*.3;
        const n=offset(a.frame,x,z);dummy.position.copy(n).multiplyScalar(sampleRadius(n)+.15+(1-fall)*5*a.scale);
        dummy.quaternion.copy(sphereOrientation(n,a.frame.forward)).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(elapsed*.7+i,elapsed*.5,Math.sin(i)*.9)));
        dummy.scale.setScalar(.75+finale*.7);dummy.updateMatrix();petalMesh.setMatrixAt(i,dummy.matrix);
      }petalMesh.instanceMatrix.needsUpdate=true;
      const age=elapsed-burstAt;burstMesh.count=age>=0&&age<1.5?32:0;
      if(burstMesh.count){const f=localFrame(burstNormal);for(let i=0;i<32;i++){const angle=i*2.3999,r=age*(.7+i%5*.15);dummy.position.copy(f.position).addScaledVector(f.normal,1.6+age*.6-age*age*.3).addScaledVector(f.right,Math.cos(angle)*r).addScaledVector(f.forward,Math.sin(angle)*r);dummy.quaternion.identity();dummy.scale.setScalar(Math.max(.05,1-age/1.5));dummy.updateMatrix();burstMesh.setMatrixAt(i,dummy.matrix);}burstMesh.instanceMatrix.needsUpdate=true;}
      updateLights();
    },
    stats(){return {footprints:footprints.length,lamps:lamps.length,decorativeLanterns:decoration.length};},
  };
  // Keep targets and interaction sparks visible against the paper town. All
  // scenery, including merged streets, mapped signs and instanced petals,
  // shares the same radial watercolor reveal without splitting draw batches.
  const coloredMaterials=colorRevival.attach(group,{
    excludeMaterials:[...lamps.flatMap(lamp=>[lamp.material,lamp.cue.material]),...expanded.rewardMaterials],
    excludeObjects:[lightOrb,burstMesh,candles.group,exploration.foxfire.group],
  });
  for(const item of decoration)item.material=coloredMaterials.get(item.material)||item.material;
  group.updateMatrixWorld(true);api.update(0,{lit:[]});return api;
}

function batchStatics(root){
  root.updateWorldMatrix(true,true);
  const inverse=root.matrixWorld.clone().invert(),matrix=new THREE.Matrix4(),groups=new Map(),instances=new Map(),skip=new Set();
  root.traverse(o=>{if(o.userData.dynamic)skip.add(o);});
  const dynamic=o=>{for(let p=o;p&&p!==root;p=p.parent)if(skip.has(p))return true;return false;};
  root.traverse(o=>{
    if(!o.isMesh||!o.visible||dynamic(o)||Array.isArray(o.material)||o.material.transparent||o.material.map||o.material.isShaderMaterial)return;
    const material=o.material,key=`${material.uuid}|${o.castShadow}|${o.receiveShadow}`;
    if(o.isInstancedMesh){const ikey=key+'|'+o.geometry.attributes.position.count;const list=instances.get(ikey)||[];list.push(o);instances.set(ikey,list);}
    else{const list=groups.get(key)||[];list.push(o);groups.set(key,list);}
  });
  for(const list of groups.values()){
    if(list.length<2)continue;
    const geos=list.map(o=>{matrix.multiplyMatrices(inverse,o.matrixWorld);const geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();geo.applyMatrix4(matrix);return geo;});
    const common=Object.keys(geos[0].attributes).filter(a=>geos.every(g=>g.attributes[a]));for(const g of geos)for(const a of Object.keys(g.attributes))if(!common.includes(a))g.deleteAttribute(a);
    const merged=mergeGeometries(geos,false);for(const geo of geos)geo.dispose();if(!merged)continue;
    const mesh=new THREE.Mesh(merged,list[0].material);mesh.castShadow=list[0].castShadow;mesh.receiveShadow=list[0].receiveShadow;mesh.name='planet-material-batch';root.add(mesh);for(const o of list)o.removeFromParent();
  }
  for(const list of instances.values()){
    if(list.length<2)continue;const count=list.reduce((n,o)=>n+o.count,0),first=list[0],mesh=new THREE.InstancedMesh(first.geometry,first.material,count);let index=0;
    for(const o of list){const parent=new THREE.Matrix4().multiplyMatrices(inverse,o.matrixWorld);for(let i=0;i<o.count;i++){o.getMatrixAt(i,matrix);mesh.setMatrixAt(index++,matrix.premultiply(parent));}o.removeFromParent();}
    mesh.castShadow=first.castShadow;mesh.receiveShadow=first.receiveShadow;mesh.name='planet-blossom-instances';root.add(mesh);mesh.computeBoundingSphere();
  }
}
