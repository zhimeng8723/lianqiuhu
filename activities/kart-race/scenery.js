// 练秋湖杯赛场布景。模型以 +Z 为观众席和招牌的正面。
const navy = 0x203545;
const ivory = 0xfff3d6;
const vermilion = 0xe14d3e;
const lagoon = 0x127e89;
const brass = 0xffbf49;
const alloy = 0x91a5ac;

function checkerFlag(m, x, y, dir) {
  m.beam([x, y, 0], [x + dir * .26, y + 1.52, 0], .042, navy);
  const corner = (col, row) => [
    x + dir * (.26 + col * .25 - row * .045),
    y + 1.52 - row * .22 - col * .055,
    Math.sin(col * 1.4) * .12,
  ];
  for (let col = 0; col < 5; col++) {
    for (let row = 0; row < 3; row++) {
      m.quad(corner(col,row), corner(col+1,row), corner(col+1,row+1), corner(col,row+1),
        (col + row) % 2 ? navy : ivory);
    }
  }
}

function lakeCupSign(m, face) {
  // 用矢量笔画构建双面招牌，远景与小屏无需文字贴图。
  const strokes = {
    L: [[0,1,0,0, .65,0]], A: [[0,0,.33,1,.66,0],[.14,.41,.53,.41]],
    K: [[0,0,0,1],[.66,1,.03,.48,.68,0]], E: [[.66,1,0,1,0,0,.66,0],[0,.5,.51,.5]],
    C: [[.64,1,.13,1,0,.85,0,.15,.13,0,.64,0]], U: [[0,1,0,.14,.13,0,.53,0,.66,.14,.66,1]],
    P: [[0,0,0,1,.53,1,.66,.87,.66,.62,.53,.49,0,.49]],
  };
  let x = -2.13;
  for (const letter of 'LAKE CUP') {
    for (const line of strokes[letter] || []) {
      const point = i => [face * (x + line[i] * .67), 5.47 + line[i+1] * .78, face * .57];
      for (let i = 2; i < line.length; i += 2) m.beam(point(i-2), point(i), .056, ivory, 6, 1, 7);
    }
    x += letter === ' ' ? .22 : .61;
  }
}

function buildStartArch(m) {
  for (const side of [-1, 1]) {
    const x = side * 5.4;
    m.box(x, 0, 0, 1.02, .53, 1.36, navy);
    m.box(x, .53, 0, .69, 5.83, .78, vermilion);
    for (const face of [-1, 1]) {
      m.box(x, .73, face * .4, .27, 4.52, .05, brass, 7);
      m.beam([x,4.35,face*.38], [x-side*1.12,5.45,face*.38], .11, navy, 4);
    }
    checkerFlag(m, side * 2, 6.48, side);
  }
  m.box(0, 5.32, 0, 11.85, 1.03, .74, navy);
  m.box(0, 6.34, 0, 11.9, .10, .83, brass);
  for (const face of [-1, 1]) {
    for (const side of [-1, 1]) {
      for (let col = 0; col < 6; col++) {
        for (let row = 0; row < 2; row++) {
          if ((row + col) % 2 === 0)
            m.box(side*(2.8+col*.47), 5.42+row*.42, face*.38, .47, .42, .04, ivory);
        }
      }
      for (const x of [3.15, 4.45]) {
        m.box(side*x, 4.93, 0, .51, .39, .48, navy);
        m.beam([side*x,5.12,face*.24], [side*x,5.12,face*.29], .14, brass, 10, 1, 7);
      }
    }
    lakeCupSign(m, face);
  }
  m.box(0, 5.22, 0, 4.98, 1.32, .92, brass);
  m.box(0, 5.31, 0, 4.79, 1.14, 1.02, navy);
  for (let col = 0; col < 16; col++) {
    for (let row = 0; row < 2; row++) {
      m.box((col-7.5)*.5, .045, (row-.5)*.5, .5, .018, .5, (col+row)%2 ? navy : ivory);
    }
  }
}

function buildStand(m) {
  const shirts = [lagoon, vermilion, ivory, 0x4175ad, brass];
  const skins = [0xd09a73, 0xaf7857, 0xf0bd91];
  for (let tier = 0; tier < 3; tier++) {
    const z = 1.14 - tier * 1.1, seatY = .48 + tier * .52;
    m.box(0,-.2,z,9.8,seatY+.2,1.1,navy);
    m.box(0,seatY,z,9.83,.13,1.06,tier%2 ? lagoon : 0x387d99);
    for (let seat = 0; seat < 10; seat++) {
      if ((seat + tier*3) % 7 === 2) continue;
      const x = (seat-4.5)*.87 + (tier%2)*.15;
      const shirt = shirts[(seat*3+tier)%shirts.length], skin = skins[(seat+tier)%3];
      m.box(x,seatY+.12,z+.26,.4,.19,.5,0x394654);
      m.beam([x,seatY+.23,z],[x,seatY+.67,z-.03],.215,shirt,6,.83);
      m.ellipsoid(x,seatY+.81,z-.04,.145,.17,.14,skin,0,6,4);
      m.ellipsoid(x,seatY+.91,z-.055,.15,.086,.15,seat%3 ? navy : brass,0,6,3);
      if (seat%3 === tier) m.beam([x+.15,seatY+.62,z],[x+.38,seatY+1.04,z+.05],.061,skin,5);
    }
  }
  for (const x of [-4.65,4.65]) {
    m.box(x,-.18,-1.56,.16,4.25,.16,alloy);
    m.beam([x,2.65,-1.56],[x,3.8,1.8],.072,alloy);
  }
  for (let i=0;i<9;i++) {
    const x=(i-4.5)*1.14, end=x+1.14, color=i%3===1 ? ivory : vermilion;
    m.quad([x,4.1,-1.9],[x,3.8,1.95],[end,3.8,1.95],[end,4.1,-1.9],color);
    m.box((x+end)/2,3.6,1.94,1.14,.2,.045,color);
  }
  m.box(0,.15,1.76,9.85,.42,.12,ivory);
  m.box(0,.22,1.84,9.78,.11,.035,lagoon);
}

