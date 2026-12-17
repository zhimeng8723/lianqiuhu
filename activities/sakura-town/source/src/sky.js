import { BackSide, Color, Mesh, ShaderMaterial, SphereGeometry } from 'three';
import { pigments, skylineShader } from './festival-style.js';
import { sphereOrientation, northAt } from './sphere.js';

export function createPlanetSky(scene) {
  const stops=['skyHaze','skyMid','skyTop'].map(key=>new Color(pigments[key]));
  const evening=['nightHaze','nightMid','skyNight'].map(key=>new Color(pigments[key]));
  const keys=['uHaze','uMid','uTop'];
  const uniforms={uHaze:{value:stops[0].clone()},uMid:{value:stops[1].clone()},uTop:{value:stops[2].clone()},
    night:{value:0},horizonDrop:{value:0},chroma:{value:1}};
  const material=new ShaderMaterial({
    uniforms,side:BackSide,depthWrite:false,fog:false,
    vertexShader:`varying vec3 ray;
      void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`uniform vec3 uHaze,uMid,uTop;uniform float night,horizonDrop,chroma;varying vec3 ray;
      ${skylineShader()}
      void main(){
        vec3 r=normalize(ray);float h=r.y+horizonDrop,t=clamp(h*1.15+.02,0.,1.);
        vec3 sky=mix(uHaze,uMid,smoothstep(0.,.27,t));
        sky=mix(sky,uTop,smoothstep(.23,.86,t));
        vec3 painted=festivalHorizon(sky,atan(r.z,r.x),h,night);
        float lightness=dot(painted,vec3(.2126,.7152,.0722));
        gl_FragColor=vec4(mix(vec3(lightness),painted,chroma),1.);
      }`,
  });
  const dome=new Mesh(new SphereGeometry(260,40,24),material);
  dome.frustumCulled=false;dome.renderOrder=-100;scene.add(dome);
  return {dome,update(normal,observer,progress,heightAboveGround=0,chroma=1){
    dome.position.copy(observer);
    dome.quaternion.copy(sphereOrientation(normal,northAt(normal)));
    uniforms.night.value=progress;
    uniforms.chroma.value=chroma;
    // The distant ridge drops behind the town when the title or finale camera rises.
    uniforms.horizonDrop.value=Math.min(.5,Math.max(0,heightAboveGround-3)/132);
    keys.forEach((key,i)=>uniforms[key].value.copy(stops[i]).lerp(evening[i],progress));
  }};
}
