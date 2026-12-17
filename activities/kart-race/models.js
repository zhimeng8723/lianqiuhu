import { buildSceneryModels } from './scenery.js';
import { buildJumpRamp } from './ramps.js';

// 华为练秋湖特色载具与赛道动态道具 3D 模型构建（使用 Lake3D.Mesh，兼容 WebGPU 与 WebGL 2）。
// 局部坐标约定：-Z 为车头前方，+Z 为车尾，+X 为右侧，+Y 为上方。

import { addWheel, buildShuttle, buildMaybach } from './coachwork.js';
import { buildAstra } from './astra.js';

// 已发布的车型索引写入联机快照，只能在末尾追加。
export const VEHICLE_IDS = ['scooter', 'shuttle', 'maybach', 'astra'];

// 1. 美团电瓶车（亮黄车身 + 骑手 + 标志性黑条黄头盔）
function buildScooter(Mesh) {
  const m = new Mesh();
  const yellow = 0xffca18;
  const darkYellow = 0xe8ad10;
  const dark = 0x22262c;
  const chrome = 0xcfd6de;
  const skin = 0xe2a882;
  const glass = 0x1a2630;
  const headLight = 0xfff8d6;
  const tailLight = 0xff3434;

  // 前后车轮（窄胎电瓶车）
  addWheel(m, 0, 0.29, -0.74, 0.29, 0.22, chrome);
  addWheel(m, 0, 0.29, 0.72, 0.29, 0.24, chrome);

  // 踏板底盘
  m.box(0, 0.24, 0.0, 0.54, 0.12, 1.12, dark, 0);
  m.box(0, 0.20, 0.05, 0.62, 0.14, 1.06, yellow, 16);

  // 车头护风罩 + 转向柱
  m.box(0, 0.34, -0.58, 0.56, 0.68, 0.30, yellow, 16);
  m.box(0, 0.96, -0.62, 0.44, 0.20, 0.26, yellow, 16);
  m.box(0, 0.62, -0.74, 0.36, 0.14, 0.08, dark, 0);
  // 发光圆前大灯
  m.ellipsoid(0, 0.80, -0.75, 0.12, 0.11, 0.06, headLight, 7, 8, 5);
  // 前泥瓦
  m.ellipsoid(0, 0.52, -0.75, 0.17, 0.10, 0.26, yellow, 16, 8, 4);

  // 车把与手把
  m.beam([-0.46, 1.08, -0.52], [0.46, 1.08, -0.52], 0.036, chrome, 6, 1, 14);
  for (const s of [-1, 1]) {
    m.beam([s * 0.34, 1.08, -0.52], [s * 0.48, 1.08, -0.52], 0.048, dark, 6, 1, 0);
    // 后视镜
    m.beam([s * 0.28, 1.10, -0.54], [s * 0.36, 1.24, -0.56], 0.016, chrome, 4, 1, 14);
    m.box(s * 0.38, 1.21, -0.56, 0.11, 0.07, 0.04, dark, 0);
  }

  // 后半车身与饱满尾壳
  m.box(0, 0.36, 0.52, 0.62, 0.42, 0.78, yellow, 16);
  m.ellipsoid(0, 0.56, 0.86, 0.28, 0.21, 0.20, yellow, 16, 8, 4);
  // 黑色座垫
  m.box(0, 0.78, 0.38, 0.48, 0.14, 0.68, dark, 0);
  // 黄色后靠背小架子（还原参考图细节）
  m.beam([-0.16, 0.84, 0.84], [-0.16, 1.08, 0.90], 0.03, yellow, 6, 1, 16);
  m.beam([0.16, 0.84, 0.84], [0.16, 1.08, 0.90], 0.03, yellow, 6, 1, 16);
  m.box(0, 1.02, 0.90, 0.38, 0.13, 0.09, yellow, 16);
  // 发光尾灯 + 牌照
  m.box(0, 0.60, 0.98, 0.28, 0.10, 0.06, tailLight, 7);
  m.box(0, 0.42, 0.96, 0.20, 0.11, 0.04, 0xf6f6f0, 0);

  // 骑手（Q版比例，黄衣黑裤 + 标志性美团黄黑条头盔）
  for (const s of [-1, 1]) {
    // 腿与黄鞋
    m.beam([s * 0.18, 0.86, 0.26], [s * 0.20, 0.42, -0.14], 0.095, dark, 7, 0.85, 0);
    m.box(s * 0.20, 0.34, -0.22, 0.14, 0.10, 0.24, darkYellow, 0);
    // 手臂伸向车把
    m.beam([s * 0.24, 1.24, 0.18], [s * 0.38, 1.08, -0.46], 0.075, yellow, 7, 0.88, 0);
    m.ellipsoid(s * 0.40, 1.08, -0.50, 0.06, 0.06, 0.06, dark, 0, 6, 4);
  }
  // 躯干（美团黄短袖/外卖服 + 黑色腰带）
  m.ellipsoid(0, 1.12, 0.22, 0.27, 0.31, 0.20, yellow, 0, 9, 5);
  m.box(0, 0.88, 0.22, 0.46, 0.10, 0.34, dark, 0);
  m.box(0, .89, .59, .54, .41, .39, dark, 16);
  m.box(0, .96, .59, .56, .28, .41, yellow, 16);
  m.box(0, 1.085, .8, .46, .041, .014, headLight, 7);
  // 颈部
  m.ellipsoid(0, 1.43, 0.16, 0.11, 0.10, 0.11, skin, 0, 7, 4);
  // 大圆头盔（亮黄底 + 中央粗黑条纹 + 黑色镜片）
  m.ellipsoid(0, 1.66, 0.14, 0.27, 0.26, 0.28, yellow, 16, 12, 7);
  m.box(0, 1.64, 0.14, 0.12, 0.29, 0.55, dark, 0);
  m.box(0, 1.54, -0.10, 0.36, 0.17, 0.10, glass, 4);
  // 头盔小袋鼠耳装饰
  for (const s of [-1, 1]) {
    m.ellipsoid(s * 0.15, 1.90, 0.12, 0.055, 0.09, 0.05, yellow, 16, 6, 4);
  }

  return new Float32Array(m.data);
}

