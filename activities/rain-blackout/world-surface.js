import * as T from '../monster-rise/assets/three.module.js';

// All terrain detail is parameterised in metres. This keeps the visual edges
// of the shadows and painted markings aligned with the collision layout.
export function deckAtlas(map,rng){
  const canvas=document.createElement('canvas'), c=canvas.getContext('2d');
  const w=map.halfWidth*2, d=map.nearZ-map.farZ;
  canvas.width=1024;
  canvas.height=map.id>=2?1024:2048;
  c.setTransform(canvas.width/w,0,0,canvas.height/d,0,0);
  c.translate(w/2,-map.farZ);
  function rect(x,z,w,d,color){
    c.fillStyle=color;
    c.fillRect(x,z,w,d);
  }
  rect(-w/2,map.farZ,w,d,'#19212b');
  for(let x=-w/2;x<w/2;x+=2){
    for(let z=map.farZ;z<map.nearZ;z+=2){
      const g=77+Math.floor(rng()*16);
      rect(x+.016,z+.016,1.97,1.97,`rgb(${g-9},${g},${g+5})`);
      rect(x+.02,z+.02,1.91,.031,'#b8c0c05e');
      rect(x+.02,z+.02,.024,1.9,'#a2b0bf55');
      for(const ix of [.1,1.9])for(const iz of [.1,1.9])rect(x+ix,z+iz,.06,.06,'#15192199');
    }
  }
  const amber='#ecac4c',ice='#d2e3df';
  for(const s of [-1,1]){
    const x=(w/2-.67)*s, line=3.3*s;
    rect(x-.24,map.farZ,.48,d,'#202934');
    for(let z=map.farZ;z<map.nearZ;z+=.16)rect(x-.22,z,.44,.043,'#60737d');
    rect(x-s*.58,map.farZ,.115,d,amber);
    rect(line,map.farZ,.08,d,ice);
    for(let z=map.farZ;z<map.nearZ;z+=3){
      rect(line+.22*s,z,.13,1.5,amber);
      rect(line+.22*s,z+1.7,.13,.2,amber);
    }
    for(let z=map.nearZ-2;z>map.farZ;z-=9){
      c.save(); c.translate(x-s*1.45,z); c.rotate(s*.59);
      for(let i=-3;i<4;i++)rect(0,i*.27,.78,.118,amber);
      c.restore();
    }
  }
  c.lineWidth=.13;
  if(map.id===2){
    for(const r of [7.4,7.8,16.5,17.1,17.5]){
      c.strokeStyle=r===17.1?amber:ice;
      c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.stroke();
    }
    for(let i=0;i<160;i++){
      c.save();c.rotate(i*Math.PI/80);rect(16.9,0,i%8===0?1.9:.35,.073,ice);c.restore();
    }
  }else{
    for(let z=map.nearZ-10;z>map.farZ;z-=16){
      c.strokeStyle=ice;
      c.beginPath();c.moveTo(-.64,z);c.lineTo(0,z-.63);c.lineTo(.64,z);c.stroke();
      c.fillStyle=ice; c.font='bold 1.05px monospace';c.textAlign='center';
      c.fillText(map.id===3?'07':map.id?'B3':'G2',0,z+1.25);
    }
  }
  // Inspection hatches, drain slots and crossed-out service lanes.
  for(let s of [-1,1]){
    for(let z=map.farZ+5;z<map.nearZ;z+=13){
      const x=s*(map.id===3?2:map.halfWidth-5.15);
      rect(x-1.04,z-1.04,2.08,2.08,'#242d36');
      rect(x-.96,z-.96,1.92,1.92,'#47535a');
      rect(x-.82,z-.82,1.64,1.64,'#2b353b');
      for(let j=-5;j<=5;j++)rect(x-.73,z+j*.136,1.46,.07,'#5c6972');
      for(let j=0;j<5;j++){
        rect(x-.96+j*.42,z+.881,.168,.06,amber);
        rect(x-.96+j*.42,z-.917,.168,.06,amber);
      }
    }
  }
  for(let i=0;i<13000;i++){
    rect((rng()-.5)*w,map.farZ+rng()*d,.03+rng()*.11,rng()*.65,rng()>.5?'#171a2417':'#aecfeb12');
  }
  for(const {x,z,w,d} of map.boxes){
    for(let i=0;i<12;i++){
      let pad=(i+1)*.072;
      rect(x-w/2-pad,z-d/2-pad,w+pad*2,d+pad*2,'#050b1320');
    }
  }
  for(const {x,z} of map.terminals){
    c.strokeStyle=amber;c.beginPath();c.arc(x,z,1.65,0,Math.PI*2);c.stroke();
    c.strokeStyle=ice;c.beginPath();c.arc(x,z,1.85,0,Math.PI*2);c.stroke();
  }
  const tex=new T.CanvasTexture(canvas);
  tex.encoding=T.sRGBEncoding; tex.anisotropy=4;
  return tex;
}

