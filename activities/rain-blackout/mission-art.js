import * as T from '../monster-rise/assets/three.module.js';

const tau=Math.PI*2;
const cyan=new T.Color(.025,1,.77),amber=new T.Color(1,.39,.026);
const alloy=0x455565,pearl=0xe3ecea,carbon=0x142435,trim=0x14b5a8;
const vertexShader=`
  varying vec2 v;
  void main() {
    v=uv;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }`;

// Projected on the actual ground, so the dashed circumference and the
// simulation's escort threshold coincide even at oblique viewing angles.
const fieldShader=`
  varying vec2 v;
  uniform vec3 tint;
  uniform float clock;
  void main() {
    vec2 p=v*2.-1.;
    float r=length(p);
    float angle=atan(p.y,p.x);
    float edge=abs(r-.977);
    float ticks=step(.27,fract(angle*7.64+clock*.34));
    float sweep=exp(-10.*fract(r-clock*.44));
    float a=exp(-edge*87.)+exp(-abs(r-.946)*145.)*ticks;
    a+=.18*exp(-edge*16.)+.18*sweep*(1.-r)+.26*exp(-r*4.);
    gl_FragColor=vec4(tint,max(0.,a));
  }`;

const trailShader=`
  varying vec2 v;
  uniform vec3 tint;
  uniform float clock;
  void main() {
    float u=v.x;
    float strip=abs(v.y-.5-.084*u*sin(u*12.-clock*9.));
    float wave=.6+.4*sin(28.*u-clock*20.);
    float line=exp(-strip*56.)+.45*exp(-strip*8.);
    gl_FragColor=vec4(tint,line*(1.-u)*(.88+.29*wave));
  }`;

const wallShader=`
  varying vec2 v;
  uniform float clock;
  float hash(float x) {return fract(sin(x*71.591)*2651.16);}
  float noise(float x) {
    float i=floor(x),f=fract(x);
    return mix(hash(i),hash(i+1.),f*f*(3.-2.*f))-.5;
  }
  void main() {
    vec2 p=v*vec2(36.,8.);
    float t=clock*3.6;
    float band=floor(p.x*.4);
    float seed=band*65.+floor(t*1.6);
    float arc=p.y+seed;
    float offset=noise(arc*1.55)+noise(arc*5.)*.44+noise(arc*19.)*.13;
    float x=abs(mod(p.x,2.5)-1.25+offset);
    float y=abs(fract(p.y*.42+t*.19+noise(p.x*1.7+t)*.29+noise(p.x*8.-t)*.096)-.5);
    float plume=.18+.14*noise(p.x*6.+t)+.1*sin(t*2.+p.y*4.);
    float fire=exp(-x*8.)+exp(-y*21.)*.52+exp(-p.y*1.4);
    float hot=exp(-x*56.)*(.46+hash(seed))+exp(-y*96.)*.88;
    vec3 col=vec3(1.,.071,.007)*plume+vec3(1.,.23,.01)*fire+vec3(1.,.85,.45)*hot;
    gl_FragColor=vec4(col,1.);
  }`;

const warningShader=`
  varying vec2 v;
  uniform float clock;
  void main() {
    float d=v.y;
    float wave=fract(d*5.-clock*1.25+abs(fract(v.x*16.)-.5)*.38);
    float flash=.7+.3*sin(clock*6.5);
    float a=.24*exp(-d*2.)+1.1*exp(-d*18.)+smoothstep(.65,.78,wave)*.46;
    gl_FragColor=vec4(1.,.18,.018,flash*a*(1.-d));
  }`;

// Rigid parts that share a parent, shape and material are one draw call.
function batch(parent,geometry,material,parts) {
  const mesh=new T.InstancedMesh(geometry,material,parts.length);
  const pose=new T.Object3D(),tint=new T.Color();
  parts.forEach(([hex,x,y,z,w,h,d,rx=0,ry=0,rz=0],i)=>{
    pose.position.set(x,y,z);
    pose.rotation.set(rx,ry,rz,'YXZ');
    pose.scale.set(w,h,d);
    pose.updateMatrix();
    mesh.setMatrixAt(i,pose.matrix);
    tint.setHex(hex);
    if(T.ColorManagement.legacyMode)tint.convertSRGBToLinear();
    mesh.setColorAt(i,tint);
  });
  parent.add(mesh);
  return mesh;
}