// 贴地双轨与四枚渐变色箭头，模型原点为路面上方 5 厘米。
function buildBoostPad(Mesh) {
  const m = new Mesh();
  const up = [0, 1, 0];
  const band = (left, right, y, color, material) => m.quad(
    [left,y,2],[right,y,2],[right,y,-2],[left,y,-2],color,material,up,
  );
  band(-1.56, 1.56, 0, 0x17232c, 14);
  band(-1.56, -1.46, .005, 0x1cb7e0, 7);
  band(1.46, 1.56, .005, 0x1cb7e0, 7);
  for (let i = 0; i < 4; i++) {
    const z = 1.64 - i, tip = z - .63;
    const color = i === 3 ? 0xffd54a : 0x3ef8ff;
    for (const side of [-1, 1]) {
      const x = side * 1.35;
      const a = [x,.008,z], b = [0,.008,tip], c = [0,.008,tip+.32], d = [x,.008,z+.32];
      if (side < 0) m.quad(a,b,c,d,color,7,up);
      else m.quad(b,a,d,c,color,7,up);
    }
  }
  return new Float32Array(m.data);
}

function addOrbitRing(mesh, radius, yCenter, tiltRad, color, segs = 16, tubeRadius = 0.036) {
  const cosT = Math.cos(tiltRad);
  const sinT = Math.sin(tiltRad);
  for (let i = 0; i < segs; i++) {
    const a0 = (i / segs) * Math.PI * 2;
    const a1 = ((i + 1) / segs) * Math.PI * 2;
    const x0 = Math.cos(a0) * radius;
    const z0 = Math.sin(a0) * radius;
    const x1 = Math.cos(a1) * radius;
    const z1 = Math.sin(a1) * radius;
    mesh.beam(
      [x0, yCenter + z0 * sinT, z0 * cosT],
      [x1, yCenter + z1 * sinT, z1 * cosT],
      tubeRadius,
      color,
      5,
      1,
      7,
    );
  }
}

