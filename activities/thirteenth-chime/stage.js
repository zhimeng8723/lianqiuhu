import * as T from '../monster-rise/assets/three.module.js';
import {TAU,group,gear,gold,light,brass,copper,dark,night,blue,teal,fire,ice,glow,seeded} from './workshop.js';

const colors=[0,0x173856,0x1e545b,0x643124,0x313265,0x174254];

function roundDeck(b,{x,z,r},col){
  b.cyl(x,-1.14,z,r*.72,1.31,dark,36,1.27);
  b.cyl(x,-.57,z,r,.17,brass,48);
  b.cyl(x,-.32,z,r*.99,.45,night,48);
  b.cyl(x,-.105,z,r,.13,gold,64);
  b.cyl(x,-.046,z,r-.09,.094,col,64);
  b.ring(x,.008,z,r*.81,.019,light,true,64);
  b.ring(x,.006,z,r*.75,.024,gold);
  const count=r>2?60:24;
  for(let i=0;i<count;i++){
    const a=i*TAU/count;
    b.box(x+r*.88*Math.sin(a),.013,z+r*.88*Math.cos(a),i%5?.034:.094,.018,r*(i%5?.074:.12),light,a,0,0,true);
    if(i%5===0)b.box(x+r*.91*Math.sin(a),-.58,z+r*.91*Math.cos(a),r*.15,.75,r*.24,brass,a);
  }
  if(r>2.5){
    for(let i=0;i<12;i++){
      const a=i*TAU/12;
      b.box(x+r*.48*Math.sin(a),.006,z+r*.48*Math.cos(a),.025,.014,r*.51,gold,a);
      b.box(x+r*.69*Math.sin(a),.017,z+r*.69*Math.cos(a),.19,.017,.19,light,a+Math.PI/4);
    }
    for(const f of [.18,.22,.68])b.ring(x,.012,z,r*f,.023,gold);
    b.cyl(x,.014,z,r*.17,.016,night,24);
    for(const a of [0,Math.PI/4])b.box(x,.03,z,r*.18,.017,r*.18,light,a);
  }
}

function deck(b,{x,z,w,d},col,bridge=false){
  b.box(x,-.44,z,w*.95,.64,d*.95,dark);
  b.box(x,-.51,z,w,.103,d,brass);
  b.box(x,-.12,z,w,.16,d,brass);
  b.box(x,-.06,z,w-.11,.05,d-.11,dark);
  const tall=d>w;
  const n=Math.ceil(Math.max(w,d)/(bridge?.48:1.18));
  for(let i=0;i<n;i++){
    const f=(i+.5)/n-.5;
    b.box(x+(tall?0:f*(w-.17)),-.041,z+(tall?f*(d-.17):0),
      (w-.17)/(tall?1:n)-.027,.082,(d-.17)/(tall?n:1)-.027,i%2?col:new T.Color(col).multiplyScalar(.86));
    if(!bridge){
      for(const s of [-1,1])b.cyl(x+(tall?s*(w*.5-.32):f*(w-.17)),.007,
        z+(tall?f*(d-.17):s*(d*.5-.32)),.041,.016,brass,8);
    }
  }
  for(const side of [-1,1]){
    b.box(x+side*(w*.5-.185),.004,z,.026,.012,d-.35,light);
    b.box(x,.004,z+side*(d*.5-.185),w-.35,.012,.026,light);
    for(const end of [-1,1]){
      b.box(x+side*(w*.5-.2),-.28,z+end*(d*.5-.2),.33,.602,.33,brass);
      b.cyl(x+side*(w*.5-.2),.04,z+end*(d*.5-.2),.082,.04,bridge?ice:light,8,1,true);
    }
    if(bridge)b.box(x+side*(tall?w*.5:0),-.116,z+side*(tall?0:d*.5),tall?.07:w,.08,tall?d:.07,ice,0,0,0,true);
  }
}

