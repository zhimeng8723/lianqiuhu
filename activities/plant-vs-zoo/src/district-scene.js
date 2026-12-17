import * as T from '../../monster-rise/assets/three.module.js';
import { readCampusData, decodeCampusMeshes } from '../../monster-rise/src/campus-data.js';
import { installTerrain, origin } from './district-terrain.js';

const geometries = new Map();
let trees;
export async function loadDistrict(signal) {
  const { manifest, bytes } = await readCampusData(signal);
  trees = manifest.trees.filter(([x,y,z]) => x > 120 && x < 475 && z > -285 && z < -30);
  const offset = installTerrain(manifest, bytes);
  decodeCampusMeshes(manifest, bytes, offset, geometries, key => {
    const [kind, a, b] = key.split('/');
    if (kind === 'tile') return +a >= 2 && +a <= 9 && +b >= -6 && +b <= -1;
    if (kind !== 'building') return false;
    const [x,z] = manifest.buildings[+a].center;
    return x > 120 && x < 475 && z > -285 && z < -30;
  });
}
// The shared bake stores foliage separately from opaque campus meshes.
function avenueTrees(allowed) {
  const locations = trees.filter(([x,y,z]) => allowed(z-origin.z,origin.x-x));
  const material = new T.MeshLambertMaterial({flatShading:true});
  const trunks = new T.InstancedMesh(new T.CylinderGeometry(.1,.16,1,5),material,locations.length);
  const crowns = new T.InstancedMesh(new T.IcosahedronGeometry(1,0),material,locations.length);
  const pose = new T.Object3D(), tint = new T.Color();
  locations.forEach(([x,y,z,h,kind],i) => {
    pose.position.set(x,y+h*.28,z); pose.scale.set(h*.26,h*.56,h*.26); pose.updateMatrix();
    trunks.setMatrixAt(i,pose.matrix); trunks.setColorAt(i,tint.set('#796b55'));
    pose.position.y = y+h*.7;
    pose.scale.set(h*(kind ? .31 : .16),h*.39,h*(kind ? .29 : .16)); pose.updateMatrix();
    crowns.setMatrixAt(i,pose.matrix); crowns.setColorAt(i,tint.set(kind ? '#779366' : '#526f57'));
  });
  return [trunks,crowns];
}
export function districtScenery(allowed = () => true) {
  const group = new T.Group();
  const material = new T.MeshBasicMaterial({vertexColors:true, side:T.DoubleSide, toneMapped:false});
  for (const geometry of geometries.values()) group.add(new T.Mesh(geometry, material));
  group.add(...avenueTrees(allowed));
  group.rotation.y = Math.PI / 2;
  group.position.set(-origin.z, 0, origin.x);
  return group;
}