// 1. 超级氮气火箭瓶（金属蓝高压氮气罐 + 尾翼喷口 + 双面发光 ⚡ 闪电标 + 能量光环，一眼认出是加速奖励！）
function buildItemNitro(Mesh) {
  const m = new Mesh();
  const bodyBlue = 0x1674e8;
  const brightCyan = 0x2ec8ff;
  const chrome = 0xe8f0f6;
  const redCap = 0xff3b30;
  const darkNozzle = 0x24303a;
  const boltGold = 0xfff05a;
  const flameCyan = 0x52fbff;

  // 高压圆柱罐体（带 3D 光泽着色）+ 顶部圆肩
  m.beam([0, -0.44, 0], [0, 0.36, 0], 0.33, bodyBlue, 12, 1, 16);
  m.ellipsoid(0, 0.36, 0, 0.33, 0.22, 0.33, brightCyan, 16, 10, 6);
  // 金属箍环 + 顶部红色安全阀
  m.beam([0, 0.28, 0], [0, 0.35, 0], 0.355, chrome, 12, 1, 14);
  m.beam([0, -0.34, 0], [0, -0.27, 0], 0.355, chrome, 12, 1, 14);
  m.beam([0, 0.54, 0], [0, 0.72, 0], 0.13, chrome, 8, 0.78, 14);
  m.beam([0, 0.70, 0], [0, 0.80, 0], 0.17, redCap, 8, 0.9, 16);

  // 底部推进喷口 + 发光尾焰核心
  m.beam([0, -0.44, 0], [0, -0.66, 0], 0.23, darkNozzle, 10, 1.32, 14);
  m.ellipsoid(0, -0.68, 0, 0.22, 0.14, 0.22, flameCyan, 7, 8, 4);

  // 3 片红金火箭稳定尾翼
  for (let i = 0; i < 3; i++) {
    const ang = (i / 3) * Math.PI * 2;
    const c = Math.cos(ang);
    const s = Math.sin(ang);
    const innerR = 0.28;
    const outerR = 0.56;
    m.beam([c * innerR, -0.18, s * innerR], [c * outerR, -0.52, s * outerR], 0.055, redCap, 4, 0.85, 16);
    m.beam([c * innerR, -0.44, s * innerR], [c * outerR, -0.52, s * outerR], 0.055, boltGold, 4, 0.85, 7);
  }

  // 正反双面立体发光 ⚡ 闪电标（醒目易辨）
  for (const face of [-0.36, 0.36]) {
    const dir = face < 0 ? 1 : -1;
    m.beam([dir * 0.06, 0.26, face], [dir * -0.12, 0.02, face], 0.052, boltGold, 5, 0.95, 7);
    m.beam([dir * -0.12, 0.02, face], [dir * 0.10, 0.02, face], 0.048, boltGold, 5, 0.95, 7);
    m.beam([dir * 0.10, 0.02, face], [dir * -0.07, -0.24, face], 0.052, boltGold, 5, 0.8, 7);
  }

  // 斜倾发光青色能量环
  addOrbitRing(m, 0.78, 0.02, 0.42, flameCyan, 16, 0.035);
  return new Float32Array(m.data);
}

// 2. 能量护盾徽章（立体六边形骑士护盾 + 银金浮雕边框 + 发光核心十字 + 护盾光环）
function buildItemShield(Mesh) {
  const m = new Mesh();
  const emerald = 0x10b981;
  const deepTeal = 0x0b7f66;
  const rimSilver = 0xeaf4ff;
  const rimGold = 0xffd65c;
  const coreCyan = 0x62fbff;
  const coreWhite = 0xffffff;

  // 护盾 6 顶点轮廓（宽肩尖底，经典护盾造型）
  const contour = [
    [0, 0.66],
    [0.52, 0.44],
    [0.48, -0.08],
    [0, -0.66],
    [-0.48, -0.08],
    [-0.52, 0.44],
  ];
  const halfThick = 0.14;
  // 前后立体凸面（中心微鼓，强立体感）
  const frontCenter = [0, 0.04, -halfThick - 0.12];
  const backCenter = [0, 0.04, halfThick + 0.12];
  for (let i = 0; i < contour.length; i++) {
    const a = contour[i];
    const b = contour[(i + 1) % contour.length];
    const af = [a[0], a[1], -halfThick];
    const bf = [b[0], b[1], -halfThick];
    const ab = [a[0], a[1], halfThick];
    const bb = [b[0], b[1], halfThick];
    // 前后盾面
    m.tri(frontCenter, bf, af, emerald, 16);
    m.tri(backCenter, ab, bb, emerald, 16);
    // 侧面厚度装甲
    m.quad(af, bf, bb, ab, deepTeal, 14);
    // 银金立边金属边框
    m.beam(af, bf, 0.062, i === 0 || i === 5 ? rimGold : rimSilver, 6, 1, 14);
    m.beam(ab, bb, 0.062, i === 0 || i === 5 ? rimGold : rimSilver, 6, 1, 14);
  }

  // 双面发光护盾核心菱形与十字能量纹
  for (const face of [-halfThick - 0.11, halfThick + 0.11]) {
    m.beam([0, 0.32, face], [0, -0.30, face], 0.055, coreWhite, 5, 1, 7);
    m.beam([-0.26, 0.08, face], [0.26, 0.08, face], 0.055, coreWhite, 5, 1, 7);
    m.ellipsoid(0, 0.08, face, 0.15, 0.15, 0.06, coreCyan, 7, 8, 5);
  }

  // 外围防护能量环
  addOrbitRing(m, 0.84, 0.0, -0.35, coreCyan, 16, 0.036);
  return new Float32Array(m.data);
}

