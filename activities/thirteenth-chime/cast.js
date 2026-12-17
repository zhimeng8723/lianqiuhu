import * as THREE from '../monster-rise/assets/three.module.js';

const halfPi=Math.PI/2;
const gold=0xffcb65, light=0xffeba3, brass=0xc47730, rust=0x70362b, ink=0x17182d;
const petrol=0x114662, blue=0x278597, ivory=0xffedcb, leather=0x75332c, scarlet=0xf52d33;

// One indexed mesh per moving part. All six versions of the clockmaker share
// their castings, including the engravings, but have independent skeletons.
const castings=new Map();
function casting(id,sculpt) {
  let mold=castings.get(id);
  if(!mold) {
    const positions=[],normals=[],colors=[],indices=[];
    function part(geometry,color,x,y,z,rx=0,ry=0,rz=0) {
      if(rx)geometry.rotateX(rx);
      if(ry)geometry.rotateY(ry);
      if(rz)geometry.rotateZ(rz);
      const {position,normal}=geometry.attributes;
      const base=positions.length/3,c=new THREE.Color(color);
      for(let i=0;i<position.count;i++){
        positions.push(position.getX(i)+x,position.getY(i)+y,position.getZ(i)+z);
        normals.push(normal.getX(i),normal.getY(i),normal.getZ(i));
        colors.push(c.r,c.g,c.b);
      }
      if(geometry.index)for(const i of geometry.index.array)indices.push(base+i);
      else for(let i=0;i<position.count;i++)indices.push(base+i);
      geometry.dispose();
    }
    sculpt({
      oval:(c,x,y,z,w,h,d,...r)=>part(new THREE.SphereGeometry(1,14,10).scale(w,h,d),c,x,y,z,...r),
      ring:(c,x,y,z,r,b,...rot)=>part(new THREE.TorusGeometry(r,b,6,20),c,x,y,z,...rot),
      box:(c,x,y,z,w,h,d,...r)=>part(new THREE.BoxGeometry(w,h,d),c,x,y,z,...r),
      cone:(c,x,y,z,top,bottom,h,...r)=>part(new THREE.CylinderGeometry(top,bottom,h,16),c,x,y,z,...r),
      gem:(c,x,y,z,w,h,d,...r)=>part(new THREE.OctahedronGeometry(1).scale(w,h,d),c,x,y,z,...r)
    });
    const geometry=new THREE.BufferGeometry();
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
    geometry.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));
    geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    geometry.setIndex(indices);
    mold={geometry,uses:0};
    castings.set(id,mold);
  }
  mold.uses++;
  return mold.geometry;
}

function echoMaterial(index) {
  // Let fine edges catch the light while preserving the dark face and eyes.
  return new THREE.ShaderMaterial({
    vertexColors:true,transparent:true,depthWrite:true,
    uniforms:{hue:{value:new THREE.Color(index%2 ? 0x4feaff : 0xffba52)}},
    vertexShader:`
      varying vec3 albedo;
      varying vec3 n;
      void main() {
        n=normalMatrix*normal;
        albedo=color;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      uniform vec3 hue;
      varying vec3 n;
      varying vec3 albedo;
      void main() {
        float rim=pow(1.-abs(normalize(n).z),2.);
        float value=dot(albedo,vec3(.35,.52,.13));
        vec3 col=hue*(.17+.95*value+rim)+vec3(.35*value*value+.23*rim);
        gl_FragColor=vec4(col,.61+.34*rim);
        #include <tonemapping_fragment>
        #include <encodings_fragment>
      }`
  });
}

function skeleton(index) {
  const root=new THREE.Group(),echo=index>=0;
  const metal=echo ? echoMaterial(index) :
    new THREE.MeshStandardMaterial({vertexColors:true,roughness:.44,metalness:.27});
  const lamp=new THREE.MeshBasicMaterial({color:echo && index%2 ? 0xe5ffff : 0xffef93,toneMapped:false});
  const parts=[];
  function join(parent,id,x,y,z,sculpt,illuminated=false) {
    const mesh=new THREE.Mesh(casting(id,sculpt),illuminated?lamp:metal);
    mesh.position.set(x,y,z);
    mesh.castShadow=mesh.receiveShadow=!echo&&!illuminated;
    parent.add(mesh);
    parts.push(id);
    return mesh;
  }
  function dispose() {
    for(const id of parts) {
      const mold=castings.get(id);
      if(--mold.uses===0) {
        mold.geometry.dispose();
        castings.delete(id);
      }
    }
    parts.length=0;
    metal.dispose();lamp.dispose();
    root.removeFromParent();
  }
  return {root,metal,join,dispose};
}

