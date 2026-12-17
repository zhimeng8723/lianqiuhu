import { fetchAsset } from '../packed-files.js';
// Asset source and bind pivots: tools/bake-rain-models.py. Blender exports
// a single articulated skin per model, split into 3–4 material draws.
import * as T from '../monster-rise/assets/three.module.js';
import { GLTFLoader } from '../cf-trial/assets/GLTFLoader.js';
import { clone } from '../cf-trial/assets/SkeletonUtils.js';

const {sin,cos,PI}=Math;
const variants=['arc','surge','lumen'];
const skeletonFor=kind=>kind==='bastion'?'heavy':kind==='wraith'?'drone':kind;
const glow=[[.04,.69,1],[1,.29,.023],[.41,.15,1]];
const accents=['#5ce7ff','#ffac52','#c0a1ff'];
const response=[.031,.062,.042];
const sides=['Left','Right'];
const petals=Array.from({length:6},(_,i)=>'Petal'+i);
const abortError=()=>new DOMException('Rain Blackout cancelled','AbortError');

function inspect(asset,enemy,resources) {
  const bones={}, surfaces={};
  asset.traverse(node=>{
    if(node.isBone) {
      bones[node.name.slice(asset.name.length+1)]=node;
      node.userData.rest=node.position.clone();
    }
    if(!node.isMesh)return;
    node.frustumCulled=false;
    node.castShadow=node.receiveShadow=enemy;
    const key=node.material.name;
    // Each machine can flash independently. Geometry and atlases stay shared.
    if(enemy){
      node.material=node.material.clone();
      resources.add(node.material);
      resources.add(node.skeleton);
    }
    surfaces[key]=node.material;
  });
  return {asset,bones,surfaces};
}

// A small physical screen on the rear bezel. Only changed readings are
// uploaded, so it remains cheap on phones and under idle view motion.
function mountTelemetry(held,resources) {
  const face=document.createElement('canvas');
  face.width=256;face.height=144;
  const ink=face.getContext('2d',{alpha:false});
  const texture=new T.CanvasTexture(face);
  texture.encoding=T.sRGBEncoding;
  const panel=new T.Mesh(new T.PlaneGeometry(.074,.042),
    new T.MeshBasicMaterial({map:texture,toneMapped:false}));
  resources.add(texture);resources.add(panel.geometry);resources.add(panel.material);
  panel.rotation.x=.77-PI/2;
  panel.position.set(0,.05955,-.18757);
  held.add(panel);
  let previous=-1;
  return (weapon,energy,charge,refill)=>{
    const reading=Math.round(100*(refill||charge||energy));
    const key=weapon*1000+(charge?200:refill?400:0)+reading;
    if(previous===key)return;
    previous=key;
    const accent=reading<15&&!refill&&!charge?'#ff6040':accents[weapon];
    ink.fillStyle='#07111e';ink.fillRect(0,0,256,144);
    ink.fillStyle=accent;
    ink.font='bold 23px monospace';
    ink.fillText('G-0'+(weapon+1),12,32);
    ink.fillText(refill?'SYNC':charge?'PEAK':'CELL',183,32);
    ink.fillRect(81,23,91,3);
    ink.fillStyle='#edffff';
    ink.font='bold 77px monospace';ink.fillText(('00'+reading).slice(-3),28,104);
    ink.font='bold 54px monospace';ink.fillStyle=accent;ink.fillText('%',183,100);
    for(let i=0;i<20;i++) {
      ink.fillStyle=i<reading/5?accent:'#263448';
      ink.fillRect(9+12*i,117,9,16);
    }
    texture.needsUpdate=true;
  };
}

// Inputs are normalized weights except dt/time (seconds), weapon (0..2)
// and signed sway (-1..1). View camera is at the origin looking down -Z.
function poseDevice(v,{dt,time,weapon,aim=0,sprint=0,speed=0,kick=0,charge=0,
  refill=0,swap=0,hurt=0,swayX=0,swayY=0,energy=1}) {
  const {held,gear}=v;
  if(swap<=.5)v.equipped=weapon;
  held.visible=v.equipped!==undefined;
  if(!held.visible)return;
  weapon=v.equipped;
  for(let i=0;i<gear.length;i++)gear[i].asset.visible=i===weapon;
  const {bones:b,surfaces:m}=gear[weapon];
  const color=glow[weapon];
  v.telemetry(weapon,energy,charge,refill);
  // Independent envelopes keep the centre ray steady under footfall.
  const free=1-aim;
  v.stride+=dt*(10+4*sprint)*speed;
  const walk=sin(v.stride)*speed*free, bob=cos(2*v.stride)*speed*free;
  const reach=Math.sin(refill*PI), lower=Math.sin(swap*PI);
  const impulse=kick*response[weapon];
  const drift=.003*sin(2.1*time)*free+.011*walk;
  swayX*=1-.87*aim;swayY*=1-.87*aim;
  held.position.set(
    .203*free+drift-.036*sprint-.021*swayX+.051*reach,
    -.214+.083*aim+.006*bob+.002*cos(2.5*time)*free-.032*sprint-.36*lower-.041*reach-.015*swayY,
    -.036-.053*aim+impulse+.009*walk-.052*reach
  );
  held.rotation.set(
    .047*free+impulse*1.68-.025*sprint-.26*lower+.022*swayY-.061*hurt,
    .16*free+.19*sprint+.014*walk+.15*reach+.03*swayX,
    -.033*free-.15*sprint-.028*walk-.32*reach+.22*lower+.052*hurt,'YXZ'
  );
  // Child bind frames retain Blender's X-right, Y-forward, Z-up axes.
  b.LHand.position.copy(b.LHand.userData.rest);
  b.LHand.position.y-=.105*reach;
  b.LHand.position.z+=.052*reach-.012*kick;
  b.LHand.rotation.set(.32*reach,-.18*reach,-.16*reach);
  b.RHand.rotation.x=-impulse*.55;
  b.Cell.rotation.y=time*(weapon===1?1.1:1.9)+charge*PI;
  const open=.085*charge+.147*reach+impulse;
  b.Port.rotation.z=open;
  b.Starboard.rotation.z=-open;
  m.Ion.emissive.setRGB(...color);
  m.Ion.emissiveIntensity=.65+.47*energy+charge*2.4+kick*2.8+.26*reach;
  m.Beacon.emissive.setRGB(...color);
  m.Beacon.emissiveIntensity=energy<.2 ? .18+.12*sin(time*13) : 1.35;
}

