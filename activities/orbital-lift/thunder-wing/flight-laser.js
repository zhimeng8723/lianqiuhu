const laserResources = new WeakMap();

function sharedGeometry(THREE) {
  let resources = laserResources.get(THREE);
  if (!resources) {
    resources = {
      // Local +Y starts at the emitter and ends at the unit-length beam tip.
      beam:new THREE.CylinderGeometry(1, 1, 1, 12, 1, true).translate(0, .5, 0),
      flare:new THREE.SphereGeometry(1, 12, 8),
      ring:new THREE.TorusGeometry(1, .055, 4, 24).rotateX(Math.PI / 2),
    };
    laserResources.set(THREE, resources);
  }
  return resources;
}

const vertexShader = `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewDirection;
  void main() {
    vUv = uv;
    vec4 viewPosition = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vViewDirection = -viewPosition.xyz;
    gl_Position = projectionMatrix * viewPosition;
  }
`;

const fragmentShader = `
  uniform float uTime;
  uniform float uActive;
  uniform float uProgress;
  uniform float uLength;
  uniform float uLayer;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewDirection;
  void main() {
    float facing = abs(dot(normalize(vNormal), normalize(vViewDirection)));
    float pulse = 0.88 + 0.12 * sin(uTime * 18.0);
    // Cylinder UV.y decreases from the emitter toward the tip.
    float along = 1.0 - vUv.y;
    float flow = 0.5 + 0.5 * sin(along * uLength * 0.8 - uTime * 25.0);
    vec3 color = vec3(1.0, 0.10, 0.07);
    float alpha = 0.0;
    if (uActive < 0.5) {
      // World-sized moving dashes make the warning distinct from live damage.
      float dash = fract(along * uLength * 0.18 - uTime * 0.65);
      float dashed = smoothstep(0.08, 0.14, dash) * (1.0 - smoothstep(0.62, 0.70, dash));
      color = vec3(1.0, 0.43, 0.06);
      alpha = dashed * (0.35 + 0.25 * uProgress) * pulse;
      if (uLayer > 2.5) alpha = (0.25 + 0.35 * uProgress) * pulse;
    } else if (uLayer < 0.5) {
      // Coral energy coils travel over a red sheath, leaving the color visible.
      float coil = pow(0.5 + 0.5 * sin(vUv.x * 18.84956 + along * uLength * 0.7 - uTime * 22.0), 5.0);
      color = mix(vec3(1.0, 0.035, 0.035), vec3(1.0, 0.34, 0.12), coil);
      alpha = (0.22 + 0.28 * coil + 0.12 * flow) * pow(facing, 0.55) * pulse;
    } else if (uLayer < 1.5) {
      color = mix(vec3(1.0, 0.42, 0.13), vec3(1.0, 0.86, 0.50), flow * 0.7);
      alpha = (0.56 + 0.16 * flow) * pow(facing, 0.4) * pulse;
    } else if (uLayer < 2.5) {
      color = vec3(1.0, 0.05, 0.025);
      alpha = (0.11 + 0.04 * flow) * pow(facing, 2.0) * pulse;
    } else if (uLayer < 3.5) {
      color = mix(vec3(1.0, 0.14, 0.035), vec3(1.0, 0.65, 0.20), facing);
      alpha = pow(facing, 2.3) * 0.62 * pulse;
    } else {
      color = vec3(1.0, 0.22 + 0.2 * flow, 0.045);
      alpha = (0.32 + 0.25 * flow) * pulse;
    }
    gl_FragColor = vec4(color, alpha);
  }
`;

/**
 * Reusable laser effect, with six small draws while firing and three in warning.
 * Attach root once and control its visibility externally. update() takes world
 * origin/direction, length and the damage radius; only the visual halo exceeds
 * that radius. phase is 'warning' or 'active'; progress is charge progress 0..1.
 */