// 3. 金色幸运问号星（3D 立体五角星徽章 + 双面发光大号 ? 问号 + 鎏金星环，彻底告别方盒子！）
function buildItemMystery(Mesh) {
  const m = new Mesh();
  const gold = 0xffb71c;
  const brightGold = 0xffe478;
  const trimGold = 0xd98a12;
  const qWhite = 0xffffff;
  const haloGold = 0xfff08a;

  // 立体五角星（10 个交替外尖/内谷顶点 + 前后鼓起星心）
  const outerR = 0.74;
  const innerR = 0.34;
  const ring = [];
  for (let i = 0; i < 10; i++) {
    const ang = Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 === 0 ? outerR : innerR;
    ring.push([Math.cos(ang) * r, Math.sin(ang) * r]);
  }
  const fApex = [0, 0, -0.26];
  const bApex = [0, 0, 0.26];
  for (let i = 0; i < 10; i++) {
    const a = ring[i];
    const b = ring[(i + 1) % 10];
    const af = [a[0], a[1], -0.06];
    const bf = [b[0], b[1], -0.06];
    const ab = [a[0], a[1], 0.06];
    const bb = [b[0], b[1], 0.06];
    m.tri(fApex, af, bf, i % 2 === 0 ? gold : brightGold, 16);
    m.tri(bApex, bb, ab, i % 2 === 0 ? gold : brightGold, 16);
    m.quad(af, ab, bb, bf, trimGold, 14);
    m.beam(af, bf, 0.035, brightGold, 5, 1, 14);
    m.beam(ab, bb, 0.035, brightGold, 5, 1, 14);
  }

  // 双面醒目发光 3D 问号 “?”（远距离一眼认出是随机幸运奖励！）
  for (const face of [-0.25, 0.25]) {
    const dir = face < 0 ? 1 : -1;
    // 问号上半弧
    m.beam([dir * -0.14, 0.16, face], [dir * -0.06, 0.28, face], 0.052, qWhite, 5, 1, 7);
    m.beam([dir * -0.06, 0.28, face], [dir * 0.10, 0.28, face], 0.052, qWhite, 5, 1, 7);
    m.beam([dir * 0.10, 0.28, face], [dir * 0.16, 0.16, face], 0.052, qWhite, 5, 1, 7);
    m.beam([dir * 0.16, 0.16, face], [dir * 0.01, 0.04, face], 0.052, qWhite, 5, 1, 7);
    m.beam([dir * 0.01, 0.04, face], [dir * 0.01, -0.08, face], 0.052, qWhite, 5, 1, 7);
    // 问号底部圆点
    m.ellipsoid(dir * 0.01, -0.22, face, 0.068, 0.068, 0.055, qWhite, 7, 7, 4);
  }

  // 外围鎏金星轨光环
  addOrbitRing(m, 0.90, 0.0, 0.36, haloGold, 18, 0.034);
  return new Float32Array(m.data);
}

// 奖励道具地面悬浮光环底座（紧贴路面，清晰标注道具所在车道与位置）
function buildItemHalo(Mesh, color = 0x48f5ff) {
  const m = new Mesh();
  addOrbitRing(m, 0.92, 0.06, 0, color, 18, 0.042);
  addOrbitRing(m, 0.56, 0.04, 0, 0xffffff, 12, 0.024);
  return new Float32Array(m.data);
}