// Seamless stochastic fields, shared across wet steel, glass, the cloud deck
// and the water. The blue channel contains sparse trails of running droplets.
export function weatherTexture(rng){
  const n=256, data=new Uint8Array(n*n*4);
  for(let j=0;j<n*n;j++){
    data[j*4]=rng()*255; data[j*4+1]=rng()*255;data[j*4+3]=255;
  }
  for(let i=0;i<1800;i++){
    const x=Math.floor(rng()*n), y=Math.floor(rng()*n), length=2+Math.floor((rng()**4)*67);
    for(let j=0;j<length;j++)data[4*(((y+j)%n)*n+x)+2]=240*(1-j/length);
  }
  const noise=new T.DataTexture(data,n,n);
  noise.magFilter=T.LinearFilter;noise.minFilter=T.LinearMipMapLinearFilter;
  noise.wrapS=noise.wrapT=T.RepeatWrapping;
  noise.generateMipmaps=true;noise.needsUpdate=true;
  return noise;
}

// A low-resolution, clipped planar reflection. A second camera anchored to the
// deck renders only above-surface geometry, even when the player jumps.
function mirrorPass({renderer,scene,camera,quality},floor,projection,skip,reflectionPower){
  const size=quality==='ray'?960:quality==='high'?640:384;
  const target=new T.WebGLRenderTarget(size,Math.floor(size*.625));
  const mirror=new T.PerspectiveCamera(),normal=new T.Vector3(0,1,0);
  const direction=new T.Vector3(),plane=new T.Plane(),clip=new T.Vector4(),corner=new T.Vector4();
  const flipped=new T.Vector3(),camPos=new T.Vector3(),prev=new T.Matrix4();
  const savedViewport=new T.Vector4();
  let frames=0;
  floor.onBeforeRender=(_gl,_scene,eye)=>{
    if(eye!==camera||!reflectionPower.value)return;
    if(++frames%2===0 && (reflectionPower.value<1||quality==='balanced') && prev.equals(eye.matrixWorld))return;
    prev.copy(eye.matrixWorld);
    camPos.setFromMatrixPosition(eye.matrixWorld);
    mirror.position.copy(camPos).reflect(normal);
    eye.getWorldDirection(direction).reflect(normal);
    flipped.set(0,1,0).transformDirection(eye.matrixWorld).reflect(normal);
    mirror.up.copy(flipped);
    mirror.lookAt(direction.add(mirror.position));
    mirror.updateMatrixWorld();
    mirror.projectionMatrix.copy(eye.projectionMatrix);
    plane.set(normal,-.018).applyMatrix4(mirror.matrixWorldInverse);
    clip.set(plane.normal.x,plane.normal.y,plane.normal.z,plane.constant);
    const m=mirror.projectionMatrix.elements;
    corner.set(Math.sign(clip.x)/m[0],Math.sign(clip.y)/m[5],-1,(1+m[10])/m[14]);
    clip.multiplyScalar(2/clip.dot(corner));
    m[2]=clip.x;m[6]=clip.y;m[10]=clip.z+1;m[14]=clip.w;
    mirror.projectionMatrixInverse.copy(mirror.projectionMatrix).invert();
    projection.set(.5,0,0,.5, 0,.5,0,.5, 0,0,.5,.5, 0,0,0,1);
    projection.multiply(mirror.projectionMatrix).multiply(mirror.matrixWorldInverse);
    const previous=renderer.getRenderTarget(), shadows=renderer.shadowMap.autoUpdate;
    renderer.getViewport(savedViewport);
    floor.visible=false;
    for(const obj of skip){obj.userData.preMirror=obj.visible;obj.visible=false;}
    renderer.shadowMap.autoUpdate=false;
    try{
      renderer.setRenderTarget(target);renderer.clear();
      renderer.render(scene,mirror);
    }finally{
      renderer.setRenderTarget(previous);
      if(!previous)renderer.setViewport(savedViewport);
      renderer.shadowMap.autoUpdate=shadows;
      floor.visible=true;
      for(const obj of skip)obj.visible=obj.userData.preMirror;
    }
  };
  return target;
}

