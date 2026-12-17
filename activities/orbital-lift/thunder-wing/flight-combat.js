import {normalizeLoadout, getLoadoutStats} from './hangar-loadout.js';
import {clamp, relativeSphereHit, beamSphereHit, selectForwardTarget, selectAimTarget, projectileIntercept, constrainAimDirection, stepEnergy} from './flight-math.js';
import {createMissileVisual} from './flight-projectiles.js';
import {createBossLaserVisual} from './flight-laser.js';
import {createMissionDirector} from './mission-director.js';
import {createFlightHazards} from './flight-hazards.js?v=debris-encounters-2';
import {absorbDamage,recoverShield} from './flight-defense.js';
import {createSpaceEnvironment} from './space-environment.js?v=mobile-perf-2';
import {createCombatVFX} from './combat-vfx.js?v=mobile-perf-2';
import {createCinematicRenderer} from './cinematic-renderer.js?v=mobile-perf-2';
import {resolveRenderQuality,getRenderPixelRatio,createAdaptiveQuality} from './render-quality.js?v=mobile-perf-2';
import {createCombatHUD} from './combat-hud.js?v=sortie-hud-1';
import {batchCombatAirframe} from './modular-airframes.js';
import {createCoopPresentation} from './coop-presentation.js';

// The firing clock and the HUD use the same interval, including the swarm pod and reload upgrades.
export function missileReloadSec(missile,loadoutStats,reloadLevel=0) {
  return Math.max(missile.minInterval,(loadoutStats?.missileInterval??missile.interval)*Math.pow(.9,reloadLevel));
}

