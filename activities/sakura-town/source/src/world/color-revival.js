import { Color, Vector3 } from 'three';
import { LAMPS, PLANET_RADIUS } from '../game/config.js';
import { dir } from '../sphere.js';

// The spherical paper-to-color wave follows Yarn Planet's MIT-licensed revival
// approach (Maker Jackie, 2026); retain the notice in licenses/yarn-planet.txt.
// Each lantern reveals the painted scenery inside its expanding patch of paper.
const RADII = { tutorial: 7, 'river-1': 9, 'river-2': 11, 'market-1': 9, 'market-2': 10, 'garden-1': 9, 'garden-2': 10, shrine: Math.PI * PLANET_RADIUS + 2 };
const COUNT = LAMPS.length, SOFT = .85, GLOW_FADE = .95;
const baseMaterials = new WeakMap();
const clamp01 = value => Math.max(0, Math.min(1, value));
const smooth = (a, b, value) => { const x = clamp01((value - a) / (b - a)); return x * x * (3 - 2 * x); };
const fract = value => value - Math.floor(value);
const hash = (x, y, z) => fract(Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453);
function noise(x, y, z) {
  const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z);
  const ux = smooth(0, 1, fract(x)), uy = smooth(0, 1, fract(y)), uz = smooth(0, 1, fract(z));
  const mix = (a, b, t) => a + (b - a) * t;
  return mix(mix(mix(hash(ix, iy, iz), hash(ix + 1, iy, iz), ux), mix(hash(ix, iy + 1, iz), hash(ix + 1, iy + 1, iz), ux), uy),
    mix(mix(hash(ix, iy, iz + 1), hash(ix + 1, iy, iz + 1), ux), mix(hash(ix, iy + 1, iz + 1), hash(ix + 1, iy + 1, iz + 1), ux), uy), uz);
}
const spread = region => region.radius * smooth(0, 1, region.amount);

const vertexDeclarations = 'varying vec3 vColorRevivalWorldPosition;\n';
const worldPosition = /* glsl */ `
  vec4 colorRevivalPosition = vec4( transformed, 1.0 );
  #ifdef USE_BATCHING
    colorRevivalPosition = batchingMatrix * colorRevivalPosition;
  #endif
  #ifdef USE_INSTANCING
    colorRevivalPosition = instanceMatrix * colorRevivalPosition;
  #endif
  vColorRevivalWorldPosition = ( modelMatrix * colorRevivalPosition ).xyz;
`;
const fragmentDeclarations = /* glsl */ `
  varying vec3 vColorRevivalWorldPosition;
  uniform vec3 uColorRevivalCenter[${COUNT}];
  uniform float uColorRevivalRadius[${COUNT}];
  uniform float uColorRevivalGlow[${COUNT}];
  uniform float uColorRevivalOuterCos[${COUNT}];
  uniform float uColorRevivalInnerCos[${COUNT}];
  uniform float uColorRevivalPlanetRadius;
  uniform vec3 uColorRevivalPaper;
  uniform vec3 uColorRevivalFringe;
  uniform float uColorRevivalTitlePreview;
  uniform float uColorRevivalSplitX;
  uniform float uColorRevivalViewportWidth;
  float colorRevivalHash(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
  float colorRevivalNoise(vec3 p) {
    vec3 cell = floor(p), u = fract(p); u = u * u * (3.0 - 2.0 * u);
    return mix(mix(mix(colorRevivalHash(cell), colorRevivalHash(cell + vec3(1,0,0)), u.x),
      mix(colorRevivalHash(cell + vec3(0,1,0)), colorRevivalHash(cell + vec3(1,1,0)), u.x), u.y),
      mix(mix(colorRevivalHash(cell + vec3(0,0,1)), colorRevivalHash(cell + vec3(1,0,1)), u.x),
      mix(colorRevivalHash(cell + vec3(0,1,1)), colorRevivalHash(cell + vec3(1,1,1)), u.x), u.y), u.z);
  }
  vec2 colorRevivalAt(vec3 position) {
    vec3 normal = normalize(position), q = normal * uColorRevivalPlanetRadius;
    float warp = 0.0, amount = 0.0, fringe = 0.0;
    bool warped = false;
    for (int i = 0; i < ${COUNT}; i++) {
      float radius = uColorRevivalRadius[i];
      if (radius <= 0.0) continue;
      float cosine = clamp(dot(normal, uColorRevivalCenter[i]), -1.0, 1.0);
      // Most fragments are settled inside a wave or well outside one. Only
      // its narrow moving boundary pays for acos and watercolor noise.
      if (cosine < uColorRevivalOuterCos[i]) continue;
      if (cosine >= uColorRevivalInnerCos[i]) { amount = 1.0; continue; }
      if (!warped) {
        warp = (colorRevivalNoise(q * .55 + 3.1) - .5) * .9
          + (colorRevivalNoise(q * 1.6 + 7.3) - .5) * .28;
        warped = true;
      }
      float surfaceDistance = acos(cosine) * uColorRevivalPlanetRadius;
      float edge = radius - surfaceDistance + warp * smoothstep(0.0, 1.5, radius);
      amount = max(amount, smoothstep(0.0, ${SOFT.toFixed(2)}, edge));
      float band = smoothstep(-.12, .17, edge) * (1.0 - smoothstep(.25, 1.1, edge));
      fringe = max(fringe, band * uColorRevivalGlow[i]);
    }
    return vec2(amount, fringe);
  }
`;
const fragmentMix = /* glsl */ `
  vec2 colorRevivalLife = colorRevivalAt(vColorRevivalWorldPosition);
  // The menu boundary lives in screen space, so the rotating camera carries
  // the same buildings through paper and color without rotating the divide.
  if (uColorRevivalTitlePreview > .5) {
    float screenX = gl_FragCoord.x / uColorRevivalViewportWidth;
    // Blend across 20% of the viewport for a gradual paper-to-color wash.
    float feather = .10;
    colorRevivalLife = vec2(smoothstep(uColorRevivalSplitX - feather,
      uColorRevivalSplitX + feather, screenX), 0.0);
  }
  if (colorRevivalLife.x < .999) {
    float colorRevivalLuma = max(dot(outgoingLight, vec3(.2126, .7152, .0722)), 0.0);
    float colorRevivalShade = 1.0 - smoothstep(.12, .65, colorRevivalLuma);
    vec3 colorRevivalSketch = uColorRevivalPaper * clamp(.62 + .42 * sqrt(colorRevivalLuma), .62, 1.08);
    colorRevivalSketch = mix(colorRevivalSketch, vec3(.10, .105, .12), (1.0 - smoothstep(.015, .09, colorRevivalLuma)) * .72);
    float colorRevivalPhase = dot(vColorRevivalWorldPosition, vec3(.76, .34, .55)) * 11.0;
    float colorRevivalWidth = fwidth(colorRevivalPhase);
    float colorRevivalAA = clamp(colorRevivalWidth * .65, .025, .3);
    float colorRevivalStroke = 1.0 - smoothstep(.08 - colorRevivalAA, .08 + colorRevivalAA, abs(fract(colorRevivalPhase) - .5));
    colorRevivalStroke = mix(.14, colorRevivalStroke, 1.0 - smoothstep(.2, .7, colorRevivalWidth));
    colorRevivalSketch *= 1.0 - colorRevivalStroke * colorRevivalShade * .16;
    colorRevivalSketch *= .985 + .03 * colorRevivalNoise(vColorRevivalWorldPosition * .65);
    outgoingLight = mix(colorRevivalSketch, outgoingLight, colorRevivalLife.x);
  }
  outgoingLight = mix(outgoingLight, uColorRevivalFringe, colorRevivalLife.y * .30)
    + uColorRevivalFringe * colorRevivalLife.y * .07;
`;

