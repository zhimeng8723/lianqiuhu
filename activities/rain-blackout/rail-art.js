import * as T from '../monster-rise/assets/three.module.js';

const vertexShader=`
  varying vec2 v;
  void main(){
    v=uv;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }`;

// All dimensions are in deck metres. The low bar ends at .6 m; the taller
// chevrons above it are a cue, with clear space between the arrows.
const gateShader=`
  varying vec2 v;
  uniform float clock, opening, height;
  uniform bool hasLane;
  const vec3 cyan=vec3(.025,1.,.88);
  const vec3 amber=vec3(1.,.44,.014);
  const vec3 red=vec3(1.,.024,.052);
  float line(float d,float width){
    float aa=max(.012,fwidth(d)*.65);
    return 1.-smoothstep(width-aa,width+aa,abs(d));
  }
  void main(){
    vec2 p=vec2((v.x-.5)*12.,v.y*height);
    float x=p.x,y=p.y;
    float gap=abs(x-opening)-2.;
    #ifdef DECK
      float z=abs(v.y-.5)*4.;
      vec3 tint=height<3. ? amber : red;
      if (hasLane && gap<0.) tint=cyan;
      float shine=.78*exp(-z*7.)+.33*exp(-z*1.9);
      float streak=.72+.28*sin(x*49.+sin(x*29.)+z*2.+clock*3.);
      gl_FragColor=vec4(tint,shine*streak);
    #else
      if(height<3.){
        float bar=1.-smoothstep(.58,.61,y);
        float edge=line(y-.52,.055)+line(y-.08,.045);
        float hatching=step(.56,fract(x*1.7-y*1.3));
        float dx=abs(mod(x+2.,4.)-2.);
        float pos=y+dx*.65;
        float arrows=line(pos-1.58,.115)+line(pos-2.16,.115);
        arrows*=1.-smoothstep(.81,.89,dx);
        float flare=.73+.27*sin(clock*8.-pos*3.8);
        float glow=.51*exp(-abs(y-.57)*8.);
        gl_FragColor=vec4(amber*(.45+.41*hatching)+edge*.7,
          max(bar*.92,glow));
        if(arrows>0.) gl_FragColor=vec4(amber+vec3(.1,.26,.13),arrows*flare);
      } else {
        float rim=min(6.-abs(x),min(y,4.8-y));
        float rail=line(rim,.113);
        float stripe=step(.46,fract(x*1.2-y*.8));
        float border=exp(-rim*3.);
        float wave=sin(y*7.+clock*4.+x*2.)*.076+sin(y*24.-clock*7.)*.033;
        float arc=abs(fract((x+wave)*.5)-.5);
        float bolt=exp(-arc*36.)*(.67+.33*sin(x*3.+clock*6.));
        float mesh=step(.94,fract((x+abs(fract(y)-.5))*2.));
        float scan=exp(-abs(fract(y*.21-clock*.4)-.5)*37.);
        vec3 col=red*(.43+border*.35+mesh*.24+scan*.65)+vec3(1.,.12,.13)*bolt;
        col+=rail*vec3(.4,.12,.08)*stripe;
        float alpha=.45+.44*border+.27*bolt+.16*mesh+.19*scan;
        if(hasLane){
          float frame=min(abs(gap),4.8-y);
          float edge=line(frame,.093);
          if(gap<0. || abs(gap)<.11){
            float bright=exp(-frame*6.);
            col=cyan+vec3(.36)*edge;
            alpha=edge+.52*bright;
          } else {
            // Pulsing arrows on the blocked side point into the opening.
            float dy=abs(y-2.13);
            float arrows=line(gap-dy*.72-.43,.103)+line(gap-dy*.72-1.03,.103);
            arrows*=1.-smoothstep(.74,.82,dy);
            col=mix(col,cyan,arrows*(.82+.18*sin(clock*6.+gap*4.)));
            alpha=max(alpha,arrows);
          }
        }
        gl_FragColor=vec4(col,min(alpha,1.));
      }
    #endif
  }`;

// The solid facet mesh supplies depth and parallax. Its halo has a separate
// circular charge gauge so that a damaged lock reads clearly through the rain.
// Bias depth along the view ray so the gauge stays centered over the real
// target even when the player looks across the car at a steep angle.
const haloVertexShader=`
  varying vec2 v;
  void main(){
    v=uv;
    vec3 eye=modelViewMatrix[3].xyz;
    eye.xy+=position.xy*3.6;
    float bias=max(.1,1.-1.08/max(.1,-eye.z));
    gl_Position=projectionMatrix*vec4(eye*bias,1.);
  }`;
