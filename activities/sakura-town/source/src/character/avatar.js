import { Box3, Group, LinearMipmapLinearFilter } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { VRMLoaderPlugin, VRMUtils } from '@pixiv/three-vrm';
import { createLocomotion } from './locomotion.js';
import { createTools } from './tools.js';

import { mediaBase } from '../park-media.js';
import { fetchAsset } from '../../../../packed-files.js';
const BASE = mediaBase.href;
const AVATARS = Object.freeze({
  '009': { file: 'G-009.vrm', height: 1.73 },
  '005': { file: 'G-005-03.vrm', height: 1.63 },
  '003': { file: 'G-003-01.vrm', height: 1.61 },
});
let packPromise;

export function inspectEmbeddedVrm(buffer) {
  const view = new DataView(buffer);
  if (view.byteLength < 20 || view.getUint32(0, true) !== 0x46546c67 || view.getUint32(4, true) !== 2
    || view.getUint32(8, true) !== view.byteLength || view.getUint32(16, true) !== 0x4e4f534a) {
    throw new Error('角色文件不是有效的 GLB 2.0。');
  }
  const length = view.getUint32(12, true);
  if (20 + length > view.byteLength) throw new Error('角色文件数据不完整。');
  const json = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 20, length)));
  if ([...(json.buffers ?? []), ...(json.images ?? [])].some((item) => item.uri)) throw new Error('角色文件必须内嵌全部模型与纹理。');
  if (!json.extensions?.VRM && !json.extensions?.VRMC_vrm) throw new Error('角色缺少 VRM 数据。');
  return json;
}

export function disposeAvatarObject(root) {
  const resources = new Set(), images = new Set();
  root.traverse((object) => {
    if (object.geometry) resources.add(object.geometry);
    if (object.skeleton) resources.add(object.skeleton);
    for (const material of Array.isArray(object.material) ? object.material : object.material ? [object.material] : []) {
      resources.add(material);
      for (const value of Object.values(material)) if (value?.isTexture) resources.add(value);
      for (const uniform of Object.values(material.uniforms ?? {})) {
        for (const value of Array.isArray(uniform.value) ? uniform.value : [uniform.value]) if (value?.isTexture) resources.add(value);
      }
    }
  });
  for (const resource of resources) if (resource.isTexture) images.add(resource.source?.data ?? resource.image);
  root.removeFromParent();
  for (const resource of resources) resource.dispose();
  for (const image of images) image?.close?.();
  root.clear();
}

