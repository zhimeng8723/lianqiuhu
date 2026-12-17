// 碰撞盒沿车身方向，尺寸为半长、半宽（米），质量只用于分配碰撞冲量。
const bodies = {
  scooter: { length: 1.02, width: .44, mass: .68 },
  shuttle: { length: 1.76, width: 1, mass: 1.22 },
  maybach: { length: 2.04, width: 1, mass: 1.14 },
  astra: { length: 2.05, width: .98, mass: 1 },
};

function push(kart, dvx, dvz, lever, strength) {
  const sin = Math.sin(kart.yaw), cos = Math.cos(kart.yaw);
  const forward = dvx*sin - dvz*cos, side = dvx*cos + dvz*sin;
  kart.vx += dvx;
  kart.vz += dvz;
  kart.speedMs += forward;
  if (strength < 2) return;
  // 偏心撞击带动头尾摆动，随后轮胎逐渐抓回地面。
  kart.impactSec = .26;
  kart.impactYawRate = Math.max(-1.25, Math.min(1.25, side * lever * .15));
  kart.rollRate += Math.max(-1.6, Math.min(1.6, side * .32));
  kart.pitchRate += Math.max(-1.4, Math.min(1.4, forward * .21));
}

// 单人赛每对只解算一次。联机快照只读，本机只施加自己分得的冲量。
export function resolveContact(a, b, remote = false) {
  if (a.finished || b.finished || Math.abs(a.y-b.y) > 1.25) return;
  const dx = b.x-a.x, dz = b.z-a.z;
  if (dx*dx + dz*dz > 22) return;
  const A = bodies[a.vehicle], B = bodies[b.vehicle];
  const ax = Math.sin(a.yaw), az = -Math.cos(a.yaw);
  const bx = Math.sin(b.yaw), bz = -Math.cos(b.yaw);
  // 在两车的前向、侧向四条分离轴中，取穿入最浅的一条作为接触法线。
  let depth = Infinity, nx, nz;
  for (const [x,z] of [[ax,az],[-az,ax],[bx,bz],[-bz,bx]]) {
    const distance = dx*x + dz*z;
    const overlap = A.length*Math.abs(ax*x+az*z) + A.width*Math.abs(ax*z-az*x)
      + B.length*Math.abs(bx*x+bz*z) + B.width*Math.abs(bx*z-bz*x) - Math.abs(distance);
    if (overlap <= 0) return;
    if (overlap < depth) {
      depth = overlap;
      nx = distance < 0 ? -x : x;
      nz = distance < 0 ? -z : z;
    }
  }
  const bvx = remote ? bx*b.speedMs : b.vx, bvz = remote ? bz*b.speedMs : b.vz;
  const closing = (a.vx-bvx)*nx + (a.vz-bvz)*nz;
  // 只改变法向速度。轻微重叠用下一步的正常位移分开，仍经过墙体与检查线判定。
  const rebound = Math.min(8, Math.max(0, closing)*.48);
  const separate = remote ? 0 : Math.min(3, depth*12);
  const impulse = Math.min(42, closing + Math.max(rebound, separate));
  if (impulse <= 0) return;
  const share = B.mass/(A.mass+B.mass);
  const feedback = closing >= 2 && a.impactSec <= 0;
  push(a, -nx*impulse*share, -nz*impulse*share, (dx*ax+dz*az)*.5, closing);
  if (!remote) push(b, nx*impulse*(1-share), nz*impulse*(1-share), -(dx*bx+dz*bz)*.5, closing);
  if (feedback) return {
    type: 'kart-impact', strength: Math.min(1, closing/12),
    x: a.x+dx*.5, y: a.y+.28, z: a.z+dz*.5,
  };
}
