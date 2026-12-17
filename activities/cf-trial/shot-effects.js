import * as T from '../monster-rise/assets/three.module.js';

export function createGrenadeProjectileMesh(capacity, track) {
  const geometry = track(new T.SphereGeometry(0.085, 12, 10)).scale(1, 1.18, 1);
  const material = track(new T.MeshStandardMaterial({ color: 0x5c6d48, roughness: 0.55, metalness: 0.25 }));
  const mesh = new T.InstancedMesh(geometry, material, capacity);
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  mesh.frustumCulled = false;
  mesh.count = 0;
  return mesh;
}

export function createSmokeProjectileMesh(capacity, track) {
  const geometry = track(new T.CylinderGeometry(0.055, 0.055, 0.21, 12));
  const material = track(new T.MeshStandardMaterial({ color: 0x4f8a77, roughness: 0.48, metalness: 0.28 }));
  const mesh = new T.InstancedMesh(geometry, material, capacity);
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  mesh.frustumCulled = false;
  mesh.count = 0;
  return mesh;
}

const smokeLobes = 4;
export function createSmokeCloudMesh(geometry, capacity, track) {
  const material = track(new T.MeshBasicMaterial({
    color: 0xb2bcc5, transparent: true, opacity: 0.96, side: T.DoubleSide, depthWrite: false,
  }));
  const mesh = new T.InstancedMesh(geometry, material, capacity * smokeLobes);
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  mesh.frustumCulled = false;
  mesh.count = 0;
  return mesh;
}

export function addSmokeCloud(mesh, pose, x, y, z, radius, now) {
  const spread = radius * 0.235;
  pose.quaternion.identity();
  for (let i = 0; i < smokeLobes; i++) {
    const angle = i * (Math.PI / 2) + now * 0.00025;
    pose.position.set(x + Math.cos(angle) * spread, y + 1.1 + 0.22 * (i % 2), z + Math.sin(angle) * spread);
    pose.scale.set(radius - spread, 1.6, radius - spread);
    pose.updateMatrix();
    mesh.setMatrixAt(mesh.count++, pose.matrix);
  }
}

