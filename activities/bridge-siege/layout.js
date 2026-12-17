// 中央大桥（月亮桥）攻守桥战术布局：出生点、北桥头突破区与桥面路障掩体。
import { insidePolygon, surfaceAt } from '../cf-trial/map.js';
import { NavGrid } from '../cf-trial/nav.js';

export const BREACH_RADIUS_M = 6.2;

function unitAxis(start, end, fallback) {
  if (Array.isArray(fallback) && fallback.length === 2) {
    const len = Math.hypot(fallback[0], fallback[1]);
    if (len > 1e-6) return [fallback[0] / len, fallback[1] / len];
  }
  const dx = end[0] - start[0];
  const dz = end[1] - start[1];
  const len = Math.hypot(dx, dz) || 1;
  return [dx / len, dz / len];
}

// 将桥面局部坐标 (alongM, acrossM) 转为世界坐标并贴合桥面高度
function makeBridgeMapper(bridgeStart, axis, boundary, terrain) {
  const [ux, uz] = axis;
  const rx = -uz;
  const rz = ux;
  const baseY = surfaceAt(bridgeStart[0], bridgeStart[1], 6.6, terrain) ?? 6.6;

  return function point(alongM, acrossM = 0) {
    const x = bridgeStart[0] + ux * alongM + rx * acrossM;
    const z = bridgeStart[1] + uz * alongM + rz * acrossM;
    const y = surfaceAt(x, z, baseY, terrain) ?? baseY;
    return { x, y, z };
  };
}

// 构造桥面 AABB 路障掩体（兼容 map.js 碰撞/射线与 NavGrid 寻路）
function makeCoverBox(cx, y, cz, halfW, height, halfD, kind) {
  return {
    min: [cx - halfW, y, cz - halfD],
    max: [cx + halfW, y + height, cz + halfD],
    kind,
  };
}

