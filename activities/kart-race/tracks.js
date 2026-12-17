// 练秋湖跑跑卡丁车赛道定义：外环赛道（简单）与内环赛道（较难），直接基于 Campus 真实道路几何。

export const OFF_TRACK_MARGIN_METERS = 10;

export function drivingHalfWidthMeters(track, sample) {
  return Math.max(1.8, sample.halfWidth) + (track.offTrackMarginMeters ?? OFF_TRACK_MARGIN_METERS);
}

export function drivableSurfaceY(campus, x, z, refY) {
  const y = campus.surface(x, z, refY);
  if (y === null || Math.abs(y - refY) > 1.35 || campus.buildingAt(x, z, 0.85, y)) return null;
  return y;
}

export const TRACK_DEFS = {
  outer: {
    id: 'outer',
    name: '外环赛道 · 练秋湖环园高速',
    shortName: '外环赛道',
    difficulty: '简单',
    laps: 1,
    summary: '沿真实园区外环车行道绕行全园 1 圈，宽阔平坦大直道起步，弯缓景美，穿行西南下沉隧道与四大水系桥梁。',
    minHalfWidthMeters: 2.5,
    maxHalfWidthMeters: 4.1,
    boostCount: 16,
    itemClusterCount: 12,
  },
  inner: {
    id: 'inner',
    name: '内环赛道 · 湖心双桥技术赛',
    shortName: '内环赛道',
    difficulty: '较难',
    laps: 2,
    summary: '月亮桥南侧发车，贴内线绕过 D8，跨彩虹桥衔接六角厅与 G 区街巷，出弯沿月亮桥冲线。共 2 圈。',
    minHalfWidthMeters: 2.2,
    maxHalfWidthMeters: 4.4,
    boostCount: 8,
    itemClusterCount: 9,
  },
};

// 导览图上两段陆路按行驶顺序排列；中间的桥面与引坡直接取自 Campus。
const INNER_D_STREETS = [
  [898, 730], [898, 770], [898, 794], [875, 794], [855, 794],
  [852, 790], [837, 777], [817, 766], [787, 760], [657, 759],
  // D8 西侧留出宽弧，过弯后沿东北方向对准彩虹桥。
  [637, 759], [626, 755], [613, 743], [610, 737], [610, 727],
  [616, 715], [642, 689], [651, 683], [657, 681],
];
const INNER_G_STREETS = [
  [720, 497], [728, 496], [735, 493], [740, 487], [742, 477],
  [742, 451], [742, 413], [723, 381],
  [742, 349], [779, 349], [794, 334], [800, 331], [851, 331],
  [856, 339], [856, 381], [886, 381], [886, 441], [847, 441],
  [847, 496], [907, 496], [940, 496], [941, 504], [952, 513], [975, 530],
];

// 以园区坐标锚定弯心检查线和出弯加速带，桥头、连续换向段留给车手控线。
const INNER_GATE_POINTS = [[610, 732], [824, 331], [847, 471]];
const INNER_BOOST_EXITS = [
  [810, 764], [734, 760], [669, 653], [742, 464],
  [807, 331], [886, 397], [866, 496], [930, 604],
];

function dist2D(a, b) {
  return Math.hypot(a[0] - b[0], a[1] - b[1]);
}

function wrapIndex(index, len) {
  return ((index % len) + len) % len;
}

function wrapAngleDelta(a, b) {
  return Math.atan2(Math.sin(b - a), Math.cos(b - a));
}

// 按顺序合并同向曲率，区分 S 弯的两次换向。弯道范围在建赛道时确定。
function collectTurns(samples, spacing) {
  const groups = [];
  for (const sp of samples) {
    if (Math.abs(sp.curvature) < 0.010) continue;
    const dir = Math.sign(sp.curvature);
    let turn = groups.at(-1);
    if (!turn || turn.dir !== dir || sp.s - turn.endS > 12) {
      turn = { dir, startS: sp.s, endS: sp.s, angleRad: 0 };
      groups.push(turn);
    }
    turn.endS = sp.s;
    turn.angleRad += Math.abs(sp.curvature) * spacing;
  }
  return groups.filter(turn => turn.angleRad >= 0.47);
}

