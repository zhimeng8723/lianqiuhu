// 局部坐标 -Z 朝前。沿车高拼接圆角截面，车漆、车窗、饰条共用轮廓。
const carbon = 0x111925, alloy = 0xcdd8e5, ivory = 0xfff4da, red = 0xf42432, gold = 0xefce92;
const paint = 16, metal = 14, light = 7, glass = 4;

function shell(mesh, sections) {
  let last;
  for (const [y, width, front, back, radius, color, material = paint] of sections) {
    const ring = [];
    for (let corner = 0; corner < 4; corner++) {
      const x = (corner === 0 || corner === 3 ? 1 : -1) * (width - radius);
      const z = corner < 2 ? back - radius : front + radius;
      for (let step = 0; step <= 4; step++) {
        const angle = (corner + step / 4) * Math.PI / 2;
        ring.push([x + radius * Math.cos(angle), y, z + radius * Math.sin(angle)]);
      }
    }
    if (last) {
      ring.forEach((point, i) => {
        const j = (i + 1) % ring.length;
        mesh.quad(last[i], point, ring[j], last[j], color, material);
      });
    }
    last = ring;
  }
  const [y,,,,,color,material] = sections.at(-1);
  for (let i = 1; i < last.length - 1; i++) {
    mesh.tri(last[0], last[i+1], last[i], color, material ?? paint, [0,1,0]);
  }
}

export function addWheel(m, x, y, z, radius, width, rim = alloy) {
  const sign = x < 0 ? -1 : 1;
  const face = (side, d) => [x + side * (width / 2 + d), y, z];
  m.beam(face(-sign, 0), face(sign, 0), radius, 0x131622, 24);
  for (const side of x ? [sign] : [-1, 1]) {
    const disc = (depth, size, color, mat) =>
      m.beam(face(side, depth - .012), face(side, depth), radius * size, color, 24, 1, mat);
    disc(.009, .84, 0x252832, 0);
    disc(.015, .72, rim, metal);
    disc(.02, .61, carbon, 0);
    for (let i = 0; i < 10; i++) {
      const a = i * Math.PI / 5;
      const point = (r, t) => [face(side,.027)[0], y + radius*r*Math.cos(t), z + radius*r*Math.sin(t)];
      m.beam(point(.17,a),point(.65,a+.27),.023,rim,5,.62,metal);
    }
    disc(.046, .23, rim, metal);
    disc(.052, .12, red, paint);
  }
}

// 两侧轮眉、碳纤维侧裙、尾部扩散器和双出喷口。
function runningGear(m, bus, end) {
  const accent = bus ? ivory : gold;
  const axle = bus ? 1.08 : 1.22;
  for (const side of [-1,1]) {
    for (const z of [-axle,axle]) {
      addWheel(m,side*.93,.37,z,.37,.32,bus ? alloy : gold);
      const arch = a => [side*1.016, .37 + .423*Math.sin(a), z+.435*Math.cos(a)];
      for (let i=0; i<12; i++) {
        const a= i*Math.PI/12, b=(i+1)*Math.PI/12;
        const p=arch(a), q=arch(b);
        m.quad(p,q,[side*.91,q[1],q[2]],[side*.91,p[1],p[2]],bus ? red : carbon,paint,[0,Math.sin(a),Math.cos(a)]);
        m.beam(p,q,.027,carbon,5);
      }
    }
    m.box(side*.98,.12,0,.12,.13,axle*2-.72,carbon);
    m.box(side*1.042,.19,0,.01,.026,axle*2-.78,accent,metal);
    m.beam([side*.83,1.02,-axle],[side*1.1,1.08,-axle-.04],.035,carbon);
    m.ellipsoid(side*1.11,1.09,-axle,.115,.068,.085,bus?red:gold,paint,12,6);
    m.beam([side*.62,.32,end-.15],[side*.62,.32,end+.055],.121,alloy,16,1,metal);
    m.beam([side*.62,.32,end+.05],[side*.62,.32,end+.062],.095,carbon,16);
    for (const x of [.15,.35,.8]) m.box(side*x,.095,end-.07,.035,.18,.25,carbon);
  }
  m.box(0,.16,end-.07,1.58,.27,.15,carbon);
  m.box(0,.43,end+.012,1.48,.035,.035,accent,metal);
  m.box(0,.51,end+.007,.41,.123,.036,0x1a2333);
  for (const x of [-.1,0,.1]) m.box(x,.535,end+.03,.044,.075,.012,accent,light);
}