export function createDeck(ctx,group,uniforms,rng,skip){
  const {map,quality}=ctx;
  const material=new T.MeshStandardMaterial({
    map:deckAtlas(map,rng),roughness:.59,metalness:.26,envMapIntensity:.18
  });
  const floor=new T.Mesh(new T.PlaneGeometry(map.halfWidth*2,map.nearZ-map.farZ),material);
  floor.rotation.x=-Math.PI/2;
  floor.position.z=(map.nearZ+map.farZ)/2;
  floor.receiveShadow=true;
  group.add(floor);
  const matrix=new T.Matrix4();
  const target=quality!=='low' ? mirrorPass(ctx,floor,matrix,skip,uniforms.reflectionPower):null;
  material.customProgramCacheKey=()=>`blackout-deck-${!!target}`;
  material.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,uniforms,{reflection:{value:target?.texture},reflectionMatrix:{value:matrix}});
    shader.vertexShader='varying vec3 vDeck;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      vDeck=(modelMatrix*vec4(position,1.)).xyz;`);
    shader.fragmentShader=`
      varying vec3 vDeck;
      uniform float rainClock, rainPower, reflectionPower;
      uniform sampler2D weather, reflection;
      uniform mat4 reflectionMatrix;
      vec2 circleRipple(vec2 tile){
        vec2 seed=texture2D(weather,(floor(tile)+.5)/256.).rg;
        float age=fract(seed.x+rainClock*1.27);
        vec2 delta=fract(tile)-.24-seed*.52;
        float r=length(delta), d=r-age*.27;
        return delta/(r+.001)*sin(d*115.)*exp(-abs(d)*42.)*(1.-age);
      }
      `+shader.fragmentShader.replace('#include <normal_fragment_maps>',`
      #include <normal_fragment_maps>
      vec2 p=vDeck.xz;
      vec2 coarse=texture2D(weather,p*.004).rg;
      vec2 fine=texture2D(weather,p*.14).rg-.5;
      vec2 wear=texture2D(weather,p*.025).rg-.5;
      float wet=smoothstep(.38,.75,coarse.x+wear.y*.28+fine.x*.15);
      float closeUp=1.-smoothstep(4.,18.,length(cameraPosition-vDeck));
      vec2 ripple=circleRipple(p*1.14)*closeUp*rainPower;
      vec2 warp=(wear*.42+fine)*mix(.16,.028,wet)+ripple*.17;
      normal=normalize(normal+mat3(viewMatrix)*vec3(warp.x,0.,warp.y));
      roughnessFactor=mix(.58,.21,wet)+fine.r*.15;
      diffuseColor.rgb*=mix(.64,.32,wet)+fine.g*.25;
      `).replace('#include <output_fragment>',`
      ${target?`
        vec4 projected=reflectionMatrix*vec4(vDeck,1.);
        vec2 uv=projected.xy/projected.w+warp*.095;
        vec3 image=texture2D(reflection,clamp(uv,.002,.998)).rgb;
        float grazing=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
        outgoingLight=mix(outgoingLight,image,reflectionPower*(.1+.48*wet)*(.36+.64*grazing));
      `:''}
      outgoingLight+=vec3(.33,.55,.67)*dot(ripple,ripple);
      #include <output_fragment>
      `);
  };
  return ()=>{material.map.dispose();target?.dispose();};
}

// Moving rain lives in camera-centred world cells. Changing depth or yaw never
// turns it into a screen overlay, and stopped drops remain fixed in the world.
export function addRain(group,uniforms,rng,quality){
  const count={low:1700,balanced:3900,high:6400,ray:9100}[quality]??3000;
  const geometry=new T.InstancedBufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute([-1,0,0, 1,0,0, -1,1,0, 1,1,0],3));
  geometry.setIndex([0,1,2,1,3,2]);
  const seeds=new Float32Array(count*4);
  for(let i=0;i<seeds.length;i++)seeds[i]=rng();
  geometry.setAttribute('seed',new T.InstancedBufferAttribute(seeds,4));
  geometry.instanceCount=count;
  const material=new T.ShaderMaterial({
    uniforms,transparent:true,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`
      attribute vec4 seed;
      uniform float rainClock, still, rainPower;
      varying vec2 v;
      varying float brightness;
      void main(){
        float t=rainClock*(.8+seed.w*.38);
        vec3 pos=seed.xyz*vec3(34.,14.,34.)+vec3(-1.85,-14.,.34)*t;
        pos.xz=mod(pos.xz-cameraPosition.xz+17.,34.)+cameraPosition.xz-17.;
        pos.y=mod(pos.y,14.);
        v=position.xy;
        float len=mix(.162+seed.y*.201,.024+seed.y*.019,still);
        pos+=vec3(.13,1.,-.024)*len*v.y;
        vec4 view=modelViewMatrix*vec4(pos,1.);
        view.x+=v.x*mix(.0063,.012+seed.y*.005,still);
        brightness=(.11+.35*seed.w+.56*still)*rainPower*(1.-smoothstep(9.,17.,-view.z))
          *smoothstep(.35,1.28,-view.z);
        gl_Position=projectionMatrix*view;
      }`,
    fragmentShader:`
      varying vec2 v;
      varying float brightness;
      uniform float still;
      void main(){
        vec2 p=vec2(v.x,v.y*2.-1.);
        float r=length(p);
        float bead=(.12+.71*smoothstep(.46,.92,r)+.76*exp(-length(p+vec2(.28,-.35))*6.))
          *(1.-smoothstep(.88,1.,r));
        float streak=max(0.,1.-abs(v.x))*(1.-v.y*.88);
        gl_FragColor=vec4(.58,.83,1.,brightness*mix(streak,bead,still));
      }`
  });
  material.forceSinglePass=true;
  const mesh=new T.Mesh(geometry,material);
  mesh.frustumCulled=false;
  group.add(mesh);
  return mesh;
}