function buildPaddock(m) {
  for (const x of [-2.1,2.1]) for (const z of [-1.65,1.65])
    m.box(x,-.24,z,.10,2.65,.10,alloy);
  const corners = [[-2.35,2.38,1.85],[2.35,2.38,1.85],[2.35,2.38,-1.85],[-2.35,2.38,-1.85]];
  for (let i=0;i<4;i++) {
    const a=corners[i], b=corners[(i+1)%4];
    for (let k=0;k<4;k++) {
      const edge=t=>[a[0]+(b[0]-a[0])*t,2.38,a[2]+(b[2]-a[2])*t];
      const p=edge(k/4), q=edge((k+1)/4), color=k%2 ? ivory : lagoon;
      m.tri(p,q,[0,3.85,0],color,0,[0,.85,.2]);
      m.quad(p,[p[0],2.12,p[2]],[q[0],2.12,q[2]],q,color);
    }
  }
  m.box(0,-.12,.48,3.65,1.03,1,lagoon);
  m.box(0,.9,.48,3.78,.12,1.14,ivory);
  for (const x of [-1.1,-.51,.95]) m.box(x,1.02,.44,.38,.36,.43,x<0 ? brass : vermilion);
}

function buildTrackBanner(m, color) {
  m.box(0,-.12,0,.65,.26,.62,navy);
  m.beam([0,.1,0],[0,3.95,0],.058,alloy);
  const a=[.04,3.87,0], b=[1.1,3.54,.16], c=[.93,1.33,.12], d=[.04,.85,0];
  m.quad(a,b,c,d,color);
  for (const z of [-.023,.023]) {
    m.quad([.05,2.68,z],[1.05,3.05,.15+z],[1.03,2.78,.15+z],[.05,2.4,z],ivory);
    m.quad([.05,2.27,z],[1.02,2.62,.15+z],[1.01,2.51,.15+z],[.05,2.16,z],brass);
  }
}

function buildBalloon(m) {
  // 交替纵向布瓣、宽腰带和收窄的火口组成热气球轮廓。
  const rings = [[2.6,.76],[3.4,1.16],[5.6,2.9],[7.1,3.45],[8.35,3.54],[9.85,2.95],[10.85,1.76],[11.22,.13]];
  const slices=16, colors=[vermilion,brass,vermilion,ivory];
  const point=(row,i)=>[rings[row][1]*Math.cos(i*2*Math.PI/slices),rings[row][0],rings[row][1]*Math.sin(i*2*Math.PI/slices)];
  for (let row=0;row<rings.length-1;row++) for (let i=0;i<slices;i++)
    m.quad(point(row,i),point(row+1,i),point(row+1,i+1),point(row,i+1),row===3 ? ivory : colors[i%4]);
  m.box(0,0,0,1.16,.78,1.16,0xb16e38);
  m.box(0,.70,0,1.26,.14,1.26,navy);
  for (const x of [-.49,.49]) for (const z of [-.49,.49])
    m.beam([x,.78,z],[x*1.14,2.72,z*1.14],.041,navy,4);
}

function buildPitWall(m) {
  for (const x of [-2.5,0,2.5]) m.box(x,-.18,0,.14,.98,.19,alloy);
  m.box(0,.27,0,5.5,.47,.13,navy);
  m.box(0,.73,0,5.55,.10,.22,alloy);
  for (let i=0;i<5;i++) {
    const x=-2.52+i*.98;
    m.quad([x,.33,.074],[x+.45,.33,.074],[x+.82,.67,.074],[x+.37,.67,.074],i%2 ? ivory : brass);
  }
  // 有内孔的分层胎墙，胎侧和胎面分别着色。
  for (let stack=0;stack<3;stack++) for (let level=0;level<2;level++) {
    const x=(stack-1)*1.15, y=level*.28, color=[lagoon,ivory,vermilion][stack];
    const p=(i,r,h)=>[x+Math.cos(i*Math.PI/5)*r,y+h,-.64+Math.sin(i*Math.PI/5)*r];
    for (let i=0;i<10;i++) {
      m.quad(p(i,.53,0),p(i,.53,.22),p(i+1,.53,.22),p(i+1,.53,0),color);
      m.quad(p(i,.53,.22),p(i,.46,.28),p(i+1,.46,.28),p(i+1,.53,.22),color);
      m.quad(p(i,.46,.28),p(i,.25,.28),p(i+1,.25,.28),p(i+1,.46,.28),color);
      m.quad(p(i,.25,.28),p(i,.25,.03),p(i+1,.25,.03),p(i+1,.25,.28),navy);
    }
  }
}

function buildKerb(m) {
  for (let i = 0; i < 4; i++) {
    const z = (i - 1.5) * 1.49;
    m.box(0, .04, z, .45, .065, 1.49, i%2 ? ivory : vermilion);
  }
}

export function buildSceneryModels(Mesh) {
  const builders = {startArch:buildStartArch, raceStand:buildStand, pitTent:buildPaddock, pitWall:buildPitWall, raceKerb:buildKerb,
    coralBanner:m=>buildTrackBanner(m,vermilion), lakeBanner:m=>buildTrackBanner(m,lagoon), cupBalloon:buildBalloon};
  return Object.fromEntries(Object.entries(builders).map(([name,build])=>{
    const m=new Mesh();
    build(m);
    return [name,new Float32Array(m.data)];
  }));
}
