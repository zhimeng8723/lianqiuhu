import * as T from '../monster-rise/assets/three.module.js';
import {AMMO,FRAG,MED,PACK,HELMET,SMOKE,VEST} from './loot.js';

const graphite=0x293741, steel=0x677c84, cream=0xf4e9d4, amber=0xeebe61;

function beveledBox(bevel=.08) {
  const half=.5-bevel;
  const shape=new T.Shape();
  shape.moveTo(-half,-half);
  shape.lineTo(half,-half);
  shape.lineTo(half,half);
  shape.lineTo(-half,half);
  shape.closePath();
  return new T.ExtrudeGeometry(shape,{depth:half*2,bevelThickness:bevel,bevelSize:bevel,bevelSegments:1})
    .translate(0,0,-half);
}

export function bake(parts,alignToGround=true) {
  const count=parts.reduce((sum,[shape])=>sum+(shape.index?.count ?? shape.attributes.position.count),0);
  const positions=new Float32Array(count*3), normals=new Float32Array(count*3), colors=new Float32Array(count*3);
  const pose=new T.Object3D(), paint=new T.Color();
  let offset=0;
  for(const [shape,hex,x,y,z,width,height,depth,rx=0,rz=0] of parts) {
    pose.position.set(x,y,z); pose.scale.set(width,height,depth); pose.rotation.set(rx,0,rz);
    pose.updateMatrix();
    const geometry=shape.index?shape.toNonIndexed():shape.clone();
    geometry.applyMatrix4(pose.matrix);
    positions.set(geometry.attributes.position.array,offset);
    normals.set(geometry.attributes.normal.array,offset);
    paint.setHex(hex).convertSRGBToLinear();
    const end=offset+geometry.attributes.position.count*3;
    for(;offset<end;offset+=3) paint.toArray(colors,offset);
    geometry.dispose();
  }
  const geometry=new T.BufferGeometry()
    .setAttribute('position',new T.BufferAttribute(positions,3))
    .setAttribute('normal',new T.BufferAttribute(normals,3))
    .setAttribute('color',new T.BufferAttribute(colors,3));
  if(alignToGround) {
    geometry.computeBoundingBox();
    geometry.translate(0,-geometry.boundingBox.min.y,0);
  }
  return geometry;
}

const medicalKitHinge=[0,.253,-.174];

function medicalKitParts(edge,box) {
  return [
    [
      [edge,0xbb563f,0,.09,0,.59,.18,.39],
      [edge,0xbb563f,-.264,.205,0,.062,.09,.38],
      [edge,0xbb563f,.264,.205,0,.062,.09,.38],
      [edge,0xbb563f,0,.205,-.164,.56,.09,.062],
      [edge,0xbb563f,0,.205,.164,.56,.09,.062],
      [edge,graphite,0,.095,.195,.42,.045,.025],
      [edge,0x933c32,0,.174,.206,.2,.058,.036],
      [box,cream,0,.17,.227,.11,.017,.012],
    ],
    [
      [edge,0xf18465,0,.287,.007,.57,.073,.38],
      [edge,cream,0,.335,.006,.255,.028,.24],
      [box,0xc64b39,0,.351,.006,.057,.011,.165],
      [box,0xc64b39,0,.352,.006,.165,.011,.057],
    ],
  ];
}

export function createMedicalKitGeometries() {
  const edge=beveledBox(), box=new T.BoxGeometry();
  const [base,lid]=medicalKitParts(edge,box).map(parts=>bake(parts,false));
  const [x,y,z]=medicalKitHinge;
  lid.translate(-x,-y,-z);
  edge.dispose(); box.dispose();
  return {base,lid,hinge:medicalKitHinge};
}

export function groundWeaponGeometry(source) {
  const geometry=source.clone().rotateZ(Math.PI/2).rotateX(-.08).scale(1.15,1.15,1.15);
  geometry.computeBoundingBox();
  const center=geometry.boundingBox.getCenter(new T.Vector3());
  return geometry.translate(-center.x,-geometry.boundingBox.min.y,-center.z);
}

