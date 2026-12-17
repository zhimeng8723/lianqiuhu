import {ease} from './flight.js?v=drive-1';
import {orbitalLens} from './planet.js?v=deck-1';
import {ridePose} from './tracking.js?v=drive-1';

// The park remains a live 3D view until every ray is obscured. Keep the
// fog lens locked to the same pose through the entire climb from the base.
export function cloudLens(shot,aspect){
  const t=shot.timeSec;
  const orbit=orbitalLens(shot.altitudeKm,aspect,t);
  const camera=shot.pose??ridePose(shot,aspect);
  const blend=ease(27,32,t);
  const pullBack=ease(19,23,t);
  return {
    pitchRad:-camera.elevation*(1-blend)+(orbit.tiltRad-Math.PI/2)*blend,
    yawRad:(camera.azimuth-.51)*(1-blend),
    eye:camera.eye,
    shiftX:(2*camera.x-1)*(1-blend),
    shiftY:(1-2*camera.y)*(1-blend),
    bankRad:camera.bank*(1-blend),
    tanHalfFov:camera.tanHalfFov*(1-pullBack)+orbit.tanHalfFov*pullBack
  };
}

// Sample the volume at absolute height so a seek, pause or slower display
// cannot change its phase. The shutter spans 1/48 s of the compressed climb.
export function cloudMotion({altitudeKm:h,timeSec:t,speedMps=0,accelerationMps2=0,reducedMotion}){
  const speed=Math.max(0,speedMps);
  const ice=ease(8.3,9.7,h)*(1-ease(10,11.7,h));
  const bank=ease(9,11.5,t)*(1-ease(5.2,6.95,h));
  const acceleration=Math.max(0,accelerationMps2);
  const flow=speed/(speed+110);
  const shear=flow*(.62+.38*acceleration/(acceleration+95));
  const distanceKm=Math.min(.08,speed/48000);
  const opacity=bank*(.12+.21*flow)+ice*.115;
  return {distanceKm,shear,opacity:opacity*(reducedMotion ? .26 : 1)};
}

export function cloudTransition(timeSec){
  return {
    enter:ease(9,12.3,timeSec),
    cover:ease(17.1,19,timeSec),
    upper:ease(18.7,21.7,timeSec)
  };
}

// Local tangent frame in kilometres: +Y up, +Z towards the morning limb.
// Palette reference: NASA, "Sunset from the International Space Station"
// https://science.nasa.gov/earth/earth-observatory/sunset-from-the-international-space-station-44267/
// Weather is procedural. No imagery, network requests or per-frame texture uploads.
const vertex = `#version 300 es
out vec2 screen;
void main(){
  screen=vec2(gl_VertexID==1 ? 3.0 : -1.0,gl_VertexID==2 ? 3.0 : -1.0);
  gl_Position=vec4(screen,0.,1.);
}`;