/** Combat has its own floating origin and model roots; hangar templates stay untouched. */
export function createFlightCombat({THREE, config, app, canvas, audio, planeDefs, upgrades, makeShip, makeBoss, setMode, resizeHangar, decoratePlayer, createBackdrop, onCoopExit=()=>{}, onCoopEnd=()=>{}}) {
  const hudNodes=new Map();
  const $ = selector => {
    if(!/^#[\w-]+$/.test(selector))return document.querySelector(selector);
    if(!hudNodes.has(selector)){
      const node=document.querySelector(selector);
      if(node)hudNodes.set(selector,node);
      return node;
    }
    return hudNodes.get(selector);
  };
  const stages = config.stages;
  const mission=createMissionDirector(stages);
  const unfinishedFighterObjective=item=>!item.complete&&(item.id==='scouts'||item.id==='fighters');
  const cinematicHUD=createCombatHUD({THREE,document});
  let qualityPreference='auto',reducedMotion=matchMedia('(prefers-reduced-motion:reduce)').matches;
  try{qualityPreference=localStorage.getItem('thunder-wing.quality')||'auto';const savedMotion=localStorage.getItem('thunder-wing.reduced-motion');if(savedMotion!==null)reducedMotion=savedMotion==='1';}catch{}
  const queryQuality=new URLSearchParams(location.search).get('quality');
  if(['high','medium','low'].includes(queryQuality))qualityPreference=queryQuality;
  const automaticQuality=()=>resolveRenderQuality('auto',matchMedia('(pointer:coarse)').matches);
  let quality=resolveRenderQuality(qualityPreference,matchMedia('(pointer:coarse)').matches);
  const touchInput=matchMedia('(pointer:coarse)').matches;
  const adaptiveQuality=createAdaptiveQuality({initialQuality:quality,maxQuality:automaticQuality(),targetFps:touchInput?50:30,windowSeconds:touchInput?2:4,warmupSeconds:touchInput?2:4});
  const tactics=config.enemyTactics, dodgeConfig=config.perfectDodge, cannonConfig=config.cannonBoss, mothershipConfig=config.mothership;
  const renderer = new THREE.WebGLRenderer({canvas, antialias:true, powerPreference:'high-performance'});
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x03091d);
  scene.fog = new THREE.FogExp2(0x071329, .00065);
  const camera = new THREE.PerspectiveCamera(config.camera.fov, 1, .1, 2200);
  scene.add(new THREE.HemisphereLight(0xb5deff, 0x101728, .85));
  const keyLight = new THREE.DirectionalLight(0xd4e6ff, 2.6);
  keyLight.position.set(-30, 40, 25);
  scene.add(keyLight);
  const rimLight = new THREE.DirectionalLight(0x627dff, 1.5);
  rimLight.position.set(20, -5, -80);
  scene.add(rimLight);
  const forward = new THREE.Vector3(0, 0, -1);
  const up = new THREE.Vector3(0, 1, 0);
  const scratch = new THREE.Vector3();
  const lookTarget = new THREE.Vector3();
  const projection = new THREE.Vector3();
  const shotOrigin = new THREE.Vector3();
  const aimDirection = new THREE.Vector3();
  let aimTarget=null, missileTarget=null, hitConfirmUntil=0, missileFlashUntil=0;
  const dragAnchor = new THREE.Vector3();
  const keys = new Set();
  const input = {pointer:null, boost:false, boostExhausted:false, touch:false, originX:0, originY:0, x:0, y:0};
  const enemyDefs = {
    single:{model:'single',ship:'bullet',hp:28,size:5,radius:2,cooldown:2.4},
    multi:{model:'multi',ship:'missile',hp:48,size:6,radius:2.5,cooldown:3},
    cannon:{model:'cannon',ship:'bullet',hp:95,size:8,radius:3.5,cooldown:3.5},
  };
  const enemyManeuvers = [
    {width:6,height:2.4,frequency:1.45}, // Weave across the formation.
    {width:9,height:3.2,frequency:.9}, // Wide, climbing turns.
    {width:4,height:1.8,frequency:.75}, // Heavy gunships strafe more slowly.
    {width:5.5,height:3.5,frequency:1.6}, // Corkscrew through the flight lane.
  ];
  let mode='hangar', paused=false, portrait=false, last=performance.now(), raf=0;
  let activeLoadout=null, loadoutStats=null, flightManeuver=config.maneuver, lastStarter='rapid';
  let selected='bullet', mods={}, stage=1, elapsed=0, stageElapsed=0, stageCombatElapsed=0, distance=0, speed=config.flight.speed;
  let score=0, kills=0, combo=0, comboTime=0, level=1, xp=0, xpNeed=6;
  let scoreGain=0,scoreGainUntil=0,scoreGainLabel='';
  let entitySequence=0,projectileSequence=0,pendingStage=false,cameraShake=0,measuredFps=0,victoryTime=0,victoryBurst=0,victoryOrigin=null;
  let player=null, enemies=[], shots=[], enemyShots=[], boss=null;
  let bossSpawned=false, bossDefeated=false, spawnClock=0, shotClock=0, missileClock=0, wave=0;
  let stats={mainShotsFired:0,mainDamage:0,missilesFired:0,missileDamage:0,perfectDodges:0};
  let noticeUntil=0,noticePriority=0;
  let visualTime=0,visualTravel=0;
  let coop=null;
  const taughtRoles=new Set();
  const enemyPool = [];
  const projectilePool = [];
  const effectPool = [];
  const boltGeometry = new THREE.CylinderGeometry(.1,.16,2.8,5).rotateX(Math.PI/2);
  const bombGeometry = new THREE.IcosahedronGeometry(.65, 0);
  const ringGeometry = new THREE.RingGeometry(.8, 1, 20);
  const targetRingGeometry=new THREE.RingGeometry(.98,1,48);
  const materials = {
    bullet:new THREE.MeshBasicMaterial({color:0x69ddff}),
    ice:new THREE.MeshBasicMaterial({color:0x74eeff}),
    hostile:new THREE.MeshBasicMaterial({color:0xff5276}),
    bomb:new THREE.MeshBasicMaterial({color:0xffa450}),
  };
  const bossBeams = config.laser.offsets.map(() => {
    const visual=createBossLaserVisual(THREE);
    scene.add(visual.root);
    return {mesh:visual.root,visual,origin:new THREE.Vector3(),direction:new THREE.Vector3(),target:new THREE.Vector3()};
  });

  const environment=createSpaceEnvironment({THREE,scene,quality,createBackdrop});
  const vfx=createCombatVFX({THREE,scene,quality});
  const compositor=createCinematicRenderer({THREE,renderer,quality});
  const hazards=createFlightHazards({THREE,scene,boundsX:config.flight.boundsX,boundsY:config.flight.boundsY});
  function applyQuality(value) {
    quality=resolveRenderQuality(value,matchMedia('(pointer:coarse)').matches);
    environment.setQuality(quality);vfx.setQuality(quality);compositor.setQuality(quality);resize();
    canvas.dataset.quality=quality;
  }
  addEventListener('thunder-quality',event=>{
    qualityPreference=event.detail?.quality||'auto';
    applyQuality(resolveRenderQuality(qualityPreference,matchMedia('(pointer:coarse)').matches));
    adaptiveQuality.reset(quality,automaticQuality());
  });
  addEventListener('thunder-motion',event=>{reducedMotion=Boolean(event.detail?.reduced);});

  function normalizeModel(model,size,enemy=false) {
    model.rotation.set(0,0,0);
    const orientation = new THREE.Group();
    // Authored hulls point +Z; generic geometry without canonical axes points +Y.
    const forwardZ=Boolean(model.userData.canonicalAxes);
    orientation.rotation.set(forwardZ?0:(enemy?Math.PI/2:-Math.PI/2),forwardZ&&!enemy?Math.PI:0,0);
    orientation.add(model);
    orientation.updateMatrixWorld(true);
    const bounds = new THREE.Box3().setFromObject(orientation);
    const dimensions = bounds.getSize(new THREE.Vector3());
    const center = bounds.getCenter(new THREE.Vector3());
    model.position.sub(center.applyQuaternion(orientation.quaternion.clone().invert()));
    const scale = size / Math.max(dimensions.x,dimensions.y,dimensions.z,1);
    orientation.scale.setScalar(scale);
    const root = new THREE.Group();
    root.add(orientation);
    root.userData.orientation = orientation;
    return root;
  }
  function sync(entity) {
    entity.mesh.position.copy(entity.position);
    if(entity.renderCorrection){
      entity.mesh.position.add(entity.renderCorrection);
      entity.mesh.position.x=clamp(entity.mesh.position.x,-config.flight.boundsX,config.flight.boundsX);
      entity.mesh.position.y=clamp(entity.mesh.position.y,-config.flight.boundsY,config.flight.boundsY);
    }
  }
  function hostilePorts(model) {
    const ports={bullet:[],bomb:[],laser:[],launch:[]};
    model.traverse(object=>{
      const kind=object.userData.weaponKind;
      if(object.name==='enemyMuzzle'&&ports[kind])ports[kind].push(object);
    });
    for(const list of Object.values(ports))list.sort((a,b)=>a.getWorldPosition(new THREE.Vector3()).x-b.getWorldPosition(new THREE.Vector3()).x);
    return ports;
  }
  function hostileOrigin(entity,kind,index,target) {
    const livePorts=list=>list?.filter(port=>!entity.parts||!port.userData.bossPart||port.userData.bossPart==='core'||entity.parts.some(part=>part.id===port.userData.bossPart&&part.active));
    const ports=livePorts(entity.ports?.[kind]?.length?entity.ports[kind]:kind==='bullet'?entity.ports?.laser:null);
    const port=ports?.[index%ports.length];
    if(port)return port.getWorldPosition(target);
    target.copy(entity.position);target.z+=entity.radius+(kind==='laser'?2:0);return target;
  }
  function acquireEnemy(kind) {
    let entity=enemyPool.find(item=>!item.active&&item.kind===kind);
    if(!entity) {
      const def=enemyDefs[kind];
      const raw=makeShip(def.ship,true,true,def.model);
      const mesh=normalizeModel(raw,def.size,true);
      const marker=new THREE.Mesh(new THREE.RingGeometry(def.radius*1.2,def.radius*1.2+.1,24),new THREE.MeshBasicMaterial({color:0xff5d7d,transparent:true,opacity:.4,depthWrite:false}));
      mesh.add(marker);
      entity={kind,mesh,marker,telegraph:createTelegraph(),ports:hostilePorts(raw),airframeName:raw.userData.airframeName||kind,airframeDesign:raw.userData.hostileAirframe?'hostile-v1':'legacy',position:new THREE.Vector3(),previous:new THREE.Vector3(),velocity:new THREE.Vector3(),motion:new THREE.Vector3(),attackTarget:new THREE.Vector3(),active:false};
      enemyPool.push(entity);
      scene.add(mesh);
    }
    const def=enemyDefs[kind];
    const health=def.hp*stages[stage-1].difficulty*(coop?.role==='host'?1.6:1);
    Object.assign(entity,{active:true,isBoss:false,hp:health,maxHp:health,radius:def.radius,shoot:1.4+Math.random(),slow:0,phase:Math.random()*6,age:0,hitFx:0,entry:null,carrierLaunch:null,attackState:'cruise',warningRemaining:0,attackLocked:false,recoveryRemaining:0});
    entity.missionId=`fighter-${++entitySequence}`;entity.telegraph.root.visible=false;entity.attackTarget.set(0,0,0);
    entity.mesh.visible=true;
    entity.mesh.rotation.set(0,0,0);
    entity.motion.set(0,0,0);
    return entity;
  }
  function releaseEnemy(entity) {
    entity.active=false;
    entity.mesh.visible=false;
    if(entity.telegraph)entity.telegraph.root.visible=false;
    if(entity.parts)for(const part of [...entity.parts,entity.core]){scene.remove(part.marker);part.marker.material.dispose();}
    if(entity.isBoss&&entity.telegraph) {
      scene.remove(entity.telegraph.root);entity.telegraph.line.geometry.dispose();
      for(const item of [entity.telegraph.charge,entity.telegraph.line,entity.telegraph.endpoint])item.material.dispose();
    }
    if(entity.isBoss) {scene.remove(entity.mesh);disposeProcedural(entity.mesh);}
  }
  function disposeProcedural(root) {
    const geometries=new Set(),materials=new Set();
    root.traverse(object=>{
      if(object.isMesh) {
        if(object.geometry)geometries.add(object.geometry);
        (Array.isArray(object.material)?object.material:[object.material]).forEach(material=>{if(material)materials.add(material);});
      }
    });
    geometries.forEach(geometry=>geometry.dispose());materials.forEach(material=>material.dispose());
  }
  function acquireProjectile(kind,hostile=false) {
    const poolKey=`${hostile?'hostile:':''}${kind}`;
    let entity=projectilePool.find(item=>!item.active&&item.poolKey===poolKey);
    if(!entity) {
      const visual=['missile','hostileMissile'].includes(kind)?createMissileVisual(THREE):null;
      const mesh=visual?.mesh||new THREE.Mesh(kind==='bomb'?bombGeometry:boltGeometry,materials[hostile?(kind==='bomb'?'bomb':'hostile'):kind]||materials.bullet);
      scene.add(mesh);
      entity={mesh,visual,poolKey,position:new THREE.Vector3(),previous:new THREE.Vector3(),velocity:new THREE.Vector3(),direction:new THREE.Vector3(),active:false};
      projectilePool.push(entity);
    }
    Object.assign(entity,{active:true,kind,hostile,netId:`shot-${++projectileSequence}`,age:0,target:null,launchPosition:null,slow:0,damage:0,fuse:2.3,committedAim:false});
    entity.mesh.visible=true;
    entity.mesh.scale.setScalar(kind==='bullet'&&!hostile?1.4:1);
    entity.mesh.rotation.set(0,0,0);
    return entity;
  }
  function releaseProjectile(entity) {entity.active=false;entity.mesh.visible=false;entity.visual?.setVisible(false);entity.target=null;}
  function burst(position,color=0xff7b70,size=3,duration=.45) {
    if(size>=2)vfx.burst(position,{color,size,duration,kind:size>=4?'explosion':'impact'});
    let effect=effectPool.find(item=>!item.active);
    if(!effect) {
      if(effectPool.length>=48) effect=effectPool.reduce((first,item)=>item.life<first.life?item:first);
      else {
        const material=new THREE.MeshBasicMaterial({color,transparent:true,opacity:1,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,depthWrite:false});
        const mesh=new THREE.Mesh(ringGeometry,material);
        scene.add(mesh);
        effect={mesh,position:new THREE.Vector3(),active:false};
        effectPool.push(effect);
      }
    }
    Object.assign(effect,{active:true,life:duration,duration,size});
    effect.position.copy(position);
    effect.mesh.material.color.set(color);
    effect.mesh.visible=true;
  }
  function missileExplosion(position,size=5) {
    burst(position,0xffa344,size,.65);
    burst(position,0xffefbe,size*.4,.25);
    audio.event('missileImpact');
  }
  function combatNotice(title,detail,tone='warning',duration=1.8,priority=1) {
    if(elapsed<noticeUntil&&priority<noticePriority)return;
    noticeUntil=elapsed+duration;noticePriority=priority;
    $('#combatNoticeTitle').textContent=title;$('#combatNoticeDetail').textContent=detail;
    $('#combatNotice').dataset.tone=tone;$('#combatNotice').classList.remove('hidden');
  }
  function createTelegraph() {
    const root=new THREE.Group();root.visible=false;scene.add(root);
    const charge=new THREE.Mesh(ringGeometry,new THREE.MeshBasicMaterial({color:0xffc46b,transparent:true,opacity:.8,depthWrite:false,side:THREE.DoubleSide}));
    const lineGeometry=new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(18),3));
    const line=new THREE.LineSegments(lineGeometry,new THREE.LineBasicMaterial({color:0xffc46b,transparent:true,opacity:.23,depthWrite:false}));
    const endpoint=new THREE.Mesh(ringGeometry,new THREE.MeshBasicMaterial({color:0xffc46b,transparent:true,opacity:.65,depthWrite:false,side:THREE.DoubleSide}));
    root.add(charge,line,endpoint);return {root,charge,line,endpoint};
  }
  function drawTelegraph(visual,origin,target,progress,color,locked,count=1) {
    visual.root.visible=true;visual.charge.position.copy(origin);visual.charge.quaternion.copy(camera.quaternion);
    visual.charge.scale.setScalar(1.8+progress*1.6);visual.charge.material.color.setHex(color);
    visual.charge.material.opacity=.45+progress*.5;
    const position=visual.line.geometry.attributes.position;
    const ray=new THREE.Vector3().subVectors(target,origin);
    for(let i=0;i<count;i++) {
      const end=ray.clone().applyAxisAngle(up,(i-(count-1)/2)*.1).add(origin);
      position.setXYZ(i*2,origin.x,origin.y,origin.z);position.setXYZ(i*2+1,end.x,end.y,end.z);
    }
    visual.line.geometry.setDrawRange(0,count*2);
    position.needsUpdate=true;visual.line.geometry.computeBoundingSphere();
    visual.line.material.color.setHex(color);visual.line.material.opacity=locked?.42:.18;
    visual.endpoint.position.copy(target);visual.endpoint.position.z-=1;
    visual.endpoint.scale.setScalar(1.5);visual.endpoint.material.color.setHex(color);
    visual.endpoint.material.opacity=locked?.85:.3;
  }
  function clearCombat() {
    visualTime=visualTravel=0;
    vfx.clear();
    enemies.forEach(releaseEnemy);
    [...shots,...enemyShots].forEach(releaseProjectile);
    effectPool.forEach(effect=>{effect.active=false;effect.mesh.visible=false;});
    enemies=[];shots=[];enemyShots=[];boss=null;
    aimTarget=missileTarget=null;hitConfirmUntil=missileFlashUntil=0;
    scoreGain=scoreGainUntil=0;scoreGainLabel='';
    bossBeams.forEach(item=>item.mesh.visible=false);
    if(coop)for(const actor of coop.actors)if(actor!==player){scene.remove(actor.mesh);disposeProcedural(actor.mesh);}
    if(player) {scene.remove(player.mesh);disposeProcedural(player.mesh);player=null;}
    $('#bossHud').style.display='none';
    $('#combatNotice').classList.add('hidden');$('#counterStatus').classList.add('hidden');
    $('#flightReticle').classList.remove('counter-ready');$('#rollButton').classList.remove('perfect-ready');
    noticeUntil=noticePriority=0;taughtRoles.clear();pendingStage=false;cameraShake=0;victoryTime=0;victoryOrigin=null;hazards.reset();
    app.classList.remove('hit-flash');
    clearInput();
  }
  function active() {return mode==='playing'&&!paused&&(coop||!portrait&&document.visibilityState==='visible');}
  function clearInput() {
    keys.clear();input.pointer=null;input.boost=false;input.boostExhausted=false;input.x=input.y=0;
    resetSteeringPad();
    setBoostActive(false);
    if(player) {player.target.copy(coop?.role==='guest'?player.mesh.position:player.position);player.boosting=false;}
  }
  function resetSteeringPad() {
    const pad=$('#steeringPad');pad.classList.remove('active');pad.style.removeProperty('left');pad.style.removeProperty('top');
    $('#steeringKnob').style.removeProperty('transform');
  }
  function resize() {
    const rect=app.getBoundingClientRect();
    renderer.setPixelRatio(getRenderPixelRatio({quality,devicePixelRatio:devicePixelRatio||1,width:rect.width,height:rect.height,maxTextureSize:renderer.capabilities?.maxTextureSize}));
    renderer.setSize(Math.max(1,rect.width),Math.max(1,rect.height),false);
    compositor.setSize(Math.max(1,rect.width),Math.max(1,rect.height));
    canvas.dataset.quality=quality;
    camera.aspect=rect.width/Math.max(1,rect.height);
    camera.updateProjectionMatrix();
    const wasPortrait=portrait;
    portrait=innerWidth<innerHeight;
    if(wasPortrait!==portrait) {clearInput();last=performance.now();if(portrait&&mode==='playing')pauseGame();}
    resizeHangar();
    if(player) {updateCamera(1,true);updateHUD();compositor.render(scene,camera);}
  }
  addEventListener('resize',resize);
  resize();

  function start(plane,starter) {
    if(coop)stopCoop('开始单人作战',false);
    audio.unlock();audio.stopMusic();
    clearCombat();audio.setScene?.('battle');
    resetUpgradeCopy();
    selected=plane;
    activeLoadout=starter&&typeof starter==='object'?normalizeLoadout(plane,starter):null;
    lastStarter=activeLoadout?{...activeLoadout}:starter;
    loadoutStats=activeLoadout?getLoadoutStats(config,plane,activeLoadout):null;
    flightManeuver=loadoutStats?{...config.maneuver,maxEnergy:loadoutStats.maxEnergy,recovery:loadoutStats.recovery,boostDrain:loadoutStats.boostDrain}:config.maneuver;
    mods=activeLoadout?{...(loadoutStats.missileCount?{missilePod:1}:{})}:starter?{[starter]:1}:{};
    mode='playing';setMode(mode);paused=false;testAutopilot=false;testWaveSuppressed=false;
    adaptiveQuality.reset(quality,automaticQuality());measuredFps=0;
    audio.startMusic();
    stage=1;elapsed=stageElapsed=stageCombatElapsed=distance=score=kills=combo=comboTime=wave=0;
    level=1;xp=0;xpNeed=6;mission.reset();hazards.reset(1);environment.setSector(1);shotClock=0;missileClock=.6;spawnClock=.8;
    stats={mainShotsFired:0,mainDamage:0,missilesFired:0,missileDamage:0,perfectDodges:0};
    bossSpawned=bossDefeated=false;speed=config.flight.speed;
    camera.fov=config.camera.fov;camera.updateProjectionMatrix();
    const model=makeShip(plane,false,true);
    batchCombatAirframe(THREE,model);
    // Fit the hull before attaching modules so weapon size cannot move or shrink it.
    const mesh=normalizeModel(model,6);
    if(activeLoadout)decoratePlayer?.(model,plane,{...activeLoadout});
    scene.add(mesh);
    const maxHp=loadoutStats?.hp??config.airframes[plane].maxHp;
    player={mesh,model,mainPorts:[],missilePorts:[],position:new THREE.Vector3(0,0,0),previous:new THREE.Vector3(),motion:new THREE.Vector3(),target:new THREE.Vector3(),direction:forward.clone(),hp:maxHp,maxHp,radius:1.25,hit:0,shield:loadoutStats?.maxShield??config.shield?.max??20,maxShield:loadoutStats?.maxShield??config.shield?.max??20,shieldRecovery:loadoutStats?.shieldRecovery??config.shield?.recovery??15,shieldDelay:loadoutStats?.shieldDelay??config.shield?.delay??4,lastDamage:-100,maxEnergy:flightManeuver.maxEnergy,energy:flightManeuver.maxEnergy,roll:0,rollCooldown:0,rollPerfectUsed:false,perfectDodges:0,counterUntil:0,bank:0,boosting:false};
    refreshWeaponPorts();
    document.querySelectorAll('.modal').forEach(modal=>modal.classList.add('hidden'));
    $('#hangar').classList.add('hidden');$('.topbar').classList.add('hidden');
    app.classList.remove('hangar-mode');app.classList.add('combat-mode');
    canvas.style.display='block';$('#hud').style.display='block';
    vfx.attachPlayer(mesh,{size:6});
    combatNotice(touchInput?'左侧拖动 · 点按翻滚':'WASD 或鼠标拖动 · 空格翻滚','对准敌机自动开火','intro',4,1);
    updateCamera(1,true);sync(player);updateHUD();compositor.render(scene,camera);
    last=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(loop);
  }
  // Only the room owner simulates the battle. Peers submit intent, never hits,
  // health, score or world state. Every packet is scoped to one room run.
  function startCoop(options) {
    const {role,localId,hostId,players,send}=options||{};
    if(!['host','guest'].includes(role)||typeof send!=='function'||!Array.isArray(players)||players.length!==2||
      new Set(players.map(item=>item.id)).size!==2||!players.some(item=>item.id===localId)||!players.some(item=>item.id===hostId)||
      (role==='host')!==(localId===hostId))throw new Error('双人作战需要两位不同玩家和有效房主。');
    const definitions=players.map(item=>({...item,plane:planeDefs[item.plane]?item.plane:'bullet',loadout:normalizeLoadout(planeDefs[item.plane]?item.plane:'bullet',item.loadout)}));
    const mine=definitions.find(item=>item.id===localId);
    if(coop)stopCoop('重新组队',false);
    start(mine.plane,mine.loadout);
    mods={}; // Equipment and earned upgrades belong to their own aircraft.
    Object.assign(player,{id:mine.id,pilotName:String(mine.name||'飞行员').slice(0,24),plane:mine.plane,loadout:activeLoadout,loadoutStats,flightManeuver,shotClock,missileClock,mods,netBoost:false,hazardHits:new Set()});
    coop={role,localId,hostId,send,runId:String(options.runId||'coop'),actors:[player],local:player,clock:0,inputClock:0,seq:0,lastSeq:-1,inputSeq:0,lastInputSeq:-1,remoteRoll:0,lastRemoteRoll:0,remoteInputAt:performance.now(),worldMission:null,upgrade:false,upgradeRevision:0,upgradeState:null,pendingChoice:null,choiceClock:0,upgradeUiKey:'',endSent:false};
    coop.timeline=role==='guest'?createCoopPresentation():null;coop.pendingWorld=null;
    coop.projectileVisuals=new Map();coop.projectileRows=new Map();coop.retiredEnemies=new Map();
    coop.network={receivedWorlds:0,appliedWorlds:0,coalescedWorlds:0,maxWorldAppliesPerFrame:0,lastAppliedSeq:-1,projectileVisualCreates:0};
    const other=definitions.find(item=>item.id!==localId),otherStats=getLoadoutStats(config,other.plane,other.loadout);
    const model=makeShip(other.plane,false,true);batchCombatAirframe(THREE,model);
    const mesh=normalizeModel(model,6);decoratePlayer?.(model,other.plane,other.loadout);scene.add(mesh);
    const actor={...player,id:other.id,pilotName:String(other.name||'僚机').slice(0,24),plane:other.plane,loadout:other.loadout,loadoutStats:otherStats,
      flightManeuver:{...config.maneuver,maxEnergy:otherStats.maxEnergy,recovery:otherStats.recovery,boostDrain:otherStats.boostDrain},mesh,model,mainPorts:[],missilePorts:[],
      position:new THREE.Vector3(),previous:new THREE.Vector3(),motion:new THREE.Vector3(),target:new THREE.Vector3(),direction:forward.clone(),hp:otherStats.hp,maxHp:otherStats.hp,
      shield:otherStats.maxShield,maxShield:otherStats.maxShield,shieldRecovery:otherStats.shieldRecovery,shieldDelay:otherStats.shieldDelay,energy:otherStats.maxEnergy,maxEnergy:otherStats.maxEnergy,
      shotClock:0,missileClock:.6,mods:{},netBoost:false,hazardHits:new Set()};
    coop.actors.push(actor);useActor(actor,refreshWeaponPorts);
    const order=definitions.map(item=>item.id);for(const item of coop.actors){item.position.x=item.target.x=order.indexOf(item.id)?5:-5;item.previous.copy(item.position);if(role==='guest')item.renderCorrection=new THREE.Vector3();sync(item);}
    $('#again').textContent='返回联机大厅';
    combatNotice('双人共享得分 · 航段补给复飞',touchInput?'左侧拖动 · 点按翻滚':'WASD 或鼠标拖动 · 空格翻滚','intro',5,1);
    updateCamera(1,true);updateHUD();
    if(role==='host')publishCoop();
  }
  function useActor(actor,action) {
    if(actor===player)return action();
    if(coop&&player===coop.local){player.shotClock=shotClock;player.missileClock=missileClock;}
    const saved={player,selected,activeLoadout,loadoutStats,flightManeuver,mods,shotClock,missileClock,aimTarget,missileTarget,aim:aimDirection.clone()};
    player=actor;selected=actor.plane;activeLoadout=actor.loadout;loadoutStats=actor.loadoutStats;flightManeuver=actor.flightManeuver;mods=actor.mods;shotClock=actor.shotClock;missileClock=actor.missileClock;aimTarget=null;missileTarget=null;
    try{return action();}finally{
      actor.shotClock=shotClock;actor.missileClock=missileClock;
      ({player,selected,activeLoadout,loadoutStats,flightManeuver,mods,shotClock,missileClock,aimTarget,missileTarget}=saved);aimDirection.copy(saved.aim);
    }
  }
  function aliveActors(){return coop?coop.actors.filter(actor=>actor.hp>0):[player];}
  function enemyAim(entity) {
    const actors=aliveActors();
    return actors.length?actors[(Number(String(entity?.missionId||'').split('-').at(-1))||0)%actors.length]:player;
  }
  function stopCoop(reason='联机作战已结束',notify=true) {
    if(!coop)return;
    for(const enemy of coop.retiredEnemies.values())releaseEnemy(enemy);
    coop.timeline?.reset();
    for(const actor of coop.actors)if(actor!==player){scene.remove(actor.mesh);disposeProcedural(actor.mesh);}
    coop=null;resetUpgradeCopy();$('#again').textContent='再次出击';$('#quit').textContent='返回机库';$('#pauseModal h2').textContent='战斗暂停';$('#pauseModal .sub').textContent='航线已保持，随时返回战场';toHangar();
    if(notify)onCoopExit(reason);
  }
  const rounded=value=>Math.round(value*100)/100;
  const netVector=value=>value.toArray().map(rounded);
  function coopSnapshot() {
    const actors=coop.actors.map(actor=>[actor.id,...netVector(actor.position),rounded(actor.hp),actor.maxHp,rounded(actor.shield),actor.maxShield,rounded(actor.energy),rounded(actor.roll),rounded(actor.bank),...netVector(actor.direction),rounded(Math.max(0,actor.hit-elapsed)),rounded(actor.rollCooldown),rounded(actor===player?shotClock:actor.shotClock),rounded(actor===player?missileClock:actor.missileClock)]);
    const hostiles=enemies.filter(enemy=>enemy.active).map(enemy=>[enemy.missionId,enemy.isBoss?enemy.type:enemy.kind,enemy.isBoss?1:0,...netVector(enemy.position),...enemy.mesh.rotation.toArray().slice(0,3).map(rounded),rounded(Math.max(0,enemy.hp)),enemy.maxHp,enemy.mesh.visible?1:0,
      enemy.attackState||'',rounded(enemy.warningRemaining||0),...netVector(enemy.attackTarget||enemy.position),enemy.coreOpen?1:0,
      enemy.parts?.map(part=>[part.id,rounded(part.hp),part.active?1:0,rounded(part.lastDamage??-100)])||[],enemy.entrance?.phase||'',enemy.bossAttackState||'',enemy.attackSide||'',enemy.laserState||'',rounded(enemy.laserTimer||0)]);
    // IDs survive pooling until this projectile despawns; remote trails and
    // interpolation must never restart merely because a snapshot arrived.
    const projectiles=[...shots,...enemyShots].filter(item=>item.active).slice(0,180).map(item=>[item.kind,item.hostile?1:0,...netVector(item.position),...netVector(item.direction),...netVector(item.velocity),item.committedAim?1:0,item.netId]);
    return {kind:'world',runId:coop.runId,seq:++coop.seq,t:rounded(elapsed),stage,d:rounded(distance),speed:rounded(speed),score,kills,level,wave,mods:{...coop.local.mods},actorMods:coop.actors.map(actor=>({id:actor.id,mods:{...actor.mods}})),stats:{...stats},mission:mission.snapshot(),p:actors,e:hostiles,s:projectiles,
      hazard:rounded(hazards.state.age),paused:paused?1:0,upgrade:coop.upgrade?1:0,upgradeState:coop.upgradeState?{revision:coop.upgradeState.revision,stage:coop.upgradeState.stage,players:coop.upgradeState.players.map(pilot=>({...pilot,offers:[...pilot.offers]}))}:null,result:mode==='result'?($('#resultEyebrow').textContent==='MISSION COMPLETE'?'win':'lose'):'',
      beams:bossBeams.filter(item=>item.mesh.visible).map(item=>[...netVector(item.origin),...netVector(item.target)])};
  }
  function publishCoop() {if(coop?.role==='host')coop.send(coopSnapshot());}
  function receiveCoop(senderId,data) {
    if(!coop||!data||data.runId!==coop.runId||typeof data.kind!=='string')return;
    if(coop.role==='host') {
      if(senderId===coop.localId||!coop.actors.some(actor=>actor.id===senderId))return;
      if(data.kind==='upgrade-choice'){acceptCoopUpgrade(senderId,data);return;}
      if(data.kind!=='input'||!Number.isSafeInteger(data.seq)||data.seq<=coop.lastInputSeq)return;
      if(!Array.isArray(data.target)||data.target.length!==2||!data.target.every(Number.isFinite)||!Number.isSafeInteger(data.roll)||data.roll<0)return;
      coop.lastInputSeq=data.seq;coop.remoteInputAt=performance.now();
      const actor=coop.actors.find(item=>item.id===senderId);actor.target.set(clamp(data.target[0],-config.flight.boundsX,config.flight.boundsX),clamp(data.target[1],-config.flight.boundsY,config.flight.boundsY),0);actor.netBoost=data.boost===true;
      if(data.roll>coop.lastRemoteRoll&&actor.hp>0)useActor(actor,roll);
      coop.lastRemoteRoll=data.roll;return;
    }
    if(senderId!==coop.hostId||data.kind!=='world'||!validCoopWorld(data)||data.seq<=coop.lastSeq)return;
    coop.lastSeq=data.seq;coop.network.receivedWorlds++;
    coop.timeline.push(data,performance.now()/1000);
    if(coop.pendingWorld)coop.network.coalescedWorlds++;
    coop.pendingWorld=data;
  }
  function validMods(value) {
    return value&&typeof value==='object'&&!Array.isArray(value)&&Object.entries(value).every(([id,count])=>upgrades[id]&&Number.isInteger(count)&&count>=0&&count<=upgrades[id].max);
  }
  function validUpgradeState(value,currentStage) {
    return value&&Number.isSafeInteger(value.revision)&&value.revision>0&&value.stage===currentStage&&Array.isArray(value.players)&&value.players.length===2&&new Set(value.players.map(pilot=>pilot?.id)).size===2&&value.players.every(pilot=>pilot&&typeof pilot==='object'&&coop.actors.some(actor=>actor.id===pilot.id)&&Array.isArray(pilot.offers)&&pilot.offers.length<=3&&new Set(pilot.offers).size===pilot.offers.length&&pilot.offers.every(id=>typeof id==='string'&&upgrades[id])&&(pilot.selected===null||pilot.offers.includes(pilot.selected)||pilot.selected===''&&!pilot.offers.length));
  }
  function validCoopWorld(data) {
    return Number.isSafeInteger(data.seq)&&Number.isFinite(data.t)&&data.t>=0&&Number.isInteger(data.stage)&&data.stage>=1&&data.stage<=stages.length&&
      Number.isFinite(data.d)&&Number.isFinite(data.speed)&&Number.isFinite(data.score)&&Number.isFinite(data.kills)&&Number.isFinite(data.level)&&
      Array.isArray(data.p)&&data.p.length===2&&new Set(data.p.map(row=>row?.[0])).size===2&&data.p.every(row=>Array.isArray(row)&&coop.actors.some(actor=>actor.id===row[0])&&row.length===18&&row.slice(1).every(Number.isFinite))&&
      Array.isArray(data.e)&&data.e.length<=40&&data.e.every(row=>Array.isArray(row)&&row.length===24&&typeof row[0]==='string'&&['single','multi','cannon','cannons','carrier','mothership','laser'].includes(row[1])&&row.slice(2,12).every(Number.isFinite)&&row.slice(13,18).every(Number.isFinite)&&Number.isFinite(row[23])&&Array.isArray(row[18])&&row[18].length<=4&&row[18].every(part=>Array.isArray(part)&&part.length===4&&typeof part[0]==='string'&&Number.isFinite(part[1])&&[0,1].includes(part[2])&&Number.isFinite(part[3])))&&
      Array.isArray(data.s)&&data.s.length<=180&&new Set(data.s.map(row=>row?.[12])).size===data.s.length&&data.s.every(row=>Array.isArray(row)&&row.length===13&&['bullet','ice','missile','hostileMissile','bomb'].includes(row[0])&&row.slice(1,12).every(Number.isFinite)&&typeof row[12]==='string'&&row[12].length>0&&row[12].length<=64)&&
      data.mission&&Array.isArray(data.mission.objectives)&&data.mission.objectives.length<=8&&data.mission.objectives.every(item=>typeof item.id==='string'&&typeof item.label==='string'&&Number.isFinite(item.current)&&Number.isFinite(item.target))&&
      validMods(data.mods)&&Array.isArray(data.actorMods)&&data.actorMods.length===2&&new Set(data.actorMods.map(item=>item?.id)).size===2&&data.actorMods.every(item=>item&&typeof item==='object'&&coop.actors.some(actor=>actor.id===item.id)&&validMods(item.mods))&&
      (data.upgrade?validUpgradeState(data.upgradeState,data.stage):data.upgradeState===null)&&
      data.stats&&Object.keys(stats).every(key=>Number.isFinite(data.stats[key])&&data.stats[key]>=0)&&
      Number.isFinite(data.hazard)&&Array.isArray(data.beams)&&data.beams.length<=bossBeams.length&&data.beams.every(row=>Array.isArray(row)&&row.length===6&&row.every(Number.isFinite));
  }
  function applyCoopWorld(data) {
    coop.network.appliedWorlds++;coop.network.lastAppliedSeq=data.seq;
    const changedStage=stage!==data.stage;
    let resetCamera=false;
    elapsed=data.t;stage=data.stage;stageElapsed=data.mission.elapsed;distance=data.d;speed=data.speed;score=data.score;kills=data.kills;level=data.level;wave=data.wave;stats={...data.stats};coop.worldMission=data.mission;
    for(const actor of coop.actors){
      const next=data.actorMods.find(item=>item.id===actor.id).mods,changedMissiles=actor.mods.missilePod!==next.missilePod||actor.mods.multiMissile!==next.multiMissile;
      actor.mods={...next};actor.shieldRecovery=(actor.loadoutStats?.shieldRecovery??config.shield?.recovery??15)*(1+(actor.mods.shield||0)*.1);
      if(actor===player)mods=actor.mods;
      if(changedMissiles)useActor(actor,refreshRuntimeEquipment);
    }
    if(changedStage){hazards.reset(stage);environment.setSector(stage);}
    for(const row of data.p){
      const actor=coop.actors.find(item=>item.id===row[0]),wasAlive=actor.hp>0;
      actor.previous.copy(actor.position);actor.position.fromArray(row,1);
      const reset=changedStage||wasAlive!==(row[4]>0)||actor.previous.distanceToSquared(actor.position)>144;
      // Keep the server position for game state while preserving the displayed
      // pose. Subsequent render frames absorb this error instead of jumping at
      // the 10 Hz snapshot rate. New spawns and teleports start without history.
      if(reset){actor.renderCorrection.set(0,0,0);actor.target.copy(actor.position);if(actor===player)resetCamera=true;}
      else actor.renderCorrection.copy(actor.mesh.position).sub(actor.position);
      actor.hp=row[4];actor.maxHp=row[5];actor.shield=row[6];actor.maxShield=row[7];actor.energy=row[8];actor.roll=row[9];actor.bank=row[10];actor.direction.fromArray(row,11);actor.hit=elapsed+row[14];actor.rollCooldown=row[15];actor.mesh.visible=actor.hp>0;actor.mesh.quaternion.setFromUnitVectors(forward,actor.direction);actor.mesh.rotateZ(actor.bank+(actor.roll>0?(1-actor.roll/config.maneuver.rollDuration)*Math.PI*2:0));sync(actor);
    }
    for(const row of data.p){const actor=coop.actors.find(item=>item.id===row[0]);actor.shotClock=row[16];actor.missileClock=row[17];if(actor===player){if(row[17]>missileClock+.5){missileFlashUntil=elapsed+.32;audio.event('missile');}shotClock=row[16];missileClock=row[17];}}
    const retained=new Set(data.e.map(row=>row[0]));
    if(changedStage){for(const enemy of coop.retiredEnemies.values())releaseEnemy(enemy);coop.retiredEnemies.clear();}
    for(const enemy of enemies)if(!retained.has(enemy.missionId)){
      if(changedStage)releaseEnemy(enemy);
      else {enemy.telegraph&&(enemy.telegraph.root.visible=false);coop.retiredEnemies.set(enemy.missionId,enemy);}
    }
    enemies=enemies.filter(enemy=>retained.has(enemy.missionId));boss=enemies.find(enemy=>enemy.isBoss)||null;
    for(const row of data.e){
      let enemy=enemies.find(item=>item.missionId===row[0]);
      if(!enemy&&coop.retiredEnemies.has(row[0])){enemy=coop.retiredEnemies.get(row[0]);coop.retiredEnemies.delete(row[0]);enemies.push(enemy);}
      const existed=Boolean(enemy);
      if(!enemy){if(row[2]){spawnBoss(row[1],false);enemy=boss;}else{enemy=acquireEnemy(row[1]);enemies.push(enemy);}enemy.missionId=row[0];}
      enemy.position.fromArray(row,3);enemy.previous.copy(enemy.position);if(!existed)enemy.mesh.position.copy(enemy.position);enemy.mesh.rotation.set(row[6],row[7],row[8]);enemy.hp=row[9];enemy.maxHp=row[10];enemy.mesh.visible=!!row[11];enemy.attackState=row[12];enemy.warningRemaining=row[13];(enemy.attackTarget??=new THREE.Vector3()).fromArray(row,14);enemy.coreOpen=!!row[17];
      if(enemy.isBoss){boss=enemy;enemy.entrance=row[19]&&row[19]!=='ready'?{phase:row[19],progress:0,elapsed:0,duration:config.bossEntry.duration,origin:enemy.position.clone(),target:enemy.position.clone()}:null;enemy.bossAttackState=row[20];enemy.attackSide=row[21];enemy.laserState=row[22];enemy.laserTimer=row[23];for(const part of enemy.parts||[]){const state=row[18].find(item=>item[0]===part.id);if(state){part.hp=state[1];part.active=!!state[2];part.lastDamage=state[3];part.mesh.visible=part.active;}}if(enemy.parts)syncBossParts(enemy,0);}
      if(enemy.telegraph){const warning=enemy.isBoss?enemy.bossAttackState==='warning':enemy.attackState==='warning';enemy.telegraph.root.visible=warning&&enemy.mesh.visible;if(warning){hostileOrigin(enemy,'bullet',0,scratch);drawTelegraph(enemy.telegraph,scratch,enemy.attackTarget,.7,0xffb454,false,1);}}
    }
    coop.projectileRows=new Map(data.s.map(row=>[row[12],row]));
    bossBeams.forEach((item,index)=>{const row=data.beams[index];item.mesh.visible=!!row;if(row){item.origin.fromArray(row);item.target.fromArray(row,3);item.direction.subVectors(item.target,item.origin).normalize();item.visual.update({origin:item.origin,direction:item.direction,length:config.laser.length,radius:config.laser.radius,phase:boss?.laserState||'warning',time:elapsed,progress:.5});}});
    $('#bossHud').style.display=boss?'block':'none';
    if(data.hazard>hazards.state.age)hazards.update(data.hazard-hazards.state.age,{stageElapsed:8,player:{position:new THREE.Vector3(1000,1000,0),radius:0},camera});
    coop.upgrade=!!data.upgrade;paused=!!data.paused;coop.upgradeState=data.upgradeState;
    if(coop.pendingChoice&&(!coop.upgradeState||coop.pendingChoice.revision!==coop.upgradeState.revision||coop.upgradeState.players.find(pilot=>pilot.id===coop.localId)?.selected!==null))coop.pendingChoice=null;
    renderCoopUpgrade();
    if(data.result&&mode!=='result')endGame(data.result==='win');
    if(resetCamera)updateCamera(0,true);
    updateHUD();
  }
  function updateGuestPresentation(dt,now) {
    const presentation=coop.timeline.sample(now);coop.presentation=presentation;
    for(const [id,pose]of presentation.enemies)if(pose.visible&&!enemies.some(enemy=>enemy.missionId===id)&&!coop.retiredEnemies.has(id)&&!pose.row[2]){
      // A short-lived fighter can exist entirely in a coalesced intermediate
      // snapshot. It still needs its buffered visual, without running its AI.
      const enemy=acquireEnemy(pose.row[1]);enemy.missionId=id;enemy.position.fromArray(pose.row,3);enemy.hp=pose.row[9];enemy.maxHp=pose.row[10];coop.retiredEnemies.set(id,enemy);
    }
    for(const enemy of [...enemies,...coop.retiredEnemies.values()]){
      const pose=presentation.enemies.get(enemy.missionId);
      if(!pose){enemy.mesh.visible=false;continue;}
      enemy.mesh.visible=pose.visible;enemy.mesh.position.fromArray(pose.position);enemy.mesh.rotation.fromArray(pose.rotation);
      if(enemy.parts)syncBossParts(enemy,0);
    }
    for(const [id,enemy]of coop.retiredEnemies)if(!presentation.enemies.has(id)){releaseEnemy(enemy);coop.retiredEnemies.delete(id);}
    // A remote teammate is buffered; local steering remains immediate and uses
    // its independent input target plus the small authoritative correction.
    for(const actor of coop.actors)if(actor!==player){
      const pose=presentation.players.get(actor.id);if(!pose)continue;
      actor.mesh.visible=pose.visible;actor.mesh.position.fromArray(pose.position);
      scratch.fromArray(pose.direction);actor.mesh.quaternion.setFromUnitVectors(forward,scratch);
      actor.mesh.rotateZ(pose.bank+(pose.roll>0?(1-pose.roll/config.maneuver.rollDuration)*Math.PI*2:0));
    }
    for(const [id,item]of coop.projectileVisuals)if(!presentation.projectiles.has(id)){releaseProjectile(item);coop.projectileVisuals.delete(id);}
    shots=[];enemyShots=[];
    for(const [id,pose]of presentation.projectiles){
      const row=coop.projectileRows.get(id)||pose.row;let item=coop.projectileVisuals.get(id);
      if(!item){item=acquireProjectile(row[0],!!row[1]);item.netId=id;coop.projectileVisuals.set(id,item);coop.network.projectileVisualCreates++;item.position.fromArray(row,2);item.direction.fromArray(pose.direction);item.visual?.reset(new THREE.Vector3().fromArray(pose.position),item.direction);}
      item.position.fromArray(row,2);item.direction.fromArray(pose.direction);item.velocity.fromArray(row,8);item.committedAim=!!row[11];
      item.mesh.visible=pose.visible;item.mesh.position.fromArray(pose.position);item.mesh.quaternion.setFromUnitVectors(forward,item.direction);
      item.visual?.update(item.mesh.position,item.direction,presentation.time,dt,speed*dt);
      (item.hostile?enemyShots:shots).push(item);
    }
  }
  function refreshWeaponPorts() {
    player.mainPorts=[];player.missilePorts=[];
    player.model.traverse(object=>{if(object.userData.mainMuzzle)player.mainPorts.push(object);if(object.userData.missileMuzzle)player.missilePorts.push(object);});
  }
  function refreshRuntimeEquipment() {
    if(!player||!activeLoadout||!decoratePlayer)return;
    const missileCount=(mods.missilePod||coop&&loadoutStats.missileCount)?Math.max(1,loadoutStats.missileCount)+(mods.multiMissile||0):0;
    const visualLoadout={...activeLoadout,missile:missileCount>1?'swarm':missileCount?'tracking':'none'};
    // Rebuild only owned attachments; the normalized hull and persistent fitting stay unchanged.
    decoratePlayer(player.model,selected,visualLoadout);
    refreshWeaponPorts();
  }
  function toHangar() {
    if(coop){stopCoop('已返回联机大厅');return;}
    mode='hangar';setMode(mode);paused=false;cancelAnimationFrame(raf);clearCombat();
    canvas.style.display='none';$('#hud').style.display='none';
    app.classList.remove('combat-mode');app.classList.add('hangar-mode');
    $('#hangar').classList.remove('hidden');$('.topbar').classList.remove('hidden');
    document.querySelectorAll('.modal').forEach(modal=>modal.classList.add('hidden'));
    resizeHangar();audio.setScene?.('hangar');audio.startMusic();
    if(testOutput)testOutput.textContent=JSON.stringify(snapshot());
  }
  function loop(now) {
    if(mode!=='playing')return;
    const frameTime=Math.max(0,(now-last)/1000);
    let remaining=Math.min(frameTime,.15);last=now;
    if(coop?.role==='guest'&&coop.pendingWorld){
      const world=coop.pendingWorld;coop.pendingWorld=null;
      coop.network.maxWorldAppliesPerFrame=Math.max(coop.network.maxWorldAppliesPerFrame,1);applyCoopWorld(world);
      if(mode!=='playing')return;
    }
    if(!paused&&!portrait&&document.visibilityState==='visible'){
      const nextQuality=adaptiveQuality.sample(frameTime);
      measuredFps=adaptiveQuality.fps;
      if(qualityPreference==='auto'&&nextQuality)applyQuality(nextQuality);
    }
    if(coop?.role==='guest') {
      const dt=Math.min(frameTime,.1);
      if(mode==='playing'){
        for(const actor of coop.actors){actor.renderCorrection.multiplyScalar(Math.exp(-dt*12));if(actor.renderCorrection.lengthSq()<1e-8)actor.renderCorrection.set(0,0,0);sync(actor);}
        if(!paused&&player.hp>0&&!portrait&&document.visibilityState==='visible'){updatePlayer(dt);updateAim();shotClock=Math.max(0,shotClock-dt);missileClock=Math.max(0,missileClock-dt);}
        updateGuestPresentation(dt,now/1000);
        retryCoopChoice(dt);coop.inputClock+=dt;
        if(coop.inputClock>=.05){coop.inputClock%=.05;coop.send({kind:'input',runId:coop.runId,seq:++coop.inputSeq,target:[rounded(player.target.x),rounded(player.target.y)],boost:!portrait&&document.visibilityState==='visible'&&(input.boost||keys.has('ShiftLeft')||keys.has('ShiftRight')),roll:coop.remoteRoll});}
        visualTime+=dt;visualTravel+=speed*dt;updateCamera(dt);updatePresentation();compositor.render(scene,camera);
      }
    } else if(active()) {
      // Ignore floating-point dust rather than derive aim velocity from a near-zero step.
      while(remaining>1e-8&&active()) {const dt=Math.min(remaining,1/60);update(dt);remaining-=dt;}
      updatePresentation();
      compositor.render(scene,camera);
    }
    if(coop?.role==='host'){coop.clock+=Math.min(frameTime,.15);if(coop.clock>=.1){coop.clock%=.1;publishCoop();}}
    if(mode==='playing')raf=requestAnimationFrame(loop);
  }
  function update(dt) {
    if(victoryTime>0){
      victoryTime=Math.max(0,victoryTime-dt);victoryBurst-=dt;
      if(victoryBurst<=0){victoryBurst=.16;const point=victoryOrigin.clone().add(new THREE.Vector3(Math.sin(victoryTime*18)*20,Math.cos(victoryTime*13)*8,Math.sin(victoryTime*9)*7));vfx.burst(point,{color:0xff8c39,size:5+victoryTime*2,duration:.9,kind:'explosion'});audio.event('explode');}
      visualTime+=dt;visualTravel+=20*dt;cameraShake=reducedMotion?0:.4;updateCamera(dt);
      if(victoryTime===0)endGame(true);return;
    }
    if(testAutopilot) {
      const needsFighters=mission.snapshot().objectives.some(unfinishedFighterObjective);
      const targets=weaponTargets().filter(target=>target.id!=='core'||target.owner.coreOpen);
      const objectiveTargets=boss?.parts&&!needsFighters?targets.filter(target=>target.owner===boss):targets.filter(target=>!target.isBossPart&&!target.isBoss);
      const target=(objectiveTargets.length?objectiveTargets:targets).sort((a,b)=>player.position.distanceToSquared(a.position)-player.position.distanceToSquared(b.position))[0];
      if(target)player.target.set(clamp(target.position.x,-config.flight.boundsX,config.flight.boundsX),clamp(target.position.y,-config.flight.boundsY,config.flight.boundsY),0);
    }
    elapsed+=dt;stageElapsed+=dt;
    const needsFighters=mission.update(dt).objectives.some(unfinishedFighterObjective);
    if(comboTime>0) {comboTime-=dt;if(comboTime<=0)combo=0;}
    const hazardAge=hazards.state.age;
    if(player.hp>0)updatePlayer(dt);
    if(coop)for(const actor of coop.actors)if(actor!==player&&actor.hp>0)useActor(actor,()=>{
      if(performance.now()-coop.remoteInputAt>700){actor.target.copy(actor.position);actor.netBoost=false;}
      updatePlayer(dt);shotClock-=dt;missileClock=Math.max(0,missileClock-dt);
    });
    distance+=speed*dt;updateScenery(dt);
    // Debris is a separate dodge segment, so it cannot consume the fighter approach.
    if(!bossSpawned)stageCombatElapsed+=Math.max(0,dt-(hazards.state.age-hazardAge));
    if(mode!=='playing')return;
    const stageConfig=stages[stage-1];
    if(!bossSpawned&&stageConfig.boss&&stageCombatElapsed+1e-8>=stageConfig.approachDuration&&!hazards.state.active)spawnBoss();
    spawnClock-=dt;shotClock-=dt;missileClock=Math.max(0,missileClock-dt);
    const frontFighters=enemies.some(enemy=>!enemy.isBoss&&enemy.hp>0&&enemy.position.z<-12&&enemy.position.z>=-config.combat.weaponRange);
    if(wave>0&&needsFighters&&!hazards.state.active&&stageConfig.enemyCap>0&&stageConfig.refillDelay>0&&!frontFighters)spawnClock=Math.min(spawnClock,stageConfig.refillDelay);
    if(!testWaveSuppressed&&!hazards.state.active&&(!bossSpawned||needsFighters)&&spawnClock<=1e-8) {spawnWave();spawnClock=stageConfig.spawnInterval*(coop?.role==='host'?.78:1);}
    updateEnemies(dt);
    if(mode!=='playing')return;
    if(player.hp>0){updateAim();fireWeapon();}
    if(coop)for(const actor of coop.actors)if(actor!==player&&actor.hp>0)useActor(actor,()=>{updateAim();fireWeapon();});
    updateProjectiles(dt);collisions();updateEffects(dt);
    if(mode!=='playing')return;
    if(mission.snapshot().complete&&!pendingStage&&!hazards.state.active) {
      if(stage===stages.length){victoryTime=2.6;victoryBurst=0;victoryOrigin??=new THREE.Vector3(0,0,-72);clearInput();enemyShots.forEach(releaseProjectile);enemyShots=[];combatNotice('虚空君主 · 核心崩溃','航线已突破 · 正在脱离爆炸区域','break',3,6);}
      else {pendingStage=true;level++;audio.event('mission');if(coop||availableUpgrades().length)showUpgrade();else advanceStage();}
    }
    updateCamera(dt);
  }
  // Collision and input keep their small steps; decorative buffers and DOM only
  // need the final pose once per displayed frame, especially during slow frames.
  function updatePresentation() {
    if(visualTime>0){
      const visualSpeed=visualTravel/visualTime;
      environment.update(visualTime,{speed:visualSpeed,distance});
      vfx.update(visualTime,{camera,player,speed:visualSpeed,boosting:player?.boosting});
      visualTime=visualTravel=0;
    }
    updateHUD();
  }
  function updateScenery(dt) {
    visualTime+=dt;visualTravel+=speed*dt;
    hazards.update(dt,{stageElapsed,enabled:stages[stage-1].debrisEncounter!==false&&!bossSpawned,player,camera,
      onWarning:hazard=>{
        if(hazard.wave===1){
          enemyShots.forEach(releaseProjectile);enemyShots=[];
          combatNotice(`残骸带 · 连续 ${hazard.totalWaves} 波闪避`,'沿青色通路连续换道 · 黄色范围内的残骸会撞伤战机','warning',3.5,4);
        }
        audio.event('warning');
      },
      onHit:()=>{hurtPlayer(24*(coop?1.15:1));vfx.burst(player.position,{color:0xffb454,size:3,duration:.4,kind:'explosion'});},
      onPass:hazard=>{
        mission.record({type:'hazard',id:hazard.id});
        // Put the next objective targets in the shooting lane before resuming combat.
        const needsFighters=mission.snapshot().objectives.some(unfinishedFighterObjective);
        if(needsFighters&&!testWaveSuppressed&&stages[stage-1].enemyCap>0){spawnWave({depth:100});spawnClock=stages[stage-1].spawnInterval;}
        else spawnClock=1.2;
        combatNotice('残骸带 · 穿越完成',hazard.hitCount?`通过 ${hazard.totalWaves} 波 · 碰撞 ${hazard.hitCount} 次`:`通过 ${hazard.totalWaves} 波 · 全程无伤`,'break',3,4);
      }});
    if(coop)for(const actor of aliveActors())if(actor!==player)for(const obstacle of hazards.state.obstacles)if(!actor.hazardHits.has(obstacle.id)&&relativeSphereHit(obstacle.previous,obstacle.position,actor.previous,actor.position,actor.radius+obstacle.radius)){
      actor.hazardHits.add(obstacle.id);useActor(actor,()=>hurtPlayer(27.6));
    }
  }
  function setBoostActive(pressed) {
    const boost=$('#boostButton');
    if(boost.classList.contains('active')===pressed)return;
    boost.classList.toggle('active',pressed);
    boost.setAttribute('aria-pressed',String(pressed));
  }
  function updatePlayer(dt) {
    const remote=Boolean(coop&&player!==coop.local);
    const moveX=remote?0:(keys.has('KeyD')||keys.has('ArrowRight')?1:0)-(keys.has('KeyA')||keys.has('ArrowLeft')?1:0);
    const moveY=remote?0:(keys.has('KeyW')||keys.has('ArrowUp')?1:0)-(keys.has('KeyS')||keys.has('ArrowDown')?1:0);
    if(!remote&&(moveX||moveY||input.touch&&input.pointer!==null)) {
      const x=moveX+(input.touch?input.x:0),y=moveY+(input.touch?input.y:0);
      const norm=Math.max(1,Math.hypot(x,y));
      const intent=coop?.role==='guest'?player.target:player.position;
      player.target.x=clamp(intent.x+x/norm*(loadoutStats?.lateralSpeed??config.flight.lateralSpeed)*dt,-config.flight.boundsX,config.flight.boundsX);
      player.target.y=clamp(intent.y+y/norm*(loadoutStats?.lateralSpeed??config.flight.lateralSpeed)*dt,-config.flight.boundsY,config.flight.boundsY);
    }
    player.previous.copy(player.position);
    scratch.subVectors(player.target,player.position);
    const delta=scratch.length(),step=Math.min(delta,(loadoutStats?.lateralSpeed??config.flight.lateralSpeed)*dt);
    if(delta>.001)player.position.addScaledVector(scratch,step/delta);
    const dx=(player.position.x-player.previous.x)/Math.max(dt,.001),dy=(player.position.y-player.previous.y)/Math.max(dt,.001);
    player.motion.set(dx,dy,0);
    const tilt=config.combat.aimTilt,maxTilt=config.combat.maxAimTilt;
    const desired=scratch.set(clamp(dx*tilt,-maxTilt,maxTilt),clamp(dy*tilt,-maxTilt,maxTilt),-1).normalize();
    player.direction.lerp(desired,Math.min(1,dt*9)).normalize();
    player.bank=THREE.MathUtils.lerp(player.bank,-dx*.024,Math.min(1,dt*8));
    player.rollCooldown=Math.max(0,player.rollCooldown-dt);
    player.roll=Math.max(0,player.roll-dt);
    const boostHeld=remote?player.netBoost:input.boost||keys.has('ShiftLeft')||keys.has('ShiftRight');
    if(!boostHeld)player.boostExhausted=false;
    player.boosting=boostHeld&&!player.boostExhausted&&player.energy>0&&player.roll===0;
    player.energy=stepEnergy(player.energy,player.boosting,player.roll>0,dt,flightManeuver);
    if(player.boosting&&player.energy===0)player.boostExhausted=true;
    if(!remote)speed=config.flight.speed*(player.boosting?(loadoutStats?.boostMultiplier??config.flight.boostMultiplier):1);
    player.mesh.quaternion.setFromUnitVectors(forward,player.direction);
    const rollAngle=player.roll>0?(1-player.roll/config.maneuver.rollDuration)*Math.PI*2:0;
    player.mesh.rotateZ(player.bank+rollAngle);
    player.mesh.visible=true;
    if(!remote)app.classList.toggle('hit-flash',!reducedMotion&&player.hit>elapsed);
    recoverShield(player,dt,elapsed);cameraShake=Math.max(0,cameraShake-dt*2.5);
    sync(player);
    if(remote)return;
    const desiredFov=config.camera.fov+(player.boosting?7:0);
    if(camera.fov!==desiredFov){
      camera.fov=Math.abs(camera.fov-desiredFov)<.001?desiredFov:THREE.MathUtils.lerp(camera.fov,desiredFov,Math.min(1,dt*4));
      camera.updateProjectionMatrix();
    }
    setBoostActive(player.boosting);
  }
  function updateCamera(dt,instant=false) {
    if(!player)return;
    const alpha=instant?1:1-Math.exp(-config.camera.follow*dt);
    // Chase the aircraft across the whole flight lane. Share the smoothed
    // translation with the look-ahead so steering cannot swivel the horizon.
    const followed=coop&&player.hp<=0?(aliveActors()[0]||player):player;
    const position=coop?.role==='guest'?followed.mesh.position:followed.position;
    scratch.set(position.x,(config.camera.height??3.4)+position.y,config.camera.distance??9);
    camera.position.lerp(scratch,alpha);
    lookTarget.copy(camera.position).add(scratch.set(0,-(config.camera.lookDrop??4.5),-90));
    if(!instant&&!reducedMotion&&cameraShake>0){camera.position.x+=Math.sin(elapsed*61)*cameraShake*.12;camera.position.y+=Math.cos(elapsed*49)*cameraShake*.08;}
    camera.up.copy(up);camera.lookAt(lookTarget);
    if(!instant&&!reducedMotion)camera.rotateZ(player.bank*.06);
    camera.updateMatrixWorld();
  }
  function roll() {
    if(coop?.role==='guest'){if(!paused&&player.hp>0)coop.remoteRoll++;return;}
    if(!active()||player.hp<=0||player.roll>0||player.rollCooldown>0||player.energy<config.maneuver.rollCost)return;
    player.energy-=config.maneuver.rollCost;player.roll=config.maneuver.rollDuration;player.rollCooldown=config.maneuver.rollCooldown;player.rollPerfectUsed=false;
    audio.event('roll');updateHUD();
  }
  function spawnEnemy(kind,position,phase=0,relativeSpeedMultiplier=1,pattern=kind==='cannon'?2:kind==='multi'?1:0) {
    if(enemies.filter(enemy=>!enemy.isBoss).length>=Math.ceil(stages[stage-1].enemyCap*(coop?.role==='host'?1.4:1)))return null;
    const enemy=acquireEnemy(kind);
    enemy.position.copy(position);enemy.previous.copy(position);
    enemy.velocity.set(0,0,-config.flight.speed+config.flight.speed*.32*relativeSpeedMultiplier);
    enemy.cruiseVelocityZ=enemy.velocity.z;
    enemy.anchorX=position.x;enemy.anchorY=position.y;enemy.phase=phase;enemy.pattern=pattern;
    enemy.shoot=config.carrier.initialShotDelay+Math.random()*config.carrier.initialShotJitter;
    sync(enemy);enemies.push(enemy);return enemy;
  }
  function spawnEnteringEnemy(kind,target,direction,phase,pattern,slot) {
    const entryConfig=config.enemyEntry;
    target.z=-Math.max(entryConfig.minDepth,entryConfig.depth)-slot*2;
    // Reserve the whole rank against the cap, including aircraft awaiting launch.
    const enemy=spawnEnemy(kind,target,phase,1,pattern);
    if(!enemy)return;
    enemy.anchorX=target.x;enemy.anchorY=target.y;
    enemy.entry={direction,origin:new THREE.Vector3(),target:target.clone(),curve:null,tangent:new THREE.Vector3(),progress:0,duration:entryConfig.duration,delay:slot*entryConfig.stagger,started:false,hold:entryConfig.attackWindow,blend:0};
    enemy.mesh.visible=false;
    enemy.velocity.z=-speed;
    if(slot===0)beginEnemyEntry(enemy);
  }
  function beginEnemyEntry(enemy) {
    const entry=enemy.entry,entryConfig=config.enemyEntry;
    const startZ=Math.min(entry.target.z-15,-Math.max(entryConfig.startDepth,entryConfig.minDepth));
    // Use the live chase camera at launch, with room for the entire model.
    const projected=entry.target.clone();projected.z=startZ;projected.project(camera);
    const horizontal=entry.direction==='left'||entry.direction==='right';
    const viewHalfHeight=(camera.position.z-startZ)*Math.tan(camera.fov*Math.PI/360);
    const edge=Math.max(entryConfig.screenEdge,1+enemyDefs[enemy.kind].size*.55/(viewHalfHeight*(horizontal?camera.aspect:1))+.02);
    const screenX=entry.direction==='left'?-edge:entry.direction==='right'?edge:clamp(projected.x,-.7,.7);
    const screenY=entry.direction==='top'?edge:entry.direction==='bottom'?-edge:clamp(projected.y,-.7,.7);
    entry.origin.set(screenX,screenY,.5).unproject(camera).sub(camera.position);
    entry.origin.multiplyScalar((startZ-camera.position.z)/entry.origin.z).add(camera.position);
    const first=entry.origin.clone().lerp(entry.target,.3),second=entry.origin.clone().lerp(entry.target,.94);
    const arc=entryConfig.arc*(entry.direction==='left'||entry.direction==='bottom'?1:-1);
    if(horizontal) {first.y+=arc;second.y=entry.target.y+arc*.35;}
    else {first.x+=arc;second.x=entry.target.x+arc*.35;}
    first.z=startZ+(entry.target.z-startZ)*.15;second.z=entry.target.z-4;
    entry.curve=new THREE.CubicBezierCurve3(entry.origin,first,second,entry.target);
    entry.started=true;entry.delay=0;
    enemy.position.copy(entry.origin);enemy.previous.copy(entry.origin);enemy.motion.set(0,0,0);
    enemy.mesh.visible=true;sync(enemy);
  }
  function spawnWave({depth=config.combat.spawnDepth}={}) {
    const pattern=wave++%4;
    const entryDirection=['left','right','top','bottom'][pattern];
    const rankCount=pattern===0?5:pattern===1?4:pattern===2?2:4;
    const count=Math.ceil((stages[stage-1].waveSize||rankCount*2)*(coop?.role==='host'?1.4:1));
    const center=clamp(player.position.x*.45+(Math.random()-.5)*10,-12,12);
    const altitude=clamp(player.position.y*.4+(Math.random()-.5)*8,-7,7);
    for(let i=0;i<count;i++) {
      const rank=Math.floor(i/rankCount),slot=i%rankCount;
      // Each formation keeps its silhouette, with a heavy threat and light escorts.
      const roles=pattern===0?['single','single','multi','single','cannon']:pattern===1?['multi','single','cannon','single']:pattern===2?['cannon','single']:['single','multi','single','cannon'];
      const kind=stages[stage-1].scoutsOnly?'single':roles[(slot+rank)%roles.length];
      const slotsInRank=Math.min(rankCount,count-rank*rankCount),offset=(slot-(slotsInRank-1)/2)*5;
      const rankOffset=count<=rankCount?0:rank?1.5:-1.5;
      const position=new THREE.Vector3(clamp(center+offset+rankOffset,-config.flight.boundsX,config.flight.boundsX),clamp(altitude+(pattern===0?Math.abs(offset)*.25:pattern===3?(slot%2?3:-3):0)+(rank?1.5:-1.5),-config.flight.boundsY,config.flight.boundsY),-depth-slot*5-rank*24);
      const phase=slot*.45+rank*Math.PI;
      if(rank)spawnEnteringEnemy(kind,position,entryDirection,phase,pattern,slot);
      else spawnEnemy(kind,position,phase,1,pattern);
    }
  }
  function spawnBoss(overrideType=null,animateEntrance=true) {
    const stageConfig=stages[stage-1],type=overrideType||stageConfig.boss;
    if(!type)return;
    bossSpawned=true;bossDefeated=false;
    const raw=makeBoss(type);
    const size=stageConfig.bossSize??config.boss.scale*(type==='carrier'?8:6);
    const mesh=normalizeModel(raw,size,true);
    const hp=(stageConfig.bossHp??config.boss.baseHp*(1+(stage-1)*config.boss.stageHpMultiplier)*stageConfig.difficulty)*(coop?.role==='host'?1.8:1);
    boss={mesh,type,missionId:`boss-${++entitySequence}`,ports:hostilePorts(raw),airframeName:raw.userData.airframeName||stageConfig.name,airframeDesign:raw.userData.hostileAirframe?'hostile-v1':'legacy',position:new THREE.Vector3(0,config.boss.centerY,-190),previous:new THREE.Vector3(0,config.boss.centerY,-190),velocity:new THREE.Vector3(0,0,-speed),motion:new THREE.Vector3(),hp,maxHp:hp,radius:stageConfig.bossRadius??(type==='carrier'?12:9),isBoss:true,active:true,phase:0,shoot:1.6,slow:0,age:0,hitFx:0,laserState:'cooldown',laserTimer:2};
    if(animateEntrance) {
      const entryConfig=config.bossEntry;
      boss.entrance={phase:'warning',elapsed:0,progress:0,warningDuration:entryConfig.warningDuration,duration:entryConfig.duration,origin:new THREE.Vector3(),target:new THREE.Vector3(0,stageConfig.bossCenterY??config.boss.centerY,stageConfig.bossDepth??-72),size};
      boss.position.z=-entryConfig.startDepth;boss.previous.copy(boss.position);mesh.visible=false;
    }
    scene.add(mesh);sync(boss);enemies.push(boss);
    if(['cannons','carrier','mothership'].includes(type))setupBossParts(boss,raw);
    if(type==='carrier'&&!animateEntrance&&coop?.role!=='guest')deployInitialCarrierFighters();
    $('#bossHud').style.display='block';$('#bossName').textContent=overrideType?({cannons:'铁幕巡洋舰',laser:'激光裁决者',carrier:'幽冥精英航母',mothership:'虚空君主'}[type]):stageConfig.name;
    audio.setScene?.('boss');audio.event(animateEntrance?'warning':'boss');
    if(animateEntrance)combatNotice(`${$('#bossName').textContent} · 正在接近`,'大型舰影进入航线 · 准备交战','warning',config.bossEntry.warningDuration+config.bossEntry.duration,5);
  }
  function deployInitialCarrierFighters() {
    for(let i=0;i<config.carrier.initialCount;i++)spawnEnemy(i%2?'multi':'single',new THREE.Vector3((i-(config.carrier.initialCount-1)/2)*8,0,-130-i*8),i,config.carrier.spawnSpeedMultiplier);
  }
  function bossReady(entity) {
    return !entity.entrance||entity.entrance.phase==='ready';
  }
  function updateBossEntrance(entity,dt) {
    const entry=entity.entrance;
    entry.elapsed+=dt;
    if(entry.elapsed<entry.warningDuration)return;
    if(entry.phase==='warning') {
      // Launch beyond the live camera edge, including the entire normalized hull.
      const depth=-Math.max(config.bossEntry.startDepth,Math.abs(entry.target.z)+80);
      const halfHeight=(camera.position.z-depth)*Math.tan(camera.fov*Math.PI/360);
      const edge=Math.max(config.bossEntry.screenEdge,1+entry.size*.65/halfHeight+.04);
      entry.origin.set(0,edge,.5).unproject(camera).sub(camera.position);
      entry.origin.multiplyScalar((depth-camera.position.z)/entry.origin.z).add(camera.position);
      entity.position.copy(entry.origin);entity.previous.copy(entry.origin);
      entry.phase='approach';entity.mesh.visible=true;audio.event('boss');
    }
    entry.progress=clamp((entry.elapsed-entry.warningDuration)/entry.duration,0,1);
    // Quintic easing stops the hull at both ends without changing its size.
    const p=entry.progress,eased=p*p*p*(p*(p*6-15)+10);
    entity.position.lerpVectors(entry.origin,entry.target,eased);
    const turn=Math.sin(p*Math.PI);
    entity.mesh.rotation.set(-turn*.12,turn*.08,-turn*.12);
    if(entry.progress<1)return;
    entry.phase='ready';entity.previous.copy(entity.position);entity.motion.set(0,0,0);
    entity.mesh.rotation.set(0,0,0);
    if(entity.type==='carrier')deployInitialCarrierFighters();
    combatNotice(`${$('#bossName').textContent} · 进入战区`,entity.parts?'移动对准弱点 · 拆除节点可削弱防御与火力':'首领已进入射程 · 移动躲开预警','warning',3,5);
  }
  function setupBossParts(entity,raw) {
    entity.parts=[];entity.telegraph=createTelegraph();entity.coreOpen=false;
    entity.bossAttackState='cooldown';entity.attackTimer=cannonConfig.cycleDelay;
    entity.attackSide='left';entity.attackIndex=0;entity.attackPhase=1;entity.attackTarget=new THREE.Vector3();
    const stageConfig=stages[stage-1],type=entity.type;
    const definitions=raw.userData.bossParts?.length?raw.userData.bossParts:type==='cannons'?
      [{id:'left',nodeName:'cannons-left'},{id:'right',nodeName:'cannons-right'},{id:'core',nodeName:'cannons-core'}]:
      [...Array.from({length:4},(_,i)=>({id:`${type==='carrier'?'generator':'weapon'}-${i+1}`,nodeName:`${type}-${type==='carrier'?'generator':'weapon'}-${i+1}`})),{id:'core',nodeName:`${type}-core`}];
    for(const [index,definition] of definitions.entries()) {
      const {id,nodeName}=definition;
      let node=raw.getObjectByName(nodeName);
      if(!node) {node=new THREE.Group();node.position.set(id==='core'?0:(index%2?-1:1)*(type==='cannons'?6.3:12),id==='core'?1:(index<2?-3:5),id==='core'?7:5);entity.mesh.add(node);}
      const marker=new THREE.Mesh(targetRingGeometry,new THREE.MeshBasicMaterial({color:id==='core'?0xffd487:0xff5a52,transparent:true,opacity:.7,depthWrite:false,side:THREE.DoubleSide}));scene.add(marker);
      const maxHp=id==='core'?entity.maxHp:(stageConfig.partHp??Math.min(cannonConfig.partHp,entity.maxHp*.18))*(coop?1.6:1);
      const part={id,label:id==='core'?'核心':id==='left'?'左炮台':id==='right'?'右炮台':`${type==='carrier'?'发生器':'武器节点'} ${id.split('-').at(-1)}`,isBossPart:true,owner:entity,mesh:node,marker,hp:maxHp,maxHp,active:true,radius:id==='core'?cannonConfig.coreRadius:(stageConfig.partRadius??cannonConfig.partRadius),position:new THREE.Vector3(),previous:new THREE.Vector3(),motion:new THREE.Vector3()};
      if(id==='core')entity.core=part;else entity.parts.push(part);
    }
    entity.ports.bullet.forEach((port,index,ports)=>{
      if(type==='cannons'&&!port.userData.bossPart)port.userData.bossPart=index<(ports.length-1)/2?'left':index>(ports.length-1)/2?'right':'core';
    });
    syncBossParts(entity,0);for(const part of [...entity.parts,entity.core])part.previous.copy(part.position);
    combatNotice(type==='carrier'?'精英航母 · 装甲核心':type==='mothership'?'虚空君主 · 弱点锁定':'铁幕巡洋舰 · 双侧炮台','可直接攻击本体 · 拆除弱点可削弱防御与火力','warning',3,2);
  }
  function syncBossParts(entity,dt) {
    entity.mesh.updateMatrixWorld(true);
    for(const part of [...entity.parts,entity.core]) {
      part.previous.copy(part.position);part.mesh.getWorldPosition(part.position);
      if(dt>0)part.motion.subVectors(part.position,part.previous).multiplyScalar(1/dt);
      part.marker.visible=part.active&&bossReady(entity);
      part.marker.position.copy(part.position);part.marker.position.z+=.4;
      part.marker.quaternion.copy(camera.quaternion);
      const warning=entity.bossAttackState==='warning'&&entity.attackSide===part.id;
      part.marker.scale.setScalar(part.radius*(warning?1.15+Math.sin(elapsed*15)*.08:1.1));
      part.marker.material.color.setHex(part.id==='core'?(entity.coreOpen?0xffe5a0:0x9c574e):warning?0xffa157:0xff4236);
      part.marker.material.opacity=part.id==='core'?(entity.coreOpen?.95:.25):warning?.95:.6;
    }
    entity.core.hp=entity.hp;
  }
  function beginCannonWarning(entity,side) {
    entity.bossAttackState='warning';entity.attackSide=side;
    entity.attackTimer=cannonConfig.warningDuration*(entity.attackPhase===2?.8:1);
    entity.warningDuration=entity.attackTimer;entity.attackTarget.copy(enemyAim(entity).position);
  }
  function updateCannonBoss(entity,dt) {
    entity.attackPhase=entity.hp<=entity.maxHp*.5?2:1;
    const liveParts=entity.parts.filter(part=>part.active);
    if(!liveParts.length)entity.coreOpen=true;
    entity.attackTimer-=dt;
    if(entity.bossAttackState==='warning') {
      if(entity.attackSide!=='core'&&!entity.parts.find(part=>part.id===entity.attackSide)?.active) {
        entity.telegraph.root.visible=false;entity.attackTimer=0;
      } else if(entity.attackTimer>cannonConfig.lockDuration)entity.attackTarget.copy(enemyAim(entity).position);
      if(entity.attackTimer>0) {
        const part=entity.attackSide==='core'?entity.core:entity.parts.find(part=>part.id===entity.attackSide);
        drawTelegraph(entity.telegraph,part.position,entity.attackTarget,1-entity.attackTimer/entity.warningDuration,0xffa157,entity.attackTimer<=cannonConfig.lockDuration);
      }
    }
    if(entity.attackTimer>1e-8)return;
    entity.telegraph.root.visible=false;
    if(entity.bossAttackState==='cooldown') {
      entity.attackOrder=liveParts.map(part=>part.id);entity.attackIndex=0;
      beginCannonWarning(entity,entity.attackOrder[0]||'core');
    } else if(entity.bossAttackState==='warning') {
      const side=entity.attackSide,part=entity.parts.find(item=>item.id===side);
      if(side==='core'||part?.active) {
        const ports=entity.ports.bullet.filter(port=>(port.userData.bossPart||'core')===side);
        if(ports.length)ports.forEach((port,index)=>fireEnemy(entity,1,entity.attackTarget,[port],(index-(ports.length-1)/2)*.08));
        else if(side==='core'||!entity.ports.bullet.length)fireEnemy(entity,side==='core'?1:3,entity.attackTarget);
      }
      entity.attackIndex++;
      const next=entity.attackOrder?.slice(entity.attackIndex).find(id=>entity.parts.find(part=>part.id===id)?.active);
      if(next)beginCannonWarning(entity,next);
      else {
        if(side!=='core') {
          const center=entity.ports.bullet.filter(port=>port.userData.bossPart==='core');
          fireEnemy(entity,1,entity.attackTarget,center.length?center:null);
        }
        entity.bossAttackState='recovery';entity.attackTimer=cannonConfig.recoveryDuration;entity.coreOpen=true;
        combatNotice('核心暴露','金色核心可造成额外伤害','break',1.5,2);
      }
    } else {
      entity.coreOpen=!liveParts.length;entity.bossAttackState='cooldown';
      entity.attackTimer=cannonConfig.cycleDelay*(entity.attackPhase===2?.65:1);
    }
  }
  function weaponTargets() {
    return enemies.filter(enemy=>enemy.mesh.visible&&enemy.hp>0&&bossReady(enemy)).flatMap(enemy=>enemy.parts?[...enemy.parts.filter(part=>part.active),enemy.core]:[enemy]);
  }
  function updateMothershipBattery(entity,dt) {
    if(entity.coreOpen){updateMothershipCore(entity,dt);return;}
    const batteries=entity.parts.filter(part=>part.active&&['weapon-1','weapon-2'].includes(part.id));
    if(!batteries.length){entity.telegraph.root.visible=false;return;}
    if(entity.laserState!=='cooldown'){entity.telegraph.root.visible=false;entity.bossAttackState='cooldown';entity.attackTimer=Math.max(entity.attackTimer,.35);return;}
    entity.attackTimer-=dt;
    if(entity.bossAttackState==='warning') {
      const part=batteries.find(part=>part.id===entity.attackSide);
      if(!part){entity.attackTimer=0;entity.bossAttackState='cooldown';entity.telegraph.root.visible=false;return;}
      if(entity.attackTimer>.3)entity.attackTarget.copy(enemyAim(entity).position);
      drawTelegraph(entity.telegraph,part.position,entity.attackTarget,1-entity.attackTimer/1.1,0xff6751,entity.attackTimer<=.3,3);
      if(entity.attackTimer<=0) {
        const ports=entity.ports.bullet.filter(port=>port.userData.bossPart===part.id);
        fireEnemy(entity,3,entity.attackTarget,ports.length?ports:null);
        entity.telegraph.root.visible=false;entity.bossAttackState='cooldown';entity.attackTimer=2.8;
      }
    } else if(entity.attackTimer<=0) {
      entity.attackSide=batteries[entity.attackIndex++%batteries.length].id;
      entity.attackTarget.copy(enemyAim(entity).position);entity.bossAttackState='warning';entity.attackTimer=1.1;
    }
  }
  function updateMothershipCore(entity,dt) {
    entity.attackPhase=2;entity.laserState='cooldown';
    entity.attackTimer-=dt;
    if(entity.bossAttackState==='warning') {
      if(entity.attackTimer>mothershipConfig.coreLockDuration)entity.attackTarget.copy(enemyAim(entity).position);
      drawTelegraph(entity.telegraph,entity.core.position,entity.attackTarget,1-entity.attackTimer/mothershipConfig.coreWarningDuration,0xff6751,entity.attackTimer<=mothershipConfig.coreLockDuration,3);
      if(entity.attackTimer<=0) {
        fireEnemy(entity,mothershipConfig.coreShotCount,entity.attackTarget,[entity.core.mesh]);
        entity.telegraph.root.visible=false;entity.bossAttackState='recovery';entity.attackTimer=mothershipConfig.coreRecoveryDuration;
      }
    } else if(entity.attackTimer<=0) {
      entity.attackSide='core';entity.attackTarget.copy(enemyAim(entity).position);
      entity.bossAttackState='warning';entity.attackTimer=mothershipConfig.coreWarningDuration;
    }
  }
  function livingTarget(target) {
    return target&&target.hp>0&&target.active!==false&&(!target.owner||target.owner.hp>0)&&bossReady(target.owner||target)&&enemies.includes(target.owner||target)&&target.mesh.visible;
  }
  function launchCarrierReinforcements(carrier) {
    const ports=carrier.ports?.launch;
    for(let index=0;index<config.carrier.reinforcementCount;index++) {
      const rank=Math.floor(index/2),side=index%2,port=ports?.[side%ports.length];
      if(!carrierBayActive(carrier,side))continue;
      const position=new THREE.Vector3();
      if(port) {
        port.getWorldPosition(position);
        // Two launch queues trail along the actual, banked hangar centerlines.
        // The 6.5-unit separation clears both fighter collision spheres.
        position.addScaledVector(port.getWorldDirection(new THREE.Vector3()),-rank*6.5);
        position.x=clamp(position.x,-config.flight.boundsX,config.flight.boundsX);
        position.y=clamp(position.y,-config.flight.boundsY,config.flight.boundsY);
      } else position.set(clamp(carrier.position.x+(side?9:-9),-config.flight.boundsX,config.flight.boundsX),clamp(carrier.position.y+(rank?2:-2),-config.flight.boundsY,config.flight.boundsY),-82-rank*16);
      const escort=spawnEnemy(side?'multi':'single',position,index,config.carrier.spawnSpeedMultiplier);
      if(escort)escort.carrierLaunch={bay:port?.userData.mountName??null,origin:position.toArray()};
    }
  }
  function carrierBayActive(carrier,side) {
    const ids=side?['generator-2','generator-4']:['generator-1','generator-3'];
    return !carrier.parts||carrier.parts.some(part=>part.active&&ids.includes(part.id));
  }
  function updateEnemies(dt) {
    for(const enemy of enemies) {
      if(enemy.hp<=0)continue;
      let shotCount=0,stepLaser=false,stepCannons=false,launchReinforcements=false,stepAttack=false;
      enemy.previous.copy(enemy.position);enemy.age+=dt;
      enemy.slow=Math.max(0,enemy.slow-dt);
      if(enemy.isBoss&&!bossReady(enemy)) {
        updateBossEntrance(enemy,dt);
        enemy.motion.subVectors(enemy.position,enemy.previous).multiplyScalar(1/dt);
        enemy.velocity.z=-speed;sync(enemy);
        if(enemy.parts)syncBossParts(enemy,dt);
        continue;
      }
      const maneuverDt=dt*(enemy.slow>0?.65:1)*(enemy.attackState==='warning'?.4:enemy.attackState==='recovery'?.7:1);
      if(enemy.isBoss)enemy.phase+=dt;
      else if(!enemy.entry||enemy.entry.progress===1)enemy.phase+=maneuverDt;
      if(enemy.isBoss) {
        enemy.position.z=Math.min(stages[stage-1].bossDepth??-72,enemy.position.z+42*dt);
        enemy.position.x=clamp(Math.sin(enemy.phase*config.boss.frequencyX)*config.boss.amplitudeX*(enemy.type==='mothership'?.18:enemy.type==='carrier'?.5:1),-config.flight.boundsX,config.flight.boundsX);
        enemy.position.y=clamp((stages[stage-1].bossCenterY??config.boss.centerY)+Math.sin(enemy.phase*config.boss.frequencyY)*config.boss.amplitudeY*(enemy.type==='mothership'?.25:enemy.type==='carrier'?.5:1),-config.flight.boundsY,config.flight.boundsY);
        enemy.velocity.z=-speed;
        if(enemy.position.z>=-92) {
          if(enemy.type==='cannons'||enemy.type==='mothership')stepCannons=true;
          else enemy.shoot-=dt;
          if(enemy.type==='laser'||enemy.type==='mothership'&&enemy.parts.some(part=>part.active&&['weapon-3','weapon-4'].includes(part.id)))stepLaser=true;
          if(!['cannons','mothership'].includes(enemy.type)&&enemy.shoot<=0) {
            if(enemy.type==='carrier') {launchReinforcements=true;shotCount=3;enemy.shoot=config.carrier.spawnInterval;}
            else if(enemy.type==='mothership') {shotCount=enemy.parts.filter(part=>part.active&&['weapon-1','weapon-2'].includes(part.id)).length*2;enemy.shoot=2.4;}
            else {shotCount=3;enemy.shoot=2.5;}
          }
        }
      } else {
        const entry=enemy.entry,entering=entry&&entry.progress<1;
        if(entering) {
          let entryDt=maneuverDt;
          if(!entry.started) {
            const waiting=Math.min(entry.delay,entryDt);
            entry.delay=Math.max(0,entry.delay-waiting);entryDt-=waiting;
            if(entry.delay>1e-10) {enemy.motion.set(0,0,0);continue;}
            beginEnemyEntry(enemy);
          }
          entry.progress=Math.min(1,entry.progress+entryDt/entry.duration);
          const eased=entry.progress*entry.progress*(3-2*entry.progress);
          entry.curve.getPoint(eased,enemy.position);
          entry.curve.getTangent(eased,entry.tangent);
          enemy.velocity.z=-speed;
        } else {
          if(entry)entry.blend=Math.min(config.enemyEntry.blendDuration,entry.blend+maneuverDt);
          if(entry&&entry.hold>0) {
            entry.hold=Math.max(0,entry.hold-maneuverDt);
            enemy.velocity.z=-speed;
          } else {
            enemy.velocity.z=enemy.cruiseVelocityZ;
            enemy.position.z+=(speed+enemy.velocity.z)*maneuverDt;
          }
          const maneuver=enemyManeuvers[enemy.pattern],turn=enemy.phase*maneuver.frequency;
          const targetX=clamp(enemy.anchorX+Math.sin(turn)*maneuver.width,-config.flight.boundsX,config.flight.boundsX);
          const vertical=enemy.pattern===3?Math.cos(turn):Math.sin(turn*.75);
          const targetY=clamp(enemy.anchorY+vertical*maneuver.height,-config.flight.boundsY,config.flight.boundsY);
          // Smoothly enter the turn from the spawn point, including reused ships.
          const blend=entry?clamp(entry.blend/config.enemyEntry.blendDuration,0,1):1;
          const response=1-Math.exp(-3*maneuverDt*blend*blend*(3-2*blend));
          enemy.position.x+=(targetX-enemy.position.x)*response;
          enemy.position.y+=(targetY-enemy.position.y)*response;
          stepAttack=true;
        }
      }
      if(enemy.age>dt)enemy.motion.subVectors(enemy.position,enemy.previous).multiplyScalar(1/dt);
      else enemy.motion.set(0,0,0);
      if(enemy.isBoss) {
        const response=1-Math.exp(-3*dt);
        enemy.mesh.rotation.x+=(clamp(-enemy.motion.y*.015,-.16,.16)-enemy.mesh.rotation.x)*response;
        enemy.mesh.rotation.y+=(clamp(enemy.motion.x*.012,-.18,.18)-enemy.mesh.rotation.y)*response;
        enemy.mesh.rotation.z+=(clamp(-enemy.motion.x*.02,-.28,.28)-enemy.mesh.rotation.z)*response;
      } else {
        const response=1-Math.exp(-6*dt);
        const entering=enemy.entry&&enemy.entry.progress<1;
        const tangent=enemy.entry?.tangent;
        const settle=entering?clamp((1-enemy.entry.progress)/.25,0,1):0;
        const turn=settle*settle*(3-2*settle);
        const pitch=entering?clamp(-Math.atan2(tangent.y,Math.hypot(tangent.x,tangent.z)),-.8,.8)*turn:clamp(-enemy.motion.y*.035,-.3,.3);
        const yaw=entering?clamp(Math.atan2(tangent.x,tangent.z),-1.4,1.4)*turn:clamp(enemy.motion.x*.025,-.45,.45);
        enemy.mesh.rotation.x+=(pitch-enemy.mesh.rotation.x)*response;
        enemy.mesh.rotation.y+=(yaw-enemy.mesh.rotation.y)*response;
        enemy.mesh.rotation.z+=(clamp(-enemy.motion.x*.06,-.65,.65)-enemy.mesh.rotation.z)*response;
      }
      sync(enemy);
      if(enemy.parts)syncBossParts(enemy,dt);
      // Weapon mounts use the same translated and banked pose drawn this frame.
      if(shotCount||stepLaser||stepCannons||stepAttack||launchReinforcements)enemy.mesh.updateMatrixWorld(true);
      if(launchReinforcements)launchCarrierReinforcements(enemy);
      if(stepLaser)updateBossLaser(dt);
      else if(enemy.type==='mothership') {bossBeams.forEach(item=>item.mesh.visible=false);enemy.laserState='cooldown';}
      if(stepCannons) {if(enemy.type==='mothership')updateMothershipBattery(enemy,dt);else updateCannonBoss(enemy,dt);}
      if(stepAttack)updateEnemyAttack(enemy,dt);
      if(shotCount&&!hazards.state.active) {const ports=enemy.parts?enemy.ports.bullet.filter(port=>!port.userData.bossPart||port.userData.bossPart==='core'||enemy.parts.some(part=>part.id===port.userData.bossPart&&part.active)):null;if(!enemy.parts||ports?.length)fireEnemy(enemy,shotCount,null,ports);}
      if(enemy.marker)enemy.marker.quaternion.copy(enemy.mesh.quaternion).invert().multiply(camera.quaternion);
    }
    enemies=enemies.filter(enemy=>{
      if(enemy.hp<=0||!enemy.isBoss&&enemy.position.z>config.combat.despawnDepth) {releaseEnemy(enemy);return false;}
      return true;
    });
  }
  function updateEnemyAttack(enemy,dt) {
    const profile=tactics[enemy.kind];
    if(hazards.state.active){enemy.telegraph.root.visible=false;enemy.attackState='cruise';enemy.shoot=Math.max(enemy.shoot,1);return;}
    if(enemy.position.z>=-12||enemy.position.z<=-155) {
      enemy.attackState='cruise';enemy.warningRemaining=0;enemy.attackLocked=false;
      enemy.telegraph.root.visible=false;return;
    }
    if(enemy.attackState==='recovery') {
      enemy.recoveryRemaining=Math.max(0,enemy.recoveryRemaining-dt);
      if(enemy.recoveryRemaining===0)enemy.attackState='cruise';
      return;
    }
    if(enemy.attackState==='cruise') {
      enemy.shoot-=dt;
      const warnings=enemies.filter(item=>!item.isBoss&&item.attackState==='warning').length;
      if(enemy.shoot>1e-8||warnings>=tactics.maxWarnings)return;
      enemy.attackState='warning';enemy.warningRemaining=profile.warning;enemy.attackLocked=false;
      enemy.attackTarget.copy(enemyAim(enemy).position);
      if(!taughtRoles.has(enemy.kind)) {
        taughtRoles.add(enemy.kind);
        const role={single:['突击机瞄准','黄色蓄光后射击 · 移动避开瞄点'],multi:['封锁机蓄力','粉色扇射封路 · 从弹幕间隙穿过'],cannon:['重炮机蓄力','橙色分裂弹 · 优先击破重炮机']}[enemy.kind];
        combatNotice(...role,'warning',2.3);
      }
    } else enemy.warningRemaining=Math.max(0,enemy.warningRemaining-dt);
    if(enemy.warningRemaining>tactics.lockDuration)enemy.attackTarget.copy(enemyAim(enemy).position);
    else enemy.attackLocked=true;
    if(enemy.warningRemaining<=1e-8) {
      fireEnemy(enemy,enemy.kind==='multi'?3:1,enemy.attackTarget);
      enemy.attackState='recovery';enemy.recoveryRemaining=profile.recovery;
      enemy.shoot=enemyDefs[enemy.kind].cooldown*(coop?.role==='host'?.82:1);enemy.telegraph.root.visible=false;return;
    }
    hostileOrigin(enemy,enemy.kind==='cannon'?'bomb':'bullet',0,scratch);
    drawTelegraph(enemy.telegraph,scratch,enemy.attackTarget,1-enemy.warningRemaining/profile.warning,{single:0xffd16b,multi:0xff86c4,cannon:0xff7954}[enemy.kind],enemy.attackLocked,enemy.kind==='multi'?3:1);
    enemy.marker.material.color.setHex({single:0xffd16b,multi:0xff86c4,cannon:0xff7954}[enemy.kind]);
  }
  function updateAim() {
    const main=config.weapons.main,missile=config.weapons.missile;
    const visibleEnemies=weaponTargets();
    shotOrigin.copy(player.position).addScaledVector(player.direction,3);
    aimTarget=selectAimTarget(shotOrigin,player.direction,visibleEnemies,{range:config.combat.weaponRange,coneCos:main.assistConeCos,previousTarget:aimTarget,stickyAngle:main.assistStickyAngle});
    aimDirection.copy(player.direction);
    if(aimTarget) {
      const intercept=projectileIntercept(shotOrigin,aimTarget.position,aimTarget.motion,config.combat.shotSpeed,undefined,main.maxLeadTime);
      if(intercept)aimDirection.copy(constrainAimDirection(player.direction,intercept.direction,Math.acos(main.assistConeCos)));
    }
    missileTarget=(mods.missilePod||coop&&loadoutStats?.missileCount)?(boss?.parts?selectAimTarget(player.position,player.direction,visibleEnemies,{range:missile.range,coneCos:missile.coneCos}):selectForwardTarget(player.position,player.direction,visibleEnemies,missile.range,missile.coneCos)):null;
  }
  function fireEnemy(enemy,count,target=null,ports=null,spreadOffset=0) {
    for(let i=0;i<count;i++) {
      const projectile=acquireProjectile(enemy.type==='mothership'&&!enemy.coreOpen?'hostileMissile':enemy.kind==='cannon'?'bomb':'bullet',true);
      if(ports?.length)ports[i%ports.length].getWorldPosition(projectile.position);
      else hostileOrigin(enemy,projectile.kind,i,projectile.position);
      projectile.launchPosition=projectile.position.clone();
      projectile.previous.copy(projectile.position);
      projectile.direction.subVectors(target||enemyAim(enemy).position,projectile.position).normalize().applyAxisAngle(up,spreadOffset+(i-(count-1)/2)*(enemy.isBoss?.085:.1));
      projectile.velocity.copy(projectile.direction).multiplyScalar(config.combat.enemyShotSpeed*(coop?.role==='host'?1.12:1));
      // Telegraphs are drawn in the floating combat frame. Committed shots use
      // that same frame, including under boost, so the shown escape route is true.
      projectile.committedAim=Boolean(target);
      if(!projectile.committedAim)projectile.velocity.z+=enemy.velocity.z;
      projectile.damage=projectile.kind==='bomb'?16:9;
      if(projectile.kind==='hostileMissile')projectile.damage=16;
      if(coop?.role==='host')projectile.damage*=1.15;
      projectile.radius=projectile.kind==='bomb'?.65:.35;
      sync(projectile);projectile.visual?.reset(projectile.position,projectile.direction);enemyShots.push(projectile);
    }
  }
  function aimBossLaser() {
    const targetPilot=enemyAim(boss),moving=targetPilot.motion.lengthSq()>.25;
    for(let i=0;i<bossBeams.length;i++) {
      const item=bossBeams[i],offset=config.laser.offsets[i];
      const lead=config.laser.leadTimes[i]??0;
      item.target.copy(targetPilot.position).addScaledVector(targetPilot.motion,lead);
      // A stationary pilot can dodge either way; a moving pilot gets two lead shots.
      if(!moving)item.target.x+=Math.sign(offset)*config.laser.dodgeSpread;
      item.target.x=clamp(item.target.x,-config.flight.boundsX,config.flight.boundsX);
      item.target.y=clamp(item.target.y,-config.flight.boundsY,config.flight.boundsY);
    }
  }
  function updateBossLaser(dt) {
    if(!(boss.type==='mothership'&&boss.bossAttackState==='warning'&&boss.laserState==='cooldown'))boss.laserTimer-=dt;
    if(boss.laserTimer<=0) {
      if(boss.laserState==='cooldown') {boss.laserState='warning';boss.laserTimer=config.laser.warningDuration;aimBossLaser();}
      else if(boss.laserState==='warning') {boss.laserState='active';boss.laserTimer=config.laser.activeDuration;audio.event('laser');}
      else {boss.laserState='cooldown';boss.laserTimer=config.laser.cooldownDuration;}
    }
    // Stop tracking before ignition and keep the advertised endpoints throughout firing.
    if(boss.laserState==='warning'&&boss.laserTimer>config.laser.warningLockDuration)aimBossLaser();
    const length=config.laser.length,width=config.laser.radius;
    let hitsPlayer=false;
    for(let i=0;i<bossBeams.length;i++) {
      const item=bossBeams[i],port=boss.type==='mothership'?boss.ports.laser[i]:null;
      const livePort=boss.type!=='mothership'||Boolean(port&&boss.parts.some(part=>part.id===port.userData.bossPart&&part.active));
      const visible=boss.laserState!=='cooldown'&&livePort;
      item.mesh.visible=visible;if(!visible)continue;
      if(port)port.getWorldPosition(item.origin);else hostileOrigin(boss,'laser',i,item.origin);
      item.direction.subVectors(item.target,item.origin).normalize();
      const duration=boss.laserState==='warning'?config.laser.warningDuration:config.laser.activeDuration;
      item.visual.update({origin:item.origin,direction:item.direction,length,radius:width,phase:boss.laserState,time:elapsed,progress:clamp(1-boss.laserTimer/duration,0,1)});
      if(boss.laserState==='active'&&beamSphereHit(item.origin,item.direction,length,width,player.position,player.radius))hitsPlayer=true;
    }
    // Predictions can meet at a flight boundary; overlapping beams must not multiply DPS.
    if(hitsPlayer)hurtPlayer(config.laser.damagePerSecond*dt*(coop?1.15:1),true);
    if(coop)for(const actor of aliveActors())if(actor!==player&&bossBeams.some(item=>item.mesh.visible&&boss.laserState==='active'&&beamSphereHit(item.origin,item.direction,length,width,actor.position,actor.radius)))useActor(actor,()=>hurtPlayer(config.laser.damagePerSecond*dt*1.15,true));
  }
  function damageMult() {return 1+(mods.damage||0)*.12;}
  function fireWeapon() {
    // The airframe always fires its cannon. The missile pod has an independent clock.
    const frame=config.airframes[selected],main=config.weapons.main;
    if(shotClock<=0) {
      const lanes=frame.lanes.map(lane=>({...lane,damageFactor:1}));
      for(let i=1;i<=(mods.twin||0);i++)lanes.push({offset:(i%2?1:-1)*Math.ceil(i/2)*.85,angle:0,damageFactor:main.upgradeLaneFactor});
      for(let i=1;i<=(mods.spread||0);i++)lanes.push({offset:-i*.4,angle:-i*.035,damageFactor:main.upgradeLaneFactor},{offset:i*.4,angle:i*.035,damageFactor:main.upgradeLaneFactor});
      player.mesh.updateMatrixWorld(true);
      for(const lane of lanes) {
        const muzzle=player.mainPorts[stats.mainShotsFired%player.mainPorts.length];
        const origin=muzzle?.getWorldPosition(scratch);
        if(origin)origin.x+=lane.offset;
        const projectile=launchProjectile(mods.ice?'ice':'bullet',lane.offset,lane.angle,config.combat.shotSpeed,origin);
        projectile.damage=((loadoutStats?.mainDamage??frame.mainDamage)+(mods.ice||0)*1.5)*lane.damageFactor*damageMult()*(elapsed<player.counterUntil?dodgeConfig.damageMultiplier:1);
        projectile.radius=main.radius+main.collisionGrace;projectile.slow=mods.ice||0;
        stats.mainShotsFired++;
      }
      shotClock+=(loadoutStats?.mainInterval??frame.mainInterval)*Math.pow(.9,mods.rapid||0);
      audio.event('shot');
    }
    const missile=config.weapons.missile;
    if((mods.missilePod||coop&&loadoutStats?.missileCount)&&missileClock<=0) {
      const target=missileTarget;
      if(target) {
        const count=Math.max(1,loadoutStats?.missileCount??1)+(mods.multiMissile||0);
        player.mesh.updateMatrixWorld(true);
        for(let i=0;i<count;i++) {
          const port=(stats.missilesFired%2?1:-1);
          const muzzle=player.missilePorts[stats.missilesFired%player.missilePorts.length];
          const origin=muzzle?.getWorldPosition(scratch);
          const projectile=launchProjectile('missile',port*2.1+(i-(count-1)/2)*.8,-port*.065,missile.speed,origin);
          projectile.damage=(missile.damage+(mods.warhead||0)*missile.warheadDamage)*(i===0?1:missile.extraMissileDamageFactor)*damageMult();
          projectile.radius=.65;projectile.target=target;
          burst(projectile.position,0xffdf9b,1.6,.18);
          stats.missilesFired++;
        }
        missileClock=missileReloadSec(missile,loadoutStats,mods.reload);
        missileFlashUntil=elapsed+.32;audio.event('missile');
      } else missileClock=0;
    }
  }
  function launchProjectile(kind,offset,angle,velocity,origin=null) {
    const projectile=acquireProjectile(kind);
    projectile.ownerId=player.id;
    if(origin)projectile.position.copy(origin);
    else {projectile.position.copy(player.position).addScaledVector(player.direction,3);projectile.position.x+=offset;}
    (projectile.launchPosition??=new THREE.Vector3()).copy(projectile.position);
    projectile.previous.copy(projectile.position);
    projectile.direction.copy(kind==='missile'?player.direction:aimDirection).applyAxisAngle(up,angle);
    projectile.launchSpeed=speed;projectile.travelled=0;
    projectile.velocity.copy(projectile.direction).multiplyScalar(velocity);
    projectile.velocity.z-=speed;
    sync(projectile);projectile.visual?.reset(projectile.position,projectile.direction);shots.push(projectile);
    return projectile;
  }
  function updateProjectiles(dt) {
    for(const projectile of [...shots,...enemyShots]) {
      projectile.previous.copy(projectile.position);projectile.age+=dt;
      if(projectile.kind==='hostileMissile'&&projectile.age<.45){
        const targetPilot=aliveActors().sort((a,b)=>a.position.distanceToSquared(projectile.position)-b.position.distanceToSquared(projectile.position))[0]||player;
        scratch.subVectors(targetPilot.position,projectile.position).normalize();
        const angle=projectile.direction.angleTo(scratch);
        projectile.direction.lerp(scratch,angle>0?Math.min(1,dt*.65/angle):1).normalize();
        projectile.velocity.copy(projectile.direction).multiplyScalar(config.combat.enemyShotSpeed);
      }
      if(projectile.kind==='missile') {
        const missile=config.weapons.missile;
        if(!livingTarget(projectile.target)||!selectForwardTarget(projectile.position,projectile.direction,[projectile.target],missile.range,missile.relockCos))projectile.target=selectForwardTarget(projectile.position,projectile.direction,weaponTargets(),missile.range,missile.coneCos);
        if(projectile.target) {
          scratch.subVectors(projectile.target.position,projectile.position).normalize();
          const angle=projectile.direction.angleTo(scratch);
          projectile.direction.lerp(scratch,angle>0?Math.min(1,dt*missile.turnRate/angle):1).normalize();
        }
        projectile.travelled+=missile.speed*dt;
        projectile.velocity.copy(projectile.direction).multiplyScalar(missile.speed);
        projectile.velocity.z-=projectile.launchSpeed;
      }
      projectile.position.addScaledVector(projectile.velocity,dt);if(!projectile.committedAim)projectile.position.z+=speed*dt;
      sync(projectile);
      if(!projectile.visual&&projectile.velocity.lengthSq()>0)projectile.mesh.quaternion.setFromUnitVectors(forward,scratch.copy(projectile.velocity).normalize());
      projectile.visual?.update(projectile.position,projectile.direction,projectile.age,dt,speed*dt);
      if(projectile.kind==='bomb') {
        projectile.fuse-=dt;projectile.mesh.rotation.y+=dt*3;
        if(projectile.fuse<=0) {
          projectile.age=10;
          for(let i=0;i<5;i++) {
            const fragment=acquireProjectile('bullet',true);
            fragment.position.copy(projectile.position);fragment.previous.copy(fragment.position);
            fragment.velocity.set(Math.cos(i*Math.PI*2/5)*18,Math.sin(i*Math.PI*2/5)*18,projectile.velocity.z+15);
            fragment.committedAim=projectile.committedAim;
            fragment.damage=7;fragment.radius=.3;enemyShots.push(fragment);
          }
          burst(projectile.position,0xff9a57,2);
        }
      }
    }
    const keep=projectile=>{
      const position=projectile.position;
      if(projectile.age>5||position.z>35||position.z<-230||projectile.kind==='missile'&&projectile.travelled>config.weapons.missile.range||Math.abs(position.x)>100||Math.abs(position.y)>70) {releaseProjectile(projectile);return false;}
      return true;
    };
    shots=shots.filter(keep);enemyShots=enemyShots.filter(keep);
    if(coop?.role==='host')for(const list of [shots,enemyShots])while(list.length>90)releaseProjectile(list.shift());
  }
  function collisions() {
    for(const projectile of shots) {
      const firingPilot=coop?.actors.find(actor=>actor.id===projectile.ownerId)||player;
      useActor(firingPilot,()=>{
      const targets=weaponTargets().filter(enemy=>relativeSphereHit(projectile.previous,projectile.position,enemy.previous,enemy.position,enemy.radius+projectile.radius));
      targets.sort((a,b)=>projectile.previous.distanceToSquared(a.position)-projectile.previous.distanceToSquared(b.position));
      if(targets.length) {
        const target=targets[0];
        if(projectile.kind==='missile') {
          const missile=config.weapons.missile;
          const radius=missile.splashRadius+(mods.warhead||0)*missile.splashUpgrade;
          for(const enemy of weaponTargets())if(enemy.position.distanceTo(target.position)<=radius+enemy.radius)hurtEnemy(enemy,projectile.damage*(enemy===target?1:missile.splashFraction),'missile');
          if(mods.split)weaponTargets().filter(enemy=>enemy.position.distanceTo(target.position)<16).slice(0,mods.split).forEach(enemy=>hurtEnemy(enemy,missile.fragmentDamage*mods.split*damageMult(),'missile'));
          missileExplosion(target.position,5+(mods.warhead||0)*.5);
        } else {hurtEnemy(target,projectile.damage);if(projectile.slow)(target.owner||target).slow=.7+projectile.slow*.25;}
        releaseProjectile(projectile);
      }
      });
    }
    shots=shots.filter(projectile=>projectile.active);
    for(const actor of aliveActors())useActor(actor,playerCollisions);
    enemyShots=enemyShots.filter(projectile=>projectile.active);
  }
  function playerCollisions() {
    for(const projectile of enemyShots)if(projectile.active&&relativeSphereHit(projectile.previous,projectile.position,player.previous,player.position,player.radius+projectile.radius)) {
      if(player.roll<=0)hurtPlayer(projectile.damage);
      else {
        burst(projectile.position,0x72f0ff,1);
        if(!player.rollPerfectUsed&&player.hit<=elapsed&&config.maneuver.rollDuration-player.roll<=dodgeConfig.window+1e-8) {
          player.rollPerfectUsed=true;player.perfectDodges++;stats.perfectDodges++;
          player.counterUntil=elapsed+dodgeConfig.counterDuration;
          combatNotice('精准闪避 · 反击就绪',`${dodgeConfig.counterDuration} 秒主炮伤害 +${Math.round((dodgeConfig.damageMultiplier-1)*100)}%`,'perfect',dodgeConfig.counterDuration,3);
          audio.event('upgrade');burst(player.position,0x8bf3ff,3,.3);
        }
      }
      releaseProjectile(projectile);
      if(mode!=='playing')return;
    }
    for(const enemy of enemies)if(!hazards.state.active&&enemy.mesh.visible&&enemy.hp>0&&bossReady(enemy)&&relativeSphereHit(enemy.previous,enemy.position,player.previous,player.position,player.radius+enemy.radius)) {
      hurtPlayer(enemy.isBoss?30:18);
      if(!enemy.isBoss) {enemy.hp=0;burst(enemy.position,0xff7b70,4);}
      if(mode!=='playing')return;
    }
  }
  function awardScore(target,label) {
    const points=Math.round(target.maxHp*(target.isBoss?4:2)*(1+(mods.magnet||0)*.25));
    score+=points;scoreGain=elapsed<scoreGainUntil?scoreGain+points:points;
    scoreGainUntil=elapsed+2;scoreGainLabel=label;
  }
  function hurtEnemy(enemy,damage,source='main') {
    if(!(damage>0))return;
    if(enemy.isBossPart) {
      const owner=enemy.owner;
      if(!enemy.active||owner.hp<=0)return;
      if(enemy.id==='core') {
        hurtEnemy(owner,damage*(owner.coreOpen?(owner.type==='mothership'?mothershipConfig.coreMultiplier:cannonConfig.coreMultiplier):cannonConfig.armoredMultiplier),source);
        enemy.hp=owner.hp;return;
      }
      stats[source+'Damage']+=Math.min(enemy.hp,damage);hitConfirmUntil=elapsed+.14;
      enemy.hp=Math.max(0,enemy.hp-damage);
      enemy.lastDamage=elapsed;
      if(enemy.hp===0) {
        enemy.active=false;enemy.mesh.visible=false;enemy.marker.visible=false;
        awardScore(enemy,'部件摧毁');
        if(owner.attackSide===enemy.id)owner.telegraph.root.visible=false;
        mission.record({type:'part',id:owner.missionId,partId:enemy.id});
        if(owner.parts.every(part=>!part.active))owner.coreOpen=true;
        if(owner.type==='cannons')hurtEnemy(owner,owner.maxHp*cannonConfig.breakDamageFraction,source);
        if(owner.type==='mothership') {
          const hullDamage=Math.min(owner.hp-1,owner.maxHp*mothershipConfig.partBreakDamageFraction);
          owner.hp-=hullDamage;owner.core.hp=owner.hp;stats[source+'Damage']+=hullDamage;
          if(owner.coreOpen) {
            owner.bossAttackState='cooldown';owner.attackTimer=.5;owner.attackSide='core';owner.attackPhase=2;
            owner.laserState='cooldown';owner.telegraph.root.visible=false;bossBeams.forEach(item=>item.mesh.visible=false);
          }
        }
        burst(enemy.position,0xffc075,6,.65);audio.event('explode');
        combatNotice(owner.type==='mothership'&&owner.coreOpen?'核心过载 · 最后反击':`${enemy.label}已摧毁`,owner.type==='mothership'&&owner.coreOpen?'核心承伤提高 · 躲开预警后集中火力':owner.type==='carrier'&&!carrierBayActive(owner,0)&&!carrierBayActive(owner,1)?'双侧机库失效 · 核心已开放':owner.coreOpen?'全部弱点解除 · 核心已开放':'该节点失效 · 继续攻击其他弱点','break',2.5,4);
      } else burst(enemy.position,0xffd08b,.7,.15);
      return;
    }
    if(enemy.hp<=0)return;
    stats[source+'Damage']+=Math.min(enemy.hp,damage);
    hitConfirmUntil=elapsed+.14;
    enemy.hp-=damage;
    if(enemy.hitFx<=elapsed) {enemy.hitFx=elapsed+.12;burst(enemy.position,0xff667c,.9);}
    if(performance.now()-audio.lastHit>80) {audio.lastHit=performance.now();audio.tone('hit',.024);}
    if(enemy.hp<=0) {
      kills++;combo++;comboTime=4;awardScore(enemy,enemy.isBoss?'首领击破':'敌机击破');
      // Destroying the hull also destroys attached weapons, completing any remaining part objectives.
      for(const part of enemy.parts||[])if(part.active){
        part.hp=0;part.active=false;part.mesh.visible=false;part.marker.visible=false;
        mission.record({type:'part',id:enemy.missionId,partId:part.id});
      }
      mission.record({type:enemy.isBoss?'boss':'kill',id:enemy.missionId});
      if(enemy.telegraph)enemy.telegraph.root.visible=false;
      xp+=enemy.isBoss?3:1;
      player.energy=clamp(player.energy+5,0,flightManeuver.maxEnergy);
      burst(enemy.position,enemy.isBoss?0xffd78c:0xff697a,enemy.isBoss?12:4);
      audio.event(enemy.isBoss?'boss':'explode');
      if(enemy.isBoss) {victoryOrigin=enemy.position.clone();bossDefeated=true;boss=null;bossBeams.forEach(item=>item.mesh.visible=false);$('#bossHud').style.display='none';}
    }
  }
  function hurtPlayer(damage,continuous=false) {
    if(mode!=='playing'||player.hp<=0||!continuous&&player.hit>elapsed)return;
    const hit=absorbDamage(player,damage,elapsed);
    if(!continuous) {
      player.hit=elapsed+.8;cameraShake=reducedMotion?0:.8;
      audio.event(hit.hullDamage>0?'hurt':'shield');
      burst(player.position,hit.hullDamage>0?0xff7892:0x78edff,2,.25);
      if(hit.absorbed>0)vfx.burst(player.position,{color:0x78eaff,size:3,duration:.35,kind:'shield'});
    }
    if(player.hp<=0){
      player.mesh.visible=false;
      if(!coop||!aliveActors().length)endGame(false);
      else combatNotice(`${player.pilotName} · 战机受损`,'队友继续作战 · 完成航段后补给复飞','warning',5,5);
    }
  }
  function updateEffects(dt) {
    for(const effect of effectPool) {
      if(!effect.active)continue;
      effect.life-=dt;effect.position.z+=speed*dt;
      effect.mesh.position.copy(effect.position);effect.mesh.quaternion.copy(camera.quaternion);
      effect.mesh.scale.setScalar(effect.size*(1+(effect.duration-effect.life)*4));effect.mesh.material.opacity=Math.max(0,effect.life/effect.duration);
      if(effect.life<=0) {effect.active=false;effect.mesh.visible=false;}
    }
  }
  function availableUpgrades() {
    return Object.keys(upgrades).filter(id=>{
      const type=upgrades[id].type;
      return (type==='all'||type==='main'||type==='missile'&&(mods.missilePod||coop&&loadoutStats?.missileCount))&&(mods[id]||0)<upgrades[id].max;
    });
  }
  function choiceHTML(id,starter=false) {
    const upgrade=upgrades[id];
    return `<button class="choice" data-upgrade="${id}"><span class="ico">${upgrade.icon}</span><span><b>${upgrade.name}</b><small>${upgrade.desc}</small></span><span class="tag">${starter?'初始模块':`LV.${(mods[id]||0)+1}`}</span></button>`;
  }
  function showUpgrade() {
    paused=true;clearInput();audio.stopMusic();
    if(coop){
      if(coop.role!=='host')return;
      const players=coop.actors.map(actor=>useActor(actor,()=>{
        const offers=shuffledUpgrades();return {id:actor.id,offers,selected:offers.length?null:''};
      }));
      coop.upgrade=true;coop.upgradeState={revision:++coop.upgradeRevision,stage,players};coop.pendingChoice=null;coop.upgradeUiKey='';
      if(players.every(pilot=>pilot.selected!==null)){finishCoopUpgrade();return;}
      renderCoopUpgrade();publishCoop();return;
    }
    resetUpgradeCopy();
    $('#upgradeChoices').innerHTML=shuffledUpgrades().map(id=>choiceHTML(id)).join('');$('#upgradeModal').classList.remove('hidden');
  }
  function shuffledUpgrades() {
    const pool=availableUpgrades();
    for(let i=pool.length-1;i>0;i--) {const j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]];}
    return pool.slice(0,3);
  }
  function resetUpgradeCopy() {
    $('#upgradeModal h2').textContent='战地整备 · 三选一';
    $('#upgradeModal .sub').innerHTML='下一航段补给：修复 25% 装甲，补满护盾与能量<br>选择一项本局强化，继续向母舰推进';
  }
  function renderCoopUpgrade() {
    if(!coop)return;
    const state=coop.upgradeState,pilot=state?.players.find(item=>item.id===coop.localId);
    if(!coop.upgrade||!state||!pilot){coop.upgradeUiKey='';$('#upgradeModal').classList.add('hidden');return;}
    const submitted=pilot.selected!==null?pilot.selected:coop.pendingChoice?.revision===state.revision?coop.pendingChoice.choice:null;
    const key=JSON.stringify([state.revision,pilot.offers,submitted,pilot.selected!==null]);
    if(key===coop.upgradeUiKey)return;coop.upgradeUiKey=key;
    $('#pauseModal').classList.add('hidden');$('#upgradeModal h2').textContent=submitted===null?'选择你的战机强化':pilot.selected===null?'强化已提交':'强化已确认';
    $('#upgradeModal .sub').innerHTML=submitted===null?'强化仅作用于你的战机，双方各自选择一项<br>两位飞行员都确认后，一起进入下一航段':'你的选择已提交，请等待队友完成整备<br>两位飞行员都确认后，一起进入下一航段';
    $('#upgradeChoices').innerHTML=submitted===null?pilot.offers.map(id=>choiceHTML(id)).join(''):`<p class="sub">${submitted?`已选择「${upgrades[submitted].name}」`:'本机强化已满'} · 等待队友</p>`;
    $('#upgradeModal').classList.remove('hidden');
  }
  function applyUpgrade(id) {
    mods[id]=(mods[id]||0)+1;
    if(id==='armor') {player.maxHp+=15;player.hp=Math.min(player.maxHp,player.hp+25);}
    if(id==='shield'){player.maxShield+=15;player.shield=Math.min(player.maxShield,player.shield+15);player.shieldRecovery=(loadoutStats?.shieldRecovery??config.shield?.recovery??15)*(1+mods.shield*.1);}
    if(id==='missilePod')missileClock=.6;
    if(id==='missilePod'||id==='multiMissile')refreshRuntimeEquipment();
  }
  function finishCoopUpgrade() {
    if(coop?.role!=='host'||!coop.upgrade||!coop.upgradeState?.players.every(pilot=>pilot.selected!==null))return;
    coop.upgrade=false;coop.upgradeState=null;coop.pendingChoice=null;coop.upgradeUiKey='';
    $('#upgradeModal').classList.add('hidden');paused=false;if(pendingStage)advanceStage();audio.startMusic();last=performance.now();updateHUD();publishCoop();
  }
  function acceptCoopUpgrade(senderId,data) {
    if(coop?.role!=='host'||!coop.upgrade||!paused||!pendingStage||mode!=='playing')return;
    const state=coop.upgradeState,pilot=state?.players.find(item=>item.id===senderId),actor=coop.actors.find(item=>item.id===senderId);
    if(!pilot||!actor||data.revision!==state.revision||data.stage!==stage||state.stage!==stage||typeof data.choice!=='string'||!pilot.offers.includes(data.choice))return;
    if(pilot.selected!==null){if(pilot.selected===data.choice)publishCoop();return;}
    if(!useActor(actor,()=>availableUpgrades().includes(data.choice)))return;
    useActor(actor,()=>applyUpgrade(data.choice));pilot.selected=data.choice;
    renderCoopUpgrade();updateHUD();
    if(state.players.every(item=>item.selected!==null))finishCoopUpgrade();else publishCoop();
  }
  function retryCoopChoice(dt) {
    if(coop?.role!=='guest'||!coop.pendingChoice)return;
    coop.choiceClock+=dt;if(coop.choiceClock<.4)return;coop.choiceClock=0;
    coop.send({kind:'upgrade-choice',runId:coop.runId,...coop.pendingChoice});
  }
  function chooseCoopUpgrade(id) {
    const state=coop?.upgradeState,pilot=state?.players.find(item=>item.id===coop.localId);
    if(!coop?.upgrade||!state||!pilot||pilot.selected!==null||coop.pendingChoice||!pilot.offers.includes(id))return;
    const choice={revision:state.revision,stage:state.stage,choice:id};
    if(coop.role==='host'){acceptCoopUpgrade(coop.localId,choice);return;}
    coop.pendingChoice=choice;coop.choiceClock=0;renderCoopUpgrade();coop.send({kind:'upgrade-choice',runId:coop.runId,...choice});
  }
  $('#upgradeChoices').onclick=event=>{
    const button=event.target.closest('[data-upgrade]');
    if(!button||mode!=='playing'||!paused||$('#upgradeModal').classList.contains('hidden'))return;
    if(coop){audio.unlock();audio.event('upgrade');chooseCoopUpgrade(button.dataset.upgrade);return;}
    if(!availableUpgrades().includes(button.dataset.upgrade))return;
    audio.unlock();audio.event('upgrade');const id=button.dataset.upgrade;applyUpgrade(id);
    $('#upgradeModal').classList.add('hidden');paused=false;if(pendingStage)advanceStage();audio.startMusic();last=performance.now();updateHUD();
  };
  function advanceStage() {
    if(!mission.snapshot().complete)return;
    if(stage===stages.length) {endGame(true);return;}
    enemies.forEach(releaseEnemy);[...shots,...enemyShots].forEach(releaseProjectile);enemies=[];shots=[];enemyShots=[];boss=null;
    aimTarget=missileTarget=null;hitConfirmUntil=missileFlashUntil=0;
    bossBeams.forEach(item=>item.mesh.visible=false);missileClock=.6;
    mission.advance();stage=mission.snapshot().stage;stageElapsed=stageCombatElapsed=0;spawnClock=.8;wave=0;bossSpawned=bossDefeated=pendingStage=false;
    player.hp=Math.min(player.maxHp,player.hp+player.maxHp*.25);player.shield=player.maxShield;player.energy=flightManeuver.maxEnergy;player.lastDamage=-100;
    if(coop)for(const actor of coop.actors){if(actor!==player){actor.hp=Math.min(actor.maxHp,actor.hp+actor.maxHp*.25);actor.shield=actor.maxShield;actor.energy=actor.maxEnergy;actor.lastDamage=-100;}actor.mesh.visible=true;actor.hazardHits.clear();}
    hazards.reset(stage);environment.setSector(stage);audio.setScene?.('battle');
    $('#bossHud').style.display='none';
    combatNotice(`${String(stage).padStart(2,'0')} · ${stages[stage-1].title}`,'战术强化已装载 · 护盾与机动能量补充完毕','break',3.5,4);
  }
  function pauseGame() {
    if(coop){clearInput();if(mode==='playing'&&!coop.upgrade&&$('#upgradeModal').classList.contains('hidden')){$('#pauseModal h2').textContent='联合作战菜单';$('#pauseModal .sub').textContent='战场持续进行，队友仍在作战';$('#quit').textContent='退出作战 · 返回联机大厅';$('#pauseModal').classList.remove('hidden');}return;}
    clearInput();if(mode!=='playing'||paused)return;
    paused=true;audio.stopMusic();$('#pauseModal').classList.remove('hidden');updateHUD();
  }
  $('#pause').onclick=()=>{audio.unlock();audio.event('ui');pauseGame();};
  $('#resume').onclick=()=>{if(portrait)return;audio.unlock();audio.startMusic();clearInput();paused=false;last=performance.now();$('#pauseModal').classList.add('hidden');updateHUD();};
  $('#quit').onclick=toHangar;$('#toHangar').onclick=toHangar;
  $('#again').onclick=()=>{
    if(coop){stopCoop('已返回联机大厅');return;}
    audio.unlock();$('#resultModal').classList.add('hidden');
    if(activeLoadout){start(selected,lastStarter);return;}
    $('#starterChoices').innerHTML=planeDefs[selected].starter.map(id=>choiceHTML(id,true)).join('');$('#starterModal').classList.remove('hidden');
  };
  function endGame(win) {
    mode='result';setMode(mode);paused=true;clearInput();cancelAnimationFrame(raf);
    $('#resultTitle').textContent=win?'星渊突围成功':'战机失去响应';$('#resultEyebrow').textContent=win?'MISSION COMPLETE':'MISSION FAILED';
    $('#resultScore').textContent=score.toLocaleString();$('#resultLevel').textContent=level-1;$('#resultKills').textContent=kills;$('#resultTime').textContent=`${Math.floor(elapsed)}s`;
    $('#resultDodges').textContent=stats.perfectDodges;audio.setScene?.('result');audio.event(win?'victory':'defeat');
    $('#resultModal').classList.remove('hidden');updateHUD();
    if(coop&&!coop.endSent){coop.endSent=true;publishCoop();onCoopEnd({win,score,kills});}
  }
  function setHUDText(selector,value) {
    const node=$(selector);
    if(node.textContent!==value)node.textContent=value;
  }
  function setHUDStyle(selector,property,value) {
    const style=$(selector).style;
    if(style[property]!==value)style[property]=value;
  }
  function updateHUD() {
    if(!player)return;
    const missileInstalled=Boolean(mods.missilePod||coop&&loadoutStats?.missileCount);
    const mainLocked=Boolean(livingTarget(aimTarget));
    const secondaryLocked=Boolean(livingTarget(missileTarget));
    const missionState=coop?.role==='guest'&&coop.worldMission?coop.worldMission:mission.snapshot();
    let completed=0,total=0;
    for(const item of missionState.objectives){completed+=item.current;total+=item.target;}
    total=total||1;
    setHUDText('#levelLiveText',`阶段 ${stage}`);setHUDText('#levelXpText',`${completed} / ${total}`);
    setHUDStyle('#levelFill','transform',`scaleX(${clamp(completed/total,0,1)})`);
    setHUDStyle('#playerHpFill','width',`${clamp(player.hp/player.maxHp,0,1)*100}%`);
    setHUDText('#playerHpText',`${Math.max(0,Math.ceil(player.hp))} / ${player.maxHp}`);
    if(boss)setHUDStyle('#bossBar','width',`${clamp(boss.hp/boss.maxHp,0,1)*100}%`);
    setHUDText('#scoreText',score.toLocaleString());setHUDText('#comboText',String(combo));
    const gain=$('#scoreGainText'),hideGain=elapsed>=scoreGainUntil;
    if(gain.hidden!==hideGain)gain.hidden=hideGain;
    if(!hideGain)setHUDText('#scoreGainText',`${scoreGainLabel} +${scoreGain.toLocaleString()}${mods.magnet?` · 回收 +${mods.magnet*25}%`:''}`);
    if(coop){
      const ally=coop.actors.find(actor=>actor!==player),selection=coop.upgradeState?.players.find(pilot=>pilot.id===coop.localId),waiting=selection?.selected!==null||!!coop.pendingChoice;
      setHUDText('#flightStatus',`双人·强敌 ${stage}/${stages.length} · ${ally.pilotName} ${ally.hp>0?`${Math.ceil(ally.hp)}/${ally.maxHp}`:'等待航段复飞'}${player.hp<=0?' · 观战中':''}${coop.upgrade?waiting?' · 等待队友强化':' · 选择个人强化':''}`);
    }else setHUDText('#flightStatus',`${String(stage).padStart(2,'0')} / ${stages.length} · ${stages[stage-1].sector}${boss?(!bossReady(boss)||boss.position.z<-92?' · 首领接近':' · 首领交战'):` · 敌群 ${String(wave).padStart(2,'0')}`}`);
    const missileStatus=$('#missileStatus');
    setHUDText('#missileStatus',!missileInstalled?'副武器 · 未装配':elapsed<missileFlashUntil?'◆ 导弹发射':missileClock>0?`◆ 导弹装填 ${Math.max(.1,missileClock).toFixed(1)}s`:secondaryLocked?'◆ 导弹锁定':'◆ 导弹就绪 · 等待锁定');
    missileStatus.classList.toggle('launching',elapsed<missileFlashUntil);
    missileStatus.classList.toggle('ready',Boolean(missileInstalled&&missileClock<=0));
    setHUDText('#energyText',`${Math.floor(player.energy)} / ${Math.round(flightManeuver.maxEnergy)}`);
    setHUDStyle('#energyFill','transform',`scaleX(${player.energy/flightManeuver.maxEnergy})`);
    $('#rollButton').classList.toggle('perfect-ready',player.roll>0&&!player.rollPerfectUsed&&config.maneuver.rollDuration-player.roll<=dodgeConfig.window);
    const counterRemaining=Math.max(0,player.counterUntil-elapsed);
    $('#counterStatus').classList.toggle('hidden',counterRemaining===0);
    if(counterRemaining>0)setHUDText('#counterStatus',`反击强化 · 主炮 +${Math.round((dodgeConfig.damageMultiplier-1)*100)}% · ${counterRemaining.toFixed(1)}s`);
    $('#flightReticle').classList.toggle('counter-ready',counterRemaining>0);
    $('#combatNotice').classList.toggle('hidden',elapsed>=noticeUntil);
    if(boss&&!bossReady(boss))setHUDText('#bossCaption',boss.entrance.phase==='warning'?'舰影预警 · 即将进入战区':'首领入场 · 到位后开放锁定');
    else if(boss?.parts) {
      setHUDText('#bossCaption',boss.coreOpen?(boss.type==='mothership'?'核心过载 · 躲开反击并集中火力':'核心开放 · 集中火力'):'本体可受伤 · 拆除弱点可削弱防御与火力');
    } else if(boss)setHUDText('#bossCaption','首领装甲 / HOSTILE');
    // Keep the reticle on the player's aim so lining up targets stays readable.
    projection.copy(coop?.role==='guest'?player.mesh.position:player.position).addScaledVector(player.direction,config.combat.aimDistance).project(camera);
    $('#flightReticle').style.left=`${(projection.x+1)*50}%`;$('#flightReticle').style.top=`${(1-projection.y)*50}%`;
    $('#flightReticle').classList.toggle('locked',mainLocked);
    $('#flightReticle').classList.toggle('hit',elapsed<hitConfirmUntil);
    const targetMarker=$('#targetMarker'),marked=secondaryLocked?missileTarget:mainLocked&&aimTarget.isBossPart?aimTarget:null;
    targetMarker.classList.toggle('hidden',!marked);
    targetMarker.classList.toggle('missile-locked',Boolean(marked&&marked===missileTarget));
    if(marked) {
      projection.copy(coop?.role==='guest'&&!marked.isBossPart?marked.mesh.position:marked.position).project(camera);
      targetMarker.style.left=`${(projection.x+1)*50}%`;targetMarker.style.top=`${(1-projection.y)*50}%`;
      const label=marked.isBossPart?(marked.id==='core'?(marked.owner.coreOpen?'核心暴露':'核心装甲'):marked.label):'';
      setHUDText('#targetLabel',marked.isBossPart&&marked.id!=='core'?'':label?`${label}${marked===missileTarget?' · 导弹锁定':''}`:'导弹锁定');
    }
    cinematicHUD.update({camera,mission:missionState,hazard:hazards.state,player,enemies,boss,stage,quality,elapsed,
      missileCooldown:missileClock,missileInterval:missileReloadSec(config.weapons.missile,loadoutStats,mods.reload),
      missileLocked:secondaryLocked,missileInstalled,missilePod:mods.multiMissile?'swarm':activeLoadout?.missile,maneuver:flightManeuver,
      mainWeapon:planeDefs[selected].mainName,useRenderedPositions:coop?.role==='guest'});
    if(testOutput)testOutput.textContent=JSON.stringify(snapshot());
  }
  function pointerTarget(event) {
    // A fixed gesture anchor keeps mouse steering independent of camera motion.
    const rect=canvas.getBoundingClientRect();
    const dx=(event.clientX-input.originX)/Math.max(1,rect.width)*config.flight.boundsX*2;
    const dy=(input.originY-event.clientY)/Math.max(1,rect.height)*config.flight.boundsY*2;
    player.target.set(clamp(dragAnchor.x+dx,-config.flight.boundsX,config.flight.boundsX),clamp(dragAnchor.y+dy,-config.flight.boundsY,config.flight.boundsY),0);
  }
  canvas.addEventListener('pointerdown',event=>{
    if(!active()||input.pointer!==null||event.pointerType==='touch'&&event.clientX>innerWidth*.65)return;
    audio.unlock();input.pointer=event.pointerId;input.touch=event.pointerType==='touch';canvas.setPointerCapture(event.pointerId);
    input.originX=event.clientX;input.originY=event.clientY;
    if(input.touch) {
      $('#steeringPad').style.left=`${event.clientX}px`;$('#steeringPad').style.top=`${event.clientY}px`;$('#steeringPad').classList.add('active');
    } else {dragAnchor.copy(player.position);pointerTarget(event);}
  });
  canvas.addEventListener('pointermove',event=>{
    if(!active()||event.pointerId!==input.pointer)return;
    if(input.touch) {
      const dx=event.clientX-input.originX,dy=event.clientY-input.originY,norm=Math.max(62,Math.hypot(dx,dy));
      input.x=dx/norm;input.y=-dy/norm;$('#steeringKnob').style.transform=`translate(calc(-50% + ${input.x*35}px),calc(-50% - ${input.y*35}px))`;
    } else pointerTarget(event);
  });
  function endPointer(event) {
    if(event.pointerId!==input.pointer)return;
    input.pointer=null;input.x=input.y=0;resetSteeringPad();
    if(player&&input.touch&&coop?.role!=='guest')player.target.copy(player.position);
  }
  ['pointerup','pointercancel','lostpointercapture'].forEach(type=>canvas.addEventListener(type,endPointer));
  addEventListener('keydown',event=>{
    if(mode!=='playing')return;
    if(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftLeft','ShiftRight','Space','KeyX','Escape'].includes(event.code))event.preventDefault();
    if(event.code==='Escape'&&!event.repeat) {pauseGame();return;}
    if(!active())return;
    if((event.code==='Space'||event.code==='KeyX')&&!event.repeat)roll();else keys.add(event.code);
  });
  addEventListener('keyup',event=>keys.delete(event.code));
  $('#boostButton').addEventListener('pointerdown',event=>{
    event.preventDefault();if(!active())return;audio.unlock();audio.event('boost');input.boost=true;event.currentTarget.setPointerCapture(event.pointerId);
  });
  ['pointerup','pointercancel','lostpointercapture'].forEach(type=>$('#boostButton').addEventListener(type,()=>{input.boost=false;setBoostActive(false);}));
  $('#rollButton').onclick=()=>{audio.unlock();roll();};
  addEventListener('blur',pauseGame);
  document.addEventListener('visibilitychange',()=>{
    clearInput();
    if(document.visibilityState!=='visible') {audio.stopMusic();pauseGame();}
    else if(mode==='hangar')audio.startMusic();
  });

  // Explicitly opt-in local QA controls exercise the same combat update and collision paths.
  const testMode=new URLSearchParams(location.search).get('flightTest')==='1';
  let testOutput=null;
  let testAutopilot=false;
  let testWaveSuppressed=false;
  function hostileSnapshot(enemy) {
    const cannonState=enemy.parts?{parts:enemy.parts.map(part=>({id:part.id,hp:part.hp,maxHp:part.maxHp,lastDamage:part.lastDamage,position:part.position.toArray(),radius:part.radius,active:part.active})),corePosition:enemy.core.position.toArray(),coreOpen:enemy.coreOpen,bossAttackState:enemy.bossAttackState,attackSide:enemy.attackSide,attackPhase:enemy.attackPhase,attackTimer:enemy.attackTimer}:{};
    const visiblePorts=Object.fromEntries(Object.entries(enemy.ports||{}).map(([kind,ports])=>[kind,ports.filter((port,index)=>kind==='launch'&&enemy.type==='carrier'?carrierBayActive(enemy,index):!enemy.parts||!port.userData.bossPart||port.userData.bossPart==='core'||enemy.parts.find(part=>part.id===port.userData.bossPart)?.active).map(port=>port.getWorldPosition(new THREE.Vector3()).toArray())]));
    const entrance=enemy.entrance?{phase:enemy.entrance.phase,progress:enemy.entrance.progress,elapsed:enemy.entrance.elapsed,duration:enemy.entrance.duration,origin:enemy.entrance.origin.toArray(),target:enemy.entrance.target.toArray()}:null;
    return {...cannonState,entrance,attackState:enemy.attackState,warningRemaining:enemy.warningRemaining,attackTarget:enemy.attackTarget?.toArray(),attackLocked:enemy.attackLocked,airframeName:enemy.airframeName,airframeDesign:enemy.airframeDesign,carrierLaunch:enemy.carrierLaunch??null,velocity:enemy.velocity.toArray(),ports:visiblePorts};
  }
  function snapshot() {
    return {coop:coop?{role:coop.role,runId:coop.runId,actors:coop.actors.map(actor=>({id:actor.id,hp:actor.hp,maxHp:actor.maxHp,shield:actor.shield,energy:actor.energy,position:actor.position.toArray(),visualPosition:actor.mesh.position.toArray(),target:actor.target.toArray(),renderCorrection:actor.renderCorrection?.toArray()||[0,0,0],mods:{...actor.mods},roll:actor.roll,shotClock:actor===player?shotClock:actor.shotClock,missileClock:actor===player?missileClock:actor.missileClock,missileCount:actor.loadoutStats?.missileCount})),lastSeq:coop.lastSeq,network:{...coop.network},presentation:coop.presentation?{time:coop.presentation.time,latestTime:coop.presentation.latestTime,extrapolation:coop.presentation.extrapolation,buffered:coop.presentation.buffered}:null,upgrade:coop.upgrade,upgradeState:coop.upgradeState,pendingChoice:coop.pendingChoice}:null,fps:measuredFps,victoryTime,mission:mission.snapshot(),hazard:hazards.snapshot(),quality,pendingStage,laserBeams:bossBeams.filter(item=>item.mesh.visible).map(item=>({origin:item.origin.toArray(),direction:item.direction.toArray(),target:item.target.toArray(),length:config.laser.length,radius:config.laser.radius})),mode,paused,portrait,selected,loadout:activeLoadout?{...activeLoadout}:null,loadoutStats:loadoutStats?{...loadoutStats}:null,stage,elapsed,stageElapsed,stageCombatElapsed,distance,speed,level,kills,score,xp,mods:{...mods},stats:{...stats},aim:{target:aimTarget?.hp>0?aimTarget.position.toArray():null,direction:aimDirection.toArray(),missileLocked:Boolean(missileTarget?.hp>0)},weaponClocks:{main:shotClock,missile:missileClock},availableUpgrades:availableUpgrades(),player:player?{perfectDodges:player.perfectDodges,counterRemaining:Math.max(0,player.counterUntil-elapsed),rollPerfectUsed:player.rollPerfectUsed,shield:player.shield,maxShield:player.maxShield,lastDamage:player.lastDamage,hp:player.hp,maxHp:player.maxHp,energy:player.energy,mainPorts:player.mainPorts.map(port=>port.getWorldPosition(new THREE.Vector3()).toArray()),missilePorts:player.missilePorts.map(port=>port.getWorldPosition(new THREE.Vector3()).toArray()),roll:player.roll,position:player.position.toArray(),direction:player.direction.toArray()}:null,boss:boss?{type:boss.type,...hostileSnapshot(boss),hp:boss.hp,maxHp:boss.maxHp,position:boss.position.toArray(),laserState:boss.laserState,laserTimer:boss.laserTimer}:null,enemies:enemies.length,shots:shots.length,enemyShots:enemyShots.length,projectiles:shots.map(shot=>({netId:shot.netId,ownerId:shot.ownerId,visualPosition:shot.mesh.position.toArray(),kind:shot.kind,position:shot.position.toArray(),launchPosition:shot.launchPosition?.toArray()??null,direction:shot.direction.toArray(),damage:shot.damage,targetPresent:Boolean(shot.target),targetPosition:shot.target?.position.toArray()??null})),hostileProjectiles:enemyShots.map(shot=>({netId:shot.netId,visualPosition:shot.mesh.position.toArray(),kind:shot.kind,position:shot.position.toArray(),launchPosition:shot.launchPosition?.toArray()??null,direction:shot.direction.toArray(),damage:shot.damage})),enemyDetails:enemies.map(enemy=>({...hostileSnapshot(enemy),visible:enemy.mesh.visible,entryDelay:enemy.entry?.delay??0,entryStarted:enemy.entry?.started??false,entryOrigin:enemy.entry?.started?enemy.entry.origin.toArray():null,entryBlend:enemy.entry?.blend??0,hp:enemy.hp,maxHp:enemy.maxHp,visualPosition:enemy.mesh.position.toArray(),position:enemy.position.toArray(),radius:enemy.radius,isBoss:enemy.isBoss,kind:enemy.kind,pattern:enemy.pattern,phase:enemy.phase,motion:enemy.motion.toArray(),rotation:enemy.mesh.rotation.toArray().slice(0,3),entryDirection:enemy.entry?.direction??'front',entryProgress:enemy.entry?.progress??1,entryHold:enemy.entry?.hold??0,entryDuration:enemy.entry?.duration??0,shootClock:enemy.shoot,entryTarget:enemy.entry?.target.toArray()??null})),pools:{enemies:enemyPool.length,shots:projectilePool.length,effects:effectPool.length},gpu:renderer.info?.memory};
  }
  if(testMode) {
    const panel=document.createElement('div');panel.id='flightTestPanel';panel.style.cssText='position:fixed;z-index:100;bottom:3px;left:3px;font:10px monospace;background:#07152ddd;color:white;max-width:380px';
    testOutput=document.createElement('output');testOutput.id='flightTestState';testOutput.style.cssText='display:block;max-height:65px;overflow:auto';panel.append(testOutput);
    for(const [label,action] of [
      ['阶段 1',()=>testStage(1)],['阶段 2',()=>testStage(2)],['阶段 3',()=>testStage(3)],['阶段 4',()=>testStage(4)],
      ['Boss 1',()=>testBoss(1)],['Boss 2',()=>testBoss(2)],['Boss 3',()=>testBoss(3)],['Boss 4',()=>testBoss(4)],
      ['Boss 入场 1',()=>testBoss(1,'cannons',true)],['Boss 入场 2',()=>testBoss(2,'laser',true)],['Boss 入场 3',()=>testBoss(3,'carrier',true)],['Boss 入场 4',()=>testBoss(4,'mothership',true)],
      ['入场定格',()=>{if(!player)start(selected,'rapid');testBoss(4,'mothership',true);stepTest(config.bossEntry.warningDuration+config.bossEntry.duration*.65);paused=true;clearInput();audio.stopMusic();}],
      ['解除护盾',()=>{if(boss?.parts)for(const part of boss.parts)if(part.active)hurtEnemy(part,part.hp);}],
      ['任务完成',()=>{for(const objective of stages[stage-1].objectives||[])for(let i=0;i<objective.target;i++)mission.record({type:objective.type,id:`qa-${objective.id}-${i}`,partId:objective.partIds?.[i]});}],
      ['炮台预警',()=>testCannonState(false)],['核心暴露',()=>testCannonState(true)],
      ['精准闪避',()=>{
        start(selected,'rapid');bossSpawned=true;
        const shot=acquireProjectile('bullet',true);shot.position.copy(player.position);shot.position.z=-6;
        shot.previous.copy(shot.position);shot.launchPosition=shot.position.clone();shot.direction.set(0,0,1);
        shot.velocity.set(0,0,config.combat.enemyShotSpeed);shot.committedAim=true;shot.damage=9;shot.radius=.35;
        enemyShots.push(shot);roll();stepTest(.12);paused=true;clearInput();
      }],
      ['导弹定格',()=>{start(selected,'missilePod');testBoss(1);boss.position.set(5,2,-65);boss.previous.copy(boss.position);missileClock=0;stepTest(.15);paused=true;clearInput();}],
      ['激光定格',()=>{start(selected,'rapid');testBoss(2);player.position.set(-8,9,0);player.previous.copy(player.position);player.target.copy(player.position);stepTest(5.7);paused=true;clearInput();}],
      ['靶机测试',()=>{if(!player)return;enemies.forEach(releaseEnemy);enemies=[];boss=null;bossSpawned=true;testWaveSuppressed=true;spawnEnemy('cannon',new THREE.Vector3(9,2,-95),0);}],
      ['敌机图鉴',()=>testHostiles()],
      ['单发敌机',()=>testHostiles('single')],['散射敌机',()=>testHostiles('multi')],['炮艇敌机',()=>testHostiles('cannon')],
      ['左侧入场',()=>testEntry(0)],['右侧入场',()=>testEntry(1)],
      ['上方入场',()=>testEntry(2)],['下方入场',()=>testEntry(3)],
      ['残骸闪避',()=>testWrecks()],['残骸定格',()=>testWrecks(true)],
      ['推进 10 秒',()=>stepTest(10)],['推进 30 秒',()=>stepTest(30)],
      ['流程测试',()=>{testAutopilot=!testAutopilot;if(testAutopilot&&player)player.hp=player.maxHp=100000;}],
      ['无敌测试',()=>{if(player)player.hp=player.maxHp=100000;}],
      ['锁定射击',()=>{if(!player)return;const target=boss||enemies.find(enemy=>enemy.hp>0);if(target){player.position.x=player.target.x=target.position.x;player.position.y=player.target.y=target.position.y;player.direction.copy(forward);}}],
      ['战场定格',()=>{paused=!paused;clearInput();if(paused)audio.stopMusic();else audio.startMusic();}],
      ['隐藏测试面板',()=>panel.classList.add('hidden')],
    ]) {const button=document.createElement('button');button.textContent=label;button.onclick=()=>{action();updateHUD();};panel.append(button);}
    document.body.append(panel);
    function stepTest(seconds) {
      if(!player||portrait)return;
      for(let i=0;i<seconds*60&&mode==='playing';i++) {
        if(paused&&testAutopilot) {
          const choice=$('#upgradeModal:not(.hidden) [data-upgrade]');
          if(choice)choice.click();
        }
        if(paused)break;
        update(1/60);
        updatePresentation();
      }
      last=performance.now();compositor.render(scene,camera);
    }
    function testWrecks(freeze=false) {
      start(selected,activeLoadout||'missilePod');testWaveSuppressed=true;stageElapsed=8;hazards.trigger();
      if(freeze){stepTest(4.8);paused=true;clearInput();audio.stopMusic();}
    }
    function testStage(number) {
      if(!player)start(selected,activeLoadout||'missilePod');
      testBoss(number,stages[number-1].boss);
      testWaveSuppressed=false;
      combatNotice(`${String(number).padStart(2,'0')} · ${stages[number-1].title}`,'任务目标已更新 · 自动武器就绪','break',3,5);
      if(!stages[number-1].boss){bossSpawned=false;spawnClock=.8;}
    }
    function testBoss(number,overrideType=['cannons','laser','carrier','mothership'][number-1],animateEntrance=false) {
      if(!player)return;
      enemies.forEach(releaseEnemy);enemies=[];[...shots,...enemyShots].forEach(releaseProjectile);shots=[];enemyShots=[];
      aimTarget=missileTarget=null;hitConfirmUntil=missileFlashUntil=0;
      stage=number;mission.setStage(number);pendingStage=false;testWaveSuppressed=true;hazards.reset(stage);environment.setSector(stage);stageElapsed=stageCombatElapsed=0;bossSpawned=false;bossBeams.forEach(item=>item.mesh.visible=false);if(overrideType)spawnBoss(overrideType,animateEntrance);paused=false;
      document.querySelectorAll('.modal').forEach(modal=>modal.classList.add('hidden'));
    }
    function testCannonState(exposed) {
      start(selected,'rapid');testBoss(1);boss.position.z=-72;
      for(let frame=0;frame<600&&boss&&(exposed?!boss.coreOpen:boss.bossAttackState!=='warning');frame++)stepTest(1/60);
      stepTest(exposed?.08:.25);
      paused=true;clearInput();
    }
    function testEntry(pattern) {
      start(selected,'rapid');bossSpawned=true;testWaveSuppressed=true;wave=pattern;spawnWave();
      stepTest(1.6);paused=true;clearInput();
    }
    function testHostiles(kind=null) {
      start(selected,'rapid');bossSpawned=true;testWaveSuppressed=true;
      const kinds=kind?[kind]:['single','multi','cannon'];
      for(let index=0;index<kinds.length;index++) {
        const enemy=spawnEnemy(kinds[index],new THREE.Vector3(kind?0:(index-1)*12,4,kind?-70:-20),0);
        if(!enemy)continue;
        enemy.hp=enemy.maxHp=100000;enemy.shoot=kind?0:100;
      }
      if(kind)stepTest(tactics[kind].warning+.05);
      paused=true;clearInput();compositor.render(scene,camera);
    }
  }
  return {start,toHangar,choiceHTML,startCoop,receiveCoop,stopCoop};
}
