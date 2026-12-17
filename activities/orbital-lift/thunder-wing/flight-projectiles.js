const missileResources = new WeakMap();
const TRAIL_POINTS = 28;
const TRAIL_LIFETIME = .18;

function sharedResources(THREE) {
  let resources = missileResources.get(THREE);
  if (resources) return resources;

  // Bake the painted metal body, nose, nozzle and four fins into one draw call.
  const parts = [];
  const addPart = (geometry, color) => parts.push({geometry, color:new THREE.Color(color)});
  addPart(new THREE.CylinderGeometry(.4, .43, 2.6, 12).rotateX(-Math.PI / 2), 0xe8edf5);
  addPart(new THREE.ConeGeometry(.43, .9, 12).rotateX(-Math.PI / 2).translate(0, 0, -1.65), 0xff682c);
  addPart(new THREE.CylinderGeometry(.438, .438, .16, 12).rotateX(-Math.PI / 2).translate(0, 0, -.8), 0x233f61);
  addPart(new THREE.TorusGeometry(.34, .075, 4, 12).translate(0, 0, 1.31), 0x273447);
  for (let i = 0; i < 4; i++) {
    const fin = new THREE.BufferGeometry();
    fin.setAttribute('position', new THREE.Float32BufferAttribute([
      .35, -.035, .46, 1.12, -.035, 1.34, .35, -.035, 1.29,
      .35, .035, 1.29, 1.12, .035, 1.34, .35, .035, .46,
      .35, -.035, .46, .35, .035, .46, 1.12, .035, 1.34,
      .35, -.035, .46, 1.12, .035, 1.34, 1.12, -.035, 1.34,
      .35, -.035, 1.29, 1.12, -.035, 1.34, 1.12, .035, 1.34,
      .35, -.035, 1.29, 1.12, .035, 1.34, .35, .035, 1.29,
    ], 3));
    fin.computeVertexNormals();
    fin.rotateZ(i * Math.PI / 2);
    addPart(fin, 0x45617c);
  }
  let vertexCount = 0;
  for (const part of parts) {
    if (part.geometry.index) {
      const original = part.geometry;
      part.geometry = original.toNonIndexed();
      original.dispose();
    }
    vertexCount += part.geometry.attributes.position.count;
  }
  const positions = new Float32Array(vertexCount * 3);
  const normals = new Float32Array(vertexCount * 3);
  const colors = new Float32Array(vertexCount * 3);
  let offset = 0;
  for (const {geometry, color} of parts) {
    const count = geometry.attributes.position.count;
    positions.set(geometry.attributes.position.array, offset * 3);
    normals.set(geometry.attributes.normal.array, offset * 3);
    for (let i = offset; i < offset + count; i++) {
      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;
    }
    offset += count;
    geometry.dispose();
  }
  const airframe = new THREE.BufferGeometry();
  airframe.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  airframe.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  airframe.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  airframe.computeBoundingSphere();
  const additive = {transparent:true, blending:THREE.AdditiveBlending, depthWrite:false, toneMapped:false};
  resources = {
    airframe,
    flame:new THREE.ConeGeometry(1, 1, 10).rotateX(Math.PI / 2).translate(0, 0, .5),
    halo:new THREE.SphereGeometry(1, 10, 6),
    metal:new THREE.MeshStandardMaterial({vertexColors:true, roughness:.34, metalness:.6}),
    outerFlame:new THREE.MeshBasicMaterial({...additive, color:0xff6d20, opacity:.55}),
    coreFlame:new THREE.MeshBasicMaterial({...additive, color:0xfff2bd, opacity:.9}),
    exhaustHalo:new THREE.MeshBasicMaterial({...additive, color:0xff9b43, opacity:.24}),
    trail:new THREE.MeshBasicMaterial({...additive, vertexColors:true, side:THREE.DoubleSide}),
  };
  missileResources.set(THREE, resources);
  return resources;
}

/**
 * Pooled missile visuals. Add `mesh` to the scene once; reset on each launch and
 * update after the projectile position has advanced. Keep the root unrotated:
 * the airframe turns independently while its tail retains its world-space path.
 * Resources are shared per THREE namespace; dispose() releases only this tail.
 */