export function detectUpcomingTurn(track, sMeters, speedMs = 22) {
  const position = sMeters >= 0 && sMeters < track.length ? sMeters : wrapIndex(sMeters, track.length);
  const horizon = Math.min(115, Math.max(42, Math.abs(speedMs) * 3.6));
  const distanceTo = s => (s - position + track.length) % track.length;
  let first = null;
  for (let i = 0; i < track.turns.length; i++) {
    const turn = track.turns[i];
    const inTurn = position >= turn.startS && position <= turn.endS;
    const distance = inTurn ? 0 : distanceTo(turn.startS);
    if (distance > horizon || (first && first.distanceMeters <= distance)) continue;
    const following = track.turns[(i + 1) % track.turns.length];
    const gap = (following.startS - turn.endS + track.length) % track.length;
    first = { dir: turn.dir, sharp: turn.angleRad >= 1.12, distanceMeters: distance, inTurn,
      nextDir: following !== turn && gap < Math.max(32, Math.abs(speedMs) * 1.8) ? following.dir : 0 };
  }
  return first;
}

// 三次 Bézier 穿过导览图控制点，共用街口切线；短控制柄限制窄路上的外摆。
function smoothStreetLoop(points) {
  const direction = (a, b) => {
    const length = dist2D(a, b);
    return [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
  };
  const tangents = points.map((p, i) => {
    const prev = points[wrapIndex(i - 1, points.length)];
    const next = points[wrapIndex(i + 1, points.length)];
    const a = direction(prev, p);
    const b = direction(p, next);
    const scale = Math.min(4, dist2D(prev, p) / 3, dist2D(p, next) / 3)
      / (Math.hypot(a[0] + b[0], a[1] + b[1]) || 1);
    return [(a[0] + b[0]) * scale, (a[1] + b[1]) * scale];
  });
  const curve = [];
  for (let i = 0; i < points.length; i++) {
    const j = (i + 1) % points.length;
    const a = points[i], b = points[j];
    const steps = Math.ceil(dist2D(a, b) / 2);
    for (let k = 0; k < steps; k++) {
      const t = k / steps, u = 1 - t;
      curve.push(a.map((start, axis) => {
        const end = b[axis];
        const handleOut = start + tangents[i][axis];
        const handleIn = end - tangents[j][axis];
        return u ** 3 * start + 3 * u * u * t * handleOut + 3 * u * t * t * handleIn + t ** 3 * end;
      }));
    }
  }
  return curve;
}

function resampleClosedLoop(rawPoints, stepMeters = 3.0) {
  const cleaned = [];
  for (const p of rawPoints) {
    if (!cleaned.length || dist2D(cleaned[cleaned.length - 1], p) > 0.25) {
      cleaned.push([p[0], p[1]]);
    }
  }
  if (cleaned.length > 2 && dist2D(cleaned[0], cleaned[cleaned.length - 1]) < 0.25) {
    cleaned.pop();
  }
  const cum = [0];
  for (let i = 0; i < cleaned.length; i++) {
    const a = cleaned[i];
    const b = cleaned[(i + 1) % cleaned.length];
    cum.push(cum[i] + dist2D(a, b));
  }
  const totalLen = cum[cum.length - 1];
  const count = Math.max(48, Math.round(totalLen / stepMeters));
  const spacing = totalLen / count;
  const pts = [];
  let seg = 0;
  for (let i = 0; i < count; i++) {
    const targetS = i * spacing;
    while (seg < cleaned.length - 1 && cum[seg + 1] < targetS) seg++;
    const a = cleaned[seg];
    const b = cleaned[(seg + 1) % cleaned.length];
    const segLen = Math.max(1e-6, cum[seg + 1] - cum[seg]);
    const t = Math.max(0, Math.min(1, (targetS - cum[seg]) / segLen));
    pts.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, targetS]);
  }
  return { pts, totalLen, spacing };
}

