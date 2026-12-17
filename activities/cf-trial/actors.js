// 战术特战队员 3D 模型（带接地软影、受击闪白与倒地翻滚动画）+ 高精 PBR 合并几何第一人称枪械（低 DrawCall 适配手机）

import { C4, FLASH, GRENADE, KNIFE, SMOKE, getWeapon, isFirearm } from './weapons.js';
import { BOMB_CARRIED, FLAG_VACANT, STEP_MS } from './rules.js';
import { createMuzzleBuilder, createMuzzleMaterial, createShellPool, stepWeaponWalkBob } from './viewmodel-effects.js';
import { createImpulse, flashEnvelope, MOTION, reloadPose, smoothWindow } from './viewmodel-motion.js';
import { addPart, buildFirearmModels, buildThrowableModels, createViewmodelHands, StaticBatcher } from './firearm-models.js';
import {
  SOLDIER_METRICS,
  buildSoldierRigGeometries,
  buildThirdPersonWeaponModels,
  soldierPalettes,
} from './soldier-model.js';
import { createSoldierAnimState, stepSoldierAnim, triggerAnimHitFlinch } from './soldier-anim.js';
import { createMixamoRigPool } from './mixamo-soldier.js';
import * as T from '../monster-rise/assets/three.module.js';

const teamPalettes = [
  { uniform: 0x347dc0, seam: 0x275c8c, helmet: 0x306ea6, trim: 0x1e4265 },
  soldierPalettes[1],
];

const DEFAULT_TEAM_LAYOUT = [0, 0, 0, 0, 0, 1, 1, 1, 1, 1];

