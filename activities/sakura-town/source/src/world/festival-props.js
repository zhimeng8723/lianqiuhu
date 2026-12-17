import * as THREE from 'three';
import { pigments as p } from '../festival-style.js';
import { cel, flat } from '../vendor/core/toon.js';
import { box, cyl } from '../vendor/core/util.js';

const paint = color => cel({ color, bands: 3, tint: 0x956e85, side: THREE.DoubleSide });
const vector = a => new THREE.Vector3(...a);

function stroke(group, a, b, radius, color, sides = 6) {
  const start = vector(a), delta = vector(b).sub(start);
  const rod = cyl(radius, radius, delta.length(), sides, paint(color));
  rod.position.copy(start).addScaledVector(delta,.5);
  rod.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());
  group.add(rod);
}

// Five notched petals cut from one sheet. A second sheet gives the centre a
// different pigment, so it remains legible on the lantern and the silk banner.
const petalRim=[[0,0],[-.32,.28],[-.47,.54],[-.49,.74],[-.38,.92],[-.15,.99],[0,.88],[.16,1],[.36,.94],[.47,.76],[.46,.55],[.30,.28]];
let petalSheet;
export function blossomCutout() {
  if (petalSheet) return petalSheet;
  const pts = [];
  for (let i=0;i<5;i++) {
    const angle = i * Math.PI * 2 / 5, s = Math.sin(angle), c = Math.cos(angle);
    const length=1+.055*Math.sin(i*2.4), width=1+.075*Math.cos(i*1.7);
    const at=([u,v])=>[u*width*c+v*length*s,v*length*c-u*width*s,0];
    for(let j=0;j<petalRim.length;j++)pts.push(...at([0,.39]),...at(petalRim[(j+1)%petalRim.length]),...at(petalRim[j]));
  }
  petalSheet=new THREE.BufferGeometry();
  petalSheet.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));petalSheet.computeVertexNormals();return petalSheet;
}

export function driftingPetal(){
  const positions=[],at=([x,y])=>[x*.12,(y-.5)*.17,(x*x+.14*y)*.045];
  for(let i=0;i<petalRim.length;i++)positions.push(...at([0,.39]),...at(petalRim[(i+1)%petalRim.length]),...at(petalRim[i]));
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geo.computeVertexNormals();
  return geo;
}

let throat;
export function blossomThroat(){
  if(throat)return throat;
  const points=[];
  for(let i=0;i<5;i++){
    const a=i*Math.PI*2/5,c=Math.cos(a),s=Math.sin(a);
    const at=(u,v)=>[c*u+s*v,c*v-s*u,.012];
    for(const side of [-1,1])points.push(...at(side*.012,.11),...at(side*.17,.52),...at(side*.07,.24));
    points.push(...at(-.064,.16),...at(.015,.62),...at(.055,.16));
  }
  throat=new THREE.BufferGeometry();throat.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
  throat.computeVertexNormals();return throat;
}

// A planted pocket at the foot of the cherry: low leaves, river stones and stray blooms.
export function makeFlowerBed(){
  const group=new THREE.Group(), pebble=new THREE.IcosahedronGeometry(1,0);
  function mound(x,y,z,w,h,d,angle,color){
    const mesh=new THREE.Mesh(pebble,paint(color));
    mesh.position.set(x,y,z);mesh.scale.set(w,h,d);mesh.rotation.y=angle;group.add(mesh);
  }
  for(const [i,[x,z,r]] of [[-.62,.18,.75],[.17,.23,.61],[.70,-.17,.49],[-.64,-.37,.43],[-1.09,-.16,.31]].entries()){
    mound(x,.09,z,r,.24+r*.13,r*.62,i*1.8,[p.jade,0x728565,0x87916a][i%3]);
    mound(x-.11,.17,z+.12,r*.58,.25,r*.53,i*.8,0x98a375);
  }
  mound(.43,.09,.55,.34,.19,.20,.7,0xb4a3a4);
  mound(.80,.07,.42,.23,.13,.14,1.8,0xd7c1ad);
  for(const [i,[x,y,z]] of [[-.94,.33,.14],[-.68,.38,.32],[-.54,.34,.38],[.46,.29,-.14],[.66,.35,-.11]].entries()){
    const flower=new THREE.Mesh(blossomCutout(),paint(i%2?p.blush:p.blossomLight));
    flower.position.set(x,y,z);flower.rotation.set(-1.15,.23,i*1.4);flower.scale.setScalar(.085+.021*(i%3));group.add(flower);
  }
  return group;
}

function rosette(group, x, y, z, size, face, middle) {
  const flower=new THREE.Mesh(blossomCutout(),paint(face));flower.scale.setScalar(size);flower.position.set(x,y,z);group.add(flower);
  const heart=new THREE.Mesh(new THREE.CircleGeometry(size*.20,8),paint(middle));
  heart.position.set(x,y,z+.003);group.add(heart);
}

