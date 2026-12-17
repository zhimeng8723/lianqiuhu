// ASTRA 63 · 局部坐标 -Z 朝前，车轮中心 y=.34，轴距 2.10 m。
// 静态版供园区和其他车手使用。主车把部件号写进材质高位，顶点着色器负责悬架和转动。
const ink = 0x101929, rubber = 0x191c22, white = 0xf4f4ef, aqua = 0x00dfc6;
const vermilion = 0xff4614, amber = 0xffae21, silver = 0xb7cad4;
const lacquer = 47, carbon = 48, alloy = 14, glow = 7;
const sides = [-1,1];

function fairing(m, rows, tint) {
  let previous;
  for (const [z,x,w,bottom,top] of rows) {
    const r = Math.min(.07,w*.28,(top-bottom)*.38);
    const ring = [[-w+r,bottom],[w-r,bottom],[w,bottom+r],[w*.93,top-r],
      [w*.8,top],[0,top+r*.22],[-w*.8,top],[-w*.93,top-r],[-w,bottom+r]]
      .map(([u,y]) => [x+u,y,z]);
    for(let i=0;i<ring.length;i++) {
      const j=(i+1)%ring.length;
      if(previous) m.quad(previous[i],previous[j],ring[j],ring[i],tint,lacquer);
      else m.tri([x,(bottom+top)/2,z],ring[j],ring[i],tint,lacquer);
    }
    previous=ring;
  }
  for(let i=1;i<previous.length-1;i++) m.tri(previous[0],previous[i],previous[i+1],tint,lacquer,[0,0,1]);
}

function number63(m, point, normal, tint=white) {
  // 两个斜体数字，前鼻翼、尾翼与侧箱共用矢量笔画。
  for (const [col,bars] of [[0,'acdefg'],[1,'abcdg']]) {
    const rect = (x,y,w,h) => {
      const at=(u,v)=>point((u+col*.8-.72+.15*(v-.5)),v);
      m.quad(at(x,y),at(x+w,y),at(x+w,y+h),at(x,y+h),tint,tint === white ? 7 : 16,normal);
    };
    for(const [key,y] of [['a',.82],['g',.41],['d',0]]) if(bars.includes(key)) rect(0,y,.63,.18);
    if(bars.includes('f')) rect(0,.59,.17,.23);
    if(bars.includes('e')) rect(0,.18,.17,.23);
    if(bars.includes('b')) rect(.46,.59,.17,.23);
    if(bars.includes('c')) rect(.46,.18,.17,.23);
  }
}

function wheel(m,side,z) {
  const x=side*.93, half=z>0?.205:.172;
  const p=(d,r,a)=>[x+side*d,.34+r*Math.cos(a),z+r*Math.sin(a)];
  const disc=(d,r,color,material=0)=>m.beam(p(d-.012,0,0),p(d,0,0),r,color,32,1,material);
  const profile=[[-half,.266],[-half+.011,.309],[-half+.047,.34],[-.064,.34],[-.059,.333],[-.052,.34],
    [.052,.34],[.059,.333],[.064,.34],[half-.047,.34],[half-.011,.309],[half,.266],[half,.201]];
  for(let i=0;i<32;i++) {
    const a=i*Math.PI/16, b=a+Math.PI/16;
    for(let k=1;k<profile.length;k++) {
      const [d,r]=profile[k-1], [e,q]=profile[k];
      const normal=Math.atan2(r-q,e-d);
      const n=t=>[side*Math.sin(normal),Math.cos(t)*Math.cos(normal),Math.sin(t)*Math.cos(normal)];
      const A=p(d,r,a),B=p(d,r,b),C=p(e,q,b),D=p(e,q,a);
      const color=k===4||k===7?ink:rubber;
      m.tri(A,B,C,color,0,[n(a),n(b),n(b)]);
      m.tri(A,C,D,color,0,[n(a),n(b),n(a)]);
    }
    if(i%16<6) m.quad(p(half+.002,.283,a),p(half+.002,.283,b),p(half+.002,.294,b),p(half+.002,.294,a),amber,16,[side,0,0]);
  }
  disc(half-.015,.232,silver,alloy);
  disc(half-.009,.208,ink,carbon);
  disc(half-.004,.166,0x626771,alloy);
  for(let i=0;i<7;i++) {
    const a=i*2*Math.PI/7;
    for(const dir of sides) m.beam(p(half+.01,.052,a),p(half+.01,.214,a+dir*.22),.02,0x3b4958,5,.68,alloy);
  }
  disc(half+.028,.07,amber,alloy);
  disc(half+.039,.037,ink);
  m.beam(p(-half,0,0),p(-half-.016,0,0),.28,ink,18);
}

