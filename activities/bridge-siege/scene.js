// 中央大桥攻守桥 3D 场景渲染器：复用 cf-trial 角色、第一人称枪械、镜头后坐力与打击特效。
import * as T from '../monster-rise/assets/three.module.js';
import { createActors } from '../cf-trial/actors.js';
import { createPlantDepth } from '../cf-trial/plant-depth.js';
import { createShotCamera } from '../cf-trial/shot-camera.js';
import { createShotEffects } from '../cf-trial/shot-effects.js';
import { effectsForQuality } from '../cf-trial/quality.js';
import { SMOKE_RADIUS_M, THROW_PREVIEW_POINTS, previewThrow } from '../cf-trial/throwables.js';
import { buildCoverTexture, buildWarehouseEnvMap, createWarehouseTextures } from '../cf-trial/textures.js';
import { FLASH, GRENADE, SMOKE, getWeapon, isFirearm } from '../cf-trial/weapons.js';
import { MAX_PLAYERS, STEP_MS, TEAM_LAYOUT, direction } from './rules.js';

const NO_BOMB = { state: -1, carrierId: -1, x: 0, y: 0, z: 0 };

function createBreachSignTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = 'rgba(12, 22, 30, 0.84)';
  g.fillRect(8, 12, 240, 104);
  g.strokeStyle = '#ff9a3d';
  g.lineWidth = 6;
  g.strokeRect(11, 15, 234, 98);
  g.fillStyle = '#ffe5b8';
  g.font = '900 42px system-ui, sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('突破区', 128, 52);
  g.fillStyle = '#ff9a3d';
  g.font = '700 20px system-ui, sans-serif';
  g.fillText('NORTH BREACH', 128, 92);
  const tex = new T.CanvasTexture(c);
  tex.encoding = T.sRGBEncoding;
  return tex;
}

