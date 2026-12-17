// 比赛世界的只读快照。回放不推进物理、房间状态或成绩。
const keys = ['x','y','z','yaw','groundY','pitch','roll','lift','spin','steer','visualSlipRad'];
const durationMs = 4800;

export function recordFrame(history, kart, nowMs) {
  const last = history.at(-1);
  if (last && nowMs-last.ms < 1000/30) return;
  if (last && Math.hypot(last.x-kart.x,last.z-kart.z) > 9) history.length = 0;
  const frame = {ms:nowMs};
  for (const key of keys) frame[key] = kart[key];
  history.push(frame);
  while (nowMs-history[0].ms > durationMs) history.shift();
}

export function sampleFrame(history, elapsedMs) {
  if (!history.length) return null;
  const ms = history[0].ms + Math.max(0,elapsedMs);
  const i = history.findIndex(f => f.ms >= ms);
  if (i < 0) return null;
  if (!i) return {...history[0]};
  const a = history[i-1], b = history[i], t = (ms-a.ms)/(b.ms-a.ms);
  const frame = {ms};
  for (const key of keys) {
    const d = b[key]-a[key];
    frame[key] = a[key]+t*(key === 'yaw' ? Math.atan2(Math.sin(d),Math.cos(d)) : d);
  }
  return frame;
}

export function highlightCamera(frame, t, reducedMotion, campus) {
  const angle = frame.yaw + (reducedMotion ? .32 : .42 + 1.98*t*t*(3-2*t));
  const dist = reducedMotion ? 6.2 : 5.24 - .88*Math.sin(t*Math.PI);
  const height = reducedMotion ? 1.8 : 1.14 + .75*(1-t);
  const eye = [frame.x - dist*Math.sin(angle), frame.y+height, frame.z+dist*Math.cos(angle)];
  if (campus.buildingAt?.(eye[0],eye[2],.5,eye[1])) {
    eye[0] = frame.x-4.3*Math.sin(frame.yaw);
    eye[2] = frame.z+4.3*Math.cos(frame.yaw);
  }
  const range = Math.hypot(frame.x-eye[0], frame.z-eye[2]);
  return {eye, yaw:Math.atan2(frame.x-eye[0],eye[2]-frame.z), pitch:Math.atan2(.69-height,range), zoom:.98};
}
