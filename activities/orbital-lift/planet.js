import {altitudeMeters, ease} from "./flight.js?v=orbit-2";

// Distances in the shader are Earth radii. Using a camera-relative frame keeps
// the quadratic well conditioned even when the observer is just above the clouds.
const radiusKm = 6371;
// Approximate WGS84 position of the C1 fountain [978,758] on the campus plan.
// Two-point fit using G [764,445] and H [1110,540] tram stops. The map is
// schematic, so retain only three decimal places (roughly 100 m).
// © OpenStreetMap contributors, https://www.openstreetmap.org/copyright
// https://www.openstreetmap.org/node/12586532609
// https://www.openstreetmap.org/node/12586532608
const c1LongitudeRad = 120.977 * Math.PI / 180;
const c1LatitudeRad = 31.072 * Math.PI / 180;

// The supplied reel is 16:9 inside narrow side mattes. Follow the rolling
// horizon first, then pull the limb to the left of the passing cabin. On tall
// displays open the lens and leave space below the cabin for the full globe.
export function orbitalLens(altitudeKm, aspect, timeSec=34, yawRad=0, pitchRad=0) {
  const t = timeSec;
  const distance = 1 + Math.max(0, altitudeKm)/radiusKm;
  const narrow = 1-Math.min(1,aspect);
  const recenter = ease(56,60,t);
  const drift = .22*ease(35,38.3,t)-.535*ease(38.3,48.5,t)+.16*ease(48.5,55,t);
  const x = .5+drift*(1-recenter)*Math.min(1,.74*aspect);
  const top = .30-.03*ease(32,34,t)-.11*ease(34,38.3,t)+.25*ease(38.3,42,t)
    -.05*ease(45,48.2,t)-.26*ease(48.2,52.4,t);
  const focal = .5/Math.tan(.5) + 1.56*ease(46,56.6,t);
  const portrait = 1+(1/Math.min(1,aspect)-1)*ease(44,55,t);
  const tanHalfFov = .5*portrait/focal;
  const targetTop = top+narrow*ease(43,54,t)*.47;
  const horizonTilt = Math.asin(1/distance)-Math.atan((1-2*targetTop)*tanHalfFov);
  const tiltRad = (horizonTilt+(.007-horizonTilt)*ease(54,56,t))*(1-recenter);
  // The lens shift and tilt move the projection, never the cable's footpoint.
  // Release the globe for inspection as the cabin leaves the shot.
  const bearingRad = 1.72*(1-ease(42,59,t));
  const longitudeRad = c1LongitudeRad + recenter*yawRad;
  const latitudeRad = Math.max(-1.57,Math.min(1.57,c1LatitudeRad + recenter*pitchRad));
  return {distance, tanHalfFov, tiltRad, x, bearingRad, longitudeRad, latitudeRad};
}

// Vanishing point for the exterior cable rig. Normalized from the top left,
// with y > 1 allowed as long as the camera is looking out over the horizon.
export function orbitalCenter(timeSec,aspect,altitudeKm=altitudeMeters(timeSec)*.001) {
  const {x,tanHalfFov,tiltRad} = orbitalLens(altitudeKm,aspect,timeSec);
  return {x,y:.5+.5*Math.tan(tiltRad)/tanHalfFov};
}

// Unwind the telephoto projection onto the physical station lens. Interpolate
// the projected nadir, not the optical centre, so the globe stays pinned to
// the tether even as the focal length, roll and optical axis all change.
export function planetLens({altitudeKm,timeSec=0,yawRad=0,pitchRad=0,pose},aspect) {
  const physical=ease(52.5,55,timeSec);
  if(!pose || !physical)return {...orbitalLens(altitudeKm,aspect,timeSec,yawRad,pitchRad),
    y:.5,azimuth:0,bank:0,station:false};
  const lens={distance:1+Math.max(0,altitudeKm)/radiusKm,tanHalfFov:pose.tanHalfFov,
    tiltRad:Math.PI/2-pose.elevation,azimuth:pose.azimuth,bank:pose.bank??0,
    x:pose.x??.5,y:pose.y??.5,station:true,bearingRad:0,
    longitudeRad:c1LongitudeRad,latitudeRad:c1LatitudeRad};
  if(physical===1)return lens;
  const before=orbitalLens(altitudeKm,aspect,timeSec);
  const mix=(a,b)=>a+(b-a)*physical;
  const tiltRad=mix(before.tiltRad,lens.tiltRad),bank=lens.bank*physical;
  const tanHalfFov=mix(before.tanHalfFov,lens.tanHalfFov);
  const offset=.5*Math.tan(tiltRad)/tanHalfFov;
  return {...lens,bank,tiltRad,tanHalfFov,azimuth:lens.azimuth*physical,
    bearingRad:before.bearingRad*(1-physical),
    x:before.x+Math.sin(bank)*offset/aspect,
    y:.5+.5*Math.tan(before.tiltRad)/before.tanHalfFov-Math.cos(bank)*offset};
}