export function createAvatarController(vrm, pack, avatar = '009', { textureAnisotropy = 1 } = {}) {
  const config = AVATARS[avatar];
  if (!config) throw new Error('未知角色。');
  let motion;
  const root = new Group(); root.name = 'player-avatar:' + avatar; root.userData.dynamic = true;
  try {
    VRMUtils.rotateVRM0(vrm);
    vrm.scene.updateMatrixWorld(true);
    const bounds = new Box3().setFromObject(vrm.scene);
    const nativeHeight = bounds.isEmpty() ? config.height : bounds.max.y - bounds.min.y;
    const scale = config.height / Math.max(0.5, nativeHeight);
    vrm.scene.scale.multiplyScalar(scale);
    vrm.scene.position.y = bounds.isEmpty() ? 0 : -bounds.min.y * scale;
    const textures = new Set();
    vrm.scene.traverse((object) => {
      if (!object.isMesh) return;
      const materials = Array.isArray(object.material) ? object.material : [object.material];
      object.frustumCulled = false;
      // Surface geometry casts the animated silhouette. Transparent face decals
      // and MToon outline shells should not introduce solid shapes in the map.
      object.castShadow = materials.some((material) => material && !material.isOutline && (!material.transparent || material.alphaTest > 0));
      for (const material of materials) {
        if (!material) continue;
        for (const value of Object.values(material)) if (value?.isTexture) textures.add(value);
        for (const uniform of Object.values(material.uniforms ?? {})) {
          for (const value of Array.isArray(uniform.value) ? uniform.value : [uniform.value]) if (value?.isTexture) textures.add(value);
        }
      }
    });
    for (const texture of textures) {
      // The source VRMs use linear-only samplers. Mipmaps are required by Three's
      // anisotropic filtering, and keep clothing/hair detail stable at an angle.
      texture.minFilter = LinearMipmapLinearFilter;
      texture.generateMipmaps = true;
      texture.anisotropy = Math.max(1, Math.min(8, Number(textureAnisotropy) || 1));
      texture.needsUpdate = true;
    }
    root.add(vrm.scene);
    let tools;
    motion = createLocomotion(vrm, pack, { onTool: (name) => tools?.show(name) });
    motion.update(0, 0); vrm.update(0);
    tools = createTools(vrm);
    let disposed = false, elapsed = 0;
    return {
      root, walkSpeed: motion.walkSpeed * scale, runSpeed: motion.runSpeed * scale,
      get busy() { return !disposed && motion.busy; },
      startWork(options) { return !disposed && motion.startWork(options); },
      cancelWork() { if (!disposed) motion.cancelWork(); },
      update(delta, speed = 0) {
        if (disposed) return;
        const dt = Math.max(0, Number.isFinite(delta) ? delta : 0);
        elapsed += dt;
        motion.update(dt, speed / scale);
        const blinkPhase = elapsed % 4.7;
        vrm.expressionManager?.setValue('blink', blinkPhase < 0.16 ? Math.sin(blinkPhase / 0.16 * Math.PI) : 0);
        vrm.update(Math.min(dt, 0.05));
      },
      dispose() {
        if (disposed) return;
        disposed = true; motion.dispose(); disposeAvatarObject(root);
      },
    };
  } catch (error) {
    motion?.dispose();
    if (!vrm.scene.parent) root.add(vrm.scene);
    disposeAvatarObject(root);
    throw error;
  }
}

async function readModel(response, onProgress) {
  const total = Number(response.headers.get('content-length'));
  if (!response.body || !total) { const buffer = await response.arrayBuffer(); onProgress?.(0.82); return buffer; }
  const reader = response.body.getReader();
  const chunks = []; let loaded = 0;
  for (;;) {
    const result = await reader.read();
    if (result.done) break;
    chunks.push(result.value); loaded += result.value.length;
    onProgress?.(Math.min(0.82, loaded / total * 0.82));
  }
  const combined = new Uint8Array(loaded); let offset = 0;
  for (const chunk of chunks) { combined.set(chunk, offset); offset += chunk.length; }
  return combined.buffer;
}

export async function loadAvatar({ scene, avatar = '009', onProgress, textureAnisotropy = 1 } = {}) {
  const config = AVATARS[avatar];
  if (!config) throw new Error('未知角色，请重新选择角色。');
  onProgress?.(0);
  let vrm;
  try {
    const response = await fetchAsset(BASE + 'models/unfallen/' + config.file);
    if (!response.ok) throw new Error('模型读取失败（' + response.status + '）。');
    const buffer = await readModel(response, onProgress);
    inspectEmbeddedVrm(buffer);
    const loader = new GLTFLoader(); loader.register((parser) => new VRMLoaderPlugin(parser));
    const gltf = await loader.parseAsync(buffer, '');
    vrm = gltf.userData.vrm;
    if (!vrm) { disposeAvatarObject(gltf.scene); throw new Error('模型缺少可用的人形骨骼。'); }
    onProgress?.(0.9);
    packPromise ??= fetch(BASE + 'animations/mixamo-locomotion.json')
      .then((result) => { if (!result.ok) throw new Error('角色动作读取失败。'); return result.json(); })
      .catch((error) => { packPromise = null; throw error; });
    const pack = await packPromise;
    const candidate = vrm;
    vrm = null;
    const result = createAvatarController(candidate, pack, avatar, { textureAnisotropy });
    scene?.add(result.root);
    onProgress?.(1);
    return result;
  } catch (error) {
    if (vrm) disposeAvatarObject(vrm.scene);
    throw new Error('角色未能加载，请重试。' + (error.message ?? error));
  }
}
