// Pigments used by the lantern game and by its baked edition in the virtual park.
export const pigments = {
  lacquer: 0xb84c39, cinnabar: 0xd06449, oxblood: 0x803d38, ink: 0x4a3742,
  gold: 0xeab25d, giltLight: 0xffdb91, bronze: 0x95643f, silk: 0xffdc94,
  tile: 0x626377, tileLip: 0x9994a2, ridge: 0x414254, jade: 0x547f70, leaf: 0x93a57a,
  plaster: 0xffe9d2, stone: 0xd5bdb2, paving: 0xf2d8be, bark: 0x694543,
  blush: 0xf9b5c2, blossomLight: 0xffeadf, blossomDeep: 0xe191a7,
  skyTop: 0xa5a8db, skyMid: 0xdacddd, skyHaze: 0xffdfc8, cloud: 0xffedd5,
  skyNight: 0x465680, nightMid: 0x857b9c, nightHaze: 0xc4a3ab,
  lake: 0x73b6be, lakeDeep: 0x518fa4,
};

// A textile is tied to a measured facade edge, above the pedestrian openings.
// Positions use the campus chart in both worlds, including the rotated D8 tower.
export function wallHangingSites({code,outline}) {
  const edges={
    D8:[[2,.26,1.70,8.6],[3,.73,1.70,8.6]],
    D14:[[2,.13,1.48,3.9],[2,.83,1.48,3.9],[5,.45,1.20,4.1]],
    D4:[[7,.76,1.55,4.6],[0,.34,1.35,4.6]], D6:[[4,.22,1.44,4.9]],
    D2:[[3,.65,1.32,3.3]], D9:[[4,.26,1.55,4.4]], D10:[[0,.40,1.43,4.0],[9,.55,1.32,4.0]],
    D11:[[7,.77,1.65,5.1],[10,.56,1.55,4.5]], D12:[[0,.30,1.36,3.5]], D1:[[3,.78,1.24,3.1]],
  }[code];
  if(!edges)return [];
  const winding=Math.sign(outline.reduce((sum,[x,z],i)=>{
    const [u,v]=outline[(i+1)%outline.length];return sum+x*v-u*z;
  },0));
  return edges.map(([i,t,scale,lift])=>{
    const [x,z]=outline[i],[u,v]=outline[(i+1)%outline.length],length=Math.hypot(u-x,v-z);
    const nx=winding*(v-z)/length,nz=winding*(x-u)/length,relief=code==='D8'?1.46:.93;
    return {x:x+(u-x)*t+nx*relief,z:z+(v-z)*t+nz*relief,nx,nz,scale,lift};
  });
}

// Both renderers receive the same pigments even though the game map has already
// baked directional light into its RGB values. Channel ratios survive that bake.
export function facadePigment(p, r, g, b, roof) {
  if (roof) return r > .68 && g > .60 && b > .52 ? p.stone : p.tile;
  if (r > g * 1.28 && r > b * 1.28) return g < r * .59 ? p.lacquer : p.cinnabar;
  if (Math.max(r, g, b) < .37) return r > b * 1.13 ? p.bronze : p.ridge;
  if (r > g * 1.10 && g > b * 1.16) return p.gold;
  return r + g + b > 1.95 ? p.plaster : p.stone;
}

// Register the painted window with its jambs and sill in the flat campus chart,
// before projecting the minigame onto its sphere or splitting the park into LODs.
export function paneCoordinates(points, nx, nz) {
  const along = points.map(([x,,z]) => x * nz - z * nx), y = points.map(p => p[1]);
  const left = Math.min(...along), sill = Math.min(...y);
  const width = Math.max(.001, Math.max(...along) - left), height = Math.max(.001, Math.max(...y) - sill);
  const sx = Math.max(1, Math.round(width / 1.7)) / width, sy = Math.max(1, Math.round(height / 3.1)) / height;
  const depth = points[0][0] * nx + points[0][2] * nz;
  const seed = (Math.abs(Math.round((left * 2 + width) * 3 + sill * 7 + depth * 2)) % 83);
  return points.map((p, i) => [(along[i] - left) * sx, (y[i] - sill) * sy, seed]);
}

