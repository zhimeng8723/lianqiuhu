// 道路按赛道里程展开，UV 连续到终点。中央分带随桥面起伏，两侧贴合园区路缘。
export function buildCircuit(Mesh, track, campus) {
  const mesh = new Mesh();
  const wet = track.id === 'inner';
  const road = wet ? 46 : 45;
  const up = [0, 1, 0];
  const sections = track.samples.map(sp => [-1, 0, 1].map(side => {
    const width = Math.max(1.5, sp.halfWidth - .35) - .26;
    const x = sp.x + side * width * sp.nx, z = sp.z + side * width * sp.nz;
    const y = campus.surface(x, z, sp.y);
    return [x, (Number.isFinite(y) && Math.abs(y - sp.y) < .65 ? y : sp.y) + .026, z];
  }));
  for (const [i, row] of sections.entries()) {
    const j = (i+1) % sections.length;
    const sp = track.samples[i], next = sections[j];
    const s = sp.s / 1000, t = (j ? track.samples[j].s : track.length) / 1000;
    for (let k = 0; k < 2; k++) {
      const u = k*.5, v = u+.5;
      mesh.tri(row[k], row[k+1], next[k+1], 0, road, up, [[u,s,0],[v,s,0],[v,t,0]]);
      mesh.tri(row[k], next[k+1], next[k], 0, road, up, [[u,s,0],[v,t,0],[u,t,0]]);
    }

    for (const side of [-1, 1]) {
      const outside = side * sp.curvature < -.013;
      if (sp.s > 420 && sp.s < track.length - 45 && !outside && !wet) continue;
      const color = wet ? (side < 0 ? 0x28daff : 0xff265e) : 0xff993a;
      const atEdge = (point, sample, h) => [point[0]+side*sample.nx*.75, point[1]+h, point[2]+side*sample.nz*.75];
      const a = h => atEdge(row[1+side], sp, h);
      const b = h => atEdge(next[1+side], track.samples[j], h);
      if (Math.abs(a(0)[1]-b(0)[1]) > .65) continue;
      const normal = [-sp.nx*side,0,-sp.nz*side];
      const panel = (low, high, tint, mat) => mesh.quad(a(low),a(high),b(high),b(low),tint,mat,normal);
      panel(.03,.37, i%6 < 3 ? 0x202635 : 0x343e4c, 3);
      panel(.37,.42, i%4 ? color : 0xffefdc, 7);
      if (i%8 === 0) {
        const [x,y,z] = a(0);
        mesh.box(x,y+.69,z,.11,1.35,.14,0x1b2230,3,sp.yaw);
        mesh.box(x,y+1.04,z,.13,.52,.16,color,7,sp.yaw);
      }
    }
  }
  return new Float32Array(mesh.data);
}
