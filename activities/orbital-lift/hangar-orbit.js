import {buildConvoy} from './hangar-convoy.js';
import {launchCamera,launchPose,launchSec} from './wing-flight.js';

// At station scale even the full sortie produces negligible parallax against
// Earth. Cast world rays from a fixed observer, keeping the horizon stable when
// the camera banks. The last opaque draw shades only unobstructed sky pixels.
function orbitalSky(T,linearTarget){
  const weather={value:null};
  const paint=new T.ShaderMaterial({
    uniforms:{weather,loaded:{value:false},linearTarget,drift:{value:0}},
    depthWrite:false,toneMapped:false,
    vertexShader:`
      varying vec3 sight;
      void main(){
        vec2 uvEye=(position.xy+vec2(projectionMatrix[2][0],projectionMatrix[2][1]))
                   /vec2(projectionMatrix[0][0],projectionMatrix[1][1]);
        sight=mat3(modelMatrix)*(vec3(uvEye,-1.)*mat3(viewMatrix));
        gl_Position=vec4(position.xy,1.,1.);
      }`,
    fragmentShader:`
      varying vec3 sight;
      uniform sampler2D weather;
      uniform bool loaded;
      uniform bool linearTarget;
      uniform float drift;

      float hash(vec2 p){
        vec3 q=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
        q+=dot(q,q.yzx+33.33);
        return fract((q.x+q.y)*q.z);
      }
      float starlight(vec3 ray){
        vec2 p=vec2(atan(ray.x,-ray.z)*95.493,ray.y*104.);
        vec2 cell=floor(p);
        cell.x=mod(cell.x,600.);
        vec2 offset=fract(p)-.22-.56*vec2(hash(cell+2.),hash(cell-6.));
        float r=max(.05,fwidth(p.y)*.51);
        return exp(-dot(offset,offset)/(r*r))*pow(hash(cell),17.)*.56;
      }
      vec3 planet(vec3 n,float altitude,vec3 ray,vec3 sun){
        // View over the Pacific. Remap a smaller part of the existing satellite
        // mosaic for the broken banks of clouds at the foreground of the shot.
        vec2 uv=vec2(atan(n.x,n.y),asin(n.z))*vec2(.28,.63)+vec2(.792,.29);
        vec2 storm=(uv-vec2(.826,.437))*vec2(2.,1.);
        float r=length(storm);
        float winds=1.-smoothstep(.01,.057,r);
        float a=1.75*log((.009+r)/.066)*winds;
        vec2 spun=mat2(cos(a),sin(a),-sin(a),cos(a))*storm;
        uv=spun*vec2(.5,1.)+vec2(.826,.437);
        uv.x+=drift;
        float grain=texture2D(weather,uv*21.2).r;
        float fine=texture2D(weather,uv*6.8+.23).r;
        uv+=vec2(grain-.45,fine-.5)*.002;
        float density=texture2D(weather,uv).r;
        float bank=texture2D(weather,uv+vec2(.0005,.0015)).r;
        float detail=texture2D(weather,(uv+.12*storm)*47.).r;
        float coverage=loaded?smoothstep(.18,.87,density+.41*fine+.32*grain+.26*detail-.19):.14;
        coverage=mix(coverage,(.53+.49*fine+.16*grain)*smoothstep(.001,.003,r),winds*winds);
        float relief=clamp(.39+.62*(density-bank)+.15*grain+.25*detail,.22,.84);
        float glint=max(0.,dot(reflect(ray,n),sun));
        vec3 water=vec3(.042,.105,.194)+vec3(.58,.41,.29)*pow(glint,22.);
        vec3 ocean=water*(1.-bank*.52)+.04*fine;
        vec3 ground=mix(ocean,relief*vec3(.88,.94,1.08),coverage);
        float dawn=exp(-length(ray-sun)*3.);
        ground*=vec3(.68,.74,.89)+vec3(.6,.47,.27)*dawn;
        float haze=exp(-altitude*48.);
        return mix(ground,vec3(.44,.66,.96),.038+.85*haze);
      }
      void main(){
        vec3 ray=normalize(sight);
        vec3 sun=normalize(vec3(-.05,.09,-1.));
        vec3 nadir=normalize(vec3(-.035,-.892,-.45));
        float projection=dot(nadir,ray);
        const float limb=.374;
        float height=projection-limb;
        float width=max(.0001,fwidth(height));
        vec3 color=vec3(.021,.034,.061)+starlight(ray)*vec3(.83,.9,1.);
        if(height>-width){
          float delta=max(0.,projection*projection-limb*limb);
          vec3 normal=normalize(ray*(projection-sqrt(delta))-nadir);
          vec3 earth=planet(normal,max(0.,height),ray,sun);
          color=mix(color,earth,smoothstep(-width,width,height));
        }
        float air=abs(height);
        color+=vec3(.25,.43,.68)*exp(-air*345.)+vec3(.04,.11,.21)*exp(-air*84.);
        float disc=length(ray-sun);
        float glare=1.-smoothstep(.006,.009,disc);
        glare+=1.13*exp(-disc*70.)+.76*exp(-disc*20.)+.17*exp(-disc*4.);
        vec2 delta=ray.xy-sun.xy;
        color+=vec3(1.,.692,.426)*glare;
        color+=vec3(.26,.2,.14)*exp(-abs(delta.y)*337.-disc*4.);
        color+=(hash(gl_FragCoord.xy)-.5)/255.;
        if(linearTarget)color=mix(color/12.92,pow((color+.055)/1.055,vec3(2.4)),step(vec3(.04045),color));
        gl_FragColor=vec4(color,1.);
      }`
  });
  const sky=new T.Mesh(new T.PlaneGeometry(2,2),paint);
  sky.name='Orbital sunrise';
  sky.frustumCulled=false;
  sky.renderOrder=999;
  if(typeof document!=='undefined' && document.createElementNS){
    const url=new URL('./assets/clouds.jpg',import.meta.url);
    weather.value=new T.TextureLoader().load(url.href,()=>{paint.uniforms.loaded.value=true;});
    weather.value.format=T.RedFormat;
    weather.value.wrapS=weather.value.wrapT=T.RepeatWrapping;
  }
  return sky;
}