// A lozenge and four stepped fret corners. Mirroring one quarter keeps the
// ornament centred on every pane, including the narrow bays on the round café.
export function windowShader(wgsl = false) {
  const scalar = wgsl ? 'let' : 'float', v2 = wgsl ? 'vec2f' : 'vec2', v3 = wgsl ? 'vec3f' : 'vec3';
  const pair = wgsl ? 'let' : v2, color = wgsl ? 'let' : v3;
  const strokes = [[0,.205,.145,.075],[.145,.075,.145,0],[.145,.075,.30,.075],
    [.30,.075,.30,.20],[.30,.20,.20,.20],[.20,.20,.20,.32],[.20,.32,.35,.32],[.35,.32,.35,.25],[.35,.25,.46,.25]];
  const distances = strokes.map(([x,y,u,v]) => 'fretLine(q,' + v2 + '(' + x.toFixed(3) + ',' + y.toFixed(3) + '),' + v2 + '(' + u.toFixed(3) + ',' + v.toFixed(3) + '))');
  return `
  ${wgsl ? 'fn fretLine(p:vec2f,a:vec2f,b:vec2f)->f32' : 'float fretLine(vec2 p,vec2 a,vec2 b)'} {
    ${pair} ab=b-a;return length(p-a-ab*clamp(dot(p-a,ab)/dot(ab,ab),0.,1.));
  }
  ${wgsl ? 'fn festivalWindow(pane:vec2f,seed:f32)->vec3f' : 'vec3 festivalWindow(vec2 pane,float seed)'} {
    ${pair} q=abs(fract(pane)-.5); ${pair} cell=floor(pane);
    ${scalar} room=fract((cell.x+seed)*.381966+(cell.y+seed)*.27639);
    ${scalar} sheen=smoothstep(.32,.39,fract(pane.y*.45-pane.x*.18+seed*.24));
    ${color} paper=mix(${v3}(.79,.53,.31),${v3}(1.,.86,.56),.25+.42*room+.26*sheen);
    ${color} glass=mix(${v3}(.14,.17,.245),${v3}(.51,.54,.60),.20+.35*fract(pane.y)+.27*sheen);
    ${scalar} warm=step(.43,room); ${color} base=mix(glass,paper,warm);
    ${pair} fw=fwidth(pane); ${scalar} aa=clamp(max(fw.x,fw.y)*.65,.003,.10);
    ${scalar} nearEnough=1.-smoothstep(.045,.17,max(fw.x,fw.y));
    ${scalar} rail=min(abs(q.y-.36),.5-max(q.x,q.y));
    ${scalar} fret=${distances.reduce((a,b) => 'min(' + a + ',' + b + ')')};
    ${scalar} line=(1.-smoothstep(.010,.015+aa,min(fret,abs(q.x-.46))))*nearEnough;
    ${color} lattice=mix(base,${v3}(.32,.117,.058),line*warm*step(.60,room)*.90);
    return mix(lattice,${v3}(.22,.115,.10),(1.-smoothstep(.016,.026+aa,rail))*min(1.,.065/aa)*.82);
  }`;
}

