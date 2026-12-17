const both=[-1,1];

// Bake hard edges, deck stripes and portholes into a single draw. In local
// coordinates the prow points down -Z, and positive Y is the observation deck.
function hull(T){
  const positions=[],colors=[];
  function tri(a,b,c,shade){
    positions.push(...a,...b,...c);
    colors.push(shade,shade,shade);
  }
  function quad(a,b,c,d,shade){
    tri(a,b,d,shade);tri(b,c,d,shade);
  }
  function join(a,b,shade){
    for(let i=0;i<a.length;i++){
      const j=(i+1)%a.length;
      quad(a[i],a[j],b[j],b[i],shade);
    }
  }
  function block(x,y,z,w,h,d,shade,slant=0){
    const ring=s=>both.flatMap(j=>[-j,j].map(i=>[x+i*w*.5+s*slant*.5,y+s*h*.5,z+j*d*.5]));
    const lower=ring(-1),upper=ring(1);
    join(upper,lower,shade);
    quad(...upper,shade);quad(...lower,shade);
  }
  function finish(){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    geo.setAttribute('shade',new T.Float32BufferAttribute(colors,1));
    geo.computeVertexNormals();
    return geo;
  }
  return {join,block,quad,finish};
}

// The convoy has its own distant light rig. Positive shades are hull plates,
// negative values are unlit materials for the bridge and the engine apertures.
function plating(T,linearTarget){
  return new T.ShaderMaterial({
    uniforms:{linearTarget},
    side:T.DoubleSide,toneMapped:false,
    vertexShader:`
      attribute float shade;
      varying float finish;
      varying vec3 local,world,face;
      void main(){
        mat4 ship=modelMatrix;
        #ifdef USE_INSTANCING
          ship=ship*instanceMatrix;
        #endif
        vec4 p=ship*vec4(position,1.);
        world=p.xyz;
        mat3 basis=mat3(ship);
        vec3 norm=normal/vec3(dot(basis[0],basis[0]),dot(basis[1],basis[1]),dot(basis[2],basis[2]));
        face=normalize(basis*norm);
        local=position;
        finish=shade;
        gl_Position=projectionMatrix*viewMatrix*p;
      }`,
    fragmentShader:`
      uniform bool linearTarget;
      varying float finish;
      varying vec3 local,world,face;
      void main(){
        vec3 eye=normalize(cameraPosition-world);
        vec3 n=dot(face,eye)>0.?face:-face;
        vec3 light=normalize(vec3(-.47,.42,-1.));
        float day=max(0.,dot(n,light));
        float rim=pow(1.-abs(dot(eye,n)),3.);
        float glint=pow(max(0.,dot(reflect(-eye,n),light)),19.);
        vec3 color=vec3(.069,.095,.141)+vec3(.46,.381,.31)*day+vec3(.19,.23,.3)*rim;
        vec3 tile=floor(local*vec3(.62,2.63,1.75)+.003);
        float panel=fract(dot(tile,vec3(.149,.431,.737)));
        color*=finish*(.79+.32*panel);
        color+=vec3(1.,.83,.7)*glint*.55;
        vec2 p=(abs(n.y)>.48?local.xz:vec2(local.x+local.z,local.y))*vec2(2.,3.);
        p.x+=floor(p.y)*.21;
        float detail=1.-smoothstep(.034,.061,abs(fract(p.y)-.5));
        detail*=1.-smoothstep(.12,.18,abs(fract(p.x)-.5));
        detail*=1.-smoothstep(.5,1.5,fwidth(p.x)+fwidth(p.y));
        if(panel>.77)color+=vec3(.67,.52,.37)*detail;
        if(finish<0.){
          float port=fract(dot(floor(local*vec3(1.6,.8,1.3)),vec3(.337,.4,.59)));
          color=finish< -2.5?vec3(.61,.84,1.):
                finish< -1.5?vec3(1.,.66,.26):vec3(1.,.827,.64)*(.14+.96*step(.31,port));
        }
        gl_FragColor=vec4(linearTarget?pow(max(color,vec3(0.)),vec3(2.2)):color,1.);
      }`
  });
}