export function buildOrbit(T,scene){
  const linearTarget={value:false};
  const sky=orbitalSky(T,linearTarget),fleet=new T.Group();
  scene.add(sky,fleet);
  const update=buildConvoy(T,fleet,linearTarget);
  return {sky,fleet,linearTarget,update,dispose(){sky.material.uniforms.weather.value?.dispose();}};
}

// The game uses a floating origin, with -Z along the last leg of the sortie.
// Build with the game's own Three version and keep the same sky and fleet clock.
export function combatOrbit(T,scene,berth,deckSec){
  const orbit=buildOrbit(T,scene),{sky,fleet}=orbit;
  const pose=launchPose(launchSec,berth),shot=launchCamera(launchSec,berth,pose);
  const origin=new T.Vector3(...shot.eye).negate().applyAxisAngle(new T.Vector3(0,1,0),-pose.yawRad);
  origin.add(new T.Vector3(0,3.4,9));
  fleet.rotation.y=-pose.yawRad;
  sky.rotation.y=pose.yawRad;
  let elapsed=0,travel=0;
  function update(dt,speed){
    elapsed+=dt;
    travel+=dt*speed;
    fleet.position.copy(origin);
    fleet.position.z+=travel*.825;
    sky.material.uniforms.drift.value=travel*.0000016;
    orbit.update(deckSec+launchSec+elapsed,launchSec+elapsed);
  }
  return {
    setQuality(q){orbit.linearTarget.value=q!=='low';},
    setSector(n){
      if(n!==1)return;
      elapsed=travel=0;
      update(0,0);
    },
    update,
    dispose(){
      scene.remove(sky,fleet);
      const assets=new Set();
      for(const mesh of [sky,...fleet.children]){
        assets.add(mesh.geometry);assets.add(mesh.material);
        if(mesh.isInstancedMesh)assets.add(mesh);
      }
      for(const asset of assets)asset.dispose?.();
      orbit.dispose();
    }
  };
}