function keyPlate(shop,root,p,halo){
  const b=shop.batch(root,p.x,.05,p.z);
  const color=p.kind==='lever'?0xff8b46:p.kind==='bird'?0xf4cfff:ice;
  b.cyl(0,.024,0,.91,.098,brass,24);
  b.cyl(0,.093,0,.83,.071,dark,24);
  b.ring(0,.14,0,.82,.038,color,true);
  b.ring(0,.14,0,.66,.019,gold);
  for(let j=0;j<8;j++){
    const a=TAU*j/8;
    b.box(.92*Math.sin(a),.054,.92*Math.cos(a),.21,.118,.15,gold,a);
  }
  const base=b.build(),glyph=shop.batch(base,0,.14,0);
  if(p.kind==='lever'){
    glyph.cyl(0,.37,0,.09,.75,gold);
    for(const x of [-.18,.18]){
      const loop=shop.batch(glyph.root,x,.8,0);
      loop.ring(0,0,0,.195,.063,color,true,20);loop.build().rotation.x=Math.PI/2;
    }
  }else{
    for(const side of [-1,1]){
      if(p.kind==='bird'){
        for(let j=0;j<3;j++)glyph.box(side*.24,0,-.14+j*.13,.5-j*.095,.034,.077,color,side*.4,0,0,true);
      }else glyph.box(0,0,0,.54,.024,.54,color,side*Math.PI/4,0,0,true);
    }
    glyph.box(0,.021,0,.34,.026,.34,night,Math.PI/4);
  }
  const mark=glyph.build(),shine=glow(base,halo,0,.38,0,2.75,color);
  const on=shop.batch(base);
  on.cyl(0,.143,0,.74,.016,0x2dc899,32,1,true);
  on.ring(0,.174,0,.86,.06,0xe7ffbd,true);
  const lit=on.build();
  return (pressed,t)=>{
    lit.visible=pressed;
    base.position.y=pressed?-.052:.036;
    if(p.kind==='lever')mark.rotation.y=pressed?t*4:Math.sin(t);
    else mark.position.y=pressed?.165:.15;
    shine.material.color.set(pressed?0x42ffe1:color);
    shine.material.opacity=pressed?.97:.49+.18*Math.sin(t*3.4);
  };
}

function chime(shop,root,level,halo,caged){
  const {x,z}=level.bell;
  const b=shop.batch(root,x,0,z);
  b.cyl(0,.106,0,.88,.21,gold);
  b.cyl(0,.24,0,.75,.12,dark);
  for(const s of [-1,1]){
    b.cyl(s*.61,.88,0,.058,1.27,light,10);
    b.orb(s*.61,1.52,0,.114,fire,true);
  }
  b.box(0,1.53,0,1.42,.12,.16,brass);
  const base=b.build(true);
  let cageRoof;
  const bell=shop.batch(base,0,1.51,0);
  bell.orb(0,-.13,0,.15,light);
  bell.orb(0,-.49,0,.356,gold);
  bell.cyl(0,-.65,0,.41,.49,gold,24,.84);
  bell.ring(0,-.76,0,.403,.03,light,true);
  bell.cyl(0,-.933,0,.52,.154,gold,24,.77);
  bell.orb(0,-1.034,0,.123,fire,true);
  const hanging=bell.build(true);
  const shaft=new T.Mesh(new T.CylinderGeometry(.42,.83,3.2,32,1,true),new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,
    vertexShader:`varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 st;void main(){float a=1.-st.y;
      gl_FragColor=vec4(1.,.68,.22,a*a*(.11+.18*pow(abs(cos(st.x*25.133)),28.)));}`
  }));
  shaft.position.y=1.64;base.add(shaft);
  if(caged){
    const cage=shop.batch(base);
    for(let i=0;i<12;i++){
      const a=i*TAU/12;
      cage.cyl(.8*Math.sin(a),2.085,.8*Math.cos(a),.021,1.16,gold,6);
    }
    cage.ring(0,2.64,0,.8,.055,light);
    cage.cyl(0,2.78,0,.81,.28,teal,12,.16);
    cage.orb(0,2.96,0,.135,gold);
    cageRoof=cage.build();
  }
  const lamp=glow(base,halo,0,1.16,.35,3.65,fire);
  const ring=shop.batch(base);
  ring.ring(0,.078,0,1.01,.049,light,true);
  for(let i=0;i<12;i++){
    const a=i*TAU/12;
    ring.box(1.1*Math.sin(a),.08,1.1*Math.cos(a),.075,.05,.15,light,a,0,0,true);
  }
  const lit=ring.build();
  return (ready,t,win)=>{
    lit.visible=ready;
    shaft.visible=ready;
    shaft.rotation.y=t;
    if(cageRoof)cageRoof.position.y=Math.min(1,win*2.1)*3.6;
    lit.rotation.y=t*.88;
    lamp.material.opacity=ready?.95+.16*Math.cos(t*6):.37;
    hanging.rotation.z=win?Math.sin(win*12)*.65:ready?.17*Math.sin(t*5):0;
  };
}