const fragment = `#version 300 es
precision highp float;
precision highp sampler3D;
in vec2 screen;
out vec4 pixel;
uniform sampler3D field;
uniform vec4 flight;
uniform vec3 lens,transition,eye,motion;
uniform vec2 shift;
const float R=6371.;
float alt,day,space,dawn;
vec3 sun;
float sat(float v){return clamp(v,0.,1.);}
float hash(vec2 p){
  vec3 q=fract(p.xyx*vec3(.1031,.103,.0973));
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
float n(vec3 p){return textureLod(field,p,0.).r;}
// Detached fragments are sampled in the tower frame. With an inclined
// camera the very same parcel sweeps down the glass, then recedes beneath
// the car as the shot turns towards the ground. Integrate the vertical
// travel during the shutter to keep high-speed wisps from popping.
float scud(vec3 offset,vec3 travel,float scaleKm,float seed){
  vec3 p=eye+vec3(.009,0.,-.006)*flight.y+offset;
  p.y+=alt;
  float aboveBase=smoothstep(.04,.15,p.y);
  p/=scaleKm;
  float bend=n(p.zxy*.24+seed)-.5;
  p.y+=.37*bend+.13*p.x;
  p.x+=.24*bend;
  vec3 frequency=vec3(.43,.62,.48);
  vec3 q=p*frequency;
  vec3 blur=frequency*travel*(.35*motion.x/scaleKm);
  float body=.5*(n(q-blur)+n(q+blur));
  float erosion=n(q.yzx*2.58+seed)-.5;
  float detail=1.-smoothstep(.001,.05,dot(blur,blur));
  return aboveBase*smoothstep(.46,.78,body+.22*erosion*detail+.24*bend);
}
vec4 throughMist(vec4 background,vec3 ray){
  if(motion.z<=0.)return background;
  vec3 up=vec3(0.,1.,0.);
  float overhead=smoothstep(.35,.69,-ray.y);
  // The nearest filaments leave the shutter in less than a frame above
  // the cloud deck. Keep the broad, slower-moving ice wisps at that height.
  float nearWeight=1.-smoothstep(.005,.024,motion.x);
  float density=0.;
  if(overhead<1.){
    float nearBank=nearWeight>0.?scud(ray*.058,up,.058,.63)*nearWeight:0.;
    float middle=scud(ray*.21,up,.21,.24);
    density=.93*nearBank+.77*middle;
  }
  if(overhead>0.){
    // As the view tips down, crossfade between fixed horizontal slices.
    // The same slice changes from near to far at each 96 m boundary.
    // Its projected size shrinks with the true distance to the camera.
    vec3 slope=ray/(-ray.y);
    float phase=fract((alt+eye.y)/.096);
    float distanceKm=.096*(1.+phase);
    float lower=scud(slope*(distanceKm+.096),up+slope,.128,.37);
    float upper=scud(slope*distanceKm,up+slope,.128,.37);
    density=mix(density,1.22*mix(lower,upper,smoothstep(0.,1.,phase)),overhead);
  }
  float farBank=scud(ray*.69,up,.69,.81);
  density+=.63*farBank;
  float edge=smoothstep(.12,.94,length(screen));
  float thickness=motion.z*density*(.57+.52*edge+.22*motion.y);
  float coverage=1.-exp(-thickness);
  // Light falling through the upper bank gets warmer towards the crest.
  // Modulate the transmitted scene too, so gaps briefly reveal the base.
  float sunward=max(0.,dot(ray,vec3(-.53,.29,.79)));
  vec3 light=mix(vec3(.53,.67,.84),vec3(.99,.90,.77),dawn);
  light*=.7+.29*(1.-farBank)+.18*sunward*sunward+.12*motion.y;
  background.rgb*=1.-.37*motion.z*farBank;
  return mix(background,vec4(light,1.),coverage);
}
// Neighbouring rays integrate different depths, distributed evenly across
// the spatial reconstruction filter. No random advance when paused.
float rayOffset(){
  vec2 pixel=floor(gl_FragCoord.xy);
  vec2 parity=mod(pixel,2.);
  float stratum=2.*abs(parity.x-parity.y)+parity.y;
  return .25*(stratum+hash(pixel));
}
float depression(float h){return sqrt(h*(h+2.*R))/(h+R);}
vec3 atmosphere(vec3 d,float limb,float glare){
  float y=max(0.,limb);
  float thickness=mix(.21,.044,space);
  vec3 zenith=mix(vec3(.026,.069,.117),vec3(.066,.153,.365),dawn);
  zenith=mix(zenith,vec3(.004,.009,.022),space);
  vec3 blue=mix(vec3(.097,.219,.307),vec3(.24,.485,.823),dawn);
  vec3 low=mix(vec3(.36,.387,.429),vec3(.845,.905,.955),dawn);
  float east=pow(max(0.,dot(normalize(d.xz+1e-6),normalize(sun.xz))),9.);
  low=mix(low,vec3(1.17,.508,.216),east*(1.-day)*mix(.13,.89,dawn));
  vec3 sky=mix(zenith,blue,exp(-y/thickness));
  sky=mix(sky,low,exp(-y*3.1/thickness));
  // Warm lower troposphere, thin white band and blue stratosphere.
  sky+=vec3(.41,.189,.101)*east*exp(-abs(limb)*12./thickness)*dawn*(1.-.75*day);
  sky+=mix(vec3(.53,.30,.13),vec3(.21,.32,.52),day)*glare;
  float sd=length(d-sun);
  // Solar disk, aureole and the thinner forward scattering lobe.
  sky+=vec3(1.,.75,.44)*dawn*(1.8*exp(-sd*62.)+2.*(1.-smoothstep(.004,.0058,sd)));
  sky+=vec3(.63,.32,.121)*dawn*(1.-.86*day)*exp(-sd*16.);
  sky+=vec3(.25,.12,.04)*exp(-abs(d.y-sun.y)*330.-sd*8.)*dawn;
  // Match the orbit pass by tangent altitude, independent of screen size.
  // https://science.nasa.gov/image-article/apod-2010-june-23-sunset-from-the-international-space-station/
  if(space>0.){
    float downward=min(0.,d.y);
    float heightKm=max(0.,(R+alt)*sqrt(max(0.,1.-downward*downward))-R);
    float column=exp(-heightKm/8.);
    vec3 air=vec3(.72,.80,.96)*(1.-exp(-vec3(2.8,6.6,15.7)*column))
      +vec3(.035,.093,.21)*exp(-heightKm/17.);
    sky=mix(sky,air+vec3(.003,.006,.015),space*smoothstep(26.,59.,alt)*(1.-smoothstep(-.02,.34,d.y)));
  }
  // Reorient into the orbital camera frame so stars keep their positions.
  vec2 star=vec2(atan(d.x,-d.y),asin(clamp(d.z,-1.,1.)))*105.;
  vec2 cell=floor(star);
  float point=length(fract(star)-.15-.7*vec2(hash(cell+7.),hash(cell-12.)));
  vec3 tint=mix(vec3(.62,.80,1.),vec3(1.,.87,.70),hash(cell+4.));
  sky+=tint*exp(-point*point*44.)*pow(hash(cell),32.)*smoothstep(75.,130.,alt)*smoothstep(.03,.18,y);
  return sky;
}
// Wind-sheared ice streaks above the convective deck.
float cirrus(vec3 d){
  float b=d.y*(R+alt),delta=b*b-(alt-10.)*(2.*R+alt+10.);
  if(delta<=0.)return 0.;
  float t=-b+sign(10.-alt)*sqrt(delta);
  if(t<0. || t>370.)return 0.;
  vec2 p=t*d.xz+vec2(.038,0.)*flight.y;
  p=mat2(.42,-.82,.82,.42)*p;
  p.y+=3.2*n(vec3(.011*p,.4));
  // Perspective alone stretches a high-altitude view. Restrict the strongest
  // wind shear to the few seconds around the traversal of the ice layer.
  float shear=1.-smoothstep(13.,28.,alt);
  float density=.51*n(vec3(p*vec2(.012-.006*shear,.04),.03))
    +.34*n(vec3(p*vec2(.068-.047*shear,.155),.29))+.15*n(vec3(p*.32,.72));
  return smoothstep(.44,.79,density)*smoothstep(.06,.46,abs(d.y))
    *smoothstep(0.,2.,t)*(1.-smoothstep(70.,370.,t));
}
// Near-field extinction is integrated along the camera ray to the base
// altitude. Clear gaps transmit the actual buildings beneath this canvas.
vec4 lowMist(vec3 d){
  if(transition.x<=0.)return vec4(0.);
  float cameraHeight=alt+eye.y;
  float span=min(2.65,cameraHeight/max(.001,-d.y));
  float jitter=rayOffset();
  float stepKm=span/22.;
  // A break in the lower deck frames the park during the overhead shot.
  float clearing=smoothstep(12.5,13.5,flight.y)*(1.-smoothstep(16.3,17.1,flight.y));
  vec3 light=vec3(0.);
  float visibility=1.;
  vec3 wind=vec3(.011,0.,-.008)*flight.y;
  float dawnLift=smoothstep(.26,2.2,alt);
  vec3 night=mix(vec3(.044,.115,.172),vec3(.205,.256,.36),dawnLift);
  for(int i=0;i<22;i++){
    float distanceKm=(float(i)+fract(jitter+float(i)*.618034))*stepKm;
    vec3 p=wind+eye+distanceKm*d;
    p.y+=alt;
    float plume=n(p*vec3(.33,.47,.32))*.51+n(p.zxy*.69)*.29+n(p*1.63)*.20;
    float bank=smoothstep(.33,.69,plume);
    float base=smoothstep(.057,.29,p.y);
    float height=smoothstep(.71,1.92,p.y);
    float edge=smoothstep(.11,.48,length(p.xz-wind.xz));
    float mass=base*(bank*bank*(1.31+edge*3.65+height*3.1)+height*height*3.1);
    float alpha=1.-exp(-mass*stepKm*(1.-.36*clearing));
    float skylight=smoothstep(.06,.66,1.-n((p+vec3(-.15,.17,.08))*vec3(.33,.47,.32)));
    vec3 scatter=night+vec3(.209,.226,.24)*(.19+.81*bank)*(.43+.58*height)*(.47+.86*skylight);
    light+=visibility*alpha*scatter;
    visibility*=1.-alpha;
    if(visibility<.01)break;
  }
  // Prefer the nearby campus to distant landscape. Only the far edge of
  // the finite park is lost to aerial perspective before entering the bank.
  float groundRange=span*length(d.xz);
  float grain=n(vec3(d.x,d.y+alt*3.6,d.z)*.29);
  float horizon=smoothstep(.135,.46,groundRange/(1.+.65*clearing)+(grain-.5)*.19)
               *smoothstep(.047,.225,alt);
  float veil=max(horizon,transition.y);
  light+=visibility*veil*night;
  // Resolve wind-driven filaments close to the observer even in optically
  // thick mist, where the direct beam vanishes in the first few samples.
  light*=1.+(grain-.5)*smoothstep(.18,.83,alt);
  return vec4(light,1.-visibility*(1.-veil))*transition.x;
}

// Signed distance through a broken stratocumulus deck with taller detached turrets.
float cloudEnvelope(vec3 p){
  float belt=n(vec3(p.xz*.009,.31));
  float body=n(p*vec3(.032,.043,.032));
  float localBank=1.-smoothstep(1.,7.8,length(p.xz));
  float top=mix(2.15+3.9*smoothstep(.38,.79,belt),5.85+.49*body,localBank);
  float profile=min((p.y-1.98)*2.7,(top-p.y)*.83);
  float towers=min(profile,.17)+(body-.5)*1.68+(belt-.5)*1.7+localBank*.44;
  // The lower mist remains visible from above as a thin, broken blanket
  // between the taller cumulus clouds as the camera leaves the storm.
  float mist=.19-abs(p.y-1.65)*1.15+(body-.5)*1.43+(belt-.5)*.38;
  return max(towers,mist*(1.-space)-.68*space);
}
float cloud(vec3 p){
  float shape=cloudEnvelope(p);
  if(shape<-.28)return 0.;
  float detail=n(p.zxy*.131);
  return sat((shape+.54*(detail-.5)+.18*(n(p*.527)-.5))*2.7);
}
// Intersect the spherical cloud shell analytically; do not march through empty space.
vec2 shell(float dy){
  if(alt<.7 && dy< -depression(alt))return vec2(0.);
  float b=dy*(R+alt);
  float outer=b*b-(alt-8.)*(2.*R+alt+8.);
  if(outer<0.)return vec2(0.);
  float inner=b*b-(alt-.7)*(2.*R+alt+.7);
  float root=sqrt(outer);
  float start=max(0.,-b-root),end=-b+root;
  if(inner>0.){
    if(alt<.7)start=max(0.,-b+sqrt(inner));
    else if(b<0.)end=min(end,-b-sqrt(inner));
  }
  return vec2(start,min(end,start+84.));
}
vec3 weather(vec3 d,vec3 background,float glare,vec3 haze){
  vec2 bounds=shell(d.y);
  if(bounds.y<=bounds.x)return background;
  float jitter=rayOffset();
  // Concentrate samples near the window while breaking through the cloud
  // top. Short paths through the layer revert to a uniform step.
  float bias=.89*(1.-smoothstep(5.,25.,bounds.x))*smoothstep(7.,43.,bounds.y-bounds.x);
  float stride=1./mix(56.,36.,smoothstep(16.,35.,alt));
  float transmit=1.;
  vec3 light=vec3(0.);
  vec3 shade=mix(vec3(.038,.075,.136),vec3(.215,.295,.467),dawn);
  vec3 lit=mix(vec3(.29,.155,.143),vec3(1.08,.78,.57),dawn);
  lit=mix(lit,vec3(1.03,1.05,1.09),day);
  vec3 wind=vec3(.022,0.,-.007)*flight.y;
  vec3 toLight=normalize(sun+vec3(0.,.24,0.));
  float phase=pow(max(0.,dot(d,sun)),12.);
  // Finite forward lobe for sunlight scattered by water droplets, most
  // apparent in the thin, back-lit edges of the convective towers.
  float forward=.059*inversesqrt(pow(max(.067,1.55-1.48*dot(d,sun)),3.));
  for(int i=0;i<56;i++){
    float u=float(i)*stride;
    if(u>=1.)break;
    float width=min(1.-u,stride);
    float stepKm=(bounds.y-bounds.x)*width*(1.+bias*(3.*u*(u+width)+width*width-1.));
    float t=mix(bounds.x,bounds.y,mix(u,u*u*u,bias))+stepKm*fract(jitter+float(i)*.618034);
    vec3 p=t*d+wind;
    p.y+=alt+dot(p.xz,p.xz)/((R+alt)*2.);
    float mass=cloud(p);
    if(mass<=.001){
      // Suspended droplets pick up light between towers. Integrate this
      // slower-varying component sparsely in the narrow forward cone.
      if(phase>.1 && p.y>2. && (i&3)==0){
        float openSky=1.-smoothstep(-.12,.41,cloudEnvelope(p+toLight*2.1));
        light+=transmit*lit*(.032*stepKm*phase*openSky*exp(-.067*t));
      }
      continue;
    }
    float alpha=1.-exp(-mass*stepKm*mix(3.6,1.23,space));
    // Near-field erosion shapes the rim. Lower frequencies cast long
    // shadows across the next bank without a second full volume march.
    float shadow=.74*cloud(p+toLight*.24)
                +sat(cloudEnvelope(p+toLight*.89)*2.7)
                +sat(cloudEnvelope(p+toLight*2.65)*2.7)*1.32;
    float direct=exp(-shadow*1.86);
    float diffuse=exp(-shadow*.55);
    float scatter=.068+.218*diffuse+direct*(.61+(.25*phase+.36*forward)*(1.-.76*mass));
    float top=smoothstep(1.1,6.,p.y);
    vec3 rgb=shade*(.44+.54*top)+lit*scatter*(.3+.72*top+.35*glare);
    rgb+=vec3(.16,.094,.046)*phase*exp(-shadow*.68)*(1.-day)*mass*dawn;
    rgb=mix(rgb,haze,1.-exp(-t*mix(.016-.009*day,.0017,space)));
    light+=transmit*alpha*rgb;
    transmit*=1.-alpha;
    if(transmit<.012)break;
  }
  return light+transmit*background;
}
void main(){
  alt=max(.001,flight.x);
  dawn=smoothstep(.55,6.9,alt);
  day=smoothstep(5.,55.,alt);
  space=smoothstep(14.,76.,alt);
  // The district axes differ by 0.51 rad from the orbital north-up frame.
  float pitch=flight.w,yaw=flight.z+.51,bank=lens.z;
  vec3 d=normalize(vec3((screen-shift)*vec2(lens.x,1.)*lens.y,1.));
  d.xy=mat2(cos(bank),sin(bank),-sin(bank),cos(bank))*d.xy;
  d.yz=mat2(cos(pitch),-sin(pitch),sin(pitch),cos(pitch))*d.yz;
  // Convert Three's backward camera Z to the forward Z used by this pass.
  vec3 nearby=d;
  nearby.xz=mat2(cos(yaw),sin(yaw),-sin(yaw),cos(yaw))*nearby.xz;
  vec4 nearClouds=transition.z<1.?lowMist(nearby):vec4(0.);
  if(transition.z<=0.){
    pixel=throughMist(nearClouds,nearby);
    return;
  }
  d.xz=mat2(cos(yaw),-sin(yaw),sin(yaw),cos(yaw))*d.xz;
  sun=normalize(vec3(.116,-.031+.061*dawn+.23*day,1.));
  float limb=d.y+depression(alt);
  float glare=(.08+.92*dawn)*exp(-length(sun-d)*7.);
  vec3 sky=atmosphere(d,limb,glare);
  vec3 haze=mix(vec3(.073,.16,.218),vec3(.539,.686,.883),dawn);
  haze+=vec3(.48,.134,-.192)*dawn*(1.-day)*pow(max(0.,dot(sun,d)),11.);
  haze=mix(haze,vec3(.487,.583,.787),space);
  // Above the storm, only distant atmospheric scattering is visible
  // through gaps in the main cloud layer. Geographic detail comes from orbit.
  vec3 blueHaze=mix(vec3(.185,.263,.357),vec3(.243,.342,.492),space);
  vec3 bg=mix(sky,mix(haze,blueHaze,smoothstep(.06,.71,-limb)),smoothstep(0.,.025,-limb));
  // Scattering towards the tangent lies behind nearby cloud banks.
  bg=mix(bg,haze,(1.-smoothstep(.0,.064,abs(limb)))*(.84-.77*dawn));
  if(alt<10.)bg=mix(bg,vec3(1.,.922,.86),cirrus(d)*dawn*.48);
  vec3 rgb=weather(d,bg,glare,haze);
  if(alt>=10.)rgb=mix(rgb,vec3(.98,.987,1.),cirrus(d)*(.30-.24*smoothstep(13.,32.,alt)));
  rgb=mix(rgb,vec3(.76,.82,.92),space*exp(-abs(limb)*112.));
  // Nearby mist scatters skylight around the window. Tracking it in world
  // space, rather than animating an opacity mask, keeps it moving on ascent.
  float inside=smoothstep(1.58,2.12,alt)*(1.-smoothstep(4.6,6.85,alt));
  if(inside>0.){
    vec3 p=vec3(d.x,d.y+alt*2.6,d.z);
    float wisp=.57*n(.184*p)+.27*n(.389*p)+.16*n(.92*p);
    // The overcast sky still fills the camera-facing side of the car.
    // Use the same cool-to-warm ramp as the cabin's local fog pass.
    vec3 diffuse=mix(vec3(.367,.486,.622),vec3(.81,.854,.911),dawn);
    diffuse*=.54+.77*wisp+.13*d.y;
    diffuse+=vec3(.65,.345,.161)*dawn*pow(max(0.,dot(d,sun)),5.)*(1.12-wisp);
    rgb=mix(rgb,diffuse,inside*(.51+.39*wisp));
  }
  rgb+=mix(vec3(.168,.089,.045),vec3(.023,.033,.064),day)*glare;
  // Soft highlight shoulder keeps the sunlit edge from clipping to white.
  vec3 excess=max(rgb-.81,0.);
  rgb=min(rgb,.81)+.19*(1.-exp(-excess/.19));
  rgb*=1.-.051*dot(screen,screen);
  rgb+=(hash(gl_FragCoord.xy)-.5)*.009;
  pixel=throughMist(mix(nearClouds,vec4(rgb,1.),transition.z),nearby);
}`;

