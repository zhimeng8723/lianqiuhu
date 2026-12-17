import * as T from '../assets/three.module.js';
import {OBJECTS,ENEMIES} from './config.js';
import {createObject,createEnemy,box} from './models.js';
import {heightAt} from './world.js';
import {RenderGrid} from './visibility.js';
import {vegetationScale} from './vegetation.js';
import {enemyHitPose} from './enemy-feedback.js';
import {supplyDetail} from './supply-detail.js';

const batchMaterials=new Map(),materialKeys=new WeakMap();
function materialKey(m){let key=materialKeys.get(m);if(!key){key=JSON.stringify([m.type,m.flatShading,m.side,m.transparent,m.opacity,m.depthTest,m.depthWrite,m.blending,m.wireframe,m.vertexColors,m.fog,m.emissive?.getHex(),m.emissiveIntensity]);materialKeys.set(m,key);}return key;}
function whiteMaterial(source,key){if(!batchMaterials.has(key)){const m=source.clone();m.color.setHex(0xffffff);batchMaterials.set(key,m);}return batchMaterials.get(key);}
export function capture(root) {
  root.updateMatrixWorld(true);const parts=[];
  root.traverse(m=>{if(m.isMesh)parts.push({geometry:m.geometry,material:m.material,color:m.material.color,matrix:m.matrixWorld.clone(),castShadow:!!m.castShadow,receiveShadow:!!m.receiveShadow,detail:!!m.userData.lodDetail,silhouette:!!m.userData.silhouette,rotor:!!m.userData.rotor,guardianLimb:m.userData.guardianLimb,guardianPivot:m.userData.guardianPivot});});
  return {parts,sphere:new T.Box3().setFromObject(root).getBoundingSphere(new T.Sphere())};
}
export function uploadRange(attribute,start,count){if(count<=0)return;attribute.updateRange.offset=start;attribute.updateRange.count=count;attribute.needsUpdate=true;}
export function finishInstances(mesh,count){mesh.count=count;mesh.visible=count>0;if(count)uploadRange(mesh.instanceMatrix,0,count*16);}

/** Compact live instances. Unchanged static slots do not upload matrices or colors. */
export class InstanceBatch {
  constructor(scene,{castShadow=false,receiveShadow=true}={}){this.scene=scene;this.castShadow=castShadow;this.receiveShadow=receiveShadow;this.buckets=new Map();this.uploaded=0;this.count=0;}
  // Scopes share GPU buffers; the owner begins/ends and disposes the combined frame.
  scope(){const owner=this;return {count:0,uploaded:0,begin(){this.count=this.uploaded=0;},push(part,matrix,token,revision){this.uploaded+=owner.push(part,matrix,token,revision);this.count++;},end(){},clear(){this.begin();},dispose(){this.clear();}};}
  begin(){this.uploaded=0;this.count=0;for(const b of this.buckets.values()){b.next=0;b.matrixStart=b.colorStart=Infinity;b.matrixEnd=b.colorEnd=0;}}
  allocate(b,capacity){const old=b.mesh,mesh=new T.InstancedMesh(b.geometry,b.material,capacity);mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.setColorAt(0,new T.Color(0xffffff));mesh.instanceColor.setUsage(T.DynamicDrawUsage);mesh.frustumCulled=false;mesh.castShadow=b.castShadow;mesh.receiveShadow=b.receiveShadow;mesh.count=0;mesh.visible=false;if(old){mesh.instanceMatrix.array.set(old.instanceMatrix.array);mesh.instanceColor.array.set(old.instanceColor.array);this.scene.remove(old);old.dispose();}b.mesh=mesh;b.capacity=capacity;this.scene.add(mesh);}
  push(part,matrix=part.matrix,token=part,revision=0) {
    const mk=part.batchMaterialKey||(part.batchMaterialKey=materialKey(part.material)),castShadow=part.castShadow??this.castShadow,receiveShadow=part.receiveShadow??this.receiveShadow,flags=(castShadow?2:0)+(receiveShadow?1:0);if(part.batchShadowFlags!==flags){part.batchShadowFlags=flags;part.batchKey=part.geometry.uuid+':'+mk+':'+flags;}const key=part.batchKey;let b=this.buckets.get(key);
    if(!b){b={geometry:part.geometry,material:whiteMaterial(part.material,mk),castShadow,receiveShadow,tokens:[],revisions:[],next:0,matrixStart:Infinity,colorStart:Infinity,matrixEnd:0,colorEnd:0};this.buckets.set(key,b);this.allocate(b,64);}
    const i=b.next++;let dirtyBytes=0;if(i>=b.capacity)this.allocate(b,b.capacity*2);
    if(b.tokens[i]!==token||b.revisions[i]!==revision){b.mesh.setMatrixAt(i,matrix);dirtyBytes=64;b.matrixStart=Math.min(b.matrixStart,i*16);b.matrixEnd=(i+1)*16;const c=part.color||part.material.color,a=b.mesh.instanceColor.array,o=i*3;if(a[o]!==Math.fround(c.r)||a[o+1]!==Math.fround(c.g)||a[o+2]!==Math.fround(c.b)){b.mesh.setColorAt(i,c);dirtyBytes+=12;b.colorStart=Math.min(b.colorStart,o);b.colorEnd=o+3;}b.tokens[i]=token;b.revisions[i]=revision;}
    this.count++;return dirtyBytes;
  }
  end(){for(const b of this.buckets.values()){b.mesh.count=b.next;b.mesh.visible=b.next>0;if(!b.next)continue;const mc=b.matrixEnd-b.matrixStart,cc=b.colorEnd-b.colorStart;if(mc>0){uploadRange(b.mesh.instanceMatrix,b.matrixStart,mc);this.uploaded+=mc*4;}if(cc>0){uploadRange(b.mesh.instanceColor,b.colorStart,cc);this.uploaded+=cc*4;}}}
  clear(){this.begin();this.end();for(const b of this.buckets.values()){b.tokens.length=0;b.revisions.length=0;}}
  dispose(){for(const b of this.buckets.values()){this.scene.remove(b.mesh);b.mesh.dispose();}this.buckets.clear();}
}

