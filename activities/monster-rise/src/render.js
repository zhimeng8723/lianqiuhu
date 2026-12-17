import * as T from '../assets/three.module.js';
import {OBJECTS,ENEMIES,STAGES,clamp} from './config.js';
import {heightAt} from './world.js';
import {playerHeight} from './player.js';
import {createObject,createEnemy,createMonster,material} from './models.js';
import {CameraRig} from './camera.js';
import {PlayerPresentation,deathProgress} from './presentation.js';
import {animateMonster} from './monster-animation.js';
import {Effects} from './effects.js';
import {InstanceBatch,WorldBatch,EnemyBatch,ModelBatch,finishInstances} from './batches.js';
import {Visibility} from './visibility.js';
import {RenderCadence,renderProfile} from './render-config.js';
import {collapseDuration} from './collapse.js';
import {CampusLandscape} from './campus-scene.js';
import {NativeCampus} from './native-campus.js';
import {createSky} from './campus-paint.js';
import {landmarkGuidance} from './guidance.js';
import {VEGETATION_RANGE} from './vegetation.js';
import {ImpactStop} from './impact-feedback.js';
import {enemyDeathPose} from './enemy-feedback.js';
import {victorySequence,victoryGuardianPose,victoryMonsterPose} from './victory.js';

function disposeWarning(scene,mesh){scene.remove(mesh);mesh.traverse(m=>{m.geometry?.dispose();m.material?.dispose();});}
function guardianLane(q,left,right){
  const dx=q.tx-q.x,dz=q.tz-q.z,length=Math.hypot(dx,dz)||1,sx=dz/length,sz=-dx/length,segments=Math.max(1,Math.ceil(length/3)),positions=[];
  const point=(f,side)=>{const x=q.x+dx*f+sx*side,z=q.z+dz*f+sz*side;return [x,heightAt(x,z)+.22,z];};
  for(let i=0;i<segments;i++){const a=point(i/segments,left),b=point(i/segments,right),c=point((i+1)/segments,left),d=point((i+1)/segments,right);positions.push(...a,...b,...c,...b,...d,...c);}
  const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));return geometry;
}
export function createGuardianWarning(q){
  const group=new T.Group(),beam=q.kind==='guardianBeam',base=new T.MeshBasicMaterial({color:0xf36d85,side:T.DoubleSide,transparent:true,opacity:.32,depthWrite:false,fog:false});
  if(beam){
    group.add(new T.Mesh(guardianLane(q,-q.r,q.r),base));
    for(const side of [-1,1])group.add(new T.Mesh(guardianLane(q,side*q.r-.12,side*q.r+.12),new T.MeshBasicMaterial({color:0xb9f4ff,side:T.DoubleSide,transparent:true,opacity:.9,depthWrite:false,fog:false})));
  }else{
    const ring=new T.Mesh(new T.RingGeometry(q.r*.91,q.r,48),base),fill=new T.Mesh(new T.CircleGeometry(q.r,48),base.clone());
    ring.rotation.x=fill.rotation.x=-Math.PI/2;ring.position.set(q.x,heightAt(q.x,q.z)+.25,q.z);fill.position.copy(ring.position);fill.material.opacity=.14;group.add(ring,fill);
  }
  group.userData.guardianWarning=true;return group;
}
export function createGuardianBeam(event){
  const origin=event.origin??{x:event.x,y:(event.y??heightAt(event.x,event.z))+8,z:event.z},end=new T.Vector3(event.tx??event.x,event.y??heightAt(event.tx??event.x,event.tz??event.z)+2,event.tz??event.z),start=new T.Vector3(origin.x,origin.y,origin.z),direction=end.clone().sub(start),length=direction.length(),g=new T.Group();
  g.position.copy(start).addScaledVector(direction,.5);g.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),direction.normalize());
  for(const [radius,color,opacity] of [[event.r*.62,0x55cbff,.5],[event.r*.22,0xe3fbff,.95]])g.add(new T.Mesh(new T.CylinderGeometry(radius,radius,length,10,1,true),new T.MeshBasicMaterial({color,transparent:true,opacity,depthWrite:false,fog:false})));
  return g;
}
export function createShieldVisual(){
  const group=new T.Group(),geometry=new T.IcosahedronGeometry(1,1);
  group.add(new T.Mesh(geometry,new T.MeshBasicMaterial({color:0x7de8ff,transparent:true,opacity:.07,depthWrite:false,fog:false})));
  group.add(new T.LineSegments(new T.EdgesGeometry(geometry),new T.LineBasicMaterial({color:0x9df4ff,transparent:true,opacity:.3,depthWrite:false,fog:false})));
  group.visible=false;return group;
}
export function updateShieldVisual(group,player,height,time,hitAt=-Infinity){
  group.visible=player.shieldHp>0&&player.shieldRemaining>0&&player.hp>0;
  if(!group.visible)return;
  const pulse=1+Math.sin(time*4)*.018,flash=clamp(1-(time-hitAt)/.3,0,1),fade=Math.min(1,player.shieldRemaining),radius=Math.max(STAGES[player.stage].radius*1.65,height*.5);
  group.position.set(player.x,player.y+height*.52,player.z);group.scale.set(radius*pulse,height*.68*pulse,radius*pulse);
  group.children[0].material.opacity=(.065+flash*.14)*fade;group.children[1].material.opacity=(.3+flash*.4)*fade;
}

