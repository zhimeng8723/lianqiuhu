import * as T from '../monster-rise/assets/three.module.js';

// One transparent draw. The bright band stays low so silhouettes remain legible.
export function createZoneWall(scene,segments,level) {
  const geometry=new T.CylinderGeometry(1,1,118,segments,1,true);
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,
    defines:{DETAIL:level==='low'?0:level==='balanced'?1:2},
    uniforms:{timeSec:{value:0}},
    vertexShader:`
      varying vec3 world;
      void main() {
        vec4 p=modelMatrix*vec4(position,1.);
        world=p.xyz;
        gl_Position=projectionMatrix*viewMatrix*p;
      }`,
    fragmentShader:`
      uniform float timeSec;
      varying vec3 world;
      void main() {
        float height=world.y;
        float fade=1.-smoothstep(12.,88.,height);
        float streak=1.-smoothstep(.0,.22,abs(fract(height*.12-timeSec*.43)-.5));
        float light=.18*streak;
        #if DETAIL > 0
          float phase=dot(world.xz,vec2(.76,.57));
          light+=.36*pow(.5+.5*sin(phase+timeSec*2.+height*.14),8.);
        #endif
        #if DETAIL > 1
          float spark=sin(phase*3.1+sin(height*1.9+timeSec*3.)*.42+timeSec*1.2);
          light+=.62*smoothstep(.973,1.,spark)*streak;
        #endif
        gl_FragColor=vec4(mix(vec3(.18,.51,1.),vec3(.66,1.,1.),light),(.16+light*.41)*fade);
      }`
  });
  const wall=new T.Mesh(geometry,material);
  wall.renderOrder=2; scene.add(wall);
  return {
    update(zone,initialRadius,nowMs) {
      wall.visible=zone.radius<initialRadius;
      wall.position.set(zone.x,34,zone.z);
      wall.scale.set(zone.radius,1,zone.radius);
      material.uniforms.timeSec.value=nowMs*.001;
    },
    dispose(){scene.remove(wall); geometry.dispose(); material.dispose();}
  };
}
