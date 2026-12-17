// 车灯、喷口和胎烟跟随世界坐标，软边光斑只在进入比赛时生成。
function makeSprite(color, hot) {
  const image = document.createElement('canvas');
  image.width = image.height = 128;
  const context = image.getContext('2d');
  const glow = context.createRadialGradient(64, 64, 0, 64, 64, 64);
  glow.addColorStop(0, hot ? '#fff' : color);
  glow.addColorStop(.17, color);
  glow.addColorStop(.45, color + '55');
  glow.addColorStop(1, color + '00');
  context.fillStyle = glow;
  context.fillRect(0, 0, 128, 128);
  return image;
}

export function createRaceLights(ctx, project) {
  const tail = makeSprite('#ff1c22', false);
  const violet = makeSprite('#ab36ff', true);
  const blue = makeSprite('#198fff', true);
  const gold = makeSprite('#ff690d', true);
  const smoke = makeSprite('#d2d9e3', false);
  function stamp(sprite, point, rx, ry, alpha) {
    ctx.globalAlpha = alpha;
    ctx.drawImage(sprite, point.x - rx, point.y - ry, rx*2, ry*2);
  }
  return function drawLights(camera, kart, particles, braking, timeSec, dip) {
    if (!project) return;
    const {width, height} = ctx.canvas;
    const yaw = kart.yaw + kart.visualSlipRad;
    const c = Math.cos(yaw), s = Math.sin(yaw);
    const astra = kart.vehicle === 'astra';
    const anchor = (x, y, z) => project(camera, [
      kart.x + x*c - z*s, kart.y + .03 + y + (astra ? kart.lift + x*kart.roll - z*kart.pitch : -dip), kart.z + z*c + x*s,
    ], width, height);
    const scooter = kart.vehicle === 'scooter';
    const rear = astra ? 1.56 : scooter ? 1.06 : kart.vehicle === 'maybach' ? 2.01 : 1.75;
    const boosting = kart.boostRemainingSec > 0 || kart.miniTurboSec > 0;
    const turbo = kart.miniTurboSec > 0 && kart.miniTurboPower > 10 ? violet : kart.miniTurboSec > 0 && kart.miniTurboPower >= 8 ? gold : blue;
    const scale = height * (width < height ? .73 : .895) * camera.zoom;
    ctx.save();
    for (const p of particles) {
      if (p.model !== 'smokeSmall') continue;
      const point = project(camera,[p.x,p.y,p.z],width,height);
      if (!point || point.depth < 1) continue;
      const life = Math.min(1,p.life / .34);
      const radius = scale * (1.04 - .76*life) / point.depth;
      stamp(smoke, point, radius, radius*.72, life*.48);
    }
    ctx.globalCompositeOperation = 'lighter';
    for (const side of scooter ? [0] : [-1,1]) {
      const lamp = astra ? anchor(side*.387, .50, 1.44) : anchor(side*.62, .62, rear);
      if (!lamp || lamp.depth < 1) continue;
      const unit = scale / lamp.depth;
      stamp(tail,lamp,unit*.53,unit*.34,braking ? .95 : .28);
      if (braking) stamp(tail,lamp,unit*.96,unit*.09,.58);
      if (!boosting) continue;
      const start = astra ? anchor(side*.429, .334, rear) : anchor(side*.62, .32, rear);
      const pulse = Math.sin(timeSec*37 + side);
      const end = anchor(side*(astra ? .45 : .7),.28,rear + 1.1 + pulse*.16 + kart.boostKickSec);
      if (!start) continue;
      stamp(turbo,start,unit*.56,unit*.55,.8);
      if (!end) continue;
      ctx.save();
      ctx.translate(start.x,start.y);
      ctx.rotate(Math.atan2(end.y-start.y,end.x-start.x));
      const length = Math.hypot(end.x-start.x,end.y-start.y);
      stamp(turbo,{x:length*.45,y:0},length*.78,unit*.22,.9);
      ctx.fillStyle = '#d5ffff';
      ctx.globalAlpha = .8;
      ctx.beginPath();
      ctx.moveTo(0,-unit*.065);
      ctx.lineTo(length*.85,0);
      ctx.lineTo(0,unit*.065);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  };
}