function flagship(T,escort,nozzles){
  const {join,block,quad,finish}=hull(T);
  // Variable-chord wing sections and folded tips keep the silhouette clear
  // both when crossing the sunrise and when passing directly over the lens.
  function section(x,y,h,fore,aft){
    return [[x,y,fore],[x,y+h,fore+3],[x,y+h,aft-1.5],[x,y,aft],
      [x,y-h,aft-1.5],[x,y-h,fore+3]];
  }
  for(const s of both){
    const sections=escort?[
      section(0,0,4,-36,17),section(s*6,0,3.3,-22,19),
      section(s*9,0,1.9,-10,18),section(s*21,-2,.5,5,11),
      section(s*25,-1,.13,10,15)
    ]:[section(0,0,4,-39,18),section(s*5,0,3.3,-28,18),
      section(s*15,0,2.27,-13,20),section(s*20,1,1.75,1,21),
      section(s*34,3,.65,15,24),section(s*39,5,.2,22,27)];
    for(let i=1;i<sections.length;i++)join(sections[i-1],sections[i],i%2?1:.7);
    const tip=sections.at(-1);
    quad(tip[0],tip[1],tip[2],tip[3],1.4);
    quad(tip[0],tip[5],tip[4],tip[3],1.4);
    if(escort){
      block(s*7.7,2.3,9,1.62,8,9,1.06,s*3);
      block(s*9.3,6.2,9,1.67,.32,8,-2);
      block(s*2,3.9,-5,3,.56,18,.65);
      block(s*2,4.2,-5,2,.24,15,-1);
      block(s*10,.41,7,2,1.6,16,1.4);
      continue;
    }
    for(const k of both){
      for(let i=0;i<4;i++){
        block(s*(1+i*.29),k*(4.05+i*.4),-6+i*1.4,1.55,.75,29-5*i,.74+i*.14);
        block(s*(1+i*.29),k*(4.05+i*.4),-7+i*1.4,1.64,.23,25-5*i,-1);
      }
      for(let i=0;i<4;i++){
        const x=6+i*2.1;
        block(s*x,k*(3.2-.1*i),i*2,1.52,.53,20-i,1.25);
        block(s*x,k*(3.5-.1*i),i*2,1.04,.14,15-i*.8,.32);
        block(s*x,k*(3.6-.1*i),i*2,.28,.15,11-i*.5,-1);
      }
    }
    for(let i=0;i<8;i++){
      block(s*(17+i*1.87),1+.29*i,19+.47*i,.91,1.14,4-i*.24,.9);
      block(s*(17+i*1.87),1+.29*i,21.05+.35*i,.83,.35,.15,-1);
    }
    block(s*2.4,6,1,3,.9,6,1.25);
    block(s*2.4,6.6,1,3,.43,5.5,-1);
    block(s*2.4,7,1,3,.4,6,1.65);
  }
  for(const x of nozzles){
    const z=21+Math.abs(x)*.26;
    const ring=(r,depth)=>Array.from({length:10},(_,i)=>{
      const a=i*Math.PI/5;
      return [x+r*Math.sin(a),r*Math.cos(a),depth];
    });
    join(ring(1.6,3),ring(2.42,z-4),1.4);
    join(ring(2.42,z-4),ring(1.8,z),.56);
    join(ring(1.8,z),ring(1.35,z+.1),1.45);
    join(ring(1.35,z+.1),ring(0,z+.15),-3);
  }
  return finish();
}

