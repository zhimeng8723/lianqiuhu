// 程序化高质感 PBR 纹理、瞄具准星、弹孔贴花与晴朗战术环境反射生成器（按设备档位自适应分辨率，剔除冗余贴图加速手机启动）

import * as T from '../monster-rise/assets/three.module.js';

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

// 确定性伪随机，保证贴图锐利可控且不依赖 Math.random 抖动
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function configureTex(canvas, { repeatX = 1, repeatY = 1, srgb = true, anisotropy = 4, clamp = false } = {}) {
  const tex = new T.CanvasTexture(canvas);
  tex.wrapS = clamp ? T.ClampToEdgeWrapping : T.RepeatWrapping;
  tex.wrapT = clamp ? T.ClampToEdgeWrapping : T.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = anisotropy;
  if (srgb) tex.encoding = T.sRGBEncoding;
  tex.needsUpdate = true;
  return tex;
}

// 材质颜色由模型指定，贴图只控制明暗变化和表面粗糙度。
function buildGunMetal(anisotropy) {
  const size = 256;
  const c = makeCanvas(size, size);
  const ctx = c.getContext('2d');
  const rc = makeCanvas(size, size);
  const rctx = rc.getContext('2d');
  const rand = mulberry32(404);

  ctx.fillStyle = '#d2d5d9';
  ctx.fillRect(0, 0, size, size);
  rctx.fillStyle = '#b4b4b4';
  rctx.fillRect(0, 0, size, size);

  // 横向 CNC 拉丝细纹
  for (let y = 0; y < size; y++) {
    const d = Math.floor((rand() - 0.5) * 18);
    ctx.fillStyle = `rgb(${207 + d},${210 + d},${214 + d})`;
    ctx.fillRect(0, y, size, 1);
    const r = Math.max(98, Math.min(236, 188 + d * 2));
    rctx.fillStyle = `rgb(${r},${r},${r})`;
    rctx.fillRect(0, y, size, 1);
  }
  // 细微战术划痕与枪身面板缝
  for (let i = 0; i < 42; i++) {
    ctx.fillStyle = 'rgba(248,252,255,0.38)';
    ctx.fillRect(rand() * size, rand() * size, 10 + rand() * 34, 1);
    rctx.fillStyle = 'rgba(78,78,78,0.65)';
    rctx.fillRect(rand() * size, rand() * size, 10 + rand() * 34, 1);
  }

  return {
    map: configureTex(c, { repeatX: 2, repeatY: 2, srgb: true, anisotropy }),
    roughnessMap: configureTex(rc, { repeatX: 2, repeatY: 2, srgb: false, anisotropy }),
  };
}

// 5. 枪械防滑聚合物纹理（菱形防滑格纹）
function buildGunPolymer(anisotropy) {
  const size = 128;
  const c = makeCanvas(size, size);
  const ctx = c.getContext('2d');
  const bc = makeCanvas(size, size);
  const bctx = bc.getContext('2d');

  ctx.fillStyle = '#c2c1bd';
  ctx.fillRect(0, 0, size, size);
  bctx.fillStyle = '#606060';
  bctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = 'rgba(255,255,255,0.25)';
  bctx.strokeStyle = '#848484';
  ctx.lineWidth = 1;
  bctx.lineWidth = 1.5;
  for (let i = -size; i < size * 2; i += 8) {
    ctx.beginPath();
    ctx.moveTo(i, 0); ctx.lineTo(i + size, size);
    ctx.moveTo(i + size, 0); ctx.lineTo(i, size);
    ctx.stroke();
    bctx.beginPath();
    bctx.moveTo(i, 0); bctx.lineTo(i + size, size);
    bctx.moveTo(i + size, 0); bctx.lineTo(i, size);
    bctx.stroke();
  }
  return {
    map: configureTex(c, { repeatX: 3, repeatY: 3, srgb: true, anisotropy }),
    bumpMap: configureTex(bc, { repeatX: 3, repeatY: 3, srgb: false, anisotropy }),
  };
}

// 6. AK-47 胡桃木纹理
function buildGunWood(anisotropy) {
  const size = 256;
  const c = makeCanvas(size, size);
  const ctx = c.getContext('2d');
  const rand = mulberry32(505);
  ctx.fillStyle = '#d09869';
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 120; i++) {
    const y = rand() * size;
    ctx.strokeStyle = rand() > 0.35 ? `rgba(42,18,6,${0.12 + rand() * 0.16})` : `rgba(196,128,68,${0.1 + rand() * 0.08})`;
    ctx.lineWidth = 1 + rand() * 2.5;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(size * 0.33, y + (rand() - 0.5) * 14, size * 0.66, y + (rand() - 0.5) * 14, size, y);
    ctx.stroke();
  }
  return configureTex(c, { repeatX: 2, repeatY: 1, srgb: true, anisotropy });
}