// Far hills and cloud banks are angular silhouettes. Both views sample the
// same drawing around their local horizon; nothing is attached to the screen.
export function skylineShader(wgsl = false) {
  const f=wgsl?'let':'float', v=wgsl?'vec3f':'vec3', c=wgsl?'let':'vec3';
  return `
  ${wgsl?'fn cloudCap(turn:f32,count:f32,phase:f32)->f32':'float cloudCap(float turn,float count,float phase)'}{
    ${f} x=2.*fract(turn*count+phase)-1.;return sqrt(max(0.,1.-x*x));
  }
  ${wgsl?'fn festivalHorizon(base:vec3f,angle:f32,h:f32,night:f32)->vec3f':'vec3 festivalHorizon(vec3 base,float angle,float h,float night)'}{
    ${f} turn=angle/6.283185+.012*sin(angle*3.)+.005*cos(angle*5.);
    ${f} mass=smoothstep(-.27,.86,sin(angle*5.+.8)+.61*cos(angle*3.-.5));
    ${f} foot=.055+.016*sin(angle*4.)+.007*cos(angle*19.);
    ${f} billow=.087*cloudCap(turn,13.,.23)+.053*cloudCap(turn,29.,.31)+.024*cloudCap(turn,54.,.65);
    ${f} rim=foot+(.018+billow)*mass;
    ${f} cloud=smoothstep(foot-.005,foot+.005,h)*(1.-smoothstep(rim-.0015,rim+.0015,h))*smoothstep(.08,.28,mass);
    ${f} shelf=foot+mass*(.022+.040*cloudCap(turn,20.,.61)+.020*cloudCap(turn,42.,.13));
    ${f} fold=smoothstep(shelf-.002,shelf+.002,h);
    ${c} cumulus=mix(${v}(.85,.63,.65),${v}(1.,.89,.74),fold);
    ${f} rimLight=smoothstep(rim-.019,rim-.005,h);
    ${c} cloudPaint=mix(cumulus,${v}(1.,.96,.83),rimLight*.69);
    ${f} sun=smoothstep(-.25,1.,cos(angle+.50))*(1.-smoothstep(.08,.40,h))*(1.-night);
    ${c} paperSky=mix(base,${v}(1.,.78,.65),sun*.26);
    ${c} air=mix(paperSky,mix(cloudPaint,cloudPaint*${v}(.48,.46,.68),night),cloud);
    ${f} farHill=.042+.051*abs(sin(angle*4.))+.015*sin(angle*9.)+.007*cos(angle*23.);
    ${f} nearHill=.012+.032*abs(cos(angle*4.+.9))+.012*sin(angle*13.);
    ${f} crag=smoothstep(.41,.44,fract(turn*10.+h*3.4+.11*sin(angle*20.)));
    ${c} farColour=mix(${v}(.52,.46,.62),${v}(.68,.54,.61),crag*.66);
    ${c} hills=mix(air,mix(farColour,${v}(.18,.19,.34),night),1.-smoothstep(farHill-.001,farHill+.001,h));
    ${c} ridge=mix(hills,mix(${v}(.34,.41,.46),${v}(.105,.17,.22),night),1.-smoothstep(nearHill-.001,nearHill+.001,h));
    ${f} grove=-.012+.010*sin(angle*6.)+.009*abs(sin(angle*29.))+.004*cos(angle*47.);
    ${c} foothill=mix(ridge,mix(${v}(.41,.46,.42),${v}(.18,.20,.26),night),1.-smoothstep(grove-.001,grove+.001,h));
    return mix(mix(${v}(.65,.59,.55),${v}(.28,.24,.31),night),foothill,smoothstep(-.082,-.006,h));
  }`;
}

// Round clay barrel tiles with a narrow highlight, an ink trough and staggered lap joints.
// Footprints are measured in metres. Narrow strokes average into the roof colour at distance.
export function tileShader(wgsl=false) {
  const f=wgsl?'let':'float', v=wgsl?'vec2f':'vec2', pair=wgsl?'let':'vec2';
  return `
  ${wgsl?'fn tileWash(chart:vec2f)->f32':'float tileWash(vec2 chart)'}{
    ${pair} uv=chart/${v}(.37,.68); ${pair} fw=fwidth(uv);
    ${f} barrel=fract(uv.x); ${f} cap=cos(6.283185*(barrel-.25));
    ${f} shadow=smoothstep(.70,.92,cos(6.283185*(barrel-.67)));
    ${f} row=fract(uv.y+fract(floor(uv.x)*.381966)*.48);
    ${f} joint=1.-smoothstep(.012,.031+min(.16,fw.y*.65),min(row,1.-row));
    return 1.+(.17*cap-.24*shadow)*(1.-smoothstep(.26,1.,fw.x))-.20*joint*(1.-smoothstep(.23,.85,fw.y));
  }`;
}