function blooms(T,count,nozzles,linearTarget){
  const geo=new T.BufferGeometry(),points=[],uv=[];
  for(const x of nozzles){
    for(const i of [0,1,2,2,3,0]){
      points.push(x,0,21.4+Math.abs(x)*.26);
      uv.push(i===0||i===3?-1:1,i<2?-1:1);
    }
  }
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  const paint=new T.ShaderMaterial({uniforms:{linearTarget},transparent:true,blending:T.AdditiveBlending,depthWrite:false,
    vertexShader:`
      varying vec2 v;
      void main(){
        v=uv;
        vec4 p=modelViewMatrix*instanceMatrix*vec4(position,1.);
        p.xy+=uv*vec2(10.,7.)*length(instanceMatrix[0].xyz);
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader:`
      uniform bool linearTarget;
      varying vec2 v;
      void main(){
        float d=length(v*vec2(1.4,1.));
        vec3 glow=vec3(.35,.62,1.)*exp(-d*4.3)+vec3(.86,.96,1.)*exp(-d*d*74.);
        gl_FragColor=vec4(linearTarget?pow(glow,vec3(2.2)):glow,1.);
      }`});
  const glow=new T.InstancedMesh(geo,paint,count);
  glow.frustumCulled=false;
  return glow;
}

export function buildConvoy(T,scene,linearTarget){
  // Staggered formations in metres. Flight clears the outboard wingtip of each
  // near escort before banking under the command ship's port hangar.
  const ships=[
    [83,47,-357,.93,.76], [65,28,-448,.4,.65], [156,34,-436,.56,.83],
    [-222,98,-373,1.37,.81], [74,-12,-258,.83,.67], [-78,-14,-227,.8,.84],
    [-251,121,-665,3.31,.53], [-77,-16,-497,1.12,.45], [-326,-21,-459,1.7,.24],
    [164,137,-567,1.48,.58], [-38,111,-458,.92,.48], [-252,16,-576,.53,.49],
    [-126,6,-330,.86,.44],
    [-69,46,-154,.32,0,-1],[21,57,-176,.35,0,1]
  ];
  for(let i=0;i<36;i++){
    const x=670*Math.cos(i*2.4)-470;
    const y=-210+(i*71)%523;
    ships.push([x,y,-724-i*26,.29+(i%6)*.142,.25+i%5*.14]);
  }
  const paint=plating(T,linearTarget);
  const groups=[true,false].map(escort=>{
    const units=ships.filter(ship=>(ship[3]<1)===escort);
    const nozzles=escort?[-6,0,6]:[-13,-8,-3,3,8,13];
    const convoy=new T.InstancedMesh(flagship(T,escort,nozzles),paint,units.length);
    convoy.name=escort?'Escort formation':'Carrier formation';
    convoy.frustumCulled=false;
    const glow=blooms(T,units.length,nozzles,linearTarget);
    scene.add(convoy,glow);
    return {convoy,glow,units};
  });
  const pose=new T.Object3D();
  function update(timeSec,flightSec=0){
    for(const {convoy,glow,units} of groups){
      for(let i=0;i<units.length;i++){
        const [x,y,z,scale,yawRad,side]=units[i];
        const phase=timeSec*(.31+.04*(i%5))+i*2.4;
        if(side){
          // Two flankers accelerate out of holding positions, then split away.
          const t=Math.max(0,flightSec-5),run=t<2?t*t/4:t-1;
          const turn=Math.max(0,run-3),bank=Math.min(1,turn/3);
          const spread=turn<3?6*turn*turn:36*(turn-1.5);
          pose.position.set(x-35*run+side*spread,y+3*Math.sin(phase)+side*spread*.42,z-86*run);
          pose.rotation.set(side*bank*.14,Math.atan2(35-side*36*bank,86),-side*.48*Math.sin(bank*Math.PI),'YXZ');
        }else{
          // Independent cruise speeds, with slower, wider turns for heavy ships.
          const speed=scale>=1?5+2*(i%3):10+3.5*(i%5);
          const glide=speed*flightSec+10*Math.sin(phase);
          const weave=9*Math.cos(phase);
          pose.position.set(x-glide*Math.sin(yawRad)+weave*Math.cos(yawRad),
            y+5*Math.sin(phase*.83),z-glide*Math.cos(yawRad)-weave*Math.sin(yawRad));
          pose.rotation.set(.055*Math.cos(phase*.83),yawRad+.16*Math.sin(phase),
            (.06+.11/Math.max(.7,scale))*Math.cos(phase),'YXZ');
        }
        pose.scale.set(scale,scale,scale*(.95+.24*(i%3)));
        pose.updateMatrix();
        convoy.setMatrixAt(i,pose.matrix);glow.setMatrixAt(i,pose.matrix);
      }
      convoy.instanceMatrix.needsUpdate=glow.instanceMatrix.needsUpdate=true;
    }
  }
  update(0,0);
  return update;
}