export function createShotEffects(scene, textures, tier, { low, surface, track }) {
  const zeroMatrix = new T.Matrix4().makeScale(0, 0, 0);
  const vfxDummy = new T.Object3D();
  const upVec = new T.Vector3(0, 1, 0);
  const zVec = new T.Vector3(0, 0, 1);
  const tmpDir = new T.Vector3();
  const tmpColor = new T.Color();

  // 5a. 高速流光曳光弹道池（InstancedMesh · 1 DrawCall，真实从枪口飞向着弹点）
  const tracerCap = tier.maxTracers;
  const tracerGeo = track(new T.CylinderGeometry(0.011, 0.026, 1, 5));
  const tracerMat = track(
    new T.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.94,
      blending: T.AdditiveBlending,
      depthWrite: false,
    }),
  );
  const tracerInst = new T.InstancedMesh(tracerGeo, tracerMat, tracerCap);
  tracerInst.frustumCulled = false;
  const tracers = [];
  for (let i = 0; i < tracerCap; i++) {
    tracerInst.setMatrixAt(i, zeroMatrix);
    tracerInst.setColorAt(i, tmpColor.setHex(0xffd778));
    tracers.push({ sx: 0, sy: 0, sz: 0, dx: 0, dy: 0, dz: 1, dist: 0, head: 0, speed: 240, life: 0, maxLife: 0.12, width: 1 });
  }
  tracerInst.instanceMatrix.needsUpdate = true;
  if (tracerInst.instanceColor) tracerInst.instanceColor.needsUpdate = true;
  scene.add(tracerInst);
  let tracerCursor = 0;

  // 5b. 材质差异化火花/木屑/护甲碎裂粒子池（InstancedMesh · 1 DrawCall）
  const sparkCap = tier.maxSparks;
  const sparkGeo = track(new T.BoxGeometry(0.032, 0.032, 0.24));
  const sparkMat = track(
    new T.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.96,
      blending: T.AdditiveBlending,
      depthWrite: false,
    }),
  );
  const sparkInst = new T.InstancedMesh(sparkGeo, sparkMat, sparkCap);
  sparkInst.frustumCulled = false;
  const sparks = [];
  for (let i = 0; i < sparkCap; i++) {
    sparkInst.setMatrixAt(i, zeroMatrix);
    sparkInst.setColorAt(i, tmpColor.setHex(0xffc857));
    sparks.push({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, life: 0, maxLife: 0.25, scale: 1, gravity: 18, baseColor: 0xffc857 });
  }
  sparkInst.instanceMatrix.needsUpdate = true;
  if (sparkInst.instanceColor) sparkInst.instanceColor.needsUpdate = true;
  scene.add(sparkInst);
  let sparkCursor = 0;

  // 5c. 弹孔焦痕贴花池（InstancedMesh · 1 DrawCall，命中箱子/集装箱/墙面留痕！）
  const decalCap = tier.maxDecals;
  const decalGeo = track(new T.PlaneGeometry(1, 1));
  const decalMat = track(
    new T.MeshBasicMaterial({
      map: textures.bulletHole,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    }),
  );
  const decalInst = new T.InstancedMesh(decalGeo, decalMat, decalCap);
  decalInst.frustumCulled = false;
  for (let i = 0; i < decalCap; i++) decalInst.setMatrixAt(i, zeroMatrix);
  decalInst.instanceMatrix.needsUpdate = true;
  scene.add(decalInst);
  let decalCursor = 0;

  // 5d. 烟尘/枪烟/爆炸火云池（InstancedMesh · 1 DrawCall）
  const puffCap = tier.maxPuffs;
  const smokeGeo = track(new T.PlaneGeometry(1, 1));
  const smokeMat = track(
    new T.MeshBasicMaterial({
      map: textures.smoke,
      transparent: true,
      opacity: 0.62,
      depthWrite: false,
      side: T.DoubleSide,
    }),
  );
  const puffInst = new T.InstancedMesh(smokeGeo, smokeMat, puffCap);
  puffInst.frustumCulled = false;
  const puffs = [];
  for (let i = 0; i < puffCap; i++) {
    puffInst.setMatrixAt(i, zeroMatrix);
    puffInst.setColorAt(i, tmpColor.setHex(0xdbe3ec));
    puffs.push({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, scale: 1, grow: 1, life: 0, maxLife: 1, baseColor: 0xdbe3ec });
  }
  puffInst.instanceMatrix.needsUpdate = true;
  if (puffInst.instanceColor) puffInst.instanceColor.needsUpdate = true;
  scene.add(puffInst);
  let puffCursor = 0;

  let tracerDirty = false;
  let sparkDirty = false;
  let puffDirty = false;

  function addTracer(sx, sy, sz, ex, ey, ez, { color = 0xffe084, width = 1.0, speed = 250 } = {}) {
    const idx = tracerCursor++ % tracerCap;
    const t = tracers[idx];
    const dx = ex - sx;
    const dy = ey - sy;
    const dz = ez - sz;
    const dist = Math.hypot(dx, dy, dz);
    if (dist < 0.25) return;
    t.sx = sx;
    t.sy = sy;
    t.sz = sz;
    t.dx = dx / dist;
    t.dy = dy / dist;
    t.dz = dz / dist;
    t.dist = dist;
    t.head = Math.min(dist, 2.2);
    t.speed = speed;
    t.width = width;
    t.maxLife = Math.min(0.14, Math.max(0.065, dist / speed + 0.04));
    t.life = t.maxLife;
    tracerInst.setColorAt(idx, tmpColor.setHex(color));
    if (tracerInst.instanceColor) tracerInst.instanceColor.needsUpdate = true;
    tracerDirty = true;
  }

  function addSparks(x, y, z, { count = 7, color = 0xffc857, speed = 7.5, life = 0.24, nx = 0, ny = 0.4, nz = 0, scale = 1, gravity = 18 } = {}) {
    const capCount = low ? Math.max(3, Math.ceil(count * 0.55)) : count;
    const floorY = (surface?.(x, z, y) ?? 0) + 0.03;
    for (let i = 0; i < capCount; i++) {
      const idx = sparkCursor++ % sparkCap;
      const s = sparks[idx];
      s.floorY = floorY;
      s.x = x;
      s.y = y;
      s.z = z;
      // 沿法线方向喷射反跳火花，更有真实撞击感
      const spread = speed * (0.45 + Math.random() * 0.85);
      s.vx = nx * spread * 0.72 + (Math.random() - 0.5) * speed * 1.35;
      s.vy = Math.max(0.6, ny * spread * 0.72) + Math.random() * speed * 0.78;
      s.vz = nz * spread * 0.72 + (Math.random() - 0.5) * speed * 1.35;
      s.life = life * (0.68 + Math.random() * 0.52);
      s.maxLife = s.life;
      s.scale = scale * (0.75 + Math.random() * 0.6);
      s.gravity = gravity;
      s.baseColor = color;
      sparkInst.setColorAt(idx, tmpColor.setHex(color));
      sparkDirty = true;
    }
    if (sparkInst.instanceColor) sparkInst.instanceColor.needsUpdate = true;
  }

  function addBulletDecal(x, y, z, nx, ny, nz, size = 0.22) {
    const idx = decalCursor++ % decalCap;
    tmpDir.set(nx, ny, nz).normalize();
    vfxDummy.position.set(x + tmpDir.x * 0.025, y + tmpDir.y * 0.025, z + tmpDir.z * 0.025);
    vfxDummy.quaternion.setFromUnitVectors(zVec, tmpDir);
    vfxDummy.rotateZ(Math.random() * Math.PI * 2);
    const sc = size * (0.85 + Math.random() * 0.35);
    vfxDummy.scale.set(sc, sc, 1);
    vfxDummy.updateMatrix();
    decalInst.setMatrixAt(idx, vfxDummy.matrix);
    decalInst.instanceMatrix.needsUpdate = true;
  }

  function addPuff(x, y, z, { count = 1, scale = 0.75, grow = 1.8, life = 0.48, color = 0xdbe3ec, spread = 0.4, rise = 1.2 } = {}) {
    const capCount = low ? Math.max(1, Math.ceil(count * 0.55)) : count;
    for (let i = 0; i < capCount; i++) {
      const idx = puffCursor++ % puffCap;
      const p = puffs[idx];
      p.x = x + (Math.random() - 0.5) * spread;
      p.y = y + Math.random() * spread * 0.6;
      p.z = z + (Math.random() - 0.5) * spread;
      p.vx = (Math.random() - 0.5) * 1.8;
      p.vy = rise * (0.65 + Math.random() * 0.7);
      p.vz = (Math.random() - 0.5) * 1.8;
      p.scale = scale * (0.85 + Math.random() * 0.3);
      p.grow = grow;
      p.life = life * (0.8 + Math.random() * 0.35);
      p.maxLife = p.life;
      p.baseColor = color;
      puffInst.setColorAt(idx, tmpColor.setHex(color));
      puffDirty = true;
    }
    if (puffInst.instanceColor) puffInst.instanceColor.needsUpdate = true;
  }

  function update(dt, camera) {
    // 更新高速流光曳光弹道（InstancedMesh）
    let anyTracer = tracerDirty;
    tracerDirty = false;
    for (let i = 0; i < tracerCap; i++) {
      const t = tracers[i];
      if (t.life <= 0) continue;
      anyTracer = true;
      t.life -= dt;
      if (t.life <= 0) {
        tracerInst.setMatrixAt(i, zeroMatrix);
        continue;
      }
      t.head = Math.min(t.dist, t.head + t.speed * dt);
      const streakLen = Math.min(t.head, Math.max(1.8, Math.min(8.5, t.dist * 0.42)) * (t.life / t.maxLife + 0.35));
      const tail = Math.max(0, t.head - streakLen);
      const segLen = Math.max(0.15, t.head - tail);
      const mid = (t.head + tail) * 0.5;
      vfxDummy.position.set(t.sx + t.dx * mid, t.sy + t.dy * mid, t.sz + t.dz * mid);
      tmpDir.set(t.dx, t.dy, t.dz);
      vfxDummy.quaternion.setFromUnitVectors(upVec, tmpDir);
      const fadeW = t.width * Math.min(1, (t.life / t.maxLife) * 1.45);
      vfxDummy.scale.set(fadeW, segLen, fadeW);
      vfxDummy.updateMatrix();
      tracerInst.setMatrixAt(i, vfxDummy.matrix);
    }
    if (anyTracer) tracerInst.instanceMatrix.needsUpdate = true;

    // 更新火花/碎屑粒子池（InstancedMesh）
    let anySpark = sparkDirty;
    sparkDirty = false;
    for (let i = 0; i < sparkCap; i++) {
      const s = sparks[i];
      if (s.life <= 0) continue;
      anySpark = true;
      s.life -= dt;
      if (s.life <= 0) {
        sparkInst.setMatrixAt(i, zeroMatrix);
        continue;
      }
      s.vy -= s.gravity * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.z += s.vz * dt;
      const floor = s.floorY;
      if (s.y < floor) {
        s.y = floor;
        s.vy = Math.abs(s.vy) * 0.35;
        s.vx *= 0.65;
        s.vz *= 0.65;
      }
      const ratio = s.life / s.maxLife;
      vfxDummy.position.set(s.x, s.y, s.z);
      vfxDummy.lookAt(s.x + s.vx, s.y + s.vy, s.z + s.vz);
      vfxDummy.scale.set(s.scale * ratio, s.scale * ratio, s.scale * (0.55 + ratio * 0.85));
      vfxDummy.updateMatrix();
      sparkInst.setMatrixAt(i, vfxDummy.matrix);
    }
    if (anySpark) sparkInst.instanceMatrix.needsUpdate = true;

    // 更新烟尘/爆炸云团池（InstancedMesh）
    let anyPuff = puffDirty;
    puffDirty = false;
    for (let i = 0; i < puffCap; i++) {
      const p = puffs[i];
      if (p.life <= 0) continue;
      anyPuff = true;
      p.life -= dt;
      if (p.life <= 0) {
        puffInst.setMatrixAt(i, zeroMatrix);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      p.scale += p.grow * dt;
      const ratio = p.life / p.maxLife;
      const visScale = p.scale * Math.sin(Math.min(1, ratio) * Math.PI * 0.85);
      vfxDummy.position.set(p.x, p.y, p.z);
      vfxDummy.quaternion.copy(camera.quaternion);
      vfxDummy.scale.setScalar(Math.max(0.01, visScale));
      vfxDummy.updateMatrix();
      puffInst.setMatrixAt(i, vfxDummy.matrix);
    }
    if (anyPuff) puffInst.instanceMatrix.needsUpdate = true;
  }

  function dispose() {
    tracerInst.dispose();
    sparkInst.dispose();
    decalInst.dispose();
    puffInst.dispose();
  }

  function addGrenadeBlast(x, y, z) {
    addPuff(x, y, z, { count: 2, scale: 0.8, grow: 6.5, life: 0.16, color: 0xffd498, spread: 0.3, rise: 0.5 });
    addSparks(x, y, z, { count: 16, color: 0xffb35c, speed: 10, life: 0.32, ny: 0.45 });
    addPuff(x, y, z, { count: 8, scale: 0.65, grow: 3.8, life: 0.72, color: 0x9b7961 });
  }

  return { addTracer, addSparks, addBulletDecal, addPuff, addGrenadeBlast, update, dispose };
}