export function buildShuttle(Mesh) {
  const m = new Mesh();
  shell(m,[
    [.12,.91,-1.69,1.65,.22],
    [.2,1,-1.8,1.73,.22,carbon],
    [.32,.975,-1.72,1.68,.19,0x911621],
    [.73,.988,-1.77,1.69,.21,red],
    [.815,.963,-1.75,1.664,.24,0xff4850],
    [.848,.958,-1.748,1.66,.24,ivory],
    [.94,.95,-1.73,1.65,.24,0x141a28],
    [1.58,.875,-1.44,1.55,.26,0x315574,glass],
    [1.69,.864,-1.395,1.53,.26,carbon],
    [1.735,.90,-1.435,1.565,.25,red],
    [1.81,.84,-1.35,1.49,.25,red],
    [1.84,.74,-1.24,1.39,.2,red],
  ]);
  runningGear(m,true,1.69);
  for (const s of [-1,1]) {
    // 红白赛车涂装与全景窗分隔
    for (const z of [-.91,-.13,.7,1.18])
      m.beam([s*.95,.9,z],[s*.866,1.66,z],.034,carbon,6);
    for (const z of [-.62,-.45,-.28]) {
      m.quad([s*.982,.39,z],[s*.99,.725,z+.21],[s*.99,.725,z+.315],[s*.982,.39,z+.105],
        ivory,paint,[s,0,0]);
    }
    m.box(s*.987,.57,.42,.014,.037,.23,alloy,metal);
    // 头灯外圈和透镜
    const head = (z,r,color,mat) => m.beam([s*.59,.61,z+.032],[s*.59,.61,z],r,color,20,1,mat);
    head(-1.78,.148,carbon,0);
    head(-1.791,.126,alloy,metal);
    head(-1.805,.097,ivory,light);
    m.box(s*.62,.49,1.693,.275,.25,.036,carbon);
    for (let i=0;i<3;i++) m.box(s*(.535+i*.084),.53,1.72,.047,.175,.026,0xff1832,light);
    m.box(s*.55,1.62,1.55,.065,.23,.17,carbon);
    m.box(s*.91,1.73,1.59,.04,.16,.33,red,paint);
    m.box(s*.37,1.843,.07,.09,.01,2.33,ivory,paint);
  }
  m.box(0,1.795,1.61,1.82,.066,.24,carbon,paint);
  m.box(0,1.78,1.735,1.6,.038,.018,0xff1d30,light);
  m.box(0,.735,1.69,1.41,.033,.035,0xff1832,light);
  m.box(0,.37,-1.766,.79,.34,.042,carbon);
  for (let i=-2;i<=2;i++) m.box(0,.53+i*.061,-1.792,.72,.018,.016,alloy,metal);
  m.box(0,.79,-1.765,1.36,.032,.014,ivory,light);
  m.box(0,1.86,.26,.52,.036,1.14,carbon);
  for(let i=0;i<7;i++) m.box(0,1.897,-.2+i*.15,.49,.03,.065,0x545968,metal);
  return new Float32Array(m.data);
}

export function buildMaybach(Mesh) {
  const m = new Mesh();
  shell(m,[
    [.12,.88,-1.93,1.91,.21],
    [.185,1.015,-2.05,1.985,.24,carbon],
    [.235,.99,-2.01,1.95,.24,gold,metal],
    [.61,.995,-2.012,1.947,.26,0x121a2a],
    [.737,.974,-1.966,1.935,.29,0x233044],
    [.773,.961,-1.92,1.915,.28,alloy,metal],
    [.843,.878,-1.69,1.75,.25,gold],
    [.875,.855,-1.17,1.52,.22,gold],
    [1.314,.716,-.52,.925,.2,0x283f54,glass],
    [1.365,.67,-.45,.85,.18,gold],
    [1.392,.57,-.34,.76,.15,gold],
  ]);
  runningGear(m,false,1.947);
  for (const s of [-1,1]) {
    m.beam([s*.822,.87,-1.069],[s*.672,1.33,-.461],.038,gold,6,1,paint);
    m.beam([s*.82,.87,1.406],[s*.685,1.327,.83],.069,gold,6,1,paint);
    m.beam([s*.86,.87,.24],[s*.72,1.32,.24],.036,carbon,6);
    m.box(s*.602,.566,-2.005,.438,.107,.043,carbon);
    for (const h of [.587,.647]) m.box(s*.613,h,-2.033,.389,.025,.016,ivory,light);
    m.box(s*.578,.61,1.95,.46,.102,.039,0xe71721,light);
    m.box(s*.58,.58,1.976,.367,.024,.022,0xff4056,light);
    m.box(s*.54,.85,1.681,.066,.14,.11,carbon);
  }
  m.box(0,.235,-2.024,.751,.5,.039,alloy,metal);
  for(let i=-6;i<=6;i++) m.box(i*.054,.268,-2.05,.031,.435,.016,carbon);
  m.box(0,.667,1.96,1.19,.031,.026,0xff2535,light);
  m.box(0,.965,1.72,1.68,.052,.236,carbon,paint);
  m.box(0,1.014,1.72,1.65,.013,.206,gold,metal);
  return new Float32Array(m.data);
}
