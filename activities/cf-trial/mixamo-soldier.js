// 加载 Character_01_SK.glb（阵营 0）与 Character_03_SK.glb（阵营 1），并驱动 Mixamo 骨骼动画。

import * as T from '../monster-rise/assets/three.module.js';
import { GLTFLoader } from './assets/GLTFLoader.js';
import { clone as cloneSkinned } from './assets/SkeletonUtils.js';
import { angleDiff } from './soldier-anim.js';
import { isFirearm } from './weapons.js';

const MODEL_PATHS = [
  new URL('./assets/Character_01_SK.glb', import.meta.url).href,
  new URL('./assets/Character_03_SK.glb', import.meta.url).href,
];

const LOOP_CLIPS = new Set([
  'idle',
  'walk_fwd',
  'walk_bwd',
  'run_fwd',
  'run_bwd',
  'strafe_left',
  'strafe_right',
]);

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function selectLocomotionClip(vx, vz, speed, bodyYaw, airborne, preview) {
  if (airborne > 0.22 && !preview) return 'jump';
  if (speed < 0.35 || preview) return 'idle';
  const cosB = Math.cos(bodyYaw);
  const sinB = Math.sin(bodyYaw);
  const fwd = vx * sinB - vz * cosB;
  const right = vx * cosB + vz * sinB;
  if (Math.abs(fwd) >= Math.abs(right) * 0.78) {
    return fwd >= 0
      ? (speed > 3.1 ? 'run_fwd' : 'walk_fwd')
      : (speed > 3.1 ? 'run_bwd' : 'walk_bwd');
  }
  return right >= 0 ? 'strafe_right' : 'strafe_left';
}

function collectNodes(root) {
  const byName = new Map();
  const meshes = [];
  const materials = [];
  root.traverse(obj => {
    if (obj.name) byName.set(obj.name, obj);
    if (obj.isMesh) {
      obj.frustumCulled = false;
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      const cloned = mats.map(m => {
        const c = m.clone();
        c.envMapIntensity = 0.85;
        materials.push(c);
        return c;
      });
      obj.material = Array.isArray(obj.material) ? cloned : cloned[0];
      meshes.push(obj);
    }
  });
  return { byName, meshes, materials };
}