// A separable 5-tap tent in one pass using bilinear texture filtering. Integrates
// the interleaved ray offsets locally without ghosting fast-moving cloud banks.
const resolve = `#version 300 es
precision highp float;
in vec2 screen;
out vec4 pixel;
uniform sampler2D source;
uniform float altitude;
void main(){
  vec2 uv=.5+.5*screen;
  vec2 d=1.25/vec2(textureSize(source,0));
  // Blur premultiplied light and coverage together to preserve soft edges.
  vec4 base=texture(source,uv);
  vec4 blur=base*4.;
  blur+=2.*(texture(source,uv+vec2(d.x,0.))+texture(source,uv-vec2(d.x,0.))
           +texture(source,uv+vec2(0.,d.y))+texture(source,uv-vec2(0.,d.y)));
  blur+=texture(source,uv+d)+texture(source,uv-d)
       +texture(source,uv+vec2(d.x,-d.y))+texture(source,uv+vec2(-d.x,d.y));
  vec4 combined=mix(base,blur/16.,.61+.39*smoothstep(1.,2.5,altitude));
  pixel=vec4(combined.rgb/max(combined.a,.0001),combined.a);
}`;

// Bake a periodic 64^3 fractal into one filterable channel. Sub-octaves cost
// nothing inside the ray loop, and a repeat visit reuses the same 256 KiB.
let noise;
function noiseVolume(){
  if(noise)return noise;
  const size=64, values=new Float32Array(size**3);
  let seed=34673;
  for(let period=8;period<=size;period*=2){
    const points=new Float32Array(period**3);
    for(let i=0;i<points.length;i++){
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      points[i]=seed/4294967296-.5;
    }
    const coord=i=>Math.floor(i*period/size);
    const next=i=>(i+1)%period;
    const weight=i=>{const t=i*period/size%1;return t*t*(3-2*t);};
    const blend=(a,b,t)=>a+(b-a)*t;
    const gain=186*Math.pow(8/period,.72);
    let index=0;
    for(let z=0;z<size;z++)for(let y=0;y<size;y++){
      const z0=coord(z),y0=coord(y);
      const a=(z0*period+y0)*period,b=(z0*period+next(y0))*period;
      const c=(next(z0)*period+y0)*period,d=(next(z0)*period+next(y0))*period;
      const v=weight(y),w=weight(z);
      for(let x=0;x<size;x++){
        const l=coord(x),r=next(l),u=weight(x);
        const lo=blend(blend(points[a+l],points[a+r],u),blend(points[b+l],points[b+r],u),v);
        const hi=blend(blend(points[c+l],points[c+r],u),blend(points[d+l],points[d+r],u),v);
        values[index++]+=gain*blend(lo,hi,w);
      }
    }
  }
  noise=Uint8Array.from(values,v=>Math.max(0,Math.min(255,128+v)));
  return noise;
}

