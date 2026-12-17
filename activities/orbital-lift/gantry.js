import {buildGuide,s1Guide} from './guide-frame.js';
import {SpaceTerminal} from './space-terminal.js';
import * as T from '../floor-battle/vendor/three.module.min.js';
import {ease,dockEndSec,rendezvousSec} from './flight.js?v=orbit-2';
import {lampScatter} from './reflections.js?v=capture-1';

// Seamless multiscale density for backlit condensate. Generate once, then
// advect two independent layers over each expanding parcel in the shader.
function densityMap(){
  let seed=11411;
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const size=128,pixels=new Uint8Array(size*size);
  for(let n=4;n<=64;n*=2){
    const grid=Float32Array.from({length:n*n},random);
    const sample=(x,y)=>grid[(x%n)+n*(y%n)];
    const mix=(a,b,f)=>a+(b-a)*f*f*(3-2*f);
    for(let y=0;y<size;y++)for(let x=0;x<size;x++){
      const u=x*n/size,v=y*n/size,i=Math.floor(u),j=Math.floor(v);
      const row=k=>mix(sample(i,k),sample(i+1,k),u-i);
      pixels[x+y*size]+=mix(row(j),row(j+1),v-j)*120*Math.pow(4/n,.94);
    }
  }
  const map=new T.DataTexture(pixels,size,size,T.RedFormat);
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.magFilter=map.minFilter=T.LinearFilter;
  map.needsUpdate=true;
  return map;
}

// World-space lighting supplies highlights. This mask only darkens accumulated
// grime in seams and adds rolling marks to the mill finish of individual plates.
function plateMap(){
  const n=192,data=new Uint8Array(4*n*n);
  let seed=35207;
  const noise=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const runoff=Array.from({length:n},()=>Math.pow(noise(),5));
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const seam=Math.min(x,n-1-x,y,n-1-y);
    const grime=Math.exp(-seam*.14);
    const stain=runoff[x]*(.45+.55*Math.cos(.08*y));
    const value=234+18*noise()-grime*90-34*stain;
    const k=(x+y*n)*4;
    data[k]=value;
    data[k+1]=value-7*grime;
    data[k+2]=value-14*grime;
    data[k+3]=255;
  }
  const map=new T.DataTexture(data,n,n);
  map.magFilter=T.LinearFilter;
  map.minFilter=T.LinearMipmapLinearFilter;
  map.generateMipmaps=map.needsUpdate=true;
  return map;
}

function condensate(map){
  const material=new T.ShaderMaterial({
    uniforms:{density:{value:map},seconds:{value:0}},
    depthWrite:false,transparent:true,toneMapped:false,
    vertexShader:`
      uniform float seconds;
      varying vec2 coord;
      varying float phase,age;
      void main(){
        phase=instanceMatrix[0].x;
        age=fract(phase*11.275+seconds*.42);
        float turn=phase*34.+age*.65;
        vec3 plume=instanceMatrix[3].xyz;
        plume.x+=sin(turn)*age*4.7;
        plume.z+=cos(turn)*age*3.8+age*2.;
        plume.y+=age*(1.75+phase*2.4);
        vec4 centre=modelViewMatrix*vec4(plume,1.);
        coord=uv-.5;
        centre.xy+=coord*vec2(1.4,.94)*(.76+age*9.2);
        gl_Position=projectionMatrix*centre;
      }
    `,
    fragmentShader:`
      uniform sampler2D density;
      uniform float seconds;
      varying vec2 coord;
      varying float phase,age;
      void main(){
        vec2 drift=vec2(phase*1.9+.03*seconds,-.11*seconds);
        float billow=texture2D(density,coord*.72+drift).r;
        float small=texture2D(density,coord*1.49-drift*.57+billow*.15).r;
        float optical=smoothstep(.21,.72,billow*.67+small*.33);
        float radius=length(coord+vec2(billow-.5,small-.5)*.09);
        float alpha=(1.-smoothstep(.10,.47,radius))*optical;
        alpha*=smoothstep(.0,.21,age)*(1.-smoothstep(.65,1.,age));
        alpha*=smoothstep(1.25,2.95,seconds)*(1.-smoothstep(4.35,6.45,seconds));
        vec3 light=mix(vec3(.32,.37,.43),vec3(1.,.89,.75),.33+.63*small+.26*coord.y);
        gl_FragColor=vec4(light,alpha*.84);
        #include <colorspace_fragment>
      }
    `
  });
  const mist=new T.InstancedMesh(new T.PlaneGeometry(),material,64);
  const matrix=new T.Matrix4();
  for(let i=0;i<mist.count;i++){
    matrix.makeScale((i+.5)/mist.count,1,1);
    matrix.setPosition((i%2?1:-1)*(i%8<6?5.85:2.15),-4.25,i%4<2?1.53:-1.53);
    mist.setMatrixAt(i,matrix);
  }
  mist.frustumCulled=false;
  return mist;
}

