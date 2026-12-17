/** Decorative orbital scenery. Gameplay obstacles are owned by the mission director. */
export function createSpaceEnvironment({THREE,scene,quality='high',createBackdrop}) {
  const root=new THREE.Group();root.name='cinematic-space-environment';scene.add(root);
  let seed=61377,sector=1,time=0,disposed=false;
  const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  const resources=new Set(),own=value=>(resources.add(value),value);
  const standard=(color,extra={})=>{const material=own(new THREE.MeshStandardMaterial({color,metalness:.72,roughness:.48,...extra}));material.color.convertSRGBToLinear();return material;};
  const basic=(color,extra={})=>own(new THREE.MeshBasicMaterial({color,...extra}));
  const add=(geometry,material,parent=root)=>{const mesh=new THREE.Mesh(geometry,material);parent.add(mesh);return mesh;};
  const box=own(new THREE.BoxGeometry(1,1,1));
  const hull=standard(0x242a32),edge=standard(0x4f5964),dark=standard(0x090f17),windows=basic(0xa6daed,{toneMapped:false}),red=basic(0xff472c,{toneMapped:false});
  // A tiny reusable surface atlas adds panel seams without hundreds of extra meshes.
  const surfaceData=new Uint8Array(128*128*4);
  for(let y=0;y<128;y++)for(let x=0;x<128;x++) {
    const seam=x%32<2||y%64<2,rail=y%64>55&&y%64<59;
    const shade=seam?80:rail?155:210+Math.floor(Math.sin(Math.floor(x/32)*4.7+Math.floor(y/64)*7.1)*9+random()*3),i=(y*128+x)*4;
    surfaceData[i]=surfaceData[i+1]=surfaceData[i+2]=shade;surfaceData[i+3]=255;
  }
  const surfaceMap=own(new THREE.DataTexture(surfaceData,128,128));surfaceMap.encoding=THREE.sRGBEncoding;surfaceMap.magFilter=THREE.LinearFilter;surfaceMap.minFilter=THREE.LinearMipmapLinearFilter;surfaceMap.generateMipmaps=true;surfaceMap.needsUpdate=true;
  hull.map=surfaceMap;hull.bumpMap=surfaceMap;hull.bumpScale=.025;edge.map=surfaceMap;edge.bumpMap=surfaceMap;edge.bumpScale=.018;
  const dummy=new THREE.Object3D();
  function instances(name,geometry,material,parts,parent=root) {
    const mesh=new THREE.InstancedMesh(geometry,material,parts.length);mesh.name=name;
    parts.forEach((p,i)=>{dummy.position.set(...p.slice(0,3));dummy.scale.set(...p.slice(3,6));dummy.rotation.set(p[6]||0,p[7]||0,p[8]||0);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);});
    mesh.instanceMatrix.needsUpdate=true;parent.add(mesh);return mesh;
  }
  function radialTexture() {
    const side=64,data=new Uint8Array(side*side*4);
    for(let y=0;y<side;y++)for(let x=0;x<side;x++) {
      const d=Math.hypot((x+.5-side/2)/(side/2),(y+.5-side/2)/(side/2));
      const alpha=Math.max(0,Math.exp(-d*d*7)-Math.exp(-7));const i=(y*side+x)*4;
      data[i]=data[i+1]=data[i+2]=255;data[i+3]=Math.round(alpha*255);
    }
    const map=own(new THREE.DataTexture(data,side,side));map.needsUpdate=true;return map;
  }
  function arcadeSky(){
    const glowMap=radialTexture();
    const skyMaterial=basic(0x56718d,{depthWrite:false,fog:false});
    const sky=add(own(new THREE.PlaneGeometry(1900,1120)),skyMaterial);sky.name='cinematic-nebula-sky';sky.position.z=-720;sky.renderOrder=-100;
    // TextureLoader needs a real browser Image. Node test surfaces deliberately omit it.
    if(typeof document!=='undefined'&&typeof document.createElementNS==='function') {
      new THREE.TextureLoader().load(new URL('./assets/starfall-nebula.webp',import.meta.url).href,texture=>{
        if(disposed){texture.dispose();return;}
        own(texture);texture.encoding=THREE.sRGBEncoding;skyMaterial.map=texture;skyMaterial.needsUpdate=true;
      },undefined,()=>{skyMaterial.color.set(0x18283e);});
    }
    const sun=new THREE.Sprite(own(new THREE.SpriteMaterial({map:glowMap,color:0xffd2a0,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false,toneMapped:false})));
    sun.name='cinematic-solar-corona';sun.scale.set(145,145,1);sun.position.set(145,72,-450);root.add(sun);
    const sunCore=new THREE.Sprite(own(new THREE.SpriteMaterial({map:glowMap,color:0xfff3dd,blending:THREE.AdditiveBlending,depthWrite:false,fog:false,toneMapped:false})));
    sunCore.scale.set(24,24,1);sunCore.position.copy(sun.position);root.add(sunCore);
    const flare=add(own(new THREE.PlaneGeometry(210,1.1)),basic(0xffbc72,{map:glowMap,transparent:true,opacity:.37,blending:THREE.AdditiveBlending,depthWrite:false,fog:false,toneMapped:false}));flare.position.copy(sun.position);flare.name='cinematic-solar-streak';
    const planetMaterial=own(new THREE.ShaderMaterial({uniforms:{uLight:{value:new THREE.Vector3(.9,.2,.8).normalize()},uTint:{value:new THREE.Color(0x286291)},uAlbedo:{value:null},uHasAlbedo:{value:0}},vertexShader:`varying vec3 vNormal; varying vec3 vLocal; varying vec2 vPlanetUv; void main(){vNormal=normalize(normalMatrix*normal); vLocal=position;vPlanetUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`
      varying vec3 vNormal; varying vec3 vLocal; varying vec2 vPlanetUv; uniform vec3 uLight; uniform vec3 uTint; uniform sampler2D uAlbedo;uniform float uHasAlbedo;
      float hash(vec3 p){p=fract(p*.3183099+vec3(.1,.2,.3));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
      float noise(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}
      float fbm(vec3 p){return noise(p)*.5+noise(p*2.03)*.25+noise(p*4.07)*.125+noise(p*8.1)*.0625;}
      void main(){vec3 color;if(uHasAlbedo>.5){vec3 sampleColor=texture2D(uAlbedo,vPlanetUv).rgb;color=mix(sampleColor/12.92,pow((sampleColor+.055)/1.055,vec3(2.4)),step(vec3(.04045),sampleColor));}else{vec3 p=normalize(vLocal);float terrain=fbm(p*5.7);float land=smoothstep(.47,.57,terrain);vec3 water=mix(vec3(.016,.046,.09),uTint,.42);vec3 ground=mix(vec3(.13,.19,.16),vec3(.34,.29,.19),terrain);float cloud=smoothstep(.48,.66,fbm(p*10.+vec3(12.6,7.8,1.)));color=mix(water,ground,land);color=mix(color,vec3(.77,.83,.86),cloud*.9);}float diffuse=max(0.,dot(normalize(vNormal),uLight));float rim=pow(1.-max(0.,vNormal.z),3.);color*=.045+diffuse*1.1;color+=vec3(.025,.16,.3)*rim*diffuse;gl_FragColor=vec4(color,1.);
        #include <tonemapping_fragment>
        #include <encodings_fragment>
      }` }));
    // One distant world anchors the entire flight route. Sector changes update
    // encounter dressing, never teleport or resize the planet behind the player.
    const planet=add(own(new THREE.SphereGeometry(135,64,40)),planetMaterial);planet.name='cinematic-ocean-planet';planet.position.set(390,90,-475);planet.scale.setScalar(1.95);planet.rotation.z=.32;
    if(typeof document!=='undefined'&&typeof document.createElementNS==='function') {
      new THREE.TextureLoader().load(new URL('./assets/ocean-planet.webp',import.meta.url).href,texture=>{
        if(disposed){texture.dispose();return;}
        // This custom sampler explicitly decodes sRGB, consistently on WebGL1/2.
        own(texture);texture.encoding=THREE.LinearEncoding;texture.wrapS=THREE.RepeatWrapping;texture.magFilter=THREE.LinearFilter;texture.minFilter=THREE.LinearMipmapLinearFilter;
        planetMaterial.uniforms.uAlbedo.value=texture;planetMaterial.uniforms.uHasAlbedo.value=1;
      },undefined,()=>{planetMaterial.uniforms.uHasAlbedo.value=0;});
    }
    const atmosphere=add(own(new THREE.SphereGeometry(139,48,32)),own(new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:`varying vec3 vN; varying vec3 vP; void main(){vec4 p=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vP=normalize(-p.xyz);gl_Position=projectionMatrix*p;}`,fragmentShader:`varying vec3 vN;varying vec3 vP;void main(){float rim=pow(1.-max(0.,dot(normalize(vN),vP)),3.8);gl_FragColor=vec4(.12,.52,1.,rim*.64);}`})));atmosphere.name='cinematic-planet-atmosphere';atmosphere.position.copy(planet.position);atmosphere.scale.copy(planet.scale);
    const starPositions=[],starColors=[];
    for(let i=0;i<850;i++) {const x=(random()-.5)*1150,y=(random()-.5)*650,z=-100-random()*500;starPositions.push(x,y,z);const tint=.6+random()*.4;starColors.push(tint*.65,tint*.83,tint);}
    const starGeo=own(new THREE.BufferGeometry());starGeo.setAttribute('position',new THREE.Float32BufferAttribute(starPositions,3));starGeo.setAttribute('color',new THREE.Float32BufferAttribute(starColors,3));
    const stars=new THREE.Points(starGeo,own(new THREE.PointsMaterial({color:0xffffff,size:1.05,sizeAttenuation:true,vertexColors:true,transparent:true,opacity:.85,depthWrite:false,fog:false})));stars.name='cinematic-distant-stars';root.add(stars);
    return {
      setQuality(q){
        stars.geometry.setDrawRange(0,q==='low'?350:850);
        flare.visible=atmosphere.visible=q!=='low';
      },
      setSector(n){
        planetMaterial.uniforms.uTint.value.set(n===3?0x30436e:0x286291);
        sky.rotation.set(0,0,0);
        skyMaterial.color.setRGB(...(n===4?[.49,.39,.37]:[.38,.45,.54]));
      },
      update(dt){planet.rotation.y+=dt*.003;sun.material.opacity=.9+Math.sin(time*.3)*.04;}
    };
  }
  const backdrop=createBackdrop?createBackdrop(THREE,scene):arcadeSky();
  // Keep near scenery off the flight path until the launch camera hands over.
  function approach(distance){
    if(!createBackdrop)return;
    const u=Math.min(1,distance/650);
    root.scale.setScalar(u*u*(3-2*u));
    root.position.z=-620*(1-root.scale.x);
    root.visible=u>0;
  }
  const streakData=new Float32Array(100*6);
  for(let i=0;i<100;i++){let x=(random()-.5)*230,y=(random()-.5)*120;if(Math.abs(x)<24&&Math.abs(y)<14)x+=(x<0?-28:28);const z=-random()*360;streakData.set([x,y,z,x,y,z-1.8],i*6);}
  const streakGeo=own(new THREE.BufferGeometry());streakGeo.setAttribute('position',new THREE.BufferAttribute(streakData,3));
  const streaks=new THREE.LineSegments(streakGeo,own(new THREE.LineBasicMaterial({color:0x82b8e8,transparent:true,opacity:.3,depthWrite:false})));streaks.name='cinematic-speed-stars';root.add(streaks);
  const stations=[];
  function station(side,z,index) {
    const group=new THREE.Group();group.name=`cinematic-station-${index}`;group.position.set(side*(75+index%2*33),index%2?-22:14,z);group.rotation.z=side*(.1+index*.04);root.add(group);
    const plates=[],ribs=[],insets=[],lights=[],beacons=[];
    // Broad layered rails, protruding pylons, recessed service bays and luminous windows.
    for(let row=0;row<13;row++) {
      const along=(row-6)*12.5,width=12+random()*10;
      plates.push([0,0,along,width,7,11]);insets.push([0,4,along,width*.72,.8,8]);
      ribs.push([0,-4.1,along,width+2,1.1,1.5]);
      for(const s of [-1,1]) {
        ribs.push([s*(width*.5+.6),1.2,along,1.2,10,2.1]);
        if(row%2===0){
          const h=12+random()*29;ribs.push([s*5,h*.5+4,along,3.2,h,3.6]);plates.push([s*5,h+4,along,5.5,2.4,6]);lights.push([s*5,h+5.3,along,2,.18,3]);
          for(const face of [-1,1]) {
            insets.push([s*5,h*.5+4,along+face*1.83,2.15,h*.91,.12]);
            for(let level=0;level<Math.floor(h/3);level++) {
              plates.push([s*5,5+level*3,along+face*1.96,3.5,.23,.35]);
              lights.push([s*5-.5,6+level*3,along+face*1.94,.35,.62,.13]);
            }
          }
        }
        for(let k=0;k<4;k++)lights.push([s*(width*.5+.08),-1.4+k*1.3,along, .15,.38,5.5]);
      }
      lights.push([0,4.5,along,6,.15,.45]);if(row%3===0)beacons.push([0,6,along,1.3,.45,1.3]);
    }
    instances('cinematic-station-armored-plates',box,hull,plates,group);instances('cinematic-station-spines',box,edge,ribs,group);instances('cinematic-station-recesses',box,dark,insets,group);instances('cinematic-station-windows',box,windows,lights,group);instances('cinematic-station-beacons',box,red,beacons,group);
    stations.push(group);return group;
  }
  station(-1,-115,0);station(1,-295,1);station(-1,-490,2);
  const orbitalRing=new THREE.Group();orbitalRing.name='cinematic-broken-orbital-ring';orbitalRing.position.set(118,15,-390);orbitalRing.rotation.set(.12,-.32,-.27);root.add(orbitalRing);
  const ringGeo=own(new THREE.TorusGeometry(83,2.5,5,84,Math.PI*1.78));
  const ring=add(ringGeo,hull,orbitalRing);ring.rotation.z=.1;
  const ringParts=[],ringLights=[];
  for(let i=0;i<32;i++){const a=i/32*Math.PI*1.78+.1;ringParts.push([Math.cos(a)*83,Math.sin(a)*83,0,8,5,9,0,0,a]);ringLights.push([Math.cos(a)*79.7,Math.sin(a)*79.7,2.5,2.5,.6,.5,0,0,a]);}
  instances('cinematic-ring-ribs',box,edge,ringParts,orbitalRing);instances('cinematic-ring-lights',box,windows,ringLights,orbitalRing);
  const rockGeo=own(new THREE.IcosahedronGeometry(1,3));
  const positions=rockGeo.attributes.position;
  for(let i=0;i<positions.count;i++){const x=positions.getX(i),y=positions.getY(i),z=positions.getZ(i),s=.94+Math.sin(x*3.1+y*1.7)*.11+Math.sin(y*7.1+z*4.7)*.055+Math.sin(x*17.2-y*9.1+z*13.4)*.014;positions.setXYZ(i,x*s,y*s,z*s);}
  rockGeo.computeVertexNormals();
  // PolyhedronGeometry duplicates triangle vertices. Weld normals by position so
  // smooth stone shading also crosses UV seams without breaking texture UVs.
  const smoothNormals=new Map(),normals=rockGeo.attributes.normal,keys=[];
  for(let i=0;i<positions.count;i++){const key=[positions.getX(i),positions.getY(i),positions.getZ(i)].map(n=>n.toFixed(5)).join(',');keys.push(key);if(!smoothNormals.has(key))smoothNormals.set(key,new THREE.Vector3());smoothNormals.get(key).add(new THREE.Vector3(normals.getX(i),normals.getY(i),normals.getZ(i)));}
  for(let i=0;i<positions.count;i++){const n=smoothNormals.get(keys[i]).normalize();normals.setXYZ(i,n.x,n.y,n.z);}
  const stoneData=new Uint8Array(128*128*4);
  for(let y=0;y<128;y++)for(let x=0;x<128;x++){const i=(y*128+x)*4,height=Math.sin(x*.13+Math.sin(y*.1)*2)*.5+Math.sin(y*.23+x*.17)*.27+random()*.17;stoneData[i]=Math.round(128+height*88);stoneData[i+1]=Math.round(230+height*20);stoneData[i+2]=stoneData[i];stoneData[i+3]=255;}
  const stoneMap=own(new THREE.DataTexture(stoneData,128,128));stoneMap.magFilter=THREE.LinearFilter;stoneMap.minFilter=THREE.LinearMipmapLinearFilter;stoneMap.generateMipmaps=true;stoneMap.wrapS=stoneMap.wrapT=THREE.RepeatWrapping;stoneMap.repeat.set(2,2);stoneMap.needsUpdate=true;
  const stone=standard(0x302b28,{metalness:.05,roughness:1,bumpMap:stoneMap,bumpScale:.22,roughnessMap:stoneMap});
  const rocks=new THREE.InstancedMesh(rockGeo,stone,130);rocks.name='cinematic-instanced-asteroids';rocks.frustumCulled=false;root.add(rocks);
  const rockData=Array.from({length:130},()=>({x:(random()<.5?-1:1)*(33+random()*145),y:(random()-.5)*120,z:-random()*520,size:1.1+random()*6,angle:random()*6,spin:(random()-.5)*.11}));
  const wreckParts=[];
  for(let i=0;i<36;i++){const side=random()<.5?-1:1;wreckParts.push([side*(35+random()*100),(random()-.5)*90,-random()*470,1+random()*4,.3+random()*2,5+random()*13,random()*3,random()*3,random()*3]);}
  const wrecks=instances('cinematic-battlefield-debris',box,hull,wreckParts);wrecks.frustumCulled=false;
  function setQuality(q) {
    quality=['high','medium','low'].includes(q)?q:'high';
    rocks.count=quality==='high'?130:quality==='medium'?86:42;
    backdrop.setQuality(quality);
    streaks.geometry.setDrawRange(0,quality==='low'?64:200);
    stations[2].visible=quality!=='low';
  }
  function setSector(value) {
    sector=Math.max(1,Math.min(4,Math.round(value)||1));root.userData.sector=sector;
    backdrop.setSector(sector);
    if(sector===1)approach(0);
    orbitalRing.visible=sector>=2;orbitalRing.position.x=sector===3?128:152;
    root.userData.decorativeOnly=true;
  }
  function update(dt,{speed=30,distance=0}={}) {
    if(disposed)return;dt=Math.max(0,Math.min(dt||0,.15));time+=dt;root.userData.distance=distance;
    const travel=Math.max(0,speed)*dt;
    for(let i=0;i<rockData.length;i++){const r=rockData[i];r.z+=travel*.72;if(r.z>75)r.z=-520;r.angle+=dt*r.spin;if(i>=rocks.count)continue;dummy.position.set(r.x,r.y,r.z);dummy.rotation.set(r.angle,r.angle*.71,r.angle*.33);dummy.scale.set(r.size,r.size*.76,r.size*1.19);dummy.updateMatrix();rocks.setMatrixAt(i,dummy.matrix);}rocks.instanceMatrix.updateRange.count=rocks.count*16;rocks.instanceMatrix.needsUpdate=true;
    for(const s of stations){s.position.z+=travel*.22;if(s.position.z>180)s.position.z=-540;}
    for(let i=0;i<100;i++){const o=i*6;streakData[o+2]+=travel*1.3;if(streakData[o+2]>45)streakData[o+2]=-360;streakData[o+5]=streakData[o+2]-Math.min(7,1+speed*.035);}streakGeo.attributes.position.needsUpdate=true;
    approach(distance);backdrop.update(dt,speed);
  }
  function dispose(){if(disposed)return;disposed=true;backdrop.dispose?.();scene.remove(root);for(const resource of resources)resource.dispose?.();root.clear();}
  setQuality(quality);setSector(1);update(0);
  return {root,setSector,update,setQuality,dispose};
}