function legs(rig,speed,dt,heavy) {
  const b=rig.bones;
  rig.stride+=speed*dt*(heavy?6.6:10.6);
  const step=sin(rig.stride)*speed;
  b.Left.rotation.x=-step*.54;
  b.Right.rotation.x=step*.54;
  b.LeftKnee.rotation.x=.57*Math.max(0,step);
  b.RightKnee.rotation.x=.57*Math.max(0,-step);
  if(heavy) {
    b.LeftRear.rotation.x=-b.Left.rotation.x;
    b.RightRear.rotation.x=-b.Right.rotation.x;
    b.RightRearKnee.rotation.x=b.LeftKnee.rotation.x;
    b.LeftRearKnee.rotation.x=b.RightKnee.rotation.x;
  }
  b.Torso.position.z=b.Torso.userData.rest.z+.063*Math.abs(step);
  return step;
}

function poseMachine(group,e,worldTime) {
  const r=group.userData.rig;
  const {bones:b,surfaces:m}=r;
  const dt=r.lastTime===null ? 0 : Math.max(0,worldTime-r.lastTime);
  r.lastTime=worldTime;
  const {speed=0,flash=0,windup=0,phase=1}=e;
  const t=worldTime+(e.id||0)*.45, dead=e.hp<=0;
  const glow=dead?0:1;
  m.Ion.emissive.setRGB(1,.042,.008);
  m.Ion.emissiveIntensity=(1.6+.25*sin(t*5)+windup*5)*glow;
  m.Beacon.emissive.setRGB(1,.26+.27*windup,.035);
  m.Beacon.emissiveIntensity=(1.24+windup*2.36)*glow;
  m.Plate.emissive.setRGB(flash*.67+windup*.058,flash*.32,flash*.12);
  if(e.kind==='wraith')m.Ion.emissive.setRGB(.59,.07,1);
  if(e.kind==='bastion')m.Ion.emissive.setRGB(1,.48,.03);
  if(skeletonFor(e.kind)==='drone') {
    b.Left.rotation.y=-(b.Right.rotation.y=.2*sin(3*t)+windup*.61);
    b.Rotor.rotation.y=-2.28*t-2*windup;
    b.Root.rotation.set(-PI/2-.12*speed+.14*flash,.06*sin(t*2.3),0);
  } else if(e.kind==='boss') {
    b.Torso.rotation.x=.038*sin(t*1.6)-.057*windup+.072*flash;
    b.Torso.position.z=b.Torso.userData.rest.z+.107*sin(t*1.35);
    // Keep phase changes continuous. The defensive shell opens on world
    // time, so the transition itself can be held mid-motion during a freeze.
    if(r.phase!==phase) {
      r.fromSpread=r.spread;
      r.transitionTime=worldTime;
      r.phase=phase;
    }
    const progress=Math.min(1,Math.max(0,(worldTime-r.transitionTime)*1.24));
    const easing=progress*progress*(3-2*progress);
    const destination=phase===3 ? .99 : phase===2 ? .47 : .08;
    const spread=r.spread=r.fromSpread+(destination-r.fromSpread)*easing;
    const velocity=phase===1 ? .15 : phase===2 ? -.36 : .59;
    r.turn+=(velocity-r.turn)*(1-Math.exp(-dt*4.5));
    b.Rotor.rotation.y+=dt*r.turn;
    for(let i=0;i<petals.length;i++) {
      const p=b[petals[i]], a=i*PI/3;
      const delta=spread+.052*sin(2*t+i)+windup*.19;
      p.position.copy(p.userData.rest);
      p.position.x+=cos(a)*delta;
      p.position.z+=sin(a)*delta;
      p.position.y+=spread*.54;
      p.rotation.y=-.29*spread;
    }
    for(let i=0;i<2;i++){
      const arm=b[sides[i]];
      arm.rotation.x=.077*sin(1.8*t+i)+.23*windup;
      arm.rotation.y=(i?1:-1)*(-.09+.104*sin(t*1.13)-.17*windup);
    }
    m.Ion.emissive.setRGB(phase===1?.21:1,phase===1?.74:.11,phase===1?1:.019);
  } else {
    const heavy=skeletonFor(e.kind)==='heavy';
    const step=legs(r,speed,dt,heavy);
    b.Torso.rotation.set(.12*flash-.05*speed,.056*step,.12*step);
    b.Head.rotation.set(-.076*windup+.13*flash,.02*sin(t*3),.111*sin(t*1.28)*(1-windup));
    if(heavy) b.Rotor.rotation.y=t*1.34+windup*2.09;
    else {
      b.ArmL.rotation.x=-.16*step-.35*windup;
      b.ArmR.rotation.x=.16*step-.35*windup;
    }
  }
}