const vertex = `#version 300 es
void main() {
  gl_Position = vec4(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1., 0., 1.);
}`;

const fragment = `#version 300 es
precision highp float;
uniform vec2 resolution, orientation, bearing;
uniform float distanceR, tanHalfFov, tilt, timeSec;
uniform vec2 axis, turn, roll, cabinLook;
uniform bool station;
uniform sampler2D dayMap, nightMap, cloudsMap;
out vec4 color;

const float PI = 3.14159265;
vec3 sun;

float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
  q += dot(q, q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}

vec3 sky(vec3 ray, float pix) {
  // Sample the same direction on either side of the longitude seam.
  // Equal-area cells prevent a hot, flickering pole when the camera rolls.
  vec2 p = vec2(atan(ray.x,-ray.z)*(330./PI)+330.,ray.y*105.);
  vec2 cell = floor(p);
  cell.x=mod(cell.x,660.);
  float key = hash(cell);
  float lat=max(.18,length(ray.xz));
  float d = length((fract(p)-.15-.7*vec2(hash(cell+7.),hash(cell-12.)))*vec2(lat,1./lat));
  float sigma=max(.035,pix*72.);
  float star = exp(-pow(d/sigma,2.))*pow(key,28.);
  float spark=exp(-d*8.)*pow(key,95.);
  vec3 tint = mix(vec3(.62,.80,1.),vec3(1.,.87,.70),hash(cell+4.));
  vec3 space=vec3(.003,.006,.015)+tint*(star*.77+spark*.19)*smoothstep(40.,53.,timeSec);
  if(station){
    float chord=length(ray-sun);
    // Physical solar disc plus the lens' low-angle glare, fixed in ENU.
    space+=vec3(1.,.946,.81)*(1.-smoothstep(.00465-pix,.00465+pix,chord)
      +1.26*exp(-chord*56.)+.19*exp(-chord*8.));
  }
  return space;
}

// Look east over the delta and the East China Sea, then roll gently to north
// up. Rotating in the local tangent plane leaves the nadir (0,0,1) untouched.
vec2 lonLat(vec3 n){
  n.xy = mat2(bearing.x,-bearing.y,bearing.y,bearing.x)*n.xy;
  float c = cos(orientation.y), s = sin(orientation.y);
  float lon = atan(n.x,n.z*c-n.y*s) + orientation.x;
  float lat = asin(clamp(n.y*c+n.z*s,-1.,1.));
  return vec2(.5+.5*lon/PI,.5-lat/PI);
}

// Correct screen-space longitude derivatives at the map seam.
vec3 sampleMap(sampler2D tex, vec2 uv) {
  vec2 dx=dFdx(uv), dy=dFdy(uv);
  dx.x-=round(dx.x);
  dy.x-=round(dy.x);
  return textureGrad(tex,uv,dx,dy).rgb;
}

// Wind the satellite cloud filaments around a hazy eye over the Pacific.
// Use longitude modulo one turn so orbital inspection has no seam.
float cyclone(vec2 uv, float coverage, float fine, float detail, out float relief) {
  vec2 p = vec2(fract(uv.x-.886+.5)-.5,uv.y-.344)*vec2(5.54,3.14159);
  float r = length(p);
  float angle = 2.*log(.03+r)-.005*timeSec+.12*fine;
  vec2 spun = mat2(cos(angle),sin(angle),-sin(angle),cos(angle))*p;
  float wind = sampleMap(cloudsMap,vec2(.16,.68)+.82*spun).r;
  float bands = cos(3.*atan(spun.y,spun.x)+.7*sin(70.*r)+fine);
  // A small, partly cloud-filled eye sits inside a raised sunlit eyewall.
  // Filter the core as its diameter shrinks below the pixel footprint.
  float core = length(spun*vec2(1.13,.91))+.0016*(fine+detail-.7);
  float eye = (1.-smoothstep(.0015,.0058,core))*(1.-smoothstep(.002,.008,fwidth(r)));
  float wall = smoothstep(.002,.006,core)*(1.-smoothstep(.006,.015,core));
  float spiral = sin(5.*atan(spun.y,spun.x)+196.*r+3.*wind+fine);
  float mass = 1.-smoothstep(.024,.18,r+.028*bands-.085*wind+.05*fine);
  float storm = mass*(.84+.37*wind-.092*bands+.16*fine+.07*spiral+.12*wall);
  float influence = 1.-smoothstep(.073,.205,r);
  relief = influence*mass*(.11*wall-.06*eye+.044*spiral+.18*(wind-.34)+.08*(detail-.35));
  return mix(coverage,mix(min(storm,1.),.55+.15*fine,eye),influence);
}

vec3 surface(vec3 ray, vec3 n, float disc, float day, float light) {
  vec2 uv = lonLat(n);
  vec3 albedo = sampleMap(dayMap,uv);
  float sea = max(1.-smoothstep(.055,.16,max(albedo.g,albedo.r)),
    smoothstep(.005,.047,albedo.b-albedo.r)*(1.-smoothstep(.2,.45,albedo.g)));
  // A second intersection at 6 km yields parallax against the surface.
  vec3 cloudNormal = normalize(n+ray*(sqrt(disc)-sqrt(disc+.001884)));
  vec2 drift = vec2(.104-timeSec*.000012,0.);
  vec2 cloudUV = lonLat(cloudNormal);
  vec2 cuv = cloudUV+drift;
  vec2 fineUV = cuv*vec2(8.,5.)+.23;
  vec2 detailUV = cuv*vec2(37.,19.);
  fineUV.y = .22+.56*abs(fract(fineUV.y)-.5)*2.;
  detailUV.y = .22+.56*abs(fract(detailUV.y)-.5)*2.;
  float fine = sampleMap(cloudsMap,fineUV).r;
  float detail = sampleMap(cloudsMap,detailUV).r;
  float nearView = 1.-smoothstep(1.,1.45,distanceR);
  // Break up sharp scan boundaries in the satellite mosaic with cloud filaments.
  drift += vec2(fine-.4,detail-.4)*.002;
  vec2 weatherUV = cloudUV+drift;
  float density = sampleMap(cloudsMap,weatherUV).r;
  // Intersect the ray to the sun with the same six-kilometre cloud shell.
  // At low sun elevation the shadow has a longer baseline than at noon.
  float toCloud=sqrt(light*light+.001884)-light;
  vec2 shadowUV=lonLat(normalize(n+sun*min(toCloud,.047)))+drift;
  float shadow=sampleMap(cloudsMap,shadowUV).r;
  // The coverage product has missing polar scan wedges. Blend in a soft cap.
  float polar = smoothstep(.34,.47,abs(cloudUV.y-.5));
  density = mix(density,.73+.19*fine,polar);
  float coastal = smoothstep(1.006,1.03,distanceR)*(1.-smoothstep(1.03,1.09,distanceR));
  float coverage = smoothstep(.02,.92,density + (.51*fine+.45*detail-.03-.075*coastal)*nearView);
  float relief;
  coverage = cyclone(cloudUV,coverage,fine,detail,relief);
  vec2 lightUV=shadowUV-uv-drift;
  lightUV.x-=round(lightUV.x);
  vec2 stepUV=lightUV*(.00053/max(.00035,length(lightUV)));
  float bevel=(density-sampleMap(cloudsMap,weatherUV+stepUV).r)*(1.-polar);
  float reliefLight=.77+.19*density+.36*bevel+relief+nearView*(.20*fine+.15*detail-.13);
  vec3 weather=mix(vec3(.56,.684,.86),vec3(1.,.979,.957),smoothstep(.42,.91,reliefLight))
    *reliefLight;
  // A varying wave-slope distribution breaks up the solar reflection.
  // https://science.nasa.gov/earth/earth-observatory/the-science-of-sunglint-84333/
  float glint=max(dot(ray,reflect(sun,n)),0.);
  float roughness=clamp(.34+.46*fine+.21*detail,.24,1.);
  vec3 water=vec3(.041,.108,.188)+albedo*vec3(.22,.42,.50)
    +vec3(1.,.947,.85)*(.61*pow(glint,92./roughness)/roughness+.25*pow(glint,22.));
  vec3 terrain=mix(albedo*vec3(.97,1.,1.02),water,sea);
  float city = sampleMap(nightMap,uv).r;
  vec3 lamps = mix(vec3(1.,.57,.20),vec3(1.,.839,.57),city)*pow(city,.56)*(1.-smoothstep(-.13,.10,light));
  vec3 lit = mix(terrain*(1.-.53*shadow),weather,coverage);
  float twilight=1.-smoothstep(.0,.22,abs(light));
  vec3 sunlight=mix(vec3(1.),vec3(1.,.675,.438),twilight);
  vec3 radiance = lit*(.019+sunlight*day*(.43+.63*sqrt(max(light,0.)))) + lamps*(1.-.68*coverage);

  // Oblique paths through the atmosphere become optically thick near the limb.
  float mu = sqrt(disc);
  float depth = inversesqrt(mu*mu+.0018)-.6;
  vec3 transmission = exp(-depth*vec3(.089,.136,.231));
  vec3 haze = mix(vec3(.36,.536,.801),vec3(.75,.789,.844),smoothstep(4.,20.,depth));
  vec3 ground = radiance*transmission + haze*(1.-transmission)*(.014+.986*day);
  float air = 1.-smoothstep(1.01,1.085,distanceR);
  return mix(ground,vec3(.42,.53,.72),air*(.46-.29*coverage));
}

void main(){
  vec2 screen = (2.*gl_FragCoord.xy-resolution)/resolution.y;
  screen -= vec2((2.*axis.x-1.)*resolution.x/resolution.y,1.-2.*axis.y);
  float pass = smoothstep(40.,50.,timeSec)*(1.-smoothstep(56.,60.,timeSec));
  sun = normalize(mix(mix(vec3(-.78,.32,.55),vec3(-.96,.057,.405),pass),
    normalize(vec3(-10.,-2.,8.)),smoothstep(52.5,56.,timeSec)));
  float pix = 2.*tanHalfFov/resolution.y;
  screen=mat2(roll.x,roll.y,-roll.y,roll.x)*screen;
  vec3 ray = normalize(vec3(screen*tanHalfFov,-1.));
  float cp=cos(cabinLook.y), sp=sin(cabinLook.y);
  float cy=cos(cabinLook.x), sy=sin(cabinLook.x);
  ray.yz = mat2(cp,sp,-sp,cp)*ray.yz;
  ray.xz = mat2(cy,-sy,sy,cy)*ray.xz;
  float c = cos(tilt), s = sin(tilt);
  ray.yz = mat2(c,s,-s,c)*ray.yz;
  ray.xy = mat2(turn.x,turn.y,-turn.y,turn.x)*ray.xy;
  float impact = ray.z<0. ? distanceR*length(ray.xy) : distanceR;
  float delta = impact-1.;
  float edgePx = max(.00001, fwidth(impact));
  float disc = max(0.,1.-impact*impact);
  vec3 rgb = sky(ray,pix);
  if(delta<.18) {
    vec3 n = normalize(vec3(0.,0.,distanceR)-ray*(distanceR*ray.z+sqrt(disc)));
    float light = dot(n,sun);
    float day = smoothstep(-.095,.205,light);
    // Evaluate a grazing exponential atmosphere by altitude of closest
    // approach rather than a fixed-width screen glow. Integrate the coloured
    // rim over the pixel footprint as the camera recedes to the station.
    float heightKm=max(0.,delta)*6371.;
    float widthKm=edgePx*6371.;
    float scaleKm=8.+.23*widthKm;
    float column=exp(-heightKm/scaleKm)*min(1.,15./scaleKm);
    vec3 scatter=1.-exp(-vec3(2.8,6.6,15.7)*column);
    vec3 halo=scatter*vec3(.72,.80,.96)+vec3(.035,.093,.21)*exp(-heightKm/(2.12*scaleKm));
    float twilight=1.-smoothstep(.02,.22,abs(light));
    halo=mix(halo,vec3(.974,.376,.094),twilight*exp(-heightKm/11.));
    rgb+=halo*(.011+.989*day);
    // Faint night airglow fades below one pixel at high orbit.
    float band=exp(-pow(abs(heightKm-88.)/max(9.,widthKm),2.))*min(1.,9./widthKm);
    rgb+=vec3(.048,.128,.074)*band*(1.-day)*smoothstep(1.014,1.026,distanceR);
    if(delta<edgePx) {
      vec3 ground = surface(ray,n,disc,day,light);
      rgb = mix(ground,rgb,smoothstep(-edgePx*.55,edgePx*.55,delta));
    }
  }
  rgb *= 1.-.085*dot(screen,screen)/(1.+screen.x*screen.x);
  rgb += (hash(gl_FragCoord.xy)-.5)/255.;
  color = vec4(rgb,1.);
}`;

