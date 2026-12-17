import * as T from '../../monster-rise/assets/three.module.js';
import { heroTemplate, firstPersonWeapon, weaponProjectileTemplate, firstPersonClaws, firstPersonShield, enemyTemplate, plantTemplate, environment, instancedColors } from './models.js';
import { Effects } from './effects.js';
import { WeaponHealthDisplay } from './weapon-health.js';
import { LIMITS, PLAYER, PLANTS, ENEMIES, RAID_SHOP_ITEMS } from './config.js';
import { clamp, muzzleFor, EYE_HEIGHT, segmentSphere } from './math.js';
import { mountainEnvironment, tutorialEnvironment } from './mountain-models.js';
import { MOUNTAIN_MAP, TUTORIAL_MAP, raycastWorld } from './mountain-map.js';
import { GraphicsQuality } from './graphics.js';
const whiteMaterial = new T.MeshLambertMaterial({
  color: 0xffffff,
  flatShading: true
});
// Damage reads as a short warm flash that fades with the hit timer. A flat white
// tint washed the whole silhouette out and looked like an untextured model.
const hitTint = new T.Color('#ff7443');
const frostTint = new T.Color('#82d9ef');
const armedTint = new T.Color('#ffdf65');
const invulnerableTint = new T.Color('#e4ffcc');
// The club and its gripping arm share one shoulder transform throughout the strike.
export function giantAttackPose(entity, walk = 0) {
  if (!(entity.attackPose > 0)) return { x: -.38 + walk * .26, y: 0, z: 0, lean: 0, lift: 0 };
  const duration = entity.attackDuration || .35, strikeTime = duration * .5;
  const elapsed = clamp(duration - entity.attackPose, 0, duration), raisedAt = strikeTime * .78;
  const smooth = t => t * t * (3 - 2 * t);
  let x, lift;
  if (elapsed <= raisedAt) {
    lift = smooth(elapsed / raisedAt); x = -.38 - 1.24 * lift;
  } else if (elapsed <= strikeTime) {
    const down = (elapsed - raisedAt) / (strikeTime - raisedAt);
    lift = 1; x = -1.62 + 3.62 * down * down;
  } else {
    const recovery = smooth((elapsed - strikeTime) / (duration - strikeTime));
    lift = 1 - recovery; x = 2 - 2.38 * recovery;
  }
  const impact = Math.max(0, 1 - Math.abs(elapsed - strikeTime) / (duration * .22));
  return { x, y: -.12 * impact, z: .08 * lift, lean: .16 * impact, lift };
}
export class ActorBatch {
  constructor(scene, template, capacity, hero = false) {
    this.parts = template.map(part => ({
      ...part,
      meshes: part.meshes.map(spec => {
        const mesh = new T.InstancedMesh(spec.geometry, whiteMaterial, capacity);
        mesh.frustumCulled = false;
        mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
        // Empty actor batches still share the same shader as populated batches.
        mesh.setColorAt(0, spec.material.color);
        mesh.instanceColor.setUsage(T.DynamicDrawUsage);
        mesh.count = 0;
        mesh.castShadow = hero;
        scene.add(mesh);
        return {
          mesh,
          color: spec.material.color.clone()
        };
      })
    }));
    this.root = new T.Object3D();
    this.local = new T.Object3D();
    this.matrix = new T.Matrix4();
    this.color = new T.Color();
    this.hero = hero;
    this.capacity = capacity;
    this.hitPoses = new WeakMap();
  }
  hitReaction(entity, dt) {
    let pose = this.hitPoses.get(entity);
    if (!pose) {
      if (!(entity.hit > 0)) return 0;
      pose = { angle: 0, velocity: 0 };
      this.hitPoses.set(entity, pose);
    }
    if (dt <= 0) return pose.angle;
    const target = entity.hit > 0 ? -.12 : 0;
    // A critically damped spring keeps both angle and velocity continuous across hits.
    const frequency = 30,
      offset = pose.angle - target,
      momentum = pose.velocity + frequency * offset,
      decay = Math.exp(-frequency * dt);
    pose.angle = target + (offset + momentum * dt) * decay;
    pose.velocity = (pose.velocity - frequency * momentum * dt) * decay;
    return pose.angle;
  }
  update(entities, time, dt = 0) {
    const count = Math.min(entities.length, this.capacity);
    for (let i = 0; i < count; i++) {
      const e = entities[i],
        dying = e.life !== undefined,
        death = dying ? clamp(e.life / .6, 0, 1) : 1;
      const phase = time * (this.hero ? 11 : 6) + (e.phase || 0),
        walk = Math.sin(phase) * (e.moving || 0);
      const giantPose = e.type === 'giant' ? giantAttackPose(e, walk) : null;
      this.root.position.set(e.x, (e.y || 0) + Math.abs(walk) * .045, e.z);
      const slope = e.groundPitch || 0;
      this.root.rotation.set(slope + this.hitReaction(e, dt), e.yaw || 0, dying ? (1 - death) * 1.6 : 0,
        e.groundPitch !== undefined ? 'YXZ' : 'XYZ');
      const birth = e.born !== undefined ? clamp((time - e.born) * 4, .05, 1) : 1;
      const scale = death * birth * (e.scale || 1);
      this.root.scale.set(scale * (e.visualScaleX ?? 1), scale, scale * (e.visualScaleZ ?? 1));
      this.root.updateMatrix();
      for (const p of this.parts) {
        this.local.position.set(...p.position);
        this.local.rotation.set(0, 0, 0);
        this.local.scale.set(1, 1, 1);
        if (p.name.startsWith('leg')) this.local.rotation.x = (p.name === 'legL' ? 1 : -1) * walk * .5;
        if (p.name.startsWith('arm')) {
          if (!this.hero) this.local.rotation.x = -.38 + (p.name === 'armL' ? -1 : 1) * walk * .26 - (e.attackPose > 0 ? .6 : 0);else {
            this.local.rotation.x = p.name === 'armR' ? -.08 : -walk * .22;
            if (e.attackPose > 0) {
              const progress = 1 - e.attackPose / (e.attackKind === 'heavy' ? .55 : .3);
              this.local.rotation.y = (p.name === 'armL' ? -1 : 1) * Math.sin(progress * Math.PI) * 1.2;
              this.local.rotation.x = -Math.sin(progress * Math.PI) * 1.1;
            }
          }
        }
        if (p.name === 'head') {
          this.local.rotation.x = Math.sin(time * 2 + e.id) * .035;
          this.local.position.y -= e.fire > 0 ? e.fire * .3 : 0;
        }
        if (giantPose) {
          if (p.name === 'armR' || p.name === 'club') this.local.rotation.set(giantPose.x, giantPose.y, giantPose.z);
          if (p.name === 'armL') this.local.rotation.x = -.38 - giantPose.lift * 1.1;
          if (p.name === 'body') this.local.rotation.x += giantPose.lean;
        }
        this.local.updateMatrix();
        this.matrix.multiplyMatrices(this.root.matrix, this.local.matrix);
        for (const spec of p.meshes) {
          spec.mesh.setMatrixAt(i, this.matrix);
          this.color.copy(spec.color);
          if (e.slowTime > 0) this.color.lerp(frostTint, .55);
          if (e.armed) this.color.lerp(armedTint, .25 + Math.sin(time * 8) * .12);
          if (e.hit > 0) this.color.lerp(hitTint, Math.min(.62, e.hit * 4));
          if (e.invulnerable > 0) this.color.lerp(invulnerableTint, .3 + Math.sin(time * 20) * .15);
          spec.mesh.setColorAt(i, this.color);
        }
      }
    }
    for (const p of this.parts) for (const spec of p.meshes) {
      spec.mesh.count = count;
      spec.mesh.instanceMatrix.needsUpdate = true;
      if (spec.mesh.instanceColor) spec.mesh.instanceColor.needsUpdate = true;
    }
  }
}
export class WeaponProjectileBatch {
  constructor(scene, template, capacity) {
    this.meshes = template.map(spec => {
      const mesh = new T.InstancedMesh(spec.geometry, spec.material, capacity);
      mesh.frustumCulled = false;
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
      mesh.count = 0;
      scene.add(mesh);
      return mesh;
    });
    this.capacity = capacity;
    this.object = new T.Object3D();
  }
  update(projectiles, time, marker = false) {
    const count = Math.min(projectiles.length, this.capacity);
    for (let i = 0; i < count; i++) {
      const p = projectiles[i], size = marker ? p.scale || 1 : 1;
      this.object.position.set(p.x, marker ? (p.y || 0) + 2.28 * size : p.y, p.z);
      this.object.scale.setScalar(marker ? size * 1.5 : 1);
      this.object.rotation.set(marker ? 0 : time * 6 + i, marker ? (p.yaw || 0) : time * 4 + i, marker ? -.12 : time * 3);
      this.object.updateMatrix();
      for (const mesh of this.meshes) mesh.setMatrixAt(i, this.object.matrix);
    }
    for (const mesh of this.meshes) {
      mesh.count = count;
      mesh.instanceMatrix.needsUpdate = true;
    }
  }
}
export class View {
  constructor(canvas, touch, graphics = new GraphicsQuality(undefined, touch)) {
    this.canvas = canvas;
    this.touch = touch;
    this.graphics = graphics;
    this.width = innerWidth;
    this.height = innerHeight;
    this.renderer = new T.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio || 1, graphics.settings.pixelRatioCap));
    this.renderer.outputEncoding = T.sRGBEncoding;
    this.renderer.shadowMap.enabled = graphics.settings.shadows;
    this.renderer.shadowMap.type = T.PCFSoftShadowMap;
    this.scene = new T.Scene();
    this.scene.background = new T.Color('#9ad2ef');
    this.scene.fog = new T.Fog('#b6d6bd', 42, 110);
    this.camera = new T.PerspectiveCamera(68, this.width / this.height, .06, 150);
    this.weaponScene = new T.Scene();
    this.weaponCamera = new T.PerspectiveCamera(55, this.width / this.height, .01, 5);
    this.weaponScene.add(new T.HemisphereLight('#fff9df', '#496b37', 1.6));
    this.weaponModels = Object.fromEntries(['pea', 'melon', 'corn'].map(id => {
      const model = firstPersonWeapon(id);
      model.scale.setScalar(.65);
      model.visible = id === 'pea';
      this.weaponScene.add(model);
      return [id, model];
    }));
    this.weapon = this.weaponModels.pea;
    this.weaponHealth = new WeaponHealthDisplay(this.weaponModels);
    this.claws = firstPersonClaws();
    this.claws.visible = false;
    this.weaponScene.add(this.claws);
    this.shield = firstPersonShield();
    this.shield.visible = false;
    this.weaponScene.add(this.shield);
    this.muzzleFlash = new T.Mesh(new T.IcosahedronGeometry(.085, 0), new T.MeshBasicMaterial({ color: '#edffac' }));
    this.muzzleFlash.position.set(0, .02, -.54);
    this.weapon.add(this.muzzleFlash);
    this.renderer.autoClear = false;
    this.renderer.info.autoReset = false;
    const hemi = new T.HemisphereLight('#e8f3ff', '#496b37', .7);
    this.scene.add(hemi);
    const sun = new T.DirectionalLight('#fff7e8', .85);
    sun.position.set(-18, 30, -10);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.left = -22;
    sun.shadow.camera.right = 22;
    sun.shadow.camera.top = 28;
    sun.shadow.camera.bottom = -28;
    sun.shadow.bias = -.001;
    sun.shadow.normalBias = .04;
    this.scene.add(sun);
    this.menuLighting = { hemi, sun };
    const existing = new Set(this.scene.children);
    this.defenseWorld = environment(this.scene);
    this.defenseNodes = this.scene.children.filter(node => !existing.has(node));
    this.world = this.defenseWorld;
    this.world.ground.material.map.anisotropy = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());
    this.mountainWorld = mountainEnvironment(this.scene);
    this.mountainWorld.group.visible = false;
    this.tutorialWorld = tutorialEnvironment(this.scene);
    this.tutorialWorld.group.visible = false;
    this.effects = new Effects(this.scene);
    this.hero = new ActorBatch(this.scene, heroTemplate(), 1, true);
    this.menuCaptain = new ActorBatch(this.scene, enemyTemplate('normal'), 1, true);
    this.enemyBatches = Object.fromEntries(Object.keys(ENEMIES).map(type => [type, new ActorBatch(this.scene, enemyTemplate(type), LIMITS.enemies + 30)]));
    this.normal = this.enemyBatches.normal;
    this.plantBatches = Object.fromEntries(Object.keys(PLANTS).map(type => [type, new ActorBatch(this.scene, plantTemplate(type), LIMITS.plants + 10)]));
    this.bullets = new T.InstancedMesh(new T.IcosahedronGeometry(1, 0), new T.MeshBasicMaterial({
      color: '#ffffff'
    }), LIMITS.projectiles);
    this.bullets.count = 0;
    this.bullets.frustumCulled = false;
    instancedColors(this.bullets);
    this.scene.add(this.bullets);
    this.weaponProjectiles = Object.fromEntries(['melon', 'corn', 'butter'].map(id => [id,
      new WeaponProjectileBatch(this.scene, weaponProjectileTemplate(id === 'butter' ? 'corn' : id, id === 'butter'), LIMITS.projectiles)
    ]));
    this.butterMarks = new WeaponProjectileBatch(this.scene, weaponProjectileTemplate('corn', true), LIMITS.enemies);
    this.sunlight = new T.InstancedMesh(new T.IcosahedronGeometry(.36, 1), new T.MeshBasicMaterial({ color: '#ffda65' }), LIMITS.sunDrops);
    this.sunHalos = new T.InstancedMesh(new T.RingGeometry(.47, .58, 16), new T.MeshBasicMaterial({ color: '#fff0a0', side: T.DoubleSide }), LIMITS.sunDrops);
    for (const mesh of [this.sunlight, this.sunHalos]) {
      mesh.count = 0;
      mesh.frustumCulled = false;
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
      this.scene.add(mesh);
    }
    this.shadows = new T.InstancedMesh(new T.CircleGeometry(1, 12), new T.MeshBasicMaterial({
      color: '#263e27',
      transparent: true,
      opacity: .16,
      depthWrite: false
    }), 160);
    this.shadows.count = 0;
    this.shadows.frustumCulled = false;
    this.scene.add(this.shadows);
    this.healthBack = new T.InstancedMesh(new T.PlaneGeometry(1, .08), new T.MeshBasicMaterial({
      color: '#25432c',
      depthTest: false
    }), 120);
    this.healthFront = new T.InstancedMesh(new T.PlaneGeometry(1, .055), new T.MeshBasicMaterial({
      color: 0xffffff,
      depthTest: false
    }), 120);
    this.healthBack.count = this.healthFront.count = 0;
    this.healthBack.frustumCulled = this.healthFront.frustumCulled = false;
    instancedColors(this.healthFront);
    this.healthBack.renderOrder = 3;
    this.healthFront.renderOrder = 4;
    this.scene.add(this.healthBack, this.healthFront);
    this.allyMarks = new T.InstancedMesh(new T.RingGeometry(.49, .56, 20), new T.MeshBasicMaterial({
      color: '#ae85e8', side: T.DoubleSide, depthWrite: false
    }), LIMITS.enemies);
    this.replantMarks = new T.InstancedMesh(new T.RingGeometry(.71, .83, 24), new T.MeshBasicMaterial({
      color: '#ffb95c', side: T.DoubleSide, depthWrite: false
    }), LIMITS.plants);
    this.replantBeacons = new T.InstancedMesh(new T.ConeGeometry(.2, .45, 4), new T.MeshBasicMaterial({
      color: '#ffca76'
    }), LIMITS.plants);
    for (const mesh of [this.allyMarks, this.replantMarks, this.replantBeacons]) {
      mesh.count = 0;
      mesh.frustumCulled = false;
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
      this.scene.add(mesh);
    }
    this.hornMarks = new T.InstancedMesh(new T.RingGeometry(.62, .7, 20), new T.MeshBasicMaterial({
      color: '#ffe39a', side: T.DoubleSide, depthWrite: false
    }), LIMITS.enemies);
    this.fertilizerMarks = new T.InstancedMesh(new T.RingGeometry(1.08, 1.2, 24), new T.MeshBasicMaterial({
      color: '#b6efa5', side: T.DoubleSide, depthWrite: false
    }), 6);
    for (const mesh of [this.hornMarks, this.fertilizerMarks]) {
      mesh.count = 0;
      mesh.frustumCulled = false;
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
      this.scene.add(mesh);
    }
    this.smokeCloud = new T.Group();
    const smokeMaterial = new T.MeshBasicMaterial({ color: '#c1b4d1', transparent: true,
      opacity: .075, side: T.DoubleSide, depthWrite: false });
    this.smokeCloud.add(new T.Mesh(new T.SphereGeometry(1, 16, 10), smokeMaterial));
    const smokeBoundary = new T.Mesh(new T.RingGeometry(.975, 1, 48), new T.MeshBasicMaterial({
      color: '#e3cee9', transparent: true, opacity: .55, side: T.DoubleSide, depthWrite: false
    }));
    smokeBoundary.rotation.x = -Math.PI / 2;
    smokeBoundary.position.y = .012;
    this.smokeCloud.add(smokeBoundary);
    this.smokeCloud.visible = false;
    this.scene.add(this.smokeCloud);
    this.coreBiteBar = new T.Group();
    this.coreBiteBack = new T.Mesh(new T.PlaneGeometry(1.6, .14), new T.MeshBasicMaterial({ color: '#3f304e', depthTest: false, depthWrite: false }));
    this.coreBiteFront = new T.Mesh(new T.PlaneGeometry(1.5, .08), new T.MeshBasicMaterial({ color: '#cfabff', depthTest: false, depthWrite: false }));
    this.coreBiteBack.renderOrder = 5;
    this.coreBiteFront.renderOrder = 6;
    this.coreBiteFront.position.z = .01;
    this.coreBiteBar.add(this.coreBiteBack, this.coreBiteFront);
    this.coreBiteBar.visible = false;
    this.scene.add(this.coreBiteBar);
    const objectiveMaterial = new T.MeshBasicMaterial({ color: '#ffd778', transparent: true, opacity: .86, depthWrite: false });
    this.objectiveBeacon = new T.Group();
    this.objectiveRing = new T.Mesh(new T.RingGeometry(1.03, 1.17, 32), objectiveMaterial);
    this.objectiveRing.rotation.x = -Math.PI / 2;
    this.objectiveRing.position.y = .065;
    this.objectiveBeam = new T.Mesh(new T.CylinderGeometry(.055, .16, 3.2, 8), objectiveMaterial.clone());
    this.objectiveBeam.material.opacity = .2;
    this.objectiveBeam.position.y = 1.65;
    this.objectiveArrow = new T.Mesh(new T.ConeGeometry(.27, .55, 4), objectiveMaterial.clone());
    this.objectiveArrow.rotation.z = Math.PI;
    this.objectiveArrow.position.y = 3.25;
    this.objectiveBeacon.add(this.objectiveRing, this.objectiveBeam, this.objectiveArrow);
    this.objectiveBeacon.visible = false;
    this.scene.add(this.objectiveBeacon);
    this.preview = new T.Group();
    this.previewMaterial = new T.MeshBasicMaterial({
      color: '#c3ed7b',
      transparent: true,
      opacity: .65,
      depthWrite: false
    });
    const ring = new T.Mesh(new T.RingGeometry(.8, .92, 40), this.previewMaterial);
    ring.rotation.x = -Math.PI / 2;
    this.preview.add(ring);
    const ghost = new T.Mesh(new T.IcosahedronGeometry(.55, 1), new T.MeshBasicMaterial({
      color: '#c5ed8c',
      transparent: true,
      opacity: .24,
      depthWrite: false,
      wireframe: true
    }));
    ghost.position.y = .65;
    this.preview.add(ghost);
    for (let i = 0; i < 4; i++) {
      const pillar = new T.Mesh(new T.BoxGeometry(.06, .35, .06), this.previewMaterial);
      pillar.position.set(Math.sin(i * Math.PI / 2) * .8, .18, Math.cos(i * Math.PI / 2) * .8);
      this.preview.add(pillar);
    }
    this.scene.add(this.preview);
    this.preview.visible = false;
    this.object = new T.Object3D();
    this.camTarget = new T.Vector3();
    this.forward = new T.Vector3();
    this.aimPoint = new T.Vector3();
    this.origin = new T.Vector3();
    this.offset = new T.Vector3();
    this.direction = new T.Vector3();
    this.muzzlePoint = new T.Vector3();
    this.color = new T.Color();
    this.yaw = 0;
    this.mode = 'defense';
    this.pitch = -.07;
    this.placementTilt = 0;
    this.fps = 60;
    this.quality = graphics.level;
    this.wallClock = 0;
    this.menuPreviewMode = 'defense';
    this.menuSplit = false;
    this.menuHero = { id: -10, x: 0, y: 0, z: -15, yaw: .15, hp: 100, moving: .12 };
    this.menuPlants = [{
      id: -11,
      type: 'shooter',
      x: -6,
      z: -8,
      yaw: .2,
      hp: 180,
      maxHP: 180
    }, {
      id: -12,
      type: 'sun',
      x: -9,
      z: -7,
      yaw: .1,
      hp: 100,
      maxHP: 100
    }, {
      id: -13,
      type: 'wall',
      x: 7,
      z: -4,
      yaw: 0,
      hp: 500,
      maxHP: 500
    }, {
      id: -14,
      type: 'shooter',
      x: 6,
      z: -8,
      yaw: -.1,
      hp: 180,
      maxHP: 180
    }];
    this.menuEnemies = Array.from({
      length: 9
    }, (_, i) => ({
      id: -20 - i,
      type: i === 0 ? 'football' : i % 3 === 0 ? 'cone' : 'normal',
      x: (i % 5 - 2) * 3.3,
      z: i < 5 ? 1 + i % 2 * 2 : 9,
      yaw: Math.PI,
      hp: 60,
      maxHP: 60,
      phase: i,
      moving: .2
    }));
    const camp = MOUNTAIN_MAP.regions.find(region => region.id === 'camp');
    this.menuMountainPreview = {
      base: { ...MOUNTAIN_MAP.base, maxHP: 3, hit: 0 },
      regionStates: { camp: 'owned', farm: 'contested', water: 'locked', fort: 'locked' },
      graves: MOUNTAIN_MAP.graveSlots.filter(slot => slot.regionId === 'camp').slice(0, 2).map((slot, i) => ({
        ...slot, type: i ? 'cone' : 'normal', active: true, buildTimeLeft: 0
      })),
      captain: { id: -100, type: 'normal', x: camp.center.x + 6, y: camp.height, z: camp.center.z + 1,
        yaw: .45, hp: 150, scale: 1.65, moving: .1 },
      enemies: Array.from({ length: 10 }, (_, i) => ({
        id: -110 - i, type: i === 8 ? 'giant' : i % 4 === 0 ? 'football' : i % 3 === 0 ? 'cone' : 'normal',
        x: camp.center.x - 7 + i % 4 * 4, y: camp.height, z: camp.center.z - 8 - Math.floor(i / 4) * 4,
        yaw: Math.PI, hp: 120, maxHP: 120, scale: i === 8 ? 1.55 : 1, phase: i, moving: .15
      })),
      plants: MOUNTAIN_MAP.spawnSlots.map((slot, i) => ({
        ...slot, id: -150 - i, hp: PLANTS[slot.type].hp, maxHP: PLANTS[slot.type].hp,
        yaw: slot.yaw ?? Math.atan2(camp.center.x - slot.x, camp.center.z - slot.z)
      }))
    };
    this.lobbyPlants = [
      ['shooter', -12, -14], ['sun', -6, -11], ['shooter', 0, -14], ['wall', 6, -11], ['shooter', 12, -8],
      ['sun', -12, -2], ['shooter', -6, 1], ['repeater', 0, -2], ['sun', 6, 4], ['frost', 12, 4],
      ['shooter', -12, 10], ['sun', -6, 13], ['wall', 0, 10], ['shooter', 6, 16], ['sun', 12, 16]
    ].map(([type, x, z], i) => ({
      id: -300 - i, type, x, z, yaw: Math.PI - .3, hp: PLANTS[type].hp, maxHP: PLANTS[type].hp,
      scale: i < 5 ? 1.85 : 1.45, phase: i
    }));
    this.lobbyArmy = Array.from({ length: 20 }, (_, i) => ({
      id: -350 - i, type: i === 16 ? 'giant' : i % 5 === 0 ? 'football' : i % 3 === 0 ? 'cone' : 'normal',
      x: camp.center.x - 8 + i % 5 * 4,
      y: camp.height, z: camp.center.z + 12 - Math.floor(i / 5) * 5,
      yaw: .35, hp: 120, maxHP: 120, scale: i === 16 ? 1.75 : 1.45, phase: i, moving: .1
    }));
    this.lobbyMountainMaterial = this.mountainWorld.staticGroup.children[0].material.clone();
    this.lobbyMountainMaterial.color.set('#ae83ed');
    this.lobbyTorches = new T.Group();
    this.lobbyTorches.visible = false;
    const torchWood = new T.MeshLambertMaterial({ color: '#604052', flatShading: true });
    const flameMaterial = new T.MeshBasicMaterial({ color: '#ffb550' });
    const flameCoreMaterial = new T.MeshBasicMaterial({ color: '#fff0ad' });
    const postGeometry = new T.CylinderGeometry(.11, .15, 2.8, 5);
    const flameGeometry = new T.IcosahedronGeometry(.32, 0);
    for (const [x, z] of [[-11, 77], [11, 77], [-11, 59], [11, 59], [-17, 28], [-7, 21], [9, -18], [25, -28]]) {
      const y = z > 45 ? 0 : z > 0 ? 2 : 4;
      const post = new T.Mesh(postGeometry, torchWood);
      post.position.set(x, y + 1.4, z);
      const flame = new T.Mesh(flameGeometry, flameMaterial);
      flame.position.set(x, y + 3, z);
      flame.scale.set(.75, 1.9, .75);
      const flameCore = new T.Mesh(flameGeometry, flameCoreMaterial);
      flameCore.position.set(x, y + 2.9, z);
      flameCore.scale.set(.4, 1.1, .4);
      this.lobbyTorches.add(post, flame, flameCore);
    }
    this.scene.add(this.lobbyTorches);
    this.applyQuality();
    this.resize();
  }
  setMenuPreview(mode) {
    this.menuPreviewMode = mode === 'zombie' ? 'zombie' : 'defense';
  }
  setMenuSplit(enabled) {
    this.menuSplit = Boolean(enabled);
  }
  setQuality(value) {
    if (!this.graphics.set(value)) return false;
    this.fps = 60;
    this.applyQuality();
    return true;
  }
  applyQuality() {
    const settings = this.graphics.settings;
    const shadowsChanged = this.renderer.shadowMap.enabled !== settings.shadows;
    this.renderer.shadowMap.enabled = settings.shadows;
    this.renderer.shadowMap.needsUpdate = true;
    const anisotropy = Math.min(settings.anisotropy, this.renderer.capabilities.getMaxAnisotropy());
    for (const scene of [this.scene, this.weaponScene]) scene.traverse(node => {
      if (!node.material) return;
      for (const material of Array.isArray(node.material) ? node.material : [node.material]) {
        if (shadowsChanged) material.needsUpdate = true;
        if (material.map && material.map.anisotropy !== anisotropy) {
          material.map.anisotropy = anisotropy;
          material.map.needsUpdate = true;
        }
      }
    });
    this.quality = this.graphics.level;
    this.updatePixelRatio();
  }
  updatePixelRatio() {
    const ratio = Math.min(devicePixelRatio || 1, this.graphics.settings.pixelRatioCap);
    if (this.renderer.getPixelRatio() !== ratio) this.renderer.setPixelRatio(ratio);
  }
  resize() {
    this.width = innerWidth;
    this.height = innerHeight;
    this.updatePixelRatio();
    this.renderer.setSize(this.width, this.height, false);
    this.camera.aspect = this.width / this.height;
    // Cap horizontal FOV on very wide phones while retaining a useful vertical view.
    this.camera.fov = T.MathUtils.radToDeg(2 * Math.atan(Math.min(Math.tan(T.MathUtils.degToRad(34)), Math.tan(T.MathUtils.degToRad(58)) / this.camera.aspect)));
    this.camera.updateProjectionMatrix();
    this.weaponCamera.aspect = this.camera.aspect;
    this.weaponCamera.updateProjectionMatrix();
  }
  reset(game) {
    this.effects.clear();
    this.mode = game?.mode || 'defense';
    this.yaw = game?.player?.yaw ?? (this.mode === 'zombie' ? Math.PI : 0);
    this.pitch = -.07;
    this.placementTilt = 0;
    if (game) game.muzzlePoint = null;
    this.selectWeapon(game);
  }
  // Reads the spawn point back from the animated first-person weapon so a round always
  // leaves the barrel on screen instead of a fixed offset beside the player's eye.
  updateWeaponTransform(game, time = game?.time || 0) {
    if (!this.weapon) return;
    const p = game.player;
    const walk = Math.sin(time * 10) * Math.min(1, p.moving || 0) * .009;
    const fireRate = (game.weapon?.fireRate || PLAYER.fireRate) * (game.bonus?.fireRate || 1);
    const recoil = clamp((p.fire || 0) * fireRate, 0, 1);
    const swing = p.attackPose > 0 ? Math.sin((1 - p.attackPose / (p.attackKind === 'heavy' ? .55 : .3)) * Math.PI) : 0;
    this.selectWeapon(game);
    // Move the whole gun clear of the right thumb controls, including its engraving.
    const weaponX = typeof document !== 'undefined' && document.body?.classList?.contains('touch') ? .05 : .27;
    this.weapon.position.set(weaponX - swing * .22, -.2 + walk + swing * .07, -.55 + recoil * .045 + (p.dashLeft > 0 ? .06 : 0));
    this.weapon.rotation.set(recoil * .055 - swing * .3, swing * .6, -swing * .4);
  }
  syncMuzzle(game) {
    this.weapon.updateMatrix();
    this.muzzlePoint.copy(this.weapon.userData.muzzle).applyMatrix4(this.weapon.matrix);
    this.camera.localToWorld(this.muzzlePoint);
    game.muzzlePoint = {
      x: this.muzzlePoint.x,
      y: this.muzzlePoint.y,
      z: this.muzzlePoint.z
    };
  }
  selectWeapon(game) {
    if (!this.weaponModels) return;
    const id = game?.mode === 'zombie' ? 'pea' : game?.weaponId || game?.weapon?.id || 'pea';
    const weapon = this.weaponModels[id] || this.weaponModels.pea;
    for (const model of Object.values(this.weaponModels)) model.visible = false;
    if (this.weapon !== weapon) {
      this.weapon = weapon;
      this.weapon.add(this.muzzleFlash);
    }
    this.muzzleFlash.position.copy(weapon.userData.muzzle);
    this.muzzleFlash.material.color.set(id === 'corn' ? '#fff1a5' : id === 'melon' ? '#fcbea5' : '#edffac');
  }
  look(dx, dy) {
    this.yaw -= dx * .004;
    this.pitch = clamp(this.pitch - dy * .003, -1.15, .95);
  }
  updateCamera(game, dt, menu = false, menuPanel = null) {
    if (menu) {
      const sway = Math.sin(this.wallClock * .09) * 1.2;
      if (menuPanel) {
        const narrow = Math.max(0, 1 - this.camera.aspect);
        if (menuPanel.mode === 'zombie') {
          const camp = MOUNTAIN_MAP.regions.find(region => region.id === 'camp');
          this.camera.position.set(camp.center.x + 15 + sway * .45, camp.height + 10.5 + narrow * 4, camp.center.z + 25 + narrow * 14);
          this.camera.lookAt(camp.center.x - 2, camp.height + 1, camp.center.z - 18);
        } else {
          this.camera.position.set(12 + sway * .45, 11.5 + narrow * 4, -28 - narrow * 13);
          this.camera.lookAt(-1, .3, 6);
        }
      } else if (this.menuPreviewMode === 'zombie') {
        const camp = MOUNTAIN_MAP.regions.find(region => region.id === 'camp');
        this.camera.position.set(camp.center.x + 20 + sway, camp.height + 12, camp.center.z + 21);
        this.camera.lookAt(camp.center.x - 5, camp.height + 2.5, camp.center.z - 19);
      } else {
        this.camera.position.set(9 + sway, 7.2, -23);
        this.camera.lookAt(-2, 1, -3);
      }
      return;
    }
    const p = game.player;
    if (this.mode !== (game.mode || 'defense')) {
      const changed = this.mode !== undefined || game.mode === 'zombie';
      this.mode = game.mode || 'defense';
      if (changed) {
        this.yaw = p.yaw ?? (this.mode === 'zombie' ? Math.PI : 0);
        this.pitch = -.07;
        this.placementTilt = 0;
      }
    }
    if (game.mode === 'zombie' && p.hp <= 0) {
      // The A4 front is downhill from A6. Follow the unit nearest the objective.
      const target = game.directive?.target ?? game.base;
      let focus = p, nearest = Infinity;
      for (const ally of game.enemies) {
        const distance = Math.hypot(ally.x-target.x, ally.z-target.z);
        if (ally.hp > 0 && distance < nearest) { focus = ally; nearest = distance; }
      }
      this.camera.position.set(focus.x + 4, (focus.y || 0) + 5, focus.z + 6);
      this.camera.lookAt(focus.x, (focus.y || 0) + 1, focus.z - 1);
      this.camera.updateMatrixWorld();
      return;
    }
    this.placementTilt += ((game.placement ? this.touch ? -.58 : -.32 : 0) - this.placementTilt) * (1 - Math.exp(-dt * 12));
    const pitch = clamp(this.pitch + this.placementTilt, -1.3, .95);
    const f = this.forward.set(Math.sin(this.yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(this.yaw) * Math.cos(pitch));
    this.camera.position.set(p.x, (p.y || 0) + EYE_HEIGHT, p.z);
    if (game.running && this.effects.shake > 0) {
      const amount = Math.min(.035, this.effects.shake);
      this.camera.position.x += Math.sin(this.wallClock * 97) * amount;
      this.camera.position.y += Math.cos(this.wallClock * 83) * amount * .7;
    }
    this.camTarget.copy(this.camera.position).addScaledVector(f, 20);
    this.camera.lookAt(this.camTarget);
    this.camera.updateMatrixWorld();
  }
  aim(game) {
    // Input is sampled before render and may include a turn or a respawn this frame.
    this.updateCamera(game, 0);
    if (this.weapon && game.mode !== 'zombie' && game.state !== 'menu' && (game.player?.hp ?? 1) > 0 && !game.placement) {
      this.updateWeaponTransform(game);
      this.syncMuzzle(game);
    }
    this.camera.getWorldDirection(this.direction);
    this.aimPoint.copy(this.camera.position).addScaledVector(this.direction, 40);
    let nearest = 1, target;
    const tutorial = game.raid?.tutorial && game.map === TUTORIAL_MAP;
    const targets = game.mode === 'zombie' ? [...game.plants, ...(!tutorial ? [{ ...game.base, hitHeight: 2.55, radius: 1.15 }] : [])] : game.enemies;
    for (const enemy of targets) {
      const height = enemy.hitHeight || (['spikes', 'mine'].includes(enemy.type) ? .3 : 1);
      const hit = segmentSphere(this.camera.position, this.aimPoint, { x: enemy.x, y: (enemy.y || 0) + height, z: enemy.z }, enemy.radius);
      if (hit !== null && hit < nearest) {
        nearest = hit;
        target = enemy;
      }
    }
    if (game.mode === 'zombie' && game.map) {
      const terrainHit = raycastWorld(game, this.camera.position, this.aimPoint);
      if (terrainHit !== null && terrainHit < nearest) { nearest = terrainHit; target = undefined; }
    }
    this.aimPoint.copy(this.camera.position).addScaledVector(this.direction, nearest * 40);
    if (game.mode !== 'zombie' && game.weapon?.ballistic) {
      const range = game.weapon.range, ground = game.player.y || 0;
      if (!target) {
        const horizontal = Math.hypot(this.direction.x, this.direction.z);
        const groundDistance = this.direction.y < -.0001 ? (ground - this.camera.position.y) / this.direction.y : Infinity;
        const distance = Math.min(groundDistance, range / Math.max(horizontal, .0001));
        this.aimPoint.copy(this.camera.position).addScaledVector(this.direction, distance);
        this.aimPoint.y = ground;
      }
      const distance = Math.hypot(this.aimPoint.x - game.player.x, this.aimPoint.z - game.player.z);
      if (distance > range) {
        const factor = range / distance;
        this.aimPoint.x = game.player.x + (this.aimPoint.x - game.player.x) * factor;
        this.aimPoint.z = game.player.z + (this.aimPoint.z - game.player.z) * factor;
        this.aimPoint.y = ground;
        target = undefined;
      }
    }
    const origin = game.muzzlePoint || muzzleFor({ ...game.player, yaw: this.yaw });
    this.origin.set(origin.x, origin.y, origin.z);
    this.offset.copy(this.aimPoint).sub(this.origin).normalize();
    return {
      x: this.offset.x,
      y: this.offset.y,
      z: this.offset.z,
      target: { x: this.aimPoint.x, y: this.aimPoint.y, z: this.aimPoint.z },
      ...(target?.id !== undefined ? { targetId: target.id } : {})
    };
  }
  updateFirstPersonShield(game, walk = 0) {
    const p = game.player;
    this.shield.visible = game.mode === 'zombie' && game.state !== 'menu' && p.hp > 0 && p.shieldHP > 0 && !game.placement;
    if (!this.shield.visible) return;
    if (game.shieldDefending) {
      const hit = clamp((p.shieldHit || 0) / .15, 0, 1);
      this.shield.position.set(-.4 - hit * .01, -.10 + walk - hit * .015, -.82 + hit * .02);
      this.shield.rotation.set(.025 + hit * .055, .10, -.04 - hit * .015);
      this.shield.updateMatrix();
      const hand = this.claws.userData.hands.find(hand => hand.userData.side < 0);
      hand.position.copy(this.shield.userData.grip).applyMatrix4(this.shield.matrix);
      hand.position.z += .085;
      hand.rotation.set(.2, -.08, -.03);
    } else {
      // Lower the door away from both attacking hands as soon as defense stops.
      this.shield.position.set(-.56, -.67 + walk, -.72);
      this.shield.rotation.set(.48, .25, -.75);
    }
  }
  updateShopEffects(game) {
    const zombie = game.mode === 'zombie' && game.state !== 'menu';
    let hornCount = 0;
    for (const ally of zombie ? game.enemies : []) {
      if (!(ally.hp > 0 && ally.hornTimeLeft > 0)) continue;
      this.object.position.set(ally.x, (ally.y || 0) + .085, ally.z);
      this.object.rotation.set(-Math.PI / 2, 0, 0);
      this.object.scale.setScalar((ally.radius || .46) / .46);
      this.object.updateMatrix();
      this.hornMarks.setMatrixAt(hornCount++, this.object.matrix);
    }
    this.hornMarks.count = hornCount;
    this.hornMarks.instanceMatrix.needsUpdate = true;
    let graveCount = 0;
    for (const grave of zombie ? game.graves : []) {
      if (!(grave.fertilizerTimeLeft > 0)) continue;
      this.object.position.set(grave.x, (grave.y || 0) + .085, grave.z);
      this.object.rotation.set(-Math.PI / 2, 0, 0);
      this.object.scale.setScalar(1);
      this.object.updateMatrix();
      this.fertilizerMarks.setMatrixAt(graveCount++, this.object.matrix);
    }
    this.fertilizerMarks.count = graveCount;
    this.fertilizerMarks.instanceMatrix.needsUpdate = true;
    const smoke = zombie && game.smoke;
    this.smokeCloud.visible = Boolean(smoke && smoke.timeLeft > 0);
    if (this.smokeCloud.visible) {
      this.smokeCloud.position.set(smoke.x, smoke.y || 0, smoke.z);
      this.smokeCloud.scale.setScalar(RAID_SHOP_ITEMS.smoke.radius);
    }
  }
  renderMenuSplit(game, dt, frameDt) {
    // Both panels share the world and actor batches; only the active view is drawn.
    this.wallClock += dt;
    const renderer = this.renderer, camera = this.camera;
    const { hemi, sun } = this.menuLighting;
    const saved = {
      aspect: camera.aspect, fov: camera.fov, far: camera.far,
      background: this.scene.background.getHex(), fog: this.scene.fog.color.getHex(),
      fogNear: this.scene.fog.near, fogFar: this.scene.fog.far,
      sky: hemi.color.getHex(), ground: hemi.groundColor.getHex(), hemiIntensity: hemi.intensity,
      sunlight: sun.color.getHex(), sunIntensity: sun.intensity,
      material: this.mountainWorld.staticGroup.children[0].material
    };
    const leftWidth = Math.floor(this.width / 2);
    renderer.setScissorTest(true);
    try {
      for (const [index, mode] of ['defense', 'zombie'].entries()) {
        const width = index ? this.width - leftWidth : leftWidth;
        const x = index ? leftWidth : 0;
        renderer.setViewport(x, 0, width, this.height);
        renderer.setScissor(x, 0, width, this.height);
        camera.aspect = width / this.height;
        camera.fov = 58 + Math.max(0, .8 - camera.aspect) * 22;
        camera.updateProjectionMatrix();
        const zombie = mode === 'zombie';
        this.scene.background.set(zombie ? '#6c4fad' : '#79cef7');
        this.scene.fog.color.set(zombie ? '#7955a6' : '#aed68e');
        hemi.color.set(zombie ? '#cfa7ff' : '#e8fff0');
        hemi.groundColor.set(zombie ? '#322044' : '#3b6b28');
        hemi.intensity = zombie ? .8 : .76;
        sun.color.set(zombie ? '#d6afff' : '#fff4c8');
        sun.intensity = zombie ? .75 : .95;
        this.mountainWorld.staticGroup.children[0].material = zombie ? this.lobbyMountainMaterial : saved.material;
        this.lobbyTorches.visible = zombie;
        // Advance time once above, while reusing the normal scene preparation for each panel.
        this.render(game, 0, frameDt, { mode, first: index === 0 });
      }
    } finally {
      this.lobbyTorches.visible = false;
      this.mountainWorld.staticGroup.children[0].material = saved.material;
      this.scene.background.setHex(saved.background);
      this.scene.fog.color.setHex(saved.fog);
      this.scene.fog.near = saved.fogNear;
      this.scene.fog.far = saved.fogFar;
      hemi.color.setHex(saved.sky);
      hemi.groundColor.setHex(saved.ground);
      hemi.intensity = saved.hemiIntensity;
      sun.color.setHex(saved.sunlight);
      sun.intensity = saved.sunIntensity;
      camera.aspect = saved.aspect;
      camera.fov = saved.fov;
      camera.far = saved.far;
      camera.updateProjectionMatrix();
      renderer.setScissorTest(false);
      renderer.setViewport(0, 0, this.width, this.height);
      renderer.setScissor(0, 0, this.width, this.height);
    }
    this.fps = this.fps * .97 + Math.min(120, 1 / Math.max(frameDt, .001)) * .03;
    if (this.graphics.update(this.fps, frameDt, false)) this.applyQuality();
  }
  render(game, dt, frameDt = dt, menuPanel = null) {
    if (game.state === 'menu' && this.menuSplit && !menuPanel) {
      this.renderMenuSplit(game, dt, frameDt);
      return;
    }
    this.wallClock += dt;
    const menu = game.state === 'menu',
      animated = game.running || menu,
      zombie = menu ? (menuPanel?.mode || this.menuPreviewMode) === 'zombie' : game.mode === 'zombie',
      tutorial = !menu && zombie && game.raid?.tutorial && game.map === TUTORIAL_MAP,
      visualGame = menu && zombie ? this.menuMountainPreview : game;
    this.world = zombie ? tutorial ? this.tutorialWorld : this.mountainWorld : this.defenseWorld;
    for (const node of this.defenseNodes) node.visible = !zombie;
    this.mountainWorld.group.visible = zombie && !tutorial;
    this.tutorialWorld.group.visible = Boolean(tutorial);
    if (zombie) this.world.update(visualGame, menu ? this.wallClock : game.time);
    const directive = !menu && zombie && game.running ? game.directive : null;
    this.objectiveBeacon.visible = Boolean(directive?.target);
    if (directive?.target) {
      const target = directive.target, color = directive.color || (directive.kind === 'capture' ? '#86e3ce' : directive.kind === 'core' ? '#ddaeff' : '#ffd778');
      this.objectiveBeacon.position.set(target.x, target.y || 0, target.z);
      this.objectiveRing.material.color.set(color);
      this.objectiveBeam.material.color.set(color);
      this.objectiveArrow.material.color.set(color);
      this.objectiveArrow.position.y = 3.25 + Math.sin(game.time * 3) * .12;
      this.objectiveRing.scale.setScalar(1 + Math.sin(game.time * 3) * .06);
    }
    this.scene.fog.near = zombie ? 65 : 42;
    this.scene.fog.far = zombie ? 240 : 110;
    if (this.camera.far !== (zombie ? 300 : 150)) {
      this.camera.far = zombie ? 300 : 150;
      this.camera.updateProjectionMatrix();
    }
    const time = menu ? this.wallClock : game.time,
      animationDt = animated ? dt : 0;
    this.updateShopEffects(game);
    this.updateCamera(game, dt, menu, menuPanel);
    const menuHero = zombie ? visualGame.captain : this.menuHero;
    this.hero.update(menu && !zombie && !menuPanel ? [menuHero] : [], time, animationDt);
    this.menuCaptain.update(menu && zombie ? [menuHero] : [], time, animationDt);
    const previewEnemies = zombie ? menuPanel ? this.lobbyArmy : visualGame.enemies : menuPanel ? [] : this.menuEnemies,
      previewPlants = zombie ? visualGame.plants : menuPanel ? this.lobbyPlants : this.menuPlants;
    const enemies = menu ? previewEnemies : game.enemies,
      plants = menu ? previewPlants : game.plants;
    const ghosts = menu ? [] : this.effects.ghosts;
    // Companions remain passable: hide nearby bodies before the eye camera enters a head.
    const outsideEyes = e => menu || !zombie || game.player.hp <= 0 || Math.hypot(e.x - game.player.x, e.z - game.player.z) > Math.max(1.05, (e.radius || .46) + game.player.radius + .18);
    for (const [type, batch] of Object.entries(this.enemyBatches)) batch.update([...enemies.filter(e => e.type === type && outsideEyes(e)), ...ghosts.filter(e => e.type === type && outsideEyes(e))], time, animationDt);
    for (const [type, batch] of Object.entries(this.plantBatches)) batch.update(plants.filter(p => p.type === type), time, animationDt);
    const basicProjectiles = game.projectiles.filter(b => !['melon', 'corn'].includes(b.weaponId));
    for (let i = 0; i < basicProjectiles.length; i++) {
      const b = basicProjectiles[i];
      this.object.position.set(b.x, b.y, b.z);
      this.object.rotation.set(0, 0, 0);
      this.object.scale.set(.105, .105, .105);
      this.object.updateMatrix();
      this.bullets.setMatrixAt(i, this.object.matrix);
      this.color.set(b.slowDuration > 0 ? '#8edfff' : '#8fdc3f');
      this.bullets.setColorAt(i, this.color);
    }
    this.bullets.count = basicProjectiles.length;
    this.bullets.instanceMatrix.needsUpdate = true;
    if (this.bullets.instanceColor) this.bullets.instanceColor.needsUpdate = true;
    this.weaponProjectiles.melon.update(game.projectiles.filter(b => b.weaponId === 'melon'), time);
    this.weaponProjectiles.corn.update(game.projectiles.filter(b => b.weaponId === 'corn' && !b.isButter), time);
    this.weaponProjectiles.butter.update(game.projectiles.filter(b => b.weaponId === 'corn' && b.isButter), time);
    this.butterMarks.update(enemies.filter(e => e.butterTime > 0), time, true);
    for (let i = 0; i < game.sunDrops.length; i++) {
      const drop = game.sunDrops[i];
      this.object.position.set(drop.x, drop.y, drop.z);
      this.object.rotation.set(time, time * .8, 0);
      this.object.scale.setScalar(1);
      this.object.updateMatrix();
      this.sunlight.setMatrixAt(i, this.object.matrix);
      this.object.quaternion.copy(this.camera.quaternion);
      this.object.rotateZ(time * .7);
      this.object.updateMatrix();
      this.sunHalos.setMatrixAt(i, this.object.matrix);
    }
    this.sunlight.count = this.sunHalos.count = game.sunDrops.length;
    this.sunlight.instanceMatrix.needsUpdate = this.sunHalos.instanceMatrix.needsUpdate = true;
    const grounded = [...(menu ? [menuHero] : game.player.hp > 0 ? [game.player] : []), ...enemies, ...plants];
    for (let i = 0; i < grounded.length && i < 160; i++) {
      const e = grounded[i],
        radius = e.radius || .65;
      this.object.position.set(e.x, zombie ? (e.groundY ?? e.y ?? 0) + .03 : .025, e.z);
      this.object.rotation.set(-Math.PI / 2, 0, 0);
      this.object.scale.set(radius * 1.2, radius * .8, 1);
      this.object.updateMatrix();
      this.shadows.setMatrixAt(i, this.object.matrix);
    }
    this.shadows.count = Math.min(grounded.length, 160);
    this.shadows.instanceMatrix.needsUpdate = true;
    const injured = [...enemies.filter(e => !menu && (zombie || e.hp < e.maxHP) && outsideEyes(e)), ...plants.filter(e => e.hp < e.maxHP)];
    for (let i = 0; i < injured.length && i < 120; i++) {
      const e = injured[i];
      this.object.position.set(e.x, (e.y || 0) + 2.35 * (e.scale || 1), e.z);
      this.object.quaternion.copy(this.camera.quaternion);
      this.object.scale.set(1, 1, 1);
      this.object.updateMatrix();
      this.healthBack.setMatrixAt(i, this.object.matrix);
      const f = clamp(e.hp / e.maxHP, 0, 1);
      this.object.translateX((f - 1) * .48);
      this.object.scale.x = f * .96;
      this.object.updateMatrix();
      this.healthFront.setMatrixAt(i, this.object.matrix);
      this.color.set(enemies.includes(e) ? zombie ? '#b999ec' : '#ed9970' : zombie ? '#ffc16c' : '#c6ed8f');
      this.healthFront.setColorAt(i, this.color);
    }
    this.healthBack.count = this.healthFront.count = Math.min(injured.length, 120);
    this.healthBack.instanceMatrix.needsUpdate = this.healthFront.instanceMatrix.needsUpdate = true;
    if (this.healthFront.instanceColor) this.healthFront.instanceColor.needsUpdate = true;
    const allies = zombie ? [...enemies, ...(menu ? [menuHero] : [])] : [];
    for (let i = 0; i < allies.length && i < LIMITS.enemies; i++) {
      const e = allies[i];
      this.object.position.set(e.x, (zombie ? e.y || 0 : 0) + .04, e.z);
      this.object.rotation.set(-Math.PI / 2, 0, 0);
      this.object.scale.setScalar((e.radius || .46) / .46);
      this.object.updateMatrix();
      this.allyMarks.setMatrixAt(i, this.object.matrix);
    }
    this.allyMarks.count = Math.min(allies.length, LIMITS.enemies);
    this.allyMarks.instanceMatrix.needsUpdate = true;
    const reinforcements = zombie ? game.reinforcements || [] : [];
    for (let i = 0; i < reinforcements.length && i < LIMITS.plants; i++) {
      const r = reinforcements[i], pulse = 1 + Math.sin(time * (r.remaining < 1 ? 14 : 7)) * .075;
      this.object.position.set(r.x, (r.y || 0) + .045, r.z);
      this.object.rotation.set(-Math.PI / 2, 0, 0);
      this.object.scale.setScalar(pulse);
      this.object.updateMatrix();
      this.replantMarks.setMatrixAt(i, this.object.matrix);
      this.object.position.set(r.x, (r.y || 0) + 1.65 + Math.sin(time * 5) * .12, r.z);
      this.object.rotation.set(Math.PI, time * 1.7, 0);
      this.object.scale.setScalar(pulse);
      this.object.updateMatrix();
      this.replantBeacons.setMatrixAt(i, this.object.matrix);
    }
    this.replantMarks.count = this.replantBeacons.count = Math.min(reinforcements.length, LIMITS.plants);
    this.replantMarks.instanceMatrix.needsUpdate = this.replantBeacons.instanceMatrix.needsUpdate = true;
    this.preview.visible = Boolean(game.placement) && game.running;
    if (game.placement) {
      this.preview.position.set(game.placement.x, (game.placement.y || 0) + .05, game.placement.z);
      this.previewMaterial.color.set(game.placement.valid ? game.placement.type === 'shovel' ? '#ffd569' : game.placement.type === 'grave' ? '#d8b4f4' : '#d0fc8b' : '#ff7a64');
      this.preview.children[1].visible = !['shovel', 'grave'].includes(game.placement.type);
      this.preview.children[1].rotation.y = time;
    }
    const biteProgress = menu || tutorial ? 0 : clamp((game.coreBiteProgress || 0) / (game.coreBiteDuration || 2), 0, 1);
    if (this.world.core) {
      this.world.core.rotation.y = time * .65;
      this.world.core.position.y = (zombie ? visualGame.base.y || 0 : 0) + 2.55 + Math.sin(time * 2) * .1;
      this.world.core.material.color.set(visualGame.base.hit > 0 ? '#fff1cb' : '#ffda65');
      this.world.coreArmor.visible = zombie;
      this.world.coreArmor.position.y = this.world.core.position.y;
      const lostLayers = 3 - clamp(visualGame.base.hp, 0, 3);
      for (let i = 0; i < this.world.coreArmor.children.length; i++) {
        const layer = this.world.coreArmor.children[i];
        layer.visible = i >= lostLayers;
        layer.rotation.y = time * (i % 2 ? -.4 : .35);
        layer.scale.setScalar(1 + (zombie && i === lostLayers ? Math.sin(time * 15) * biteProgress * .07 : 0));
      }
    }
    this.coreBiteBar.visible = zombie && biteProgress > 0 && game.base.hp > 0;
    if (this.coreBiteBar.visible) {
      this.coreBiteBar.position.set(game.base.x, (game.base.y || 0) + 3, game.base.z);
      this.coreBiteBar.quaternion.copy(this.camera.quaternion);
      this.coreBiteFront.scale.x = biteProgress;
      this.coreBiteFront.position.x = (biteProgress - 1) * .75;
    }
    this.effects.update(dt, this.camera, this.width, this.height, animated);
    if (!menuPanel || menuPanel.first) this.renderer.info.reset();
    this.renderer.clear();
    this.renderer.render(this.scene, this.camera);
    this.shield.visible = false;
    if (!zombie) this.weaponHealth.update(game.player.hp, game.player.maxHP);
    if (!menu && game.player.hp > 0 && !game.placement) {
      const p = game.player;
      const walk = Math.sin(time * 10) * Math.min(1, p.moving) * .009;
      const fireRate = (game.weapon?.fireRate || PLAYER.fireRate) * game.bonus.fireRate;
      const recoil = clamp(p.fire * fireRate, 0, 1);
      const swing = p.attackPose > 0 ? Math.sin((1 - p.attackPose / (p.attackKind === 'heavy' ? .55 : .3)) * Math.PI) : 0;
      this.updateWeaponTransform(game, time);
      this.weapon.visible = !zombie;
      this.claws.visible = zombie;
      if (zombie) {
        const charge = p.dashLeft > 0 ? 1 : 0;
        const chew = biteProgress > 0 ? (Math.sin(time * 18) + 1) * .5 : 0;
        for (const hand of this.claws.userData.hands) {
          const side = hand.userData.side;
          const slash = p.biting ? 0 : side > 0 || p.attackKind === 'heavy' ? swing : swing * .32;
          hand.position.set(side * (.34 - slash * .17 - charge * .07), -.27 + walk + slash * .075 + chew * .04, -.47 - slash * .12 - charge * .1 - chew * .025);
          hand.rotation.set(.12 - slash * .5 - charge * .25, side * (-.13 + slash * .8), side * (-.09 - slash * .5 + chew * .07));
        }
      }
      this.updateFirstPersonShield(game, walk);
      this.syncMuzzle(game);
      this.muzzleFlash.visible = !zombie && recoil > .7 && p.fire > 1 / fireRate - .06 && game.running;
      this.muzzleFlash.rotation.z = time * 31;
      this.renderer.clearDepth();
      this.renderer.render(this.weaponScene, this.weaponCamera);
    } else game.muzzlePoint = null;
    if (menuPanel) return;
    this.fps = this.fps * .97 + Math.min(120, 1 / Math.max(frameDt, .001)) * .03;
    if (this.graphics.update(this.fps, frameDt, !menu && game.running)) this.applyQuality();
  }
}
