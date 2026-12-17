import * as THREE from 'three';
import { PLANET_RADIUS } from './game/config.js';
import { arcDistance, sphereTangent, slerp } from './sphere.js';

// Small ground lights show the walkable next few metres without covering the town.
export function createGuidanceVisual(scene, sampleRadius = () => PLANET_RADIUS) {
  const group = new THREE.Group(); group.name = 'next-light-guide'; scene.add(group);
  const shape = new THREE.Shape();
  shape.moveTo(-.24, -.28); shape.lineTo(0, .34); shape.lineTo(.24, -.28); shape.lineTo(0, -.12); shape.closePath();
  const material = new THREE.MeshBasicMaterial({ color: 0xffe3a4, side: THREE.DoubleSide, transparent: true, opacity: .94, depthWrite: false });
  const arrow = new THREE.Mesh(new THREE.ShapeGeometry(shape), material); group.add(arrow);
  const dots = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.065, 0), new THREE.MeshBasicMaterial({ color: 0xffd68a }), 18);
  dots.frustumCulled = false; dots.count = 0; group.add(dots);
  const goal = new THREE.Group(); group.add(goal);
  const goalRing = new THREE.Mesh(new THREE.TorusGeometry(.57, .035, 5, 36), new THREE.MeshBasicMaterial({ color: 0xffd080 }));
  goalRing.rotation.x = Math.PI / 2; goalRing.position.y = .1; goal.add(goalRing);
  const diamond = new THREE.Mesh(new THREE.OctahedronGeometry(.16, 0), new THREE.MeshBasicMaterial({ color: 0xffe3a4 }));
  diamond.position.y = 3.1; goal.add(diamond);
  const dummy = new THREE.Object3D(), basis = new THREE.Matrix4(), up = new THREE.Vector3(0, 1, 0);
  return {
    group,
    update({ normal, direction, waypoints = [], target, visible = true, coarse = false }, time) {
      group.visible = visible; if (!visible) return;
      arrow.visible = Boolean(direction) && !coarse; dots.count = 0; goal.visible = Boolean(target) && !coarse;
      if (target) {
        goal.position.copy(target.position); goal.quaternion.setFromUnitVectors(up, target.normal);
        goalRing.scale.setScalar(1 + Math.sin(time * 2.8) * .09);
        diamond.position.y = 3.1 + Math.sin(time * 2) * .12; diamond.rotation.y = time * .7;
      }
      if (!direction) return;
      const tangent = sphereTangent(normal, direction);
      const ahead = normal.clone().multiplyScalar(Math.cos(1.05 / PLANET_RADIUS)).addScaledVector(tangent, Math.sin(1.05 / PLANET_RADIUS)).normalize();
      const heading = sphereTangent(ahead, tangent), right = new THREE.Vector3().crossVectors(heading, ahead).normalize();
      basis.makeBasis(right, heading, ahead); arrow.quaternion.setFromRotationMatrix(basis);
      arrow.position.copy(ahead).multiplyScalar(sampleRadius(ahead) + .075);
      arrow.scale.setScalar(.95 + Math.sin(time * 3) * .08);
      if (coarse || waypoints.length < 2) return;
      let walked = 0, nextDot = .65, count = 0;
      for (let i = 0; i < waypoints.length - 1 && count < 18; i++) {
        const a = i === 0 ? normal : waypoints[i], b = waypoints[i + 1], length = arcDistance(a, b);
        while (nextDot <= walked + length && count < 18) {
          const n = slerp(a, b, Math.max(0, Math.min(1, (nextDot - walked) / Math.max(length, .0001))));
          dummy.position.copy(n).multiplyScalar(sampleRadius(n) + .12); dummy.scale.setScalar(.7 + .3 * Math.sin(time * 4 - count * .45)); dummy.updateMatrix();
          dots.setMatrixAt(count++, dummy.matrix); nextDot += .65;
        }
        walked += length;
      }
      dots.count = count; dots.instanceMatrix.needsUpdate = true;
    },
  };
}