export function createClouds(gl){
  const program=gl.createProgram(), filter=gl.createProgram();
  const texture=gl.createTexture(), color=gl.createTexture(), framebuffer=gl.createFramebuffer();
  let width=0,height=0;
  function dispose(){
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    gl.useProgram(null);
    gl.deleteFramebuffer(framebuffer);
    gl.deleteTexture(color);
    gl.deleteTexture(texture);
    gl.deleteProgram(filter);
    gl.deleteProgram(program);
  }
  function compile(program,fragment){
    for(const [kind,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
      const shader=gl.createShader(kind);
      gl.shaderSource(shader,source);
      gl.compileShader(shader);
      gl.attachShader(program,shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
  }
  try{
    compile(program,fragment);
    compile(filter,resolve);
    gl.bindTexture(gl.TEXTURE_2D,color);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.bindTexture(gl.TEXTURE_3D,texture);
    gl.texParameteri(gl.TEXTURE_3D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    gl.texImage3D(gl.TEXTURE_3D,0,gl.R8,64,64,64,0,gl.RED,gl.UNSIGNED_BYTE,noiseVolume());
    for(const pass of [program,filter]){
      if(!gl.getProgramParameter(pass,gl.LINK_STATUS)){
        const errors=gl.getAttachedShaders(pass).map(s=>gl.getShaderInfoLog(s));
        throw new Error(errors.join('\n')+gl.getProgramInfoLog(pass));
      }
    }
  }catch(error){
    dispose();
    throw error;
  }
  const flight=gl.getUniformLocation(program,"flight");
  const transition=gl.getUniformLocation(program,"transition");
  const eye=gl.getUniformLocation(program,"eye");
  const lens=gl.getUniformLocation(program,"lens");
  const shift=gl.getUniformLocation(program,"shift");
  const motion=gl.getUniformLocation(program,"motion");
  const altitude=gl.getUniformLocation(filter,"altitude");
  function draw(shot){
    const {drawingBufferWidth:w,drawingBufferHeight:h}=gl;
    if(!w || !h)return;
    const {altitudeKm,timeSec}=shot;
    const {yawRad,pitchRad,bankRad,tanHalfFov,shiftX,shiftY,eye:[x,y,z]}=cloudLens(shot,w/h);
    gl.bindFramebuffer(gl.FRAMEBUFFER,framebuffer);
    gl.bindTexture(gl.TEXTURE_2D,color);
    if(width!==w || height!==h){
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
      gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,color,0);
      width=w;
      height=h;
    }
    gl.viewport(0,0,w,h);
    gl.useProgram(program);
    gl.bindTexture(gl.TEXTURE_3D,texture);
    gl.uniform4f(flight,altitudeKm,timeSec,yawRad,pitchRad);
    const {enter,cover,upper}=cloudTransition(timeSec);
    gl.uniform3f(transition,enter,cover,upper);
    gl.uniform3f(eye,.001*x,.001*(y+6.2),-.001*z);
    gl.uniform3f(lens,w/h,tanHalfFov,bankRad);
    gl.uniform2f(shift,shiftX,shiftY);
    const {distanceKm,shear,opacity}=cloudMotion(shot);
    gl.uniform3f(motion,distanceKm,shear,opacity);
    gl.drawArrays(gl.TRIANGLES,0,3);
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    gl.useProgram(filter);
    gl.uniform1f(altitude,altitudeKm);
    gl.drawArrays(gl.TRIANGLES,0,3);
  }
  return {draw,dispose};
}