export function createGantry(scene){
  const base=new T.Group();
  scene.add(base);
  const density=densityMap(),mist=condensate(density),panels=plateMap();
  base.add(mist);
  const coat=new T.MeshStandardMaterial({metalness:.40,roughness:.46,map:panels,bumpMap:panels,bumpScale:.007});
  const polished=new T.MeshStandardMaterial({metalness:.61,roughness:.31});
  const lamps=new T.MeshBasicMaterial({toneMapped:false});
  const interlock=new T.MeshBasicMaterial({toneMapped:false});
  const lockedColor=new T.Color(0xff9c2b),freeColor=new T.Color(0x53e4b6);
  const slides=[];
  const guide=new T.Group();scene.add(guide);
  let side=0,section=base;
  const boxShape=new T.BoxGeometry(),roundShape=new T.CylinderGeometry(1,1,1,16);
  const batches=new Map(),dummy=new T.Object3D(),axis=new T.Vector3(0,1,0);
  function put(geometry,material,color){
    dummy.updateMatrix();
    const key=section.id+'/'+geometry.id+':'+material.id+':'+side;
    if(!batches.has(key))batches.set(key,{section,geometry,material,side,parts:[]});
    batches.get(key).parts.push([dummy.matrix.clone(),new T.Color(material===interlock?0xffffff:color)]);
  }
  function block(x,y,z,w,h,d,color,material=coat){
    dummy.position.set(x,y,z);
    dummy.rotation.set(0,0,0);
    dummy.scale.set(w,h,d);
    put(boxShape,material,color);
  }
  function brace(a,b,width,color,round=false){
    const dir=new T.Vector3().fromArray(b).sub(new T.Vector3().fromArray(a));
    dummy.position.fromArray(a).addScaledVector(dir,.5);
    dummy.scale.set(width,dir.length(),width);
    dummy.quaternion.setFromUnitVectors(axis,dir.normalize());
    put(round?roundShape:boxShape,round?polished:coat,color);
  }
  SpaceTerminal.gantry({block,brace,coat,polished,lamps,interlock,movingSide:s=>{side=s;}});
  section=guide;
  side=0;
  buildGuide((x,y,z,w,h,d,c,lit)=>block(x,y,z,w,h,d,c,lit?lamps:coat),brace,true);
  section=base;
  const housings=[],purge=[];
  // Split jaw around each traction guide. The suspension goes slack before
  // the lower slide and both banks retract clear of the moving pressure shell.
  for(const s of [-1,1]){
    housings.push([s*1.405,-3.73,5.71,1.27,.55,0xffc583],[s*2.13,-4.12,5.67,.57,.29,0xff8738]);
    for(let level=0;level<8;level++){
      const y=level*8-3;
      for(const z of [-4.55,1.79])housings.push([s*8.39,y-.29,z,1.8,1.31,0xffdb9f]);
    }
    for(const z of [-s1Guide.zM,s1Guide.zM]){
      const x=s1Guide.xM*s;
      purge.push([x,-3.11,z,2.52,1.7,0xffb468]);
      for(let i=0;i<12;i++){
        const a=i*Math.PI/6,u=x+.664*Math.cos(a),v=z+.664*Math.sin(a);
        brace([u,-3.35,v],[u,-3.21,v],.058,0xffc781,true);
        block(u,-3.17,v,.073,.045,.073,0xffba74,lamps);
      }
      // Static hydraulic manifold, plated push rods and bellows ribs.
      for(const y of [-1.64,-.90]){
        const pipe=(a,b,r,c,v=0)=>brace([s*a,y,z+v],[s*b,y,z+v],r,c,true);
        for(let j=0;j<7;j++)pipe(9.06+j*.071,9.09+j*.071,.271,0x353d44);
        side=s;
        pipe(7.87,9.18,.149,0xb3c2cd);
        pipe(7.95,8.04,.213,0xc78c59);
        pipe(8.03,8.12,.196,0x3b444b);
        for(const v of [-.218,.218])pipe(7.83,9.07,.038,0xc88c57,v);
        side=0;
      }
      for(let j=0;j<2;j++){
        const y=-1.43+j*.24;
        brace([s*9.54,y,z+.75],[s*10.63,y,z+.75],.055,0xb67639,true);
        brace([s*10.63,y,z+.75],[s*10.63,-2.83,z+.75],.055,0xb67639,true);
      }
      side=s;
      for(const y of [-1.78,-.74])for(const u of [7.48,7.79])
        brace([s*u,y,z+.47],[s*u,y,z+.55],.045,0xaeb9bf,true);
      side=0;
    }
  }
  const workLights=lampScatter(housings),ventGlow=lampScatter(purge);
  base.add(workLights,ventGlow);
  for(const {section,geometry,material,side,parts} of batches.values()){
    const mesh=new T.InstancedMesh(geometry,material,parts.length);
    parts.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color);});
    mesh.receiveShadow=material===coat || material===polished;
    if(mesh.receiveShadow && !side)mesh.castShadow=true;
    if(side){
      mesh.castShadow=true;
      slides.push({mesh,side});
    }
    section.add(mesh);
  }
  const apron=new T.PointLight(0xffae61,0,17,1.8);
  apron.position.set(0,-4,3);
  // Keep one point light in the scene through ascent. The station takes
  // over at rendezvous without recompiling every cabin material mid-flight.
  scene.add(apron);
  function update(t,heightMeters,reduced=false){
    guide.visible=heightMeters<2500;
    // Above about four platform crossings per second an averaged shadow
    // avoids the strobing of hard-edged members through the cabin windows.
    for(const mesh of guide.children)mesh.castShadow=mesh.receiveShadow && !reduced && t<10.4;
    guide.position.y=-heightMeters;
    base.visible=t<dockEndSec;
    apron.visible=t<rendezvousSec;
    if(!base.visible){apron.intensity=0;return;}
    base.position.y=-heightMeters;
    apron.position.y=-4-heightMeters;
    // Both banks clear the guide pods before the car starts moving at 2 s.
    for(const {mesh,side} of slides){
      const release=ease(side<0?.46:.58,side<0?1.63:1.74,t);
      mesh.position.x=side*1.10*release;
    }
    interlock.color.copy(lockedColor).lerp(freeColor,ease(1.72,1.80,t));
    const pressure=ease(1.4,2.2,t)*(1-ease(3.6,5.6,t));
    apron.intensity=19+174*pressure;
    if(t>5.6){
      const line=(heightMeters+3)%8;
      apron.position.set(8.63,4.85-line,3.2);
      apron.intensity=reduced?0:92*ease(5.6,7,t)*(1-ease(9,10.5,t))*Math.sin(line*Math.PI/8)**2;
    }
    workLights.material.uniforms.power.value=.49;
    ventGlow.material.uniforms.power.value=.06+pressure*(.86+.08*Math.sin(t*32));
    mist.visible=t>1.25 && t<6.45;
    mist.material.uniforms.seconds.value=t;
  }
  function dispose(){
    apron.removeFromParent();base.removeFromParent();guide.removeFromParent();
    for(const child of guide.children)child.dispose();
    for(const child of base.children)if(child.isInstancedMesh)child.dispose();
    for(const item of [workLights.geometry,workLights.material,ventGlow.geometry,ventGlow.material,
      mist.geometry,mist.material,density,panels,boxShape,roundShape,coat,polished,lamps,interlock])item.dispose();
  }
  return {update,dispose};
}
