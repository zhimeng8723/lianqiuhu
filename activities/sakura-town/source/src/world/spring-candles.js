import { Group, Quaternion, Vector3 } from 'three';
import { STARTER_CANDLE, PLANET_RADIUS } from '../game/config.js';
import { dir, sphereOrientation, sphereTangent } from '../sphere.js';
import { createSpringCandle } from '../spring-candle.js';

export function createCandleWorld(root, sampleRadius = () => PLANET_RADIUS) {
  const group = new Group(); group.name = 'spring-candles'; group.userData.dynamic = true; root.add(group);
  const normal = dir(STARTER_CANDLE.lat, STARTER_CANDLE.lon), position = normal.clone().multiplyScalar(sampleRadius(normal));
  const starter = createSpringCandle(); starter.scale.setScalar(1.6); group.add(starter);
  const interaction = { ...STARTER_CANDLE, normal, position, focus: position.clone().addScaledVector(normal, STARTER_CANDLE.height) };
  const drops = [];
  let time = 0;
  function clear() { for (const drop of drops) dispose(drop.candle); drops.length = 0; }
  function dispose(candle) {
    candle.removeFromParent(); candle.traverse(node => { node.geometry?.dispose(); node.material?.dispose(); });
  }
  return {
    group, interaction,
    sync(state, { instant = false } = {}) { starter.visible = !state?.starterCandle && !state?.lit?.includes('tutorial'); if (instant) clear(); },
    burst(from, count, delay = 0) {
      const up = from.clone().normalize(), tangent = sphereTangent(up), right = new Vector3().crossVectors(tangent, up).normalize();
      for (let i = 0; i < count; i++) {
        const candle = createSpringCandle(); candle.scale.setScalar(1.35); candle.visible = false; group.add(candle);
        const angle = i * Math.PI * 2 / count + .3;
        drops.push({ candle, from: from.clone(), up, tangent, right, at: time + delay + i * .09, angle, orientation: sphereOrientation(up, tangent), gatherFrom: null });
      }
    },
    update(dt, player) {
      time += dt;
      starter.position.copy(position).addScaledVector(normal, .28 + Math.sin(time * 2) * .07);
      starter.quaternion.copy(sphereOrientation(normal, sphereTangent(normal)));
      starter.rotateY(Math.sin(time) * .15);
      for (let i = drops.length - 1; i >= 0; i--) {
        const drop = drops[i], age = time - drop.at;
        if (age < 0) continue;
        if (age >= 2.1) { dispose(drop.candle); drops.splice(i, 1); continue; }
        drop.candle.visible = true;
        const t = Math.min(1, age / 1.1);
        if (age <= 1.1 || !drop.gatherFrom) {
          drop.candle.position.copy(drop.from).addScaledVector(drop.up, Math.sin(t * Math.PI) * 1.4 + t * .2)
            .addScaledVector(drop.right, Math.cos(drop.angle) * t * .75).addScaledVector(drop.tangent, Math.sin(drop.angle) * t * .75);
          if (age > 1.1) drop.gatherFrom = drop.candle.position.clone();
        }
        if (drop.gatherFrom && player) {
          const gather = Math.min(1, (age - 1.1) / 1), end = player.clone().addScaledVector(player.clone().normalize(), 1);
          drop.candle.position.lerpVectors(drop.gatherFrom, end, gather * gather);
          drop.candle.scale.setScalar(1.35 * (1 - .85 * gather));
        }
        drop.candle.quaternion.copy(drop.orientation).multiply(new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), age * 3));
      }
    },
    snapshot: () => ({ starterVisible: starter.visible, drops: drops.filter(drop => drop.candle.visible).length }),
  };
}