// Small sprays within the larger canopy masses. The design follows the surface
// in world space so the flowers keep their place as the camera walks around a tree.
export function blossomShader(wgsl=false) {
  const f=wgsl?'let':'float', v=wgsl?'vec2f':'vec2', c=wgsl?'vec3f':'vec3', pair=wgsl?'let':'vec2';
  const atan=wgsl?'atan2':'atan';
  return `
  ${wgsl?'fn petalDabs(uv:vec2f)->vec2f':'vec2 petalDabs(vec2 uv)'}{
    ${pair} cell=floor(uv);
    ${f} seed=fract(17.17*fract(dot(cell,${v}(.31831,.36788)))*(1.+fract(dot(cell,${v}(.75488,.56984)))));
    ${pair} q=fract(uv)-.5-.32*(fract(seed*${v}(9.71,18.33))-.5);
    ${f} angle=${atan}(q.y,q.x+.00001)+9.*seed;
    ${f} radius=length(q);
    ${f} rim=(.30+.064*cos(5.*angle)-.021*cos(10.*angle))*(.75+.36*seed);
    ${pair} fw=fwidth(uv); ${f} aa=clamp(max(fw.x,fw.y)*.6,.018,.19);
    ${f} face=(1.-smoothstep(rim-aa,rim+aa,radius))*(.34+.66*smoothstep(-.18,.12,q.y-q.x));
    ${f} throat=(1.-smoothstep(.048,.11+aa,radius))+.45*(1.-smoothstep(.01,.04+aa,abs(rim-radius)))*smoothstep(.01,.21,q.x-q.y);
    return ${v}(face,throat)*smoothstep(.07,.52,seed)*(1.-smoothstep(.22,.58,max(fw.x,fw.y)));
  }
  ${wgsl?'fn flowerWash(base:vec3f,p:vec3f)->vec3f':'vec3 flowerWash(vec3 base,vec3 p)'}{
    ${wgsl?'let':c} dx=${wgsl?'dpdx':'dFdx'}(p);
    ${wgsl?'let':c} dy=${wgsl?'dpdy':'dFdy'}(p);
    ${wgsl?'let':c} n=abs(cross(dx,dy))+${c}(.000001);
    ${wgsl?'let':c} w=n*n/max(dot(n,n),.000000000001);
    ${wgsl?'let':c} pos=p*4.9+.37*sin(p.zxy*3.6);
    ${pair} dabs=w.x*petalDabs(pos.yz)+w.y*petalDabs(pos.zx+1.7)+w.z*petalDabs(pos.xy-2.4);
    ${f} mottling=sin(6.9*p.x+2.1*sin(5.4*p.z))+sin(8.1*p.y+1.9*sin(4.5*p.x))+sin(5.8*p.z-1.1*sin(7.2*p.y));
    ${f} shade=1.-smoothstep(-.74,-.40,mottling);
    ${wgsl?'let':c} wash=base*mix(${c}(1.),${c}(.84,.55,.69),shade*.72);
    ${wgsl?'let':c} bloom=mix(wash,${c}(1.,.83,.80),dabs.x*(.22+.57*smoothstep(-1.3,.8,mottling)));
    return mix(bloom,bloom*${c}(.78,.48,.57),dabs.y*.53);
  }`;
}

export function petalShader(wgsl=false){
  const f=wgsl?'let':'float',v=wgsl?'vec3f':'vec3';
  return `${wgsl?'fn driftPetal(corner:vec3f,seed:vec3f,t:f32,eyeDelta:vec3f)->vec3f':'vec3 driftPetal(vec3 corner,vec3 seed,float t,vec3 eyeDelta)'}{
    ${f} fall=fract(seed.x+t*(.084+.046*seed.y));
    ${f} wave=seed.y*6.283185+t*(1.48+.53*seed.x);
    ${f} sway=sin(wave);
    ${f} turn=seed.x*6.283185+t*(.74+seed.y);
    ${f} tilt=.58+1.14*sway;
    ${f} edge=corner.y*sin(tilt)+corner.z*cos(tilt);
    ${wgsl?'let':v} spin=${v}(corner.x*cos(turn)-edge*sin(turn),
      corner.y*cos(tilt)-corner.z*sin(tilt),corner.x*sin(turn)+edge*cos(turn));
    ${f} size=smoothstep(0.,.07,fall)*(1.-smoothstep(.89,1.,fall));
    ${f} breeze=1.26+.62*sin(t*.57);
    ${wgsl?'let':v} drift=${v}(.76*sway+fall*breeze,
      seed.z*(1.-fall)+.09*sin(wave*2.),.58*cos(wave)+fall*(seed.x-.5)*3.6);
    ${f} d=length(eyeDelta+drift);
    return drift+spin*size*smoothstep(.65,1.85,d)*(1.-smoothstep(10.,14.,d));
  }`;
}

