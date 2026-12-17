// 练秋湖 G 区 5V5 爆破战场景渲染器。

import * as T from '../monster-rise/assets/three.module.js';
import { createActors } from './actors.js';
import { createPlantDepth } from './plant-depth.js';
import { createShotCamera } from './shot-camera.js';
import { addSmokeCloud, createGrenadeProjectileMesh, createShotEffects, createSmokeCloudMesh, createSmokeProjectileMesh } from './shot-effects.js';
import { effectsForQuality } from './quality.js';
import { BOMB_DROPPED, BOMB_PLANTED, MAX_PLAYERS, STEP_MS, direction } from './rules.js';
import { SMOKE_RADIUS_M, THROW_PREVIEW_POINTS, previewThrow } from './throwables.js';
import { buildCoverTexture, buildWarehouseEnvMap, createWarehouseTextures } from './textures.js';
import { FLASH, GRENADE, SMOKE, getWeapon, isFirearm } from './weapons.js';

export function createDistrictScene(canvas, campusView, signal, options = {}) {
  signal.throwIfAborted();
  const tier = effectsForQuality(campusView.quality.level);
  const low = campusView.quality.level === 'low';
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: tier.antialias, stencil: false });
  renderer.outputEncoding = T.sRGBEncoding;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.02;
  renderer.autoClear = false;
  renderer.setClearColor(0x000000, 0);
  const scene = new T.Scene();

  const envRT = buildWarehouseEnvMap(renderer);
  const envMap = envRT.texture;
  scene.environment = envMap;

  const textures = createWarehouseTextures(tier);
  const disposables = [];
  const track = obj => { disposables.push(obj); return obj; };

  // Draw the original terrain as depth so world effects and players stay behind cover.
  const depthMaterial = track(new T.MeshBasicMaterial({ colorWrite: false, side: T.DoubleSide }));
  function depthGeometry(data) {
    const geometry = track(new T.BufferGeometry());
    const vertices = new T.InterleavedBuffer(data, 10);
    geometry.setAttribute("position", new T.InterleavedBufferAttribute(vertices, 3, 0));
    return geometry;
  }
  const districtMeshes = campusView.geometry.solid.map(({ data }) => {
    const mesh = new T.Mesh(depthGeometry(data), depthMaterial);
    mesh.geometry.computeBoundingBox();
    mesh.renderOrder = -1;
    scene.add(mesh);
    return mesh;
  });
  for (const { data } of campusView.geometry.canopy) {
    const mesh = new T.Mesh(depthGeometry(data), depthMaterial);
    mesh.renderOrder = -1;
    scene.add(mesh);
  }
  const plantDepth = track(createPlantDepth(scene, campusView.geometry.plants, depthMaterial, depthGeometry));

  scene.add(new T.HemisphereLight(0xaad2ff, 0x6f5e4c, 0.92));
  const sun = new T.DirectionalLight(0xffe7c2, 2.05);
  sun.position.set(64, 70, 60);
  scene.add(sun);

  const burstLight = tier.dynamicMuzzleLight ? new T.PointLight(0xffaa44, 0, 14, 1.7) : null;
  let burstLightLife = 0;
  if (burstLight) scene.add(burstLight);

  const markerRing = track(new T.RingGeometry(0.94, 1, 64));
  const markerSign = track(new T.PlaneGeometry(2.5, 2.5));
  const siteSigns = [];
  const markers = [0xffc457, 0xffc457, 0x68cfff, 0xff8582].map((color, i) => {
    const group = new T.Group();
    const ring = new T.Mesh(markerRing, track(new T.MeshBasicMaterial({
      color, transparent: true, opacity: 0.75, side: T.DoubleSide, depthWrite: false,
    })));
    ring.rotation.x = -Math.PI / 2;
    ring.scale.setScalar(i < 2 ? 5.2 : 3);
    ring.position.y = 0.09;
    group.add(ring);
    if (i < 2) {
      const sign = new T.Mesh(markerSign, track(new T.MeshBasicMaterial({
        map: i === 0 ? textures.decalA : textures.decalB, transparent: true, side: T.DoubleSide, depthWrite: false,
      })));
      sign.position.y = 3.2;
      group.add(sign);
      siteSigns.push(sign);
    }
    group.visible = false;
    scene.add(group);
    return group;
  });
  const coverGeo = track(new T.BoxGeometry(1, 1, 1));
  const coverMat = track(new T.MeshStandardMaterial({ map: track(buildCoverTexture()), roughness: 0.72, metalness: 0.18 }));
  const coverMeshes = Array.from({ length: 4 }, () => {
    const mesh = new T.Mesh(coverGeo, coverMat);
    mesh.visible = false;
    scene.add(mesh);
    return mesh;
  });
  let throwTerrain = options.terrain;
  function setLayout(points, cover) {
    throwTerrain = { ...options.terrain, cover };
    points.forEach(([x, y, z], i) => {
      markers[i].position.set(x, y, z);
      markers[i].visible = true;
    });
    coverMeshes.forEach((mesh, i) => {
      const box = cover[i];
      mesh.visible = Boolean(box);
      if (!box) return;
      const { min, max } = box;
      mesh.position.set((min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2);
      mesh.scale.set(max[0] - min[0], max[1] - min[1], max[2] - min[2]);
      mesh.updateMatrixWorld();
    });
  }
  const bombMesh = new T.Group();
  const bombCase = track(new T.MeshStandardMaterial({ color: 0xffa638, roughness: 0.68 }));
  const bombTrim = track(new T.MeshStandardMaterial({ color: 0x242c37, roughness: 0.76 }));
  const bombLight = track(new T.MeshStandardMaterial({ color: 0xffe4a7, emissive: 0xff3b16 }));
  function addBombPart(width, height, depth, x, y, material) {
    const part = new T.Mesh(track(new T.BoxGeometry(width, height, depth)), material);
    part.position.set(x, y, 0);
    bombMesh.add(part);
  }
  addBombPart(0.86, 0.09, 0.52, 0, 0.075, bombTrim);
  addBombPart(0.78, 0.24, 0.46, 0, 0.22, bombCase);
  for (const x of [-0.27, 0.27]) addBombPart(0.09, 0.28, 0.49, x, 0.225, bombTrim);
  addBombPart(0.35, 0.07, 0.25, 0, 0.365, bombTrim);
  addBombPart(0.24, 0.045, 0.15, 0, 0.41, bombLight);
  const bombPulseMat = track(new T.MeshBasicMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide }));
  const bombRing = new T.Mesh(track(new T.RingGeometry(0.83, 1, 40)), bombPulseMat);
  bombRing.rotation.x = -Math.PI / 2;
  bombRing.position.y = 0.05;
  const bombBeacon = new T.Mesh(track(new T.RingGeometry(0.49, 0.72, 4)), bombPulseMat);
  bombBeacon.position.y = 1;
  bombMesh.add(bombRing, bombBeacon);
  bombMesh.visible = false;
  let bombFloorY;
  scene.add(bombMesh);

  const shotEffects = createShotEffects(scene, textures, tier, { low, surface: options.surface, track });
  const { addTracer, addSparks, addBulletDecal, addPuff } = shotEffects;
  const vfxDummy = new T.Object3D(), tmpDir = new T.Vector3(), tmpColor = new T.Color();
  const viewMuzzle = new T.Vector3();

  // 精确 3D 建筑射线检测（AABB 粗筛，零卡顿）
  scene.updateMatrixWorld(true);
  const raycaster = new T.Raycaster();
  function intersectDistrict(ox, oy, oz, dx, dy, dz, maxDist, includeCover = false, near = 0.08) {
    raycaster.ray.origin.set(ox, oy, oz);
    raycaster.ray.direction.set(dx, dy, dz);
    raycaster.near = near;
    raycaster.far = maxDist;
    let best = null;
    for (let i = 0; i < districtMeshes.length; i++) {
      const m = districtMeshes[i];
      if (!raycaster.ray.intersectsBox(m.geometry.boundingBox)) continue;
      const hits = raycaster.intersectObject(m, false);
      if (hits.length && (best === null || hits[0].distance < best.distance)) {
        best = hits[0];
        raycaster.far = best.distance;
      }
    }
    if (includeCover) {
      const [hit] = raycaster.intersectObjects(coverMeshes.filter(mesh => mesh.visible), false);
      if (hit) best = hit;
    }
    return best;
  }

  function raycastTerrain(ox, oy, oz, dx, dy, dz, maxDist, normal) {
    const hit = intersectDistrict(ox, oy, oz, dx, dy, dz, maxDist, false, normal ? 0.001 : 0.08);
    if (normal && hit?.face) {
      const { x, y, z } = hit.face.normal;
      const sign = x * dx + y * dy + z * dz > 0 ? -1 : 1;
      normal[0] = x * sign;
      normal[1] = y * sign;
      normal[2] = z * sign;
    }
    return hit?.distance ?? null;
  }

  // 镜头冲击独立于输入和判定方向。
  const shotCamera = createShotCamera();
  const { triggerRecoil, triggerHitPunch, triggerDamageFlinch } = shotCamera;
  const camFx = { walkPhase: 0, walkBobAmt: 0, smoothSpeed: 0, lastPx: 0, lastPz: 0, lastViewIndex: -1 };
  let lastRecoilShotTick = -100;
  let currentViewIndex = 0;

  const actors = createActors(scene, textures, envMap, tier);
  const utilityGeo = track(new T.SphereGeometry(1, 12, 8));
  const projectileMeshes = {
    [GRENADE]: track(createGrenadeProjectileMesh(MAX_PLAYERS, track)),
    [SMOKE]: track(createSmokeProjectileMesh(MAX_PLAYERS, track)),
    [FLASH]: track(new T.InstancedMesh(
      track(new T.CylinderGeometry(0.054, 0.054, 0.16, 8)),
      track(new T.MeshStandardMaterial({ color: 0xd6e0f5, roughness: 0.34, metalness: 0.58 })),
      MAX_PLAYERS,
    )),
  };
  const clouds = track(createSmokeCloudMesh(utilityGeo, MAX_PLAYERS, track));
  const throwPreview = track(new T.InstancedMesh(utilityGeo, track(new T.MeshBasicMaterial({
    transparent: true, opacity: 0.82, depthWrite: false,
  })), THROW_PREVIEW_POINTS));
  throwPreview.frustumCulled = false;
  throwPreview.count = 0;
  let nextThrowPreviewAt = 0;
  for (const inst of Object.values(projectileMeshes)) {
    inst.frustumCulled = false;
    inst.count = 0;
    scene.add(inst);
  }
  scene.add(clouds, throwPreview);

  function drawThrowPreview(player, aim, aiming, now) {
    if (!aiming) {
      throwPreview.count = 0;
      nextThrowPreviewAt = 0;
      return;
    }
    if (now < nextThrowPreviewAt) return;
    nextThrowPreviewAt = now + STEP_MS;
    const crouch = Boolean(player.flags & 2);
    const points = previewThrow({ ...player, crouch }, direction(aim.yaw, aim.pitch), STEP_MS / 1000, throwTerrain, raycastTerrain);
    throwPreview.count = points.length;
    vfxDummy.quaternion.identity();
    points.forEach(([x, y, z], i) => {
      const last = i === points.length - 1;
      vfxDummy.position.set(x, y, z);
      vfxDummy.scale.setScalar(last ? 0.23 : 0.075);
      vfxDummy.updateMatrix();
      throwPreview.setMatrixAt(i, vfxDummy.matrix);
      throwPreview.setColorAt(i, tmpColor.setHex(last ? 0xffc06d : 0xffe2af));
    });
    throwPreview.instanceMatrix.needsUpdate = throwPreview.instanceColor.needsUpdate = true;
  }

  function drawThrowables(effects, now) {
    const hasProjectiles = Object.values(projectileMeshes).some(inst => inst.count > 0);
    if (!effects.length && !hasProjectiles && !clouds.count) return;
    clouds.count = 0;
    for (const inst of Object.values(projectileMeshes)) inst.count = 0;
    for (const [id, x, y, z, smoking] of effects) {
      if (smoking) {
        addSmokeCloud(clouds, vfxDummy, x, y, z, SMOKE_RADIUS_M, now);
      } else {
        const inst = projectileMeshes[id] || projectileMeshes[GRENADE];
        const index = inst.count++;
        vfxDummy.position.set(x, y, z);
        vfxDummy.rotation.set(now * 0.006 + id, now * 0.004 + index, 0);
        vfxDummy.scale.setScalar(1);
        vfxDummy.updateMatrix();
        inst.setMatrixAt(index, vfxDummy.matrix);
      }
    }
    clouds.instanceMatrix.needsUpdate = true;
    for (const inst of Object.values(projectileMeshes)) {
      inst.instanceMatrix.needsUpdate = true;
    }
  }
  const camera = new T.PerspectiveCamera(72, 1, 0.12, 340);
  camera.rotation.order = 'YXZ';

  let lastNow = performance.now();
  let aimFov = 70;

  function handleEvents(events, players, viewIdx = currentViewIndex) {
    const now = performance.now();
    for (const ev of events) {
      if (ev[0] === 8) {
        const [, id, x, y, z] = ev;
        if (id === GRENADE) shotEffects.addGrenadeBlast(x, y, z);
        if (id === FLASH) addPuff(x, y, z, { count: 3, scale: 0.85, life: 0.22, color: 0xffffff });
      }
      if (ev[0] === 1) {
        const shooterId = ev[1];
        const shooter = players[shooterId];
        if (!shooter) continue;
        const isLocal = shooterId === viewIdx;
        const crouch = Boolean(shooter.flags & 2);
        const scoped = Boolean(shooter.flags & 32);
        const syEye = shooter.y + (crouch ? 1.18 : 1.56);

        // 两层相机视角不同，先投影至屏幕，再映回场景相机前方。
        let sx = shooter.x;
        let sy = syEye;
        let sz = shooter.z;
        const fwdX = Math.sin(shooter.yaw);
        const fwdZ = -Math.cos(shooter.yaw);
        const rightX = Math.cos(shooter.yaw);
        const rightZ = Math.sin(shooter.yaw);
        if (isLocal) {
          if (actors.getMuzzleNdc(shooter.weapon, viewMuzzle)) {
            viewMuzzle.z = 0;
            viewMuzzle.unproject(camera).sub(camera.position).setLength(0.9).add(camera.position);
          } else {
            viewMuzzle.set(0, -0.035, -0.9).applyMatrix4(camera.matrixWorld);
          }
          sx = viewMuzzle.x;
          sy = viewMuzzle.y;
          sz = viewMuzzle.z;
          if (!scoped) {
            addPuff(sx, sy, sz, { count: 1, scale: 0.076, grow: 0.42, life: 0.19, color: 0xbfc6cc, spread: 0.032, rise: 0.42 });
          }
        } else {
          sx = shooter.x + rightX * 0.25 + fwdX * 0.65;
          sy = shooter.y + (crouch ? 1.0 : 1.24);
          sz = shooter.z + rightZ * 0.25 + fwdZ * 0.65;
        }

        const isSniper = shooter.weapon === 3;
        const isAk = shooter.weapon === 1;
        addTracer(sx, sy, sz, ev[2], ev[3], ev[4], {
          color: shooter.team === 0 ? 0x94e3ff : 0xffcb84,
          width: isSniper ? 1.65 : isAk ? 1.2 : 0.95,
          speed: isSniper ? 380 : 250,
        });

        const hitPlayer = ev[5];
        const hitCode = ev[6];
        if (hitPlayer >= 0) {
          const strongHit = hitCode === 2 || hitCode === 4;
          const isKill = hitCode === 3 || hitCode === 4;
          const victim = players[hitPlayer];
          const hasArmor = victim && victim.ac > 0;
          // 命中敌人：护甲电蓝/金红高对比爆裂火花 + 强命中大爆发 + 3D 敌人受击闪白硬直
          addSparks(ev[2], ev[3], ev[4], {
            count: strongHit ? 18 : isKill ? 14 : 10,
            color: strongHit ? 0xffde86 : hasArmor ? 0x70d4ff : 0xffaa38,
            speed: strongHit ? 10.5 : 7.8,
            life: strongHit ? 0.34 : 0.26,
            nx: -fwdX,
            ny: 0.45,
            nz: -fwdZ,
            scale: strongHit ? 1.45 : 1.1,
          });
          if (strongHit || isKill) {
            addSparks(ev[2], ev[3], ev[4], {
              count: 8,
              color: 0xffe488,
              speed: 8.5,
              life: 0.28,
              nx: -fwdX,
              ny: 0.65,
              nz: -fwdZ,
              scale: 1.25,
            });
          }
          addPuff(ev[2], ev[3], ev[4], {
            count: strongHit ? 3 : 2,
            scale: strongHit ? 0.62 : 0.46,
            grow: 1.9,
            life: 0.28,
            color: strongHit ? 0xffdd87 : 0x79d9ff,
            spread: 0.25,
            rise: 0.7,
          });
          actors.triggerHitFlinch(hitPlayer, now, hitCode, fwdX, fwdZ);
        } else if (hitPlayer === -1) {
          // 用房主广播的落点在原模型上取表面法线，让斜坡上的贴花也与地面齐平。
          tmpDir.set(ev[2] - shooter.x, ev[3] - (shooter.y + (crouch ? 1.18 : 1.62)), ev[4] - shooter.z).normalize();
          const contact = intersectDistrict(ev[2] - tmpDir.x * 0.3, ev[3] - tmpDir.y * 0.3,
            ev[4] - tmpDir.z * 0.3, tmpDir.x, tmpDir.y, tmpDir.z, 0.6, true);
          if (!contact?.face) continue;
          const normal = contact.face.normal.clone();
          if (normal.dot(tmpDir) > 0) normal.negate();
          const {x, y, z} = contact.point;
          addSparks(x, y, z, {
            count: 6, color: 0xffd796, speed: 6.2, life: 0.2,
            nx: normal.x, ny: normal.y + 0.3, nz: normal.z, scale: 0.9,
          });
          addPuff(x, y, z, { count: 1, scale: 0.45, grow: 1.6, life: 0.34, color: 0xd8d2c8, spread: 0.18, rise: 0.7 });
          addBulletDecal(x, y, z, normal.x, normal.y, normal.z, isSniper ? 0.32 : 0.22);
          if (isLocal) options.onSurfaceImpact?.('concrete', Math.hypot(x - sx, y - sy, z - sz));
        }

      }
    }
  }

  function detonateBomb(x, y, z) {
    addSparks(x, y + 0.3, z, { count: 28, color: 0xffb353, speed: 15, life: 0.55, nx: 0, ny: 0.45, nz: 0, scale: 2 });
    addPuff(x, y + 0.3, z, { count: 10, color: 0x987960, scale: 1.5, grow: 4.5, life: 1.2, spread: 2, rise: 1.2 });
  }

  function render({ players, viewIndex, aimOverride, throwAiming, bomb, effects, now, currentTick, onSwap, preview = false, previewWeapon = 2, previewTeam = 0 }) {
    const rawDtMs = now - lastNow;
    const dt = Math.min(0.05, Math.max(0.001, rawDtMs / 1000));
    lastNow = now;
    currentViewIndex = viewIndex;

    if (preview) {
      const pose = campusView.pose;
      const view = campusView.draw(pose, now);
      if (pose && view) {
        if (canvas.width !== view.width || canvas.height !== view.height) renderer.setSize(view.width, view.height, false);
        camera.aspect = view.width / view.height;
        camera.fov = 2 * Math.atan(1 / view.fy) * 180 / Math.PI;
        camera.near = view.near;
        camera.far = view.far;
        camera.updateProjectionMatrix();
        camera.position.set(...pose.eye);
        camera.rotation.set(pose.pitch, -pose.yaw, 0, 'YXZ');
        camera.updateMatrixWorld();
        plantDepth.update(camera, pose.aerial ? 0 : campusView.quality.foliage, view.sightFar);

        const fwdX = Math.sin(pose.yaw);
        const fwdZ = -Math.cos(pose.yaw);
        const rightX = Math.cos(pose.yaw);
        const rightZ = Math.sin(pose.yaw);
        const sideOffset = camera.aspect > 1.15 ? -0.58 : 0;
        const sx = pose.eye[0] + fwdX * 3.1 + rightX * sideOffset;
        const sz = pose.eye[2] + fwdZ * 3.1 + rightZ * sideOffset;
        const groundY = options.surface?.(sx, sz, pose.eye[1] - 1.5) ?? (pose.eye[1] - 1.55);
        actors.updatePreview({ x: sx, y: groundY, z: sz, yaw: pose.yaw + Math.PI - 0.22, now, weapon: previewWeapon, team: previewTeam });

        renderer.clear();
        renderer.render(scene, camera);
      } else {
        renderer.clear();
      }
      return;
    }

    const vp = players[viewIndex];
    const crouch = Boolean(vp.flags & 2);
    const scoped = Boolean(vp.flags & 32);
    const wep = getWeapon(vp.weapon);

    if (camFx.lastViewIndex !== viewIndex) {
      shotCamera.reset();
      lastRecoilShotTick = currentTick - 2;
      aimFov = scoped ? wep.adsFov : 70;
    }
    if (vp.shotTick > lastRecoilShotTick && (vp.flags & 1) && isFirearm(vp.weapon)) {
      lastRecoilShotTick = vp.shotTick;
      triggerRecoil(vp.weapon, scoped);
    }

    const kick = shotCamera.update(now, dt);

    // 速度感知：左右横移微倾角 + 步态垂直微晃
    if (camFx.lastViewIndex !== viewIndex) {
      camFx.lastViewIndex = viewIndex;
      camFx.lastPx = vp.x;
      camFx.lastPz = vp.z;
      camFx.smoothSpeed = 0;
    }
    const dist = Math.hypot(vp.x - camFx.lastPx, vp.z - camFx.lastPz);
    camFx.lastPx = vp.x;
    camFx.lastPz = vp.z;
    const rawSpeed = dist > 2 ? 0 : Math.min(8, dist / dt);
    camFx.smoothSpeed += (rawSpeed - camFx.smoothSpeed) * (1 - Math.exp(-14 * dt));
    const moveSpeed = camFx.smoothSpeed;
    const baseYaw = aimOverride ? aimOverride.yaw : vp.yaw;
    const targetBob = moveSpeed > 0.6 && !scoped ? Math.min(1, moveSpeed / 6.2) : 0;
    camFx.walkBobAmt += (targetBob - camFx.walkBobAmt) * Math.min(1, dt * 10);
    camFx.walkPhase += dt * (crouch ? 7.2 : 10.6) * Math.max(0.2, camFx.walkBobAmt);
    const stepBobY = Math.sin(camFx.walkPhase * 2) * 0.024 * camFx.walkBobAmt;

    const baseFov = scoped ? wep.adsFov || 52 : 70;
    aimFov += (baseFov - aimFov) * (1 - Math.exp(-20 * dt));

    const yaw = baseYaw + kick.yaw;
    const pitch = Math.max(
      -1.25,
      Math.min(1.25, (aimOverride ? aimOverride.pitch : vp.pitch) + kick.pitch),
    );
    const eye = [vp.x, vp.y + (crouch ? 1.18 : 1.62) + stepBobY, vp.z];
    const zoom = Math.tan(70 * Math.PI / 360) / Math.tan((aimFov + kick.fov) * Math.PI / 360);
    const view = campusView.draw({ eye, yaw, pitch, zoom, near: 0.12 }, now);
    if (canvas.width !== view.width || canvas.height !== view.height) renderer.setSize(view.width, view.height, false);
    camera.aspect = view.width / view.height;
    camera.fov = 2 * Math.atan(1 / view.fy) * 180 / Math.PI;
    camera.near = view.near;
    camera.far = view.far;
    camera.updateProjectionMatrix();
    camera.position.set(...eye);
    camera.rotation.set(pitch, -yaw, 0, "YXZ");
    camera.updateMatrixWorld();
    plantDepth.update(camera, campusView.quality.foliage, view.sightFar);

    for (let i = 0; i < siteSigns.length; i++) {
      siteSigns[i].rotation.y = Math.atan2(camera.position.x - markers[i].position.x, camera.position.z - markers[i].position.z);
    }

    const showBomb = bomb.state === BOMB_PLANTED || bomb.state === BOMB_DROPPED;
    if (showBomb) {
      if (!bombMesh.visible || bombMesh.position.x !== bomb.x || bombMesh.position.z !== bomb.z || bombFloorY !== bomb.y) {
        // The paved mesh can sit above the physics floor. Rest the case on the visible surface.
        const paving = intersectDistrict(bomb.x, bomb.y + 0.55, bomb.z, 0, -1, 0, 0.55);
        bombMesh.position.set(bomb.x, paving?.point.y ?? bomb.y, bomb.z);
        bombFloorY = bomb.y;
      }
      const planted = bomb.state === BOMB_PLANTED;
      const pulse = (1 + Math.cos(now * (planted ? 0.010 : 0.007))) / 2;
      const color = planted ? 0xff4b37 : 0xffc157;
      bombLight.emissive.setHex(color);
      bombLight.emissiveIntensity = 0.5 + 3 * pulse;
      bombPulseMat.color.setHex(color);
      bombPulseMat.opacity = 0.32 + 0.68 * pulse;
      bombRing.scale.setScalar(0.75 + 0.55 * (1 - pulse));
      bombBeacon.quaternion.copy(camera.quaternion);
    }
    bombMesh.visible = showBomb;

    if (burstLight && burstLightLife > 0) {
      burstLightLife -= dt;
      if (burstLightLife <= 0) burstLight.intensity = 0;
      else burstLight.intensity *= Math.exp(-8 * dt);
    }

    shotEffects.update(dt, camera);

    drawThrowables(effects, now);
    drawThrowPreview(vp, aimOverride, throwAiming, now);
    actors.update({
      players,
      viewIndex,
      now,
      aspect: camera.aspect,
      viewAim: aimOverride,
      currentTick,
      moveSpeed,
      onSwap,
      throwAiming,
      bomb,
    });

    renderer.clear();
    renderer.render(scene, camera);
    const worldCalls = renderer.info.render.calls;
    const worldTris = renderer.info.render.triangles;
    renderer.clearDepth();
    renderer.render(actors.overlay, actors.lens);
    lastFrameStats.calls = worldCalls + renderer.info.render.calls;
    lastFrameStats.worldCalls = worldCalls;
    lastFrameStats.overlayCalls = renderer.info.render.calls;
    lastFrameStats.triangles = worldTris + renderer.info.render.triangles;
  }

  const lastFrameStats = { calls: 0, worldCalls: 0, overlayCalls: 0, triangles: 0 };

  function getStats() {
    return {
      tier: campusView.quality.level,
      backend: campusView.quality.backend,
      calls: lastFrameStats.calls,
      worldCalls: lastFrameStats.worldCalls,
      overlayCalls: lastFrameStats.overlayCalls,
      triangles: lastFrameStats.triangles,
      width: canvas.width,
      height: canvas.height,
    };
  }

  function dispose() {
    actors.dispose();
    textures.dispose();
    envRT.dispose();
    shotEffects.dispose();
    for (const d of disposables) d.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
  }
  signal.addEventListener('abort', dispose, { once: true });

  const projVec = new T.Vector3();
  function projectPoint(x, y, z) {
    projVec.set(x, y, z).project(camera);
    const inFront = projVec.z >= -1 && projVec.z <= 1;
    return {
      x: (projVec.x * 0.5 + 0.5),
      y: (-projVec.y * 0.5 + 0.5),
      visible: inFront && projVec.x >= -0.96 && projVec.x <= 0.96 && projVec.y >= -0.9 && projVec.y <= 0.9,
    };
  }

  return { footprints: campusView.footprints, setLayout, render, handleEvents, raycastTerrain, projectPoint, triggerHitPunch, triggerDamageFlinch, detonateBomb, getStats };
}
