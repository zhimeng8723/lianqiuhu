/** Pooled, gameplay-independent engine plumes, impact waves and detonation sparks. */
export function createCombatVFX({THREE,scene,quality='high'}) {
  const root=new THREE.Group();root.name='cinematic-combat-vfx';scene.add(root);
  const resources=new Set(),own=value=>(resources.add(value),value);
  const additive={transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false};
  let seed=24591,time=0,disposed=false,attachment=null;
  const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  const sphere=own(new THREE.IcosahedronGeometry(1,1));
  const ring=own(new THREE.RingGeometry(.88,1,48));
  const cone=own(new THREE.ConeGeometry(1,1,12).rotateX(Math.PI/2).translate(0,0,.5));
  const plasma=(color,opacity)=>own(new THREE.ShaderMaterial({...additive,uniforms:{color:{value:new THREE.Color(color)},alpha:{value:opacity}},vertexShader:`varying vec2 vUv;varying vec3 vNormal;varying vec3 vView;void main(){vUv=uv;vNormal=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);vView=normalize(-p.xyz);gl_Position=projectionMatrix*p;}`,fragmentShader:`uniform vec3 color;uniform float alpha;varying vec2 vUv;varying vec3 vNormal;varying vec3 vView;void main(){float tail=pow(max(0.,1.-vUv.y),.85);float edge=pow(abs(dot(normalize(vNormal),normalize(vView))),.65);gl_FragColor=vec4(color,alpha*tail*edge);
    #include <encodings_fragment>
  }`}));
  const engineMats={outer:plasma(0x147dff,.5),inner:plasma(0x4bdfff,.82),core:plasma(0xb9fbff,1)};
  const pool=[];
  function makeEffect() {
    const group=new THREE.Group();group.name='cinematic-pooled-detonation';group.visible=false;root.add(group);
    const core=new THREE.Mesh(sphere,own(new THREE.MeshBasicMaterial({...additive,color:0xfff1bf})));core.name='cinematic-explosion-core';group.add(core);
    const fire=new THREE.Mesh(sphere,own(new THREE.MeshBasicMaterial({...additive,color:0xff7026,opacity:.65,wireframe:false})));fire.name='cinematic-explosion-fire';group.add(fire);
    const wave=new THREE.Mesh(ring,own(new THREE.MeshBasicMaterial({...additive,color:0xffb852,side:THREE.DoubleSide})));wave.name='cinematic-shockwave';group.add(wave);
    const smoke=new THREE.Mesh(sphere,own(new THREE.MeshBasicMaterial({color:0x262331,transparent:true,opacity:.23,depthWrite:false})));smoke.name='cinematic-explosion-smoke';group.add(smoke);
    const effect={group,core,fire,wave,smoke,age:0,duration:1,size:1,active:false,kind:'explosion'};pool.push(effect);return effect;
  }
  for(let i=0;i<16;i++)makeEffect();
  const sparkCount=420,sparks=Array.from({length:sparkCount},()=>({active:false,age:0,duration:1,x:0,y:0,z:0,vx:0,vy:0,vz:0,r:1,g:1,b:1}));
  const sparkPositions=new Float32Array(sparkCount*6),sparkColors=new Float32Array(sparkCount*6);
  const sparkGeometry=own(new THREE.BufferGeometry());sparkGeometry.setAttribute('position',new THREE.BufferAttribute(sparkPositions,3));sparkGeometry.setAttribute('color',new THREE.BufferAttribute(sparkColors,3));
  const sparkMesh=new THREE.LineSegments(sparkGeometry,own(new THREE.LineBasicMaterial({...additive,color:0xffffff,vertexColors:true,opacity:.9})));sparkMesh.name='cinematic-pooled-sparks';sparkMesh.frustumCulled=false;root.add(sparkMesh);
  let sparkCursor=0,sparkLimit=420;
  function attachPlayer(playerRoot,{size=6}={}) {
    if(attachment){attachment.root.parent?.remove(attachment.root);attachment=null;}
    const group=new THREE.Group();group.name='cinematic-player-engine-plumes';playerRoot.add(group);
    const plumes=[];
    for(const side of [-1,1]) {
      const plume=new THREE.Group();plume.position.set(side*size*.16,-size*.01,size*.43);group.add(plume);
      const outer=new THREE.Mesh(cone,engineMats.outer),inner=new THREE.Mesh(cone,engineMats.inner),core=new THREE.Mesh(cone,engineMats.core);
      outer.name='cinematic-blue-exhaust';inner.name='cinematic-cyan-exhaust';core.name='cinematic-white-hot-nozzle';plume.add(outer,inner,core);
      const halo=new THREE.Mesh(sphere,engineMats.outer);halo.position.z=.05;halo.scale.set(.3,.3,.4);plume.add(halo);
      plumes.push({outer,inner,core,halo,phase:random()*6});
    }
    attachment={root:group,plumes,size};
    return {root:group,dispose(){if(attachment?.root===group)attachment=null;group.parent?.remove(group);}};
  }
  function burst(position,{color=0xff9b3c,size=2,duration=.8,kind='explosion'}={}) {
    if(disposed||!position)return;
    let effect=pool.find(item=>!item.active);
    if(!effect){effect=pool.reduce((a,b)=>a.age/a.duration>b.age/b.duration?a:b);}
    effect.active=true;effect.age=0;effect.duration=Math.max(.1,duration);effect.size=Math.max(.1,size);effect.kind=kind;
    effect.group.position.copy(position);effect.group.visible=true;effect.group.scale.setScalar(1);
    effect.core.material.color.set(kind==='shield'?0xc5faff:0xffefbf);effect.fire.material.color.set(color);effect.wave.material.color.set(color);
    effect.smoke.visible=kind!=='shield'&&kind!=='hit';
    const colorValue=new THREE.Color(color),count=kind==='shield'?10:kind==='hit'?6:quality==='high'?26:quality==='medium'?17:8;
    for(let i=0;i<count;i++) {
      const spark=sparks[sparkCursor++%sparkLimit],angle=random()*Math.PI*2,v=(.6+random()*1.4)*size*7,z=(random()-.5)*2,rad=Math.sqrt(Math.max(0,1-z*z));
      Object.assign(spark,{active:true,age:0,duration:.3+random()*.65,x:position.x,y:position.y,z:position.z,vx:Math.cos(angle)*rad*v,vy:Math.sin(angle)*rad*v,vz:z*v,r:colorValue.r,g:colorValue.g,b:colorValue.b});
    }
  }
  function setQuality(value){quality=['high','medium','low'].includes(value)?value:'high';sparkLimit=quality==='high'?420:quality==='medium'?240:96;sparkGeometry.setDrawRange(0,sparkLimit*2);for(let i=sparkLimit;i<sparks.length;i++)sparks[i].active=false;sparkPositions.fill(0,sparkLimit*6);sparkColors.fill(0,sparkLimit*6);sparkGeometry.attributes.position.needsUpdate=true;sparkGeometry.attributes.color.needsUpdate=true;}
  function update(dt,{camera,player,speed=30,boosting=false}={}) {
    if(disposed)return;dt=Math.max(0,Math.min(dt||0,.15));time+=dt;
    if(attachment) {
      const b=boosting||Boolean(player?.boosting),size=attachment.size/6;
      for(const p of attachment.plumes){const flutter=1+Math.sin(time*45+p.phase)*.07+Math.sin(time*71+p.phase)*.035,length=(b?5.7:3.1)*flutter*size;
        p.outer.scale.set(.42*size,.39*size,length);p.inner.scale.set(.25*size,.24*size,length*.75);p.core.scale.set(.16*size,.15*size,length*.32);p.halo.scale.setScalar((b?.52:.35)*size);
        p.outer.visible=quality!=='low';p.halo.visible=quality==='high';
      }
    }
    for(const fx of pool) {
      if(!fx.active)continue;fx.age+=dt;const t=fx.age/fx.duration;
      if(t>=1){fx.active=false;fx.group.visible=false;continue;}
      const expansion=(.2+Math.sqrt(t)*1.5)*fx.size;
      fx.core.scale.setScalar(expansion*.48);fx.fire.scale.setScalar(expansion);fx.wave.scale.setScalar((.45+t*5)*fx.size);fx.smoke.scale.setScalar(expansion*(1+t));
      fx.core.material.opacity=Math.max(0,1-t*2.1);fx.fire.material.opacity=(1-t)*(fx.kind==='shield'?.2:.6);fx.wave.material.opacity=Math.pow(1-t,2)*.8;fx.smoke.material.opacity=Math.sin(t*Math.PI)*.17;
      fx.fire.rotation.x+=dt*.8;fx.fire.rotation.z+=dt*.7;fx.smoke.position.y=t*fx.size;
      if(camera)fx.wave.quaternion.copy(camera.quaternion);
    }
    let dirty=false,activeSparks=0;
    for(let i=0;i<sparkLimit;i++) {
      const spark=sparks[i],o=i*6;if(!spark.active)continue;spark.age+=dt;dirty=true;
      if(spark.age>=spark.duration){spark.active=false;sparkPositions.fill(0,o,o+6);sparkColors.fill(0,o,o+6);continue;}
      activeSparks++;
      spark.x+=spark.vx*dt;spark.y+=spark.vy*dt;spark.z+=(spark.vz+speed*.12)*dt;
      const fade=Math.pow(1-spark.age/spark.duration,1.4),trail=.024;
      sparkPositions[o]=spark.x;sparkPositions[o+1]=spark.y;sparkPositions[o+2]=spark.z;
      sparkPositions[o+3]=spark.x-spark.vx*trail;sparkPositions[o+4]=spark.y-spark.vy*trail;sparkPositions[o+5]=spark.z-spark.vz*trail;
      sparkColors[o]=spark.r*fade;sparkColors[o+1]=spark.g*fade;sparkColors[o+2]=spark.b*fade;
      sparkColors[o+3]=spark.r*fade*.1;sparkColors[o+4]=spark.g*fade*.1;sparkColors[o+5]=spark.b*fade*.1;
    }
    sparkMesh.visible=activeSparks>0;
    if(dirty){sparkGeometry.attributes.position.needsUpdate=true;sparkGeometry.attributes.color.needsUpdate=true;}
  }
  function clear(){for(const effect of pool){effect.active=false;effect.group.visible=false;}for(const spark of sparks)spark.active=false;sparkPositions.fill(0);sparkColors.fill(0);sparkGeometry.attributes.position.needsUpdate=true;sparkGeometry.attributes.color.needsUpdate=true;if(attachment){attachment.root.parent?.remove(attachment.root);attachment=null;}}
  function dispose(){if(disposed)return;disposed=true;clear();scene.remove(root);for(const resource of resources)resource.dispose?.();root.clear();}
  setQuality(quality);
  return {root,attachPlayer,burst,update,setQuality,clear,dispose};
}