export class WorldBatch {
  constructor(scene,entities,instances=new InstanceBatch(scene),level){
    this.supplyRange=level==='ray'?48:level==='high'?30:0;
    this.instances=instances;this.templates=new Map();this.records=new Map();this.traffic=[];this.dirty=new Set();this.candidates=[];this.root=new T.Object3D();
    for(const e of entities){const r={e};this.refresh(r);this.records.set(e.id,r);if(e.traffic)this.traffic.push(r);}
    this.grid=new RenderGrid([...this.records.values()].filter(r=>!r.e.traffic));
  }
  template(e,state=e.state){
    const key=e.kind+':'+(e.color||0)+':'+state;
    if(!this.templates.has(key)){
      const model=createObject(e.kind,e.color||0,state);
      if(this.supplyRange&&(e.kind==='bush'||e.kind==='crate'))model.add(supplyDetail(e.kind));
      this.templates.set(key,capture(model));
    }
    return this.templates.get(key);
  }
  refresh(r) {
    const e=r.e,plant=e.kind==='tree'||e.kind==='bush',growth=plant?vegetationScale(e):0,growing=e.destroyed&&growth>0;r.version=e.version;r.revision=(r.revision||0)+1;let template;
    // Keep the mature canopy bounds even while a bush has no visible geometry.
    if(plant&&!r.matureSphere){this.root.position.set(e.x,e.y,e.z);this.root.rotation.set(0,e.yaw,0);this.root.scale.setScalar(e.kind==='tree'?e.height/7:1);this.root.updateMatrix();r.matureSphere=this.template(e,0).sphere.clone().applyMatrix4(this.root.matrix);}
    if(e.destroyed&&!growing){if(e.kind==='bush'||e.kind==='crate'){r.template=null;r.parts=[];r.sphere=new T.Sphere(new T.Vector3(e.x,e.y,e.z),0);return;}const building=OBJECTS[e.kind].building;template=capture(box(building?e.radius*1.5:e.kind==='tree'?.5:2.3,building?.7:.22,building?e.radius*1.5:.9,0x8b9290));this.root.position.set(e.x,e.y+(building?.35:.12),e.z);this.root.scale.setScalar(1);}
    else {template=this.template(e,growing?0:e.state);this.root.position.set(e.x,e.y,e.z);if(e.kind==='tree')this.root.scale.setScalar(e.height/7);else this.root.scale.set(1,e.kind==='building'?e.height/15:1,1);if(growing)this.root.scale.multiplyScalar(growth);}
    this.root.rotation.set(0,e.yaw,0);this.root.updateMatrix();
    if(r.template===template){r.sphere.copy(template.sphere).applyMatrix4(this.root.matrix);for(let i=0;i<r.parts.length;i++)r.parts[i].matrix.multiplyMatrices(this.root.matrix,template.parts[i].matrix);}
    else {r.template=template;r.sphere=template.sphere.clone().applyMatrix4(this.root.matrix);r.parts=template.parts.map(p=>({...p,receiveShadow:growing||!e.destroyed&&e.state===0,matrix:new T.Matrix4().multiplyMatrices(this.root.matrix,p.matrix)}));}
  }
  vegetationBounds(id,out){const bounds=this.records.get(id)?.matureSphere;return bounds?out.copy(bounds):null;}
  invalidate(id){if(this.records.has(id))this.dirty.add(id);}
  update(visibility,profile){
    const cells=new Set();for(const id of this.dirty){const r=this.records.get(id);this.refresh(r);if(r.cell)cells.add(r.cell);}this.dirty.clear();for(const cell of cells)this.grid.refresh(cell);
    for(const r of this.traffic)if(r.version!==r.e.version)this.refresh(r);
    this.instances.begin();this.grid.query(visibility,profile.props,this.candidates);
    for(const r of this.candidates)this.draw(r,visibility,profile);
    for(const r of this.traffic)this.draw(r,visibility,profile);this.instances.end();
  }
  draw(r,visibility,profile){
    if(!r.e.destroyed&&this.nativeTrees?.has(r.e.id))return;
    if(!r.parts.length||!visibility.test(r.sphere,profile.props,r))return;
    const supply=r.e.kind==='crate'||r.e.kind==='bush';
    const detail=visibility.within(r.sphere,supply&&this.supplyRange?Math.min(this.supplyRange,profile.detail):profile.detail,r,'detail');
    const castShadow=profile.shadow>=512&&detail&&visibility.within(r.sphere,38);
    for(const p of r.parts)if(detail||!p.detail){
      p.castShadow=castShadow&&!p.detail;
      this.instances.push(p,p.matrix,p,r.revision);
    }
  }
  dispose(){this.instances.dispose();}
}