export function createBossLaserVisual(THREE) {
  const resources = sharedGeometry(THREE);
  const root = new THREE.Group();
  root.name = 'boss-laser';
  root.visible = false;
  const uniforms = {
    uTime:{value:0}, uActive:{value:0}, uProgress:{value:0}, uLength:{value:1},
  };
  const materials = [];
  const makeMesh = (geometry, layer, name) => {
    const material = new THREE.ShaderMaterial({
      uniforms:{...uniforms, uLayer:{value:layer}}, vertexShader, fragmentShader,
      transparent:true, blending:THREE.AdditiveBlending, depthWrite:false,
      // The player can view an aimed beam from inside its halo. A single
      // double-sided draw keeps it visible there without doubling draw calls.
      side:THREE.DoubleSide, forceSinglePass:true, toneMapped:false,
    });
    materials.push(material);
    const mesh = new THREE.Mesh(geometry, material);
    mesh.name = name;
    root.add(mesh);
    return mesh;
  };
  const sheath = makeMesh(resources.beam, 0, 'laser-energy-sheath');
  const core = makeMesh(resources.beam, 1, 'laser-hot-core');
  const halo = makeMesh(resources.beam, 2, 'laser-glow-envelope');
  const flare = makeMesh(resources.flare, 3, 'laser-emitter-flare');
  const innerRing = makeMesh(resources.ring, 4, 'laser-emitter-inner-ring');
  const outerRing = makeMesh(resources.ring, 4, 'laser-emitter-outer-ring');
  const localAxis = new THREE.Vector3(0, 1, 0);
  const heading = new THREE.Vector3();

  function update({origin, direction, length, radius, phase='warning', time=0, progress=0}) {
    const beamLength = Number.isFinite(length) ? Math.max(.001, length) : 1;
    const beamRadius = Number.isFinite(radius) ? Math.max(.001, radius) : 1;
    const animationTime = Number.isFinite(time) ? time : 0;
    const active = phase === 'active';
    root.position.copy(origin);
    heading.copy(direction);
    if (heading.lengthSq() < .00000001) heading.set(0, 0, 1);
    heading.normalize();
    root.quaternion.setFromUnitVectors(localAxis, heading);
    uniforms.uTime.value = animationTime;
    uniforms.uActive.value = active ? 1 : 0;
    uniforms.uProgress.value = Number.isFinite(progress) ? Math.max(0, Math.min(1, progress)) : 0;
    uniforms.uLength.value = beamLength;

    const flicker = active ? 1 + .025 * Math.sin(animationTime * 27) : 1;
    const width = beamRadius * (active ? .975 + .025 * Math.sin(animationTime * 27) : .12);
    sheath.scale.set(width, beamLength, width);
    core.scale.set(beamRadius * .3, beamLength, beamRadius * .3);
    halo.scale.set(beamRadius * 1.8 * flicker, beamLength, beamRadius * 1.8 * flicker);
    core.visible = active;
    halo.visible = active;
    flare.visible = active;
    const emitterRadius = beamRadius * (active ? 1.5 : .6 + uniforms.uProgress.value * .25);
    flare.scale.set(emitterRadius, emitterRadius * .7, emitterRadius);
    const ringPulse = 1 + .08 * Math.sin(animationTime * 9);
    innerRing.scale.setScalar(emitterRadius * ringPulse);
    outerRing.scale.setScalar(emitterRadius * (active ? 1.5 : 1.3) / ringPulse);
    innerRing.position.y = beamRadius * .18;
    outerRing.position.y = beamRadius * (active ? .55 : .1);
    innerRing.rotation.y = animationTime * 2.5;
    outerRing.rotation.y = -animationTime * 1.6;
  }

  return {
    root, update,
    // Geometry is shared by the pool; only per-beam animation materials belong
    // to this effect. Releasing one laser must not invalidate other beams.
    dispose() {
      root.visible = false;
      for (const material of materials) material.dispose();
    },
  };
}