// 近景丝印与镜片采用独立贴图，合批时复用同一材质。
function buildMarking(anisotropy) {
  const canvas = makeCanvas(256, 64);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffad47';
  for (let i = 0; i < 3; i++) {
    const x = i * 19;
    ctx.beginPath();
    ctx.moveTo(x, 53);
    ctx.lineTo(x + 17, 11);
    ctx.lineTo(x + 30, 11);
    ctx.lineTo(x + 13, 53);
    ctx.fill();
  }
  ctx.fillStyle = '#e8eee9';
  ctx.font = 'bold 32px monospace';
  ctx.fillText('LQ / 07', 80, 37);
  ctx.fillRect(82, 47, 130, 4);
  for (let i = 0; i < 4; i++) ctx.fillRect(222 + i * 8, 11, 4, 40);
  return configureTex(canvas, { clamp: true, anisotropy });
}

function buildCoating() {
  const canvas = makeCanvas(128, 128);
  const ctx = canvas.getContext('2d');
  const sheen = ctx.createLinearGradient(0, 0, 60, 128);
  sheen.addColorStop(0, '#438c9c');
  sheen.addColorStop(0.24, '#143449');
  sheen.addColorStop(0.63, '#081323');
  sheen.addColorStop(0.7, '#182339');
  sheen.addColorStop(1, '#744042');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, 128, 128);
  const glint = ctx.createRadialGradient(34, 32, 0, 34, 32, 42);
  glint.addColorStop(0, 'rgba(180,239,255,0.62)');
  glint.addColorStop(0.22, 'rgba(87,195,255,0.25)');
  glint.addColorStop(1, 'rgba(57,131,230,0)');
  ctx.fillStyle = glint;
  ctx.fillRect(0, 0, 128, 128);
  return configureTex(canvas, { clamp: true });
}

// 7. 真实全息 EOTech 瞄准环贴图（发光外环 + 中心 2px 红/绿点 + 四向刻度）
export function buildHoloReticle(colorHex) {
  const c = makeCanvas(128, 128);
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 128, 128);
  ctx.translate(64, 64);

  // 柔和发光底晕
  ctx.shadowColor = colorHex;
  ctx.shadowBlur = 4;
  ctx.strokeStyle = colorHex;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, 28, 0, Math.PI * 2);
  ctx.stroke();

  // 四向战术短刻线
  for (let i = 0; i < 4; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 2);
    ctx.beginPath();
    ctx.moveTo(24, 0);
    ctx.lineTo(36, 0);
    ctx.stroke();
    ctx.restore();
  }

  // 中心高亮瞄准点
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(0, 0, 4, 0, Math.PI * 2);
  ctx.fill();

  const tex = new T.CanvasTexture(c);
  tex.encoding = T.sRGBEncoding;
  return tex;
}

// 8. 弹孔焦痕贴花贴图（命中箱子/集装箱/墙面留下真实弹孔）
export function buildBulletHoleTex() {
  const c = makeCanvas(128, 128);
  const ctx = c.getContext('2d');
  const rand = mulberry32(808);
  ctx.clearRect(0, 0, 128, 128);
  ctx.translate(64, 64);

  // 外围烟熏焦晕
  const g = ctx.createRadialGradient(0, 0, 6, 0, 0, 48);
  g.addColorStop(0, 'rgba(10,10,12,0.95)');
  g.addColorStop(0.35, 'rgba(28,24,20,0.72)');
  g.addColorStop(0.7, 'rgba(42,38,34,0.22)');
  g.addColorStop(1, 'rgba(40,36,32,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, 48, 0, Math.PI * 2);
  ctx.fill();

  // 放射状冲击裂纹
  ctx.strokeStyle = 'rgba(16,14,12,0.78)';
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + (rand() - 0.5) * 0.35;
    const len = 18 + rand() * 24;
    ctx.lineWidth = 1.4 + rand() * 1.4;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 6, Math.sin(a) * 6);
    ctx.lineTo(Math.cos(a + 0.08) * len * 0.55, Math.sin(a + 0.08) * len * 0.55);
    ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len);
    ctx.stroke();
  }

  // 亮金属翻边 + 漆黑弹洞核心
  ctx.strokeStyle = 'rgba(210,198,176,0.45)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(0, 0, 11, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#070708';
  ctx.beginPath();
  ctx.arc(0, 0, 9.5, 0, Math.PI * 2);
  ctx.fill();

  const tex = new T.CanvasTexture(c);
  tex.encoding = T.sRGBEncoding;
  return tex;
}