function driver(m) {
  m.ellipsoid(0,.7,.26,.328,.397,.264,ink,carbon,20,12);
  for (const s of sides) {
    m.beam([s*.148,.49,.08],[s*.172,.46,-.39],.117,ink,10,.84);
    m.beam([s*.172,.46,-.39],[s*.15,.245,-.78],.091,ink,10,.8);
    m.ellipsoid(s*.15,.237,-.79,.09,.075,.164,vermilion,16,12,6);
    m.beam([s*.145,.54,.007],[s*.159,1.01,.185],.041,vermilion,6);
    const shoulder=[s*.274,.918,.167], elbow=[s*.373,.694,-.117], hand=[s*.204,.784,-.392];
    m.ellipsoid(...shoulder,.12,.102,.118,white,16,12,7);
    m.beam(shoulder,elbow,.112,vermilion,12,.75);
    m.beam(elbow,hand,.086,ink,10,.72);
    m.ellipsoid(...hand,.078,.089,.09,aqua,16,12,6);
  }
  m.ellipsoid(0,1.234,.104,.285,.289,.297,white,lacquer,32,18);
  m.ellipsoid(0,1.226,.10,.296,.158,.31,ink,lacquer,32,14);
  m.ellipsoid(0,1.245,-.063,.264,.123,.212,0x226a82,14,30,14);
  m.ellipsoid(0,1.102,.04,.261,.124,.284,vermilion,lacquer,26,10);
  for (const s of sides) {
    m.beam([s*.272,1.218,.049],[s*.305,1.218,.049],.052,silver,12,1,14);
    m.beam([s*.304,1.218,.049],[s*.309,1.218,.049],.031,ink,10);
    for(let i=0;i<18;i++){
      const p=(a,u)=>[s*u,1.234+.29*Math.cos(a)*Math.sqrt(1-(u/.29)**2),.104+.3*Math.sin(a)*Math.sqrt(1-(u/.29)**2)];
      const a=-1.1+i*.124;
      m.quad(p(a,.018),p(a,.079),p(a+.124,.079),p(a+.124,.018),s>0?vermilion:ink,16,[0,Math.cos(a),Math.sin(a)]);
    }
  }
}