// Two tails of a single embroidered scarf. Animate the cloth in place, so
// running a recording backwards also reverses the travelling folds.
function makeScarf(torso,echo) {
  const segments=14,columns=4,rows=segments+1;
  const cloth=new THREE.BufferGeometry(),colors=[],indices=[];
  const position=new THREE.BufferAttribute(new Float32Array(2*rows*columns*3),3);
  const normal=echo?new THREE.BufferAttribute(new Float32Array(position.count*3),3):null;
  position.setUsage(THREE.DynamicDrawUsage);
  if(normal)cloth.setAttribute('normal',normal.setUsage(THREE.DynamicDrawUsage));
  for(let strip=0;strip<2;strip++)for(let row=0;row<rows;row++)for(let col=0;col<columns;col++){
    const i=(strip*rows+row)*columns+col;
    const c=new THREE.Color(row===segments-2 ? gold :
      col===0||col===3 ? 0xff6b38 : strip ? 0xd20e30 : 0xff2138);
    colors.push(c.r,c.g,c.b);
    if(row<segments && col<columns-1)indices.push(i,i+1,i+columns,i+1,i+columns+1,i+columns);
  }
  cloth.setAttribute('position',position);
  cloth.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  cloth.setIndex(indices);
  const material=echo ? echo.clone() : new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false});
  material.side=THREE.DoubleSide;
  const mesh=new THREE.Mesh(cloth,material);
  mesh.frustumCulled=false;
  torso.add(mesh);
  const edges=[-1,-.84,.84,1];
  function wave(t,v) {
    let i=0;
    for(let strip=0;strip<2;strip++)for(let row=0;row<rows;row++){
      const k=row/segments,phase=7*k-5*t+strip;
      const x=-.15-k*(strip?.05:.36)+k*.09*Math.sin(phase*.61);
      const y=.52+k*((strip?-.31:-.18)+.31*v)+k*.09*Math.sin(phase);
      const z=-.18-k*(strip?.72:1.02)*(1+.26*v);
      const twist=Math.cos(phase)*.54;
      const slope=(strip?-.31:-.18)+.31*v+.09*(Math.sin(phase)+7*k*Math.cos(phase));
      for(let col=0;col<columns;col++){
        const w=edges[col]*(.058+k*(strip?.013:.055));
        if(normal)normal.setXYZ(i,-twist,1,slope);
        position.setXYZ(i++,x+w,y+twist*w,z-.28*w);
      }
    }
    position.needsUpdate=true;
    if(normal)normal.needsUpdate=true;
  }
  return {wave,dispose(){cloth.dispose();material.dispose();}};
}

function helmet({oval,cone,ring,box,gem}) {
  // Brass diving casque, tinted faceplate, twin luminous watch lenses.
  oval(petrol,0,.315,0,.345,.33,.326);
  oval(ink,0,.276,.13,.315,.246,.25);
  oval(0x43271e,0,.416,0,.354,.233,.35);
  oval(brass,0,.442,0,.349,.215,.345);
  oval(gold,0,.452,0,.327,.213,.322);
  oval(blue,0,.461,0,.286,.211,.285);
  oval(gold,0,.467,0,.053,.214,.296);
  ring(light,0,.43,0,.338,.019,halfPi);
  cone(brass,0,.683,0,.063,.09,.043);
  gem(0x60e7e1,0,.72,0,.051,.054,.051);
  box(gold,0,.306,.373,.105,.041,.045);
  for(const s of [-1,1]){
    const x=s*.137;
    oval(rust,x,.29,.328,.145,.146,.075);
    ring(brass,x,.29,.37,.12,.026,0,s*.24);
    ring(light,x,.29,.38,.115,.011,0,s*.24);
    oval(0x09172b,x,.29,.367,.114,.111,.051,0,s*.24);
    cone(rust,s*.324,.295,0,.139,.139,.078,0,0,halfPi);
    ring(gold,s*.365,.295,0,.106,.022,0,halfPi);
    oval(brass,s*.373,.295,0,.035,.081,.081);
    box(light,s*.402,.295,0,.012,.108,.014,.62);
    for(let i=0;i<4;i++){
      const a=(i+.5)*.52;
      oval(ivory,s*.33*Math.sin(a),.486,.336*Math.cos(a),.012,.012,.012);
    }
  }
}

