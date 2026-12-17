import * as T from '../assets/three.module.js';
import {Pool} from './pool.js';
import {random,clamp} from './config.js';
import {heightAt} from './world.js';
import {finishInstances,uploadRange} from './batches.js';
import {landingDelay,buildingImpact,ShardPool,fractureBuilding,scatterLanding,stepShard,splinterProp} from './collapse.js';

// Asymmetric, chipped slab. The narrow cut edges catch the key light as it spins.
function slabGeometry(glass=false){
  const outline=glass?[[-.5,-.42],[.5,-.15],[-.13,.5]]:
    [[-.5,-.28],[-.34,-.5],[.45,-.39],[.5,.12],[.16,.5],[-.47,.36]];
  const points=[];
  function point(i,side){
    const [x,y]=outline[i];
    points.push(x*(side>0?.82:1),y*(side>0?.93:1),side*.5);
  }
  for(let i=1;i<outline.length-1;i++){
    point(0,1);point(i,1);point(i+1,1);point(0,-1);point(i+1,-1);point(i,-1);
  }
  for(let i=0;i<outline.length;i++){
    const j=(i+1)%outline.length;
    point(i,-1);point(j,-1);point(i,1);point(j,-1);point(j,1);point(i,1);
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(points,3));
  geometry.computeVertexNormals();
  return geometry;
}

// Bake soft billows into one small texture instead of sampling 3D noise per pixel.
function cloudTexture(){
  const size=96,data=new Uint8Array(size*size*4),rng=random(373);
  const puffs=Array.from({length:24},()=>({x:rng()-.5,y:rng()-.5,r:.18+rng()*.37}));
  for(let i=0;i<size*size;i++){
    const x=(i%size+.5)*2/size-1,y=(Math.floor(i/size)+.5)*2/size-1;
    let density=1-(x*x+y*y)*2;
    for(const p of puffs)density=Math.max(density,1-((x-p.x)**2+(y-p.y)**2)/(p.r*p.r));
    const shade=clamp(.68+.27*y+.22*density+.06*rng(),0,1)*255;
    data[i*4]=data[i*4+1]=data[i*4+2]=shade;
    data[i*4+3]=255*clamp(density*1.2,0,1)*clamp((1-x*x-y*y)*2,0,1);
  }
  const texture=new T.DataTexture(data,size,size);
  texture.magFilter=texture.minFilter=T.LinearFilter;texture.needsUpdate=true;
  return texture;
}

function cloudMesh(capacity){
  const geometry=new T.PlaneGeometry(1,1);
  geometry.setAttribute('opacity',new T.InstancedBufferAttribute(new Float32Array(capacity),1).setUsage(T.DynamicDrawUsage));
  const material=new T.ShaderMaterial({
    uniforms:{billow:{value:cloudTexture()}},transparent:true,depthWrite:false,
    vertexShader:`
      attribute float opacity;
      varying vec4 tint;
      varying vec2 tex;
      void main(){
        vec4 center=modelViewMatrix*instanceMatrix[3];
        center.xy+=position.xy*vec2(instanceMatrix[0].x,instanceMatrix[1].y);
        gl_Position=projectionMatrix*center;
        tex=uv;
        tint=vec4(instanceColor,opacity*smoothstep(.4,3.,-center.z));
      }`,
    fragmentShader:`
      varying vec4 tint;
      varying vec2 tex;
      uniform sampler2D billow;
      void main(){
        gl_FragColor=texture2D(billow,tex)*tint;
        #include <encodings_fragment>
      }`
  });
  const mesh=new T.InstancedMesh(geometry,material,capacity);
  mesh.renderOrder=3;
  return mesh;
}

