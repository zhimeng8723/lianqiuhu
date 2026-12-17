// Object-space procedural panels also work on the hand-built hull faces that
// have no UVs. No texture allocation, atlas seams or extra draws are required.
export function applyPanelFinish(material) {
  material.extensions={...(material.extensions||{}),derivatives:true};
  material.userData.cinematicPanels=true;
  material.customProgramCacheKey=()=> 'thunder-wing-hull-panels-v1';
  material.onBeforeCompile=shader=>{
    shader.vertexShader=shader.vertexShader.replace('#include <common>',`#include <common>
      varying vec3 vHullPosition;varying vec3 vHullNormal;`)
      .replace('#include <begin_vertex>',`#include <begin_vertex>
      vHullPosition=position;vHullNormal=normal;`);
    shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
      varying vec3 vHullPosition;varying vec3 vHullNormal;
      vec3 hullPanelSurface(vec3 p,vec3 n){
        vec3 a=abs(n);vec2 uv=a.y>a.x&&a.y>a.z?p.xz:a.x>a.z?p.zy:p.xy;
        uv*=vec2(.17,.105);uv.x+=floor(uv.y)*.23;
        vec2 cell=fract(uv),edge=min(cell,1.-cell),aa=max(fwidth(uv)*1.35,vec2(.001));
        float seam=1.-min(smoothstep(.008,.008+aa.x,edge.x),smoothstep(.008,.008+aa.y,edge.y));
        float panel=fract(sin(dot(floor(uv),vec2(12.9898,78.233)))*43758.5453);
        float rivet=1.-smoothstep(.017,.017+max(aa.x,aa.y),length(cell-vec2(.064,.075)));
        float hatch=step(.68,cell.x)*step(cell.x,.9)*step(.87,cell.y)*step(cell.y,.925);
        float brushed=sin(p.z*21.+p.x*2.)*.006/(1.+length(fwidth(p))*10.);
        float shade=(.91+panel*.12+brushed)*(1.-seam*.38)-hatch*.12+rivet*.12;
        return vec3(shade,panel*.055+seam*.14,seam*.022-rivet*.012);
      }
      vec3 hullPanelNormal(vec3 surfaceNormal,float height){
        vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);
        vec3 r1=cross(dy,surfaceNormal),r2=cross(surfaceNormal,dx);
        float determinant=dot(dx,r1);vec3 gradient=sign(determinant)*(dFdx(height)*r1+dFdy(height)*r2);
        return normalize(abs(determinant)*surfaceNormal-gradient*.16);
      }`)
      .replace('#include <color_fragment>',`#include <color_fragment>
        vec3 hullFinish=hullPanelSurface(vHullPosition,normalize(vHullNormal));diffuseColor.rgb*=hullFinish.x;`)
      .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
        roughnessFactor=clamp(roughnessFactor+hullFinish.y,.12,.95);`)
      .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
        normal=hullPanelNormal(normal,hullFinish.z);`);
  };
  return material;
}