function observatory(shop,parent){
  const dome=group(parent,0,-3,-7.6),r=10.5;
  const glass=new T.Mesh(new T.SphereGeometry(r,48,20,0,TAU,0,Math.PI/2),
    new T.MeshPhongMaterial({transparent:true,depthWrite:false,opacity:.17,color:0x4a85cb,
      specular:0xe4f5ff,shininess:12,side:T.DoubleSide}));
  dome.add(glass);
  dome.scale.y=.53;
  const frame=shop.batch(dome);
  for(let i=0;i<=5;i++){
    const a=i*.26;
    frame.ring(0,r*Math.sin(a),0,r*Math.cos(a),i?.048:.19,i?gold:brass,false,72);
  }
  for(let i=0;i<10;i++){
    const truss=shop.batch(dome);
    truss.ring(0,0,0,r,.064,brass,false,64);
    const hoop=truss.build();
    hoop.rotation.order='YXZ';
    hoop.rotation.set(Math.PI/2,i*Math.PI/10,0);
  }
  frame.build();
  const globe=group(parent,0,-.62,-8.6),glowBall=shop.batch(globe);
  glowBall.orb(0,0,0,1.91,0x5465d3);
  glowBall.ring(0,0,0,2.63,.11,light,true);
  glowBall.ring(0,0,0,2.97,.044,ice,true);
  for(let i=-3;i<=3;i++)glowBall.ring(0,.48*i,0,Math.sqrt(3.7-(.48*i)**2),.021,teal);
  glowBall.build();globe.rotation.z=-.35;
}

// Machinery below the playable plane is deliberately darker than safe floors.
function machinery(shop,parent,act,halo){
  const under=group(parent,0,-5,0),b=shop.batch(under),rng=seeded(act+123);
  const gears=[],orbits=[];
  const placements=[
    [-9,1,-4,3.9],[10,0,3,4.3],[-4,-1,8,3.72],[5,0,-8,3.4],
    [-10,0,4,3.4],[11,0,-5,3.15],[-4,0,-8,2.05],[4,-1,8,2.67]
  ];
  if(act!==2){
    for(const [x,y,z,r] of placements.slice(0,act===3?8:4)){
      const wheel=gear(shop,under,x,y,z,r,26,act===3?0xb26534:0x355778);
      gears.push(wheel);
      b.cyl(x,y-3.62,z,r*.119,7.1,brass,12);
    }
  }
  if(act===1||act===3||act===5){
    for(const r of [7.65,7.9,8.6,12.9])b.ring(0,.68,0,r,.083,brass,false,80);
    for(let i=0;i<60;i++){
      const a=i*TAU/60;
      b.box(Math.sin(a)*8.25,.68,Math.cos(a)*8.25,i%5?.065:.15,.073,i%5?.42:.72,gold,a);
    }
    const hand=shop.batch(under,0,1,0);
    hand.box(0,0,-2.93,.29,.1,9,brass);hand.box(0,.05,-6.98,.52,.07,.52,light,Math.PI/4);
    hand.cyl(0,0,0,.57,.36,brass);orbits.push(hand.build());
  }
  if(act===4||act===5){
    for(let i=0;i<5;i++){
      const orbit=shop.batch(under,0,-1.7,0),r=9+i*.82;
      orbit.ring(0,.1,0,r,.049,light,true,112);
      orbit.orb(r,.1,0,.48+i*.098,i%2?blue:gold);
      orbit.ring(r,.1,0,.82+i*.118,.046,ice,true,40);
      const ring=orbit.build();ring.rotation.x=i*.134;
      ring.rotation.order='YXZ';orbits.push(ring);
      ring.rotation.y=i*1.18;
    }
    b.orb(0,-2,0,3,0x426bc7);
    glow(under,halo,0,1,0,19,0x5a66ff,.6);
  }
  if(act===2||act===1){
    for(let i=0;i<27;i++){
      const x=(i%2?1:-1)*(10+rng()*11),z=rng()*34-25,r=.46+rng()*1.1,y=rng()*6-5;
      b.cyl(x,y-6,z,r,12,night,8);
      b.cyl(x,y,z,r*1.1,.21,gold,8);
      b.cyl(x,y+r*1.4,z,r*1.125,r*2.8,teal,8,.02);
      b.orb(x,y+r*2.8,z,.12,fire,true);
      b.ring(x,y-.74,z,r,.053,fire,true,18);
    }
  }
  if(act===3){
    for(const s of [-1,1])for(let j=0;j<6;j++) {
      const x=s*(10.7+j*.71);
      b.box(x,-.8,0,.51,.5,32,copper);
      b.box(x,-.49,0,.064,.12,32,fire,0,0,0,true);
    }
  }
  b.build();
  if(act===4)observatory(shop,under);
  under.traverse(obj=>{
    if(obj.material)obj.material.color.multiplyScalar(obj.material.isMeshBasicMaterial?.48:.41);
  });
  return t=>{
    gears.forEach((wheel,i)=>wheel.rotation.y=(i%2?-1:1)*.15*t);
    orbits.forEach((arm,i)=>arm.rotation.y=i*1.18-t*(i?.14:.524));
  };
}