export class Demolition {
  constructor(scene,profile){
    this.scene=scene;this.profile=profile;
    this.clouds=new Pool(profile.clouds);
    this.landings=new Pool(6);
    this.dust=cloudMesh(profile.clouds);
    this.sparks=new Pool(Math.floor(profile.particles/2));
    this.streaks=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial({
      transparent:true,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false
    }),this.sparks.capacity+profile.shards);
    this.up=new T.Vector3(0,1,0);this.velocity=new T.Vector3();
    if(profile.shards){
      this.shards=new ShardPool(profile.shards,profile.shardDensity);
      this.rubble=new T.InstancedMesh(slabGeometry(),new T.MeshPhongMaterial({shininess:24,specular:0x505050}),profile.shards);
      this.rubble.castShadow=this.rubble.receiveShadow=true;
      this.glass=new T.InstancedMesh(slabGeometry(true),new T.MeshPhongMaterial({
        shininess:62,specular:0xe1fbff
      }),profile.shards);
    }
    this.transform=new T.Object3D();this.color=new T.Color();this.sphere=new T.Sphere();
    this.meshes=[this.dust,this.streaks,this.rubble,this.glass].filter(Boolean);
    for(const mesh of this.meshes){
      mesh.frustumCulled=false;
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
      mesh.setColorAt(0,this.color);mesh.instanceColor.setUsage(T.DynamicDrawUsage);
      scene.add(mesh);
    }
    this.clear();
  }
  plume(x,y,z,radius,count){
    for(let i=0;i<count;i++){
      const angle=(i+Math.random())*Math.PI*2/count,speed=radius*(.45+Math.random());
      if(!this.clouds.acquire({x,y,z,vx:Math.sin(angle)*speed,vz:Math.cos(angle)*speed,
        size:radius*(.8+Math.random()),life:.65+Math.random()*.68,age:-Math.random()*.085,
        color:i%3===0?0x92857b:i%3===1?0xe4cdb1:0xc0af99}))break;
    }
  }
  spray(x,y,z,size,count){
    for(let i=0;i<count;i++){
      const a=Math.random()*Math.PI*2,speed=(.8+Math.random()*2.8)*size;
      if(!this.sparks.acquire({x,y,z,vx:Math.sin(a)*speed,vz:Math.cos(a)*speed,vy:(Math.random()*3+.4)*size,
        width:.014*size,age:-Math.random()*.12,life:.26+Math.random()*.55,
        color:i%4===0?0xfff4bd:0xff923d}))break;
    }
  }
  breakProp(event,player){
    if(this.shards)splinterProp(this.shards,event,player);
  }
  impact(event,building,player,effects){
    const hit=buildingImpact(building,player),broken=event.type==='destroy';
    const {x,z,height,y,radius}=building;
    if(hit.distance>this.profile.props)return;
    const size=clamp(height*.23,1.2,6);
    effects.burst(hit.x,hit.z,broken?10:4,broken,this.shards?0x94887a:0xffcd89,hit.y);
    this.plume(hit.x,hit.y,hit.z,size,broken?7:3);
    this.spray(hit.x,hit.y,hit.z,size,broken?28:12);
    if(this.shards)fractureBuilding(this.shards,building,hit,event);
    if(!broken)return hit;
    effects.ring(hit.x,hit.z,Math.min(24,radius+size*1.5),0xffdb95,.55);
    this.landings.acquire({x,y,z,radius,size,hit,seed:building.id*373+building.version,remaining:landingDelay(height)});
    if(height>10&&this.profile.clouds>=24)this.plume(x,y+height*.32,z,size*1.7,7);
    return hit;
  }
  visible(item,visibility,radius){
    this.sphere.center.set(item.x,item.y,item.z);this.sphere.radius=radius;
    return visibility.test(this.sphere,this.profile.props);
  }
  update(dt,visibility){
    const {transform,clouds,dust,shards}=this;
    this.landingShake=0;
    for(const p of this.landings.items){
      if(!p.active)continue;
      p.remaining-=dt;
      if(p.remaining>0)continue;
      this.landings.release(p);
      const distance=Math.hypot(p.hit.x-visibility.player.x,p.hit.z-visibility.player.z);
      if(distance>this.profile.props)continue;
      this.landingShake=Math.max(this.landingShake,Math.min(.65,p.size*.14)*Math.max(0,1-distance/68));
      if(shards)scatterLanding(shards,p);
      // Spend dust slots on the nearest wall first, including on small devices.
      this.plume(p.hit.x,p.y+.35,p.hit.z,p.size*1.4,8);
      this.plume(p.x,p.y+.5,p.z,clamp(p.radius*.8,3,14),Math.min(24,this.profile.clouds>>1));
      this.spray(p.hit.x,p.y+.7,p.hit.z,p.size,18);
    }
    let n=0;
    for(const p of clouds.items){
      if(!p.active)continue;
      p.age+=dt;
      if(p.age>=p.life){clouds.release(p);continue;}
      if(p.age<=0)continue;
      const t=p.age/p.life,travel=1-(1-t)**3;
      const size=p.size*(.32+travel*1.7);
      if(!this.visible(p,visibility,size*1.6))continue;
      transform.position.set(p.x+p.vx*travel,p.y+p.size*t*.93,p.z+p.vz*travel);
      transform.rotation.set(0,0,0);transform.scale.set(size*1.2,size,1);transform.updateMatrix();
      dust.setMatrixAt(n,transform.matrix);dust.setColorAt(n,this.color.setHex(p.color));
      dust.geometry.attributes.opacity.setX(n,Math.min(1,t*12)*(1-t)**1.5*(shards?.43:.68));
      n++;
    }
    finishInstances(dust,n);uploadRange(dust.instanceColor,0,n*3);uploadRange(dust.geometry.attributes.opacity,0,n);
    n=0;
    for(const p of this.sparks.items){
      if(!p.active)continue;
      p.age+=dt;
      if(p.age>=p.life){this.sparks.release(p);continue;}
      if(p.age<=0||!this.visible(p,visibility,8))continue;
      const t=p.age,fade=1-t/p.life;
      this.velocity.set(p.vx,p.vy-21*t,p.vz);
      transform.position.set(p.x+p.vx*t,p.y+p.vy*t-10.5*t*t,p.z+p.vz*t);
      transform.scale.set(p.width*fade,this.velocity.length()*.046,p.width*fade);
      transform.quaternion.setFromUnitVectors(this.up,this.velocity.normalize());transform.updateMatrix();
      this.streaks.setMatrixAt(n,transform.matrix);
      this.streaks.setColorAt(n++,this.color.setHex(p.color).multiplyScalar(fade));
    }
    if(shards)n=this.drawShards(dt,visibility,n);
    finishInstances(this.streaks,n);uploadRange(this.streaks.instanceColor,0,n*3);
  }
  drawShards(dt,visibility,streakCount){
    const {transform,shards,rubble,glass,streaks,velocity,color}=this;
    let blocks=0,panes=0;
    for(const p of shards.items){
      if(!p.active)continue;
      stepShard(p,dt,heightAt);
      if(p.age>=p.life){shards.release(p);continue;}
      if(p.age<0||!this.visible(p,visibility,p.width))continue;
      const camera=visibility.cameraPosition;
      const clearance=camera?camera.distanceTo(this.sphere.center)/p.width:10;
      const fade=Math.min(1,(p.life-p.age)*1.7,clamp((clearance-2)*.25,0,1));
      if(!fade)continue;
      transform.position.set(p.x,p.y,p.z);transform.rotation.set(p.rx,p.ry,p.rz);
      transform.scale.set(p.width*fade,p.height*fade,p.depth*fade);transform.updateMatrix();
      const mesh=p.glass?glass:rubble,index=p.glass?panes++:blocks++;
      mesh.setMatrixAt(index,transform.matrix);
      mesh.setColorAt(index,color.setHex(p.color).multiplyScalar(1+Math.max(0,1-p.age*5)*1.6));

      // A short tapered glint follows fast glass only while it leaves the wall.
      if(!p.glass||p.bounces||p.age>=.24)continue;
      velocity.set(p.vx,p.vy,p.vz);
      const tail=1-p.age/.24,length=velocity.length()*.045*tail;
      transform.position.addScaledVector(velocity.normalize(),-length);
      transform.scale.set(.072*tail,length,.072*tail);
      transform.quaternion.setFromUnitVectors(this.up,velocity);transform.updateMatrix();
      streaks.setMatrixAt(streakCount,transform.matrix);
      streaks.setColorAt(streakCount++,color.setHex(0xc4ebff).multiplyScalar(tail*.8));
    }
    finishInstances(rubble,blocks);uploadRange(rubble.instanceColor,0,blocks*3);
    finishInstances(glass,panes);uploadRange(glass.instanceColor,0,panes*3);
    return streakCount;
  }
  clear(){
    this.landings.clear();this.landingShake=0;this.clouds.clear();this.sparks.clear();this.shards?.clear();
    for(const mesh of this.meshes)finishInstances(mesh,0);
  }
  dispose(){
    this.dust.material.uniforms.billow.value.dispose();
    for(const mesh of this.meshes){
      this.scene.remove(mesh);mesh.dispose();mesh.geometry.dispose();mesh.material.dispose();
    }
  }
}
