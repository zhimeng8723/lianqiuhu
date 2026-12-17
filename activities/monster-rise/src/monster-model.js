import * as T from '../assets/three.module.js';
import {characterPart} from './character-mesh.js';

const shadow=0x142039,hide=0x28465b,slate=0x42637a,ridge=0x59869a;
const ivory=0xffe1ac,ochre=0xb78358,ember=0xff5726;
const sides=[-1,1];

// The low, four-footed forms grow a high shoulder ridge before standing up.
const forms=[
  {hip:.47,shoulder:.57,headY:1.01,headZ:.73,headScale:1.1,crest:.26,horn:.24},
  {hip:.59,shoulder:.75,headY:1.13,headZ:.91,headScale:.98,crest:.42,horn:.42},
  {hip:.66,shoulder:.9,headY:1.24,headZ:.99,headScale:1.08,crest:.6,horn:.55},
  {hip:.98,shoulder:2.02,headY:2.76,headZ:.55,headScale:1.11,crest:.79,horn:.65}
];

function torso(m,stage,n){
  if(stage===3){
    m.loft(hide,[
      [.46,.36,.34,-.32,0,shadow],[.76,.65,.61,-.33],[1.1,.81,.76,-.26],
      [1.54,.8,.74,-.12],[1.98,.96,.78,-.03,0,slate],[2.23,.91,.69,.04],
      [2.46,.67,.55,.13],[2.72,.48,.47,.36],[2.86,.34,.38,.5,0,slate]
    ],n);
    // Sculpt a continuous throat with a recessed seam under each scute.
    const throat=[[.783,.157,.214,.154]];
    for(const [y,z,w] of [[1,.518,.356],[1.245,.665,.461],[1.49,.762,.524],[1.735,.816,.578],[1.98,.887,.65],[2.225,.92,.654],[2.47,.87,.549]]){
      throat.push([y,w,.327,z-.354,0,ochre,.13],
        [y+.045,w,.371,z-.34,0,0xe4b779,.13],
        [y+.197,w,.359,z-.323,0,ivory,.124]);
    }
    throat.push([2.792,.322,.24,.591,0,ochre]);
    m.loft(ochre,throat,n);
  }else{
    const y=forms[stage].shoulder;
    m.loft(hide,[
      [-1.19,.29,.28,y-.09],[-.96,.58,.49,y],[-.6,.74,.6,y+.07],
      [-.19,.72,.61,y+.1],[.24,.74,.64,y+.15,0,slate],[.55,.67,.61,y+.2],
      [.85,.49,.49,y+.3],[1.02,.33,.32,y+.34]
    ],n,'z');
    m.loft(ochre,[[.11,.42,.21,y-.28],[.59,.53,.28,y-.23,0,0xd8aa78],[.88,.43,.32,y-.11,0,ivory],[1.08,.25,.25,y+.12]],n,'z');
  }
}

function skull(m,stage,n){
  const baby=stage===0,h=forms[stage].horn;
  m.loft(slate,[[-.42,.21,.23,.06],[-.22,.46,.45,.05],[.04,.54,.48],
    [.26,.47,.4,-.03,0,ridge],[.39,.3,.29,-.08],[.44,.14,.15,-.1]],n);
  // Broad bridge narrows into a blunt muzzle. The lip clears the moving jaw.
  m.loft(hide,[[.14,.44,.24,.01],[.4,.39,.16,-.049,0,slate],
    [.66,.345,.137,-.063,0,slate],[.79,.29,.111,-.05],[.82,.21,.07,-.05]],n,'z');
  m.oval(0x310f22,0,-.189,.47,.363,.046,.34);
  for(const s of sides){
    m.oval(shadow,s*.18,.008,.782,.061,.039,.035,8);
    // Heavy swept brows and flared cheek shields frame the eyes.
    const brow=baby?.21:.125;
    m.plate(ridge,[[s*.085,brow,.452],[s*.39,.29,.304],[s*.56,.29,-.04],[s*.48,brow+.035,.28],[s*.26,brow-.04,.46]],
      [s*.36,brow+.087,.45],[s*.31,.15,.21]);
    m.plate(hide,[[s*.24,-.18,.37],[s*.51,.028,.21],[s*.63,.03,-.27],[s*.46,-.235,-.08]],
      [s*.56,-.102,.146],[s*.31,-.113,.11]);
    m.loft(ochre,[[.16,.176,.21,-.08,s*.345,shadow],[.28,.151,.18,-.14,s*.395],
      [.29+h*.42,.114,.14,-.14-h*.37,s*(.39+h*.2),0xeab480],
      [.29+h*.78,.062,.084,-.14-h*.76,s*(.4+h*.34),ivory],
      [.29+h,.006,.008,-.16-h*1.17,s*(.41+h*.39),0xfff3cc]],8);
    for(let j=0;j<(baby?1:4);j++){
      const z=.723-.099*j,x=s*(.193+j*.039),len=j===1?.145:.081;
      m.loft(ivory,[[-.124,.045,.046,z,x,ochre],[-.178,.04,.04,z,x],[-.165-len,.004,.004,z-.014,x+s*.005]],6);
    }
  }
}