export function createMissileVisual(THREE) {
  const resources = sharedResources(THREE);
  const mesh = new THREE.Group();
  mesh.name = 'homing-missile';
  mesh.visible = false;
  const airframe = new THREE.Group();
  airframe.name = 'missile-airframe';
  airframe.add(new THREE.Mesh(resources.airframe, resources.metal));
  mesh.add(airframe);
  const exhaust = new THREE.Group();
  exhaust.position.z = 1.31;
  airframe.add(exhaust);
  const outerFlame = new THREE.Mesh(resources.flame, resources.outerFlame);
  outerFlame.scale.set(.5, .5, 3.6);
  const coreFlame = new THREE.Mesh(resources.flame, resources.coreFlame);
  coreFlame.scale.set(.25, .25, 2.6);
  const halo = new THREE.Mesh(resources.halo, resources.exhaustHalo);
  halo.position.z = .22;
  halo.scale.set(.67, .67, .95);
  exhaust.add(outerFlame, coreFlame, halo);

  // Two crossed, continuous ribbons keep the wake thick on WebGL renderers
  // without depending on platform-specific wide-line support.
  const positions = new Float32Array(TRAIL_POINTS * 4 * 3);
  const colors = new Float32Array(TRAIL_POINTS * 4 * 4);
  const indices = new Uint16Array((TRAIL_POINTS - 1) * 12);
  for (let i = 0; i < TRAIL_POINTS - 1; i++) {
    const a = i * 4, b = a + 4, offset = i * 12;
    indices.set([a, b, a + 1, a + 1, b, b + 1, a + 2, b + 2, a + 3, a + 3, b + 2, b + 3], offset);
  }
  const trailGeometry = new THREE.BufferGeometry();
  const positionAttribute = new THREE.BufferAttribute(positions, 3).setUsage(THREE.DynamicDrawUsage);
  const colorAttribute = new THREE.BufferAttribute(colors, 4).setUsage(THREE.DynamicDrawUsage);
  trailGeometry.setAttribute('position', positionAttribute);
  trailGeometry.setAttribute('color', colorAttribute);
  trailGeometry.setIndex(new THREE.BufferAttribute(indices, 1));
  trailGeometry.setDrawRange(0, 0);
  const trail = new THREE.Mesh(trailGeometry, resources.trail);
  trail.name = 'missile-wake';
  trail.frustumCulled = false;
  mesh.add(trail);

  const history = new Float32Array(TRAIL_POINTS * 3);
  const times = new Float32Array(TRAIL_POINTS);
  const noseAxis = new THREE.Vector3(0, 0, -1);
  const up = new THREE.Vector3(0, 1, 0);
  const side = new THREE.Vector3(1, 0, 0);
  const heading = new THREE.Vector3();
  const tailPosition = new THREE.Vector3();
  const tangent = new THREE.Vector3();
  const normal = new THREE.Vector3();
  const binormal = new THREE.Vector3();
  let head = -1, count = 0;

  function orient(position, direction) {
    mesh.position.copy(position);
    mesh.quaternion.identity();
    heading.copy(direction);
    if (heading.lengthSq() < .000001) heading.copy(noseAxis);
    else heading.normalize();
    airframe.quaternion.setFromUnitVectors(noseAxis, heading);
    // Geometry contains world positions; compensate only the root translation.
    trail.position.copy(position).negate();
    tailPosition.copy(position).addScaledVector(heading, -1.55);
  }
  function record(age) {
    head = (head + 1) % TRAIL_POINTS;
    count = Math.min(count + 1, TRAIL_POINTS);
    const offset = head * 3;
    history[offset] = tailPosition.x;
    history[offset + 1] = tailPosition.y;
    history[offset + 2] = tailPosition.z;
    times[head] = age;
  }
  function drawTrail(age) {
    for (let i = 0; i < count; i++) {
      const current = (head - i + TRAIL_POINTS) % TRAIL_POINTS;
      const offset = current * 3;
      const next = (head - Math.min(i + 1, count - 1) + TRAIL_POINTS) % TRAIL_POINTS;
      const previous = (head - Math.max(0, i - 1) + TRAIL_POINTS) % TRAIL_POINTS;
      tangent.set(history[previous * 3] - history[next * 3], history[previous * 3 + 1] - history[next * 3 + 1], history[previous * 3 + 2] - history[next * 3 + 2]);
      if (tangent.lengthSq() < .000001) tangent.copy(heading);
      else tangent.normalize();
      normal.crossVectors(tangent, Math.abs(tangent.y) > .9 ? side : up).normalize();
      binormal.crossVectors(tangent, normal).normalize();
      const fade = Math.max(0, 1 - Math.max(0, age - times[current]) / TRAIL_LIFETIME);
      const width = .06 + fade * .18;
      for (let vertex = 0; vertex < 4; vertex++) {
        const axis = vertex < 2 ? normal : binormal;
        const signedWidth = vertex % 2 === 0 ? width : -width;
        const output = (i * 4 + vertex) * 3;
        positions[output] = history[offset] + axis.x * signedWidth;
        positions[output + 1] = history[offset + 1] + axis.y * signedWidth;
        positions[output + 2] = history[offset + 2] + axis.z * signedWidth;
        const color = (i * 4 + vertex) * 4;
        colors[color] = 1;
        colors[color + 1] = .3 + fade * .42;
        colors[color + 2] = .06 + fade * .18;
        colors[color + 3] = fade * fade * .68;
      }
    }
    positionAttribute.needsUpdate = true;
    colorAttribute.needsUpdate = true;
    trailGeometry.setDrawRange(0, Math.max(0, count - 1) * 12);
  }
  function reset(position, direction) {
    head = -1;
    count = 0;
    orient(position, direction);
    record(0);
    drawTrail(0);
    exhaust.scale.set(1, 1, 1);
    mesh.visible = true;
  }
  function update(position, direction, age, dt, driftZ = 0) {
    // Combat advances the scenery toward the camera instead of translating
    // the player through space. Old wake samples must share that same drift.
    if (driftZ) {
      for (let i = 0; i < count; i++) {
        const sample = ((head - i + TRAIL_POINTS) % TRAIL_POINTS) * 3;
        history[sample + 2] += driftZ;
      }
    }
    orient(position, direction);
    if (dt > 0) record(age);
    drawTrail(age);
    const pulse = Math.sin(age * 67) * .13 + Math.sin(age * 113) * .05;
    exhaust.scale.set(1 - pulse * .4, 1 - pulse * .4, 1 + pulse);
  }
  // Optional for a real origin rebase: shift all stored world-space samples by
  // the same offset used for the scene, then call update with the new position.
  function translateTrail(offset) {
    for (let i = 0; i < count; i++) {
      const sample = ((head - i + TRAIL_POINTS) % TRAIL_POINTS) * 3;
      history[sample] += offset.x;
      history[sample + 1] += offset.y;
      history[sample + 2] += offset.z;
    }
  }
  return {
    mesh, reset, update, translateTrail,
    setVisible(visible) {mesh.visible = Boolean(visible);},
    dispose() {mesh.visible = false; trailGeometry.dispose();},
  };
}
