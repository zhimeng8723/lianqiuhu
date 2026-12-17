import * as T from '../monster-rise/assets/three.module.js';

const colours=[0x53efff,0xff923e,0xbb91ff];
export function createEffects(scene,camera) {
  const group=new T.Group(),temp=new T.Object3D(),color=new T.Color();
  scene.add(group);
  function pool(geometry,material,count) {
    const mesh=new T.InstancedMesh(geometry,material,count);
    mesh.frustumCulled=false;mesh.count=0;
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    group.add(mesh);
    mesh.setColorAt(0,color);
    mesh.instanceColor.setUsage(T.DynamicDrawUsage);
    return mesh;
  }
  function push(mesh,hex,power=1) {
    if(mesh.count>=mesh.instanceMatrix.count) return;
    temp.updateMatrix();
    mesh.setMatrixAt(mesh.count,temp.matrix);
    mesh.setColorAt(mesh.count++,color.setHex(hex).multiplyScalar(power));
  }
  const atlas=document.createElement('canvas');atlas.width=atlas.height=128;
  const ctx=atlas.getContext('2d'),glow=ctx.createRadialGradient(64,64,0,64,64,64);
  for(const [p,a] of [[0,1],[.075,.9],[.18,.47],[.42,.14],[1,0]]) glow.addColorStop(p,'rgba(255,255,255,'+a+')');
  ctx.fillStyle=glow;ctx.fillRect(0,0,128,128);
  const texture=new T.CanvasTexture(atlas);
  const additive={blending:T.AdditiveBlending,depthWrite:false,transparent:true,toneMapped:false};
  const halos=pool(new T.PlaneGeometry(),new T.MeshBasicMaterial({...additive,map:texture}),240);
  const shadows=pool(new T.PlaneGeometry(),new T.MeshBasicMaterial({
    map:texture,transparent:true,depthWrite:false,color:0x01020a,opacity:.98}),30);
  const shards=pool(new T.TetrahedronGeometry(1),new T.MeshBasicMaterial({toneMapped:false}),460);
  const cores=pool(new T.IcosahedronGeometry(1,1),new T.MeshBasicMaterial({toneMapped:false}),90);
  const streaks=pool(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial(additive),100);
  const marks=pool(new T.IcosahedronGeometry(1),new T.MeshBasicMaterial({color:0x090c0f}),100);
  const pulse=pool(new T.SphereGeometry(1,32,22),new T.ShaderMaterial({
    ...additive,
    vertexShader:`
      varying vec3 tint;
      varying float rim;
      void main(){
        vec4 p=modelViewMatrix*instanceMatrix*vec4(position,1.);
        rim=pow(1.-abs(dot(normalize(normalMatrix*normal),normalize(p.xyz))),3.);
        tint=instanceColor;
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader:`varying float rim;varying vec3 tint;void main(){gl_FragColor=vec4(tint,.055+.8*rim);}`
  }),28);
  const pools=[halos,shards,cores,streaks,marks,pulse,shadows];
  const light=new T.PointLight(0x9bfcff,0,6);group.add(light);
  const sparks=Array.from({length:420},()=>({life:0}));
  const bursts=Array.from({length:24},()=>({life:0}));
  const decals=Array.from({length:84},()=>({life:0}));
  let s=0,b=0,d=0,pending=0,kick=0,flash=0;
  const barrel=new T.Vector3();
  function burst(e,size,hex,life,beam=false) {
    const target=bursts[b++%bursts.length];
    Object.assign(target,{x:e.x,y:e.y,z:e.z,size,hex,life,max:life,beam});
    if(beam) {
      if(beam===true)barrel.set(.145,-.13,-.55).applyQuaternion(camera.quaternion).add(camera.position);
      else barrel.copy(beam);
      target.start=barrel.clone();
    }
  }
  function debris(e,count,scale,hex) {
    for(let i=0;i<count;i++) {
      const part=sparks[s++%sparks.length];
      const velocity=scale*(2+Math.random()*6);
      Object.assign(part,{x:e.x,y:e.y,z:e.z,hex:i%3?hex:0xffdb8c,
        vx:(Math.random()-.5)*velocity,vy:(Math.random()-.22)*velocity,
        vz:(Math.random()-.5)*velocity,life:(.18+Math.random()*.52)*Math.sqrt(scale),
        size:scale*(.011+Math.random()*.05)});
    }
  }
  function event(e,g) {
    const c=colours[e.weapon]??0x84ffff;
    if(e.type==='shot') {
      kick=[.43,1,.83][e.weapon];flash=kick;
      light.color.setHex(c);
      burst(e,[.012,.046,.026][e.weapon],c,.085,true);
      if(e.wall) {
        debris(e,13,.62,c);
        const mark=decals[d++%decals.length];
        Object.assign(mark,{x:e.x,y:e.y,z:e.z,life:24});
      }
    } else if(e.type==='arc'||e.type==='pierce') {
      burst(e.end,e.type==='arc'?.058:.043,e.type==='arc'?0x43fbff:0xcf91ff,.23,e);
    } else if(e.type==='shock') {
      burst(e,5.5,0xff912b,.28);
      debris(e,21,.95,0xffb938);
    } else if(e.type==='break'||e.type==='bind') {
      burst(e,1.8,0x43fcff,.39);
      debris(e,32,.81,0xfdbfff);
    } else if(e.type==='hit'||e.type==='kill') {
      const death=e.type==='kill',boss=death&&e.kind==='boss';
      const col=death?0xff7533:e.shield?0xffb952:e.critical?0x64fff8:c;
      const size=boss?6:death?1.5:e.shield?.62:e.critical?.75:.42;
      burst(e,size,col,boss?2.5:death?.68:.23);
      debris(e,boss?200:death?60:12,boss?4:death?1.3:.68,col);
      if(g.freeze>0) pending++;
    } else if(e.type==='offline'||e.type==='terminal'||e.type==='fracture'||e.type==='gateOpen') {
      const fracture=e.type==='fracture'||(e.type==='gateOpen'&&!e.supply),col=fracture?0xff457a:0x4cffff;
      burst(e,e.type==='offline'?1.7:5,col,.72);
      debris(e,fracture?72:22,fracture?2:.8,col);
    } else if(e.type==='reflect') {
      burst(e,.72,0x82ffff,.19);
      if(e.end)burst(e.end,.073,0x74ffff,.24,e);
    } else if(e.type==='thaw') {
      flash=Math.min(1,.35+.08*pending);
      pending=0;
    } else if(e.type==='phase') {
      burst(e,9,0xff8c54,1.25);
      debris(e,86,3,0xff8a55);
    }
  }
  function halo(x,y,z,size,hex,intensity=1) {
    temp.position.set(x,y,z);temp.quaternion.copy(camera.quaternion);temp.scale.setScalar(size);
    push(halos,hex,intensity);
  }
  function beam(a,t,width,hex,power) {
    temp.position.copy(a);temp.lookAt(t.x,t.y,t.z);
    temp.scale.set(width,width,Math.hypot(a.x-t.x,a.y-t.y,a.z-t.z));
    temp.position.lerp(t,.5);push(streaks,hex,power);
  }
  function contact(position,radius) {
    temp.position.set(position.x,.029,position.z);
    temp.rotation.set(-Math.PI/2,0,0);temp.scale.set(radius*7,radius*5,1);
    push(shadows,0xffffff);
    temp.scale.multiplyScalar(.59);
    push(shadows,0xffffff);
  }
  function update(g,dt,featured) {
    const dtWorld=g.freeze?0:dt;
    for(const mesh of pools)mesh.count=0;
    const p=g.player;
    kick*=Math.exp(-dt*14);
    light.intensity=flash*4+p.charge*.85;
    light.position.set(.28,-.08,-.86).applyQuaternion(camera.quaternion).add(camera.position);
    flash*=Math.exp(-dt*21);
    if(featured)contact(featured,1.27);
    for(const a of g.enemies) {
      if(a.y<.3)contact(a,a.radius);
      const h=a.y+a.height*.55;
      if(a.shield) {
        temp.position.set(a.x,h,a.z);temp.scale.setScalar(a.radius*1.28);
        temp.rotation.set(0,0,0);push(pulse,0x329eff,.61);
      }
      if(a.windup>0) {
        const t=a.windup;
        halo(a.x,h,a.z,a.radius*(1+4*t),0xff5019,1+t);
        temp.position.set(a.x,h,a.z);
        const target={x:a.lockX,y:a.lockY,z:a.lockZ};
        beam(temp.position,target,.008+.012*t,0xff623b,.15+t*t*.6);
      }
    }
    for(const a of g.projectiles) {
      temp.position.set(a.x,a.y,a.z);temp.scale.setScalar(a.radius);
      push(cores,0xffdd94);
      halo(a.x,a.y,a.z,a.radius*11,g.freeze?0x83fbff:0xff4510,1.8);
      beam(a,{x:a.x-a.vx*.09,y:a.y-a.vy*.09,z:a.z-a.vz*.09},a.radius*.49,0xff6821,.85);
    }
    for(const mark of decals) if(mark.life>0) {
      temp.position.copy(mark);temp.scale.setScalar(.064);
      push(marks,0xffffff);mark.life-=dtWorld;
    }
    for(const a of bursts) if(a.life>0) {
      const f=a.life/a.max;
      if(a.beam) beam(a.start,a,a.size*f,a.hex,2*f);
      else {
        temp.position.copy(a);temp.rotation.set(0,0,0);temp.scale.setScalar(a.size*(1-f*.88));
        push(pulse,a.hex,f*1.6);
        halo(a.x,a.y,a.z,a.size*3,a.hex,f*2);
      }
      a.life-=a.beam?dt:dtWorld;
    }
    for(const a of sparks) if(a.life>0) {
      a.vy-=dtWorld*11;
      a.x+=a.vx*dtWorld;a.y+=a.vy*dtWorld;a.z+=a.vz*dtWorld;
      if(a.y<0){a.y=0;a.vy=Math.abs(a.vy)*.45;}
      temp.position.set(a.x,a.y,a.z);temp.rotation.set(a.life*19,a.x,a.vx);
      const size=Math.min(1,a.life*7)*a.size;
      temp.scale.set(size*.45,size*1.8,size*.5);
      push(shards,a.hex);
      a.life-=dtWorld;
    }
    for(const mesh of pools) if(mesh.count) {
      mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true;
    }
  }
  return {update,event,get kick(){return kick;},
    clear(){for(const a of [...bursts,...sparks,...decals])a.life=0;kick=flash=pending=0;},
    dispose(){for(const mesh of pools){mesh.dispose();mesh.geometry.dispose();mesh.material.dispose();}texture.dispose();group.removeFromParent();}
  };
}
