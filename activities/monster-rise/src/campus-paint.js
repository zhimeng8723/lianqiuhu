import * as T from '../assets/three.module.js';

// Draw behind opaque objects with a single triangle, no environment texture.
export function createSky(horizon){
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute([-1,-1,1,3,-1,1,-1,3,1],3));
  const material=new T.ShaderMaterial({
    uniforms:{horizon:{value:horizon}},
    depthWrite:false,toneMapped:false,
    vertexShader:`
      varying vec3 direction;
      void main(){
        direction=vec3(position.x/projectionMatrix[0][0],position.y/projectionMatrix[1][1],-1.)*mat3(viewMatrix);
        gl_Position=vec4(position,1.);
      }`,
    fragmentShader:`
      uniform vec3 horizon;
      varying vec3 direction;
      void main(){
        vec3 ray=normalize(direction);
        float altitude=max(0.,ray.y);
        float sun=max(0.,dot(ray,normalize(vec3(-.60,1.,.70))));
        vec3 sky=mix(horizon,vec3(.065,.27,.59),1.-exp(-4.*altitude));
        sky+=vec3(1.,.76,.48)*(.45*pow(sun,9.)+pow(sun,260.))*smoothstep(0.,.18,altitude);
        gl_FragColor=vec4(sky,1.);
        #include <encodings_fragment>
      }`
  });
  const sky=new T.Mesh(geometry,material);
  sky.frustumCulled=false;sky.renderOrder=10;
  return sky;
}

// Keep the park's baked lighting. Only the moving sun shadow and damage
// response are dynamic. The two building layers use the same world-space cells.
export function campusPaint(building,fracture,overlay=false) {
  return new T.ShaderMaterial({
    lights:true,fog:true,vertexColors:true,side:T.DoubleSide,toneMapped:false,
    defines:{BUILDING:Number(building),FRACTURE:Number(fracture),OVERLAY:Number(overlay)},
    uniforms:{
      ...T.UniformsUtils.merge([T.UniformsLib.lights,T.UniformsLib.fog]),
      damage:{value:new T.Vector4(0,0,0,0)},fall:{value:new T.Vector3()},
      impact:{value:new T.Vector4()},tangent:{value:new T.Vector2()}
    },
    vertexShader:`
      #include <common>
      #include <fog_pars_vertex>
      #include <shadowmap_pars_vertex>
      varying vec3 tint;
      uniform vec4 damage; // base, height, damage stage, hit flash
      uniform vec3 fall;   // direction xz, normalized collapse time
      #if FRACTURE
        uniform vec4 impact;
        uniform vec2 tangent;
        varying vec3 contact;
      #endif
      #if FRACTURE && BUILDING
        attribute vec4 section;
      #endif
      void main(){
        vec3 transformed=position;
        tint=color;
        #if FRACTURE
          vec3 delta=(position-impact.xyz)/max(.01,impact.w);
          contact=impact.w>0.?vec3(dot(delta.xz,tangent),delta.y,dot(delta.xz,vec2(-tangent.y,tangent.x))):vec3(2.);
        #endif
        #if BUILDING
          float h=position.y-damage.x;
          float t=fall.z;
          float wear=min(2.,damage.z);
          float seed=.5;
          #if FRACTURE
            if(damage.z>0.&&section.w>=0.){
              seed=section.w;
              // Throw the struck bays first, then let the wave climb the tower.
              float nearHit=1.-smoothstep(3.,19.,distance(section.xyz,impact.xyz));
              float delay=(.16*clamp((section.y-damage.x)/damage.y,0.,1.)+.10*seed)*(1.-nearHit);
              t=clamp((t-delay)/(.72-.23*nearHit),0.,1.);
              float angle=seed*6.283185;
              vec2 outDir=vec2(cos(angle),sin(angle));
              float lift=4.*t*(1.-t);
              float impulse=1.-pow(1.-t,3.);
              float twist=(seed-.5)*impulse*(2.3+nearHit);
              float s=sin(twist),c=cos(twist);
              vec3 local=position-section.xyz;
              local.xz=mat2(c,s,-s,c)*local.xz;
              local.xy=mat2(c,-s,s,c)*local.xy;
              vec2 lateral=tangent*clamp(dot(section.xz-impact.xz,tangent)*.4,-1.,1.);
              transformed.xz=section.xz+local.xz+outDir*wear*.055;
              transformed.xz+=impulse*(outDir*(.8+seed*3.1)+lateral*nearHit*5.);
              h=section.y-damage.x+local.y+lift*seed*(3.+nearHit*4.);
              tint*=1.-wear*(.04+.11*seed)+.23*s;
            }
          #endif
          float drop=smoothstep(0.,1.,t*t);
          float rubble=min(.12,(.6+seed*1.6)/damage.y);
          transformed.y=damage.x+h*mix(1.-wear*.028,rubble,drop);
          #if FRACTURE
            // Leave tilted facets at different heights instead of a flat stack.
            if(section.w>=0.){
              float slope=dot(position.xz-section.xz,vec2(.24,-.21))+.22*(position.y-section.y);
              transformed.y=max(damage.x+.03,transformed.y+drop*(slope-.55));
            }
          #endif
          transformed.xz+=fall.xy*h*(.15*sin(t*3.141593)+.035*t);
          tint*=1.-.095*wear-.28*drop;
          #if !FRACTURE
          tint+=damage.w*vec3(.58,.27,.09);
          #endif
        #endif
        vec4 worldPosition=modelMatrix*vec4(transformed,1.);
        vec3 transformedNormal=normalMatrix*vec3(0.,1.,0.);
        #include <project_vertex>
        #include <shadowmap_vertex>
        #include <fog_vertex>
      }`,
    fragmentShader:`
      #include <common>
      #include <packing>
      #include <fog_pars_fragment>
      #include <bsdfs>
      #include <lights_pars_begin>
      #include <shadowmap_pars_fragment>
      #include <shadowmask_pars_fragment>
      varying vec3 tint;
      uniform vec4 damage;
      #if FRACTURE
        varying vec3 contact;
        uniform vec3 fall;
      #endif
      void main(){
        float shade=1.-getShadowMask();
        float flash=damage.w,scar=0.,edge=0.;
        #if FRACTURE
          // Keep the same world-space chip on the native overlay and baked facade.
          float r=length(contact);
          flash*=.10+1.8*(1.-smoothstep(.06,1.3,r));
          if(r<1.&&fall.z<.5){
            float spoke=atan(contact.y,contact.x+.0001)*2.069;
            float noise=fract(sin(floor(spoke)+17.)*2367.3);
            float bend=abs(fract(r*(2.5+noise*3.)+noise)-.5);
            float gap=fract(spoke)-.28-.28*noise-.26*bend;
            float split=min(abs(gap),abs(gap-max(0.,r-.38)*(.4+noise)));
            float chip=1.-smoothstep(.23,.27,r+abs(gap)*.17-noise*.16);
            float crack=1.-smoothstep(.004,.019,split*r);
            float reach=(1.-smoothstep(.32+noise*.57,.52+noise*.48,r))*(1.-smoothstep(.14,.5,fall.z));
            scar=max(chip,crack)*reach;
            edge=(1.-smoothstep(.014,.035,split*r))*(1.-scar)*reach;
          }
        #endif
        #if OVERLAY
        // Write depth before the actors, preserving the park's color underneath.
        // The transparent canvas is composited with premultiplied alpha.
        flash*=.44;
        float coverage=max(shade*.36,max(scar*.83,edge*.57));
        gl_FragColor=vec4(vec3(1.,.53,.17)*flash+vec3(.41,.51,.55)*edge*(1.-flash),flash+(1.-flash)*coverage);
        #else
        vec3 surface=tint*(1.-scar*.88)+edge*vec3(.18,.28,.34);
        #if FRACTURE
          surface+=flash*vec3(.95,.46,.17);
        #endif
        gl_FragColor=vec4(surface*(1.-shade*vec3(.46,.39,.28)),1.);
        #include <encodings_fragment>
        #include <fog_fragment>
        #endif
      }`
  });
}