export function createPlanet(gl,onChange=()=>{},onError=()=>{}) {
  const program = gl.createProgram();
  const textures = [], images = [];
  let disposed = false;
  function dispose() {
    if(disposed) return;
    disposed = true;
    for(const image of images) {
      image.onload = image.onerror = null;
      image.removeAttribute("src");
    }
    for(const texture of textures) gl.deleteTexture(texture);
    gl.useProgram(null);
    gl.deleteProgram(program);
  }
  function uniform(name) { return gl.getUniformLocation(program,name); }

  function loadMap(name, fallback) {
    const texture = gl.createTexture(), unit = textures.length, target = gl.TEXTURE_2D;
    textures.push(texture);
    gl.activeTexture(gl.TEXTURE0+unit);
    gl.bindTexture(target,texture);
    gl.uniform1i(uniform(name+"Map"),unit);
    gl.texParameteri(target,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.texParameteri(target,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    gl.texImage2D(target,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([...fallback,255]));
    const image = new Image();
    images.push(image);
    image.onerror = () => onError(new Error("Unable to load orbital map " + name));
    image.onload = () => {
      if(disposed || gl.isContextLost()) return;
      let source = image;
      const limit = Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE),
        Math.max(gl.drawingBufferWidth, gl.drawingBufferHeight) <= 1024 ? 2048 : 4096);
      if(image.width > limit) {
        source = document.createElement("canvas");
        source.width = limit;
        source.height = limit/2;
        source.getContext("2d").drawImage(image,0,0,limit,limit/2);
      }
      gl.activeTexture(gl.TEXTURE0+unit);
      gl.bindTexture(target,texture);
      const format = unit ? gl.RED : gl.RGBA;
      gl.texImage2D(target,0,unit ? gl.R8 : gl.RGBA8,format,gl.UNSIGNED_BYTE,source);
      gl.generateMipmap(target);
      gl.texParameteri(target,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
      image.onload = image.onerror = null;
      image.removeAttribute("src");
      onChange();
    };
    image.src = new URL("./assets/"+name+".jpg",import.meta.url).href;
  }

  try {
    for(const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader,source);
      gl.compileShader(shader);
      gl.attachShader(program,shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS)) {
      const log = gl.getAttachedShaders(program).map(s=>gl.getShaderInfoLog(s)).join("\n");
      throw new Error(log || gl.getProgramInfoLog(program));
    }
    gl.useProgram(program);
    loadMap("day",[7,20,46]);
    loadMap("night",[0,0,0]);
    loadMap("clouds",[0,0,0]);
  } catch(error) {
    dispose();
    throw error;
  }

  const resolution = uniform("resolution"), orientation = uniform("orientation"), axis = uniform("axis");
  const turn=uniform("turn"),roll=uniform("roll"),station=uniform("station");
  const bearing = uniform("bearing"), cabinLook=uniform("cabinLook");
  const distance = uniform("distanceR"), fov = uniform("tanHalfFov"), tilt = uniform("tilt"), clock = uniform("timeSec");
  function draw(shot) {
    if(disposed || gl.isContextLost()) return;
    const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight;
    const lens = planetLens(shot,w/h);
    gl.viewport(0,0,w,h);
    gl.uniform2f(resolution,w,h);
    gl.uniform2f(orientation,lens.longitudeRad,lens.latitudeRad);
    gl.uniform2f(bearing,Math.cos(lens.bearingRad),Math.sin(lens.bearingRad));
    gl.uniform2f(axis,lens.x,lens.y);
    gl.uniform2f(turn,Math.cos(lens.azimuth),Math.sin(lens.azimuth));
    gl.uniform2f(roll,Math.cos(lens.bank),Math.sin(lens.bank));
    gl.uniform1i(station,lens.station?1:0);
    gl.uniform2f(cabinLook,shot.pose?.room?.yaw??0,shot.pose?.room?.pitch??0);
    gl.uniform1f(distance,lens.distance);
    gl.uniform1f(fov,lens.tanHalfFov);
    gl.uniform1f(tilt,lens.tiltRad);
    gl.uniform1f(clock,shot.timeSec??0);
    gl.drawArrays(gl.TRIANGLES,0,3);
  }
  return {draw,dispose};
}