function buildOuterRawPoints(campus) {
  const segs = campus.ringRoads || [];
  const nwIdx = segs.findIndex(r => r.id === 'northwest-road');
  const ordered = nwIdx >= 0 ? [...segs.slice(nwIdx), ...segs.slice(0, nwIdx)] : segs;
  const points = ordered.flatMap(r => Array.from(r.points).slice(0, -1));
  // 将起点移至东南环湖平坦宽阔大直道（前方 300+ 米零陡坡直道，视野开阔舒展）
  const anchor = [420, 218];
  let bestIdx = 0;
  let bestDist = Infinity;
  for (let i = 0; i < points.length; i++) {
    const d = dist2D(points[i], anchor);
    if (d < bestDist) {
      bestDist = d;
      bestIdx = i;
    }
  }
  return [...points.slice(bestIdx), ...points.slice(0, bestIdx)];
}

function buildInnerRawPoints(campus) {
  const bridgePath = name => campus.bridges.find(b => b.name === name).path;
  const northApproach = bridgePath('月亮桥北引桥');
  // G 区街巷在北引坡中部汇入，顺着桥轴回正后直抵发车线。
  const points = [
    ...INNER_D_STREETS.map(campus.mapPoint),
    ...bridgePath('彩虹桥 D 区引坡'),
    ...bridgePath('彩虹桥').slice(1),
    ...bridgePath('彩虹桥 G 区引坡').slice().reverse().slice(1),
    ...INNER_G_STREETS.map(campus.mapPoint),
    ...northApproach.slice(Math.floor(northApproach.length / 2)),
    ...bridgePath('月亮桥（中央大道一号桥）').slice().reverse().slice(1),
    ...bridgePath('月亮桥南引桥').slice().reverse().slice(1),
  ];
  return smoothStreetLoop(points);
}

function measureHalfWidth(campus, x, z, y, nx, nz, minHalf, maxHalf) {
  let left = maxHalf;
  let right = maxHalf;
  for (const side of [-1, 1]) {
    let clear = 0;
    for (let r = 0.6; r <= maxHalf; r += 0.6) {
      const sx = x + nx * side * r;
      const sz = z + nz * side * r;
      const sy = campus.surface(sx, sz, y);
      const bld = campus.buildingAt(sx, sz, 0.3, y);
      if (sy === null || Math.abs(sy - y) > 0.85 || bld) break;
      clear = r;
    }
    if (side < 0) left = clear;
    else right = clear;
  }
  return Math.max(minHalf, Math.min(maxHalf, Math.min(left, right) + 0.35));
}

// 在有足够平地的路肩安置赛事设施。模型正面朝赛道，沿路长度及纵深均计入选址。
function buildTrackScenery(campus, track) {
  const props = [];
  const footprints = {
    raceStand: [5.2, 2.0], pitTent: [2.4, 1.9], pitWall: [2.8, 1.2],
    coralBanner: [1.15, .7], lakeBanner: [1.15, .7],
  };
  function place(model, s, side, gap) {
    const [halfLength, halfDepth] = footprints[model];
    for (const shift of [0, 3, -3]) {
      const at = sampleTrackAt(track, s + shift);
      const lateral = side * (at.halfWidth + gap + halfDepth);
      const x = at.x + at.nx * lateral, z = at.z + at.nz * lateral;
      const y = campus.surface(x, z, at.y);
      if (!Number.isFinite(y) || Math.abs(y-at.y) > 2 || campus.buildingAt(x,z,halfDepth,y)) continue;
      const fits = [-halfLength,0,halfLength].every(along => [-halfDepth,halfDepth].every(across => {
        const px = x + at.tx*along + at.nx*across, pz = z + at.tz*along + at.nz*across;
        if (campus.buildingAt(px,pz,.35,y)) return false;
        const floor = campus.surface(px,pz,y);
        if (campus.isWater([px,pz])) {
          const deck = campus.bridgeDeckAt(px,pz);
          if (!Number.isFinite(deck) || Math.abs(deck-floor) > .25) return false;
        }
        return Number.isFinite(floor) && Math.abs(floor-y) < .44;
      }));
      if (!fits) continue;
      const isBanner = model === 'coralBanner' || model === 'lakeBanner';
      const angle = isBanner ? side * .96 : side * Math.PI/2;
      props.push({model, id:`scenery-${track.id}-${props.length}`, position:[x,y,z], yaw:at.yaw+angle});
      return;
    }
  }
  const banner = track.id === 'outer' ? 'coralBanner' : 'lakeBanner';
  for (const s of [-12, 7, 26, 45]) {
    place('pitWall', s, -1, .65);
    place('pitWall', s, 1, .65);
  }
  for (const s of [4, 20]) place('raceStand', s, -1, 4.4);
  for (const s of [-4, 13, 29]) place('pitTent', s, 1, 4.2);
  for (const s of [-8, 33, 41]) place('pitTent', s, -1, 4.4);
  const bannerGap = track.id === 'inner' ? .65 : 1.8;
  for (const s of [-18, 19, 37, 54]) {
    place(banner, s, -1, bannerGap);
    place(banner, s, 1, bannerGap);
  }
  const balloonAt = sampleTrackAt(track, 39);
  props.push({model:'cupBalloon', id:`balloon-${track.id}`, yaw:0, position:[
    balloonAt.x+balloonAt.nx*31, balloonAt.y+8.5, balloonAt.z+balloonAt.nz*31,
  ]});
  // 沿途布置疏密相间的观赛点，避开高架下方及隧道内部。
  const sectorCount = track.id === 'outer' ? 14 : 9;
  for (let sector=1; sector<sectorCount; sector++) {
    const s = sector * track.length / sectorCount;
    const at = sampleTrackAt(track,s);
    if (campus.surface(at.x,at.z) > at.y+1) continue;
    const side = at.curvature > 0 ? -1 : 1;
    place(banner,s-8,side,2);
    place('pitWall',s,side,.85);
    place(banner,s+8,side,2);
    if (sector%3 === 1) place('pitTent',s,side,4.6);
    if (sector%3 === 2) place('raceStand',s,side,5);
  }
  return props;
}