/** One controller owns its cloned materials and shared uniforms. No meshes,
 * textures or draw calls are added; a merged mesh can be half paper, half color. */
export function createColorRevival() {
  const regions = LAMPS.map(lamp => ({ id: lamp.id, center: dir(lamp.lat, lamp.lon), radius: RADII[lamp.id], duration: lamp.id === 'shrine' ? 6 : 2.8, amount: 0, elapsed: 0, wanted: false, glow: 0 }));
  const materialCache = new Map(), owned = new WeakSet();
  const uniforms = {
    uColorRevivalCenter: { value: regions.map(region => region.center) },
    uColorRevivalRadius: { value: new Float32Array(COUNT) },
    uColorRevivalGlow: { value: new Float32Array(COUNT) },
    uColorRevivalOuterCos: { value: new Float32Array(COUNT) },
    uColorRevivalInnerCos: { value: new Float32Array(COUNT) },
    uColorRevivalPlanetRadius: { value: PLANET_RADIUS },
    // Balance the warm festival grade so the unlit street reads as white paper.
    uColorRevivalPaper: { value: new Color(0xe4eafa) },
    uColorRevivalFringe: { value: new Color(0xffdda0) },
    uColorRevivalTitlePreview: { value: 0 },
    uColorRevivalSplitX: { value: .5 },
    uColorRevivalViewportWidth: { value: 1 },
  };
  function writeUniforms() {
    regions.forEach((region, index) => {
      const radius = spread(region);
      uniforms.uColorRevivalRadius.value[index] = radius;
      uniforms.uColorRevivalGlow.value[index] = region.glow;
      // Noise displacement is bounded by .59 units; these limits include
      // its whole feather/fringe and preserve the exact result between them.
      uniforms.uColorRevivalOuterCos.value[index] = Math.cos(Math.min(Math.PI, (radius + .75) / PLANET_RADIUS));
      uniforms.uColorRevivalInnerCos.value[index] = radius > 1.8 ? Math.cos(Math.min(Math.PI, (radius - 1.8) / PLANET_RADIUS)) : 1.01;
    });
  }
  function cloneMaterial(material) {
    if (owned.has(material)) return material;
    const source = baseMaterials.get(material) || material;
    if (materialCache.has(source)) return materialCache.get(source);
    const clone = source.clone(), previousHook = source.onBeforeCompile;
    const previousKey = source.customProgramCacheKey.call(source);
    clone.onBeforeCompile = function (shader, renderer) {
      previousHook.call(this, shader, renderer);
      // Preserve unsupported custom shaders rather than replacing their output.
      if (!shader.vertexShader.includes('#include <project_vertex>') || !shader.fragmentShader.includes('#include <opaque_fragment>')) return;
      Object.assign(shader.uniforms, uniforms);
      shader.vertexShader = vertexDeclarations + shader.vertexShader.replace('#include <project_vertex>', `${worldPosition}\n#include <project_vertex>`);
      shader.fragmentShader = fragmentDeclarations + shader.fragmentShader.replace('#include <opaque_fragment>', `${fragmentMix}\n#include <opaque_fragment>`);
    };
    clone.customProgramCacheKey = () => `${previousKey}|sakura-color-revival-v2`;
    clone.userData.colorRevival = true;
    materialCache.set(source, clone); owned.add(clone); baseMaterials.set(clone, source);
    return clone;
  }
  return {
    setTitlePreview(enabled, splitX = .5, viewportWidth = 1) {
      uniforms.uColorRevivalTitlePreview.value = enabled ? 1 : 0;
      uniforms.uColorRevivalSplitX.value = Number.isFinite(splitX) ? clamp01(splitX) : .5;
      uniforms.uColorRevivalViewportWidth.value = Math.max(1, Number.isFinite(viewportWidth) ? viewportWidth : 1);
    },
    /** Returns source→clone mappings so callers can rebind dynamic color refs. */
    attach(root, { excludeMaterials = [], excludeObjects = [] } = {}) {
      const excludedMaterials = new Set(excludeMaterials), excludedObjects = new Set(excludeObjects), attached = new Map();
      function visit(object) {
        if (object.visible === false || excludedObjects.has(object)) return;
        if (object.isMesh) {
          const materials = Array.isArray(object.material) ? object.material : [object.material];
          const updated = materials.map(material => {
            const source = baseMaterials.get(material) || material;
            if (!material || material.visible === false || excludedMaterials.has(material) || excludedMaterials.has(source)) return material;
            const clone = cloneMaterial(material); attached.set(material, clone); attached.set(source, clone); return clone;
          });
          object.material = Array.isArray(object.material) ? updated : updated[0];
        }
        for (const child of object.children) visit(child);
      }
      visit(root); return attached;
    },
    sync(litIDs, { instant = false } = {}) {
      const lit = new Set(litIDs || []);
      for (const region of regions) {
        const wanted = lit.has(region.id);
        if (instant) {
          region.amount = wanted ? 1 : 0; region.elapsed = wanted ? region.duration + GLOW_FADE : 0; region.glow = 0;
        } else if (!wanted || !region.wanted) {
          region.amount = 0; region.elapsed = 0; region.glow = wanted ? 1 : 0;
        }
        region.wanted = wanted;
      }
      writeUniforms();
    },
    update(dt) {
      const step = Number.isFinite(dt) ? Math.max(0, dt) : 0;
      for (const region of regions) {
        if (!region.wanted) continue;
        region.elapsed += step; region.amount = clamp01(region.elapsed / region.duration);
        region.glow = region.elapsed < region.duration ? 1 : clamp01(1 - (region.elapsed - region.duration) / GLOW_FADE);
      }
      writeUniforms();
    },
    sample(value) {
      const normal = value?.isVector3 ? value.clone().normalize() : new Vector3().fromArray(value).normalize();
      const q = normal.clone().multiplyScalar(PLANET_RADIUS);
      const warp = (noise(q.x * .55 + 3.1, q.y * .55 + 3.1, q.z * .55 + 3.1) - .5) * .9
        + (noise(q.x * 1.6 + 7.3, q.y * 1.6 + 7.3, q.z * 1.6 + 7.3) - .5) * .28;
      let amount = 0, edge = 0;
      for (const region of regions) {
        const radius = spread(region); if (radius <= 0) continue;
        const distance = Math.acos(Math.max(-1, Math.min(1, normal.dot(region.center)))) * PLANET_RADIUS;
        const front = radius - distance + warp * smooth(0, 1.5, radius);
        amount = Math.max(amount, smooth(0, SOFT, front));
        edge = Math.max(edge, smooth(-.12, .17, front) * (1 - smooth(.25, 1.1, front)) * region.glow);
      }
      return { amount, edge };
    },
    snapshot() { return { titlePreview: {
      enabled: uniforms.uColorRevivalTitlePreview.value === 1,
      splitX: uniforms.uColorRevivalSplitX.value,
      viewportWidth: uniforms.uColorRevivalViewportWidth.value,
    }, regions: regions.map(({ id, amount, wanted, radius, duration }) => ({ id, amount, wanted, radius, duration })) }; },
  };
}