export function shadowModelForVehicle(vehicle) {
  return vehicle === 'scooter' ? 'kartShadowScooter' : 'kartShadow';
}

// 车底接触阴影椭圆（贴合地面 groundY，起飞离地时拉开清晰视觉高度差；按两轮/四轮车型区分尺寸，避免窄车出现大黑盘）
function buildKartShadow(Mesh, halfWidth = 1.04, halfLength = 1.68) {
  const m = new Mesh();
  m.ellipsoid(0, 0.025, 0, halfWidth, 0.012, halfLength, 0x2e353f, 0, 14, 3);
  return new Float32Array(m.data);
}

// 弯道发光方向箭牌（左转 << / 右转 >>，深色底板 + 双发光橙黄箭头）
function buildTurnSign(Mesh, dir = 1) {
  const m = new Mesh();
  const post = 0x263038;
  const board = 0x162028;
  const amber = 0xffa62b;
  const bright = 0xfff0a8;
  // 双立柱 + 宽版指示牌
  for (const sx of [-1.0, 1.0]) {
    m.box(sx, 0, 0, 0.14, 2.0, 0.14, post, 14);
  }
  m.box(0, 1.6, 0, 3.0, 1.27, 0.12, board, 0);
  // 正反两面绘制发光方向箭头（dir > 0 指向右 +X，dir < 0 指向左 -X）
  for (const face of [-0.075, 0.075]) {
    const n = [0, 0, face < 0 ? -1 : 1];
    for (const cx of [-0.91, 0, 0.91]) {
      const tipX = cx + dir * 0.44;
      const tailX = cx - dir * 0.36;
      const innerTip = cx + dir * 0.08;
      const midY = 2.24;
      const topY = 2.73;
      const botY = 1.75;
      // 上臂
      m.quad(
        [tailX, topY, face],
        [cx, topY, face],
        [tipX, midY, face],
        [innerTip, midY, face],
        amber,
        7,
        n,
      );
      // 下臂
      m.quad(
        [innerTip, midY, face],
        [tipX, midY, face],
        [cx, botY, face],
        [tailX, botY, face],
        amber,
        7,
        n,
      );
    }
    // 顶部与底部高亮细边
    m.box(0, 2.81, face, 2.94, 0.05, 0.03, bright, 7);
    m.box(0, 1.61, face, 2.94, 0.05, 0.03, bright, 7);
  }
  return new Float32Array(m.data);
}

// 路面中心柔和发光引导箭头（双层暖金青 V 型贴地路标，清晰指路且不刺眼）
function buildRoadArrow(Mesh) {
  const m = new Mesh();
  const gold = 0xebd068;
  const cyan = 0x52dce8;
  const y = 0.11;
  const up = [0, 1, 0];
  for (const [z0, w, thick, color] of [
    [0.64, 1.32, 0.28, gold],
    [-0.14, 0.98, 0.24, cyan],
  ]) {
    const tipZ = z0 - 0.70;
    m.quad([-w, y, z0], [0, y, tipZ], [0, y, tipZ + thick], [-w, y, z0 + thick], color, 7, up);
    m.quad([0, y, tipZ], [w, y, z0], [w, y, z0 + thick], [0, y, tipZ + thick], color, 7, up);
  }
  return new Float32Array(m.data);
}

// 赛道左右边缘贴地发光路缘带（直道去掉垂直立柱，消除余光高频“栅栏闪烁”；急弯配低矮提示块）
function buildEdgeGuide(Mesh, color = 0x48dce8, withBeacon = false) {
  const m = new Mesh();
  // 贴地长条发光边线（干净平顺不挡景）
  m.box(0, -0.02, 0, 0.24, 0.13, 3.6, color, 7);
  if (withBeacon) {
    // 仅急弯处加低矮弯道反光标块
    m.box(0, 0.06, 0, 0.18, 0.30, 0.26, 0x1d2930, 14);
    m.box(0, 0.30, 0, 0.22, 0.14, 0.28, color, 7);
  }
  return new Float32Array(m.data);
}

