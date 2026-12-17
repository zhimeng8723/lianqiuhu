// Local +X points south and -Z points east along the A7–A4 avenue.
export const origin = { x: (1220 - 900) * .86, z: (390 - 580) * .86 };
let floors, bounds, stride;
export function installTerrain(manifest, bytes) {
  bounds = manifest.bounds;
  stride = bounds.maxX - bounds.minX + 1;
  const count = stride * (bounds.maxZ - bounds.minZ + 1);
  floors = new Int16Array(bytes, 0, count);
  return count * 2;
}
export function districtHeight(x, z) {
  const wx = origin.x - z, wz = origin.z + x;
  const ix = Math.floor(wx), iz = Math.floor(wz);
  const offset = (iz - bounds.minZ) * stride + ix - bounds.minX;
  const tx = wx - ix, tz = wz - iz;
  const north = floors[offset] * (1 - tx) + floors[offset + 1] * tx;
  const south = floors[offset + stride] * (1 - tx) + floors[offset + stride + 1] * tx;
  // The avenue paving and the playable perimeter sit just above the terrain mesh.
  return (north * (1 - tz) + south * tz) / 100 + .22;
}
