import * as T from '../monster-rise/assets/three.module.js';
import { fieldRadius, waveHeight, flashTicks, waveVisible } from './boss.js';

// A bright leading edge and a fading, slotted light curtain. Both are visible
// from inside a marked zone, even when looking up towards the colossus.
const vertexShader = `
  varying vec2 vUv;
  void main(){
    vUv=uv;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }`;
const fragmentShader = `
  varying vec2 vUv;
  uniform vec3 tint;
  uniform float clock,charge,power;
  void main(){
    #ifdef FLOOR
      vec2 point=vUv*2.-1.;
      float radius=length(point);
      if(radius>1.) discard;
      float edge=smoothstep(.88,1.,radius);
      float front=1.-smoothstep(.01,.05,abs(radius-(1.-charge)));
      float theta=atan(point.y,point.x);
      float ticks=step(.34,fract(theta*5.093+clock*.65));
      float marks=smoothstep(.68,.75,radius)*(1.-smoothstep(.78,.83,radius))*ticks;
      float crosshair=1.-smoothstep(.01,.03,min(abs(point.x),abs(point.y)));
      float alpha=.09+.1*charge+.84*edge+.6*front+.63*marks+.41*crosshair;
    #else
      float y=vUv.y;
      float stripe=smoothstep(.91,1.,cos(vUv.x*125.664+clock*3.));
      float pulse=1.-smoothstep(0.,.075,abs(y-fract(clock*.8)));
      float alpha=(.18+stripe*.55+pulse*.58)*(1.-y)+.85*(1.-smoothstep(0.,.11,y));
      #ifdef WAVE
        alpha+=.95*smoothstep(.82,.97,y);
      #else
        float tip=abs(fract(vUv.x*16.)-.5);
        float arrows=1.-smoothstep(.05,.08,abs(fract(y*3.+clock*.96-tip*.53)-.5));
        alpha+=.39*arrows*(1.-y)+.48*smoothstep(.92,.95,y);
      #endif
    #endif
    gl_FragColor=vec4(tint,alpha*power);
  }`;

export function createBossArt(scene) {
  const root = new T.Group();
  const cylinder = new T.CylinderGeometry(1,1,1,128,1,true).translate(0,.5,0);
  const floor = new T.PlaneGeometry(2,2).rotateX(-Math.PI/2);
  const material = (defines,tint)=>new T.ShaderMaterial({
    defines, vertexShader, fragmentShader, uniforms:{
      tint:{value:tint},clock:{value:0},charge:{value:0},power:{value:1}
    },
    blending:T.AdditiveBlending,transparent:true,side:T.DoubleSide,depthWrite:false
  });
  const red = new T.Color(1,.045,.09), amber = new T.Color(1,.52,.07);
  const disk = material({FLOOR:1},red), column = material({},red);
  const waves = [amber,new T.Color(1,.19,.07)].map(tint=>{
    const mesh = new T.Mesh(cylinder,material({WAVE:1},tint));
    root.add(mesh);
    return mesh;
  });
  const zones = new T.Group();
  const fields = [0,1].map(()=>{
    const base = new T.Mesh(floor,disk);
    const wall = new T.Mesh(cylinder,column);
    zones.add(base,wall);
    return {base,wall};
  });
  root.add(zones);
  scene.add(root);
  root.visible = false;

  function update(g) {
    const s = g.pattern;
    root.visible = !!s && s.elapsed>=0 && g.mapId===2 && g.stage==='play';
    if (!root.visible) return;
    const age = s.elapsed-s.chargeTicks;
    zones.visible = s.phase===3 && age<flashTicks;
    for (let i=0;i<waves.length;i++) {
      const wave = waves[i], state = s.waves[i];
      wave.visible = !!state && waveVisible(state) && (!i || s.elapsed>=s.chargeTicks);
      if (!wave.visible) continue;
      const charge = Math.min(1,1+(s.elapsed-state.start)/s.chargeTicks);
      wave.position.set(s.x,.04,s.z);
      wave.scale.set(state.radius,charge<1 ? waveHeight+charge*3 : waveHeight,state.radius);
      const u = wave.material.uniforms;
      u.clock.value = g.worldTime;
      u.power.value = charge<1 ? .65+charge : (s.index>i ? .52 : 1.26);
    }
    if (zones.visible) {
      const tracking = s.elapsed<s.trackTicks;
      const charge = tracking ? s.elapsed/s.trackTicks : Math.min(1,1+age/(s.chargeTicks-s.trackTicks));
      const blast = age<0 ? 0 : 1-age/flashTicks;
      const power = tracking ? .47+.22*charge : age<0 ? 1+charge*.52 : 2*blast;
      disk.uniforms.tint.value = column.uniforms.tint.value = tracking ? amber : red;
      disk.uniforms.charge.value = column.uniforms.charge.value = charge;
      disk.uniforms.clock.value = column.uniforms.clock.value = g.worldTime;
      disk.uniforms.power.value = column.uniforms.power.value = power;
      for (let i=0;i<fields.length;i++) {
        const {x,z} = s.fields[i], {base,wall} = fields[i];
        base.position.set(x,.04,z);
        wall.position.copy(base.position);
        base.scale.set(fieldRadius,1,fieldRadius);
        wall.scale.set(fieldRadius,tracking ? 2.6 : 3.2+charge+blast*12,fieldRadius);
      }
    }
  }

  function dispose() {
    scene.remove(root);
    for (const wave of waves) wave.material.dispose();
    for (const res of [floor,cylinder,disk,column]) res.dispose();
  }
  return {update,dispose};
}