// 整圈两条路缘一次烘焙。深色底衬在浅石材上可见，亮边在阴影里可见。
export function buildCourseEdges(Mesh, track, campus) {
  const mesh = new Mesh();
  for (const side of [-1, 1]) {
    const sections = track.samples.map(sp => {
      const edge = Math.max(1.5, sp.halfWidth - 0.35);
      return [-0.37, -0.25, -0.12, 0.32].map(delta => {
        const offset = side * (edge + delta);
        const x = sp.x + sp.nx * offset, z = sp.z + sp.nz * offset;
        const ground = campus.surface(x, z, sp.y);
        const y = ground !== null && Math.abs(ground - sp.y) < 0.85 ? ground : sp.y;
        return [x, y + 0.105, z];
      });
    });
    for (const [i, section] of sections.entries()) {
      const next = sections[(i + 1) % sections.length];
      const sp = track.samples[i];
      const outsideBend = side * sp.curvature < -0.012;
      const grid = sp.s < 65 || sp.s > track.length - 28;
      const stripe = outsideBend ? 0xffb52e : 0x72edf2;
      const curb = outsideBend || grid ? (i % 2 ? 0xf14337 : 0xfff4df) : 0x29383b;
      for (let j = 0; j < 3; j++) {
        mesh.quad(section[j], section[j + 1], next[j + 1], next[j],
          j === 1 ? stripe : j === 2 ? curb : 0x192635, j === 1 ? 7 : 3, [0, 1, 0]);
      }
    }
  }
  // 发车区的车位线和烧胎痕仅烘焙一次，与网格一同深度测试。
  for (let i = 0; i < 8; i++) {
    const sp = track.startPose(i, 8);
    const line = (x, z, width, length, color, lift) => {
      const c = Math.cos(sp.yaw), s = Math.sin(sp.yaw);
      const px = sp.x + x*c - z*s, pz = sp.z + x*s + z*c;
      const y = campus.surface(px, pz, sp.y);
      if (Number.isFinite(y) && Math.abs(y-sp.y) < .18)
        mesh.box(px, y+lift, pz, width, .006, length, color, 3, sp.yaw);
    };
    line(0,-2.2,2.48,.1,0xfff4dd,.037);
    for (const side of [-1,1]) {
      line(side*1.19,-1.76,.1,.84,0xfff4dd,.037);
      line(side*.87,.45,.19,2.45,0x434956,.027);
    }
  }
  return new Float32Array(mesh.data);
}

// 漂移白烟团
function buildSmokePuff(Mesh, radius = 0.44) {
  const m = new Mesh();
  m.ellipsoid(0, radius * 0.72, 0, radius, radius * 0.68, radius, 0xedf2f7, 0, 7, 4);
  return new Float32Array(m.data);
}

// 漂移火花 / 氮气火焰 / 护盾 / 路障锥
function buildTireMark(Mesh) {
  const mesh = new Mesh();
  mesh.quad([-.109,0,.44],[.109,0,.44],[.109,0,-.44],[-.109,0,-.44],0x23212a,3,[0,1,0]);
  return new Float32Array(mesh.data);
}

function buildSpark(Mesh, color) {
  const m = new Mesh();
  m.beam([0,.06,0],[0,.08,.38],.037,color,4,.06,7);
  return new Float32Array(m.data);
}

function buildNitroFlame(Mesh) {
  const m = new Mesh();
  m.beam([0, 0.36, 0.0], [0, 0.36, 1.45], 0.24, 0x3ef5ff, 7, 0.08, 7);
  m.beam([0, 0.36, 0.0], [0, 0.36, 0.85], 0.13, 0xffffff, 6, 0.1, 7);
  return new Float32Array(m.data);
}

function buildShieldAura(Mesh) {
  const m = new Mesh();
  const segs = 16;
  const r = 1.65;
  for (let i = 0; i < segs; i++) {
    const a0 = (i / segs) * Math.PI * 2;
    const a1 = ((i + 1) / segs) * Math.PI * 2;
    for (const h of [0.55, 1.25]) {
      m.beam(
        [Math.cos(a0) * r, h, Math.sin(a0) * r],
        [Math.cos(a1) * r, h, Math.sin(a1) * r],
        0.048,
        0x48f5ff,
        4,
        1,
        7,
      );
    }
  }
  return new Float32Array(m.data);
}