export class Renderer {
  constructor(canvas,game,quality,viewDistance,campus) {
    this.canvas=canvas;this.game=game;this.mobile=matchMedia('(pointer:coarse)').matches;this.cadence=new RenderCadence();
    this.profile=renderProfile(quality,viewDistance,this.mobile);this.renderSize=quality?.size;
    this.dirty=true;this.lastStatus='';this.visibility=new Visibility();
    this.campus=campus&&new NativeCampus(campus);
    this.sunOffset=campus?.sun?new T.Vector3(...campus.sun).multiplyScalar(115):new T.Vector3(-60,100,70);
    this.renderer=new T.WebGLRenderer({canvas,alpha:!!campus,antialias:this.profile.antialias,powerPreference:'high-performance'});
    this.renderer.outputEncoding=T.sRGBEncoding;this.renderer.toneMapping=T.ACESFilmicToneMapping;this.renderer.toneMappingExposure=1.08;
    this.renderer.shadowMap.enabled=this.profile.shadow>0;this.renderer.shadowMap.type=T.PCFSoftShadowMap;
    this.scene=new T.Scene();
    this.scene.fog=new T.Fog(0xc5dfeb,Math.min(85,this.profile.view*.48),this.profile.view);
    if(!campus){
      this.scene.background=new T.Color(0xc5dfeb);
      this.scene.add(createSky(this.scene.fog.color));
    }else this.renderer.setClearColor(0,0);
    this.camera=new T.PerspectiveCamera(57,1,.1,this.profile.view+55);this.rig=new CameraRig(this.camera);
    this.presentation=new PlayerPresentation();this.impactStop=new ImpactStop();this.enemyAnimations=[];this.vehicleModels=new Map();this.guardianBeams=[];this.effectClock=0;this.effectPending=0;
    this.scene.add(new T.HemisphereLight(0xe0f2ff,0x6c7654,.9));this.sun=new T.DirectionalLight(0xffe8bf,1.3);this.sun.position.set(-60,100,70);this.sun.castShadow=true;this.sun.shadow.mapSize.set(this.profile.shadow,this.profile.shadow);this.sun.shadow.camera.left=-30;this.sun.shadow.camera.right=30;this.sun.shadow.camera.top=30;this.sun.shadow.camera.bottom=-30;this.sun.shadow.camera.near=1;this.sun.shadow.camera.far=210;this.sun.shadow.bias=-.0006;this.sun.shadow.normalBias=.03;this.scene.add(this.sun,this.sun.target);
    this.effects=new Effects(this.scene,this.profile);this.monsterBatch=new ModelBatch(this.scene,{castShadow:true});this.dashDustClock=0;
    this.shieldVisual=createShieldVisual();this.scene.add(this.shieldVisual);this.shieldHitAt=-Infinity;
    this.targetRing=new T.Mesh(new T.RingGeometry(.92,1,40),new T.MeshBasicMaterial({color:0xaee999,side:T.DoubleSide,transparent:true,opacity:.8,depthWrite:false}));this.targetRing.rotation.x=-Math.PI/2;this.targetRing.visible=false;this.scene.add(this.targetRing);
    const guideMaterial=new T.MeshBasicMaterial({color:0x99ff76,side:T.DoubleSide,fog:false,transparent:true,opacity:.95,depthTest:false,depthWrite:false});
    this.guideMarker=new T.Group();this.guideMarker.renderOrder=16;
    this.guideOutline=new T.Mesh(new T.RingGeometry(.83,1.06,40),new T.MeshBasicMaterial({color:0x203c3e,side:T.DoubleSide,fog:false,transparent:true,opacity:.65,depthTest:false,depthWrite:false}));this.guideOutline.rotation.x=-Math.PI/2;
    this.guideRing=new T.Mesh(new T.RingGeometry(.88,1,40),guideMaterial);this.guideRing.rotation.x=-Math.PI/2;
    this.guideOutline.renderOrder=16;this.guideRing.renderOrder=17;
    this.guideArrow=new T.Mesh(new T.ConeGeometry(.35,.65,4),guideMaterial);this.guideArrow.rotation.z=Math.PI;
    this.guideArrow.renderOrder=18;this.guideMarker.add(this.guideOutline,this.guideRing,this.guideArrow);this.guideMarker.visible=false;this.scene.add(this.guideMarker);
    const chevron=new T.Shape();chevron.moveTo(0,-.7);chevron.lineTo(.55,.15);chevron.lineTo(.25,.35);chevron.lineTo(0,-.05);chevron.lineTo(-.25,.35);chevron.lineTo(-.55,.15);chevron.closePath();
    const chevronGeometry=new T.ShapeGeometry(chevron);this.guideTrail=Array.from({length:3},()=>{const mesh=new T.Mesh(chevronGeometry,guideMaterial);mesh.rotation.x=-Math.PI/2;mesh.renderOrder=15;mesh.visible=false;this.scene.add(mesh);return mesh;});
    this.landmarkBeacon=new T.Group();
    const markerMaterial=new T.MeshBasicMaterial({color:0xffd66e,fog:false,transparent:true,opacity:.95,depthTest:false,depthWrite:false});
    this.landmarkArrow=new T.Mesh(new T.ConeGeometry(2.6,5,4),markerMaterial);this.landmarkArrow.rotation.z=Math.PI;this.landmarkArrow.renderOrder=12;
    this.landmarkRoofRing=new T.Mesh(new T.RingGeometry(.91,1,48),new T.MeshBasicMaterial({color:0xffe7a0,side:T.DoubleSide,fog:false,transparent:true,opacity:.82,depthTest:false,depthWrite:false}));this.landmarkRoofRing.rotation.x=-Math.PI/2;this.landmarkRoofRing.renderOrder=11;
    this.landmarkBeam=new T.Mesh(new T.CylinderGeometry(.7,.7,1,12,1,true),new T.MeshBasicMaterial({color:0xffd66e,side:T.DoubleSide,fog:false,transparent:true,opacity:.22,depthWrite:false}));
    this.landmarkBaseRing=new T.Mesh(new T.RingGeometry(.93,1,48),new T.MeshBasicMaterial({color:0xffd66e,side:T.DoubleSide,fog:false,transparent:true,opacity:.7,depthWrite:false}));this.landmarkBaseRing.rotation.x=-Math.PI/2;
    this.landmarkFacadeMarker=new T.Group();const facadeGeometry=new T.ConeGeometry(1.8,3.6,4),facadeArrow=new T.Mesh(facadeGeometry,markerMaterial);facadeArrow.rotation.z=Math.PI;facadeArrow.renderOrder=14;
    const facadeOutline=new T.LineSegments(new T.EdgesGeometry(facadeGeometry),new T.LineBasicMaterial({color:0x573714,fog:false,transparent:true,depthTest:false,depthWrite:false}));facadeOutline.rotation.z=Math.PI;facadeOutline.renderOrder=15;this.landmarkFacadeMarker.add(facadeArrow,facadeOutline);
    this.landmarkRoofPoint=new T.Vector3();
    this.landmarkBeacon.add(this.landmarkArrow,this.landmarkRoofRing,this.landmarkBeam,this.landmarkBaseRing,this.landmarkFacadeMarker);this.landmarkBeacon.visible=false;this.scene.add(this.landmarkBeacon);
    this.energyMesh=new T.InstancedMesh(new T.IcosahedronGeometry(.22,0),new T.MeshBasicMaterial({color:0xffd964}),96);this.energyMesh.frustumCulled=false;this.scene.add(this.energyMesh);
    this.bulletMesh=new T.InstancedMesh(new T.SphereGeometry(.12,4,3),new T.MeshBasicMaterial({color:0xffdf8c}),128);this.bulletMesh.frustumCulled=false;this.scene.add(this.bulletMesh);
    this.rockMesh=new T.InstancedMesh(new T.IcosahedronGeometry(.6,0),material(0xa9a58d),128);this.rockMesh.frustumCulled=false;this.scene.add(this.rockMesh);
    for(const mesh of [this.energyMesh,this.bulletMesh,this.rockMesh]){mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);finishInstances(mesh,0);}
    this.dummy=new T.Object3D();this.sphere=new T.Sphere();this.animations=[];this.monster=null;this.monsterStage=-1;this.smoothedHeight=.6;this.world=null;this.warnings=new Map();this.reset();this.resize();
    this.onResize=()=>this.resize();window.addEventListener('resize',this.onResize);
  }
  dispose(){
    window.removeEventListener('resize',this.onResize);
    this.landscape.dispose();this.effects.dispose();this.presentationBatch.dispose();this.monsterBatch.instances.dispose();
    this.sun.shadow.dispose();
    this.scene.traverse(mesh=>{mesh.geometry?.dispose();mesh.material?.dispose();if(mesh.isInstancedMesh)mesh.dispose();});
    this.renderer.dispose();this.renderer.forceContextLoss();
  }
  reset() {
    if(this.batch)this.batch.dispose();if(this.landscape)this.landscape.dispose();this.enemyBatch?.instances.dispose();this.animationBatch?.instances.dispose();this.presentationBatch?.dispose();this.presentationBatch=new InstanceBatch(this.scene);this.enemyBatch=new EnemyBatch(this.scene,this.presentationBatch.scope());this.animationBatch=new ModelBatch(this.scene,undefined,this.presentationBatch.scope());this.animations=[];this.monsterBatch.clear();this.effects.clear();for(const mesh of [this.energyMesh,this.bulletMesh,this.rockMesh])finishInstances(mesh,0);this.world=this.game.state.world;
    this.batch=new WorldBatch(this.scene,this.world.objects.filter(e=>e.campusBuilding===undefined),this.presentationBatch.scope(),this.profile.level);
    this.campus?.reset(this.world);
    this.batch.nativeTrees=this.campus?.owners;
    this.landscape=new CampusLandscape(this.scene,this.world,this.profile,undefined,!!this.campus);
    this.buildings=new Map(this.world.objects.filter(e=>OBJECTS[e.kind].building).map(e=>[e.id,e]));
    this.rig.reset();this.impactStop.reset();this.enemyAnimations=[];this.victoryModel=null;this.vehicleModels.clear();this.effectClock=0;this.effectPending=0;this.smoothedHeight=playerHeight(this.game.state.player);this.visibility.reset();
    this.monster=null;this.monsterStage=-1;this.focusTarget=null;this.guideTarget=null;this.guideMarker.visible=false;for(const mesh of this.guideTrail)mesh.visible=false;this.targetRing.visible=false;this.landmarkBeacon.visible=false;this.dashDustClock=0;
    this.shieldVisual.visible=false;this.shieldHitAt=-Infinity;
    for(const m of this.warnings.values())disposeWarning(this.scene,m);this.warnings.clear();for(const a of this.guardianBeams)disposeWarning(this.scene,a.mesh);this.guardianBeams=[];
    this.resetPresentation();
  }
  resetPresentation(){this.presentation.reset(this.game.state.player);this.rig.resetMotion();this.cadence?.reset();this.game.vegetation?.setVisible([]);this.dirty=true;}
  drawGuide(s,p){
    const e=this.guideTarget,visible=s.status==='playing'&&!!e&&!e.destroyed&&e.kind!=='landmark';
    this.guideMarker.visible=visible;for(const mesh of this.guideTrail)mesh.visible=false;if(!visible)return;
    const scale=Math.max(.8,Math.min(3,STAGES[p.stage].radius*.7)),pulse=1+Math.sin(s.time*4)*.035;
    this.guideMarker.position.set(e.x,heightAt(e.x,e.z)+.25,e.z);
    this.guideRing.scale.setScalar((e.radius+.6)*pulse);
    this.guideOutline.scale.copy(this.guideRing.scale);
    this.guideArrow.scale.setScalar(scale);this.guideArrow.position.y=Math.min(e.height||1,STAGES[p.stage].height+2)+scale+Math.sin(s.time*4)*.15;
    const dx=e.x-p.x,dz=e.z-p.z,distance=Math.hypot(dx,dz)||1,start=STAGES[p.stage].radius+1.5,end=Math.min(distance-e.radius-1,start+10*scale);
    if(end<=start)return;
    for(let i=0;i<this.guideTrail.length;i++){
      const mesh=this.guideTrail[i],travel=start+(end-start)*(i+.5)/this.guideTrail.length,x=p.x+dx/distance*travel,z=p.z+dz/distance*travel;
      mesh.visible=true;mesh.position.set(x,heightAt(x,z)+.22,z);mesh.rotation.set(-Math.PI/2,0,Math.atan2(dx,dz));mesh.scale.setScalar(scale*.7);
    }
  }
  resize() {
    this.campus?.invalidate();
    const {clientWidth:w,clientHeight:h}=this.canvas;
    const [width,height]=this.renderSize?.(this.canvas)??[w,h];
    this.renderer.setSize(Math.max(1,width),Math.max(1,height),false);
    this.camera.aspect=Math.max(1,w)/Math.max(1,h);this.camera.updateProjectionMatrix();this.dirty=true;
  }
  visiblePoint(x,y,z,r=1,key=null){this.sphere.center.set(x,y,z);this.sphere.radius=r;return this.visibility.test(this.sphere,Math.max(80,this.profile.view),key);}
  drawFlyingVehicles(){
    const s=this.game.state,flights=this.game.flyingVehicles.active,flightIds=new Set(flights.map(q=>q.id));for(const id of this.vehicleModels.keys())if(!flightIds.has(id))this.vehicleModels.delete(id);
    for(const q of flights){
      let model=this.vehicleModels.get(q.id);
      if(!model){
        model=new T.Group();const source=q.originType==='object'?s.world.objects.find(e=>e.id===q.entityId):null,authored=source?this.batch.createCollapse?.({id:source.id}):null,body=authored??(q.originType==='enemy'?createEnemy(q.kind):createObject(q.kind,source?.color||0,2));
        body.position.set(0,-q.halfHeight+(authored?(source.renderBaseY??source.y)-source.y:0),0);if(authored)body.rotation.y-=q.yaw;model.add(body);this.vehicleModels.set(q.id,model);
      }
      model.position.set(q.x,q.y,q.z);model.rotation.set(q.elapsed*2,q.yaw,q.elapsed*(q.kind==='tractor'?5:8));this.animationBatch.add(model,this.visibility,this.profile.view);
    }
  }
  selectVegetation(player){
    const vegetation=this.game.vegetation;if(!vegetation)return;
    const visible=[];
    for(const e of vegetation.query(player.x,player.z,Math.min(VEGETATION_RANGE,this.profile.view))){const bounds=this.batch.vegetationBounds(e.id,this.sphere);if(bounds&&this.visibility.frustum.intersectsSphere(bounds))visible.push(e);}
    vegetation.setVisible(visible);
  }
  handle(events) {
    this.campus?.update(events);
    const p=this.game.state.player;
    for(const e of events) {
      this.dirty=true;if(e.type==='damageState'||e.type==='destroy'||e.type==='regrowth')this.batch.invalidate(e.id);
      if(e.type==='respawn'){
        this.effects.clear();this.animations=[];this.enemyAnimations=[];this.vehicleModels.clear();this.impactStop.reset();this.animationBatch.clear();this.rig.reset();this.resetPresentation();this.smoothedHeight=playerHeight(p);this.effects.ring(e.x,e.z,STAGES[e.stage].radius*2,0xb4ef94,1);
      }
      else if(e.type==='death'){this.impactStop.reset();this.enemyAnimations=[];this.vehicleModels.clear();}
      else if(e.type==='dash'){this.dashDustClock=0;this.effects.chargeTrail(p,playerHeight(p));}
      else if(e.type==='activeSkill'){
        const heal=e.id==='heal',color=heal?0x98f5aa:0x7de8ff,radius=STAGES[p.stage].radius*2.3;
        this.effects.ring(e.x,e.z,radius,color,.8);this.effects.burst(e.x,e.z,heal?8:4,false,color,p.y+playerHeight(p)*.4);
        if(heal)this.effects.ring(e.x,e.z,radius*.65,0xd7ffbf,1.1);else this.shieldHitAt=this.game.state.time;
      }
      else if(e.type==='shieldHit'){
        this.shieldHitAt=this.game.state.time;this.effects.ring(e.x,e.z,STAGES[p.stage].radius*(e.broken?2.5:1.7),0x9df4ff,e.broken?.45:.25);
        if(e.broken)this.effects.burst(e.x,e.z,5,false,0xb4f6ff,p.y+playerHeight(p)*.5);
      }
      else if(e.type==='shieldEnd')this.effects.ring(e.x,e.z,STAGES[p.stage].radius*1.8,0x7de8ff,.35);
      else if(e.type==='attack')this.effects.slash(e.x,e.z,e.r,e.yaw,e.tail);
      else if(e.type==='destroy') {
        if(e.kind!=='bush'&&e.kind!=='crate'&&!e.flightId&&!this.landscape.hasBuilding(e.id)) {
          if(this.animations.length>=16)this.animations.shift();
          const authored=this.batch.createCollapse?.(e),mesh=authored??createObject(e.kind,e.color||0,2);
          const scale=authored?mesh.userData.collapseScale:e.kind==='tree'?e.height/7:e.kind==='building'?e.height/15:1;
          if(!authored){mesh.position.set(e.x,e.y,e.z);mesh.rotation.y=e.kind==='tree'?e.fallYaw:e.yaw;if(e.kind==='tree')mesh.scale.setScalar(scale);else mesh.scale.set(1,scale,1);}
          this.animations.push({mesh,e,time:0,baseY:mesh.position.y,scale,flightYaw:p.yaw,duration:e.kind==='tree'?1:['car','tractor'].includes(e.kind)?2.3:2});
        }
        const building=this.buildings.get(e.id);
        if(building){
          const hit=this.effects.demolition.impact(e,building,p,this.effects);
          this.landscape.impact(e,this.effectClock,hit);
        }else{
          const plant=e.kind==='tree'||e.kind==='bush';
          this.effects.demolition.breakProp(e,p);
          this.effects.burst(e.x,e.z,e.kind==='tree'?9:6,false,OBJECTS[e.kind].vehicle?0x7d9ca9:plant?0x98ac78:0xd8a46c);
          if(!plant)this.effects.demolition.plume(e.x,e.y+.25,e.z,e.kind==='crate'?.65:1.4,3);
          if(OBJECTS[e.kind].vehicle||OBJECTS[e.kind].explosive)this.effects.demolition.spray(e.x,e.y+.8,e.z,2.6,16);
        }
        this.rig.shake=Math.max(this.rig.shake,building?.85:.26);
      } else if(e.type==='hit') {
        const building=this.buildings.get(e.id);
        if(building){
          if(e.state===3)continue;
          const hit=this.effects.demolition.impact(e,building,p,this.effects);
          this.landscape.impact(e,this.effectClock,hit);
        }else this.effects.burst(e.x,e.z,2,false);
        this.rig.shake=Math.max(this.rig.shake,.08+e.stage*.035);
      }
      else if(['stomp','explosion','evolve','evolutionBurst','overload','rage','combo','roar','regen','secondWave'].includes(e.type)){const evolution=['evolve','evolutionBurst'].includes(e.type),color=e.type==='regen'?0xb4ef94:e.type==='overload'?0x9ee8ff:evolution?0xffe59f:0xffcc88;this.effects.ring(e.x,e.z,e.r||STAGES[p.stage].reach*1.5,color,evolution?1:.55);if(e.type!=='regen'){this.effects.burst(e.x,e.z,evolution?16:8,e.stage>=2);this.rig.shake=Math.max(this.rig.shake,evolution?.7:.4);}}
      else if(e.type==='armorDeflect')this.effects.burst(e.x,e.z,2,false,0xffe8a0,e.y);
      else if(e.type==='enemyHit'){
        const air=e.kind==='helicopter';this.effects.burst(e.x,e.z,2,false,ENEMIES[e.kind].vehicle?0xffd990:0xffebba,(e.y??heightAt(e.x,e.z))+(air?0:1));
        this.rig.shake=Math.max(this.rig.shake,.09+e.stage*.035);
      }
      else if(e.type==='enemyDestroy'&&!e.flightId&&!(e.kind==='guardian'&&victorySequence(this.game.state))){
        if(this.enemyAnimations.length>=16)this.enemyAnimations.shift();
        this.enemyAnimations.push({mesh:createEnemy(e.kind),e:{...e,groundY:heightAt(e.x,e.z)},time:0,landed:false});
        this.effects.burst(e.x,e.z,8,e.kind==='tank',0x81949d,e.y??heightAt(e.x,e.z));
      }
      else if(e.type==='guardianWarning'){this.effects.ring(e.x,e.z,3,0x8fe8ff,.35);}
      else if(e.type==='victoryStart'){this.effects.ring(e.x,e.z,9,0xc9f7ff,.8);this.effects.burst(e.x,e.z,16,true,0xb7eeff,heightAt(e.x,e.z)+8);}
      else if(e.type==='victoryImpact'){this.effects.ring(e.x,e.z,16,0xc5f3ff,.85);this.effects.burst(e.x,e.z,22,true,0xb9eaff);}
      else if(e.type==='victoryRoar')this.effects.ring(e.x,e.z,12,0xffdf91,.7);
      else if(e.type==='enemySpawn'&&e.kind==='guardian'){const giant=this.game.state.enemies.find(enemy=>enemy.id===e.id);if(giant){this.effects.ring(giant.x,giant.z,12,0x92e8ff,.9);this.effects.burst(giant.x,giant.z,12,true,0xa6d8e8);}}
      else if(e.type==='guardianImpact'){
        if(e.beam){const mesh=createGuardianBeam(e);this.scene.add(mesh);this.guardianBeams.push({mesh,life:.32});if(this.guardianBeams.length>4)disposeWarning(this.scene,this.guardianBeams.shift().mesh);}
        else{this.effects.ring(e.x,e.z,e.r||8,0x95e5ff,.48);this.effects.burst(e.x,e.z,16,true,0xa4c4d7);}
        this.rig.shake=Math.max(this.rig.shake,e.beam?.45:.8);
      }
      else if(e.type==='vehicleImpact'){this.effects.burst(e.x,e.z,10,true,0xffc58a,e.y);this.effects.ring(e.x,e.z,e.r,0xffd090,.35);this.rig.shake=Math.max(this.rig.shake,.35);}
      else if(e.type==='throw')this.effects.burst(e.x,e.z,2,false,0xa8aa93);
      else if(e.type==='rockImpact')this.effects.burst(e.x,e.z,3,false,0xb4b49c);
      else if(e.type==='hurt')this.rig.shake=Math.max(this.rig.shake,.3);
      else if(e.type==='reflect')this.effects.ring(e.x,e.z,2,0x8cdcff,.3);
    }
  }
  frame(dt,now,alpha=1,frameInterval=dt,simulationDt=null) {
    const s=this.game.state;if(this.world!==s.world)this.reset();
    const active=['playing','evolving','dying','celebrating'].includes(s.status)&&!document.hidden;
    if(active)this.effectPending+=simulationDt??dt;else this.effectPending=0;
    if(document.hidden||!active&&!this.dirty&&this.lastStatus===s.status){this.game.vegetation?.setVisible([]);this.cadence?.reset();return;}
    if(active&&this.mobile){if(!this.cadence.due(now,this.lastStatus!==s.status||this.rig.initial))return;frameInterval=this.cadence.interval;dt=Math.min(.1,frameInterval);}

    this.dirty=false;this.lastStatus=s.status;const p=this.presentation.sample(s.player,alpha),victory=victorySequence(s)||(s.status==='won'?s.victory:null);
    if(this.monsterStage!==p.stage){this.monster=createMonster(p.stage,this.profile.level);this.monsterStage=p.stage;}
    const height=playerHeight(p);this.smoothedHeight+=(height-this.smoothedHeight)*(1-Math.exp(-dt*(s.status==='evolving'?2.8:4)));
    const progress=deathProgress(s,this.game.config.deathDuration),fall=clamp(progress/.65,0,1),collapse=fall*fall*(3-2*fall);
    const m=this.monster,rig=m.userData;m.position.set(p.x,p.y+this.smoothedHeight*.3*collapse,p.z);m.rotation.set(0,p.yaw,-Math.PI*.48*collapse);m.scale.setScalar(this.smoothedHeight/rig.baseHeight);
    updateShieldVisual(this.shieldVisual,p,this.smoothedHeight,s.time,this.shieldHitAt);
    if(victory)this.shieldVisual.visible=false;
    const walk=s.status==='playing'?Math.min(1,Math.hypot(p.vx,p.vz)/STAGES[p.stage].speed):0;
    animateMonster(rig,p,s.time,walk,collapse);
    if(victory){const pose=victoryMonsterPose(victory.elapsed);rig.body.rotation.x-=pose.lift*.08;rig.head.rotation.x-=pose.lift*.17;rig.jaw.rotation.x+=pose.roar*.62;rig.arms.forEach((arm,i)=>{arm.rotation.x-=pose.lift*1.05;arm.rotation.z=(i?1:-1)*pose.lift*.28;});}
    rig.tail.scale.set(1+(p.upgrades.tail||0)*.1,1,1+(p.upgrades.tail||0)*.18);rig.armour.visible=!!p.upgrades.shell;rig.armour.scale.setScalar(p.upgrades.shell===2?1.1:1);
    rig.spikes.forEach(spike=>spike.scale.copy(spike.userData.baseScale).multiplyScalar(1+(p.upgrades.spikes||0)*.2));
    // Select instances with the current camera, including reset/respawn/drag this frame.
    this.rig.update({...s,player:p},this.smoothedHeight,dt,this.game.grid);
    this.campus?.draw(this.camera,this.canvas,now);
    this.visibility.begin(this.camera,p);this.selectVegetation(p);
    this.drawGuide(s,p);
    const target=this.focusTarget;this.targetRing.visible=s.status==='playing'&&!!target&&!target.destroyed&&!target.dead&&target!==this.guideTarget;
    if(this.targetRing.visible){this.targetRing.position.set(target.x,heightAt(target.x,target.z)+.18,target.z);this.targetRing.scale.setScalar(target.radius+.45);this.targetRing.material.color.setHex(p.stage>=(OBJECTS[target.kind]?.minStage??0)?0xaee999:0xffa878);}
    const landmark=s.world.landmark;this.landmarkBeacon.visible=!!landmarkGuidance(s,this.rig.yaw);
    if(this.landmarkBeacon.visible){
      const roof=landmark.destroyed?1.5:landmark.height,radius=Math.max(8,landmark.radius+2),pulse=1+Math.sin(s.time*3)*.025;
      this.landmarkBeacon.position.set(landmark.x,landmark.y,landmark.z);
      this.landmarkArrow.position.y=roof+10+Math.sin(s.time*3)*.6;this.landmarkArrow.rotation.y=s.time*.7;
      this.landmarkRoofRing.position.y=roof+.5;this.landmarkRoofRing.scale.setScalar(radius*pulse);
      this.landmarkBeam.position.y=roof+8;this.landmarkBeam.scale.y=16;
      this.landmarkBaseRing.position.y=.2;this.landmarkBaseRing.scale.setScalar(radius*1.2*pulse);
      // A tall authored tower's roof can leave the screen before its facade does.
      this.landmarkRoofPoint.set(landmark.x,landmark.y+roof+10,landmark.z).project(this.camera);
      const roofOnScreen=this.landmarkRoofPoint.z<1&&Math.abs(this.landmarkRoofPoint.x)<.85&&Math.abs(this.landmarkRoofPoint.y)<.75;
      this.landmarkFacadeMarker.visible=!roofOnScreen||Math.hypot(landmark.x-p.x,landmark.z-p.z)<=130;
      this.landmarkFacadeMarker.position.y=landmark.destroyed?3:Math.max(3,Math.min(roof*.4,STAGES[p.stage].height+4)-3);
      this.landmarkFacadeMarker.rotation.y=s.time*.7;
    }
    // Recoil and particles share the simulation freeze, while camera kick uses wall time.
    const effectDt=active?this.effectPending:0;this.effectPending=0;this.effectClock+=effectDt;
    if(s.status==='playing'&&p.dashTime>0){this.dashDustClock+=effectDt;if(this.dashDustClock>=.045){this.dashDustClock%=.045;this.effects.chargeTrail(p,height);}}else this.dashDustClock=0;
    this.scene.fog.far=this.profile.view+this.rig.distance;
    this.presentationBatch.begin();this.batch.update(this.visibility,this.profile);this.landscape.update(this.visibility,this.effectClock);
    this.monsterBatch.begin();this.monsterBatch.add(m);this.monsterBatch.end();
    this.effects.update(effectDt,this.visibility,this.profile);
    this.rig.shake=Math.max(this.rig.shake,this.effects.demolition.landingShake);
    for(const a of this.animations) {a.time+=effectDt;const f=clamp(a.time/a.duration,0,1);
      if(['car','tractor'].includes(a.e.kind)) {a.mesh.position.y=a.baseY+Math.sin(f*Math.PI)*.2;a.mesh.rotation.z=f*.55;a.mesh.scale.y=a.scale*(1-f*.65);}
      else if(a.e.kind==='tree'||a.e.kind==='lamp')a.mesh.rotation.x=f*Math.PI*.48;
      else if(OBJECTS[a.e.kind].building){
        const t=clamp(a.time/collapseDuration(a.e.height),0,1);
        const tilt=Math.sin(t*Math.PI)*.28;
        a.mesh.rotation.x=tilt*Math.cos(a.e.fallYaw-a.e.yaw);a.mesh.rotation.z=-tilt*Math.sin(a.e.fallYaw-a.e.yaw);
        a.mesh.scale.y=a.scale*(1-t*t);
        if(t>=1)a.time=a.duration;
      }
      else {a.mesh.position.y=a.baseY-f*(a.e.height*.75);a.mesh.rotation.z=f*.18;a.mesh.scale.y=a.scale*(1-f*.65);}
    }this.animations=this.animations.filter(a=>a.time<a.duration);
    for(const a of this.enemyAnimations){
      a.time+=effectDt;const pose=enemyDeathPose(a.e,a.time),x=a.e.x+pose.x,z=a.e.z+pose.z,ground=heightAt(x,z);
      a.mesh.position.set(x,Math.max(ground+.12,(a.e.y??a.e.groundY)+pose.y),z);a.mesh.rotation.set(pose.rx,a.e.yaw+pose.ry,pose.rz);a.mesh.scale.setScalar(pose.scale);a.done=pose.done;
      if(pose.landed&&!a.landed){a.landed=true;if(a.e.kind==='helicopter'||a.e.kind==='guardian'){const giant=a.e.kind==='guardian';this.effects.burst(x,z,giant?24:12,true,giant?0xa8ddea:0xffb66b);this.effects.ring(x,z,giant?14:5,giant?0x98e4ff:0xffd48e,.4);if(giant)this.rig.shake=Math.max(this.rig.shake,.9);}}
    }
    this.enemyAnimations=this.enemyAnimations.filter(a=>!a.done);this.animationBatch.begin();for(const a of this.animations)this.animationBatch.add(a.mesh,this.visibility,this.profile.view);for(const a of this.enemyAnimations)this.animationBatch.add(a.mesh,this.visibility,this.profile.view);
    this.drawFlyingVehicles();
    if(victory){
      if(this.victoryModel?.sequence!==victory)this.victoryModel={sequence:victory,mesh:createEnemy('guardian')};
      const pose=victoryGuardianPose(victory),e=victory.guardian,mesh=this.victoryModel.mesh;
      if(pose.visible){mesh.position.set(e.x+pose.x,e.y+pose.y,e.z+pose.z);mesh.rotation.set(pose.rx,e.yaw,pose.rz);mesh.scale.setScalar(pose.scale);this.animationBatch.add(mesh,this.visibility,Math.max(80,this.profile.view));}
    }
    this.animationBatch.end();
    this.enemyBatch.update(s.enemies,s.time,this.visibility,Math.max(80,this.profile.view));
    let en=0;for(const e of this.game.energy.items){if(!e.active||victory)continue;const y=heightAt(e.x,e.z)+.55+Math.sin(this.effectClock*3+e.id)*.12,scale=Math.min(2.6,.7+Math.sqrt(e.value)*.1);if(!this.visiblePoint(e.x,y,e.z,.22*scale,e))continue;this.dummy.position.set(e.x,y,e.z);this.dummy.scale.setScalar(scale);this.dummy.rotation.set(this.effectClock,this.effectClock*1.5,0);this.dummy.updateMatrix();this.energyMesh.setMatrixAt(en++,this.dummy.matrix);}finishInstances(this.energyMesh,en);
    let bn=0,rn=0;const shells=[],shellIds=new Set();for(const q of this.game.projectiles.items){if(!q.active||victory)continue;if(['shell','airstrike','guardianBeam','guardianPulse'].includes(q.kind)){shells.push(q);shellIds.add(q.id);continue;}const y=q.y??heightAt(q.x,q.z)+Math.min(height*.5,2);if(!this.visiblePoint(q.x,y,q.z,q.kind==='rock'?.6:.12,q))continue;this.dummy.position.set(q.x,y,q.z);this.dummy.scale.setScalar(1);this.dummy.rotation.set(q.kind==='rock'?this.effectClock*6:0,q.kind==='rock'?this.effectClock*3:0,0);this.dummy.updateMatrix();if(q.kind==='bullet')this.bulletMesh.setMatrixAt(bn++,this.dummy.matrix);else if(q.kind==='rock')this.rockMesh.setMatrixAt(rn++,this.dummy.matrix);}finishInstances(this.bulletMesh,bn);finishInstances(this.rockMesh,rn);
    for(const [id,m] of this.warnings)if(!shellIds.has(id)){disposeWarning(this.scene,m);this.warnings.delete(id);}
    for(const q of shells){let m=this.warnings.get(q.id);const giant=q.kind.startsWith('guardian'),beam=q.kind==='guardianBeam',x=beam?(q.x+q.tx)*.5:q.x,z=beam?(q.z+q.tz)*.5:q.z,r=beam?Math.hypot(q.tx-q.x,q.tz-q.z)*.5+q.r:q.r,y=heightAt(x,z)+.15,visible=this.visiblePoint(x,y,z,r,q);if(!m&&visible){m=giant?createGuardianWarning(q):new T.Mesh(new T.RingGeometry(q.r*.82,q.r,32),new T.MeshBasicMaterial({color:q.kind==='airstrike'?0xf5b557:0xf0654d,side:T.DoubleSide,transparent:true,opacity:.65,depthWrite:false}));if(!giant){m.rotation.x=-Math.PI/2;m.position.set(q.x,y,q.z);}this.scene.add(m);this.warnings.set(q.id,m);}if(m){m.visible=visible;const pulse=Math.abs(Math.sin(this.effectClock*12));if(giant)m.traverse(child=>{if(child.isMesh)child.material.opacity=child.geometry.type==='CircleGeometry'?.12+pulse*.1:.35+pulse*.45;});else m.material.opacity=.3+pulse*.5;}}
    for(const a of this.guardianBeams){a.life-=effectDt;a.mesh.traverse(m=>{if(m.isMesh)m.material.opacity=Math.min(1,a.life/.2)*(m===a.mesh.children[0]?.5:.95);});}this.guardianBeams=this.guardianBeams.filter(a=>{if(a.life>0)return true;disposeWarning(this.scene,a.mesh);return false;});
    this.sun.target.position.set(p.x,p.y,p.z);this.sun.position.copy(this.sun.target.position).add(this.sunOffset);
    this.presentationBatch.end();this.renderer.render(this.scene,this.camera);
  }
}