export function createMissionArt(scene) {
  const root=new T.Group();
  root.name='雨幕断电 / 任务道具';
  scene.add(root);
  const clock={value:0},tint={value:cyan.clone()};
  const plane=new T.PlaneGeometry(),box=new T.BoxGeometry();
  const tube=new T.CylinderGeometry(1,1,1,12),ring=new T.TorusGeometry(1,.09,6,30);
  const metal=new T.MeshStandardMaterial({metalness:.4,roughness:.38});
  const indicator=new T.MeshBasicMaterial({toneMapped:false});
  const add=(parent,object)=>{parent.add(object);return object;};
  function sheet(parent,fragmentShader,w,h,x,y,z) {
    const mat=new T.ShaderMaterial({vertexShader,fragmentShader,uniforms:{clock,tint},
      transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide});
    mat.forceSinglePass=true;
    const mesh=add(parent,new T.Mesh(plane,mat));
    mesh.position.set(x,y,z);mesh.scale.set(w,h,1);
    return mesh;
  }

  // Four ducted fans, two luminous navigation strips and a cross on both
  // ends of the body keep the craft recognisable when the player overtakes.
  const escort=add(root,new T.Group()),hull=add(escort,new T.Group());
  const field=sheet(escort,fieldShader,1,1,0,.043,0);
  field.rotation.x=-Math.PI/2;
  const plates=[
    [carbon,0,0,0,.87,.46,1.21],[pearl,0,.18,0,.78,.21,1.13],
    [trim,0,-.21,0,.69,.15,1.08],[alloy,0,-.29,0,.46,.085,.76]
  ];
  const lamps=[],hoops=[],hubs=[];
  const fans=[];
  const bladeParts=[];
  for(let i=0;i<6;i++) {
    const a=i*tau/6;
    bladeParts.push([alloy,.136*Math.sin(a),0,.136*Math.cos(a),.073,.027,.23,.23,a]);
  }
  for(const s of [-1,1]) {
    plates.push([pearl,s*.42,.02,0,.14,.37,1.12],[trim,s*.5,.049,0,.065,.22,.97]);
    lamps.push([0xffffff,0,.014,s*.611,.34,.1,.025],[0xffffff,0,.014,s*.612,.102,.34,.025],
      [0xffffff,s*.37,.018,s*.611,.035,.36,.024],[0xffffff,s*.54,.049,0,.016,.045,.83]);
    const tail=sheet(hull,trailShader,2.7,.29,s*.46,.04,1.91);
    tail.rotation.y=-Math.PI/2;
    for(const q of [-1,1]) {
      const x=s*.84,z=q*.54;
      plates.push([alloy,s*.62,-.04,z,.57,.11,.13],[pearl,s*.63,.02,z,.48,.043,.09]);
      hoops.push([carbon,x,.05,z,.32,.32,.66,Math.PI/2],[pearl,x,.13,z,.316,.316,.34,Math.PI/2]);
      hubs.push([trim,x,.057,z,.084,.16,.084],[pearl,x,.138,z,.064,.03,.064]);
      lamps.push([0xffffff,x,.112,z,.11,.07,.11]);
      const fan=batch(hull,box,metal,bladeParts);
      fan.position.set(x,.081,z);fans.push(fan);
    }
  }
  batch(hull,box,metal,plates);batch(hull,tube,metal,hubs);batch(hull,ring,metal,hoops);
  batch(hull,box,indicator,lamps);

  // The shard colour and silhouette change independently as each socket
  // deactivates. Leave a split housing and black shards in the empty cradle.
  const lab=add(root,new T.Group());
  const gemGeo=new T.OctahedronGeometry(1);
  const pickup=add(lab,new T.Mesh(gemGeo,new T.MeshBasicMaterial({color:0x77ffff,toneMapped:false})));
  pickup.scale.set(.36,.62,.36);
  const glowMat=new T.MeshBasicMaterial({toneMapped:false,color:0xff3030});
  const crystals=Array.from({length:3},(_,i)=>{
    const stand=add(lab,new T.Group());
    const active=add(stand,new T.Group()),ruin=add(stand,new T.Group());
    const rods=[],fragments=[];
    for(let n=0;n<6;n++){
      const a=tau*n/6,s=Math.sin(a),c=Math.cos(a);
      rods.push([alloy,s*.84,-.91,c*.84,.18,.45,.26,0,a],
        [pearl,s*.84,-.72,c*.84,.16,.12,.29,0,a]);
      const h=.18+.32*Math.abs(Math.sin(n*27+i));
      fragments.push([0x590f23,s*.32,-.96+h*.2,c*.31,.24,h,.26,.36,a,.58]);
    }
    batch(stand,box,metal,rods);
    batch(stand,tube,metal,[[carbon,0,-1.13,0,.93,.26,.93],[alloy,0,-1.28,0,.68,.08,.68]]);
    batch(stand,ring,metal,[[pearl,0,-.99,0,.95,.95,1.32,Math.PI/2],
      [carbon,0,.04,0,1.07,1.07,1,.31,0,.21]]);
    batch(ruin,gemGeo,metal,fragments);
    const gemMat=new T.MeshStandardMaterial({color:0xff2846,emissive:0xa50017,
      roughness:.14,metalness:.37,flatShading:true});
    const gem=add(active,new T.Mesh(gemGeo,gemMat));
    gem.scale.set(.83,1.18,.83);
    const cage=batch(active,ring,glowMat,[
      [0xffd2aa,0,.07,0,.97,.97,.38,1.05],[0xffcccc,0,-.04,0,1,1,.34,2.23],
      [0xffcccc,0,-.97,0,.77,.77,.61,Math.PI/2]
    ]);
    const halo=add(stand,new T.Mesh(plane,new T.ShaderMaterial({
      uniforms:{flash:{value:0}},
      transparent:true,depthWrite:false,blending:T.AdditiveBlending,
      vertexShader:`
        varying vec2 v;
        void main(){
          v=uv*2.-1.;
          vec4 pos=modelViewMatrix*vec4(0.,0.,0.,1.);
          pos.xy+=v*2.25;
          gl_Position=projectionMatrix*pos;
        }`,
      fragmentShader:`
        varying vec2 v;
        uniform float flash;
        void main(){
          float r=dot(v,v);
          float a=pow(max(0.,1.-r),3.)*.77+exp(-abs(v.y)*54.)*max(0.,1.-r);
          gl_FragColor=vec4(1.,.019+.83*flash,.036+.57*flash,a);
        }`
    })));
    halo.frustumCulled=false;
    return {stand,active,ruin,gem,cage,gemMat,halo};
  });

  // A travelling front in world coordinates, with a nine-metre warning
  // zone on its leading (-Z) side. The particles use the same paused clock.
  const surge=add(root,new T.Group());
  sheet(surge,wallShader,36,8,0,4,0);
  const warning=sheet(surge,warningShader,36,9,0,.035,-4.5);
  warning.rotation.x=-Math.PI/2;
  const seeds=new Float32Array(320*3);
  for(let i=0;i<seeds.length;i++)seeds[i]=Math.abs(Math.sin(i*407.17)*173.58)%1;
  const sparks=new T.BufferGeometry();
  sparks.setAttribute('position',new T.BufferAttribute(seeds,3));
  add(surge,new T.Points(sparks,new T.ShaderMaterial({
    uniforms:{clock},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`
      uniform float clock;
      varying float fade;
      void main(){
        float age=fract(position.y+clock*(.32+position.z*.84));
        vec3 p=vec3(position.x*36.-18.+sin(age*7.)*.32,age*8.,-age*4.*position.z);
        vec4 pos=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*pos;
        gl_PointSize=clamp(42./max(.01,-pos.z),2.,12.);
        fade=1.-age;
      }`,
    fragmentShader:`
      varying float fade;
      void main(){
        float d=length((gl_PointCoord-.5)*vec2(3.7,1.95));
        gl_FragColor=vec4(1.,.54,.094,fade*max(0.,1.-d));
      }`
  }))).frustumCulled=false;

  function update(g) {
    const mission=g.stage==='play'?g.mission:null;
    escort.visible=mission?.kind==='escort';
    lab.visible=mission?.kind==='crystals';
    surge.visible=mission?.kind==='escape';
    const t=clock.value=g.worldTime;
    if(escort.visible) {
      const d=mission.drone;
      escort.position.set(d.x,0,d.z);
      field.scale.setScalar((d.radius??6)/.977*2);
      hull.position.y=d.y+.054*Math.sin(t*2.84);
      hull.rotation.set((d.inRange?-.072:0)+.022*Math.sin(t*1.73),d.yaw??0,.036*Math.cos(t*2.09),'YXZ');
      for(let i=0;i<fans.length;i++)fans[i].rotation.y=t*21*(i%2?1:-1);
      tint.value.copy(d.inRange?cyan:amber).multiplyScalar(.89+.11*Math.cos(t*5.7));
      indicator.color.copy(tint.value);
    } else if(lab.visible) {
      pickup.visible=!!mission.pickup;
      if(pickup.visible) {
        pickup.position.set(mission.pickup.x,1.25+.12*Math.sin(t*3),mission.pickup.z);
        pickup.rotation.y=t*2;
      }
      for(let i=0;i<crystals.length;i++){
        const node=crystals[i],c=mission.crystals[i];
        node.stand.visible=!!c;
        if(!c)continue;
        node.stand.position.set(c.x,c.y,c.z);
        node.stand.scale.setScalar((c.radius??1.2)/1.2);
        node.active.visible=c.hp>0;node.ruin.visible=!node.active.visible;
        node.gem.rotation.set(.07*Math.sin(t*2+i),t*1.43+i,.14);
        node.cage.rotation.y=-t*.78+i;
        const flash=c.flash||0;
        node.halo.visible=node.active.visible||flash>0;
        node.halo.material.uniforms.flash.value=flash;
        node.gemMat.emissive.setRGB(.42+.13*Math.cos(t*6.+i)+flash,flash,.023+flash);
      }
    } else if(surge.visible)surge.position.z=mission.wallZ;
  }
  root.children.forEach(node=>node.visible=false);
  let disposed=false;
  function dispose() {
    if(disposed)return;
    disposed=true;
    root.removeFromParent();
    const resources=new Set();
    root.traverse(child=>{
      if(child.isInstancedMesh)child.dispose();
      if(child.geometry)resources.add(child.geometry);
      if(child.material)resources.add(child.material);
    });
    resources.forEach(resource=>resource.dispose());
  }
  return {update,dispose};
}
