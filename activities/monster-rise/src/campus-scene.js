import * as T from '../assets/three.module.js';
import {installCampus} from './campus-world.js';
import {readCampusData} from './campus-data.js';
import {indexCampus} from './campus-index.js';
import {campusPaint,addSections} from './campus-paint.js';
import {collapseDuration} from './collapse.js';
import {HYSTERESIS} from './render-config.js';

let campusIndex;
export async function loadCampus(level,signal) {
  const {manifest,bytes}=await readCampusData(signal);
  if(signal?.aborted) throw new DOMException('已取消地图载入','AbortError');
  const offset=installCampus(manifest,bytes,level);
  campusIndex=indexCampus(manifest,bytes,offset);
  return manifest;
}

function setDamage(renderer,scene,camera,geometry,paint) {
  const {entity,hit,hitTime,fallTime,dx,dz,time}=this.userData;
  paint.uniforms.damage.value.set(entity.y,entity.height,entity.state,Math.max(0,1-(time-hitTime)/.16));
  const progress=entity.destroyed?Math.min(1,(time-fallTime)/collapseDuration(entity.height)):0;
  paint.uniforms.fall.value.set(dx,dz,progress);
  if(paint.defines.FRACTURE){
    const radius=hit?Math.min(7,entity.height*.37)*(1+Math.min(2,entity.state)*.22):0;
    paint.uniforms.impact.value.set(hit?.x??entity.x,hit?.y??entity.y,hit?.z??entity.z,radius);
    paint.uniforms.tangent.value.set(Math.cos(hit?.yaw??0),-Math.sin(hit?.yaw??0));
  }
  paint.uniformsNeedUpdate=true;
}

export class CampusLandscape {
  constructor(scene,world,profile,index=campusIndex,overlay=false) {
    this.scene=scene;this.index=index;this.profile=profile;
    this.overlay=overlay;
    this.paint=campusPaint(false,false,overlay);
    this.intact=overlay?campusPaint(false,profile.shards>0,true):null;
    this.facade=campusPaint(true,profile.shards>0);
    this.facade.defaultAttributeValues.section=[0,0,0,-1];
    this.buildings=new Map();
    const blocks=[];
    for(const entity of world.objects)if(entity.campusBuilding!==undefined){
      const block={entity,hitTime:-Infinity,fallTime:-Infinity,dx:0,dz:0,time:0};
      blocks[entity.campusBuilding]=block;
      this.buildings.set(entity.id,block);
    }
    this.parts=index.chunks.map(chunk=>({chunk,block:blocks[chunk.building],mesh:null}));
    this.pending=[];
  }
  hasBuilding(id){return this.buildings.has(id);}
  impact(event,time,hit){
    const block=this.buildings.get(event.id);
    if(!block)return;
    block.hitTime=time;block.hit=hit;
    if(event.type==='destroy'){
      block.fallTime=time;block.dx=event.dx;block.dz=event.dz;
    }
  }
  attach(part){
    const {chunk,block}=part,geometry=this.index.decode(chunk);
    const mesh=new T.Mesh(geometry,block?(block.entity.destroyed?this.facade:this.intact??this.facade):this.paint);
    if(this.overlay)mesh.renderOrder=-2;
    mesh.matrixAutoUpdate=false;
    mesh.receiveShadow=true;
    if(block){mesh.userData=block;mesh.onBeforeRender=setDamage;}
    this.scene.add(mesh);
    part.mesh=mesh;part.base=geometry;
  }
  release(part){
    this.scene.remove(part.mesh);part.base.dispose();part.base=null;part.mesh=null;
    part.sections?.dispose();part.sections=null;
  }
  update(visibility,time) {
    const {profile,pending}=this;
    pending.length=0;
    const {x,z}=visibility.player;
    let prepare=null;
    for(const part of this.parts){
      const {chunk,mesh,block}=part,{bounds,sphere,detail}=chunk;
      // The host already draws distant geometry. Only nearby depth, actor
      // shadows and the actual ruins need to be streamed into the overlay.
      const range=this.overlay&&!block?.entity.destroyed
        ? (detail?Math.min(60,profile.detail):Math.min(135,profile.props))
        : (detail?profile.scenery:profile.view);
      const dx=Math.max(0,bounds.min.x-x,x-bounds.max.x),dz=Math.max(0,bounds.min.z-z,z-bounds.max.z);
      const distanceSq=dx*dx+dz*dz;
      // Cache the last strip behind the player to avoid churn on camera turns.
      if(mesh&&distanceSq>(range+64)**2){this.release(part);continue;}
      const visible=distanceSq<=(range+(mesh?.visible?HYSTERESIS:0))**2&&visibility.frustum.intersectsSphere(sphere);
      if(block)block.time=time;
      if(mesh){
        mesh.visible=visible;
        if(this.overlay&&block)mesh.material=block.entity.destroyed?this.facade:this.intact;
        if(profile.shards&&block){
          // Pre-cut one nearby layer per frame. Intact walls always draw the
          // original faces, and distant ruins return to the compact geometry.
          if(part.sections&&distanceSq>80*80){
            mesh.geometry=part.base;part.sections.dispose();part.sections=null;
          }
          if(part.sections&&block.entity.state>0)mesh.geometry=part.sections;
          if(!part.sections&&visible&&distanceSq<45*45){
            part.priority=distanceSq+(block.entity.state?0:45*45);
            if(!prepare||prepare.priority>part.priority)prepare=part;
          }
        }
        // Only intact nearby buildings need a second pass into the shadow map.
        mesh.castShadow=!this.overlay&&!!block&&!block.entity.destroyed&&profile.shadow>=1024&&distanceSq<55*55;
      }else if(visible){
        part.priority=distanceSq+(detail?48*48:0);
        pending.push(part);
      }
    }
    if(prepare){
      prepare.sections=this.index.decode(prepare.chunk);
      addSections(prepare.sections,!prepare.chunk.detail);
      if(prepare.block.entity.state>0)prepare.mesh.geometry=prepare.sections;
    }
    if(!pending.length)return;
    pending.sort((a,b)=>a.priority-b.priority);
    let budget=profile.triangleBudget;
    for(const part of pending){
      const cost=part.chunk.offsets.length;
      if(cost>budget&&budget<profile.triangleBudget)break;
      this.attach(part);
      budget-=cost;
      if(budget<=0)break;
    }
  }
  dispose() {
    for(const part of this.parts)if(part.mesh)this.release(part);
    this.paint.dispose();this.intact?.dispose();this.facade.dispose();
  }
}

export function disposeCampus() {campusIndex=null;}