// 9. 角色与掩体接地软影 AO 贴图（替代昂贵动态阴影，让士兵与木箱牢牢贴地不漂浮）
function buildBlobShadowTex() {
  const c = makeCanvas(128, 128);
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 8, 64, 64, 60);
  g.addColorStop(0, 'rgba(8,14,22,0.62)');
  g.addColorStop(0.55, 'rgba(8,14,22,0.28)');
  g.addColorStop(1, 'rgba(8,14,22,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return new T.CanvasTexture(c);
}

// 10. A / B 包点高对比度战术标志
export function buildCoverTexture() {
  const canvas = makeCanvas(256, 256);
  const ctx = canvas.getContext('2d');
  const panel = ctx.createLinearGradient(0, 15, 0, 228);
  panel.addColorStop(0, '#65766c');
  panel.addColorStop(1, '#3a4a43');
  ctx.fillStyle = '#26342f';
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = panel;
  ctx.fillRect(14, 15, 228, 226);
  for (let y = 56; y <= 184; y += 32) {
    ctx.fillStyle = '#283930';
    ctx.fillRect(26, y, 204, 9);
    ctx.fillStyle = '#829386';
    ctx.fillRect(26, y + 9, 204, 2);
  }
  ctx.fillStyle = '#a28d52';
  ctx.fillRect(21, 207, 214, 20);
  ctx.fillStyle = '#34362b';
  for (let x = 24; x <= 210; x += 23) {
    ctx.beginPath();
    ctx.moveTo(x, 227);
    ctx.lineTo(x + 11, 227);
    ctx.lineTo(x + 23, 207);
    ctx.lineTo(x + 12, 207);
    ctx.fill();
  }
  ctx.fillStyle = '#a0a99a';
  for (const x of [7, 249]) {
    for (const y of [8, 247]) {
      ctx.beginPath();
      ctx.arc(x, y, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  return configureTex(canvas, { clamp: true });
}

function buildSiteDecal(letter) {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 256, 256);

  // 六边形发光战术徽章
  ctx.fillStyle = 'rgba(20,28,38,0.68)';
  ctx.strokeStyle = 'rgba(255,184,64,0.92)';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.roundRect(22, 22, 212, 212, 24);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#ffd066';
  ctx.font = '900 144px Impact, "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(letter, 128, 122);

  ctx.fillStyle = 'rgba(255,235,190,0.88)';
  ctx.font = '800 24px sans-serif';
  ctx.fillText('SITE', 128, 204);

  const tex = new T.CanvasTexture(c);
  tex.encoding = T.sRGBEncoding;
  return tex;
}

// 不规则焰瓣、中心过曝光与细小飞星。纹理只在初始化时绘制。
export function buildMuzzleFlashTex() {
  const canvas = makeCanvas(256, 256);
  const ctx = canvas.getContext('2d');
  const rand = mulberry32(2468);
  ctx.translate(128, 128);
  const halo = ctx.createRadialGradient(0, 0, 0, 0, 0, 126);
  halo.addColorStop(0, 'rgba(255,223,128,0.9)');
  halo.addColorStop(0.35, 'rgba(255,139,32,0.32)');
  halo.addColorStop(1, 'rgba(255,76,12,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(-128, -128, 256, 256);
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 70; i++) {
    ctx.rotate(2.4);
    const lobe = Math.pow(Math.abs(Math.cos(i * 2.4 * 2.5)), 6);
    const length = (36 + 78 * lobe) * (0.6 + rand() * 0.5);
    const w = 4 + rand() * 11;
    const g = ctx.createLinearGradient(0, 0, length, 0);
    g.addColorStop(0, 'rgba(255,248,180,0.68)');
    g.addColorStop(0.58, 'rgba(255,155,30,0.44)');
    g.addColorStop(1, 'rgba(255,70,12,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, -w);
    ctx.quadraticCurveTo(length * 0.55, w * rand(), length, -w * 0.5);
    ctx.quadraticCurveTo(length * 0.55, w * 0.35, 0, w);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,195,80,0.9)';
    ctx.fillRect(32 + rand() * 75, 0, 1 + rand() ** 4 * 15, 0.4 + rand() * 1.25);
  }
  return configureTex(canvas, { clamp: true });
}

// 13. 柔和烟尘/火光云团贴图
export function buildSmokeTex() {
  const c = makeCanvas(128, 128);
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 58);
  g.addColorStop(0, 'rgba(248,248,252,0.78)');
  g.addColorStop(0.42, 'rgba(216,222,230,0.42)');
  g.addColorStop(0.76, 'rgba(182,190,200,0.14)');
  g.addColorStop(1, 'rgba(170,180,192,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new T.CanvasTexture(c);
  tex.encoding = T.sRGBEncoding;
  return tex;
}

// 14. 晴朗金午战术环境 IBL 反射贴图（与真实天空盒/太阳方向一致，大幅提升金属枪械与集装箱光泽）
export function buildWarehouseEnvMap(renderer) {
  const pmrem = new T.PMREMGenerator(renderer);
  const envScene = new T.Scene();
  envScene.background = new T.Color(0x6e95b8);

  // 天顶深蓝渐变穹顶
  const skyGeo = new T.SphereGeometry(28, 16, 12);
  const skyMat = new T.ShaderMaterial({
    side: T.BackSide,
    uniforms: {},
    vertexShader: `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec3 vDir;
      void main() {
        float h = clamp(vDir.y, -1.0, 1.0);
        vec3 zenith = vec3(0.18, 0.38, 0.66);
        vec3 horizon = vec3(0.84, 0.88, 0.92);
        vec3 ground = vec3(0.32, 0.30, 0.27);
        vec3 col = h >= 0.0
          ? mix(horizon, zenith, pow(h, 0.58))
          : mix(horizon * 0.72, ground, pow(-h, 0.45));
        vec3 sunDir = normalize(vec3(0.62, 0.48, 0.62));
        float sunAmt = max(dot(normalize(vDir), sunDir), 0.0);
        col += vec3(1.0, 0.85, 0.62) * pow(sunAmt, 10.0) * 0.65;
        col += vec3(2.4, 2.1, 1.65) * smoothstep(0.985, 0.999, sunAmt);
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const skyMesh = new T.Mesh(skyGeo, skyMat);
  envScene.add(skyMesh);

  // 暖色建筑与青蓝湖面反射块，让枪械侧面出现丰富冷暖金属反射带
  const bounceGeo = new T.PlaneGeometry(24, 9);
  const warmMat = new T.MeshBasicMaterial({ color: 0xb87654 });
  const lakeMat = new T.MeshBasicMaterial({ color: 0x3a8ca3 });
  const warmWall = new T.Mesh(bounceGeo, warmMat);
  warmWall.position.set(-18, 2, -6);
  warmWall.rotation.y = Math.PI / 2;
  const lakeWall = new T.Mesh(bounceGeo, lakeMat);
  lakeWall.position.set(18, -2, 8);
  lakeWall.rotation.y = -Math.PI / 2;
  envScene.add(warmWall, lakeWall);

  const rt = pmrem.fromScene(envScene, 0.03);
  skyGeo.dispose();
  skyMat.dispose();
  bounceGeo.dispose();
  warmMat.dispose();
  lakeMat.dispose();
  pmrem.dispose();
  return rt;
}

export function createWarehouseTextures(tier = { texScale: 1, anisotropy: 4 }) {
  const aniso = tier.anisotropy || 4;

  const gunMetal = buildGunMetal(aniso);
  const gunPolymer = buildGunPolymer(aniso);
  const gunWood = buildGunWood(aniso);
  const marking = buildMarking(aniso);
  const coating = buildCoating();
  const holoRed = buildHoloReticle('#ff3828');
  const holoGreen = buildHoloReticle('#46ff84');
  const bulletHole = buildBulletHoleTex();
  const blobShadow = buildBlobShadowTex();
  const decalA = buildSiteDecal('A');
  const decalB = buildSiteDecal('B');
  const muzzleFlash = buildMuzzleFlashTex();
  const smoke = buildSmokeTex();

  const all = [
    gunMetal.map,
    gunMetal.roughnessMap,
    gunPolymer.map,
    gunPolymer.bumpMap,
    gunWood,
    marking,
    coating,
    holoRed,
    holoGreen,
    bulletHole,
    blobShadow,
    decalA,
    decalB,
    muzzleFlash,
    smoke,
  ];

  return {
    gunMetal,
    gunPolymer,
    gunWood,
    marking,
    coating,
    holoRed,
    holoGreen,
    bulletHole,
    blobShadow,
    decalA,
    decalB,
    muzzleFlash,
    smoke,
    dispose() {
      for (const t of all) t.dispose();
    },
  };
}
