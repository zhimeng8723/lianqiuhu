import * as T from '../monster-rise/assets/three.module.js';

export function stepWeaponWalkBob(state, { moveSpeed = 0, adsE = 0, dt = 0.016 }) {
  const targetMoveFactor = Math.min(1, Math.max(0, moveSpeed / 6.0));
  const blend = 1 - Math.exp(-12 * dt);
  state.moveFactor += (targetMoveFactor - state.moveFactor) * blend;
  state.walkPhase += dt * (2.6 + state.moveFactor * 7.8);
  const bobScale = (1 - adsE) * (0.24 + state.moveFactor * 0.95);
  return {
    bobX: Math.cos(state.walkPhase) * 0.0085 * bobScale,
    bobY: Math.cos(state.walkPhase * 2) * 0.005 * bobScale,
  };
}

export function createMuzzleMaterial(texture) {
  return new T.MeshBasicMaterial({
    map: texture, transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, toneMapped: false,
  });
}

export function createMuzzleBuilder(plane, flashMat, glowMat) {
  return function makeFlashStar(parent, x, y, z, scale = 0.36) {
    const g = new T.Group();
    g.position.set(x, y, z);
    const p1 = new T.Mesh(plane, flashMat);
    p1.scale.set(scale, scale, 1);
    if (glowMat) {
      // 近景使用一张焰芯和一张柔光，避免交叉面片切出硬边。
      const glow = new T.Mesh(plane, glowMat);
      glow.scale.set(scale * 1.65, scale * 1.65, 1);
      g.add(p1, glow);
      g.visible = false;
      parent.add(g);
      return g;
    }
    const p2 = new T.Mesh(plane, flashMat);
    p2.scale.set(scale * 1.25, scale * 0.62, 1);
    p2.rotation.y = Math.PI / 2;
    const p3 = new T.Mesh(plane, flashMat);
    p3.scale.set(scale * 1.25, scale * 0.62, 1);
    p3.rotation.x = Math.PI / 2;
    g.add(p1, p2, p3);
    g.visible = false;
    parent.add(g);
    return g;
  };
}

export function createShellPool(overlay, cyl, brassMat, shellCap) {
  const zeroMat4 = new T.Matrix4().makeScale(0, 0, 0), tmpDummy = new T.Object3D();
  // 飞溅黄铜弹壳池（InstancedMesh · 仅 1 DrawCall！）
  const shellInst = new T.InstancedMesh(cyl, brassMat, shellCap);
  shellInst.frustumCulled = false;
  const shells = [];
  for (let i = 0; i < shellCap; i++) {
    shellInst.setMatrixAt(i, zeroMat4);
    shells.push({ x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, vx: 0, vy: 0, vz: 0, drx: 0, dry: 0, life: 0 });
  }
  shellInst.instanceMatrix.needsUpdate = true;
  overlay.add(shellInst);
  let shellCursor = 0;

  function spawnShell(side, origin) {
    const s = shells[shellCursor++ % shellCap];
    s.x = origin.x + side * 0.036;
    s.y = origin.y;
    s.z = origin.z;
    s.rx = Math.random() * 3;
    s.ry = Math.random() * 3;
    s.rz = Math.random() * 3;
    s.vx = side * (1.15 + Math.random() * 0.72);
    s.vy = 0.85 + Math.random() * 0.58;
    s.vz = 0.05 + Math.random() * 0.18;
    s.drx = 15 + Math.random() * 14;
    s.dry = 12 + Math.random() * 12;
    s.life = 0.52;
  }

  function update(dt) {
    let anyShell = false;
    for (let i = 0; i < shellCap; i++) {
      const s = shells[i];
      if (s.life <= 0) continue;
      anyShell = true;
      s.life -= dt;
      if (s.life <= 0) {
        shellInst.setMatrixAt(i, zeroMat4);
        continue;
      }
      s.vy -= 5.6 * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.z += s.vz * dt;
      s.rx += s.drx * dt;
      s.ry += s.dry * dt;
      tmpDummy.position.set(s.x, s.y, s.z);
      tmpDummy.rotation.set(s.rx, s.ry, s.rz);
      tmpDummy.scale.set(0.012, 0.036, 0.012);
      tmpDummy.updateMatrix();
      shellInst.setMatrixAt(i, tmpDummy.matrix);
    }
    if (anyShell) shellInst.instanceMatrix.needsUpdate = true;
  }

  function reset() {
    for (let i = 0; i < shellCap; i++) {
      shells[i].life = 0;
      shellInst.setMatrixAt(i, zeroMat4);
    }
    shellInst.instanceMatrix.needsUpdate = true;
  }

  function dispose() {
    overlay.remove(shellInst);
    shellInst.dispose();
  }

  return { spawnShell, update, reset, dispose };
}