export function createActors(scene, textures, envMap, tier = { maxShells: 16, dynamicMuzzleLight: true }, options = {}) {
  const teamLayout = Array.isArray(options.teamLayout) && options.teamLayout.length
    ? options.teamLayout
    : DEFAULT_TEAM_LAYOUT;
  const actorCount = teamLayout.length;
  const disposables = [];
  const trackGeo = g => { disposables.push(g); return g; };
  const trackMat = m => { disposables.push(m); return m; };

  const box = trackGeo(new T.BoxGeometry(1, 1, 1));
  const cyl = trackGeo(new T.CylinderGeometry(0.5, 0.5, 1, 12));
  const cylHi = trackGeo(new T.CylinderGeometry(0.5, 0.5, 1, 16));
  const sphere = trackGeo(new T.SphereGeometry(0.5, 10, 8));
  const plane = trackGeo(new T.PlaneGeometry(1, 1));

  // === 高对比度拉丝 PBR 枪械材质（含法线/粗糙度/防滑纹与真实环境反射）===
  const mat = (color, opts = {}) =>
    trackMat(new T.MeshStandardMaterial({ color, envMap, envMapIntensity: 1.35, ...opts }));

  const viewColor = hex => new T.Color().setHex(hex, T.LinearSRGBColorSpace).convertSRGBToLinear();
  const finish = (hex, opts) => mat(viewColor(hex), { envMapIntensity: 0.74, ...opts });

  const gunSteel = finish(0x494f56, {
    map: textures.gunMetal.map,
    roughnessMap: textures.gunMetal.roughnessMap,
    metalness: 0.77,
    roughness: 0.52,
  });
  const titanium = finish(0x968675, {
    map: textures.gunMetal.map,
    roughnessMap: textures.gunMetal.roughnessMap,
    metalness: 0.84,
    roughness: 0.46,
  });
  const gunAnodized = finish(0x25282e, {
    map: textures.gunMetal.map,
    roughnessMap: textures.gunMetal.roughnessMap,
    metalness: 0.65,
    roughness: 0.59,
  });
  const gunPolymer = finish(0x1b1f26, {
    map: textures.gunPolymer.map,
    bumpMap: textures.gunPolymer.bumpMap,
    bumpScale: 0.00042,
    metalness: 0.14,
    roughness: 0.74,
  });
  const boltChrome = finish(0xd8e1ec, { metalness: 0.96, roughness: 0.14, envMapIntensity: 1.65 });
  const gunAccent = finish(0x6e100d, { metalness: 0.18, roughness: 0.52, envMapIntensity: 0.4 });
  const gunGold = finish(0xc49438, { metalness: 0.88, roughness: 0.24 });
  const gunWood = finish(0xa86b3a, { map: textures.gunWood, metalness: 0.06, roughness: 0.54 });
  const gunWoodDark = finish(0x744420, { map: textures.gunWood, metalness: 0.06, roughness: 0.62 });
  const gunOlive = finish(0x526444, {
    map: textures.gunPolymer.map,
    bumpMap: textures.gunPolymer.bumpMap,
    bumpScale: 0.0004,
    metalness: 0.18,
    roughness: 0.56,
  });
  const smokeBody = finish(0x446a60, {
    map: textures.gunPolymer.map,
    bumpMap: textures.gunPolymer.bumpMap,
    bumpScale: 0.0004,
    metalness: 0.2,
    roughness: 0.54,
  });
  const smokeBand = finish(0x74d4b0, { metalness: 0.16, roughness: 0.42 });
  const flashBand = finish(0xdce6ff, { metalness: 0.25, roughness: 0.34 });
  const gloveMat = finish(0x252221, {
    map: textures.gunPolymer.map,
    bumpMap: textures.gunPolymer.bumpMap,
    bumpScale: 0.0006,
    metalness: 0.08,
    roughness: 0.82,
  });
  const knuckleMat = finish(0x343232, { metalness: 0.04, roughness: 0.76, envMapIntensity: 0.46 });
  const sleeveMat = finish(teamPalettes[0].uniform, { map: textures.gunPolymer.map, metalness: 0.04, roughness: 0.88 });
  sleeveMat.color.multiplyScalar(0.42);
  const brassMat = finish(0xe8bc52, { metalness: 0.94, roughness: 0.18, envMapIntensity: 1.5 });

  // 真实透明全息瞄准镜片与 EOTech 发光准星环
  const holoGlass = trackMat(
    new T.MeshBasicMaterial({ color: 0x72bedd, map: textures.coating ?? null, transparent: true, opacity: 0.16, depthWrite: false }),
  );
  const holoRetRed = trackMat(
    new T.MeshBasicMaterial({
      map: textures.holoRed,
      transparent: true,
      toneMapped: false,
      depthWrite: false,
    }),
  );
  const holoRetGreen = trackMat(
    new T.MeshBasicMaterial({
      map: textures.holoGreen,
      transparent: true,
      toneMapped: false,
      depthWrite: false,
    }),
  );
  const scopeLensMat = trackMat(new T.MeshBasicMaterial({ map: textures.coating ?? null, toneMapped: false }));
  const marking = mat(0xffffff, { map: textures.marking ?? null, alphaTest: 0.32, roughness: 0.66 });

  const flashMat = trackMat(createMuzzleMaterial(textures.muzzleFlash));

  // 保卫者 / 潜伏者发光阵营辨识材质
  const ctGlow = trackMat(new T.MeshBasicMaterial({ color: 0x4ec4ff }));
  const tGlow = trackMat(new T.MeshBasicMaterial({ color: 0xff5a3a }));
  const c4CaseMat = trackMat(new T.MeshStandardMaterial({ color: 0xf2952c, roughness: 0.62, metalness: 0.12 }));
  const c4TrimMat = trackMat(new T.MeshStandardMaterial({ color: 0x202731, roughness: 0.72, metalness: 0.25 }));
  const c4ScreenMat = trackMat(new T.MeshStandardMaterial({ color: 0x182d26, emissive: 0x164a36, emissiveIntensity: 0.8, roughness: 0.3 }));
  const c4LedMat = trackMat(new T.MeshStandardMaterial({ color: 0xffb3a1, emissive: 0xff2f1a, emissiveIntensity: 2.2, roughness: 0.25 }));

  function buildC4PackGroup(scale = 1) {
    const g = new T.Group();
    addPart(g, box, c4TrimMat, 0, 0, 0, 0.28 * scale, 0.04 * scale, 0.20 * scale);
    addPart(g, box, c4CaseMat, 0, 0.045 * scale, 0, 0.25 * scale, 0.08 * scale, 0.18 * scale);
    addPart(g, box, c4TrimMat, -0.085 * scale, 0.045 * scale, 0, 0.03 * scale, 0.092 * scale, 0.19 * scale);
    addPart(g, box, c4TrimMat, 0.085 * scale, 0.045 * scale, 0, 0.03 * scale, 0.092 * scale, 0.19 * scale);
    addPart(g, box, c4TrimMat, 0, 0.092 * scale, 0, 0.13 * scale, 0.024 * scale, 0.11 * scale);
    addPart(g, box, c4ScreenMat, -0.026 * scale, 0.106 * scale, -0.015 * scale, 0.056 * scale, 0.008 * scale, 0.04 * scale);
    addPart(g, box, c4LedMat, 0.035 * scale, 0.108 * scale, -0.02 * scale, 0.022 * scale, 0.014 * scale, 0.022 * scale);
    return g;
  }
  const hitFlashMat = trackMat(
    new T.MeshBasicMaterial({
      color: 0xffe4b8,
      transparent: true,
      opacity: 0.7,
      blending: T.AdditiveBlending,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    }),
  );

  const makeFlashStar = createMuzzleBuilder(plane, flashMat);

  const batchHandAndArm = createViewmodelHands({ sphere, cyl, cylHi, gloveMat, knuckleMat, sleeveMat });

  // === 1. 10 名 3D 战术特战队员（合批静态躯干 + 实例化接地软影 + 受击闪光 + 倒地翻滚）===
  const soldierShadowGeo = trackGeo(new T.PlaneGeometry(1.35, 1.35));
  const soldierShadowMat = trackMat(
    new T.MeshBasicMaterial({
      map: textures.blobShadow,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    }),
  );
  const soldierShadowInst = trackGeo(new T.InstancedMesh(soldierShadowGeo, soldierShadowMat, actorCount));
  soldierShadowInst.frustumCulled = false;
  const zeroMat4 = new T.Matrix4().makeScale(0, 0, 0);
  const tmpDummy = new T.Object3D();
  for (let i = 0; i < actorCount; i++) soldierShadowInst.setMatrixAt(i, zeroMat4);
  soldierShadowInst.instanceMatrix.needsUpdate = true;
  scene.add(soldierShadowInst);

  // 按阵营共用平滑蒙皮角色模板（16 骨骼 + 反光战术护目镜 + 阵营光标 + 第三人称实体武器）
  const soldierBodyMat = mat(0xffffff, {
    vertexColors: true,
    roughness: 0.72,
    metalness: 0.06,
    envMapIntensity: 0.78,
  });
  const soldierWeaponMat = mat(0xffffff, {
    vertexColors: true,
    roughness: 0.42,
    metalness: 0.54,
    envMapIntensity: 1.25,
  });
  const visorMats = [
    mat(0x0b1c2e, { roughness: 0.08, metalness: 0.9, envMapIntensity: 2.1 }),
    mat(0x24170c, { roughness: 0.1, metalness: 0.88, envMapIntensity: 2.0 }),
  ];

  const soldierTemplates = teamPalettes.map((palette, team) => {
    const { bodyGeo, visorGeo, badgeGeo } = buildSoldierRigGeometries(palette);
    return {
      bodyGeo: trackGeo(bodyGeo),
      visorGeo: trackGeo(visorGeo),
      badgeGeo: trackGeo(badgeGeo),
      badgeMat: team === 0 ? ctGlow : tGlow,
      visorMat: visorMats[team],
    };
  });
  const worldWeapons = buildThirdPersonWeaponModels();
  for (const w of worldWeapons) trackGeo(w.geometry);

  function createSoldierRig(tpl) {
    const M = SOLDIER_METRICS;
    const bone = (x, y, z) => {
      const b = new T.Bone();
      b.position.set(x, y, z);
      return b;
    };
    const pelvis = bone(0, M.PELVIS_Y, 0);
    const spine = bone(0, M.SPINE_Y, 0);
    const chest = bone(0, M.CHEST_Y, 0);
    const head = bone(0, M.HEAD_Y, M.HEAD_Z);
    const shoulderL = bone(-M.SHOULDER_X, M.SHOULDER_Y, M.SHOULDER_Z);
    const elbowL = bone(0, -M.UPPER_ARM_LEN, 0);
    const wristL = bone(0, -M.FOREARM_LEN, 0);
    const shoulderR = bone(M.SHOULDER_X, M.SHOULDER_Y, M.SHOULDER_Z);
    const elbowR = bone(0, -M.UPPER_ARM_LEN, 0);
    const wristR = bone(0, -M.FOREARM_LEN, 0);
    const hipL = bone(-M.HIP_X, 0, 0);
    const kneeL = bone(0, -M.THIGH_LEN, 0);
    const ankleL = bone(0, -M.SHIN_LEN, 0);
    const hipR = bone(M.HIP_X, 0, 0);
    const kneeR = bone(0, -M.THIGH_LEN, 0);
    const ankleR = bone(0, -M.SHIN_LEN, 0);

    pelvis.add(spine, hipL, hipR);
    spine.add(chest);
    chest.add(head, shoulderL, shoulderR);
    shoulderL.add(elbowL);
    elbowL.add(wristL);
    shoulderR.add(elbowR);
    elbowR.add(wristR);
    hipL.add(kneeL);
    kneeL.add(ankleL);
    hipR.add(kneeR);
    kneeR.add(ankleR);

    const bones = [
      pelvis, spine, chest, head,
      shoulderL, elbowL, wristL,
      shoulderR, elbowR, wristR,
      hipL, kneeL, ankleL,
      hipR, kneeR, ankleR,
    ];

    const root = new T.Group();
    const fallbackGroup = new T.Group();
    const bodyMesh = new T.SkinnedMesh(tpl.bodyGeo, soldierBodyMat);
    bodyMesh.frustumCulled = false;
    bodyMesh.add(pelvis);

    const badgeMesh = new T.SkinnedMesh(tpl.badgeGeo, tpl.badgeMat);
    badgeMesh.frustumCulled = false;

    const hitFlash = new T.SkinnedMesh(tpl.bodyGeo, hitFlashMat);
    hitFlash.frustumCulled = false;
    hitFlash.visible = false;

    fallbackGroup.add(bodyMesh, badgeMesh, hitFlash);
    root.add(fallbackGroup);
    root.updateMatrixWorld(true);

    const skeleton = new T.Skeleton(bones);
    disposables.push(skeleton);
    bodyMesh.bind(skeleton);
    badgeMesh.bind(skeleton, bodyMesh.bindMatrix);
    hitFlash.bind(skeleton, bodyMesh.bindMatrix);

    const visorMesh = new T.Mesh(tpl.visorGeo, tpl.visorMat);
    head.add(visorMesh);

    const weaponMount = new T.Group();
    const weaponMesh = new T.Mesh(worldWeapons[2].geometry, soldierWeaponMat);
    const muzzle = makeFlashStar(weaponMount, ...worldWeapons[2].muzzle, 0.52);
    weaponMount.add(weaponMesh);
    chest.add(weaponMount);

    const leftWeaponMount = new T.Group();
    const leftWeaponMesh = new T.Mesh(worldWeapons[0].geometry, soldierWeaponMat);
    const leftMuzzle = makeFlashStar(leftWeaponMount, ...worldWeapons[0].muzzle, 0.42);
    leftWeaponMount.add(leftWeaponMesh);
    leftWeaponMount.visible = false;
    chest.add(leftWeaponMount);

    const c4BackMesh = buildC4PackGroup(1);
    c4BackMesh.position.set(0, 0.04, 0.21);
    c4BackMesh.rotation.set(Math.PI / 2, 0, 0);
    c4BackMesh.visible = false;
    chest.add(c4BackMesh);

    return {
      root,
      fallbackGroup,
      pelvis,
      spine,
      chest,
      head,
      shoulderL,
      elbowL,
      wristL,
      shoulderR,
      elbowR,
      wristR,
      hipL,
      kneeL,
      ankleL,
      hipR,
      kneeR,
      ankleR,
      weaponMount,
      weaponMesh,
      leftWeaponMount,
      muzzle,
      leftMuzzle,
      c4BackMesh,
      hitFlash,
      activeWeapon: 2,
    };
  }

  function applySoldierPose(s, pose, weaponId) {
    s.root.rotation.y = pose.rootYaw;
    s.pelvis.position.fromArray(pose.pelvisPos);
    s.pelvis.quaternion.fromArray(pose.pelvisQ);
    s.spine.quaternion.fromArray(pose.spineQ);
    s.chest.quaternion.fromArray(pose.chestQ);
    s.head.quaternion.fromArray(pose.headQ);
    s.shoulderL.quaternion.fromArray(pose.shoulderLQ);
    s.elbowL.quaternion.fromArray(pose.elbowLQ);
    s.wristL.quaternion.fromArray(pose.wristLQ);
    s.shoulderR.quaternion.fromArray(pose.shoulderRQ);
    s.elbowR.quaternion.fromArray(pose.elbowRQ);
    s.wristR.quaternion.fromArray(pose.wristRQ);
    s.hipL.quaternion.fromArray(pose.hipLQ);
    s.kneeL.quaternion.fromArray(pose.kneeLQ);
    s.ankleL.quaternion.fromArray(pose.ankleLQ);
    s.hipR.quaternion.fromArray(pose.hipRQ);
    s.kneeR.quaternion.fromArray(pose.kneeRQ);
    s.ankleR.quaternion.fromArray(pose.ankleRQ);

    const wModel = worldWeapons[weaponId] || worldWeapons[2];
    if (s.activeWeapon !== weaponId) {
      s.activeWeapon = weaponId;
      s.weaponMesh.geometry = wModel.geometry;
      s.muzzle.position.fromArray(wModel.muzzle);
    }
    s.weaponMount.visible = pose.weaponVisible;
    s.weaponMount.position.fromArray(pose.weaponPos);
    s.weaponMount.quaternion.fromArray(pose.weaponQ);

    const showDual = pose.weaponVisible && wModel.dual;
    s.leftWeaponMount.visible = showDual;
    if (showDual) {
      s.leftWeaponMount.position.fromArray(pose.leftWeaponPos);
      s.leftWeaponMount.quaternion.fromArray(pose.leftWeaponQ);
    }
    s.hitFlash.visible = pose.hitFlash;
  }

  const soldiers = [];
  for (let i = 0; i < actorCount; i++) {
    const team = teamLayout[i] ? 1 : 0;
    const rig = createSoldierRig(soldierTemplates[team]);
    scene.add(rig.root);
    soldiers.push({
      ...rig,
      team,
      mixamo: null,
      anim: createSoldierAnimState(i),
    });
  }

  const mixamoPool = createMixamoRigPool({
    onReady() {
      for (const s of soldiers) {
        const mWeapon = new T.Mesh(worldWeapons[2].geometry, soldierWeaponMat);
        const mMuzzle = makeFlashStar(mWeapon, ...worldWeapons[2].muzzle, 0.52);
        const mLeftWeapon = new T.Mesh(worldWeapons[0].geometry, soldierWeaponMat);
        const mLeftMuzzle = makeFlashStar(mLeftWeapon, ...worldWeapons[0].muzzle, 0.42);
        const mC4Back = buildC4PackGroup(1);
        mC4Back.rotation.set(Math.PI / 2, 0, 0);
        const inst = mixamoPool.createInstance(s.team, mWeapon, mLeftWeapon, mMuzzle, mLeftMuzzle, mC4Back);
        if (!inst) continue;
        s.mixamo = inst;
        s.muzzle = mMuzzle;
        s.leftMuzzle = mLeftMuzzle;
        s.fallbackGroup.visible = false;
        s.root.add(inst.pivot);
      }
    },
  });
  disposables.push(mixamoPool);

  // === 2. 第一人称武器视图层（匹配金午环境反射 + 暖主光/冷轮廓光 + 枪口火光灯）===
  const overlay = new T.Scene();
  overlay.environment = envMap;
  const lens = new T.PerspectiveCamera(58, 1, 0.02, 6);
  overlay.add(new T.HemisphereLight(0xd8eeff, 0x615242, 0.84));
  const keyLight = new T.DirectionalLight(0xffe9c8, 1.68);
  keyLight.position.set(2.4, 4.4, 3.0);
  overlay.add(keyLight);
  const rimLight = new T.DirectionalLight(0x7cc8ff, 1.2);
  rimLight.position.set(-3.2, 2.2, -2.4);
  overlay.add(rimLight);
  const muzzleLight = tier.dynamicMuzzleLight ? new T.PointLight(0xff6118, 0, 1.7) : null;
  if (muzzleLight) {
    muzzleLight.position.set(0, -0.02, -0.78);
    overlay.add(muzzleLight);
  }

  const weaponRig = new T.Group();
  overlay.add(weaponRig);

  const viewFlash = trackMat(createMuzzleMaterial(textures.muzzleFlash));
  const viewGlow = trackMat(createMuzzleMaterial(textures.smoke ?? textures.muzzleFlash));
  viewGlow.color.setHex(0xff6514);
  const { smg: smgR, leftSmg: smgL, ak, m4, awm, sidearms } = buildFirearmModels({
    trackGeo, box, cyl, cylHi, sphere, plane, dual: true, batchHandAndArm,
    makeFlashStar: createMuzzleBuilder(plane, viewFlash, viewGlow),
    materials: { gunSteel, gunAnodized, gunPolymer, boltChrome, gunAccent, gunGold, gunWood,
      gunWoodDark, gunOlive, holoGlass, holoRetRed, holoRetGreen, scopeLensMat, marking, titanium, gloveMat, knuckleMat },
  });
  const dualRoot = new T.Group();
  dualRoot.add(smgL.group, smgR.group);
  const firearms = [smgR, ak, m4, awm, ...sidearms];
  const sidearmRoot = new T.Group();
  sidearmRoot.add(...sidearms.map(model => model.group));
  const firearmRoots = [dualRoot, ak.group, m4.group, awm.group, sidearmRoot];
  weaponRig.add(...firearmRoots);

  const knifeRoot = new T.Group();
  const knifeHand = new StaticBatcher(trackGeo);
  batchHandAndArm(knifeHand, 1, 0.012, -0.014, -0.032, -0.05, 0.08);
  knifeHand.flush(knifeRoot);
  addPart(knifeRoot, box, gunPolymer, 0, 0, -0.04, 0.036, 0.035, 0.12);
  addPart(knifeRoot, box, gunSteel, 0, 0, -0.169, 0.046, 0.013, 0.16);
  addPart(knifeRoot, box, gunSteel, 0.008, 0, -0.25, 0.026, 0.013, 0.055, 0, 0.45);
  weaponRig.add(knifeRoot);

  const throwableRoot = new T.Group();
  const throwableHand = new StaticBatcher(trackGeo);
  batchHandAndArm(throwableHand, 1, 0.014, -0.018, -0.068, 0.06, 0.14);
  throwableHand.flush(throwableRoot);
  const throwableModels = buildThrowableModels({
    trackGeo, box, cyl, cylHi, sphere,
    materials: { gunSteel, gunAnodized, gunPolymer, boltChrome, gunGold, gunOlive, smokeBody, smokeBand, flashBand },
  });
  const throwableById = {
    [GRENADE]: throwableModels.grenade,
    [SMOKE]: throwableModels.smoke,
    [FLASH]: throwableModels.flash,
  };
  for (const mesh of Object.values(throwableById)) {
    mesh.visible = false;
    throwableRoot.add(mesh);
  }
  weaponRig.add(throwableRoot);

  const c4Root = new T.Group();
  const c4Hands = new StaticBatcher(trackGeo);
  batchHandAndArm(c4Hands, -1, -0.07, -0.03, -0.02, 0.14, -0.18);
  batchHandAndArm(c4Hands, 1, 0.07, -0.03, -0.02, 0.14, 0.18);
  c4Hands.flush(c4Root);
  const c4ViewPack = buildC4PackGroup(0.78);
  c4ViewPack.position.set(0, -0.015, -0.03);
  c4ViewPack.rotation.set(0.45, 0, 0);
  c4Root.add(c4ViewPack);
  c4Root.visible = false;
  weaponRig.add(c4Root);

  const shellPool = createShellPool(overlay, cyl, brassMat, tier.maxShells || 14);
  const shellOrigin = new T.Vector3();
  const muzzlePosition = new T.Vector3();
  const recoil = createImpulse(), leftRecoil = createImpulse();
  const swayYaw = createImpulse(), swayPitch = createImpulse();
  let adsProgress = 0;
  let displayedWeapon = 0;
  let swapPhase = 1, swapTarget = 0;
  let throwWindup = 0;
  let reloadAnimT = 0, reloadStartTick = 0;
  let lastViewShotTick = -100, lastViewIndex = -1;
  let shotAtMs = -Infinity, shotSide = 1, rollSign = 1;
  let lastYaw = 0, lastPitch = 0;
  const walkBobState = { walkPhase: 0, moveFactor: 0 };
  let vpCrouchBlend = 0;
  let lastDrawTime = performance.now();
  let sleeveTeam = 0;

  const POSES = [
    { hip: [0, 0, 0], ads: [0, 0, 0] },
    { hip: [0.186, -0.167, -0.433], ads: [0, -0.073, -0.371], pitch: 0.067, yaw: 0.145 },
    { hip: [0.179, -0.186, -0.438], ads: [0, -0.116, -0.333], pitch: 0.083, yaw: 0.154 },
    { hip: [0.203, -0.198, -0.515], ads: [0, -0.115, -0.46], pitch: 0.07, yaw: 0.15 },
    { hip: [0.134, -0.137, -0.378], ads: [0, -0.067, -0.315], pitch: 0.115, yaw: 0.197 },
    { hip: [0.148, -0.147, -0.397], ads: [0, -0.067, -0.331], pitch: 0.114, yaw: 0.205 },
  ];
  const utilityPose = { hip: [0.22, -0.21, -0.52], ads: [0, -0.118, -0.43] };

  function resetWeaponMotion() {
    shotAtMs = -Infinity;
    shotSide = 1;
    recoil.reset();
    leftRecoil.reset();
    reloadAnimT = 0;
    adsProgress = 0;
  }

  function poseDual(model, side, aspect, adsE, kick, reload) {
    const width = Math.min(1, aspect * 0.95);
    const x = (0.225 - adsE * 0.058) * width;
    model.group.position.set(side * x, -0.183 + adsE * 0.028, -0.469 + kick * MOTION[0].travel);
    model.group.rotation.set(0.089 + kick * MOTION[0].rise, side * 0.19 * width,
      -side * (0.052 + kick * MOTION[0].roll + reload.tilt * 0.4));
    model.bolt.position.z = model.boltBaseZ + Math.max(kick, reload.pull) * 0.058;
    model.mag.position.y = model.magBaseY - reload.drop * 0.24;
  }

  function poseSupport({ hand, rest }, mag, reach) {
    hand.position.copy(rest).lerp(mag.position, reach);
    hand.position.x -= reach * 0.044;
    hand.rotation.set(-reach * 0.54, reach * 0.35, -reach * 0.4);
  }

  function getMuzzleNdc(weaponId, target) {
    if (!weaponRig.visible || weaponId !== displayedWeapon || !isFirearm(weaponId)) return false;
    const model = shotSide > 0 && weaponId === 0 ? smgL : firearms[weaponId];
    model.flash.getWorldPosition(target).project(lens);
    return true;
  }

  function poseThrowable(x, y, z, windup, release, weapon) {
    throwableRoot.position.set(x + windup * 0.055, y - windup * 0.09 + release * 0.18,
      z + windup * 0.15 - release * 0.34);
    throwableRoot.rotation.set(windup * 0.65 - release * 1.15, 0, windup * 0.25);
    for (const [id, mesh] of Object.entries(throwableById)) mesh.visible = Number(id) === weapon;
  }

  function update({ players, viewIndex, now, aspect, currentTick, moveSpeed = 0, onSwap, throwAiming, bomb,
    viewAim, viewShotSide, viewLower = 0, viewFragProgress = null }) {
    const dt = Math.min(0.05, Math.max(0.001, (now - lastDrawTime) / 1000));
    lastDrawTime = now;
    c4LedMat.emissiveIntensity = 0.4 + 3.0 * (0.5 + 0.5 * Math.cos(now * 0.011));

    // 1. 更新所有 16 骨骼平滑蒙皮士兵（上下半身分离转向 + 双骨腿臂 IK + 实战武器切换/换弹/受击/倒地）
    for (let i = 0; i < actorCount; i++) {
      const p = players[i];
      const s = soldiers[i];
      const alive = Boolean(p.flags & 1);
      const crouch = Boolean(p.flags & 2);
      const reloading = Boolean(p.flags & 4);
      const action = Boolean(p.flags & 16);
      const scoped = Boolean(p.flags & 32);
      const visible = i !== viewIndex && !(p.flags & FLAG_VACANT);

      s.root.visible = visible;
      if (!visible) {
        soldierShadowInst.setMatrixAt(i, zeroMat4);
        continue;
      }

      s.root.position.set(p.x, p.y, p.z);
      const wepSpec = getWeapon(p.weapon);
      const carryingBomb = Boolean(bomb && bomb.state === BOMB_CARRIED && bomb.carrierId === i);
      const animInput = {
        x: p.x,
        y: p.y,
        z: p.z,
        yaw: p.yaw,
        pitch: p.pitch,
        alive,
        crouch,
        reloading,
        scoped,
        action,
        weapon: p.weapon,
        shotTick: p.shotTick,
        utilityTick: p.utilityTick ?? -100,
        currentTick,
        reloadDurationSec: p.reloadDurationSec ?? (wepSpec.reloadTicks * STEP_MS) / 1000,
        preview: false,
        carryingBomb,
      };
      const pose = stepSoldierAnim(s.anim, animInput, dt);
      if (p.unarmed) pose.weaponVisible = false;
      if (s.mixamo) {
        s.root.rotation.y = 0;
        s.c4BackMesh.visible = false;
        mixamoPool.updateInstance(s.mixamo, s.anim, animInput, pose, worldWeapons, dt);
      } else {
        s.c4BackMesh.visible = alive && carryingBomb && p.weapon !== C4;
        applySoldierPose(s, pose, p.weapon);
      }

      // 接地软影更新（存活时随蹲姿/跳跃自适应，倒地时随躯干重心贴合地面）
      if (p.noShadow) {
        soldierShadowInst.setMatrixAt(i, zeroMat4);
      } else if (alive) {
        const sc = (1 + s.anim.crouch * 0.16) * (1 - s.anim.airborne * 0.26);
        tmpDummy.position.set(p.x, p.y + 0.03, p.z);
        tmpDummy.rotation.set(-Math.PI / 2, 0, 0);
        tmpDummy.scale.set(sc, sc, 1);
        tmpDummy.updateMatrix();
        soldierShadowInst.setMatrixAt(i, tmpDummy.matrix);
      } else {
        const cosR = Math.cos(pose.rootYaw);
        const sinR = Math.sin(pose.rootYaw);
        const offX = pose.pelvisPos[0] * cosR + pose.pelvisPos[2] * sinR;
        const offZ = -pose.pelvisPos[0] * sinR + pose.pelvisPos[2] * cosR;
        tmpDummy.position.set(p.x + offX, p.y + 0.03, p.z + offZ);
        tmpDummy.rotation.set(-Math.PI / 2, 0, pose.rootYaw);
        tmpDummy.scale.set(1.05, 1.35, 1);
        tmpDummy.updateMatrix();
        soldierShadowInst.setMatrixAt(i, tmpDummy.matrix);
      }

      // 远景也按发射时刻淡出，连发时保留每次闪光之间的空隙。
      const firedRecently = p.shotSide == null ? currentTick - p.shotTick <= 1 : p.shotSide !== 0;
      const ageMs = p.firedAt == null ? 0 : Math.max(0, now - p.firedAt);
      const power = alive && firedRecently && isFirearm(p.weapon)
        ? flashEnvelope(ageMs, MOTION[p.weapon].flashMs) : 0;
      const leftShot = p.weapon === 0 && (p.shotSide ?? pose.firingSide) < 0;
      s.leftMuzzle.visible = power > 0 && leftShot;
      s.muzzle.visible = power > 0 && !leftShot;
      if (power > 0) {
        const flash = leftShot ? s.leftMuzzle : s.muzzle;
        flash.rotation.z = (p.shotTick + i) * 2.4;
        flash.scale.setScalar((p.weapon === 3 ? 1.25 : p.weapon >= 4 ? 0.65 : 0.92) * Math.sqrt(power));
      }
    }
    soldierShadowInst.instanceMatrix.needsUpdate = true;

    // 2. 第一人称动画、持枪惯性和镜头切换
    const vp = players[viewIndex];
    if (!vp) {
      weaponRig.visible = false;
      if (muzzleLight) muzzleLight.intensity = 0;
      if (lastViewIndex !== -1) shellPool.reset();
      lastViewIndex = -1;
      return;
    }
    const viewTeam = teamLayout[viewIndex] ? 1 : 0;
    if (sleeveTeam !== viewTeam) {
      sleeveTeam = viewTeam;
      sleeveMat.color.copy(viewColor(teamPalettes[viewTeam].uniform)).multiplyScalar(0.42);
    }
    const vpAlive = Boolean(vp.flags & 1) && !vp.unarmed;
    const vpReload = Boolean(vp.flags & 4);
    const vpScoped = Boolean(vp.flags & 32);
    const aim = viewAim ?? vp;
    // 转身时暖光保持世界朝向，冷色轮廓光保留在视图层。
    const sunAngle = aim.yaw + 0.68;
    keyLight.position.set(Math.sin(sunAngle) * 3.8, 4.4, Math.cos(sunAngle) * 3.8);
    const changedView = lastViewIndex !== viewIndex;
    const fired = viewShotSide === undefined
      ? vp.shotTick > lastViewShotTick && (!changedView || currentTick - vp.shotTick <= 1)
      : Boolean(viewShotSide);
    lastViewShotTick = vp.shotTick;
    if (changedView || !vpAlive) {
      lastViewIndex = viewIndex;
      lastYaw = aim.yaw;
      lastPitch = aim.pitch;
      swayYaw.reset();
      swayPitch.reset();
      resetWeaponMotion();
      if (changedView) shellPool.reset();
      swapTarget = displayedWeapon = vp.weapon;
      swapPhase = 1;
    }
    if (muzzleLight) muzzleLight.intensity = 0;
    weaponRig.visible = vpAlive && viewLower < 1;
    if (vpAlive) {
      if (vp.weapon !== swapTarget) {
        swapTarget = vp.weapon;
        swapPhase = 0;
        onSwap?.();
      }
      if (swapPhase < 1) {
        swapPhase = fired ? 1 : Math.min(1, swapPhase + dt * 5.3);
        if (swapPhase >= 0.45 && displayedWeapon !== swapTarget) {
          displayedWeapon = swapTarget;
          resetWeaponMotion();
        }
      }

      const motion = MOTION[displayedWeapon];
      const targetAds = vpScoped && !vpReload && !viewLower && swapPhase >= 0.9;
      adsProgress = T.MathUtils.clamp(adsProgress + dt * (targetAds ? 1 : -1.25) / (motion?.adsSec ?? 0.16), 0, 1);
      const adsE = smoothWindow(adsProgress, 0, 1);
      const hip = 1 - adsE;
      if (displayedWeapon === 3 && targetAds) weaponRig.visible = false;
      throwWindup += ((throwAiming ? 1 : 0) - throwWindup) * (1 - Math.exp(-20 * dt));

      const dYaw = Math.atan2(Math.sin(aim.yaw - lastYaw), Math.cos(aim.yaw - lastYaw));
      const dPitch = aim.pitch - lastPitch;
      lastYaw = aim.yaw;
      lastPitch = aim.pitch;
      swayYaw.kick(T.MathUtils.clamp(-dYaw * 0.095, -0.04, 0.04), 0.048);
      swayPitch.kick(T.MathUtils.clamp(-dPitch * 0.085, -0.04, 0.04), 0.043);
      const turn = T.MathUtils.clamp(swayYaw.step(dt), -0.048, 0.048) * hip;
      const nod = T.MathUtils.clamp(swayPitch.step(dt), -0.038, 0.038) * hip;

      if (fired && motion) {
        shotAtMs = now;
        shotSide = displayedWeapon === 0 ? (viewShotSide ?? -shotSide) : 1;
        rollSign = Math.random() < 0.5 ? -1 : 1;
        (shotSide < 0 ? leftRecoil : recoil).kick(1 - adsE * 0.48, motion.peak);
        const flash = shotSide < 0 ? smgL.flash : firearms[displayedWeapon].flash;
        flash.rotation.z = Math.random() * Math.PI * 2;
      }
      const kick = Math.min(1.48, recoil.step(dt));
      const elapsedMs = now - shotAtMs;
      const shotPower = motion ? flashEnvelope(elapsedMs, motion.flashMs) : 0;
      const single = motion && displayedWeapon !== 0;
      const rise = single ? kick * motion.rise * (1 - adsE * 0.78) : 0;
      const roll = single ? kick * motion.roll * rollSign * (1 - adsE * 0.8) : 0;
      const travel = single ? kick * motion.travel : 0;
      if (vpReload && motion && displayedWeapon === vp.weapon) {
        const durationSec = vp.reloadDurationSec || getWeapon(displayedWeapon).reloadTicks * STEP_MS / 1000;
        if (reloadAnimT === 0) reloadStartTick = currentTick;
        const elapsedSec = (currentTick - reloadStartTick) * STEP_MS / 1000;
        reloadAnimT = vp.reloadProgress ?? Math.min(1, Math.max(reloadAnimT + dt / durationSec, elapsedSec / durationSec));
      } else {
        reloadAnimT = 0;
      }
      const reload = reloadPose(reloadAnimT);
      const swapDip = Math.sin(swapPhase * Math.PI);
      const { bobX, bobY } = stepWeaponWalkBob(walkBobState, { moveSpeed, adsE, dt });

      for (let i = 0; i < firearmRoots.length; i++) firearmRoots[i].visible = i === displayedWeapon;
      sidearmRoot.visible = displayedWeapon === 4 || displayedWeapon === 5;
      sidearms[0].group.visible = displayedWeapon === 4;
      sidearms[1].group.visible = displayedWeapon === 5;
      knifeRoot.visible = displayedWeapon === KNIFE;
      c4Root.visible = displayedWeapon === C4;
      throwableRoot.visible = displayedWeapon > KNIFE && displayedWeapon < C4 && vp.ammo > 0;
      const pose = POSES[displayedWeapon] ?? utilityPose;
      const width = Math.min(1, aspect);
      const baseX = T.MathUtils.lerp(pose.hip[0], pose.ads[0], adsE) * width;
      const baseY = T.MathUtils.lerp(pose.hip[1], pose.ads[1], adsE);
      const baseZ = T.MathUtils.lerp(pose.hip[2], pose.ads[2], adsE);

      vpCrouchBlend += ((vp.flags & 2 ? 1 : 0) - vpCrouchBlend) * (1 - Math.exp(-11 * dt));
      const crouchCant = vpCrouchBlend * hip;
      weaponRig.position.set(
        bobX + turn * 0.18 - crouchCant * 0.008 - reload.tilt * 0.046,
        bobY - swapDip * 0.28 + nod * 0.15 - crouchCant * 0.014 - viewLower * 0.44 + reload.seat * 0.017,
        travel - reload.tilt * 0.036,
      );
      weaponRig.rotation.set(
        -swapDip * 0.47 + reload.tilt * 0.126 + nod - viewLower * 0.43 - reload.pull * 0.028,
        -turn * 0.54 + reload.tilt * 0.085,
        turn * 0.72 + crouchCant * 0.06 - swapDip * 0.14 + reload.tilt * 0.37,
      );

      if (displayedWeapon === 0) {
        poseDual(smgL, -1, aspect, adsE, leftRecoil.step(dt), reload);
        poseDual(smgR, 1, aspect, adsE, kick, reload);
        smgL.flash.visible = smgR.flash.visible = false;
      } else if (single) {
        const model = firearms[displayedWeapon];
        const { group, bolt, mag, support } = model;
        group.position.set(baseX, baseY, baseZ);
        group.rotation.set(pose.pitch * hip + rise, pose.yaw * width * hip, -0.043 * hip + roll);
        const cycle = displayedWeapon === 3
          ? smoothWindow(elapsedMs, 175, 300) - smoothWindow(elapsedMs, 312, 430)
          : smoothWindow(elapsedMs, -9, 23) - smoothWindow(elapsedMs, 23, 65);
        const activeBolt = Math.max(vp.ammo === 0 && !vpReload ? 1 : cycle, reload.pull);
        bolt.position.z = model.boltBaseZ + activeBolt * (displayedWeapon >= 4 ? 0.047 : 0.085);
        if (displayedWeapon === 3) bolt.rotation.z = activeBolt * 0.92;
        mag.position.y = model.magBaseY - reload.drop * 0.265;
        mag.position.x = -reload.drop * 0.052;
        mag.rotation.z = -reload.drop * 0.28;
        if (support) poseSupport(support, mag, reload.reach);
        if (model.reticle) {
          // 开镜时镜框可动，但发光分划始终落在屏幕中心。
          model.reticle.material.opacity = 0.18 + 0.82 * adsE;
          model.reticle.position.x = 0.116 * Math.sin(roll) * adsE;
          model.reticle.position.y = 0.116 - 0.026 * Math.sin(rise) * adsE;
        }
      } else if (c4Root.visible) {
        const planting = Boolean(vp.flags & 16);
        const plantBob = planting ? Math.sin(now * 0.018) * 0.014 : 0;
        c4Root.position.set(0, -0.155 + plantBob, -0.40);
        c4Root.rotation.set(planting ? 0.16 : 0.04, 0, planting ? Math.cos(now * 0.014) * 0.05 : 0);
      } else {
        const action = Math.max(0, 1 - (currentTick - vp.utilityTick) / 7);
        const item = knifeRoot.visible ? knifeRoot : throwableRoot;
        if (throwableRoot.visible) {
          poseThrowable(baseX, baseY, baseZ, throwWindup, throwAiming ? 0 : action ** 2, displayedWeapon);
        } else {
          item.position.set(baseX + action * 0.14, baseY, baseZ - action * 0.13);
          item.rotation.set(-action * 0.5, 0, action * 0.5);
        }
      }

      if (motion) {
        const active = shotSide < 0 ? smgL : firearms[displayedWeapon];
        const { flash, bolt } = active;
        flash.visible = shotPower > 0 && weaponRig.visible;
        if (flash.visible) {
          flash.scale.setScalar((0.81 + (1 - shotPower) * 0.48) * (1 - adsE * 0.44));
          viewFlash.opacity = shotPower * (1 - adsE * 0.58);
          viewGlow.opacity = shotPower * 0.42 * (1 - adsE * 0.7);
          if (muzzleLight) {
            flash.getWorldPosition(muzzlePosition);
            muzzleLight.position.copy(muzzlePosition);
            muzzleLight.position.y += 0.045;
            muzzleLight.intensity = shotPower * (displayedWeapon === 3 ? 5.2 : 3.4);
          }
        }
        if (fired && weaponRig.visible) {
          bolt.getWorldPosition(shellOrigin);
          shellPool.spawnShell(shotSide, shellOrigin);
        }
      }
    }

    if (viewFragProgress !== null && (vp?.flags & 1) && !viewShotSide) {
      const releaseAt = 0.28;
      const windingUp = viewFragProgress < releaseAt;
      const windup = windingUp ? viewFragProgress / releaseAt : 0;
      const followThrough = windingUp ? 0 : (1 - viewFragProgress) / (1 - releaseAt);
      const [x, y, z] = utilityPose.hip;
      weaponRig.visible = true;
      weaponRig.position.set(0, 0, 0);
      weaponRig.rotation.set(0, 0, 0);
      for (const item of weaponRig.children) item.visible = item === throwableRoot;
      const lower = windingUp ? 0 : (1 - followThrough) * 0.22;
      poseThrowable(x * Math.min(1, aspect), y - lower, z, windup, followThrough ** 2, windingUp ? GRENADE : -1);
      if (muzzleLight) muzzleLight.intensity = 0;
    }

    // 抛壳物理（InstancedMesh）
    shellPool.update(dt);

    if (lens.aspect !== aspect) {
      lens.aspect = aspect;
      lens.updateProjectionMatrix();
    }
  }

  function updatePreview({ x, y, z, yaw, now, weapon = 2, team = 0 }) {
    const dt = Math.min(0.05, Math.max(0.001, (now - lastDrawTime) / 1000));
    lastDrawTime = now;
    weaponRig.visible = false;
    const previewIndex = team === 1 && soldiers[5] ? 5 : 0;
    for (let i = 0; i < actorCount; i++) {
      const s = soldiers[i];
      if (i === previewIndex) {
        s.root.visible = true;
        s.root.position.set(x, y, z);
        const animInput = {
          x,
          y,
          z,
          yaw,
          pitch: 0,
          alive: true,
          weapon,
          preview: true,
        };
        const pose = stepSoldierAnim(s.anim, animInput, dt);
        if (s.mixamo) {
          s.root.rotation.y = 0;
          mixamoPool.updateInstance(s.mixamo, s.anim, animInput, pose, worldWeapons, dt);
        } else {
          applySoldierPose(s, pose, weapon);
        }
        s.muzzle.visible = false;
        s.leftMuzzle.visible = false;
        tmpDummy.position.set(x, y + 0.03, z);
        tmpDummy.rotation.set(-Math.PI / 2, 0, 0);
        tmpDummy.scale.set(1.06, 1.06, 1);
        tmpDummy.updateMatrix();
        soldierShadowInst.setMatrixAt(i, tmpDummy.matrix);
      } else {
        s.root.visible = false;
        soldierShadowInst.setMatrixAt(i, zeroMat4);
      }
    }
    soldierShadowInst.instanceMatrix.needsUpdate = true;
  }

  return {
    overlay,
    lens,
    update,
    updatePreview,
    getMuzzleNdc,
    triggerHitFlinch(playerIndex, now, hitCode = 1, shotDirX = 0, shotDirZ = 0) {
      const s = soldiers[playerIndex];
      if (!s) return;
      triggerAnimHitFlinch(s.anim, hitCode, shotDirX, shotDirZ);
      if (s.mixamo) mixamoPool.triggerHit(s.mixamo);
    },
    dispose() {
      shellPool.dispose();
      for (const d of disposables) d.dispose();
    },
  };
}
