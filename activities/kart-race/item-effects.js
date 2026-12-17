// 沿用车灯的世界坐标投影。图形以车身半宽约 100 为单位，远处保留最小可见尺寸。
export const ITEM_COLORS = {
  nitro: '#46eaff', shield: '#4dffb4', emp: '#548aff', ice: '#85eaff',
  thunder: '#bd80ff', gust: '#40f4d6', banana: '#ffdf46', cone: '#ff8038',
};
const TAU = Math.PI * 2;

// 同一路径叠加半透明外沿和亮芯，在白天路面上也能分辨颜色。
function glow(ctx, color, width) {
  ctx.strokeStyle = color + '50';
  ctx.lineWidth = width * 3;
  ctx.stroke();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
  ctx.strokeStyle = '#f6ffff';
  ctx.lineWidth = width * .36;
  ctx.stroke();
}

function drawBolt(ctx, x, y, endX, endY, phase) {
  ctx.moveTo(x, y);
  const dx = endX-x, dy = endY-y;
  const length = Math.hypot(dx, dy);
  for (let i = 1; i < 10; i++) {
    const offset = Math.sin(i * 14.7 + phase) * (i % 2 ? 16 : 6) / length;
    ctx.lineTo(x + dx*i/10 - dy*offset, y + dy*i/10 + dx*offset);
  }
  ctx.lineTo(endX, endY);
}

function drawPulse(ctx, cast, t) {
  const radius = cast ? 66 + 240*t : 120 - 38*t;
  const y = cast ? 28 - 100*t : 0;
  ctx.beginPath();
  for (let i = 0; i < 3; i++) {
    const angle = t*5 + i*TAU/3;
    ctx.moveTo(radius*Math.cos(angle), y + radius*.32*Math.sin(angle));
    ctx.ellipse(0, y, radius, radius*.32, 0, angle, angle+1.82);
    ctx.moveTo((radius-12)*Math.cos(angle), y + (radius-12)*.32*Math.sin(angle));
    ctx.ellipse(0, y, radius-12, (radius-12)*.32, 0, angle, angle+1.12);
    drawBolt(ctx, Math.cos(angle)*radius, y+Math.sin(angle)*radius*.32,
      Math.cos(angle+1.8)*radius, y+Math.sin(angle+1.8)*radius*.32, i+t*16);
  }
  glow(ctx, ITEM_COLORS.emp, 4);
}

function drawIceTrail(ctx, destX, destY, t) {
  const flight = Math.min(1, t*1.35);
  for (let i = 9; i >= 0; i--) {
    const p = Math.max(0, flight - i*.033);
    const x = destX*p, y = -48 + (destY+48)*p - 115*Math.sin(p*Math.PI);
    const radius = (23-i*2) * (1 - .48*p);
    ctx.beginPath();
    ctx.arc(x,y,radius,0,TAU);
    ctx.fillStyle = i ? '#87f0ff70' : '#edffff';
    ctx.fill();
    if (!i) glow(ctx, ITEM_COLORS.ice, 5);
  }
}

function drawShards(ctx, type, t) {
  const ice = type === 'ice';
  for (let i = 0; i < 18; i++) {
    const angle = i*TAU/18 + .08*Math.sin(i*4);
    const r = 70 + 12*Math.cos(i*5) + t*(i%2 ? 148 : 84);
    const size = (i%3 ? 12 : 26)*(1-t*.6);
    ctx.save();
    ctx.translate(r*Math.cos(angle), r*.72*Math.sin(angle) + 110*t*t - 58*t);
    ctx.rotate(angle + (ice ? Math.sin(i*3)*4*t : 0));
    ctx.beginPath();
    ctx.moveTo(-size, 0);
    ctx.lineTo(0, ice ? -size*.46 : -4);
    ctx.lineTo(ice ? size*.68 : size*1.6, 0);
    ctx.lineTo(0, ice ? size*.46 : 4);
    ctx.closePath();
    ctx.fillStyle = ITEM_COLORS[type];
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.stroke();
    if (ice) {
      ctx.beginPath();
      ctx.moveTo(-size, 0);
      ctx.lineTo(0, -size*.46);
      ctx.lineTo(size*.68, 0);
      ctx.fillStyle = '#d9fcff';
      ctx.fill();
    }
    ctx.restore();
  }
}

