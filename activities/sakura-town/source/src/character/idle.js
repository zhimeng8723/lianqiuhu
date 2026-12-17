import { AnimationClip, Quaternion, QuaternionKeyframeTrack, Vector3, VectorKeyframeTrack } from 'three';

// A separate relaxed idle: retain Mixamo's breathing/upper body, with planted,
// close-set legs fitted to the target avatar instead of the Xbot's wide stance.
export function createCloseLegIdle(source, humanoid) {
  const root = humanoid.normalizedHumanBonesRoot;
  root.updateWorldMatrix(true, true);
  const position = (name) => root.worldToLocal(humanoid.getNormalizedBoneNode(name).getWorldPosition(new Vector3()));
  const hipsRest = humanoid.normalizedRestPose.hips.position;
  const ankleGap = hipsRest[1] * 0.1;
  const times = [0, source.duration];
  const replacement = [];
  const replacedNodes = new Set();
  let hipLowering = 0;
  function rotation(name, angle) {
    const node = humanoid.getNormalizedBoneNode(name);
    if (!node) return;
    replacedNodes.add(node.uuid);
    const q = new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), angle).toArray();
    replacement.push(new QuaternionKeyframeTrack(`${node.uuid}.quaternion`, times, [...q, ...q]));
  }
  const pelvis = position('hips');
  for (const side of ['left', 'right']) {
    const hip = position(`${side}UpperLeg`);
    const ankle = position(`${side}Foot`);
    const dx = ankle.x - hip.x;
    const dy = ankle.y - hip.y;
    const length = Math.hypot(dx, dy);
    const targetX = pelvis.x + Math.sign(hip.x - pelvis.x) * ankleGap / 2;
    const angle = Math.asin(Math.max(-1, Math.min(1, (targetX - hip.x) / length))) - Math.atan2(dx, -dy);
    rotation(`${side}UpperLeg`, angle);
    rotation(`${side}LowerLeg`, 0);
    // Counter-rotate the ankle so the shoes stay upright rather than rolling inward.
    rotation(`${side}Foot`, -angle);
    rotation(`${side}Toes`, 0);
    hipLowering += (dx * Math.sin(angle) + dy * Math.cos(angle) - dy) / 2;
  }
  rotation('hips', 0);
  const hips = humanoid.getNormalizedBoneNode('hips');
  const planted = [hipsRest[0], hipsRest[1] - hipLowering, hipsRest[2]];
  replacement.push(new VectorKeyframeTrack(`${hips.uuid}.position`, times, [...planted, ...planted]));
  return new AnimationClip('idle', source.duration, [
    ...source.tracks.filter((track) => !replacedNodes.has(track.name.split('.')[0])),
    ...replacement,
  ]);
}