export function buildAstra(Mesh) {
  const m=new Mesh();
  const parts=[];
  const mark=part=>parts.push([m.data.length,part]);
  mark(1);
  m.box(0,.098,.04,1.36,.085,2.91,ink,carbon);
  fairing(m,[[-1.7,0,.33,.145,.28],[-1.34,0,.35,.138,.378],[-.83,0,.26,.154,.585],
    [-.6,0,.34,.17,.641],[-.39,0,.39,.17,.47]],vermilion);
  m.quad([-.118,.301,-1.64],[.118,.301,-1.64],[.09,.391,-1.34],[-.09,.391,-1.34],white,16,[0,1,0]);
  number63(m,(x,y)=>[-x*.212,.447+y*.106,-1.236+y*.258],[0,.92,-.39],ink);
  fairing(m,[[-1.836,0,.92,.075,.111],[-1.71,0,1.039,.086,.175],[-1.545,0,.98,.1,.227]],ink);
  m.box(0,.116,-1.821,1.928,.019,.036,aqua,glow);
  m.box(0,.361,.46,.66,.426,.117,ink,carbon);
  m.beam([0,.38,-.62],[0,.755,-.39],.041,silver,9,1,alloy);
  for(let i=0;i<24;i++){
    const point=a=>[Math.cos(a)*.211,.745+Math.sin(a)*.167,-.397-.065*Math.sin(a)];
    m.beam(point(i*Math.PI/12),point((i+1)*Math.PI/12),.023,ink,7);
  }
  for(const s of sides) {
    fairing(m,[[-1.81,s*.943,.05,.101,.232],[-1.593,s*.963,.073,.11,.364],[-1.467,s*.949,.047,.125,.329]],vermilion);
    m.beam([s*.37,.191,-1.643],[s*.899,.239,-1.611],.028,white,6,1,glow);
    for(const z of [-1.05,1.05]) {
      for(const y of [.21,.435]) for(const offset of [-.182,.182])
        m.beam([s*.274,y,z+offset],[s*.823,.328,z],.027,silver,6,1,alloy);
      m.beam([s*.336,.57,z],[s*.752,.22,z],.046,amber,10,1,14);
    }
    fairing(m,[[-.659,s*.533,.158,.134,.302],[-.454,s*.609,.242,.123,.465],
      [.373,s*.623,.244,.134,.537],[.652,s*.552,.138,.163,.436]],vermilion);
    m.box(s*.867,.192,-.012,.018,.219,.732,ink,carbon);
    m.box(s*.876,.419,.008,.014,.023,.746,aqua,glow);
    number63(m,(x,y)=>[s*.88,.216+y*.164,.075-s*x*.175],[s,0,0]);
    m.beam([s*.376,.24,.5],[s*.275,1.025,.582],.046,ink,9,1,carbon);
    m.beam([s*.277,1.025,.581],[s*.177,1.121,.578],.046,ink,9);
    m.beam([s*.333,.568,-.562],[s*.496,.653,-.499],.016,silver);
    m.ellipsoid(s*.526,.663,-.513,.095,.054,.055,ink,16,10,6);
    m.box(s*.418,.194,1.28,.082,.672,.119,ink,carbon);
    m.box(s*.907,.738,1.38,.054,.32,.484,vermilion,lacquer);
    m.box(s*.909,.726,1.38,.068,.032,.49,aqua,glow);
    m.beam([s*.405,.318,.802],[s*.429,.334,1.55],.121,silver,16,1,alloy);
    m.beam([s*.429,.334,1.549],[s*.429,.334,1.566],.093,ink,16);
    m.box(s*.387,.5,1.411,.431,.079,.049,0xff1338,glow);
    for(let i=0;i<3;i++) m.box(s*(.219+.075*i),.065,1.377,.027,.131,.379,ink,carbon);
    for(let i=0;i<5;i++) m.box(s*.317,.575,.774+i*.093,.253,.032,.053,silver,alloy);
  }
  m.box(0,1.078,.58,.359,.084,.084,ink,carbon);
  m.box(0,.154,1.151,1.14,.418,.542,ink,carbon);
  m.box(0,.805,1.368,1.801,.075,.369,ink,carbon);
  m.box(0,.878,1.371,1.79,.018,.355,vermilion,lacquer);
  m.box(0,.796,1.548,1.774,.04,.026,0xff2044,glow);
  m.box(0,.387,1.46,.374,.243,.027,ink,carbon);
  number63(m,(x,y)=>[x*.193,.411+y*.188,1.478],[0,0,1]);
  mark(2);
  driver(m);
  for(const z of [-1.05,1.05]) for(const s of sides) {
    mark((z<0?3:5)+(s>0?1:0));
    wheel(m,s,z);
  }
  const astra = new Float32Array(m.data);
  const astraLive = astra.slice();
  parts.forEach(([start,part],i)=>{
    const end = parts[i+1]?.[0] ?? astraLive.length;
    for(let j=start+9;j<end;j+=10) astraLive[j]+=part*64;
  });
  return {astra,astraLive};
}