function drawShield(ctx, t) {
  const r = 85 + 52*t;
  ctx.beginPath();
  ctx.ellipse(0, 0, r, r*.78, 0, 0, TAU);
  ctx.fillStyle = '#36ffc026';
  ctx.fill();
  for (let i = 0; i < 12; i++) {
    const angle = i*TAU/12 + t*.5;
    const x = (r-15)*Math.cos(angle), y = (r-15)*.78*Math.sin(angle);
    ctx.moveTo(x+12, y);
    for (let j = 1; j <= 6; j++) ctx.lineTo(x+12*Math.cos(j*TAU/6), y+12*Math.sin(j*TAU/6));
  }
  glow(ctx, ITEM_COLORS.shield, 3);
}

function drawWind(ctx, type, t) {
  const stars = type === 'banana';
  const color = ITEM_COLORS[type];
  for (let i = 0; i < 3; i++) {
    const angle = t*8 + TAU*i/3;
    const y = stars ? -74 : 65 - 44*i - 92*t;
    const r = stars ? 88 : 85 + 20*i + 44*t;
    ctx.beginPath();
    ctx.ellipse(0, y, r, r*.24, -.12, angle, angle + (stars ? 1.2 : 4.9));
    glow(ctx, color, 4);
    if (!stars) continue;
    ctx.beginPath();
    for (let j = 0; j < 10; j++) {
      const size = j%2 ? 8 : 18;
      ctx.lineTo(r*Math.cos(angle)+size*Math.sin(j*TAU/10), y+r*.24*Math.sin(angle)-size*Math.cos(j*TAU/10));
    }
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    ctx.stroke();
  }
}

function drawCast(ctx, type, t) {
  ctx.beginPath();
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const y = 40 + t*72 + i*18;
      if (type === 'nitro') {
        ctx.moveTo(side*(66+i*14), 18+i*5);
        ctx.lineTo(side*(120+i*35+t*70), y+90);
      } else {
        ctx.moveTo(side*(62+22*t), y-16);
        ctx.lineTo(side*22, y+9);
      }
    }
  }
  glow(ctx, ITEM_COLORS[type], 6);
}

export function drawItemEffect(ctx, camera, project, effect, kart, destination) {
  const { width, height } = ctx.canvas;
  const { type, cast, self, ageSec, durationSec } = effect;
  const t = ageSec / durationSec;
  const color = ITEM_COLORS[type];
  ctx.save();
  ctx.globalAlpha = Math.min(1, (1-t)*1.8);
  if (self && !cast) {
    // 边缘提示受击/格挡，中央赛道保持清晰，不改变相机或车辆朝向。
    ctx.save();
    ctx.scale(width, height);
    const edge = ctx.createRadialGradient(.5,.5,.34,.5,.5,.7);
    edge.addColorStop(0, color+'00');
    edge.addColorStop(.6, color+'55');
    edge.addColorStop(1, color+'ce');
    ctx.fillStyle = edge;
    ctx.fillRect(0,0,1,1);
    ctx.restore();
  }
  const center = project?.(camera, [kart.x, kart.y+.72, kart.z], width, height);
  if (center) {
    const scale = Math.max(.24, Math.min(height*.003, height*camera.zoom*.014/center.depth));
    ctx.translate(center.x, center.y);
    ctx.scale(scale, scale);
    ctx.lineJoin = ctx.lineCap = 'round';
    if (type === 'shield') drawShield(ctx,t);
    else if (type === 'emp') drawPulse(ctx,cast,t);
    else if (type === 'thunder') {
      ctx.beginPath();
      for (const side of [-1,1]) {
        drawBolt(ctx, side*56, -26, side*(cast ? 210 : 92), cast ? 148 : -center.y/scale, t*20+side);
        drawBolt(ctx, side*65, -24, side*144, cast ? 30 : -100, t*22);
      }
      glow(ctx,color,7);
    } else if (type === 'ice' && cast) {
      const end = destination && project(camera, [destination.x, destination.y+1, destination.z], width, height);
      drawIceTrail(ctx, end ? (end.x-center.x)/scale : 0, end ? (end.y-center.y)/scale : -140,t);
    } else if (type === 'gust' || (type === 'banana' && !cast)) drawWind(ctx,type,t);
    else if (cast) drawCast(ctx,type,t);
    else drawShards(ctx,type,t);
  }
  ctx.restore();
}