// Resources belonging to late glTF decodes are reclaimed even after abort.
function collect(scene,resources) {
  scene.traverse(node=>{
    if(!node.isMesh)return;
    resources.add(node.geometry);
    resources.add(node.material);
    if(node.skeleton)resources.add(node.skeleton);
    for(const value of Object.values(node.material))if(value?.isTexture)resources.add(value);
  });
}
function release(resources) {
  for(const r of resources) {
    if(r.isTexture)r.image?.close?.();
    r.dispose();
  }
  resources.clear();
}

/** Load the two opening packs. Call preloadBoss() while the player is on
 * the train. The caller owns entity transforms, the pool owns GPU resources. */
export async function loadModels(signal) {
  const loader=new GLTFLoader(), resources=new Set(), controller=new AbortController();
  const view=new T.Group(), held=new T.Group();
  const machines={}, pool={drone:[],guard:[],heavy:[],boss:[]};
  const cameraRig={held,stride:0,gear:[]};
  view.add(held);
  let loadingBoss;
  function dispose(){
    if(controller.signal.aborted)return;
    signal?.removeEventListener('abort',dispose);
    controller.abort();
    release(resources);
    view.clear();
    for(const entries of Object.values(pool))entries.length=0;
  }
  if(signal?.aborted)throw abortError();
  signal?.addEventListener('abort',dispose,{once:true});
  async function open(name) {
    const url=new URL('./assets/'+name+'.glb',import.meta.url);
    const response=await fetchAsset(url,{signal:controller.signal});
    if(!response.ok)throw new Error(name+' · '+response.status);
    const bytes=await response.arrayBuffer();
    const {scene}=await loader.parseAsync(bytes,url.href);
    if(controller.signal.aborted) {
      const pending=new Set();
      collect(scene,pending);
      release(pending);
      throw abortError();
    }
    collect(scene,resources);
    return scene;
  }
  async function loadMachines(name) {
    const scene=await open(name);
    if(controller.signal.aborted)throw abortError();
    // Prewarm the maximum simultaneous counts in a campaign encounter.
    for(const body of scene.children){
      const kind=body.name;
      machines[kind]=body;
      const count={drone:4,guard:3,heavy:3,boss:1}[kind];
      for(let i=0;i<count;i++)releaseEnemy(buildEnemy(kind));
    }
  }
  try {
    const [scene]=await Promise.all([open('armory'),loadMachines('sentinels')]);
    if(controller.signal.aborted)throw abortError();
    cameraRig.telemetry=mountTelemetry(held,resources);
    for(const name of variants) {
      const asset=scene.getObjectByName(name);
      const rig=inspect(asset,false,resources);
      cameraRig.gear.push(rig);
      held.add(asset);
      asset.visible=false;
    }
  } catch(error) {
    dispose();
    throw error;
  }
  function buildEnemy(kind) {
    const group=new T.Group();
    const rig=inspect(clone(machines[kind]),true,resources);
    group.userData.rig=rig;
    group.add(rig.asset);
    return group;
  }
  function createEnemy(kind) {
    kind=skeletonFor(kind);
    if(controller.signal.aborted)throw abortError();
    if(!machines[kind])throw new Error('Model not loaded: '+kind);
    const group=pool[kind].pop()||buildEnemy(kind);
    const rig=group.userData.rig;
    rig.lastTime=null; rig.stride=0; rig.free=false;
    if(kind==='boss') {
      rig.phase=0;rig.turn=.15;rig.spread=.08;
      rig.bones.Rotor.rotation.y=0;
    }
    group.visible=true;
    group.scale.setScalar(1);
    group.rotation.set(0,0,0);
    return group;
  }
  function releaseEnemy(group) {
    const rig=group.userData.rig;
    if(rig.free)return;
    rig.free=true;
    group.removeFromParent();
    if(!controller.signal.aborted)pool[rig.asset.name].push(group);
  }
  return {
    view,updateView:frame=>poseDevice(cameraRig,frame),
    preloadBoss:()=>loadingBoss??=loadMachines('leviathan'),
    createEnemy,updateEnemy:poseMachine,releaseEnemy,dispose
  };
}