/** Keeps articulated source nodes out of the scene and batches their world matrices. */
export class ModelBatch {
  constructor(scene,options,instances=new InstanceBatch(scene,options)){this.instances=instances;this.options=options;this.roots=new WeakMap();this.revision=0;this.box=new T.Box3();this.sphere=new T.Sphere();}
  begin(){this.revision++;this.instances.begin();}
  add(root,visibility=null,range=Infinity){root.updateMatrixWorld(true);if(visibility&&!visibility.test(this.box.setFromObject(root).getBoundingSphere(this.sphere),range,root))return;
    let parts=this.roots.get(root);if(!parts){parts=[];root.traverse(m=>{if(m.isMesh)parts.push({node:m,geometry:m.geometry,material:m.material,color:m.material.color,castShadow:this.options?.castShadow??!!m.castShadow,receiveShadow:this.options?.receiveShadow??!!m.receiveShadow});});this.roots.set(root,parts);}
    for(const p of parts){let shown=true;for(let n=p.node;n;n=n.parent)if(!n.visible){shown=false;break;}if(shown)this.instances.push(p,p.node.matrixWorld,p,this.revision);}
  }
  end(){this.instances.end();}
  clear(){this.instances.clear();}
}

export class EnemyBatch {
  constructor(scene,instances=new InstanceBatch(scene)){this.instances=instances;this.templates=new Map();for(const kind of Object.keys(ENEMIES)){const template=capture(createEnemy(kind));template.hitParts=template.parts.map(part=>({...part,color:part.color.clone()}));this.templates.set(kind,template);}this.root=new T.Object3D();this.matrix=new T.Matrix4();this.rotor=new T.Matrix4();this.joint=new T.Object3D();this.unpivot=new T.Matrix4();this.sphere=new T.Sphere();this.hitColor=new T.Color(0xfff0be);this.revision=0;}
  update(enemies,time,visibility,range){
    this.instances.begin();this.revision++;
    for(const e of enemies){
      if(e.dead)continue;
      const template=this.templates.get(e.kind),pose=enemyHitPose(e,time),giant=e.kind==='guardian',walk=giant?Math.min(1,Math.hypot(e.vx||0,e.vz||0)/ENEMIES.guardian.speed):0;
      this.root.position.set(e.x+pose.x,(e.y??heightAt(e.x,e.z))+pose.y+(giant?Math.abs(Math.sin(time*4+e.id))*.13*walk:0),e.z+pose.z);
      if(ENEMIES[e.kind].movement==='foot')this.root.position.y+=Math.abs(Math.sin(time*7+e.id))*.045;
      this.root.rotation.set(pose.rx,(e.yaw||0)+pose.ry,pose.rz);this.root.updateMatrix();
      this.sphere.copy(template.sphere).applyMatrix4(this.root.matrix);
      if(!visibility.test(this.sphere,range,e))continue;
      for(let i=0;i<template.parts.length;i++){
        const p=template.parts[i];this.matrix.copy(this.root.matrix);
        if(p.rotor)this.matrix.multiply(this.rotor.makeRotationY(time*32));
        if(p.guardianLimb){
          const a=guardianLimbPose(e,p.guardianLimb,time,walk),v=p.guardianPivot;
          this.joint.position.fromArray(v);this.joint.rotation.set(a.x,0,a.z);this.joint.updateMatrix();
          this.matrix.multiply(this.joint.matrix).multiply(this.unpivot.makeTranslation(-v[0],-v[1],-v[2]));
        }
        this.matrix.multiply(p.matrix);
        let part=p;
        if(pose.flash>0){
          part=template.hitParts[i];
          part.color.copy(p.color).lerp(this.hitColor,pose.flash);
          // Instance tint multiplies baked colors. White alone cannot brighten the armor.
          if(p.material.vertexColors)part.color.multiplyScalar(1+pose.flash*4);
        }
        this.instances.push(part,this.matrix,e,this.revision);
      }
    }
    this.instances.end();
  }
}