export function createStage(scene,level,index,shop,halo){
  const root=group(scene),turn=machinery(shop,root,level.act,halo);
  const b=shop.batch(root),col=colors[level.act];
  level.platforms.forEach((p,i)=>{
    const floor=group(b.root,0,-i*.003,0);
    const mesh=shop.batch(floor);
    if(p.r)roundDeck(mesh,p,col);
    else deck(mesh,p,col);
    mesh.build(true);
  });
  const bridges=level.bridges.map(p=>{
    const bridge=shop.batch(root,p.x,0,p.z);
    deck(bridge,{...p,x:0,z:0},0x216776,true);
    for(const side of [-1,1]){
      const high=p.d>p.w;
      const count=Math.ceil(Math.max(p.w,p.d)/.55);
      for(let j=0;j<count;j++){
        const f=(j+.5)/count-.5;
        b.box(p.x+(high?side*p.w/2:p.w*f),-.24,p.z+(high?p.d*f:side*p.d/2),
          high?.035:.31,.032,high?.31:.035,ice,0,0,0,true);
      }
    }
    return bridge.build();
  });
  const rotors=level.rotors.map(p=>{
    const arm=shop.batch(root,p.x,0,p.z);
    deck(arm,{...p,x:0,z:0},teal,true);
    arm.cyl(0,-1.8,0,.44,3,brass);
    const wheel=arm.build(true);
    gear(shop,wheel,0,-.54,0,1.82,18,brass);
    return wheel;
  });
  const plates=level.plates.map(p=>keyPlate(shop,root,p,halo));
  const bell=chime(shop,root,level,halo,index===1);
  const pendulums=level.pendulums.map(p=>{
    const ball=shop.batch(root,p.x,0,p.z);
    ball.orb(0,.61,0,p.r,0xa62b20);
    ball.ring(0,.6,0,p.r,.042,0xff5837,true);
    ball.ring(0,.048,0,p.r+.09,.04,0xff5c2d,true);
    ball.orb(0,1.103,0,.155,light);
    glow(ball.root,halo,0,.79,.3,2.29,0xff2d17,.7);
    const arm=shop.batch(root,p.x,4.6,p.z);
    arm.cyl(0,-1.99,0,.039,3.98,gold,8);
    arm.orb(0,0,0,.147,brass);
    b.box(p.x,.036,p.z,2.88,.025,.035,0xff6242,0,0,0,true);
    return {arm:arm.build(),ball:ball.build()};
  });
  b.build();
  return {root,update(game,t,win,delta){
    turn(t);
    bell(game.pressed.every(Boolean),t,win);
    plates.forEach((apply,i)=>apply(game.pressed[i],t));
    bridges.forEach((node,i)=>{
      const dest=game.bridges[i]?0:-2.32;
      node.position.y+=(dest-node.position.y)*(1-Math.exp(-delta*19));
      if(game.tick===0)node.position.y=dest;
      node.scale.setScalar(Math.max(.001,1+node.position.y/2.32));
      node.visible=node.scale.x>.01;
    });
    rotors.forEach((node,i)=>node.rotation.y=game.angles[i]);
    pendulums.forEach(({arm,ball},i)=>{
      const p=game.pendulums[i],dx=p.x-arm.position.x;
      arm.rotation.z=Math.atan2(dx,3.99);
      arm.scale.y=Math.hypot(3.99,dx)/3.99;
      ball.position.x=p.x;
    });
  }};
}