function eyes(m,baby){
  for(const s of sides){
    if(baby){
      m.oval(shadow,s*.341,.082,.386,.124,.143,.064);
      m.oval(0xffb231,s*.337,.084,.401,.11,.127,.067);
      m.oval(0x111527,s*.32,.088,.443,.064,.102,.043);
      m.oval(0xfffdeb,s*.301,.135,.485,.026,.03,.009,6);
    }else{
      const eye=(color,y,r,z)=>m.plate(color,[[s*.176,y,.505+z],[s*.32,y+r*.67,.479+z],
        [s*.502,y+r*1.3,.295+z],[s*.413,y-r*.29,.427+z],[s*.287,y-r*.58,.5+z]],
        [s*.34,y+.007,.51+z],[s*.32,y,.351]);
      eye(0x100f1b,.058,.132,-.027);
      eye(0xffa008,.057,.082,.005);
      m.oval(0xfff6ba,s*.32,.066,.517,.029,.041,.013,6);
    }
  }
}

function lowerJaw(m,n){
  m.loft(hide,[[-.08,.26,.1,0],[.14,.389,.122,-.04],[.42,.337,.086,-.046,0,0x9e785b],
    [.565,.269,.071,-.048,0,0xffda9d],[.598,.194,.051,-.044,0,0xffda9d]],n,'z');
  m.oval(0x9a3036,0,.008,.31,.295,.047,.264);
  for(const s of sides)m.loft(ivory,[[-.052,.052,.057,.473,s*.255],[.023,.038,.039,.493,s*.267],[.117,.005,.005,.49,s*.292]],6);
}

// One fluted crystal reused along the spine. Its origin sits inside the skin,
// so the spike upgrade grows each blade outward from the same socket.
function crystal(m){
  m.loft(0x52182b,[[0,.21,.38,0],[.29,.196,.36,-.05,0,0xb71d29],
    [.65,.124,.245,-.2,0,0xff561c],[.84,.068,.135,-.34,0,0xff9e21],
    [1,.004,.006,-.59,0,0xffeda3]],6);
}
function spine(parent,x,y,z,size,tilt=0,flare=0){
  const mesh=characterPart('ember-blade',crystal,'light');
  mesh.position.set(x,y,z);
  mesh.rotation.set(tilt,0,flare);
  mesh.scale.set(size,size,size*.73);
  mesh.userData.baseScale=mesh.scale.clone();
  parent.add(mesh);
  return mesh;
}

function addCrest(body,stage){
  const {shoulder,crest}=forms[stage],spikes=[];
  const row=stage===3?
    [[1,-.9,.56,-1.1],[1.35,-.8,.82,-1],[1.73,-.73,1,-.95],
     [2.09,-.62,1.09,-.8],[2.39,-.4,.97,-.67],[2.62,-.16,.72,-.51],[2.75,.07,.49,-.35]]:
    [[shoulder+.26,-1,.63,-.68],[shoulder+.47,-.76,.88,-.55],[shoulder+.56,-.49,1,-.45],
     [shoulder+.59,-.2,1.15,-.37],[shoulder+.622,.12,1,-.29],[shoulder+.666,.403,.77,-.23],[shoulder+.669,.64,.55,-.2]];
  for(const [i,[y,z,k,tilt]] of row.entries()){
    spikes.push(spine(body,0,y,z,crest*k+.09,tilt));
    if(stage>=2&&i>0&&i<6)for(const s of sides){
      spikes.push(spine(body,s*(stage===3?.45:.38),y-.103,z+(stage===3?.13:0),crest*k*.74,tilt,-s*.86));
    }
  }
  return spikes;
}

