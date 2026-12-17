import { AnimationClip, AnimationMixer, LoopOnce, MathUtils, QuaternionKeyframeTrack, VectorKeyframeTrack } from 'three';
import { createCloseLegIdle } from './idle.js';
import { createWorkClip, WORK_ACTIONS } from './work.js';

export function retargetLocomotion(pack, vrm) {
  const rest = vrm.humanoid.normalizedRestPose.hips.position;
  const heightScale = rest[1] / pack.hipsHeight;
  if (!(heightScale > 0)) throw new Error('角色缺少有效的髋部高度，无法适配动作。');
  return pack.clips.map((source) => {
    const tracks = [];
    for (const track of source.tracks) {
      const node = vrm.humanoid.getNormalizedBoneNode(track.bone);
      if (!node) continue;
      const values = track.values.slice();
      if (track.property === 'quaternion') {
        if (vrm.meta.metaVersion === '0') {
          for (let i = 0; i < values.length; i += 4) { values[i] *= -1; values[i + 2] *= -1; }
        }
        tracks.push(new QuaternionKeyframeTrack(node.uuid + '.quaternion', track.times, values));
      } else if (track.bone === 'hips' && track.property === 'position') {
        for (let i = 0; i < values.length; i += 3) {
          values[i] = rest[0]; values[i + 1] *= heightScale; values[i + 2] = rest[2];
        }
        tracks.push(new VectorKeyframeTrack(node.uuid + '.position', track.times, values));
      }
    }
    if (!tracks.length) throw new Error('无法映射 ' + source.name + ' 动作。');
    return new AnimationClip(source.name, source.duration, tracks);
  });
}

export function createLocomotion(vrm, pack, { onTool = () => {} } = {}) {
  const clips = retargetLocomotion(pack, vrm).map((clip) => clip.name === 'idle' ? createCloseLegIdle(clip, vrm.humanoid) : clip);
  const idle = clips.find((clip) => clip.name === 'idle');
  if (!idle) throw new Error('缺少 idle 动作。');
  const mixer = new AnimationMixer(vrm.scene);
  const actions = Object.fromEntries(clips.map((clip) => [clip.name, mixer.clipAction(clip)]));
  for (const name of ['idle', 'walk', 'run']) {
    if (!actions[name]) throw new Error('缺少 ' + name + ' 动作。');
    actions[name].setEffectiveWeight(name === 'idle' ? 1 : 0).play();
  }
  const workActions = Object.fromEntries(Object.keys(WORK_ACTIONS).map((kind) => {
    const action = mixer.clipAction(createWorkClip(kind, idle, vrm.humanoid));
    action.setLoop(LoopOnce, 1); action.clampWhenFinished = true;
    return [kind, action];
  }));
  const bodyScale = vrm.humanoid.normalizedRestPose.hips.position[1] / 0.9;
  const walkSpeed = 1.5 * bodyScale, runSpeed = 3.6 * bodyScale;
  const weights = { idle: 1, walk: 0, run: 0 };
  let previousMode = 'idle', work = null, disposed = false;

  function cancelWork() {
    if (!work) return;
    work.action.stop();
    work = null;
    onTool(null);
    actions.idle.reset().setEffectiveWeight(1).play();
    actions.walk.setEffectiveWeight(0); actions.run.setEffectiveWeight(0);
    weights.idle = 1; weights.walk = 0; weights.run = 0;
    mixer.update(0);
  }
  return {
    walkSpeed, runSpeed,
    get busy() { return !!work; },
    startWork({ kind, onHit = () => {}, onComplete = () => {} } = {}) {
      if (disposed || work || !WORK_ACTIONS[kind]) return false;
      const action = workActions[kind];
      action.reset().setEffectiveTimeScale(1).setEffectiveWeight(0).play();
      work = { kind, action, elapsed: 0, hit: false, onHit, onComplete };
      onTool(WORK_ACTIONS[kind].tool ?? null);
      return true;
    },
    cancelWork,
    update(delta, speed = 0) {
      if (disposed) return;
      const dt = Math.max(0, Number.isFinite(delta) ? delta : 0);
      speed = work ? 0 : Math.max(0, Number.isFinite(speed) ? speed : 0);
      const locomotion = MathUtils.smoothstep(speed, 0.02, walkSpeed * 0.65);
      const running = MathUtils.smoothstep(speed, walkSpeed * 1.1, runSpeed * 0.9);
      const targets = { idle: 1 - locomotion, walk: locomotion * (1 - running), run: locomotion * running };
      const mode = speed < 0.03 ? 'idle' : speed > walkSpeed * 1.5 ? 'run' : 'walk';
      if (mode !== previousMode) {
        if (mode !== 'idle' && previousMode !== 'idle') {
          actions[mode].time = actions[previousMode].time / actions[previousMode].getClip().duration * actions[mode].getClip().duration;
        }
        previousMode = mode;
      }
      let workWeight = 0;
      const currentWork = work;
      if (currentWork) {
        currentWork.elapsed += dt;
        const duration = WORK_ACTIONS[currentWork.kind].duration;
        workWeight = Math.min(1, currentWork.elapsed / 0.12, Math.max(0, (duration - currentWork.elapsed) / 0.15));
        currentWork.action.setEffectiveWeight(workWeight);
      }
      let total = 0;
      for (const name of ['idle', 'walk', 'run']) { weights[name] = MathUtils.damp(weights[name], targets[name], 14, dt); total += weights[name]; }
      for (const name of ['idle', 'walk', 'run']) actions[name].setEffectiveWeight(weights[name] / total * (1 - workWeight));
      actions.walk.setEffectiveTimeScale(MathUtils.clamp(speed / walkSpeed, 0.3, 1.5));
      actions.run.setEffectiveTimeScale(MathUtils.clamp(speed / runSpeed, 0.35, 1.3));
      mixer.update(dt);
      if (currentWork && work === currentWork) {
        const config = WORK_ACTIONS[currentWork.kind];
        if (!currentWork.hit && currentWork.elapsed >= config.hitAt) {
          currentWork.hit = true;
          if (currentWork.onHit() === false && work === currentWork) cancelWork();
        }
        if (work === currentWork && currentWork.elapsed >= config.duration) {
          cancelWork();
          currentWork.onComplete();
        }
      }
    },
    dispose() {
      if (disposed) return;
      cancelWork(); disposed = true;
      mixer.stopAllAction(); mixer.uncacheRoot(vrm.scene);
    },
  };
}
