import { AnimationClip, Euler, Quaternion, QuaternionKeyframeTrack, VectorKeyframeTrack } from 'three';

export const WORK_ACTIONS = Object.freeze({
  till: { template: 'swing', duration: 0.9, hitAt: 0.48, tool: 'hoe' },
  plant: { template: 'reach', duration: 0.8, hitAt: 0.42 },
  water: { template: 'water', duration: 1.2, hitAt: 0.65, tool: 'can' },
  harvest: { template: 'reach', duration: 0.9, hitAt: 0.48 },
  chop: { template: 'swing', duration: 1.05, hitAt: 0.55, tool: 'axe' },
  buildHome: { template: 'swing', duration: 0.95, hitAt: 0.5, tool: 'hammer' },
  upgradeHome: { template: 'swing', duration: 0.95, hitAt: 0.5, tool: 'hammer' },
});

const PHASES = [0, 0.14, 0.36, 0.55, 0.68, 0.84, 1];
const ZERO = [0, 0, 0, 0, 0, 0, 0];
const POSES = {
  swing: {
    chest: { x: [0, -0.04, -0.12, 0.22, 0.12, 0.03, 0], y: [0, -0.06, -0.15, 0.12, 0.08, 0.02, 0] },
    rightUpperArm: { x: [0, -0.6, -2, -0.5, -0.3, -0.1, 0] },
    rightLowerArm: { x: [0, -0.5, -1, 0.1, 0.15, 0, 0] },
    leftUpperArm: { x: [0, -0.2, -0.4, -0.3, -0.2, -0.05, 0] },
    head: { x: [0, 0, 0.05, 0.12, 0.08, 0.02, 0] },
  },
  reach: {
    chest: { x: [0, 0.12, 0.4, 0.52, 0.4, 0.12, 0] },
    rightUpperArm: { x: [0, -0.3, -0.7, -0.8, -0.65, -0.25, 0] },
    rightLowerArm: { x: [0, -0.2, -0.45, -0.3, -0.5, -0.15, 0] },
    leftUpperArm: { x: [0, 0.08, 0.2, 0.25, 0.18, 0.05, 0] },
    head: { x: [0, 0.05, 0.16, 0.2, 0.16, 0.05, 0] },
  },
  water: {
    chest: { x: [0, 0.05, 0.12, 0.15, 0.15, 0.06, 0] },
    rightUpperArm: { x: [0, -0.25, -0.6, -0.65, -0.65, -0.25, 0] },
    rightLowerArm: { x: [0, -0.2, -0.65, -0.65, -0.65, -0.25, 0] },
    rightHand: { z: [0, 0, -0.15, -0.65, -0.65, -0.1, 0] },
    leftUpperArm: { x: [0, -0.1, -0.25, -0.25, -0.25, -0.1, 0] },
    head: { x: [0, 0.03, 0.1, 0.13, 0.13, 0.03, 0] },
  },
};

// Full-body clips preserve the fitted idle feet and avoid exposing the rest T pose.
// The baseline is already in this avatar's normalized rig, including VRM 0 adaptation.
export function createWorkClip(kind, idleClip, humanoid) {
  const config = WORK_ACTIONS[kind];
  if (!config) throw new Error('Unknown work action: ' + kind);
  const boneById = new Map();
  for (const name of Object.keys(humanoid.normalizedHumanBones)) {
    const bone = humanoid.getNormalizedBoneNode(name);
    if (bone) boneById.set(bone.uuid, name);
  }
  const times = PHASES.map((phase) => phase * config.duration);
  const tracks = idleClip.tracks.map((track) => {
    const initial = Array.from(track.createInterpolant().evaluate(0));
    if (track.name.endsWith('.position')) {
      return new VectorKeyframeTrack(track.name, times, PHASES.flatMap(() => initial));
    }
    const name = boneById.get(track.name.split('.')[0]);
    const offsets = POSES[config.template][name];
    const base = new Quaternion().fromArray(initial);
    const values = [];
    let previous;
    for (let index = 0; index < PHASES.length; index++) {
      const delta = new Quaternion().setFromEuler(new Euler(
        (offsets?.x ?? ZERO)[index], (offsets?.y ?? ZERO)[index], (offsets?.z ?? ZERO)[index], 'XYZ'));
      const q = base.clone().multiply(delta).normalize();
      if (previous && previous.dot(q) < 0) q.set(-q.x, -q.y, -q.z, -q.w);
      values.push(...q.toArray());
      previous = q;
    }
    return new QuaternionKeyframeTrack(track.name, times, values);
  });
  return new AnimationClip(kind, config.duration, tracks);
}
