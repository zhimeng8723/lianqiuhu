import { BoxGeometry, CylinderGeometry, Group, Mesh, MeshStandardMaterial, Quaternion, TorusGeometry } from 'three';

// Original lightweight props; the hand anchor corrects the imported raw rig's rest basis.
export function createTools(vrm) {
  const hand = vrm.humanoid.getRawBoneNode('rightHand');
  const normalizedHand = vrm.humanoid.getNormalizedBoneNode('rightHand');
  if (!hand || !normalizedHand) return { show() {} };
  vrm.scene.updateMatrixWorld(true);
  const mount = new Group(); mount.name = 'held-tool';
  mount.quaternion.copy(hand.getWorldQuaternion(new Quaternion()).invert())
    .multiply(normalizedHand.getWorldQuaternion(new Quaternion()));
  hand.add(mount);
  const wood = new MeshStandardMaterial({ color: 0x93643d, roughness: 0.95 });
  const metal = new MeshStandardMaterial({ color: 0x8b9c9d, metalness: 0.15, roughness: 0.7 });
  const green = new MeshStandardMaterial({ color: 0x7b9f89, roughness: 0.75 });
  const variants = new Map();
  function piece(owner, geometry, material, x, y, z, rx = 0, ry = 0, rz = 0) {
    const mesh = new Mesh(geometry, material); mesh.position.set(x, y, z); mesh.rotation.set(rx, ry, rz); owner.add(mesh); return mesh;
  }
  for (const name of ['hoe', 'axe', 'hammer', 'can']) {
    const group = new Group(); group.name = 'tool:' + name; group.visible = false; mount.add(group); variants.set(name, group);
    if (name === 'can') {
      piece(group, new CylinderGeometry(0.14, 0.12, 0.23, 10), green, 0, -0.05, 0.03);
      piece(group, new CylinderGeometry(0.035, 0.045, 0.27, 7), green, 0, 0.01, 0.23, Math.PI / 2.8);
      piece(group, new TorusGeometry(0.1, 0.018, 5, 12), metal, 0, 0.12, -0.01);
    } else {
      const length = name === 'hammer' ? 0.48 : 0.83;
      piece(group, new CylinderGeometry(0.022, 0.025, length, 7), wood, 0, length * 0.24, 0);
      if (name === 'hoe') piece(group, new BoxGeometry(0.25, 0.035, 0.14), metal, 0, length * 0.72, 0.045);
      if (name === 'axe') piece(group, new BoxGeometry(0.25, 0.19, 0.055), metal, 0.09, length * 0.67, 0);
      if (name === 'hammer') piece(group, new BoxGeometry(0.27, 0.13, 0.13), metal, 0, length * 0.7, 0);
    }
  }
  return { mount, show(name) { for (const [id, group] of variants) group.visible = id === name; } };
}