function buildIceBubble(Mesh) {
  const m = new Mesh();
  // 只在车身下半部绕行，追尾视角下不遮挡前方路面。
  for (const tilt of [-.18, .18]) addOrbitRing(m, 1.85, -.4, tilt, 0x41baff, 24, .019);
  for (let i = 0; i < 6; i++) {
    const a = i * Math.PI / 3;
    const x = Math.cos(a), y = Math.sin(a);
    m.beam([0, 1.85, 0], [x*.49, 1.85+y*.49, 0], .045, 0xeaffff, 5, .8, 7);
    for (const d of [-1, 1]) {
      m.beam([x*.25, 1.85+y*.25, 0], [x*.36+y*d*.12, 1.85+y*.36-x*d*.12, 0], .036, 0x7dd7ff, 4, .8, 7);
    }
  }
  return new Float32Array(m.data);
}

function buildHazardBanana(Mesh) {
  const m = new Mesh();
  addOrbitRing(m, 1.04, .06, 0, 0xffb41e, 20, .034);
  for (let i = 0; i < 4; i++) {
    const a = Math.PI * (.25 + i * .5);
    const x = Math.cos(a), z = Math.sin(a);
    m.beam([0, .45, 0], [x*.42, .12, z*.42], .19, 0xffb516, 6, 1, 7);
    m.beam([x*.42, .12, z*.42], [x*.9, .24, z*.9], .19, 0xffed67, 6, .18, 7);
  }
  m.beam([0, .32, 0], [.12, .83, 0], .2, 0xffda15, 7, .5, 7);
  m.beam([.12, .83, 0], [.14, .92, 0], .1, 0x67341b, 6);
  return new Float32Array(m.data);
}

function buildHazardCone(Mesh) {
  const m = new Mesh();
  m.box(0, 0, 0, 0.82, 0.10, 0.82, 0x242930, 0);
  m.beam([0, 0.10, 0], [0, 1.08, 0], 0.34, 0xff5a1c, 8, 0.18, 7);
  m.beam([0, 0.45, 0], [0, 0.68, 0], 0.25, 0xffffff, 8, 0.82, 7);
  return new Float32Array(m.data);
}

let cachedMeshes = null;

export function buildKartModels(Mesh) {
  if (cachedMeshes) return cachedMeshes;
  const itemNitro = buildItemNitro(Mesh);
  const itemShield = buildItemShield(Mesh);
  const itemMystery = buildItemMystery(Mesh);
  cachedMeshes = {
    ...buildAstra(Mesh),
    scooter: buildScooter(Mesh),
    shuttle: buildShuttle(Mesh),
    maybach: buildMaybach(Mesh),
    kartShadow: buildKartShadow(Mesh),
    kartShadowScooter: buildKartShadow(Mesh, 0.38, 1.02),
    boostPad: buildBoostPad(Mesh),
    jumpRamp: buildJumpRamp(Mesh),
    itemNitro,
    itemShield,
    itemMystery,
    itemBlue: itemNitro,
    itemGold: itemMystery,
    itemHaloBlue: buildItemHalo(Mesh, 0x3ef8ff),
    itemHaloGreen: buildItemHalo(Mesh, 0x36f0a8),
    itemHaloGold: buildItemHalo(Mesh, 0xffd858),
    ...buildSceneryModels(Mesh),
    turnSign: buildTurnSign(Mesh, 1),
    turnSignLeft: buildTurnSign(Mesh, -1),
    turnSignRight: buildTurnSign(Mesh, 1),
    roadArrow: buildRoadArrow(Mesh),
    edgeGuide: buildEdgeGuide(Mesh, 0x48dce8, false),
    edgeGuideTurn: buildEdgeGuide(Mesh, 0xf2a93b, true),
    checkpointMarker: buildEdgeGuide(Mesh, 0x7fffd4, true),
    smokeSmall: buildSmokePuff(Mesh, 0.32),
    smokeLarge: buildSmokePuff(Mesh, 0.56),
    sparkBlue: buildSpark(Mesh, 0x3cd4ff),
    sparkOrange: buildSpark(Mesh, 0xff9b28),
    sparkPurple: buildSpark(Mesh, 0xbe43ff),
    tireMark: buildTireMark(Mesh),
    nitroFlame: buildNitroFlame(Mesh),
    shieldAura: buildShieldAura(Mesh),
    hazardCone: buildHazardCone(Mesh),
    hazardBanana: buildHazardBanana(Mesh),
    iceBubble: buildIceBubble(Mesh),
  };
  return cachedMeshes;
}
