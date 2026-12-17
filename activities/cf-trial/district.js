import { ShapeUtils, Vector2 } from '../monster-rise/assets/three.module.js';
import { insidePolygon } from './map.js';

const STRIDE = 10;

function bounds(points) {
  const xs = points.map(p => p[0]), zs = points.map(p => p[1]);
  return [Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)];
}

function overlaps([left, top, right, bottom], [x0, z0, x1, z1]) {
  return left <= x1 && top <= z1 && right >= x0 && bottom >= z0;
}

function turn(a, b, x, z) {
  return (b[0] - a[0]) * (z - a[1]) - (b[1] - a[1]) * (x - a[0]);
}

function clipTriangle(vertices, clips, box, out) {
  for (const { points, box: clipBox, sign } of clips) {
    if (!overlaps(box, clipBox)) continue;
    let polygon = vertices;
    for (let i = 0; i < 3 && polygon.length; i++) {
      const a = points[i], b = points[(i + 1) % 3];
      const sliced = [];
      let previous = polygon.at(-1), d0 = sign * turn(a, b, previous[0], previous[2]);
      for (const p of polygon) {
        const d1 = sign * turn(a, b, p[0], p[2]);
        if ((d0 < 0) !== (d1 < 0)) {
          const t = d0 / (d0 - d1);
          sliced.push(previous.map((n, k) => n + (p[k] - n) * t));
        }
        if (d1 >= 0) sliced.push(p);
        previous = p;
        d0 = d1;
      }
      polygon = sliced;
    }
    for (let i = 1; i + 1 < polygon.length; i++) out.push(...polygon[0], ...polygon[i], ...polygon[i + 1]);
  }
}

function meshBounds(data, start = 0) {
  const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
  for (let i = start; i < data.length; i += STRIDE) {
    for (let axis = 0; axis < 3; axis++) {
      min[axis] = Math.min(min[axis], data[i + axis]);
      max[axis] = Math.max(max[axis], data[i + axis]);
    }
  }
  return { min, max, center: min.map((n, i) => (n + max[i]) / 2) };
}

// Retain the native mesh layout, colors, normals and material IDs. Only faces at the district edge need clipping.
export function cropDistrict(source, boundary) {
  const edges = boundary.map((p, i) => bounds([p, boundary[(i + 1) % boundary.length]]));
  const clips = ShapeUtils.triangulateShape(boundary.map(p => new Vector2(...p)), []).map(indices => {
    const points = indices.map(i => boundary[i]);
    return { points, box: bounds(points), sign: Math.sign(turn(points[0], points[1], ...points[2])) };
  });
  const crossesEdge = box => edges.some(edge => overlaps(edge, box));
  const contains = (x, z) => insidePolygon(x, z, boundary);

  function cropCell({ data, min, max, baseCount, key }) {
    if (!crossesEdge([min[0], min[2], max[0], max[2]])) {
      if (!contains(data[0], data[2])) return [];
      return [{ key, data, baseCount, ...meshBounds(data),
        detailBounds: baseCount * STRIDE < data.length ? meshBounds(data, baseCount * STRIDE) : undefined }];
    }

    const positions = [];
    let croppedBase = 0;
    for (let i = 0; i < data.length; i += STRIDE * 3) {
      const end = i + STRIDE * 3;
      const x0 = data[i], x1 = data[i + STRIDE], x2 = data[i + 2 * STRIDE];
      const z0 = data[i + 2], z1 = data[i + STRIDE + 2], z2 = data[i + 2 * STRIDE + 2];
      const box = [Math.min(x0, x1, x2), Math.min(z0, z1, z2), Math.max(x0, x1, x2), Math.max(z0, z1, z2)];
      if (crossesEdge(box)) {
        const vertices = [i, i + STRIDE, i + 2 * STRIDE].map(start => data.subarray(start, start + STRIDE));
        clipTriangle(vertices, clips, box, positions);
      } else if (contains(x0, z0)) {
        positions.push(...data.subarray(i, end));
      }
      if (end === baseCount * STRIDE) croppedBase = positions.length;
    }
    if (!positions.length) return [];
    const packed = new Float32Array(positions);
    return [{ key, data: packed, baseCount: croppedBase / STRIDE, ...meshBounds(packed),
      detailBounds: croppedBase < packed.length ? meshBounds(packed, croppedBase) : undefined }];
  }

  const canopy = source.canopy.flatMap(cell => cropCell({ ...cell, baseCount: cell.data.length / STRIDE }));
  const farByKey = new Map(source.distantCanopy.flatMap(cell => cropCell({ ...cell, baseCount: cell.data.length / STRIDE })).map(cell => [cell.key, cell]));
  return {
    solid: source.solid.flatMap(cropCell),
    canopy,
    distantCanopy: canopy.map(cell => farByKey.get(cell.key) ?? cell),
    plants: source.plants.filter(({ pose }) => contains(pose[0], pose[2])),
  };
}