export function createLootModels() {
  const edge=beveledBox(), fabric=beveledBox(.19), box=new T.BoxGeometry();
  const dome=new T.SphereGeometry(.5,12,6,0,Math.PI*2,0,Math.PI/2);
  const brim=new T.CylinderGeometry(.48,.5,1,12);
  const supplies=[];

  supplies[AMMO]=bake([
    [edge,0x7a806f,0,.11,0,.60,.22,.37], [edge,graphite,0,.24,0,.64,.09,.39],
    [box,cream,0,.286,0,.33,.012,.17], [box,graphite,0,.293,0,.26,.012,.045],
    [edge,amber,-.21,.17,.19,.082,.083,.045], [edge,amber,.21,.17,.19,.082,.083,.045],
    [edge,steel,0,.16,.21,.17,.047,.06],
  ]);
  supplies[MED]=bake(medicalKitParts(edge,box).flat());
  supplies[PACK]=bake([
    [fabric,0x645e87,0,.285,-.022,.48,.562,.368,-.14], [fabric,0x9e91bd,0,.421,.07,.455,.263,.273,-.12],
    [fabric,0x786b99,0,.184,.168,.37,.25,.164,-.10], [edge,graphite,0,.237,.241,.315,.029,.037],
    [edge,graphite,0,.6,-.027,.171,.031,.057], [fabric,0x8c82a2,0,.095,-.018,.465,.13,.39],
    [edge,amber,.116,.209,.259,.061,.031,.02],
    ...[-1,1].flatMap(side=>[
      [fabric,graphite,side*.139,.284,-.192,.065,.45,.092,.04,side*.12],
      [edge,graphite,side*.065,.568,-.026,.036,.072,.053],
      [fabric,0x82739a,side*.217,.167,.033,.095,.18,.203,-.08],
      [box,steel,side*.148,.158,-.233,.086,.058,.018],
    ]),
  ]);
  supplies[HELMET]=bake([
    [dome,0x859995,0,.14,0,.54,.47,.56], [brim,graphite,0,.12,.012,.56,.097,.60],
    [edge,0x506b70,0,.163,.267,.40,.087,.09], [edge,0x8ea8aa,0,.182,.315,.32,.031,.017],
    [edge,graphite,0,.071,.044,.38,.137,.39],
    ...[-1,1].flatMap(side=>[
      [edge,steel,side*.246,.12,.015,.069,.121,.14], [box,amber,side*.284,.137,.02,.009,.04,.055],
    ]),
  ]);
  supplies[VEST]=bake([
    [edge,graphite,0,.254,0,.51,.46,.225], [edge,0x4d777a,0,.28,.104,.46,.363,.102],
    [edge,0x60888a,0,.305,-.12,.43,.331,.084], [edge,cream,0,.392,.156,.143,.054,.018],
    [edge,steel,0,.108,.011,.55,.084,.25],
    ...[-1,1].flatMap(side=>[
      [edge,0x527d80,side*.187,.459,-.016,.142,.247,.226,0,side*.19],
      [edge,graphite,side*.175,.505,.093,.071,.108,.043,0,side*.17],
      [edge,0x40555d,side*.112,.213,.163,.195,.163,.103],
      [box,steel,side*.112,.25,.218,.151,.024,.013],
    ]),
  ]);
  supplies[FRAG]=bake([
    [new T.SphereGeometry(.5,10,8),0x4f6346,0,.17,0,.28,.32,.28],
    [brim,graphite,0,.35,0,.13,.08,.13],
    [box,amber,0,.37,.05,.04,.16,.05],
    [box,steel,.05,.40,0,.07,.07,.02],
  ]);
  supplies[SMOKE]=bake([
    [brim,0x6e858c,0,.20,0,.20,.38,.20],
    [brim,0x9ad4d6,0,.22,0,.21,.10,.21],
    [brim,graphite,0,.40,0,.15,.05,.15],
    [box,amber,.05,.42,0,.06,.05,.02],
  ]);

  const death=bake([
    [edge,0x34505b,0,.214,0,1.13,.428,.73], [edge,0x58727b,0,.438,0,1.18,.13,.78],
    [edge,graphite,0,.363,0,1.159,.064,.757], [edge,steel,0,.509,0,1.07,.024,.62],
    [edge,graphite,0,.233,.391,.269,.086,.054], [box,cream,0,.529,-.014,.225,.026,.12],
    ...[-1,1].flatMap(side=>[
      [edge,amber,side*.342,.355,.387,.111,.13,.044],
      [edge,graphite,side*.527,.073,0,.13,.146,.77],
      [edge,steel,side*.572,.42,0,.092,.113,.79],
    ]),
  ]);

  const airdrop=bake([
    [edge,0xa53f34,0,.685,0,2.17,1.25,1.66], [edge,0xeb7554,0,1.319,0,2.24,.302,1.72],
    [edge,graphite,0,1.182,0,2.23,.105,1.71], [edge,steel,0,.125,0,2.26,.25,1.77],
    [edge,0x7a3430,0,.66,.834,1.53,.72,.045], [edge,cream,0,.787,.867,.68,.28,.041],
    [box,0xb44c39,0,.79,.89,.415,.077,.015],
    [edge,0x7a3430,0,.66,-.834,1.53,.72,.045], [edge,cream,0,.787,-.866,.68,.28,.041],
    [box,0xb44c39,0,.79,-.89,.415,.077,.015],
    ...[-1,1].flatMap(side=>[
      [edge,0xe2c5a3,side*.689,1.485,0,.19,.06,1.731],
      [edge,steel,side*1.052,.706,0,.158,1.37,1.713],
      [edge,graphite,side*.787,.092,0,.37,.184,1.81],
      [box,amber,side*.689,1.154,.871,.155,.194,.047],
      [box,amber,side*.689,1.154,-.871,.155,.194,.047],
    ]),
  ]);
  for(const primitive of [edge,fabric,box,dome,brim]) primitive.dispose();
  return {supplies,death,airdrop};
}