export function createBridgeScene(canvas, campusView, signal, options = {}) {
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

  // 将桥面及周边原生几何写入深度缓冲，使角色与特效被桥拱与栏杆自然遮挡
  const depthMaterial = track(new T.MeshBasicMaterial({ colorWrite: false, side: T.DoubleSide }));
  function depthGeometry(data) {
    const geometry = track(new T.BufferGeometry());
    const vertices = new T.InterleavedBuffer(data, 10);
    geometry.setAttribute('position', new T.InterleavedBufferAttribute(vertices, 3, 0));
    return geometry;
  }
  const districtMeshes = (campusView.geometry?.solid || []).map(({ data }) => {
    const mesh = new T.Mesh(depthGeometry(data), depthMaterial);
    mesh.geometry.computeBoundingBox();
    mesh.renderOrder = -1;
    scene.add(mesh);
    return mesh;
  });
  for (const { data } of campusView.geometry?.canopy || []) {
    const mesh = new T.Mesh(depthGeometry(data), depthMaterial);
    mesh.renderOrder = -1;
    scene.add(mesh);
  }
  const plantDepth = track(createPlantDepth(scene, campusView.geometry?.plants, depthMaterial, depthGeometry));

  scene.add(new T.HemisphereLight(0xaad2ff, 0x6f5e4c, 0.94));
  const sun = new T.DirectionalLight(0xffe7c2, 2.05);
  sun.position.set(64, 70, 60);
  scene.add(sun);

  const burstLight = tier.dynamicMuzzleLight ? new T.PointLight(0xffaa44, 0, 14, 1.7) : null;
  let burstLightLife = 0;
  if (burstLight) scene.add(burstLight);

  // 北桥头突破区光环与标识牌
  const breachGroup = new T.Group();
  const breachRingMat = track(new T.MeshBasicMaterial({
    color: 0xffa640, transparent: true, opacity: 0.78, side: T.DoubleSide, depthWrite: false,
  }));
  const breachRing = new T.Mesh(track(new T.RingGeometry(0.92, 1, 64)), breachRingMat);
  breachRing.rotation.x = -Math.PI / 2;
  breachRing.position.y = 0.1;
  const breachFillMat = track(new T.MeshBasicMaterial({
    color: 0xffa640, transparent: true, opacity: 0.14, side: T.DoubleSide, depthWrite: false,
  }));
  const breachFill = new T.Mesh(track(new T.CircleGeometry(0.92, 48)), breachFillMat);
  breachFill.rotation.x = -Math.PI / 2;
  breachFill.position.y = 0.08;
  const breachSign = new T.Mesh(
    track(new T.PlaneGeometry(3.2, 1.6)),
    track(new T.MeshBasicMaterial({ map: track(createBreachSignTexture()), transparent: true, side: T.DoubleSide, depthWrite: false })),
  );
  breachSign.position.y = 3.2;
  breachGroup.add(breachRing, breachFill, breachSign);
  breachGroup.visible = false;
  scene.add(breachGroup);

  // 桥面战术掩体（军用木箱 / 混凝土路障 / 沙袋掩体）
  const coverGeo = track(new T.BoxGeometry(1, 1, 1));
  const coverMaterials = {
    crate: track(new T.MeshStandardMaterial({ map: track(buildCoverTexture()), roughness: 0.74, metalness: 0.16 })),
    barrier: track(new T.MeshStandardMaterial({ color: 0x5c646d, roughness: 0.82, metalness: 0.18 })),
    sandbag: track(new T.MeshStandardMaterial({ color: 0xb69c74, roughness: 0.92, metalness: 0.04 })),
  };
  const stripeMat = track(new T.MeshBasicMaterial({ color: 0xf49038 }));
  const coverMeshes = [];
  let throwTerrain = options.terrain;

  function setLayout(layout) {
    for (const m of coverMeshes) scene.remove(m);
    coverMeshes.length = 0;

    throwTerrain = { ...options.terrain, cover: layout.cover };
    const zone = layout.breachZone;
    breachGroup.position.set(zone.x, zone.y, zone.z);
    breachRing.scale.setScalar(zone.radius);
    breachFill.scale.setScalar(zone.radius);
    breachGroup.visible = true;

    for (const { min, max, kind } of layout.cover) {
      const w = max[0] - min[0];
      const h = max[1] - min[1];
      const d = max[2] - min[2];
      const mesh = new T.Mesh(coverGeo, coverMaterials[kind] || coverMaterials.crate);
      mesh.position.set((min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2);
      mesh.scale.set(w, h, d);
      if (kind === 'barrier') {
        const cap = new T.Mesh(coverGeo, stripeMat);
        cap.scale.set(1.01, 0.14, 1.01);
        cap.position.y = 0.43;
        mesh.add(cap);
      }
      scene.add(mesh);
      coverMeshes.push(mesh);
    }
  }

  const raycaster = new T.Raycaster();
  const rayOrigin = new T.Vector3();
  const rayDir = new T.Vector3();
  function intersectDistrict(ox, oy, oz, dx, dy, dz, maxDist, includeCover = false, near = 0.08) {
    rayOrigin.set(ox, oy, oz);
    rayDir.set(dx, dy, dz);
    raycaster.set(rayOrigin, rayDir);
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
    if (includeCover && coverMeshes.length) {
      const [hit] = raycaster.intersectObjects(coverMeshes, false);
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

  const shotCamera = createShotCamera();
  const { triggerRecoil, triggerHitPunch, triggerDamageFlinch } = shotCamera;
  const camFx = { walkPhase: 0, walkBobAmt: 0, smoothSpeed: 0, lastPx: 0, lastPz: 0, lastViewIndex: -1 };
  let lastRecoilShotTick = -100;
  let currentViewIndex = 0;

  // 复用 cf-trial 角色与第一人称武器系统，按 3 守 5 攻阵营分配模型
  const actors = createActors(scene, textures, envMap, tier, { teamLayout: TEAM_LAYOUT });

  const utilityGeo = track(new T.SphereGeometry(1, 12, 8));
  const projectileMeshes = {
    [GRENADE]: track(new T.InstancedMesh(
      track(new T.SphereGeometry(0.085, 12, 10)).scale(1, 1.18, 1),
      track(new T.MeshStandardMaterial({ color: 0x5c6d48, roughness: 0.55, metalness: 0.25 })),
      MAX_PLAYERS,
    )),
    [SMOKE]: track(new T.InstancedMesh(
      track(new T.CylinderGeometry(0.055, 0.055, 0.21, 12)),
      track(new T.MeshStandardMaterial({ color: 0x4f8a77, roughness: 0.48, metalness: 0.28 })),
      MAX_PLAYERS,
    )),
    [FLASH]: track(new T.InstancedMesh(
      track(new T.CylinderGeometry(0.054, 0.054, 0.16, 8)),
      track(new T.MeshStandardMaterial({ color: 0xd6e0f5, roughness: 0.34, metalness: 0.58 })),
      MAX_PLAYERS,
    )),
  };
  const clouds = track(new T.InstancedMesh(utilityGeo, track(new T.MeshBasicMaterial({
    color: 0xb2bcc5, transparent: true, opacity: 0.96, side: T.DoubleSide, depthWrite: false,
  })), MAX_PLAYERS * 4));
  const throwPreview = track(new T.InstancedMesh(utilityGeo, track(new T.MeshBasicMaterial({
    transparent: true, opacity: 0.82, depthWrite: false,
  })), THROW_PREVIEW_POINTS));
  throwPreview.frustumCulled = false;
  throwPreview.count = 0;
  clouds.frustumCulled = false;
  clouds.count = 0;
  let nextThrowPreviewAt = 0;
  for (const inst of Object.values(projectileMeshes)) {
    inst.frustumCulled = false;
    inst.count = 0;
    scene.add(inst);
  }
  scene.add(clouds, throwPreview);

  const vfxDummy = new T.Object3D();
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
    });
    throwPreview.material.color.setHex(getWeapon(player.weapon).color ?? 0xffffff);
    throwPreview.instanceMatrix.needsUpdate = true;
  }

  function drawThrowables(effects, now) {
    const counts = { [GRENADE]: 0, [SMOKE]: 0, [FLASH]: 0 };
    let cloudCount = 0;
    for (const [weaponId, x, y, z, smoking, ticksLeft] of effects || []) {
      if (smoking) {
        const fade = Math.min(1, ticksLeft / 25);
        const r = SMOKE_RADIUS_M * (0.72 + 0.28 * Math.min(1, (160 - ticksLeft) / 14));
        for (let k = 0; k < 4 && cloudCount < MAX_PLAYERS * 4; k++) {
          const ang = k * 1.57 + now * 0.00025;
          const off = k === 0 ? 0 : r * 0.32;
          vfxDummy.position.set(x + Math.cos(ang) * off, y + (k === 0 ? 1.8 : 1.2), z + Math.sin(ang) * off);
          vfxDummy.scale.setScalar((k === 0 ? r * 0.62 : r * 0.48) * fade);
          vfxDummy.rotation.set(0, ang, 0);
          vfxDummy.updateMatrix();
          clouds.setMatrixAt(cloudCount++, vfxDummy.matrix);
        }
      } else if (projectileMeshes[weaponId] && counts[weaponId] < MAX_PLAYERS) {
        vfxDummy.position.set(x, y, z);
        vfxDummy.scale.setScalar(1);
        vfxDummy.rotation.set(now * 0.01, now * 0.013, 0);
        vfxDummy.updateMatrix();
        projectileMeshes[weaponId].setMatrixAt(counts[weaponId]++, vfxDummy.matrix);
      }
    }
    for (const [id, inst] of Object.entries(projectileMeshes)) {
      inst.count = counts[id];
      if (inst.count) inst.instanceMatrix.needsUpdate = true;
    }
    clouds.count = cloudCount;
    if (cloudCount) clouds.instanceMatrix.needsUpdate = true;
  }

  const shotEffects = createShotEffects(scene, textures, tier, {
    low,
    surface: options.terrain?.surface,
    track,
  });

  function handleEvents(events, viewIndex) {
    for (const ev of events || []) {
      if (ev.type === 'shot') {
        const isLocal = ev.actorId === viewIndex;
        shotEffects.addTracer(ev.ox, ev.oy, ev.oz, ev.ex, ev.ey, ev.ez);
        if (!ev.hitPlayer) {
          const hit = intersectDistrict(ev.ox, ev.oy, ev.oz,
            ev.ex - ev.ox, ev.ey - ev.oy, ev.ez - ev.oz,
            Math.hypot(ev.ex - ev.ox, ev.ey - ev.oy, ev.ez - ev.oz) + 0.3, true, 0.05);
          const n = hit?.face?.normal;
          shotEffects.addSparks(ev.ex, ev.ey, ev.ez, n ? { nx: n.x, ny: n.y + 0.3, nz: n.z } : {});
          shotEffects.addPuff(ev.ex, ev.ey, ev.ez, { count: 1, scale: 0.45, grow: 1.6, life: 0.34, color: 0xd8d2c8, spread: 0.18, rise: 0.7 });
          if (n) shotEffects.addBulletDecal(ev.ex, ev.ey, ev.ez, n.x, n.y, n.z);
        }
        if (burstLight && isLocal) {
          burstLight.position.set(ev.ox, ev.oy, ev.oz);
          burstLight.intensity = 2.8;
          burstLightLife = 0.07;
        }
      } else if (ev.type === 'utility' && ev.weaponId === GRENADE) {
        shotEffects.addSparks(ev.x, ev.y + 0.3, ev.z, { count: 16, color: 0xffaa38, speed: 10, life: 0.36, ny: 0.8, scale: 1.4 });
        shotEffects.addPuff(ev.x, ev.y + 0.3, ev.z, { count: 4, scale: 1.6, grow: 3.2, life: 0.65, color: 0xff9840, spread: 0.9, rise: 1.8 });
        if (burstLight) {
          burstLight.position.set(ev.x, ev.y + 1.2, ev.z);
          burstLight.intensity = 7.5;
          burstLightLife = 0.22;
        }
      }
    }
  }

  const camera = new T.PerspectiveCamera(70, 16 / 9, 0.08, 600);
  let lastRenderNow = performance.now();
  let aimFov = 70;

  function render({
    players,
    viewIndex,
    aimOverride,
    now,
    currentTick,
    effects,
    breach,
    onSwap,
    throwAiming = false,
  }) {
    const dt = Math.min(0.05, Math.max(0.001, (now - lastRenderNow) / 1000));
    lastRenderNow = now;
    currentViewIndex = viewIndex;

    const vp = players[viewIndex] || players[0];
    if (!vp) return;

    const crouch = Boolean(vp.flags & 2);
    const scoped = Boolean(vp.flags & 32);
    const weapon = getWeapon(vp.weapon);

    if (vp.shotTick > lastRecoilShotTick && (vp.flags & 1) && isFirearm(vp.weapon)) {
      lastRecoilShotTick = vp.shotTick;
      triggerRecoil(vp.weapon, scoped);
    }

    if (camFx.lastViewIndex !== viewIndex) {
      camFx.lastViewIndex = viewIndex;
      camFx.lastPx = vp.x;
      camFx.lastPz = vp.z;
      camFx.smoothSpeed = 0;
    }
    const instSpeed = Math.hypot(vp.x - camFx.lastPx, vp.z - camFx.lastPz) / dt;
    camFx.lastPx = vp.x;
    camFx.lastPz = vp.z;
    camFx.smoothSpeed += (Math.min(10, instSpeed) - camFx.smoothSpeed) * Math.min(1, dt * 10);
    const moveSpeed = camFx.smoothSpeed;
    if (moveSpeed > 0.4 && (vp.flags & 1)) {
      camFx.walkPhase += dt * (4.5 + moveSpeed * 0.9);
      camFx.walkBobAmt += (1 - camFx.walkBobAmt) * Math.min(1, dt * 8);
    } else {
      camFx.walkBobAmt *= Math.exp(-10 * dt);
    }

    const camOffset = shotCamera.update(now, dt);
    const baseFov = scoped ? (weapon.adsFov || 52) : 70;
    const targetFov = Math.max(18, Math.min(88, baseFov + camOffset.fov));
    aimFov += (targetFov - aimFov) * Math.min(1, dt * 22);
    const bobY = Math.sin(camFx.walkPhase * 2) * 0.024 * camFx.walkBobAmt * (scoped ? 0.25 : 1);
    const eyeY = vp.y + (crouch ? 1.18 : 1.62) + bobY;
    const yaw = (aimOverride ? aimOverride.yaw : vp.yaw) + camOffset.yaw;
    const pitch = Math.max(-1.26, Math.min(1.26, (aimOverride ? aimOverride.pitch : vp.pitch) + camOffset.pitch));
    const eye = [vp.x, eyeY, vp.z];

    const zoom = Math.tan(70 * Math.PI / 360) / Math.tan(aimFov * Math.PI / 360);
    const view = campusView.draw({ eye, yaw, pitch, zoom, near: 0.12 }, now);
    if (canvas.width !== view.width || canvas.height !== view.height) {
      renderer.setSize(view.width, view.height, false);
    }
    camera.aspect = view.width / view.height;
    camera.fov = 2 * Math.atan(1 / view.fy) * 180 / Math.PI;
    camera.near = view.near;
    camera.far = view.far;
    camera.updateProjectionMatrix();
    camera.position.set(...eye);
    camera.rotation.set(pitch, -yaw, camOffset.roll || 0, 'YXZ');
    camera.updateMatrixWorld();
    plantDepth.update(camera, campusView.quality.foliage, view.sightFar);

    // 北桥头突破区视觉脉冲
    if (breachGroup.visible) {
      breachSign.rotation.y = Math.atan2(camera.position.x - breachGroup.position.x, camera.position.z - breachGroup.position.z);
      const pulse = 0.5 + 0.5 * Math.sin(now * 0.008);
      if (breach?.contested) {
        breachRingMat.color.setHex(0xff4a42);
        breachFillMat.color.setHex(0xff4a42);
        breachFillMat.opacity = 0.16 + 0.12 * pulse;
      } else if (breach?.progress > 0) {
        breachRingMat.color.setHex(0x4be39a);
        breachFillMat.color.setHex(0x4be39a);
        breachFillMat.opacity = 0.14 + 0.14 * breach.progress;
      } else {
        breachRingMat.color.setHex(0xffa640);
        breachFillMat.color.setHex(0xffa640);
        breachFillMat.opacity = 0.10 + 0.05 * pulse;
      }
    }

    if (burstLight && burstLightLife > 0) {
      burstLightLife -= dt;
      if (burstLightLife <= 0) burstLight.intensity = 0;
      else burstLight.intensity *= Math.exp(-8 * dt);
    }

    shotEffects.update(dt, camera);
    drawThrowables(effects, now);
    drawThrowPreview(vp, aimOverride || vp, throwAiming, now);
    actors.update({
      players,
      viewIndex,
      now,
      aspect: camera.aspect,
      currentTick,
      moveSpeed,
      onSwap,
      throwAiming,
      bomb: NO_BOMB,
    });

    renderer.clear();
    renderer.render(scene, camera);
    renderer.clearDepth();
    renderer.render(actors.overlay, actors.lens);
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

  return { setLayout, render, handleEvents, raycastTerrain, triggerHitPunch, triggerDamageFlinch };
}
