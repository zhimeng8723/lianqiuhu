import * as THREE from 'three';
import { PLANET_RADIUS } from '../game/config.js';
import { EXPLORATION_LAMP } from '../game/exploration-config.js';
import { sphereTangent, slerp } from '../sphere.js';

const UP = new THREE.Vector3(0, 1, 0), TAU = Math.PI * 2;
const AWAKEN = .8, MERGE = 1.6, ARRIVE = 4;
const ease = t => t * t * (3 - 2 * t);
const clamp = THREE.MathUtils.clamp;

function glowTexture() {
  const size = 32, data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const i = (y * size + x) * 4;
    const distance = Math.hypot((x + .5) / size * 2 - 1, (y + .5) / size * 2 - 1);
    data[i] = data[i + 1] = data[i + 2] = 255;
    data[i + 3] = Math.round(255 * Math.pow(Math.max(0, 1 - distance), 2));
  }
  const texture = new THREE.DataTexture(data, size, size); texture.needsUpdate = true;
  return texture;
}

/** A scene-owned guide: saved puzzle/lamp flags determine its entire lifetime. */
export function createFoxfireGuide({ foxNormals, lampNormal, radius = PLANET_RADIUS, sampleRadius = () => radius }) {
  const sources = foxNormals.map(normal => normal.clone().normalize());
  const target = lampNormal.clone().normalize(), midpoint = sources[0].clone().add(sources[1]).normalize();
  const forward = sphereTangent(midpoint, target), right = new THREE.Vector3().crossVectors(forward, midpoint).normalize();
  const targetForward = sphereTangent(target, forward), targetRight = new THREE.Vector3().crossVectors(targetForward, target).normalize();
  const group = new THREE.Group(); group.name = 'sakura-foxfire-guide'; group.userData.dynamic = true; group.visible = false;
  const glowMap = glowTexture();
  const coreMaterial = new THREE.MeshBasicMaterial({ color: 0xffefbb, transparent: true, depthWrite: false });
  const glowMaterial = new THREE.SpriteMaterial({ map: glowMap, color: 0xffca77, transparent: true, opacity: .78, depthWrite: false });
  const flameGeometry = new THREE.SphereGeometry(.16, 10, 8);
  const vertices = flameGeometry.attributes.position;
  for (let i = 0; i < vertices.count; i++) {
    const y = vertices.getY(i), top = Math.max(0, y / .16);
    vertices.setXYZ(i, vertices.getX(i) * (1 - top * .7) + top * top * .065, y * 1.8, vertices.getZ(i) * (1 - top * .7));
  }
  const flames = sources.map(() => {
    const flame = new THREE.Group();
    const core = new THREE.Mesh(flameGeometry, coreMaterial); flame.add(core);
    const halo = new THREE.Sprite(glowMaterial); halo.scale.setScalar(1.1); flame.add(halo);
    group.add(flame); return flame;
  });
  const pulseMaterial = new THREE.MeshBasicMaterial({ color: 0xffcf86, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide });
  const ringGeometry = new THREE.RingGeometry(.44, .49, 32);
  const pulses = sources.map(normal => {
    const ring = new THREE.Mesh(ringGeometry, pulseMaterial);
    ring.position.copy(normal).multiplyScalar(sampleRadius(normal) + .19);
    ring.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), normal);
    group.add(ring); return ring;
  });
  const petal = new THREE.Shape();
  petal.moveTo(0, -.11); petal.bezierCurveTo(-.14, -.01, -.12, .12, -.025, .11);
  petal.lineTo(0, .08); petal.lineTo(.025, .11); petal.bezierCurveTo(.12, .12, .14, -.01, 0, -.11);
  const petalMaterial = new THREE.MeshBasicMaterial({ color: 0xffb8d0, transparent: true, opacity: .9, side: THREE.DoubleSide, depthWrite: false });
  const petals = new THREE.InstancedMesh(new THREE.ShapeGeometry(petal, 5), petalMaterial, 44);
  petals.name = 'foxfire-sakura-petals'; petals.frustumCulled = false; petals.instanceMatrix.setUsage(THREE.DynamicDrawUsage); petals.count = 0; group.add(petals);
  const sparkMaterial = new THREE.MeshBasicMaterial({ color: 0xffd48c, transparent: true, opacity: .8, depthWrite: false });
  const sparks = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.035, 0), sparkMaterial, 40);
  sparks.name = 'foxfire-golden-trail'; sparks.frustumCulled = false; sparks.instanceMatrix.setUsage(THREE.DynamicDrawUsage); sparks.count = 0; group.add(sparks);
  const floorGlow = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.9), new THREE.MeshBasicMaterial({ map: glowMap, color: 0xffd0a6, transparent: true, opacity: .32, depthWrite: false, side: THREE.DoubleSide }));
  floorGlow.position.copy(target).multiplyScalar(sampleRadius(target) + .08); floorGlow.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), target); group.add(floorGlow);
  const dummy = new THREE.Object3D(), sample = new THREE.Vector3(), radial = new THREE.Vector3();
  let active = false, elapsed = 0;

  // The short shrine approach is clear stone paving. Every sampled position
  // projects back onto the sphere, so the trail cannot cut under the planet.
  function sampleFlame(age, side, out) {
    if (age < AWAKEN) {
      const t = ease(clamp((age - .3) / .5, 0, 1)), angle = t * TAU;
      out.copy(sources[side]).multiplyScalar(sampleRadius(sources[side]) + .35 + t * .85)
        .addScaledVector(right, Math.sin(angle) * .32).addScaledVector(forward, (1 - Math.cos(angle)) * .25);
    } else if (age < MERGE) {
      const t = ease((age - AWAKEN) / (MERGE - AWAKEN));
      out.copy(slerp(sources[side], midpoint, t)); out.multiplyScalar(sampleRadius(out) + 1.2 + Math.sin(t * Math.PI) * .25);
    } else if (age < ARRIVE) {
      const t = ease((age - MERGE) / (ARRIVE - MERGE));
      out.copy(slerp(midpoint, target, t)); out.multiplyScalar(sampleRadius(out) + 1.2 - t * .2)
        .addScaledVector(right, Math.sin(t * Math.PI * 2) * .16 * Math.sin(t * Math.PI));
    } else {
      const t = age - ARRIVE, angle = t * 1.6;
      out.copy(target).multiplyScalar(sampleRadius(target) + 1 + Math.sin(t * 2) * .12)
        .addScaledVector(targetRight, Math.sin(angle) * .68).addScaledVector(targetForward, (1 - Math.cos(angle)) * .45);
    }
    return out;
  }

  function draw() {
    group.visible = active;
    if (!active) { petals.count = sparks.count = 0; return; }
    const birth = clamp((elapsed - .3) / .35, 0, 1), merged = elapsed >= MERGE;
    flames.forEach((flame, side) => {
      flame.visible = birth > 0 && (!merged || side === 0);
      sampleFlame(elapsed, side, flame.position);
      radial.copy(flame.position).normalize(); flame.quaternion.setFromUnitVectors(UP, radial);
      const scale = birth * (1 + Math.sin(elapsed * 7 + side * 2) * .07);
      flame.scale.setScalar(scale * (side === 1 ? 1 - clamp((elapsed - MERGE + .2) / .2, 0, 1) : 1));
    });
    const pulseAge = (elapsed - .3) / .7;
    pulseMaterial.opacity = pulseAge >= 0 && pulseAge < 1 ? Math.sin(pulseAge * Math.PI) * .85 : 0;
    pulses.forEach(pulse => { pulse.visible = pulseMaterial.opacity > 0; pulse.scale.setScalar(1 + clamp(pulseAge, 0, 1) * 1.4); });
    let petalCount = 0, sparkCount = 0;
    for (let i = 0; i < 32; i++) {
      const age = elapsed - i * .045;
      if (age <= .3) continue;
      const side = age >= MERGE ? 0 : i % 2;
      sampleFlame(age, side, sample); radial.copy(sample).normalize();
      const spread = .12 + i * .008, angle = i * 2.399 + elapsed * 1.8;
      dummy.position.copy(sample).addScaledVector(right, Math.sin(angle) * spread)
        .addScaledVector(forward, Math.cos(angle) * spread).addScaledVector(radial, Math.sin(angle * 1.3) * .12);
      dummy.quaternion.setFromUnitVectors(UP, radial); dummy.rotateX(.5 + Math.sin(angle) * .8); dummy.rotateZ(angle);
      dummy.scale.setScalar((.45 + .35 * Math.sin(i * 1.7) ** 2) * birth); dummy.updateMatrix(); petals.setMatrixAt(petalCount++, dummy.matrix);
    }
    for (let i = 0; i < 40; i++) {
      const age = elapsed - i * .025;
      if (age <= .3) continue;
      sampleFlame(age, age >= MERGE ? 0 : i % 2, dummy.position);
      dummy.position.addScaledVector(right, Math.sin(i * 2.4 + elapsed) * .09);
      dummy.quaternion.identity(); dummy.scale.setScalar((1 - i / 44) * birth); dummy.updateMatrix(); sparks.setMatrixAt(sparkCount++, dummy.matrix);
    }
    const arrived = clamp((elapsed - ARRIVE) / .5, 0, 1);
    for (let i = 0; i < 12 && arrived > 0; i++) {
      const angle = i * TAU / 12 + elapsed * .12, size = .85 + Math.sin(elapsed * 2) * .08;
      dummy.position.copy(target).multiplyScalar(sampleRadius(target)).addScaledVector(targetRight, Math.sin(angle) * size).addScaledVector(targetForward, Math.cos(angle) * size)
        .normalize().multiplyScalar(sampleRadius(dummy.position) + .11 + Math.sin(elapsed * 2 + i) * .025);
      dummy.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), target); dummy.rotateZ(-angle);
      dummy.scale.setScalar(arrived * (.6 + .12 * Math.sin(elapsed * 2))); dummy.updateMatrix(); petals.setMatrixAt(petalCount++, dummy.matrix);
    }
    floorGlow.visible = arrived > 0; floorGlow.material.opacity = arrived * (.22 + Math.sin(elapsed * 2) * .06);
    petals.count = petalCount; sparks.count = sparkCount;
    petals.instanceMatrix.needsUpdate = sparks.instanceMatrix.needsUpdate = true;
  }

  return {
    group,
    sync(state, { instant = false } = {}) {
      const wanted = Boolean(state?.exploration?.solved) && !state?.lit?.includes(EXPLORATION_LAMP);
      if (!instant && wanted === active) return;
      if (!wanted) { active = false; elapsed = 0; }
      else if (instant || !active) { active = true; elapsed = instant ? ARRIVE : 0; }
      draw();
    },
    update(dt) { if (active) { elapsed += Math.max(0, Number.isFinite(dt) ? dt : 0); draw(); } },
    inspect() {
      return { active, phase: !active ? 'idle' : elapsed < AWAKEN ? 'awakening' : elapsed < MERGE ? 'converging' : elapsed < ARRIVE ? 'travelling' : 'orbiting',
        elapsed, flames: active ? flames.filter(flame => flame.visible).map(flame => flame.position.toArray()) : [], petals: petals.count,
        target: target.clone().multiplyScalar(sampleRadius(target)).toArray() };
    },
  };
}