// Long, broken strokes sit on the reflected colour. The same ink wash also works
// on the inexpensive painted reflection used on the lantern game's small globe.
export function waterShader(wgsl=false) {
  const f=wgsl?'let':'float',v=wgsl?'vec2f':'vec2',c=wgsl?'vec3f':'vec3',pair=wgsl?'let':'vec2',color=wgsl?'let':'vec3';
  return `
  ${wgsl?'fn festivalWater(p:vec2f,planeView:vec2f,t:f32,mirror:vec3f,depth:f32,grazing:f32)->vec3f':'vec3 festivalWater(vec2 p,vec2 planeView,float t,vec3 mirror,float depth,float grazing)'}{
    ${pair} axis=${v}(p.x*.90+p.y*.43,p.y*.90-p.x*.43);
    ${pair} cell=floor(p/2.20);
    ${color} k=fract(cell.xyx*${c}(.1031,.1030,.0973));
    ${color} bits=k+dot(k,k.yzx+33.33);
    ${color} seed=fract((bits.xxy+bits.yzz)*bits.zyx);
    ${pair} offset=(fract(p/2.20)-.5-(seed.xy-.5)*.46)*2.20;
    ${pair} dir=normalize(planeView+${v}(.0,.0001));
    ${f} along=dot(offset,${v}(dir.y,-dir.x));
    ${f} taper=1.-smoothstep(.07,.28+.37*seed.x,abs(along));
    ${f} drift=sin(t*.53+seed.z*6.283+along*1.3)*.10;
    ${f} aa=max(.009,dot(fwidth(p),abs(dir))*.50);
    ${f} line=(1.-smoothstep(.016,.045+min(.23,aa),abs(dot(offset,dir)-drift)))*taper*smoothstep(.45,.77,seed.y);
    ${f} eddy=.5+.5*sin(axis.y*.28+.92*sin(axis.x*.16+t*.21));
    ${color} body=mix(${c}(.16,.47,.43),${c}(.050,.27,.34),depth)*(.93+.08*eddy);
    ${f} reflection=.21+.23*grazing+.064*eddy+.17*smoothstep(.36,.72,mirror.r-mirror.b+.34);
    ${color} lake=mix(body,mirror*${c}(.85,.95,.97),reflection);
    ${color} stroke=mix(${c}(.75,.91,.85),${c}(1.,.85,.66),smoothstep(.08,.38,mirror.r-mirror.b));
    return mix(lake,stroke,line*(1.-smoothstep(.18,.61,aa))*.75);
  }`;
}

export function pavingShader(wgsl = false) {
  const f=wgsl?'let':'float',v=wgsl?'vec2f':'vec2',q=wgsl?'let':'vec2';
  return `
  ${wgsl?'fn stoneWash(chart:vec2f)->f32':'float stoneWash(vec2 chart)'}{
    ${q} course=chart/${v}(2.05,1.08);
    ${q} uv=course+${v}(fract(floor(course.y)*.5),0.);
    ${q} edge=.5-abs(fract(uv)-.5); ${q} fw=max(fwidth(uv),${v}(.001));
    ${q} joint=(1.-smoothstep(${v}(.004),${v}(.014)+fw*.50,edge))*min(${v}(1.),.042/fw);
    ${f} stone=fract(dot(floor(uv),${v}(.381966,.618034)));
    return .94+stone*.075-.29*max(joint.x,joint.y);
  }`;
}