const haloShader=`
  varying vec2 v;
  uniform float clock, flash, health;
  uniform bool supply;
  void main(){
    vec2 p=(v-.5)*3.6;
    float r=length(p);
    float angle=atan(p.x,p.y)/6.2831853;
    float aa=max(.012,fwidth(r)*.68);
    float rim=1.-smoothstep(.047-aa,.047+aa,abs(r-1.1));
    float ticks=step(.31,fract((angle+clock*.048)*32.));
    float orbit=1.-smoothstep(.041-aa,.041+aa,abs(r-1.26));
    float life=mix(.13,1.,step(fract(angle),health));
    float glow=.47*exp(-abs(r-1.08)*5.)+.42*exp(-r*r*3.);
    float pulse=.91+.09*sin(clock*7.);
    vec3 tint=supply?vec3(.019,.91,1.):vec3(1.,.042,.055);
    vec3 col=tint*(pulse*glow+orbit*ticks*.84)+rim*life*(tint+vec3(.38));
    vec2 q=abs(p);
    if(supply){
      float crossMark=max(max(q.x,q.y)-.43,min(q.x,q.y)-.11);
      col+=vec3(1.)*(1.-smoothstep(-aa,aa,crossMark));
    } else {
      float bracket=max(abs(max(q.x,q.y)-.83)-.048,min(q.x,q.y)-.17);
      col+=vec3(1.,.56,.47)*(1.-smoothstep(-aa,aa,bracket));
    }
    col+=flash*vec3(1.,.9,.74)*(1.-smoothstep(.42,1.55,r));
    gl_FragColor=vec4(col,1.);
  }`;

export function createRailArt(scene) {
  const root=new T.Group();
  root.name='雨幕断电 / 磁悬浮列车光闸';
  root.visible=false;
  scene.add(root);
  const plane=new T.PlaneGeometry();
  const crystal=new T.IcosahedronGeometry(1.06,0);
  const clock={value:0};
  const materials=[];

  function makeGate(){
    const group=new T.Group();
    root.add(group);
    const uniforms={clock,opening:{value:0},height:{value:4.8},hasLane:{value:false},
      supply:{value:false},health:{value:1},flash:{value:0}};
    function sheet(fragmentShader,additive,defines={},vertex=vertexShader){
      const mat=new T.ShaderMaterial({uniforms,vertexShader:vertex,fragmentShader,defines,
        transparent:true,toneMapped:false,depthWrite:false,side:T.DoubleSide,
        blending:additive?T.AdditiveBlending:T.NormalBlending});
      mat.forceSinglePass=true;
      materials.push(mat);
      const mesh=new T.Mesh(plane,mat);
      group.add(mesh);
      return mesh;
    }
    const wall=sheet(gateShader,false);
    const trail=sheet(gateShader,true,{DECK:1});
    trail.rotation.x=-Math.PI/2;
    trail.position.y=.047;
    trail.scale.set(12,4,1);
    const halo=sheet(haloShader,true,{},haloVertexShader);
    halo.scale.set(3.6,3.6,1);
    const gem=new T.MeshStandardMaterial({metalness:.65,roughness:.23,flatShading:true});
    materials.push(gem);
    const core=new T.Mesh(crystal,gem);
    group.add(core);
    return {group,uniforms,wall,trail,halo,core};
  }
  const pool=Array.from({length:5},makeGate);

  function update(g){
    root.visible=g.stage==='play' && g.mapId===3 && g.mission?.kind==='rail';
    if(!root.visible)return;
    clock.value=g.worldTime;
    let used=0;
    for(const gate of g.mission.gates){
      if(gate.open || gate.z< -98 || gate.z>11)continue;
      if(used===pool.length)break;
      const {group,uniforms:u,wall,trail,halo,core}=pool[used++];
      group.visible=true;
      group.position.z=gate.z;
      const supply=gate.kind==='supply';
      wall.visible=trail.visible=!supply;
      core.visible=halo.visible=supply || gate.kind==='lock';
      if(wall.visible){
        const height=gate.kind==='jump'?2.4:4.8;
        u.height.value=height;
        u.hasLane.value=gate.kind==='lane';
        u.opening.value=gate.x;
        wall.scale.set(12,height,1);
        wall.position.y=height*.5;
      }
      if(core.visible){
        u.supply.value=supply;
        u.health.value=gate.hp/gate.maxHp;
        u.flash.value=gate.flash;
        core.position.set(gate.x,gate.y,0);
        core.rotation.set(g.worldTime*.81,g.worldTime*1.41,.24);
        core.material.color.setHex(supply?0x28bcdf:0xf52541);
        core.material.emissive.copy(core.material.color);
        core.material.emissiveIntensity=.43+.11*Math.sin(g.worldTime*6.)+gate.flash*.68;
        halo.position.copy(core.position);
      }
    }
    for(;used<pool.length;used++)pool[used].group.visible=false;
  }

  function dispose(){
    scene.remove(root);
    for(const mat of materials)mat.dispose();
    crystal.dispose();
    plane.dispose();
  }
  return {update,dispose};
}