function coat({oval,cone,ring,box,gem}) {
  cone(petrol,0,.22,0,.161,.227,.435);
  cone(brass,0,.034,0,.226,.235,.043);
  cone(blue,0,.07,0,.222,.229,.043);
  cone(leather,0,.179,0,.206,.217,.072);
  box(gold,0,.181,.212,.105,.08,.035);
  box(ink,0,.181,.231,.057,.039,.012);
  oval(petrol,0,.375,0,.209,.147,.175);
  for(const s of [-1,1]){
    box(gold,s*.063,.341,.171,.021,.192,.018,0,0,-s*.22);
    oval(light,s*.081,.328,.186,.021,.021,.021);
  }
  // Winding drum and the miniature dial at the back of the coat.
  box(leather,0,.266,-.22,.36,.388,.20);
  for(const s of [-1,1])box(brass,s*.135,.266,-.22,.034,.399,.214);
  cone(gold,0,.271,-.335,.153,.16,.063,halfPi);
  cone(ivory,0,.271,-.371,.129,.129,.014,halfPi);
  box(ink,.042,.295,-.38,.097,.015,.01,0,0,.51);
  box(ink,-.018,.324,-.38,.016,.112,.01,0,0,.35);
  oval(brass,0,.271,-.389,.021,.021,.01);
  ring(0x9c1023,0,.467,0,.194,.079,halfPi,.12,.1);
  ring(scarlet,0,.517,.006,.22,.072,halfPi,.07,-.13);
  oval(scarlet,-.18,.52,-.161,.118,.102,.101);
  gem(gold,.144,.491,.227,.051,.062,.032);
}

function sleeve({oval,cone,ring}){
  oval(brass,0,0,0,.104,.095,.11);
  cone(blue,0,-.106,0,.088,.074,.147);
  ring(gold,0,-.159,0,.069,.024,halfPi);
  cone(ink,0,-.213,0,.055,.069,.077);
  oval(leather,0,-.292,.008,.092,.105,.097);
  oval(brass,0,-.258,.071,.044,.06,.045);
}

function boot({oval,cone,ring}){
  cone(ink,0,-.109,0,.079,.073,.216);
  cone(leather,0,-.211,0,.10,.088,.146);
  ring(gold,0,-.159,0,.092,.016,halfPi);
  oval(0x241a26,0,-.312,.046,.114,.067,.16);
  oval(leather,0,-.282,.043,.11,.084,.151);
  oval(brass,0,-.296,.128,.10,.062,.078);
}

export function createMaker(index=-1) {
  const {root,join,metal,dispose}=skeleton(index);
  const torso=join(root,'coat',0,.38,0,coat);
  const head=join(torso,'helmet',0,.48,0,helmet);
  const eyes=join(head,'eyes',0,.295,.416,({oval})=>{
    for(const s of [-1,1])oval(light,s*.131,0,0,.036,.065,.018,0,s*.24);
  },true);
  const key=join(torso,'key',.10,.39,-.269,({cone,ring,box})=>{
    cone(brass,0,.132,0,.023,.034,.28);
    box(gold,0,.26,0,.13,.035,.034);
    for(const s of [-1,1])ring(gold,s*.091,.284,0,.085,.022);
  });
  key.rotation.x=-.78;
  const arms=[],legs=[];
  for(const s of [-1,1]){
    arms.push(join(torso,'arm',s*.225,.394,0,sleeve));
    legs.push(join(root,'boot',s*.112,.38,0,boot));
  }
  const scarf=makeScarf(torso,index>=0?metal:null);
  function pose(t,v=0,action=0) {
    const step=14*t,swing=Math.sin(step)*v;
    torso.position.y=.38+.008*Math.sin(3*t)+.039*v*Math.abs(Math.cos(step));
    torso.rotation.set(.14*v+.12*action,.13*swing,.045*swing);
    head.rotation.set(-.09-.15*v+.19*action+.025*Math.sin(3*t),-.12*swing+.063*Math.sin(t*1.9),-.065*swing);
    eyes.scale.y=1-.94*Math.max(0,1-Math.abs((t%4.13)-3.67)*14);
    key.rotation.y=.3+.65*t;
    for(let i=0;i<2;i++){
      const side=i*2-1;
      arms[i].rotation.set(side*swing*.81-(i?1.77:.59)*action,0,side*(.17+.19*action));
      legs[i].rotation.x=-side*swing*.86;
      legs[i].position.y=.38+.047*Math.max(0,side*Math.cos(step))*v;
    }
    scarf.wave(t,v);
  }
  pose(0);
  return {root,pose,dispose(){scarf.dispose();dispose();}};
}

