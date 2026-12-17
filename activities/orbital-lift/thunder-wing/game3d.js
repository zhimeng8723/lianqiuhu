import {createGameAudio} from './playloop-audio.js?v=mobile-hd-cors-1';
import {createFlightCombat} from './flight-combat.js?v=sortie-hud-1';
import {EQUIPMENT_SLOTS,EQUIPMENT,defaultLoadout,getLoadoutStats,loadLoadouts,saveLoadouts} from './hangar-loadout.js';
import {attachEquipment,disposeEquipment} from './hangar-equipment.js?v=modular-1';
import {createModularAirframe} from './modular-airframes.js?v=stellar-redesign-2';
import {createEnemyAirframe} from './enemy-airframes.js';
import {createHostileBoss} from './hostile-bosses.js?v=stellar-redesign-2';
import {batchHostileModel} from './hostile-batching.js?v=combat-tactics-1';
import {createAssemblyController} from './hangar-assembly.js?v=assembly-inspection-1';
import {createExplodedViewController} from './hangar-exploded.js?v=assembly-inspection-1';
import {createHardpointControls} from './hangar-hardpoints.js?v=assembly-inspection-1';
import {createPreviewInteraction} from './hangar-pointer.js';
import {resolveRenderQuality,getRenderPixelRatio} from './render-quality.js?v=mobile-perf-2';
import {createCoopLobbyUI} from './multiplayer/lobby-ui.js?v=coop-presentation-5';
(() => {
  'use strict';
  const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
  const CONFIG=window.THUNDER_WING_CONFIG;
  const airframeStats=(type,mainStyle)=>[
    ['生命',CONFIG.airframes[type].maxHp],['主炮',mainStyle],
    ['射速 (次/秒)',(1/CONFIG.airframes[type].mainInterval).toFixed(2)],['能量',CONFIG.maneuver.maxEnergy],
  ];
  const planeDefs={
    bullet:{name:'游隼截击机',mainName:'集中连射',role:'轻型截击 · 敏捷突入',rarity:'F-01',icon:'➤',color:0x62edff,tags:['集中连射','自由装配'],stats:airframeStats('bullet','集中连射'),starter:['rapid','missilePod']},
    missile:{name:'苍穹多用途',mainName:'三路扇射',role:'多用途 · 攻防均衡',rarity:'F-02',icon:'◆',color:0xff9876,tags:['三路扇射','自由装配'],stats:airframeStats('missile','三路扇射'),starter:['rapid','missilePod']},
    laser:{name:'磐石强袭机',mainName:'双联重炮',role:'重型强袭 · 坚固装甲',rarity:'F-03',icon:'✦',color:0xd894ff,tags:['双联重炮','自由装配'],stats:airframeStats('laser','双联重炮'),starter:['rapid','missilePod']}
  };
  const upgrades={
    twin:{icon:'⫷',name:'增联主炮',desc:'增加 1 路主炮弹道，额外弹道造成 35% 伤害',type:'main',max:2},spread:{icon:'⌁',name:'扇形弹幕',desc:'增加两侧主炮弹道，额外弹道造成 35% 伤害',type:'main',max:2},ice:{icon:'❄',name:'寒冰子弹',desc:'主炮减速敌机，并小幅提升伤害',type:'main',max:3},rapid:{icon:'»',name:'超频供弹',desc:'主炮射击间隔缩短 10%',type:'main',max:3},
    missilePod:{icon:'◆',name:'追踪导弹',desc:'装配导弹副武器，前方锁敌后自动周期发射',type:'all',max:1},
    multiMissile:{icon:'⌁',name:'蜂群弹舱',desc:'每轮增加 1 枚导弹，额外导弹造成 45% 伤害',type:'missile',max:2},warhead:{icon:'✹',name:'聚变战斗部',desc:'导弹伤害增加 4，爆炸范围略微扩大',type:'missile',max:4},reload:{icon:'↻',name:'快速装填',desc:'导弹发射间隔缩短 10%',type:'missile',max:3},split:{icon:'✣',name:'分裂追猎',desc:'爆炸后向附近目标释放破片，造成少量额外伤害',type:'missile',max:2},
    damage:{icon:'↑',name:'火控增幅',desc:'全部武器伤害提升 12%',type:'all',max:4},armor:{icon:'⬡',name:'纳米装甲',desc:'恢复 25 点装甲，装甲上限增加 15',type:'all',max:4},shield:{icon:'◉',name:'再生护盾',desc:'护盾上限增加 15，恢复速度增加 10%',type:'all',max:3},magnet:{icon:'◎',name:'战术回收',desc:'敌机、首领和部件的击破得分增加 25%',type:'all',max:3}
  };
  const app=$('#app'), canvas=$('#game');
  let loadoutStorage=null;
  try{loadoutStorage=window.localStorage}catch{}
  const loadouts=loadLoadouts(loadoutStorage);
  let activeSlot='missile';
  let savedLoadouts=Boolean(loadoutStorage);
  let hardpointControls=null,assemblyController=null,explodedController=null,previewInteraction=null,pendingAssembly=null,assemblyStatusTimer=0,lastPreviewFrame=0;
  let reducedMotion=matchMedia('(prefers-reduced-motion:reduce)').matches;
  let requestedQuality='auto';
  try{requestedQuality=loadoutStorage?.getItem('thunder-wing.quality')||'auto';const motion=loadoutStorage?.getItem('thunder-wing.reduced-motion');if(motion!==null&&motion!==undefined)reducedMotion=motion==='1'}catch{}
  if(!['auto','high','medium','low'].includes(requestedQuality))requestedQuality='auto';
  document.documentElement.classList.toggle('reduced-motion',reducedMotion);
  $$('.quality-setting').forEach(control=>{control.value=requestedQuality;control.onchange=()=>{requestedQuality=control.value;try{loadoutStorage?.setItem('thunder-wing.quality',requestedQuality)}catch{}$$('.quality-setting').forEach(item=>item.value=requestedQuality);dispatchEvent(new CustomEvent('thunder-quality',{detail:{quality:requestedQuality}}))}});
  $$('.motion-setting').forEach(control=>{control.checked=reducedMotion;control.onchange=()=>{reducedMotion=control.checked;try{loadoutStorage?.setItem('thunder-wing.reduced-motion',reducedMotion?'1':'0')}catch{}$$('.motion-setting').forEach(item=>item.checked=reducedMotion);document.documentElement.classList.toggle('reduced-motion',reducedMotion);dispatchEvent(new CustomEvent('thunder-motion',{detail:{reduced:reducedMotion}}))}});
  const assemblyTest=new URLSearchParams(location.search).get('assemblyTest')==='1';
  let assemblyTestPaused=assemblyTest;
  const modelLoader=$('#modelLoader'),modelLoaderFill=$('#modelLoaderFill'),modelLoaderPercent=$('#modelLoaderPercent'),modelLoaderSub=$('#modelLoaderSub');
  const stationPlane=window.parent!==window && new URLSearchParams(location.search).get('stationPlane');
  const fromStation=Object.hasOwn(planeDefs,stationPlane);
  let selected=fromStation?stationPlane:'bullet',state='hangar';
  const audio=createGameAudio({isMusicActive:()=>state==='hangar'||state==='playing',onEnabledChange:refreshSoundButtons});
  const soundToggles=$$('.sound-toggle');
  const uiSound=(type='ui')=>{audio.unlock();audio.event(type)};
  function refreshSoundButtons(){soundToggles.forEach(button=>{button.setAttribute('aria-label',audio.muted?'打开音效':'关闭音效');button.setAttribute('aria-pressed',String(audio.getEnabled()))})}
  soundToggles.forEach(button=>button.onclick=()=>{audio.unlock();audio.setEnabled(!audio.getEnabled())});
  refreshSoundButtons();
  function makeShip(type,enemy=false,forPreview=false,enemyVariant='single'){
    return enemy?batchHostileModel(THREE,createEnemyAirframe(THREE,enemyVariant)):createModularAirframe(THREE,type);
  }
  function makeBoss(bossType){return batchHostileModel(THREE,createHostileBoss(THREE,bossType))}

  function decorateShip(model,type,loadout){
    model.rotation.set(0,0,0);
    attachEquipment(THREE,model,type,loadout);
    return model;
  }

  let coopUI=null;
  function initCombat(resizeHangar,createBackdrop){
    return createFlightCombat({THREE,config:CONFIG,app,canvas,audio,planeDefs,upgrades,makeShip,makeBoss,
      decoratePlayer:decorateShip,resizeHangar,createBackdrop,
      setMode:value=>{state=value;audio.setScene(value==='playing'?'battle':value==='hangar'?'hangar':'result')},
      onCoopEnd:()=>coopUI?.onCombatEnd(),onCoopExit:reason=>coopUI?.onCombatExit(reason)});
  }
  // Walkable deck already provides the ship and previews. A direct sortie
  // needs only the battle context, not three thumbnail contexts and a turntable.
  if(fromStation && new URLSearchParams(location.search).get('direct')==='1'){
    const sortie=window.frameElement?.stationSortie;
    const combat=initCombat(()=>{},sortie?.createBackdrop);
    const loadout=sortie?.loadout??loadouts[selected];
    Object.assign($('#preview3d').dataset,{plane:selected,loadout:JSON.stringify(loadout)});
    $('#launch').onclick=()=>combat.start(selected,loadout);
    modelLoader.classList.add('done');
    return;
  }

  // The preview is a fixed three-quarter top view. Only rotationRoot.rotation.y
  // is ever changed by pointer input; all player hulls use canonical axes.
  function applyPreviewOrientation(){
    // Modular player hulls and their attachment sockets share +Z forward / +Y up.
    preview.modelOrientationRoot.rotation.set(0,0,0);
  }
  function disposePlayerModel(model){
    disposeEquipment(model);
    const geometries=new Set(),materials=new Set();
    model.traverse(object=>{if(object.isMesh){geometries.add(object.geometry);for(const material of (Array.isArray(object.material)?object.material:[object.material]))materials.add(material)}});
    geometries.forEach(geometry=>geometry.dispose());materials.forEach(material=>material.dispose());
  }
  const REFLECTION_QUALITY={low:{strength:.1,resolutionScale:.22,updateInterval:3},medium:{strength:.12,resolutionScale:.32,updateInterval:2},high:{strength:.14,resolutionScale:.45,updateInterval:1}};
  const coarsePointer=matchMedia('(pointer:coarse)').matches,smallViewport=innerWidth<=768,limitedCPU=(navigator.hardwareConcurrency||4)<=4,highDPR=(devicePixelRatio||1)>=2.75;
  const autoReflectionQuality=(coarsePointer||smallViewport)?(limitedCPU||highDPR?'low':'medium'):'high';
  let reflectionQualityName=requestedQuality==='auto'?autoReflectionQuality:requestedQuality;
  const reflectionQuality=REFLECTION_QUALITY[reflectionQualityName];
  // Reflection quality must not lower the aircraft canvas resolution on phones.
  const reflectionOptions={enabled:reflectionQualityName!=='low',strength:reflectionQuality.strength,saturation:.2,contrast:.62,brightness:.9,resolutionScale:reflectionQuality.resolutionScale,updateInterval:reflectionQuality.updateInterval,blurEnabled:false,blurPasses:0};
  const preview={canvas:$('#preview3d'),display:$('#preview3d').parentElement,dragging:false,lastX:0,lastY:0,yawSensitivity:.012,modelScale:1.23,baseScale:new THREE.Vector3(1,1,1),transitioning:false,transitionPhase:'',transitionNext:null,transitionAt:0,flightDirection:new THREE.Vector3(0,0,1),initialFlightDirection:new THREE.Vector3(0,0,1),transitionDirection:new THREE.Vector3(0,0,1),fixedQuaternion:new THREE.Quaternion(),reflectionFrame:0,reflectionDirty:true,reflectionResizeTimer:0,reflectorWorldPosition:new THREE.Vector3(),cameraWorldPosition:new THREE.Vector3(),reflectionNormal:new THREE.Vector3(),reflectionView:new THREE.Vector3(),reflectionTargetPoint:new THREE.Vector3(),reflectionLookAt:new THREE.Vector3(),reflectionRotation:new THREE.Matrix4(),reflectionTextureMatrix:new THREE.Matrix4(),clearColor:new THREE.Color()};
  const FLOOR_Y=-11;
  preview.renderer=new THREE.WebGLRenderer({canvas:preview.canvas,alpha:true,antialias:true,powerPreference:'high-performance'});preview.renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));preview.renderer.shadowMap.enabled=false;preview.renderer.toneMapping=THREE.ACESFilmicToneMapping;preview.renderer.toneMappingExposure=.96;preview.scene=new THREE.Scene();preview.camera=new THREE.PerspectiveCamera(30,1,.1,1000);preview.camera.position.set(104,132,118);preview.camera.up.set(0,1,0);preview.camera.lookAt(0,0,0);preview.scene.add(new THREE.HemisphereLight(0xc4dfff,0x071420,1.45));const pKey=new THREE.DirectionalLight(0xf0f7ff,2.35);pKey.position.set(-72,92,118);pKey.castShadow=false;preview.scene.add(pKey);const pFill=new THREE.DirectionalLight(0x55bcff,1.05);pFill.position.set(65,28,70);preview.scene.add(pFill);const pRim=new THREE.PointLight(0x68d5ff,1.2,220);pRim.position.set(45,24,65);preview.scene.add(pRim);
  preview.rotationRoot=new THREE.Group();preview.modelOrientationRoot=new THREE.Group();preview.modelOrientationRoot.rotation.set(0,0,0);preview.airplaneModel=new THREE.Group();preview.rotationRoot.add(preview.modelOrientationRoot);preview.modelOrientationRoot.add(preview.airplaneModel);preview.yawRoot=preview.rotationRoot;preview.modelRoot=preview.airplaneModel;preview.scene.add(preview.rotationRoot);
  const floorGrid=new THREE.GridHelper(460,46,0x234551,0x122c39);floorGrid.position.y=FLOOR_Y-.3;floorGrid.material.transparent=true;floorGrid.material.opacity=.14;preview.scene.add(floorGrid);
  for(const [radius,opacity] of [[65,.65],[69,.22],[84,.32]]){
    const ring=new THREE.Mesh(new THREE.RingGeometry(radius,radius+.22,128),new THREE.MeshBasicMaterial({color:0x65b9c4,transparent:true,opacity,side:THREE.DoubleSide,depthWrite:false}));
    ring.rotation.x=-Math.PI/2;ring.position.y=FLOOR_Y+.12;preview.scene.add(ring);
  }
  const tickPositions=[];
  for(let i=0;i<72;i++){const angle=i*Math.PI*2/72;for(const r of [73,i%6===0?77:74.3])tickPositions.push(Math.sin(angle)*r,FLOOR_Y+.14,Math.cos(angle)*r)}
  const tickGeometry=new THREE.BufferGeometry();tickGeometry.setAttribute('position',new THREE.Float32BufferAttribute(tickPositions,3));preview.scene.add(new THREE.LineSegments(tickGeometry,new THREE.LineBasicMaterial({color:0x517f8b,transparent:true,opacity:.5})));
  const groundMat=new THREE.MeshPhysicalMaterial({color:0x010509,metalness:.35,roughness:.75,clearcoat:.32,clearcoatRoughness:.6,transparent:true,opacity:.62,depthWrite:false,side:THREE.DoubleSide});const ground=new THREE.Mesh(new THREE.CircleGeometry(75,96),groundMat);ground.rotation.x=-Math.PI/2;ground.position.set(0,FLOOR_Y,0);ground.scale.set(1,1,1);ground.receiveShadow=false;ground.renderOrder=0;preview.scene.add(ground);
  const floorGlowMat=new THREE.MeshBasicMaterial({color:0x42b8c8,transparent:true,opacity:.008,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide});const floorGlow=new THREE.Mesh(new THREE.CircleGeometry(180,96),floorGlowMat);floorGlow.rotation.x=-Math.PI/2;floorGlow.position.set(-12,FLOOR_Y+.03,-18);floorGlow.scale.set(1.25,.58,1);floorGlow.renderOrder=2;preview.scene.add(floorGlow);
  const shadowCanvas=document.createElement('canvas');shadowCanvas.width=128;shadowCanvas.height=64;const shadowCtx=shadowCanvas.getContext('2d'),shadowGradient=shadowCtx.createRadialGradient(42,27,2,62,32,56);shadowGradient.addColorStop(0,'rgba(63,76,98,.24)');shadowGradient.addColorStop(.38,'rgba(70,84,108,.13)');shadowGradient.addColorStop(1,'rgba(83,96,118,0)');shadowCtx.fillStyle=shadowGradient;shadowCtx.fillRect(0,0,128,64);const shadowTexture=new THREE.CanvasTexture(shadowCanvas);shadowTexture.minFilter=THREE.LinearFilter;shadowTexture.magFilter=THREE.LinearFilter;shadowTexture.generateMipmaps=false;const contactShadow=new THREE.Mesh(new THREE.PlaneGeometry(104,48),new THREE.MeshBasicMaterial({map:shadowTexture,transparent:true,opacity:.72,depthWrite:false,toneMapped:false,side:THREE.DoubleSide}));contactShadow.rotation.x=-Math.PI/2;contactShadow.position.set(12,FLOOR_Y+.09,-22);contactShadow.renderOrder=3;preview.scene.add(contactShadow);preview.ground=ground;preview.floorGlow=floorGlow;preview.contactShadow=contactShadow;preview.ship=null;
  preview.reflectionTarget=new THREE.WebGLRenderTarget(1,1,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,format:THREE.RGBAFormat,type:THREE.UnsignedByteType,depthBuffer:true,stencilBuffer:false});preview.reflectionTarget.texture.generateMipmaps=false;preview.reflectionCamera=preview.camera.clone();
  const reflectionMaterial=new THREE.ShaderMaterial({uniforms:{tReflection:{value:preview.reflectionTarget.texture},textureMatrix:{value:preview.reflectionTextureMatrix},uStrength:{value:reflectionOptions.strength},uSaturation:{value:reflectionOptions.saturation},uContrast:{value:reflectionOptions.contrast},uBrightness:{value:reflectionOptions.brightness}},vertexShader:'uniform mat4 textureMatrix;varying vec4 vMirrorCoord;varying vec2 vFloorLocal;void main(){vMirrorCoord=textureMatrix*modelMatrix*vec4(position,1.0);vFloorLocal=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',fragmentShader:'uniform sampler2D tReflection;uniform float uStrength;uniform float uSaturation;uniform float uContrast;uniform float uBrightness;varying vec4 vMirrorCoord;varying vec2 vFloorLocal;void main(){vec2 uv=vMirrorCoord.xy/vMirrorCoord.w;vec4 reflected=texture2D(tReflection,uv);float gray=dot(reflected.rgb,vec3(.299,.587,.114));vec3 muted=mix(vec3(gray),reflected.rgb,uSaturation);vec3 color=mix(vec3(.035,.065,.08),muted,uContrast)*uBrightness;float radial=1.0-smoothstep(.18,.62,distance(uv,vec2(.5,.48)));float footprint=1.0-smoothstep(42.0,125.0,length(vFloorLocal*vec2(.72,1.2)));float edge=smoothstep(.02,.16,uv.y)*(1.0-smoothstep(.72,.98,uv.y));gl_FragColor=vec4(color,reflected.a*uStrength*radial*footprint*edge);}',transparent:true,depthWrite:false,side:THREE.DoubleSide,toneMapped:false});const reflectionSurface=new THREE.Mesh(new THREE.CircleGeometry(460,96),reflectionMaterial);reflectionSurface.rotation.copy(ground.rotation);reflectionSurface.position.set(0,FLOOR_Y+.04,0);reflectionSurface.scale.copy(ground.scale);reflectionSurface.renderOrder=1;preview.scene.add(reflectionSurface);preview.reflectionSurface=reflectionSurface;reflectionSurface.visible=reflectionOptions.enabled;
  function updateContactShadow(){if(!preview.ship)return;preview.contactShadow.position.x=preview.yawRoot.position.x+12;preview.contactShadow.position.z=preview.yawRoot.position.z-22;preview.contactShadow.material.opacity=.72*Math.max(.2,1-Math.abs(preview.yawRoot.position.y)/110)}
  function resizeReflectionTarget(width,height){const w=Math.max(32,Math.round(width*reflectionOptions.resolutionScale)),h=Math.max(32,Math.round(height*reflectionOptions.resolutionScale));if(preview.reflectionTarget.width!==w||preview.reflectionTarget.height!==h)preview.reflectionTarget.setSize(w,h);preview.canvas.dataset.reflectionQuality=reflectionQualityName;preview.canvas.dataset.reflectionResolution=`${w}x${h}`;preview.reflectionDirty=true}
  function scheduleReflectionResize(width,height){clearTimeout(preview.reflectionResizeTimer);if(preview.reflectionTarget.width===1)resizeReflectionTarget(width,height);else preview.reflectionResizeTimer=setTimeout(()=>resizeReflectionTarget(width,height),120)}
  function updateReflectionCamera(){preview.ground.updateMatrixWorld();preview.camera.updateMatrixWorld();preview.reflectorWorldPosition.setFromMatrixPosition(preview.ground.matrixWorld);preview.cameraWorldPosition.setFromMatrixPosition(preview.camera.matrixWorld);preview.reflectionRotation.extractRotation(preview.ground.matrixWorld);preview.reflectionNormal.set(0,0,1).applyMatrix4(preview.reflectionRotation).normalize();preview.reflectionView.subVectors(preview.reflectorWorldPosition,preview.cameraWorldPosition).reflect(preview.reflectionNormal).negate().add(preview.reflectorWorldPosition);preview.reflectionRotation.extractRotation(preview.camera.matrixWorld);preview.reflectionLookAt.set(0,0,-1).applyMatrix4(preview.reflectionRotation).add(preview.cameraWorldPosition);preview.reflectionTargetPoint.subVectors(preview.reflectorWorldPosition,preview.reflectionLookAt).reflect(preview.reflectionNormal).negate().add(preview.reflectorWorldPosition);preview.reflectionCamera.position.copy(preview.reflectionView);preview.reflectionCamera.up.set(0,1,0).applyMatrix4(preview.reflectionRotation).reflect(preview.reflectionNormal);preview.reflectionCamera.near=preview.camera.near;preview.reflectionCamera.far=preview.camera.far;preview.reflectionCamera.aspect=preview.camera.aspect;preview.reflectionCamera.lookAt(preview.reflectionTargetPoint);preview.reflectionCamera.updateProjectionMatrix();preview.reflectionCamera.updateMatrixWorld();preview.reflectionCamera.matrixWorldInverse.copy(preview.reflectionCamera.matrixWorld).invert();preview.reflectionTextureMatrix.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(preview.reflectionCamera.projectionMatrix).multiply(preview.reflectionCamera.matrixWorldInverse)}
  function renderReflection(force=false){if(!reflectionOptions.enabled||!preview.ship||state!=='hangar'||document.visibilityState!=='visible')return;preview.reflectionFrame++;if(!force&&!preview.reflectionDirty&&preview.reflectionFrame%reflectionOptions.updateInterval)return;updateReflectionCamera();const currentTarget=preview.renderer.getRenderTarget(),clearAlpha=preview.renderer.getClearAlpha();preview.renderer.getClearColor(preview.clearColor);preview.ground.visible=false;preview.floorGlow.visible=false;preview.contactShadow.visible=false;preview.reflectionSurface.visible=false;preview.renderer.setRenderTarget(preview.reflectionTarget);preview.renderer.setClearColor(0x000000,0);preview.renderer.clear();preview.renderer.render(preview.scene,preview.reflectionCamera);preview.renderer.setRenderTarget(currentTarget);preview.renderer.setClearColor(preview.clearColor,clearAlpha);preview.ground.visible=true;preview.floorGlow.visible=true;preview.contactShadow.visible=true;preview.reflectionSurface.visible=true;preview.reflectionDirty=false}
  function setAssemblyBusy(busy){
    $('#hangar').classList.toggle('is-assembling',busy);$('#hangar').setAttribute('aria-busy',String(busy));
    $$('.equipment-slot,.equipment-option,.ship-card,.nav-arrow,#toggleExploded').forEach(button=>button.disabled=busy||preview.transitioning);
    $('#launch').disabled=busy||preview.transitioning;$('#launch').textContent=busy?'装配中…':'出击';
    $('#launchReady').textContent=busy?'正在装配部件':preview.transitioning?'正在调度机体':'战机已就绪';
    hardpointControls?.setBusy(busy||preview.transitioning);
  }
  function assemblyBusy(){return Boolean(pendingAssembly||assemblyController?.busy)}
  function refreshExplodedView(){
    const expanded=Boolean(explodedController?.expanded),amount=explodedController?.amount||0;
    const button=$('#toggleExploded');button.setAttribute('aria-pressed',String(expanded));
    button.querySelector('span').textContent=expanded?'收拢机体':'分解视图';
    $('#hangar').classList.toggle('is-exploded',amount>0);
    $('#inspectionNote').hidden=!expanded&&amount===0;
    preview.canvas.dataset.explodedView=expanded?'expanded':amount>0?'collapsing':'assembled';
    preview.reflectionDirty=true;
  }
  function beginPendingAssembly(){
    const change=pendingAssembly;if(!change?.nextEquipment)return;
    const nextEquipment=change.nextEquipment;delete change.nextEquipment;
    if(!assemblyController.start({slot:change.slot,nextEquipment})){
      // Rejected trees still belong to the caller, even after their donor detaches.
      const holder=new THREE.Group();holder.add(nextEquipment);disposeEquipment(holder);
      pendingAssembly=null;setAssemblyBusy(false);renderEquipment();
    }
  }
  function settleHangar(){
    previewInteraction.cancel();
    if(pendingAssembly?.nextEquipment){explodedController?.collapse();beginPendingAssembly()}
    assemblyController?.finish();explodedController?.finish();refreshExplodedView();
  }
  function assemblyPhase({phase,progress}){
    const change=pendingAssembly;if(!change)return;
    const captions={unlock:['正在解锁','松开连接锁，准备拆卸'],remove:['正在拆卸','旧部件脱离挂架'],install:['正在装入','新部件移入并对准接口'],lock:['正在锁定','接合固定，检查装配'],complete:['装配完成','部件已锁定，战机就绪']};
    const copy=captions[phase]||captions.unlock;
    $('#assemblyStatus').classList.remove('hidden');
    if(change.phase!==phase){
      change.phase=phase;$('#assemblyStatus').dataset.phase=phase;
      $('#assemblyTitle').textContent=`${copy[0]} · ${EQUIPMENT_SLOTS.find(slot=>slot.id===change.slot).label}`;$('#assemblyDetail').textContent=copy[1];
      $('#loadoutNotice').textContent=`${copy[0]} · ${equipmentItem(change.slot,change.item).name}`;
    }
    $('#assemblyProgress').style.width=`${Math.round(progress*100)}%`;
    preview.canvas.dataset.assemblyPhase=phase;preview.canvas.dataset.assemblyProgress=String(Math.round(progress*100));preview.reflectionDirty=true;
  }
  function completeAssembly(){
    const change=pendingAssembly;if(!change)return;
    pendingAssembly=null;loadouts[change.plane]=change.loadout;
    const root=preview.ship.getObjectByName('hangar-equipment');if(root)root.userData.loadout={...change.loadout};
    savedLoadouts=saveLoadouts(loadoutStorage,loadouts);setAssemblyBusy(false);renderHangar(true);audio.event('upgrade');
    $('#loadoutNotice').textContent=`${equipmentItem(change.slot,change.item).name}已锁定${savedLoadouts?' · 已保存':' · 仅本次有效'}`;
    $('#assemblyStatus').dataset.phase='complete';$('#assemblyTitle').textContent='装配完成 · 接口已锁定';$('#assemblyDetail').textContent=equipmentItem(change.slot,change.item).name;$('#assemblyProgress').style.width='100%';
    preview.canvas.dataset.assemblyPhase='complete';preview.canvas.dataset.assemblyProgress='100';
    assemblyStatusTimer=setTimeout(()=>$('#assemblyStatus').classList.add('hidden'),1400);
    if(change.restoreFocus&&document.activeElement===document.body)$('#equipmentOptions').querySelector(`[data-item="${change.item}"]`)?.focus({preventScroll:true});
  }
  hardpointControls=createHardpointControls({THREE,container:$('#hardpointOverlay'),canvas:preview.canvas,camera:preview.camera,onSelect:slot=>selectEquipmentSlot(slot)});
  // Keep the three live hulls and their GPU resources across switches. Assembly
  // edits the cached instance, so returning to a hull also preserves its loadout.
  const previewShips=new Map();
  function setPreview(type){
    previewInteraction?.cancel();
    explodedController?.dispose();explodedController=null;
    hardpointControls.setModel(null);assemblyController?.dispose();pendingAssembly=null;
    if(preview.ship)preview.airplaneModel.remove(preview.ship);
    applyPreviewOrientation();preview.rotationRoot.rotation.set(0,0,0);preview.rotationRoot.position.set(0,0,0);preview.rotationRoot.scale.set(1,1,1);
    if(!previewShips.has(type)){
      const model=decorateShip(makeShip(type,false,true),type,loadouts[type]);
      model.scale.multiplyScalar(preview.modelScale);previewShips.set(type,model);
    }
    preview.ship=previewShips.get(type);preview.ship.position.set(0,0,0);
    preview.canvas.dataset.airframeDesign='modular-v1';preview.canvas.dataset.assemblyPhase='idle';preview.canvas.dataset.assemblyProgress='0';preview.canvas.setAttribute('aria-label',`${planeDefs[type].name} 3D 模块化战机，点击挂点选择装备或拖动旋转`);
    preview.airplaneModel.add(preview.ship);preview.airplaneModel.updateMatrixWorld(true);
    hardpointControls.setModel(preview.ship);hardpointControls.select(activeSlot);
    assemblyController=createAssemblyController({THREE,model:preview.ship,reducedMotion,onPhase:assemblyPhase,onComplete:completeAssembly});
    explodedController=createExplodedViewController({THREE,model:preview.ship,reducedMotion});refreshExplodedView();
    preview.initialFlightDirection.set(0,0,1);preview.flightDirection.copy(preview.initialFlightDirection);preview.transitionDirection.set(0,0,1);preview.reflectionDirty=true;
  }
  const thumbPreviews={};
  function renderThumbnails(){
    $$('.thumb3d').forEach(canvas=>{
      const type=canvas.dataset.thumb;
      let item=thumbPreviews[type];
      if(!item){
        const renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'});
        renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));renderer.outputEncoding=THREE.sRGBEncoding;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.96;
        const scene=new THREE.Scene();scene.add(new THREE.HemisphereLight(0xc8e5ff,0x132332,1.5));
        const key=new THREE.DirectionalLight(0xfff8ed,1.15);key.position.set(-45,80,125);scene.add(key);
        const fill=new THREE.DirectionalLight(0x64c8ff,.75);fill.position.set(45,22,100);scene.add(fill);
        const camera=new THREE.PerspectiveCamera(30,1.8,.1,500);camera.position.set(58,92,128);camera.lookAt(0,0,0);
        const orientation=new THREE.Group();scene.add(orientation);
        item=thumbPreviews[type]={renderer,scene,camera,orientation,model:null};
      }
      const equipmentKey=JSON.stringify(loadouts[type]);
      let dirty=false;
      if(!item.model||item.equipmentKey!==equipmentKey){
        if(item.model){item.orientation.remove(item.model);disposePlayerModel(item.model)}
        item.model=decorateShip(makeShip(type,false,true),type,loadouts[type]);item.model.scale.multiplyScalar(1.24);item.orientation.add(item.model);
        item.orientation.rotation.set(0,0,0);item.equipmentKey=equipmentKey;dirty=true;
      }
      const rect=canvas.getBoundingClientRect(),width=Math.max(1,rect.width),height=Math.max(1,rect.height);
      if(item.width!==width||item.height!==height){
        item.renderer.setSize(width,height,false);item.camera.aspect=width/height;item.camera.updateProjectionMatrix();item.width=width;item.height=height;dirty=true;
      }
      if(dirty)item.renderer.render(item.scene,item.camera);
    });
  }
  function previewLoop(t){
    if(state!=='hangar'||document.visibilityState!=='visible'||app.inert){lastPreviewFrame=0;requestAnimationFrame(previewLoop);return;}
    // The inspection view needs fewer draws than combat, including on high-refresh displays.
    if(lastPreviewFrame&&t-lastPreviewFrame<1000/30){requestAnimationFrame(previewLoop);return;}
    const dt=lastPreviewFrame?Math.min(.06,Math.max(0,(t-lastPreviewFrame)/1000)):0;lastPreviewFrame=t;
    const inspecting=explodedController?.busy;
    explodedController?.update(dt);if(inspecting)refreshExplodedView();
    if(pendingAssembly?.nextEquipment&&!explodedController?.busy)beginPendingAssembly();
    if(assemblyController?.busy&&!assemblyTestPaused)assemblyController.update(dt);
    if(preview.transitioning&&preview.ship){
      const duration=preview.transitionPhase==='exit'?420:520;
      const progress=Math.min(1,(t-preview.transitionAt)/duration);
      const eased=progress*progress*(3-2*progress);
      if(preview.transitionPhase==='exit'){
        preview.yawRoot.position.copy(preview.transitionDirection).multiplyScalar(eased*112);
        preview.yawRoot.scale.copy(preview.baseScale).multiplyScalar(1+eased*.12);
        if(progress>=1){selected=preview.transitionNext;setPreview(selected);renderHangar(true);preview.flightDirection.copy(preview.transitionDirection);preview.yawRoot.position.copy(preview.transitionDirection).multiplyScalar(-112);preview.yawRoot.scale.copy(preview.baseScale).multiplyScalar(.82);preview.transitionPhase='enter';preview.transitionAt=performance.now();preview.display.classList.remove('transition-exit');preview.display.classList.add('transition-enter')}
      }else{
        preview.yawRoot.position.copy(preview.transitionDirection).multiplyScalar(-112*(1-eased));
        preview.yawRoot.scale.copy(preview.baseScale).multiplyScalar(.82+.18*eased);
        if(progress>=1){preview.transitioning=false;$('#hangar').classList.remove('is-switching');setAssemblyBusy(false);preview.flightDirection.copy(preview.initialFlightDirection);preview.display.classList.remove('transition-enter')}
      }
    }
    if(preview.ship&&!preview.transitioning)preview.yawRoot.position.y=explodedController?.amount?explodedController.amount*9:assemblyBusy()||reducedMotion?0:Math.sin(t*.0016)*2.4;
    if(state==='hangar'&&document.visibilityState==='visible'){hardpointControls.update();updateContactShadow();renderReflection();preview.renderer.render(preview.scene,preview.camera)}requestAnimationFrame(previewLoop)
  }
  previewInteraction=createPreviewInteraction({
    canvas:preview.canvas,
    canInteract:()=>state==='hangar'&&!preview.transitioning&&!assemblyBusy(),
    onDrag:dx=>{preview.yawRoot.rotation.y+=dx*preview.yawSensitivity;preview.reflectionDirty=true},
    onPick:(x,y)=>hardpointControls.pick(x,y),
  });
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState!=='visible')settleHangar()});
  addEventListener('pagehide',settleHangar);

  function resizeHangar(){
    const rect=preview.canvas.parentElement.getBoundingClientRect();
    preview.renderer.setPixelRatio(getRenderPixelRatio({quality:resolveRenderQuality(requestedQuality,coarsePointer),devicePixelRatio:devicePixelRatio||1,width:rect.width,height:rect.height,maxTextureSize:preview.renderer.capabilities?.maxTextureSize}));
    preview.renderer.setSize(Math.max(1,rect.width),Math.max(1,rect.height),false);
    preview.camera.aspect=rect.width/Math.max(1,rect.height);preview.camera.updateProjectionMatrix();
    scheduleReflectionResize(rect.width,rect.height);preview.reflectionDirty=true;hardpointControls?.update();renderThumbnails();
  }
  function equipmentItem(slot,id){return EQUIPMENT[slot].find(item=>item.id===id)}
  function number(value){return Number.isInteger(value)?String(value):value.toFixed(1)}
  function renderEquipment(){
    const loadout=loadouts[selected],slot=EQUIPMENT_SLOTS.find(item=>item.id===activeSlot);
    $('#equipmentSlots').innerHTML=EQUIPMENT_SLOTS.map((item,index)=>`<button class="equipment-slot${item.id===activeSlot?' active':''}" data-slot="${item.id}" aria-pressed="${item.id===activeSlot}"><span class="slot-icon" aria-hidden="true">${item.icon}</span><span class="slot-copy"><b>${item.label}</b><small>${equipmentItem(item.id,loadout[item.id]).name}</small></span><span class="slot-index">0${index+1}</span></button>`).join('');
    $('#equipmentTitle').textContent=slot.label;
    $('#equipmentOptions').innerHTML=EQUIPMENT[activeSlot].map(item=>`<button class="equipment-option${loadout[activeSlot]===item.id?' active':''}" data-item="${item.id}" title="${item.desc}" aria-pressed="${loadout[activeSlot]===item.id}"><span class="option-top"><span class="option-icon" aria-hidden="true">${item.icon}</span><b>${item.name}</b>${loadout[activeSlot]===item.id?'<span class="equipped-tag">已装配</span>':''}</span><span class="option-effect">${item.detail}</span></button>`).join('');
    $('#loadoutNotice').textContent=savedLoadouts?'已自动保存':'仅本次有效';
    if(preview.ship)hardpointControls.select(activeSlot);
    preview.canvas.dataset.plane=selected;preview.canvas.dataset.loadout=JSON.stringify(loadout);
  }
  function renderHangar(skipModel=false){
    const d=planeDefs[selected],stats=getLoadoutStats(CONFIG,selected,loadouts[selected]);
    const base=getLoadoutStats(CONFIG,selected,defaultLoadout(selected));
    $('#shipName').textContent=d.name;$('#shipRole').textContent=d.role;$('#rarity').textContent=d.rarity;
    $('#shipTags').innerHTML=[d.mainName,loadouts[selected].missile==='none'?'主炮作战':loadouts[selected].missile==='swarm'?'蜂群挂载':'追踪挂载'].map(tag=>`<span>${tag}</span>`).join('');
    const metrics=[['机体装甲',stats.hp,base.hp,''],['再生护盾',stats.maxShield??20,base.maxShield??20,''],['主炮伤害',stats.mainDamage,base.mainDamage,''],['射速 / 秒',1/stats.mainInterval,1/base.mainInterval,''],['导弹 / 轮',stats.missileCount,base.missileCount,' 枚'],['机动能量',stats.maxEnergy,base.maxEnergy,'']];
    $('#specs').innerHTML=metrics.map(([name,value,baseline,unit])=>{const delta=value-baseline;return `<div class="spec"><span>${name}</span><b>${number(value)}${unit}</b>${Math.abs(delta)<.01?'':`<small class="${delta>0?'positive':delta<0?'negative':''}">${delta>0?'+':''}${number(delta)} 较标准</small>`}</div>`}).join('');
    $$('.ship-card').forEach(b=>{const active=b.dataset.plane===selected;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active))});
    renderEquipment();if(!skipModel)setPreview(selected);renderThumbnails();
  }
  function switchPlane(next){
    if(next===selected||preview.transitioning||assemblyBusy())return;
    explodedController?.collapse();refreshExplodedView();
    previewInteraction.cancel();preview.transitionDirection.copy(preview.initialFlightDirection);preview.transitioning=true;
    clearTimeout(assemblyStatusTimer);$('#assemblyStatus').classList.add('hidden');$('#hangar').classList.add('is-switching');setAssemblyBusy(false);$('#launch').textContent='正在调度机体…';
    preview.transitionPhase='exit';preview.transitionNext=next;preview.transitionAt=performance.now();preview.display.classList.remove('transition-enter','transition-exit');
  }
  function selectEquipmentSlot(slot){
    if(preview.transitioning||assemblyBusy()||!EQUIPMENT[slot])return;
    activeSlot=slot;uiSound();renderEquipment();preview.reflectionDirty=true;
  }
  $('#equipmentSlots').onclick=event=>{
    const button=event.target.closest('[data-slot]');if(!button)return;
    selectEquipmentSlot(button.dataset.slot);$('#equipmentSlots').querySelector(`[data-slot="${activeSlot}"]`)?.focus({preventScroll:true});
  };
  $('#equipmentOptions').onclick=event=>{
    const button=event.target.closest('[data-item]');if(!button||preview.transitioning||assemblyBusy())return;
    const id=button.dataset.item;if(!EQUIPMENT[activeSlot].some(item=>item.id===id))return;
    if(loadouts[selected][activeSlot]===id){$('#loadoutNotice').textContent='已装配';return}
    const nextLoadout={...loadouts[selected],[activeSlot]:id},donor=new THREE.Group();
    donor.userData={modularAirframe:true,hardpoints:preview.ship.userData.hardpoints};
    const nextEquipment=attachEquipment(THREE,donor,selected,nextLoadout);
    clearTimeout(assemblyStatusTimer);pendingAssembly={plane:selected,slot:activeSlot,item:id,loadout:nextLoadout,nextEquipment,restoreFocus:$('#equipmentOptions').contains(document.activeElement)};
    previewInteraction.cancel();uiSound();setAssemblyBusy(true);$('#equipmentOptions').querySelector(`[data-item="${id}"]`).classList.add('installing');
    // Cancel the target even before the first animation frame has moved a part.
    explodedController?.setExpanded(false);refreshExplodedView();
    if(explodedController?.busy){
      $('#assemblyStatus').classList.remove('hidden');$('#assemblyStatus').dataset.phase='collapse';
      $('#assemblyTitle').textContent='正在收拢 · 准备换装';$('#assemblyDetail').textContent='复位部件，检查安装接口';$('#assemblyProgress').style.width='0%';
      preview.canvas.dataset.assemblyPhase='collapse';preview.canvas.dataset.assemblyProgress='0';
    }else beginPendingAssembly();
  };
  $('#toggleExploded').onclick=()=>{
    if(preview.transitioning||assemblyBusy())return;
    uiSound();explodedController.setExpanded(!explodedController.expanded);refreshExplodedView();
  };
  $$('.ship-card').forEach(button=>{
    const plane=button.dataset.plane;
    button.querySelector('b').textContent=planeDefs[plane].name;
    button.querySelector('small').textContent=planeDefs[plane].mainName;
    button.querySelector('canvas').setAttribute('aria-label',`${planeDefs[plane].name}缩略图`);
    button.onclick=()=>{uiSound();switchPlane(plane)};
  });
  const planeOrder=['bullet','missile','laser'];
  $('#prevPlane').onclick=()=>{uiSound();switchPlane(planeOrder[(planeOrder.indexOf(selected)+2)%3])};
  $('#nextPlane').onclick=()=>{uiSound();switchPlane(planeOrder[(planeOrder.indexOf(selected)+1)%3])};
  const combat=initCombat(resizeHangar);
  coopUI=createCoopLobbyUI({combat,getLoadout:()=>({plane:selected,loadout:{...loadouts[selected]}}),audio});
  $('#launch').onclick=()=>{if(preview.transitioning||assemblyBusy())return;explodedController?.collapse();refreshExplodedView();uiSound();combat.start(selected,{...loadouts[selected]})};
  $('#starterChoices').onclick=event=>{const button=event.target.closest('[data-upgrade]');if(button){uiSound();combat.start(selected,button.dataset.upgrade)}};
  $$('[data-close]').forEach(button=>button.onclick=()=>{uiSound();if(button.dataset.close==='starterModal'&&state!=='hangar')combat.toHangar();else $('#'+button.dataset.close).classList.add('hidden')});
  $('#back').onclick=()=>{uiSound();history.back()};$('#info').onclick=()=>{uiSound();$('#infoModal').classList.remove('hidden')};
  // Opt-in frame stepping uses the production animation for repeatable visual QA.
  if(assemblyTest){
    const panel=document.createElement('div');panel.id='assemblyTestControls';panel.style.cssText='position:fixed;z-index:80;left:5px;bottom:5px;background:#10242deb;padding:5px;display:flex;gap:5px;font:10px monospace';
    const step=document.createElement('button');step.textContent='拆装推进 0.35 秒';step.onclick=()=>assemblyController?.update(.35);
    const realtime=document.createElement('button');realtime.textContent='拆装切换实时';realtime.onclick=()=>{assemblyTestPaused=!assemblyTestPaused;realtime.setAttribute('aria-pressed',String(!assemblyTestPaused))};
    panel.append(step,realtime);document.body.append(panel);
  }
  addEventListener('thunder-quality',()=>{reflectionQualityName=requestedQuality==='auto'?autoReflectionQuality:requestedQuality;Object.assign(reflectionOptions,REFLECTION_QUALITY[reflectionQualityName]);reflectionOptions.enabled=reflectionQualityName!=='low';preview.reflectionSurface.visible=reflectionOptions.enabled;resizeHangar()});
  renderHangar();resizeHangar();new ResizeObserver(resizeHangar).observe(preview.display);requestAnimationFrame(previewLoop);
  // Warm both render passes on the actual preview context while the loading
  // screen is up. Thumbnail contexts cannot prepare this context's GPU buffers.
  async function prepareHangar(){
    for(const [index,type] of planeOrder.entries()){
      await new Promise(requestAnimationFrame);
      setPreview(type);updateContactShadow();renderReflection(true);preview.renderer.render(preview.scene,preview.camera);
      const percent=Math.round((index+1)/planeOrder.length*100);
      modelLoaderFill.style.width=`${percent}%`;modelLoaderPercent.textContent=`${percent}%`;modelLoaderSub.textContent=`正在准备${planeDefs[type].name}…`;
    }
    setPreview(selected);updateContactShadow();renderReflection(true);preview.renderer.render(preview.scene,preview.camera);
    modelLoaderSub.textContent='战机与敌方舰队已就绪';
    requestAnimationFrame(()=>modelLoader.classList.add('done'));
  }
  prepareHangar();
})();