// Long walls can be just two triangles spanning an entire tower. Slice those
// faces at storey boundaries before assigning pivots. Keep each face's winding.
function sliceWalls(geometry){
  const source=geometry.attributes.position.array,colors=geometry.attributes.color.array;
  const positions=[],tints=[];
  function slice(poly,axis,index){
    if(axis===3){
      for(let k=1;k<poly.length-1;k++){
        positions.push(...poly[0],...poly[k],...poly[k+1]);
        for(let n=0;n<3;n++)tints.push(colors[index],colors[index+1],colors[index+2]);
      }
      return;
    }
    let lo=Infinity,hi=-Infinity;
    for(const v of poly){lo=Math.min(lo,v[axis]);hi=Math.max(hi,v[axis]);}
    const size=axis===1?4:6;
    if(hi-lo<=size){slice(poly,axis+1,index);return;}
    const plane=Math.round((hi+lo)*.5/size)*size;
    const lower=[],upper=[];
    for(let k=0;k<poly.length;k++){
      const a=poly[k],b=poly[(k+1)%poly.length];
      if(a[axis]<=plane)lower.push(a);
      if(a[axis]>=plane)upper.push(a);
      if((a[axis]-plane)*(b[axis]-plane)<0){
        const t=(plane-a[axis])/(b[axis]-a[axis]);
        const cut=a.map((v,i)=>v+t*(b[i]-v));
        cut[axis]=plane;lower.push(cut);upper.push(cut);
      }
    }
    slice(lower,axis,index);slice(upper,axis,index);
  }
  for(let i=0;i<source.length;i+=9){
    slice([[source[i],source[i+1],source[i+2]],[source[i+3],source[i+4],source[i+5]],
      [source[i+6],source[i+7],source[i+8]]],0,i);
  }
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geometry.setAttribute('color',new T.Uint8BufferAttribute(tints,3,true));
}

export function addSections(geometry,largeFaces) {
  if(largeFaces)sliceWalls(geometry);
  const positions=geometry.attributes.position.array;
  const sections=new Float32Array(positions.length/3*4);
  for(let i=0,j=0;i<positions.length;i+=9){
    const x=Math.floor((positions[i]+positions[i+3]+positions[i+6])/18)*6+3;
    const y=Math.floor((positions[i+1]+positions[i+4]+positions[i+7])/12)*4+2;
    const z=Math.floor((positions[i+2]+positions[i+5]+positions[i+8])/18)*6+3;
    const hash=Math.imul(x,73856093)^Math.imul(y,19349663)^Math.imul(z,83492791);
    const seed=(Math.imul(hash,2654435761)>>>0)/4294967296;
    for(let v=0;v<3;v++){
      sections[j++]=x;sections[j++]=y;sections[j++]=z;sections[j++]=seed;
    }
  }
  geometry.setAttribute('section',new T.BufferAttribute(sections,4));
}
