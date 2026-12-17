import * as T from '../assets/three.module.js';
import {Pool} from './pool.js';
import {heightAt} from './world.js';
import {Demolition} from './demolition.js';
import {finishInstances,uploadRange} from './batches.js';
export class Effects {
  constructor(scene,profile) {
    this.scene=scene;this.debris=new Pool(profile.debris);this.particles=new Pool(profile.particles);
    this.demolition=new Demolition(scene,profile);
    this.circle=new T.RingGeometry(.935,1,56);this.arc=new T.RingGeometry(.92,1,28,1,-Math.PI,Math.PI);
    this.rings=Array.from({length:24},()=>{
      const mesh=new T.Mesh(this.circle,new T.MeshBasicMaterial({side:T.DoubleSide,transparent:true,depthWrite:false}));
      mesh.rotation.x=-Math.PI/2;scene.add(mesh);return {mesh,life:0};
    });
    this.debrisDensity=profile.debrisDensity??1;
    if(profile.debris){
      this.debrisMesh=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshLambertMaterial({color:0xe6d8c4}),profile.debris);
      this.debrisMesh.instanceMatrix.setUsage(T.DynamicDrawUsage);this.debrisMesh.frustumCulled=false;scene.add(this.debrisMesh);
      this.debrisMesh.setColorAt(0,new T.Color());this.debrisMesh.instanceColor.setUsage(T.DynamicDrawUsage);
    }
    const dustGeo=new T.BufferGeometry();dustGeo.setAttribute('position',new T.BufferAttribute(new Float32Array(profile.particles*3),3));dustGeo.setAttribute('color',new T.BufferAttribute(new Float32Array(profile.particles*3),3));
    this.dust=new T.Points(dustGeo,new T.PointsMaterial({size:.16,vertexColors:true,transparent:true,opacity:.8,depthWrite:false}));this.dust.frustumCulled=false;scene.add(this.dust);
    this.dummy=new T.Object3D();this.color=new T.Color();this.sphere=new T.Sphere();this.clear();
  }
  burst(x,z,count=8,large=false,color=0xb9aa91,height=null) {
    const y=height??heightAt(x,z),speed=large?8:3;
    const debrisCount=Math.round(count*this.debrisDensity);
    for(let i=0;i<debrisCount;i++) {const a=Math.random()*Math.PI*2;if(!this.debris.acquire({x,y:y+.6,z,vx:Math.sin(a)*(1+Math.random()*speed),vz:Math.cos(a)*(1+Math.random()*speed),vy:3+Math.random()*speed,rotation:Math.random()*6,spin:(Math.random()-.5)*8,size:large?.3+Math.random()*.65:.12+Math.random()*.24,life:1+Math.random()*1.3,color}))break;}
    for(let i=0;i<count*3;i++)if(!this.particles.acquire({x:x+(Math.random()-.5),z:z+(Math.random()-.5),y:y+.6,vx:(Math.random()-.5)*speed,vz:(Math.random()-.5)*speed,vy:1+Math.random()*3,life:.45+Math.random()*.65,color}))break;
  }
  chargeTrail(player,height){
    const width=Math.min(3.5,height*.4),back=Math.min(4,height*.45),sx=Math.sin(player.yaw),sz=Math.cos(player.yaw);
    // Pooled dust only: a long charge cannot accumulate meshes or debris.
    for(let i=0;i<6;i++){
      const side=(i%2?1:-1)*(width*.6+Math.random()*width*.4),x=player.x-sx*back+sz*side,z=player.z-sz*back-sx*side;
      this.particles.acquire({x,z,y:heightAt(x,z)+.2+Math.random()*.35,vx:-sx*2+sz*side,vz:-sz*2-sx*side,vy:.6+Math.random(),life:.25+Math.random()*.25,color:i%3?0xc8ba96:0xffdfa0});
    }
  }
  ring(x,z,r,color=0xffce82,duration=.55,geometry=this.circle,yaw=0,elevation=.13) {
    const slot=this.rings.find(s=>s.life<=0)??this.rings.reduce((a,b)=>a.life<b.life?a:b);
    slot.r=r;slot.life=slot.duration=duration;
    const {mesh}=slot;
    mesh.geometry=geometry;mesh.material.color.setHex(color);
    mesh.rotation.z=yaw;mesh.position.set(x,heightAt(x,z)+elevation,z);
  }
  slash(x,z,r,yaw,tail=false){this.ring(x,z,r,tail?0xf5c494:0xffecc2,.27,tail?this.circle:this.arc,yaw,.5);}
  update(dt,visibility,profile) {
    this.demolition.update(dt,visibility);
    const visible=(x,y,z,r,key)=>{if(!visibility)return true;this.sphere.center.set(x,y,z);this.sphere.radius=r;return visibility.test(this.sphere,profile.props,key);};
    let n=0;for(const d of this.debris.items) {if(!d.active)continue;d.life-=dt;if(d.life<=0) {this.debris.release(d);continue;}d.vy-=13*dt;d.x+=d.vx*dt;d.z+=d.vz*dt;d.y+=d.vy*dt;d.rotation+=d.spin*dt;const ground=heightAt(d.x,d.z)+d.size*.3;if(d.y<ground) {d.y=ground;d.vy=Math.abs(d.vy)*.25;d.vx*=.65;d.vz*=.65;}
      if(n>=profile.debris||!visible(d.x,d.y,d.z,d.size,d))continue;
      this.dummy.position.set(d.x,d.y,d.z);this.dummy.rotation.set(d.rotation,d.rotation*.7,0);const size=d.size*Math.min(1,d.life*2);this.dummy.scale.set(size*1.3,size*.52,size*.76);this.dummy.updateMatrix();this.debrisMesh.setMatrixAt(n,this.dummy.matrix);this.debrisMesh.setColorAt(n,this.color.setHex(d.color));n++;}
    if(this.debrisMesh){finishInstances(this.debrisMesh,n);uploadRange(this.debrisMesh.instanceColor,0,n*3);}
    const pos=this.dust.geometry.attributes.position.array,col=this.dust.geometry.attributes.color.array;let pn=0;
    for(const p of this.particles.items) {if(!p.active)continue;p.life-=dt;if(p.life<=0) {this.particles.release(p);continue;}p.x+=p.vx*dt;p.z+=p.vz*dt;p.y+=p.vy*dt;if(pn>=profile.particles||!visible(p.x,p.y,p.z,.6,p))continue;this.color.setHex(p.color);pos[pn*3]=p.x;pos[pn*3+1]=p.y;pos[pn*3+2]=p.z;col[pn*3]=this.color.r;col[pn*3+1]=this.color.g;col[pn*3+2]=this.color.b;pn++;}
    this.dust.visible=pn>0;this.dust.geometry.setDrawRange(0,pn);uploadRange(this.dust.geometry.attributes.position,0,pn*3);uploadRange(this.dust.geometry.attributes.color,0,pn*3);
    for(const r of this.rings) {
      if(r.life<=0)continue;
      r.life-=dt;
      const fade=Math.max(0,r.life/r.duration);
      r.mesh.scale.setScalar(r.r*(1-.8*fade*fade));r.mesh.material.opacity=fade*.8;
      r.mesh.visible=r.life>0&&visible(r.mesh.position.x,r.mesh.position.y,r.mesh.position.z,r.r,r);
    }
  }
  clear() {this.demolition.clear();this.debris.clear();this.particles.clear();if(this.debrisMesh)finishInstances(this.debrisMesh,0);this.dust.visible=false;this.dust.geometry.setDrawRange(0,0);for(const r of this.rings){r.life=0;r.mesh.visible=false;}}
  dispose(){
    this.demolition.dispose();
    for(const {mesh} of this.rings){this.scene.remove(mesh);mesh.material.dispose();}
    this.circle.dispose();this.arc.dispose();
    for(const mesh of [this.debrisMesh,this.dust].filter(Boolean)){this.scene.remove(mesh);mesh.geometry.dispose();mesh.material.dispose();mesh.dispose?.();}
  }
}