function scales(m,stage,armour){
  const tall=stage===3,y=forms[stage].shoulder;
  const rows=tall?[[.63,2.26,-.31],[.59,1.9,-.46],[.55,1.54,-.51],[.51,1.18,-.57]]:
    [[.55,y+.41,.52],[.59,y+.377,.12],[.57,y+.32,-.28],[.51,y+.27,-.68]];
  for(const s of sides)for(const [i,[x,h,z]] of rows.entries()){
    const w=armour?.37:.29,base=armour?0x87c3d3:i%2?slate:0x4f758b;
    if(tall){
      m.plate(base,[[s*(x-w),h+.21,z-.18],[s*(x+.05),h+.29,z+.1],
        [s*(x+w),h+.02,z+.13],[s*(x+.07),h-.25,z-.13],[s*(x-.17),h-.07,z-.25]],
        [s*(x+.14),h+.04,z-(armour?.37:.28)],[s*(x-.1),h,z+.14]);
    }else{
      m.plate(base,[[s*(x-.27),h+.19,z+.17],[s*(x+.1),h+.04,z+.28],
        [s*(x+w),h-.21,z-.05],[s*(x+.07),h+.05,z-.33],[s*(x-.19),h+.19,z-.12]],
        [s*(x+.09),h+(armour?.31:.2),z],[s*(x-.16),h-.15,z]);
    }
  }
}

function tailShape(m,stage,n){
  const tall=stage===3,drop=tall?.62:.37;
  m.loft(hide,[[.36,.51,.357,0],[.02,.468,.374,0,0,slate],[-.43,.385,.329,-drop*.41,.02],
    [-.88,.264,.246,-drop*.74,.13],[-1.31,.194,.176,-drop*.95,.31,slate],
    [-1.68,.127,.118,-drop,.48],[-2.04,.084,.09,-drop*.89,.55],
    [-2.39,.01,.01,-drop*.68,.48,ember]],n,'z');
  for(const s of sides)m.plate(ember,[[.49,-drop,-1.74],[.54+s*.166,-drop*.91,-2.055],[.48,-drop*.68,-2.41],[.53,-drop*.85,-2.12]],
    [.546+s*.047,-drop*.72,-2.045],[.546+s*.047,-drop*1.08,-2.045]);
}

function limb(m,stage,s,arm,n){
  const tall=stage===3,hand=tall&&arm;
  const length=hand?1.235:arm?forms[stage].shoulder:forms[stage].hip;
  const w=arm?(tall?.363:.292):(tall?.463:.393);
  // Offset the wrist and ankle in opposite directions to form bent elbows and hocks.
  const reach=hand?.496:arm?.18:.14;
  const pawX=s*(hand?.258:.06);
  m.loft(hide,[
    [.8*w,.39*w,.42*w,0,0,slate],[.31*w,w,w,0,0,slate],
    [-length*.26,w*1.04,w*1.12,arm?-.09:.09,s*.071],
    [-length*.49,w*.82,w*.85,arm?-.13:.03,s*(hand?.245:.115),shadow],
    [-length*.67,w*.95,w*.96,arm?.025:-.06,s*(hand?.287:.145),slate],
    [-length*.88,w*.68,w*.78,reach*.78,pawX],[-length+.07,w*.57,w*.64,reach,pawX,shadow]
  ],n);
  if(hand){
    m.oval(hide,pawX,-length+.19,reach,.345,.279,.318);
    for(let j=-1;j<=1;j++){
      const x=pawX+j*.208,z=reach+(j===0?.292:.226);
      m.oval(slate,x,-length+.118,z,.139,.166,.191,8);
      m.loft(ivory,[[-length+.119,.101,.085,z+.11,x,ochre],
        [-length+.044,.098,.105,z+.162,x],[-length-.112,.065,.074,z+.211,x],
        [-length-.298,.005,.006,z+.145,x-s*.032]],8);
    }
    m.oval(hide,pawX-s*.295,-length+.215,reach+.086,.128,.19,.169);
    m.loft(ivory,[[-length+.199,.09,.106,reach+.193,pawX-s*.284],
      [-length+.074,.078,.066,reach+.276,pawX-s*.302],
      [-length-.068,.004,.005,reach+.295,pawX-s*.243]],7);
  }else paw(m,arm?.274:tall?.426:.343,length,reach,pawX);
  if(stage>=1){
    m.plate(slate,[[0,w,-.02],[s*w*.8,w*.65,.22],[s*(w+.13),-length*.28,.06],[s*w*.88,-length*.18,-.33],[0,.1,-w]],
      [s*(w+.093),.12,-.12],[0,-.18,0]);
    if(arm&&stage>=2)m.loft(ochre,[[0,.139,.119,-.18,s*w*.74,hide],[.19,.137,.14,-.28,s*w,ochre],
      [.48,.008,.009,-.49,s*(w+.209),ivory]],7);
  }
}