export function buildTrack(campus, trackId = 'outer') {
  const def = TRACK_DEFS[trackId] || TRACK_DEFS.outer;
  const raw = def.id === 'inner' ? buildInnerRawPoints(campus) : buildOuterRawPoints(campus);
  const { pts, totalLen, spacing } = resampleClosedLoop(raw, 3.0);
  const n = pts.length;

  let prevY = campus.surface(pts[0][0], pts[0][1]);
  if (prevY === null) prevY = campus.ground(pts[0][0], pts[0][1]);
  let prevX = pts[0][0];
  let prevZ = pts[0][1];

  const samples = new Array(n);
  for (let i = 0; i < n; i++) {
    const prev = pts[wrapIndex(i - 1, n)];
    const curr = pts[i];
    const next = pts[wrapIndex(i + 1, n)];
    const dx = next[0] - prev[0];
    const dz = next[1] - prev[1];
    const dLen = Math.hypot(dx, dz) || 1;
    const tx = dx / dLen;
    const tz = dz / dLen;
    // 右法向（面朝 forward=(tx,tz) 时的右侧方向）：[ -tz, tx ]
    const nx = -tz;
    const nz = tx;
    // 场景约定：yaw=0 朝向 -Z，forward = [sin(yaw), -cos(yaw)]
    const yaw = Math.atan2(tx, -tz);
    // 按 0.5m 子步连续追踪路面高程，确保穿过西南隧道时紧贴隧道底层路面而非顶部花园
    const subSteps = Math.max(1, Math.ceil(Math.hypot(curr[0] - prevX, curr[1] - prevZ) / 0.5));
    let y = prevY;
    for (let st = 1; st <= subSteps; st++) {
      const sx = prevX + ((curr[0] - prevX) * st) / subSteps;
      const sz = prevZ + ((curr[1] - prevZ) * st) / subSteps;
      const qy = campus.surface(sx, sz, y);
      if (qy !== null) y = qy;
    }
    prevX = curr[0];
    prevZ = curr[1];
    prevY = y;
    const halfWidth = measureHalfWidth(
      campus,
      curr[0],
      curr[1],
      y,
      nx,
      nz,
      def.minHalfWidthMeters,
      def.maxHalfWidthMeters,
    );
    samples[i] = {
      index: i,
      s: curr[2],
      x: curr[0],
      y,
      z: curr[1],
      tx,
      tz,
      nx,
      nz,
      yaw,
      halfWidth,
      curvature: 0,
    };
  }

  // 计算平滑曲率，用于弯道导向箭牌与加速带避让急弯
  for (let i = 0; i < n; i++) {
    const a = samples[wrapIndex(i - 3, n)];
    const b = samples[wrapIndex(i + 3, n)];
    const dYaw = wrapAngleDelta(a.yaw, b.yaw);
    samples[i].curvature = dYaw / (6 * spacing);
  }

  const geometry = { samples, length: totalLen, spacing };
  const turns = collectTurns(samples, spacing);
  const atPlanPoint = point => projectToTrack(geometry, ...campus.mapPoint(point)).sample;
  const checkpoints = def.id === 'inner' ? INNER_GATE_POINTS.map(atPlanPoint) : null;
  const gateMarkers = [];
  if (checkpoints) {
    for (const [i, gate] of [samples[0], ...checkpoints].entries()) {
      const halfWidth = drivingHalfWidthMeters(def, gate);
      for (const side of [-1, 1]) {
        // 标记沿路肩向外放到可达边缘，避免埋进墙里或悬在桥外。
        const marker = { id: `gate-${i}-${side}`, x: gate.x, y: gate.y, z: gate.z, yaw: gate.yaw };
        const steps = Math.ceil(halfWidth / 0.5);
        for (let step = 1; step <= steps; step++) {
          const offset = side * halfWidth * step / steps;
          const x = gate.x + offset * gate.nx;
          const z = gate.z + offset * gate.nz;
          const y = drivableSurfaceY(campus, x, z, gate.y);
          if (y === null) break;
          Object.assign(marker, { x, y, z });
        }
        gateMarkers.push(marker);
      }
    }
  }
  // 内环按出弯走线布设；外环沿环园公路均匀布设。
  const boostPads = [];
  const padDistances = def.id === 'inner'
    ? INNER_BOOST_EXITS.map(point => atPlanPoint(point).s)
    : Array.from({ length: def.boostCount }, (_, k) => (k + 0.5) * totalLen / def.boostCount);
  for (const [k, baseS] of padDistances.entries()) {
    if (baseS < 45 || baseS > totalLen - 35) continue;
    const sample = sampleTrackAt(geometry, baseS);
    const lateral = ((k % 3) - 1) * Math.min(1.1, sample.halfWidth * 0.35);
    boostPads.push({
      id: `bp-${def.id}-${k}`,
      s: baseS,
      lateral,
      x: sample.x + sample.nx * lateral,
      y: sample.y + 0.05,
      z: sample.z + sample.nz * lateral,
      yaw: sample.yaw,
      radius: 2.8,
    });
  }

  // 奖励道具组（每组横排 2~3 个：超级氮气火箭瓶 / 能量护盾徽章 / 金色幸运问号星，造型清晰、所见即所得）
  const itemBoxes = [];
  const itemKinds = ['nitro', 'mystery', 'shield'];
  const clusterStep = totalLen / def.itemClusterCount;
  let boxId = 0;
  for (let c = 0; c < def.itemClusterCount; c++) {
    const baseS = (c + 0.35) * clusterStep;
    if (baseS < 60 || baseS > totalLen - 40) continue;
    const sample = sampleTrackAt({ samples, length: totalLen, spacing }, baseS);
    const lanes = sample.halfWidth >= 3.1
      ? (() => {
          const spread = Math.max(2.2, Math.min(2.85, sample.halfWidth - 0.95));
          return [-spread, 0, spread];
        })()
      : (() => {
          const spread = Math.max(1.5, Math.min(2.1, sample.halfWidth - 0.85));
          return [-spread, spread];
        })();
    for (let li = 0; li < lanes.length; li++) {
      const lat = lanes[li];
      // 窄路也给一条进攻路线，另一侧轮换氮气和护盾。
      const kind = lanes.length === 2
        ? (li === c % 2 ? 'mystery' : c % 2 ? 'shield' : 'nitro')
        : itemKinds[(c + li) % itemKinds.length];
      itemBoxes.push({
        id: boxId++,
        s: baseS,
        lateral: lat,
        x: sample.x + sample.nx * lat,
        groundY: sample.y,
        y: sample.y + 1.24,
        z: sample.z + sample.nz * lat,
        kind,
        gold: kind === 'mystery',
        radius: 0.95,
      });
    }
  }

  // 同一弯的预告牌和弯心牌指向一致；相邻弯的预告限在前一弯出口之后。
  const turnMarkers = [];
  for (const [i, turn] of turns.entries()) {
    const prev = turns[wrapIndex(i - 1, turns.length)];
    const gap = (turn.startS - prev.endS + totalLen) % totalLen;
    const positions = [(turn.startS + turn.endS) / 2];
    if (gap > 18) positions.unshift(turn.startS - Math.min(30, gap / 2));
    for (const s of positions) {
      const sp = sampleTrackAt(geometry, s);
      const incoming = sampleTrackAt(geometry, s - 9);
      const offset = -turn.dir * (sp.halfWidth + 0.5);
      const x = sp.x + sp.nx * offset, z = sp.z + sp.nz * offset;
      const ground = campus.surface(x, z, sp.y);
      turnMarkers.push({ id: `tm-${def.id}-${turnMarkers.length}`, s: sp.s, dir: turn.dir, x, z,
        y: ground !== null && Math.abs(ground - sp.y) < 1 ? ground : sp.y, yaw: incoming.yaw });
    }
  }

  // 坡顶里程，留足高速落地和入弯距离，避开隧道、道具排和检查线。
  const rampDistances = def.id === 'inner' ? [226, 440, 1182] : [56, 810, 1478, 2050, 2505, 2890, 3250];
  const ramps = rampDistances.filter(s => s < totalLen - 50).map(s => ({
    ...sampleTrackAt(geometry, s), id: `jump-${def.id}-${s}`,
  }));

  // 2. 路面中心柔和引导箭头（舒缓间距：直道每 24m，弯道/窄路每 14m，清晰指路且无频闪压迫感）
  const roadArrows = [];
  let lastArrowS = 14;
  for (let i = 0; i < n; i++) {
    const sp = samples[i];
    if (sp.s < 20 || sp.s > totalLen - 18) continue;
    const isCornerOrNarrow = Math.abs(sp.curvature) > 0.020 || sp.halfWidth < 3.0;
    const minGap = isCornerOrNarrow ? 8 : 24;
    if (sp.s - lastArrowS < minGap) continue;
    if (boostPads.some(bp => Math.abs(bp.s - sp.s) < 7.5)) continue;
    if (ramps.some(r => Math.abs(r.s - sp.s) < 10)) continue;
    roadArrows.push({
      id: `ra-${def.id}-${i}`,
      s: sp.s,
      x: sp.x,
      y: sp.y + 0.30,
      z: sp.z,
      yaw: sp.yaw,
    });
    lastArrowS = sp.s;
  }

  // 3. 赛道两侧贴地发光边线（直道低矮长带无立柱防频闪，急弯换橙色强调轮廓）
  const edgeGuides = [];
  let lastEdgeS = -999;
  for (let i = 0; i < n; i++) {
    const sp = samples[i];
    const sharp = Math.abs(sp.curvature) > 0.028;
    const gridStraight = sp.s < 62 || sp.s > totalLen - 26;
    const kerb = (gridStraight || sharp) && Math.abs(samples[(i+1)%n].y - sp.y) < .1;
    const minGap = kerb ? spacing * 1.95 : sharp ? 11 : 18;
    if (sp.s - lastEdgeS < minGap) continue;
    const edgeOffset = Math.max(1.85, sp.halfWidth - 0.10);
    for (const side of [-1, 1]) {
      const gx = sp.x + sp.nx * side * edgeOffset;
      const gz = sp.z + sp.nz * side * edgeOffset;
      const gy = campus.surface(gx, gz, sp.y);
      edgeGuides.push({
        id: `eg-${def.id}-${i}-${side > 0 ? 'r' : 'l'}`,
        s: sp.s,
        sharp,
        model: kerb ? 'raceKerb' : sharp ? 'edgeGuideTurn' : 'edgeGuide',
        x: gx,
        y: gy !== null && Math.abs(gy - sp.y) < 0.8 ? gy : sp.y,
        z: gz,
        yaw: sp.yaw,
      });
    }
    lastEdgeS = sp.s;
  }

  // 小地图边界
  let minX = Infinity;
  let maxX = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  for (const s of samples) {
    if (s.x < minX) minX = s.x;
    if (s.x > maxX) maxX = s.x;
    if (s.z < minZ) minZ = s.z;
    if (s.z > maxZ) maxZ = s.z;
  }

  const track = {
    ...def,
    length: totalLen,
    spacing,
    samples,
    boostPads,
    ramps,
    checkpoints,
    gateMarkers,
    itemBoxes,
    turnMarkers,
    turns,
    roadArrows,
    edgeGuides,
    minimapBounds: { minX, maxX, minZ, maxZ },
  };
  track.scenery = buildTrackScenery(campus, track);

  // 发车格（最多 5 辆车交错排在起跑线后方）
  track.startPose = (slotIndex = 0, total = 1) => {
    const row = Math.floor(slotIndex / 2);
    const col = total === 1 ? 0 : slotIndex % 2 === 0 ? -1 : 1;
    const backMeters = 5.5 + row * 6.0;
    const s = ((totalLen - backMeters) % totalLen + totalLen) % totalLen;
    const sp = sampleTrackAt(track, s);
    const lat = col * Math.min(1.55, sp.halfWidth * 0.45);
    return {
      x: sp.x + sp.nx * lat,
      y: sp.y,
      z: sp.z + sp.nz * lat,
      yaw: sp.yaw,
      s,
      index: sp.index,
      lateral: lat,
    };
  };

  return track;
}