function screens(group, draw, z) {
  for (const side of [-1,1]) {
    const face=new THREE.Group();face.position.z=z*side;face.rotation.y=side<0?Math.PI:0;
    draw(face);group.add(face);
  }
}

export function makeSilkLantern({x=0,y=0,z=0,r=.30,drop=.2,variant=0,lit=false}) {
  const g=new THREE.Group(), waist=2.02*r, sectors=8, phase=Math.PI/8;
  const profile=[[.62,0],[.97,.18],[1,.33],[1,1.66],[.96,1.83],[.62,2.02]];
  const body=new THREE.Mesh(new THREE.LatheGeometry(profile.slice().reverse().map(([w,h])=>new THREE.Vector2(w*r,-h*r)),sectors,phase),
    flat({color:lit?p.silk:0xab918a,side:THREE.DoubleSide,cache:false}));
  body.name='festivalSilk';g.add(body);g.userData.glow=body.material;
  const gilt=paint(p.gold), lacquer=paint(p.oxblood);
  for(const h of [0,waist]){
    g.add(cyl(.72*r,.72*r,.15*r,8,lacquer,0,-h,0));
    g.add(cyl(.76*r,.76*r,.055*r,8,gilt,0,-h+.033*r,0));
  }
  for(let i=0;i<sectors;i++){
    const a=phase+i*Math.PI/4, sx=Math.sin(a), sz=Math.cos(a);
    for(const [w1,h1,w2,h2] of [[.64,0,1,.29],[1,.29,1,1.68],[1,1.68,.64,2.02]])
      stroke(g,[sx*w1*r,-h1*r,sz*w1*r],[sx*w2*r,-h2*r,sz*w2*r],r*.031,p.bronze,4);
  }
  screens(g,face=>{
    if(variant%2===0)rosette(face,0,-.95*r,0,.30*r,p.lacquer,p.oxblood);
    else {
      const border=box(r*.37,r*.37,r*.018,paint(p.lacquer),0,-.96*r,0);border.rotation.z=Math.PI/4;face.add(border);
      const centre=box(.15*r,.15*r,.024*r,gilt,0,-.96*r,.012*r);face.add(centre);
    }
  },r*.931);
  g.add(cyl(.023,.023,drop,5,lacquer,0,drop/2,0));
  g.add(cyl(.05*r,.09*r,.23*r,6,gilt,0,-waist-.13*r,0));
  g.add(cyl(.085*r,.16*r,.46*r,7,paint(p.cinnabar),0,-waist-.46*r,0));
  g.position.set(x,y,z);return g;
}

// A shallow swept hip roof. Three facets across each pitch catch separate bands
// of light. The projecting corners lift together with their gold verge.
function tiledRoof(group, width, y, depth) {
  const roof=[p.ridge,p.tile,0x6b6783].map(paint), wings=[-1,-.84,-.58,0,.58,.84,1];
  const courses=[0,.34,.70,1], positions=[[],[],[]];
  const at=(u,v,side)=>[u*(width/2-(1-v)*.62),y+.70*(1-v)**1.6+.46*Math.abs(u)**5*(.37+.63*v),side*v*depth/2];
  for(const side of [-1,1]){
    for(let i=0;i<wings.length-1;i++)for(let j=0;j<3;j++){
      const a=at(wings[i],courses[j],side),b=at(wings[i+1],courses[j],side);
      const c=at(wings[i+1],courses[j+1],side),d=at(wings[i],courses[j+1],side);
      const vertices=side>0?[a,d,b,b,d,c]:[a,b,d,b,c,d];positions[j].push(...vertices.flat());
    }
    for(let i=0;i<wings.length-1;i++)stroke(group,at(wings[i],1,side),at(wings[i+1],1,side),.065,p.gold);
    for(let i=-8;i<=8;i++)for(let j=0;j<3;j++)stroke(group,at(i/8,courses[j],side),at(i/8,courses[j+1],side),.023,p.ridge,5);
  }
  for(const side of [-1,1]){
    const peak=at(side,0,1);
    positions[0].push(...peak,...at(side,1,-1),...at(side,1,1));
    for (const face of [-1,1])for(let j=0;j<3;j++)stroke(group,at(side,courses[j],face),at(side,courses[j+1],face),.052,p.gold);
  }
  for(let i=0;i<wings.length-1;i++)stroke(group,at(wings[i],0,1),at(wings[i+1],0,1),.068,p.gold);
  for(let j=0;j<3;j++){
    const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions[j],3));
    geometry.computeVertexNormals();const mesh=new THREE.Mesh(geometry,roof[j]);mesh.castShadow=true;group.add(mesh);
  }
}

