import * as T from '../floor-battle/vendor/three.module.min.js';

// The native park, weather and planet live on separate canvases. Work in
// premultiplied linear light and preserve coverage at all silhouettes.
const vertexShader=`
varying vec2 screen;
void main(){screen=uv;gl_Position=vec4(position.xy,0.,1.);}
`;

const resolve=`
varying vec2 screen;
uniform sampler2D radiance,depthMap;
uniform vec2 texel,axis;
uniform float nearZ,farZ,tanHalf,exposure,travel,grainTime;
uniform mat4 cameraFrame;
float depthAt(vec2 p){
  float z=textureLod(depthMap,p,0.).x;
  return nearZ/(1.-z*(1.-nearZ/farZ));
}
vec3 viewAt(vec2 p){
  return vec3((p-axis)*vec2(texel.y/texel.x,1.)*2.*tanHalf,-1.)*depthAt(p);
}
float hash(vec2 p){
  return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));
}
// Short-range ambient occlusion reconstructed from depth, in metres. Pick
// the closer neighbour on each axis so seams do not inherit the background.
float contact(vec3 p){
  vec2 u=vec2(texel.x,0.),v=vec2(0.,texel.y);
  vec3 a=viewAt(screen+u)-p,b=p-viewAt(screen-u);
  vec3 c=viewAt(screen+v)-p,d=p-viewAt(screen-v);
  vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d));
  float metre=-p.z*tanHalf*2.*texel.y;
  float r=clamp(-p.z*.034,.14,8.);
  float span=clamp(r/metre,3.,44.);
  float random=hash(gl_FragCoord.xy);
  vec2 dir=vec2(cos(random*6.283),sin(random*6.283));
  float occlusion=0.;
  for(int i=0;i<TAPS;i++){
    float f=(float(i)+random)/float(TAPS);
    vec3 delta=viewAt(screen+dir*texel*(1.6+span*f*f))-p;
    float len=max(length(delta),.00001);
    float altitude=(dot(n,delta)-metre*.34)/len;
    occlusion+=max(0.,altitude-.06)*(1.-smoothstep(r*.14,r*1.28,len));
    dir=mat2(-.7374,.6755,-.6755,-.7374)*dir;
  }
  return max(.26,1.-occlusion*(2.6/float(TAPS)));
}
// The cabin is at rest in this frame. Reproject the fixed guideway through
// its actual vertical displacement during the exposure. This naturally
// gives radial flow in roof shots and vertical flow when tracking alongside.
vec4 integrate(vec3 p,vec4 center){
  vec3 world=(cameraFrame*vec4(p,1.)).xyz;
  if(abs(world.y)<3.18 && abs(world.x)<7.54 && abs(world.z)<2.98)return center;
  vec3 up=vec3(cameraFrame[0].y,cameraFrame[1].y,cameraFrame[2].y);
  vec2 streak=(up.xy-p.xy*up.z/p.z)*travel/(-p.z*2.*tanHalf);
  streak*=min(1.,.095/max(length(streak),.00001));
  streak.x*=texel.x/texel.y;
  if(length(streak/texel)<1.1)return center;
  vec4 sum=center;
  float weight=1.;
  float jitter=hash(gl_FragCoord.yx)-.5;
  for(int j=-BLUR;j<=BLUR;j++){
    if(j==0)continue;
    float f=(float(j)+jitter)/float(BLUR);
    vec2 q=screen+streak*(f*.5);
    float w=1.-abs(f)*.47;
    // Avoid sampling through the car or from another layer of the shaft.
    w*=1.-smoothstep(.13,.52,abs(depthAt(q)/(-p.z)-1.));
    sum+=textureLod(radiance,q,0.)*w;
    weight+=w;
  }
  return sum/weight;
}
void main(){
  vec4 raw=texture2D(radiance,screen);
  if(raw.a<.001 && max(max(raw.r,raw.g),raw.b)<.001){gl_FragColor=vec4(0.);return;}
  vec3 p=viewAt(screen);
  float ao=1.;
  if(-p.z<farZ*.95){
    ao=contact(p);
    if(travel>.015)raw=integrate(p,raw);
  }
  vec3 color=max(raw.rgb,vec3(0.))/max(.05,raw.a);
  color*=exposure*ao;
  // Soft shoulder with a cool toe. Retain warm metal highlights and
  // differentiate neutral coatings instead of clipping enamel to white.
  vec3 x=color*(.74+color*1.85);
  vec3 film=x/(.92+color*1.03+color*color*1.85);
  float luma=dot(film,vec3(.2126,.7152,.0722));
  film=mix(vec3(luma),film,.86);
  film*=mix(vec3(.84,.96,1.095),vec3(1.055,1.,.93),smoothstep(.04,.72,luma));
  film+=vec3(.001,.0015,.0023);
  gl_FragColor=vec4(film,raw.a);
  #include <colorspace_fragment>
  gl_FragColor.rgb+=(hash(gl_FragCoord.xy+grainTime)-.5)*.012;
  gl_FragColor.rgb*=raw.a;
}
`;

export function createOptics(renderer,compact){
  const gl=renderer.getContext();
  const hdr=!!gl.getExtension('EXT_color_buffer_float');
  const samples=gl.getInternalformatParameter(gl.RENDERBUFFER,hdr?gl.RGBA16F:gl.RGBA8,gl.SAMPLES);
  const target=new T.WebGLRenderTarget(1,1,{
    type:hdr?T.HalfFloatType:T.UnsignedByteType,
    samples:compact?0:(samples.find(n=>n<=4)||0),
    depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType)
  });
  const uniform=value=>({value});
  const vars={radiance:uniform(target.texture),depthMap:uniform(target.depthTexture),
    texel:uniform(new T.Vector2()),axis:uniform(new T.Vector2()),cameraFrame:uniform(new T.Matrix4()),
    nearZ:uniform(0),farZ:uniform(0),exposure:uniform(1),tanHalf:uniform(0),travel:uniform(0),grainTime:uniform(0)};
  const surface=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    vertexShader,fragmentShader:resolve,defines:{TAPS:compact?7:14,BLUR:compact?6:12},uniforms:vars,
    depthWrite:false,depthTest:false,toneMapped:false
  }));
  surface.frustumCulled=false;
  const screenCamera=new T.OrthographicCamera(-1,1,1,-1,0,1);
  function begin(w,h){
    target.setSize(w,h);
    renderer.setRenderTarget(target);
    vars.texel.value.set(1/w,1/h);
  }
  function finish(camera,path,shot){
    vars.nearZ.value=camera.near;
    vars.farZ.value=camera.far;
    vars.cameraFrame.value.copy(camera.matrixWorld);
    vars.tanHalf.value=path.tanHalfFov;
    vars.axis.value.set(path.x,1-path.y);
    vars.exposure.value=renderer.toneMappingExposure;
    vars.grainTime.value=shot.reducedMotion?0:Math.floor(shot.timeSec*24)%251;
    vars.travel.value=shot.reducedMotion||shot.timeSec>19?0:shot.speedMps/48;
    renderer.setRenderTarget(null);
    renderer.render(surface,screenCamera);
  }
  return {begin,finish,dispose(){surface.geometry.dispose();surface.material.dispose();target.dispose();}};
}
