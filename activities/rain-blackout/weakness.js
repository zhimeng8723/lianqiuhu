// Shared by the weak-point meshes, reticle ray and hit resolution. Positions
// are world-space centres. The glTF robots face local +Z.
function socket(a,height,forward,radius,open) {
  return {x:a.x+Math.sin(a.yaw)*forward,y:a.y+height,z:a.z+Math.cos(a.yaw)*forward,radius,open};
}

export function weakPoint(g,a) {
  if (a.kind==='bastion') return socket(a,1.85,1.05,.48,a.broken>0 || g?.freeze>0);
  if (a.kind==='wraith') return socket(a,.58,.63,.38,a.bound>0 || g?.freeze>0);
  return null;
}

export function corePosition(a) {
  // The boss's existing luminous centre is recessed behind its petals.
  return a.kind==='boss' ? socket(a,5.295,1.4,1.04,!a.shield) : weakPoint(null,a);
}

export function tickStatus(a) {
  if (a.broken) a.broken--;
  if (a.bound) a.bound--;
  if (a.mark && !--a.mark) a.pulses=0;
}

// Decide how an impact interacts with the current defence, independently
// of how it was delivered. A blast or chain never counts as a precision hit.
export function resolveHit(g,a,amount,source,core) {
  const point=weakPoint(g,a);
  if (a.shield) return {amount:0,blocked:true};
  if (point) {
    if (!point.open || (a.kind==='bastion' && !a.broken && !core))
      return {amount:0,blocked:true};
    if (!core) return {amount:Math.round(amount*.48)};
    return {amount:Math.round(amount*(source==='focus'?3.1:2.1)),critical:true};
  }
  if (a.kind==='boss' && core && source==='focus') {
    return {amount:Math.round(amount*(g.freeze?2.2:1.65)),critical:true};
  }
  return {amount};
}

export function defenceHint(g,a) {
  if (a.kind==='bastion') {
    if (a.broken) return '壁垒 · 破甲 '+(a.broken/60).toFixed(1)+' s　瞄准青色核心';
    if (g.freeze) return '壁垒 · 凝时露核　极光蓄满可击破';
    return '壁垒 · 震岳直击破甲 / 凝时打核心';
  }
  if (a.kind==='wraith') {
    if (g.freeze || a.bound) return '相移蜂 · 已显形　瞄准青色核心';
    return '相移蜂 · 凝时显形 / 潮汐连击 '+(a.pulses||0)+'/4';
  }
  return '';
}