export function createBridgeLayout(course, terrain = null) {
  const bridgeStart = course.bridgeStart ?? [6.88, 56.76];
  const bridgeEnd = course.bridgeEnd ?? [49.02, -24.08];
  const boundary = course.boundary;
  const axis = unitAxis(bridgeStart, bridgeEnd, course.axis);
  const lengthM = Math.hypot(bridgeEnd[0] - bridgeStart[0], bridgeEnd[1] - bridgeStart[1]);
  const at = makeBridgeMapper(bridgeStart, axis, boundary, terrain);

  const northYaw = Math.atan2(axis[0], -axis[1]);
  const southYaw = Math.atan2(-axis[0], axis[1]);

  // 防守方：北桥头堵桥防线，朝南面向攻桥方
  const defenderOffsets = [
    [lengthM - 10, -3.2],
    [lengthM - 7, 0.0],
    [lengthM - 10, 3.2],
    [lengthM - 7, -1.7],
    [lengthM - 7, 1.7],
  ];
  const defenderSpawns = defenderOffsets.map(([along, across]) => {
    const p = at(along, across);
    return { x: p.x, y: p.y, z: p.z, yaw: southYaw };
  });

  // 进攻方（5 人，team 1）：南桥头集结出发，朝北攻桥
  const attackerOffsets = [
    [-8.5, -3.4],
    [-6.0, -1.7],
    [-8.5, 0.0],
    [-6.0, 1.7],
    [-8.5, 3.4],
  ];
  const attackerSpawns = attackerOffsets.map(([along, across]) => {
    const p = at(along, across);
    return { x: p.x, y: p.y, z: p.z, yaw: northYaw };
  });

  // 北桥头突破占领区（攻桥方突入并占领即可获胜）
  const breachCenter = at(lengthM - 2.5, 0);
  const breachZone = {
    x: breachCenter.x,
    y: breachCenter.y,
    z: breachCenter.z,
    radius: BREACH_RADIUS_M,
  };

  // 桥面战术掩体：南端掩体、中段交火路障与北端经典“堵桥”防线
  // 掩体错位排布，确保在 2m 导航网格下左/中/右三路均留出清晰通行通道，不卡 AI 与玩家
  const coverSpecs = [
    // 南桥头前哨掩体（进攻方起步掩护）
    [8, -3.2, 1.0, 1.25, 1.0, 'sandbag'],
    [12, 3.0, 1.05, 1.35, 1.05, 'crate'],
    // 南中段掩体
    [24, 0.2, 1.2, 1.5, 1.05, 'barrier'],
    [30, -3.5, 1.0, 1.25, 1.0, 'sandbag'],
    // 桥心交火带（左右错位，留出中路与侧翼通道）
    [42, 3.2, 1.15, 1.6, 1.05, 'crate'],
    [49, -2.9, 1.15, 1.6, 1.05, 'crate'],
    // 北中段压制掩体（错位留出宽中路）
    [60, 0.0, 1.15, 1.35, 1.0, 'barrier'],
    [66, -3.7, 0.95, 1.25, 0.95, 'sandbag'],
    [68, 3.7, 0.95, 1.25, 0.95, 'sandbag'],
    // 北桥头经典堵桥路障防线（错位架枪位，保留中路突破口）
    [lengthM - 18, -3.0, 1.15, 1.5, 1.0, 'barrier'],
    [lengthM - 13, 3.0, 1.15, 1.5, 1.0, 'barrier'],
  ];

  const cover = [];
  for (const [along, across, hw, h, hd, kind] of coverSpecs) {
    const p = at(along, across);
    if (!insidePolygon(p.x, p.z, boundary)) continue;
    cover.push(makeCoverBox(p.x, p.y, p.z, hw, h, hd, kind));
  }

  // AI 战术点位：防守卡点位 + 进攻三线推进路径点
  const defenderPosts = [
    at(lengthM - 12.5, -2.5),
    at(lengthM - 12.5, 2.5),
    at(69, 0.0),
    at(lengthM - 7, -2.8),
    at(lengthM - 5.5, 2.8),
  ];

  const laneSpecs = [
    // 左路
    [10, -4.0, 28, -4.2, 46, -4.2, 65, -4.2, lengthM - 11, -4.0, lengthM - 2.5, -1.2],
    // 中路
    [10, 0.0, 28, 1.6, 46, 0.0, 65, -1.0, lengthM - 11, 0.0, lengthM - 2.5, 0.0],
    // 右路
    [10, 4.0, 28, 4.0, 46, 4.2, 65, 4.2, lengthM - 11, 4.0, lengthM - 2.5, 1.2],
  ];
  const attackLanes = laneSpecs.map(coords => {
    const pts = [];
    for (let i = 0; i < coords.length; i += 2) pts.push(at(coords[i], coords[i + 1]));
    return pts;
  });

  const southSpawnCenter = at(-7.2, 0);
  const northSpawnCenter = at(lengthM - 8.5, 0);
  const deckY = at(0, 0).y;

  return {
    axis,
    lengthM,
    deckY,
    spawns: [defenderSpawns, attackerSpawns],
    breachZone,
    cover,
    defenderPosts,
    attackLanes,
    points: [
      [breachZone.x, breachZone.y, breachZone.z],
      [northSpawnCenter.x, northSpawnCenter.y, northSpawnCenter.z],
      [southSpawnCenter.x, southSpawnCenter.y, southSpawnCenter.z],
    ],
  };
}

// NavGrid 默认以 currentY=0 查询地面，在月亮桥跨水段会落到水面或桥下地面；
// 包装 surface 查询使其始终在桥面标高采样。
export function bridgeTerrainWrapper(terrain, deckY = 6.6) {
  if (!terrain) return null;
  return {
    ...terrain,
    surface: terrain.surface
      ? (x, z, currentY = 0) => terrain.surface(x, z, currentY < 2 ? deckY : currentY)
      : undefined,
  };
}

export function buildBridgeNav(terrain, boundary, deckY = 6.6) {
  return new NavGrid(bridgeTerrainWrapper(terrain, deckY), boundary);
}