export function sampleTrackAt(track, sMeters) {
  const { samples, length, spacing } = track;
  const n = samples.length;
  const wrapped = ((sMeters % length) + length) % length;
  const f = wrapped / spacing;
  const i0 = Math.floor(f) % n;
  const i1 = (i0 + 1) % n;
  const t = f - Math.floor(f);
  const a = samples[i0];
  const b = samples[i1];
  const dyaw = wrapAngleDelta(a.yaw, b.yaw);
  const yaw = a.yaw + dyaw * t;
  const tx = Math.sin(yaw);
  const tz = -Math.cos(yaw);
  return {
    index: i0,
    s: wrapped,
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t,
    z: a.z + (b.z - a.z) * t,
    tx,
    tz,
    nx: -tz,
    nz: tx,
    yaw,
    halfWidth: a.halfWidth + (b.halfWidth - a.halfWidth) * t,
    curvature: a.curvature + (b.curvature - a.curvature) * t,
  };
}

export function projectToTrack(track, x, z, hintIndex = -1) {
  const { samples, length } = track;
  const n = samples.length;
  let bestIdx = 0;
  let bestDistSq = Infinity;

  if (hintIndex >= 0 && hintIndex < n) {
    // 局部窗口搜索（±28 个采样点 ≈ ±84m），O(1) 常数开销
    for (let d = -28; d <= 28; d++) {
      const idx = wrapIndex(hintIndex + d, n);
      const sp = samples[idx];
      const dx = x - sp.x;
      const dz = z - sp.z;
      const dSq = dx * dx + dz * dz;
      if (dSq < bestDistSq) {
        bestDistSq = dSq;
        bestIdx = idx;
      }
    }
  }
  // 距离偏远或无提示时退回全赛道搜索（放宽窗口支持 10m 偏离赛道范围）
  if (bestDistSq > 550) {
    for (let i = 0; i < n; i++) {
      const sp = samples[i];
      const dx = x - sp.x;
      const dz = z - sp.z;
      const dSq = dx * dx + dz * dz;
      if (dSq < bestDistSq) {
        bestDistSq = dSq;
        bestIdx = i;
      }
    }
  }

  const sp = samples[bestIdx];
  const dx = x - sp.x;
  const dz = z - sp.z;
  const along = dx * sp.tx + dz * sp.tz;
  const lateral = dx * sp.nx + dz * sp.nz;
  const s = ((sp.s + along) % length + length) % length;
  return {
    index: bestIdx,
    s,
    lateral,
    distSq: bestDistSq,
    sample: sampleTrackAt(track, s),
  };
}