export function createMixamoRigPool({ onReady } = {}) {
  const loader = new GLTFLoader();
  let disposed = false;
  let templates = null;
  let clipsByName = null;
  const instances = [];

  const loadPromise = Promise.all(MODEL_PATHS.map(url => loader.loadAsync(url)))
    .then(([gltf0, gltf1]) => {
      if (disposed) {
        disposeGltf(gltf0);
        disposeGltf(gltf1);
        return;
      }
      templates = [gltf0, gltf1];
      clipsByName = new Map();
      for (const clip of gltf0.animations || []) {
        clipsByName.set(clip.name, clip);
      }
      if (onReady) onReady();
    })
    .catch(err => {
      if (!disposed) console.warn('[cf-trial] Failed to load Mixamo character GLBs:', err);
    });

  function disposeGltf(gltf) {
    if (!gltf?.scene) return;
    gltf.scene.traverse(obj => {
      if (obj.isMesh) {
        obj.geometry?.dispose();
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        for (const m of mats) {
          m?.map?.dispose();
          m?.normalMap?.dispose();
          m?.roughnessMap?.dispose();
          m?.dispose();
        }
      }
    });
  }

  function createInstance(team, weaponMesh, leftWeaponMesh, muzzle, leftMuzzle, c4BackMesh = null) {
    if (!templates || disposed) return null;
    const src = templates[team % templates.length];
    const model = cloneSkinned(src.scene);
    // GLB 角色朝向 +Z，cf-trial 坐标系朝向 -Z
    const pivot = new T.Group();
    model.rotation.y = Math.PI;
    pivot.add(model);

    const { byName, materials } = collectNodes(model);
    const mixer = new T.AnimationMixer(model);
    const actions = new Map();

    for (const [name, clip] of clipsByName.entries()) {
      const action = mixer.clipAction(clip);
      if (LOOP_CLIPS.has(name)) {
        action.setLoop(T.LoopRepeat, Infinity);
      } else {
        action.setLoop(T.LoopOnce, 1);
        action.clampWhenFinished = true;
      }
      actions.set(name, action);
    }

    const idleAction = actions.get('idle');
    if (idleAction) idleAction.play();

    // 武器挂点（置于 pivot 空间，按右手手指根部 -> 左手手指根部对齐）
    const weaponMount = new T.Group();
    weaponMesh.position.set(-0.02, -0.018, 0);
    weaponMount.add(weaponMesh);
    weaponMesh.add(muzzle);
    pivot.add(weaponMount);

    const leftWeaponMount = new T.Group();
    leftWeaponMesh.position.set(0, -0.03, -0.02);
    leftWeaponMount.add(leftWeaponMesh);
    leftWeaponMesh.add(leftMuzzle);
    leftWeaponMount.visible = false;
    pivot.add(leftWeaponMount);

    if (c4BackMesh) {
      c4BackMesh.visible = false;
      pivot.add(c4BackMesh);
    }

    const inst = {
      pivot,
      model,
      mixer,
      actions,
      materials,
      bones: {
        spine02: byName.get('spine_02') || null,
        spine03: byName.get('spine_03') || null,
        head: byName.get('head') || null,
        handR: byName.get('middle_01_r') || byName.get('hand_r') || null,
        handL: byName.get('middle_01_l') || byName.get('hand_l') || null,
      },
      weaponMount,
      weaponMesh,
      leftWeaponMount,
      leftWeaponMesh,
      muzzle,
      leftMuzzle,
      c4BackMesh,
      activeWeapon: -1,
      activeBase: 'idle',
      wasReloading: false,
      lastShotTick: -100,
      lastUtilityTick: -100,
      oneShotTimer: 0,
      hitFlashActive: false,
    };
    instances.push(inst);
    return inst;
  }

  function crossFadeBase(inst, name, fadeSec = 0.14) {
    if (inst.activeBase === name) return;
    const next = inst.actions.get(name);
    const prev = inst.actions.get(inst.activeBase);
    if (!next) return;
    next.reset().setEffectiveTimeScale(1).setEffectiveWeight(1).play();
    if (prev && prev !== next) {
      prev.crossFadeTo(next, fadeSec, true);
    }
    inst.activeBase = name;
  }

  function playOneShot(inst, name, durationSec = 0) {
    const action = inst.actions.get(name);
    if (!action) return;
    const prev = inst.actions.get(inst.activeBase);
    action.reset();
    action.setEffectiveWeight(1);
    if (durationSec > 0 && action.getClip().duration > 0.05) {
      action.setEffectiveTimeScale(action.getClip().duration / durationSec);
    } else {
      action.setEffectiveTimeScale(1);
    }
    action.play();
    if (prev && prev !== action) {
      prev.crossFadeTo(action, 0.08, false);
    }
    inst.activeBase = name;
    inst.oneShotTimer = durationSec > 0 ? durationSec : action.getClip().duration / action.getEffectiveTimeScale();
  }

  const tmpPosR = new T.Vector3();
  const tmpPosL = new T.Vector3();
  const tmpTarget = new T.Vector3();
  const tmpQuat = new T.Quaternion();
  const tmpPivotQuat = new T.Quaternion();
  const tmpBoneQuat = new T.Quaternion();
  const tmpLocalAxis = new T.Vector3();
  const PIVOT_RIGHT = new T.Vector3(1, 0, 0);
  const PIVOT_UP = new T.Vector3(0, 1, 0);

  function rotateBoneInPivot(bone, pivot, axisInPivot, angle) {
    if (!bone || Math.abs(angle) <= 0.002) return;
    pivot.getWorldQuaternion(tmpPivotQuat);
    bone.getWorldQuaternion(tmpBoneQuat);
    tmpLocalAxis.copy(axisInPivot).applyQuaternion(tmpPivotQuat).applyQuaternion(tmpBoneQuat.invert()).normalize();
    tmpQuat.setFromAxisAngle(tmpLocalAxis, angle);
    bone.quaternion.multiply(tmpQuat);
  }

  function updateInstance(inst, state, input, pose, worldWeapons, dt) {
    const {
      yaw = 0,
      pitch = 0,
      alive = true,
      crouch = false,
      reloading = false,
      weapon = 2,
      shotTick = -100,
      utilityTick = -100,
      reloadDurationSec = 1.6,
      preview = false,
      carryingBomb = false,
    } = input;

    inst.pivot.rotation.y = pose.rootYaw;

    // 1. 死亡倒地过渡
    if (!alive) {
      const d = state.deathT;
      inst.pivot.rotation.x = d * (Math.PI * 0.48);
      inst.pivot.position.y = d * 0.14;
      inst.weaponMount.visible = false;
      inst.leftWeaponMount.visible = false;
      if (inst.c4BackMesh) inst.c4BackMesh.visible = false;
      inst.mixer.update(dt * (1 - d * 0.85));
      setHitFlash(inst, pose.hitFlash);
      return;
    }

    inst.pivot.rotation.x = 0;
    inst.pivot.position.y = -state.crouch * 0.34;

    // 2. 触发一次性动作（换弹 / 投掷 / 开火）
    if (reloading && !inst.wasReloading) {
      playOneShot(inst, 'reload', reloadDurationSec);
    } else if (utilityTick > inst.lastUtilityTick && utilityTick >= 0) {
      playOneShot(inst, 'throw', 0.55);
    } else if (shotTick > inst.lastShotTick && shotTick >= 0 && isFirearm(weapon) && !reloading) {
      if (inst.oneShotTimer <= 0.05) {
        playOneShot(inst, 'fire', 0.22);
      }
    }
    inst.wasReloading = reloading;
    inst.lastShotTick = shotTick;
    inst.lastUtilityTick = utilityTick;

    if (inst.oneShotTimer > 0) {
      inst.oneShotTimer = Math.max(0, inst.oneShotTimer - dt);
    }

    // 3. 基础移动 / 跳跃 / 待机动画选择
    if (inst.oneShotTimer <= 0 || (!reloading && inst.activeBase === 'reload')) {
      const speed = state.speed;
      const clipName = selectLocomotionClip(
        state.vx || 0,
        state.vz || 0,
        speed,
        state.bodyYaw ?? yaw,
        state.airborne || 0,
        preview,
      );
      const fadeSec = clipName === 'jump' ? 0.1 : clipName === 'idle' ? 0.16 : 0.14;
      crossFadeBase(inst, clipName, fadeSec);
      if (clipName !== 'jump' && clipName !== 'idle') {
        const act = inst.actions.get(clipName);
        if (act) {
          const refSpeed = clipName.startsWith('run') ? 5.2 : 2.6;
          act.setEffectiveTimeScale(clamp(speed / refSpeed, 0.75, 1.35));
        }
      }
    }

    inst.mixer.update(dt);

    // 4. 上半身转向补偿 + 俯仰瞄准叠加（spine_02 + spine_03 + head）
    const aimP = clamp(pitch, -0.75, 0.75);
    const upperTwist = clamp(-angleDiff(state.aimYaw ?? yaw, state.bodyYaw ?? yaw), -1.05, 1.05);
    if (Math.abs(aimP) > 0.005 || Math.abs(upperTwist) > 0.005) {
      inst.pivot.updateMatrixWorld(true);
      rotateBoneInPivot(inst.bones.spine02, inst.pivot, PIVOT_UP, upperTwist * 0.35);
      rotateBoneInPivot(inst.bones.spine03, inst.pivot, PIVOT_UP, upperTwist * 0.35);
      rotateBoneInPivot(inst.bones.spine03, inst.pivot, PIVOT_RIGHT, aimP * 0.45);
      rotateBoneInPivot(inst.bones.head, inst.pivot, PIVOT_UP, upperTwist * 0.3);
      rotateBoneInPivot(inst.bones.head, inst.pivot, PIVOT_RIGHT, aimP * 0.45);
    }

    // 5. 更新手部武器挂点（worldWeapons）
    const wModel = worldWeapons[weapon] || worldWeapons[2];
    if (inst.activeWeapon !== weapon) {
      inst.activeWeapon = weapon;
      inst.weaponMesh.geometry = wModel.geometry;
      inst.muzzle.position.fromArray(wModel.muzzle);
    }

    inst.pivot.updateMatrixWorld(true);
    const { handR, handL } = inst.bones;
    inst.weaponMount.visible = pose.weaponVisible && Boolean(handR);
    if (inst.weaponMount.visible && handR) {
      handR.getWorldPosition(tmpPosR);
      inst.pivot.worldToLocal(tmpPosR);
      inst.weaponMount.position.copy(tmpPosR);

      if (wModel.dual || !isFirearm(weapon) || !handL) {
        inst.weaponMount.rotation.set(aimP, 0, 0);
      } else {
        handL.getWorldPosition(tmpPosL);
        inst.pivot.worldToLocal(tmpPosL);
        // worldWeapons 枪口朝 -Z，lookAt 使 +Z 指向目标，因此取反向点
        tmpTarget.copy(tmpPosR).multiplyScalar(2).sub(tmpPosL);
        inst.weaponMount.position.copy(tmpPosR);
        inst.weaponMount.up.set(0, 1, 0);
        inst.weaponMount.lookAt(inst.pivot.localToWorld(tmpTarget));
      }
    }

    const showDual = pose.weaponVisible && wModel.dual && Boolean(handL);
    inst.leftWeaponMount.visible = showDual;
    if (showDual && handL) {
      handL.getWorldPosition(tmpPosL);
      inst.pivot.worldToLocal(tmpPosL);
      inst.leftWeaponMount.position.copy(tmpPosL);
      inst.leftWeaponMount.rotation.set(aimP, 0, 0);
    }

    if (inst.c4BackMesh) {
      const showBack = alive && Boolean(carryingBomb) && weapon !== 10 && Boolean(inst.bones.spine03);
      inst.c4BackMesh.visible = showBack;
      if (showBack) {
        inst.bones.spine03.getWorldPosition(tmpPosR);
        inst.pivot.worldToLocal(tmpPosR);
        const backYaw = clamp(-angleDiff(state.aimYaw ?? yaw, state.bodyYaw ?? yaw), -1.05, 1.05) * 0.7;
        inst.c4BackMesh.position.set(
          tmpPosR.x + Math.sin(backYaw) * 0.17,
          tmpPosR.y - 0.04,
          tmpPosR.z + Math.cos(backYaw) * 0.17,
        );
        inst.c4BackMesh.rotation.set(0.08, backYaw, 0);
      }
    }

    setHitFlash(inst, pose.hitFlash);
  }

  function setHitFlash(inst, on) {
    if (inst.hitFlashActive === on) return;
    inst.hitFlashActive = on;
    for (const m of inst.materials) {
      if (m.emissive) {
        m.emissive.setHex(on ? 0xffffff : 0x000000);
        m.emissiveIntensity = on ? 0.72 : 0;
      }
    }
  }

  function triggerHit(inst) {
    if (!inst) return;
    playOneShot(inst, 'hit', 0.35);
  }

  function dispose() {
    disposed = true;
    for (const inst of instances) {
      inst.mixer.stopAllAction();
      for (const m of inst.materials) m.dispose();
    }
    instances.length = 0;
    if (templates) {
      for (const g of templates) disposeGltf(g);
      templates = null;
    }
  }

  return {
    ready: loadPromise,
    isLoaded: () => Boolean(templates && !disposed),
    createInstance,
    updateInstance,
    triggerHit,
    dispose,
  };
}
