import { CylinderGeometry, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, SphereGeometry } from 'three';

// Shared silhouette for the candle on the path, the puzzle rewards and the held prop.
export function createSpringCandle() {
  const candle = new Group(); candle.name = 'spring-candle';
  const wax = new Mesh(new CylinderGeometry(.055, .065, .32, 10), new MeshStandardMaterial({ color: 0xffe6b1, roughness: .85 }));
  wax.position.y = .16; candle.add(wax);
  const ribbon = new Mesh(new CylinderGeometry(.057, .06, .055, 10), new MeshStandardMaterial({ color: 0xcd8a84 }));
  ribbon.position.y = .1; candle.add(ribbon);
  const wick = new Mesh(new CylinderGeometry(.009, .009, .05, 5), new MeshBasicMaterial({ color: 0x745442 }));
  wick.position.y = .34; candle.add(wick);
  const flame = new Mesh(new SphereGeometry(.048, 10, 8), new MeshBasicMaterial({ color: 0xffcd72 }));
  flame.name = 'candle-flame'; flame.position.y = .4; flame.scale.set(.8, 1.65, .8); candle.add(flame);
  const core = new Mesh(new SphereGeometry(.025, 8, 6), new MeshBasicMaterial({ color: 0xfffae4 }));
  core.position.y = -.01; flame.add(core);
  candle.userData.flame = flame;
  return candle;
}