export function guardianLimbPose(enemy,limb,time,walk=0){
  const left=limb.startsWith('left'),arm=limb.endsWith('Arm'),side=left?-1:1,attack=enemy.guardianAttack;
  const charge=attack&&time>=attack.at&&time<attack.at+attack.duration?clamp01((time-attack.at)/Math.min(.35,attack.duration)):0;
  if(charge&&arm)return {x:(attack.kind==='pulse'?-.85:-1.4)*charge,z:-side*(attack.kind==='pulse'?.65:.42)*charge};
  return {x:Math.sin(time*4+enemy.id)*(left?1:-1)*walk*(arm?-.38:.38),z:arm?side*.1:0};
}
const clamp01=v=>Math.max(0,Math.min(1,v));

/** Bake static ground surfaces into one vertex-colored mesh, batch other decorations. */
export class LandscapeBatch {
  constructor(scene,root,instances=new InstanceBatch(scene)){this.scene=scene;this.instances=instances;this.records=[];this.owned=new Set();const positions=[],normals=[],colors=[],matrix=new T.Matrix4(),sphere=new T.Sphere();root.updateMatrixWorld(true);
    root.traverse(m=>{if(!m.isMesh)return;const irregular=m.geometry.type==='PlaneGeometry'||m.geometry.type==='BufferGeometry';if(irregular&&!m.isInstancedMesh){const g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();g.applyMatrix4(m.matrixWorld);const p=g.attributes.position,n=g.attributes.normal,c=g.attributes.color,color=m.material.color;for(let i=0;i<p.count;i++){positions.push(p.getX(i),p.getY(i),p.getZ(i));normals.push(n.getX(i),n.getY(i),n.getZ(i));colors.push(c?c.getX(i):color.r,c?c.getY(i):color.g,c?c.getZ(i):color.b);}g.dispose();m.geometry.dispose();if(m.userData.ownedMaterial)m.material.dispose();return;}
      if(m.userData.ownedGeometry)this.owned.add(m.geometry);if(!m.geometry.boundingSphere)m.geometry.computeBoundingSphere();const count=m.isInstancedMesh?m.count:1;
      for(let i=0;i<count;i++){if(m.isInstancedMesh){m.getMatrixAt(i,matrix);matrix.premultiply(m.matrixWorld);}else matrix.copy(m.matrixWorld);sphere.copy(m.geometry.boundingSphere).applyMatrix4(matrix);this.records.push({geometry:m.geometry,material:m.material,color:m.material.color,castShadow:!!m.castShadow,receiveShadow:!!m.receiveShadow,matrix:matrix.clone(),sphere:sphere.clone(),range:m.userData.range||'view'});}if(m.isInstancedMesh)m.dispose();
    });
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('normal',new T.Float32BufferAttribute(normals,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));this.ground=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide}));this.ground.receiveShadow=true;scene.add(this.ground);
  }
  update(visibility,profile){this.instances.begin();for(const r of this.records){const range=r.range==='grass'?profile.grass:r.range==='backdrop'?profile.view:profile.props;if(visibility.test(r.sphere,range,r,r.range))this.instances.push(r);}this.instances.end();}
  dispose(){this.instances.dispose();this.scene.remove(this.ground);this.ground.geometry.dispose();this.ground.material.dispose();for(const g of this.owned)g.dispose();}
}