export function createBird(){
  const {root,join,dispose}=skeleton(-1);
  const chest=join(root,'finch',0,0,0,({oval,ring,gem,cone})=>{
    oval(gold,0,0,0,.133,.153,.255);
    oval(ivory,0,-.051,.024,.126,.116,.224);
    oval(blue,0,.065,-.018,.13,.093,.21);
    oval(brass,0,.096,.16,.129,.126,.142);
    oval(gold,0,.101,.177,.126,.128,.142);
    cone(ink,0,.077,.331,0,.065,.123,halfPi);
    for(const s of [-1,1]){
      oval(ink,s*.089,.127,.257,.036,.038,.035);
      gem(blue,s*.039,.215,.121,.032,.114,.042,-1.02,0,-s*.24);
      ring(rust,s*.126,.036,0,.063,.014,0,halfPi);
      cone(brass,s*.057,-.166,-.041,.019,.014,.105,.37);
      oval(gold,s*.057,-.216,-.034,.025,.016,.06);
    }
    // The strip of the maker's scarf from the cage reappears in the finale.
    ring(scarlet,-.057,-.179,-.046,.03,.017,halfPi);
    gem(scarlet,-.099,-.207,-.137,.034,.022,.136,-.28,.39);
    gem(scarlet,-.126,-.186,-.111,.029,.018,.108,-.09,.92);
    for(let i=-1;i<=1;i++)gem(i?blue:gold,i*.058,.035,-.31,.054,.038,.21,.22,-i*.23);
  });
  join(chest,'finchLight',0,0,0,({oval,gem})=>{
    for(const s of [-1,1])oval(light,s*.095,.133,.277,.019,.022,.019);
    gem(light,0,.036,.295,.034,.048,.018);
  },true);
  const wings=[],tips=[];
  for(const s of [-1,1]){
    const wing=join(chest,'wing'+s,s*.101,.045,0,({oval,gem})=>{
      oval(brass,s*.114,0,0,.183,.045,.122);
      for(let i=0;i<4;i++)gem(i%2?light:gold,s*(.049+.061*i),0,-.092,.058,.035,.138,0,-s*.26);
      oval(blue,s*.117,.026,.038,.128,.036,.061);
    });
    wings.push(wing);
    tips.push(join(wing,'tip'+s,s*.233,0,.023,({gem})=>{
      for(let i=0;i<5;i++){
        const d=.189-.019*i;
        gem(i===0?gold:i%2?ivory:blue,s*(d-.012*i),0,-.065*i,d,.031,.057,0,s*(.09+.13*i));
      }
    }));
  }
  function pose(t,v=1,action=0){
    const beat=t*(8+v*9);
    chest.rotation.x=-.13+.053*Math.cos(beat)+.39*action;
    chest.rotation.y=.15*Math.sin(2.7*t);
    for(let i=0;i<2;i++){
      const side=i*2-1;
      wings[i].rotation.z=side*(.16+(.19+v*.56)*Math.sin(beat));
      tips[i].rotation.z=side*(-.18+.45*v*Math.sin(beat-.98));
      tips[i].rotation.y=side*(1-v)*.97;
    }
  }
  pose(0);
  return {root,pose,dispose};
}