function paw(m,foot,length,reach,pawX){
  m.loft(shadow,[
    [-length,foot*.86,foot*1.16,reach+.08,pawX],[-length+.068,foot,foot*1.34,reach+.1,pawX],
    [-length+foot*.61,foot*.94,foot*1.15,reach+.085,pawX,hide],
    [-length+foot*.85,foot*.52,foot*.68,reach,pawX,slate]
  ],10);
  for(let j=-1;j<=1;j++){
    const x=pawX+j*foot*.59,z=reach+foot*(j===0?1.45:1.21);
    m.loft(ochre,[[z-.12,foot*.31,foot*.29,-length+.114,x],
      [z+.052,foot*.28,foot*.25,-length+.127,x,ivory],
      [z+foot*.61,foot*.116,foot*.128,-length+.085,x+j*.021,ivory],
      [z+foot*.89,.004,.005,-length+.021,x+j*.042,0xfffae0]],7,'z');
  }
}

export function createMonster(stage=0,level){
  const root=new T.Group(),body=new T.Group(),head=new T.Group(),tail=new T.Group(),jaw=new T.Group();
  const high=level==='high'||level==='ray',tall=stage===3,form=forms[stage];
  const n=high?16:10,legs=[],arms=[];
  const part=(name,draw,finish=high?'smooth':'hide')=>characterPart('monster-'+stage+'-'+n+'-'+name,draw,finish);
  root.add(body);
  body.add(part('body',m=>{torso(m,stage,n);scales(m,stage,false);}));
  const armour=part('shell',m=>scales(m,stage,true));
  armour.visible=false;
  body.add(armour,head,tail);
  head.position.set(0,form.headY,form.headZ);
  head.scale.setScalar(form.headScale);
  head.add(part('head',m=>skull(m,stage,n)),part('eyes',m=>eyes(m,stage===0),'light'),jaw);
  jaw.position.set(0,-.253,.184);
  jaw.add(part('jaw',m=>lowerJaw(m,n)));

  for(const s of sides){
    const leg=part('leg'+s,m=>limb(m,stage,s,false,n));
    leg.position.set(s*(tall?.585:.534),form.hip,tall?-.26:-.58);
    const arm=part('arm'+s,m=>limb(m,stage,s,true,n));
    arm.position.set(s*(tall?.888:.583),form.shoulder,tall?.04:.51);
    body.add(leg,arm);
    legs.push(leg);arms.push(arm);
  }

  tail.position.set(0,tall?.91:form.hip+.115,tall?-.73:-.94);
  tail.add(part('tail',m=>tailShape(m,stage,n)));
  const drop=tall?.62:.37;
  for(const [i,[x,z,h,k]] of [[0,-.24,.31,.19],[.057,-.55,.28,.5],[.13,-.86,.21,.74],[.258,-1.18,.16,.9],[.404,-1.5,.101,1],[.51,-1.79,.072,.98]].entries()){
    spine(tail,x,h-drop*k,z,(form.crest*.42+.15)*(1-i*.126),-.6);
  }
  const spikes=addCrest(body,stage);
  const baseHeight=new T.Box3().setFromObject(root,true).max.y;
  root.userData={body,head,jaw,tail,armour,legs,arms,spikes,baseHeight,stage};
  return root;
}
