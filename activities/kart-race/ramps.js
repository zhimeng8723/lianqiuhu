// 模型原点在坡顶下方，局部 +Z 是来车方向。低速车辆可沿背坡驶下。
const RUN = 7, BACK = 3, RISE = .88, HALF_WIDTH = 2.6;

export function rampContact(ramps, kart, prevX, prevZ) {
  for (const r of ramps) {
    const dx = kart.x - r.x, dz = kart.z - r.z;
    if (Math.abs(dx) > 8 || Math.abs(dz) > 8) continue;
    const along = dx*r.tx + dz*r.tz;
    if (along < -RUN || along > BACK || Math.abs(dx*r.nx + dz*r.nz) > HALF_WIDTH) continue;
    const advance = (kart.x-prevX)*r.tx + (kart.z-prevZ)*r.tz;
    const forwardMs = kart.vx*r.tx + kart.vz*r.tz;
    const launch = along >= 0 && along < advance && forwardMs >= 15 && kart.speedMs > 0;
    return {
      height: RISE * (1 - Math.abs(along) / (along < 0 ? RUN : BACK)),
      power: launch ? Math.min(8.2, 3.5 + forwardMs*.14) : 0,
      rise: RISE,
      pitchRad: Math.atan(RISE / (along < 0 ? RUN : -BACK)) * Math.cos(kart.yaw-r.yaw),
    };
  }
  return null;
}

export function buildJumpRamp(Mesh) {
  const mesh = new Mesh();
  const deck = (x,z,offset=0) => [x, RISE*(1-z/RUN)+offset, z];
  const w = HALF_WIDTH;
  mesh.quad(deck(-w,RUN),deck(w,RUN),deck(w,0),deck(-w,0),0x232639,14);
  mesh.quad(deck(-w,0),deck(w,0),[w,0,-BACK],[-w,0,-BACK],0x363348,14);
  for (const side of [-1,1]) {
    const x = side*w;
    const rear = [x,0,RUN], front = [x,0,-BACK];
    mesh.tri(side > 0 ? front : rear,deck(x,0),side > 0 ? rear : front,0xff7135,7,[side,0,0]);
    mesh.beam(deck(x,RUN),deck(x,0),.055,0xff812e,6,1,7);
    mesh.beam(deck(x*.91,RUN),deck(x*.91,0),.028,0xffec91,6,1,7);
    for (let i=0; i<3; i++) {
      const z = 1.25 + i*2.05;
      const a = deck(x*.76,z,.018), b = deck(0,z-1,.018);
      const c = deck(0,z-.45,.018), d = deck(x*.76,z+.55,.018);
      const color = i === 0 ? 0xfff0a3 : 0xff942e;
      if (side > 0) mesh.quad(a,b,c,d,color,7);
      else mesh.quad(b,a,d,c,color,7);
    }
  }
  return new Float32Array(mesh.data);
}
