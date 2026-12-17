import { FLAG_VACANT } from './rules.js';

// 北向固定的桥区地图。底图与动态标记共用坐标变换，园区几何只绘制一次。
export function createBridgeRadar(canvas, course, layout, campus) {
  const size = canvas.width;
  const northRad = campus?.guideNorthRad ?? 0;
  const cos = Math.cos(northRad), sin = Math.sin(northRad);
  const rotate = ([x, z]) => [x * cos + z * sin, z * cos - x * sin];
  const bounds = course.boundary.map(rotate);
  const xs = bounds.map(p => p[0]), ys = bounds.map(p => p[1]);
  const minX = Math.min(...xs), maxX = Math.max(...xs);
  const minY = Math.min(...ys), maxY = Math.max(...ys);
  const scale = size / (Math.max(maxX - minX, maxY - minY) + 18);
  const offsetX = (size - (minX + maxX) * scale) / 2;
  const offsetY = (size - (minY + maxY) * scale) / 2;
  const ctx = canvas.getContext('2d');
  const base = canvas.ownerDocument.createElement('canvas');
  base.width = base.height = size;
  const g = base.getContext('2d');
  g.fillStyle = '#43534c';
  g.fillRect(0, 0, size, size);
  g.setTransform(scale * cos, -scale * sin, scale * sin, scale * cos, offsetX, offsetY);

  function trace(points, closed = false) {
    g.moveTo(...points[0]);
    for (let i = 1; i < points.length; i++) g.lineTo(...points[i]);
    if (closed) g.closePath();
  }
  g.beginPath();
  for (const shore of campus?.shorelines ?? []) trace(shore, true);
  g.fillStyle = '#243e4b';
  g.fill('evenodd');
  g.strokeStyle = '#667871';
  g.lineWidth = 0.9;
  g.stroke();
  for (const { points, width } of campus?.guideRoutes ?? []) {
    g.beginPath();
    trace(points);
    g.lineWidth = width;
    g.strokeStyle = '#67706f';
    g.stroke();
  }
  for (const { outline } of campus?.buildings ?? []) {
    g.beginPath();
    trace(outline, true);
    g.fillStyle = '#667373';
    g.fill();
    g.strokeStyle = '#344248';
    g.lineWidth = 1;
    g.stroke();
  }
  g.beginPath();
  trace(course.boundary, true);
  g.fillStyle = '#555e64';
  g.fill();
  g.strokeStyle = '#afb8b8';
  g.lineWidth = 1;
  g.stroke();
  g.fillStyle = '#bec4bf';
  for (const { min, max } of layout.cover) g.fillRect(min[0], min[2], max[0] - min[0], max[2] - min[2]);
  const zone = layout.breachZone;
  g.beginPath();
  g.arc(zone.x, zone.z, zone.radius, 0, Math.PI * 2);
  g.fillStyle = 'rgba(255,176,103,.27)';
  g.fill();
  g.strokeStyle = '#edb272';
  g.stroke();

  return function draw(players, viewer, viewYaw) {
    ctx.drawImage(base, 0, 0);
    for (const p of players) {
      if (p.id === viewer.id || p.team !== viewer.team || !(p.flags & 1) || (p.flags & FLAG_VACANT)) continue;
      const x = offsetX + (p.x * cos + p.z * sin) * scale;
      const y = offsetY + (p.z * cos - p.x * sin) * scale;
      ctx.beginPath();
      ctx.arc(x, y, 4.8, 0, Math.PI * 2);
      ctx.fillStyle = p.team === 0 ? '#73d7ff' : '#ffab70';
      ctx.fill();
      ctx.strokeStyle = '#233139';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
    ctx.save();
    ctx.translate(offsetX + (viewer.x * cos + viewer.z * sin) * scale, offsetY + (viewer.z * cos - viewer.x * sin) * scale);
    ctx.rotate(viewYaw - northRad);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, 38, -2.10, -1.04);
    ctx.fillStyle = 'rgba(236,250,255,.19)';
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.lineTo(7, 7);
    ctx.lineTo(0, 4);
    ctx.lineTo(-7, 7);
    ctx.closePath();
    ctx.fillStyle = '#fff';
    ctx.fill();
    ctx.strokeStyle = '#293946';
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.restore();
  };
}