export function makeFestivalGate() {
  const g=new THREE.Group(), red=paint(p.lacquer), deep=paint(p.oxblood), gold=paint(p.gold);
  for(const x of [-2.86,2.86]){
    g.add(cyl(.42,.48,.28,8,paint(p.stone),x,.14,0),cyl(.295,.37,.17,8,paint(p.bronze),x,.36,0));
    g.add(cyl(.20,.245,3.56,12,red,x,2.14,0));
    for(const h of [.52,3.05,3.49])g.add(cyl(.25,.25,.075,12,gold,x,h,0));
    for(const [w,h,d,yy,m] of [[.82,.19,.60,3.41,deep],[1.13,.14,.79,3.58,gold],[1.48,.17,.88,3.73,red]])
      g.add(box(w,h,d,m,x,yy,0));
  }
  g.add(box(6.65,.32,.43,deep,0,3.30,0),box(6.9,.11,.53,gold,0,3.49,0),box(7.05,.22,.60,red,0,3.73,0));
  g.add(box(1.78,.52,.52,gold,0,3.34,0),box(1.65,.42,.57,paint(p.jade),0,3.34,0));
  screens(g,face=>{
    rosette(face,0,3.34,0,.19,p.giltLight,p.lacquer);
    for(const side of [-1,1])for(const x of [.32,.54,.72]){
      const fret=box(.09,.09,.015,gold,side*x,3.34,.005);fret.rotation.z=Math.PI/4;face.add(fret);
    }
  },.295);
  tiledRoof(g,8.04,3.84,1.95);
  for(const [i,x] of [-2.08,2.08].entries())g.add(makeSilkLantern({x,y:2.91,r:.32,drop:.25,variant:i,lit:true}));
  return g;
}

export function makeMarketRoof() {
  const g=new THREE.Group();tiledRoof(g,7.6,0,2.4);g.scale.set(.55,.62,.85);return g;
}

// A wall scroll of red silk. Two mirrored cloud collars surround a plum blossom.
export function makeWallHanging(){
  const g=new THREE.Group(),red=paint(p.lacquer),dark=paint(p.oxblood),gold=paint(p.gold);
  g.add(box(2.16,7.55,.075,dark,0,3.8,0),box(1.96,7.35,.09,red,0,3.8,.004));
  for(const x of [-.91,.91])g.add(box(.055,7.12,.105,gold,x,3.80,0));
  for(const y of [.35,7.24])g.add(box(1.87,.055,.105,gold,0,y,0));
  for(const y of [.12,7.58])stroke(g,[-1.21,y,.035],[1.21,y,.035],.064,p.bronze);
  rosette(g,0,3.85,.068,.65,p.giltLight,p.cinnabar);
  for(const side of [-1,1])for(const mirror of [-1,1]){
    const trace=[[0,.51],[.18,.71],[.44,.77],[.66,.98],[.66,1.22],[.45,1.40],[.24,1.37],[.17,1.19],[.29,1.10],[.40,1.15]];
    const at=([x,y])=>[mirror*x,3.85+side*y,.094];
    for(let i=1;i<trace.length;i++)stroke(g,at(trace[i-1]),at(trace[i]),.042,p.giltLight,5);
  }
  for(const y of [1.04,6.56]){
    const rhomb=box(.42,.42,.025,gold,0,y,.063);rhomb.rotation.z=Math.PI/4;g.add(rhomb);
    const inner=box(.235,.235,.032,dark,0,y,.073);inner.rotation.z=Math.PI/4;g.add(inner);
  }
  return g;
}

// A woven vertical street standard, with borders on both faces and a weighted hem.
export function makeFestivalStandard() {
  const g=new THREE.Group(), wood=paint(p.oxblood), gilt=paint(p.gold);
  g.add(cyl(.12,.17,.24,8,paint(p.stone),0,.12,0),cyl(.056,.072,3.35,8,wood,0,1.90,0));
  g.add(box(1.42,.064,.076,gilt,.54,3.49,0),box(.77,1.91,.036,paint(p.lacquer),.62,2.43,0));
  for(const x of [.255,.985]){
    g.add(box(.027,1.77,.05,gilt,x,2.43,0),box(.039,.21,.046,wood,x,3.41,0));
    g.add(cyl(.018,.036,.16,5,gilt,x,1.40,0));
  }
  for(const y of [1.60,3.25])g.add(box(.72,.029,.05,gilt,.62,y,0));
  screens(g,face=>{
    rosette(face,.62,2.55,.002,.285,p.giltLight,p.lacquer);
    for(const y of [1.91,3.01]){
      const gem=box(.111,.111,.014,gilt,.62,y,.004);gem.rotation.z=Math.PI/4;face.add(gem);
    }
  },.029);
  return g;
}
