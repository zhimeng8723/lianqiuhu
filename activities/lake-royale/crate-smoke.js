import * as T from '../monster-rise/assets/three.module.js';

export const CRATE_SMOKE_MS=6000;

export function createCrateSmoke(capacity) {
  const geometry=new T.PlaneGeometry(1,1);
  const phase=new T.InstancedBufferAttribute(new Float32Array(capacity*2),2).setUsage(T.DynamicDrawUsage);
  geometry.setAttribute('phase',phase);
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    vertexShader:`
      attribute vec2 phase;
      varying vec2 smokeUv;
      varying vec2 clockSeed;
      void main() {
        smokeUv=uv;
        clockSeed=phase;
        vec4 center=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
        center.xy+=vec2(position.x*2.4,uv.y*3.2);
        gl_Position=projectionMatrix*center;
      }`,
    fragmentShader:`
      varying vec2 smokeUv;
      varying vec2 clockSeed;
      float hash(vec2 p) {return fract(sin(dot(p,vec2(27.1,91.7)))*4375.3);}
      float noise(vec2 p) {
        vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
        return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
      }
      void main() {
        float t=clockSeed.x, h=smokeUv.y;
        vec2 flow=smokeUv*vec2(4.,6.)+vec2(clockSeed.y,-t*1.65);
        float billow=noise(flow)*.66+noise(flow*2.1)*.34;
        float drift=h*(.09+.09*sin(h*8.-t+clockSeed.y));
        float width=.08+.23*h;
        float edge=abs(smokeUv.x-.5-drift)/width+(billow-.5)*1.2;
        float opacity=(1.-smoothstep(.22,1.,edge))*smoothstep(0.,.07,h);
        opacity*=1.-smoothstep(.55,1.,h);
        opacity*=smoothstep(h*1.1,h*1.1+.22,t)*(1.-smoothstep(4.3+h,6.,t));
        gl_FragColor=vec4(mix(vec3(.12,.57,.24),vec3(.57,.95,.39),billow),opacity*(.28+.58*billow));
      }`
  });
  const mesh=new T.InstancedMesh(geometry,material,capacity);
  mesh.count=0; mesh.frustumCulled=false;
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  const matrix=new T.Matrix4();
  return {
    mesh,
    add(player,index,ageMs) {
      if(ageMs<0 || ageMs>=CRATE_SMOKE_MS) return;
      matrix.makeTranslation(player.x,player.y+.32,player.z);
      mesh.setMatrixAt(mesh.count,matrix);
      phase.setXY(mesh.count++,ageMs/1000,index*.73);
    },
    flush() {
      if(mesh.count) {mesh.instanceMatrix.needsUpdate=true; phase.needsUpdate=true;}
    },
    dispose() {mesh.dispose(); geometry.dispose(); material.dispose();}
  };
}
