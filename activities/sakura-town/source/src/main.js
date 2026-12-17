import './style.css';
import './hud.css';
import { loadDistrictMap } from './world/district-map.js';
import { mapAnchor } from './district-layout.js';
import * as THREE from 'three';
import { Pipeline } from './vendor/core/post.js';
import { setOutlineResolution } from './vendor/core/outline.js';
import { createWorld } from './world/world.js';
import { loadAvatar } from './character/avatar.js';
import { PLANET_RADIUS, LAMPS, QA_SAVE_KEY } from './game/config.js';
import { createState, tryLight, isAvailable, collectStarterCandle } from './game/state.js';
import { interactExploration, getExplorationStep, isExplorationReady } from './game/exploration.js';
import { EXPLORATION_LAMP } from './game/exploration-config.js';
import { interactPuzzle, isPuzzleReady, getPuzzleObjective, getPuzzleProgress, getCandleProgress, getRequiredPuzzleObjective } from './game/puzzles.js';
import { PUZZLE_DISTRICTS, PUZZLE_POINTS } from './game/puzzle-config.js';
import { loadState, saveState } from './game/storage.js';
import { createAudio } from './audio.js';
import { createInput } from './input.js';
import { moveOnSphere, collidesOnSphere, hasLineOfSight } from './collision.js';
import { dir, sphereOrientation, sphereTangent, parallelTransport, arcDistance } from './sphere.js';
import { createFollowCamera } from './camera.js';
import { updateCameraFog } from './camera-fog.js';
import { createGuidance } from './game/guidance.js';
import { createGuidanceVisual } from './guidance-visual.js';
import { createUI } from './ui.js';
import { renderProfile, positionPlanetSun, setShadowResolution } from './rendering.js';
import { createPlanetSky } from './sky.js';

const qaMode = new URLSearchParams(location.search).get('qa') === '1';
const LIGHT_DURATION = .6;
const scopedStorage = {
  getItem(key) { return localStorage.getItem(qaMode ? QA_SAVE_KEY : key); },
  setItem(key, value) { localStorage.setItem(qaMode ? QA_SAVE_KEY : key, value); },
};
const audio = createAudio(), ui = createUI(handleUI, () => input?.releasePointer()), coarse = matchMedia('(pointer:coarse)');
let state = createState(), actor, started = false, loading = false, focusBlocked = false, orientationBlocked = false;
let renderer, scene, camera, world, pipeline, sky, sun, fill, hemi, input, follow, marker;
let guidance, guideVisual, guideData = null, lastGuideAt = -Infinity;
let nearestExploration = null, hintUntil = 0, hintStage = null;
let activePuzzle = null, puzzleTour = false, puzzleCelebration = null;
const puzzlePoints = new Map(PUZZLE_POINTS.map(point => [point.id, point]));
let seconds = 0, lastSave = 0, lastSaveError = -100, quality = 'auto', nearest = null, lighting = null;
let finale = null, crashed = false, pendingNewAvatar = '009', visualProgress = .32;
const normal = new THREE.Vector3(), forward = new THREE.Vector3(), position = new THREE.Vector3();
const previousSunNormal = new THREE.Vector3(0, 1, 0), sunForward = new THREE.Vector3(0, 0, -1);
const movement = new THREE.Vector3(), eye = new THREE.Vector3();
const titleProjection = new THREE.Vector3();
const guideNormal = new THREE.Vector3(), guideDirection = new THREE.Vector3();
const warmSun = new THREE.Color(0xffedcd), nightSun = new THREE.Color(0xe7d4f1);
const warmFog = new THREE.Color(0xd9cfe2), nightFog = new THREE.Color(0x9790ac);
const paperFog = new THREE.Color(0xd8d6d2);
const loadProgress = () => loadState(scopedStorage);
const overview = mapAnchor([710, 741]);
const overviewNormal = dir(overview.lat, overview.lon);
const overviewPosition = new THREE.Vector3();
const overviewFocus = new THREE.Vector3();
const finaleOffset = new THREE.Vector3(10, -17, 52);
const inPark = window.parent !== window && new URLSearchParams(location.search).get('park') === '1';
const notifyPark = (type, details) => { if (inPark) window.parent.postMessage({ type, ...details }, location.origin); };
window.addEventListener('message', event => {
  if (!inPark || event.source !== window.parent || event.origin !== location.origin || event.data?.type !== 'sakura:leave') return;
  remember(); input?.releasePointer(); audio.setMusicActive(false);
  notifyPark('sakura:closed');
});


function updateGuidance() {
  const visible = started && !loading && !finale && !orientationBlocked;
  if (!visible) { guideVisual.group.visible = false; return; }
  if (seconds - lastGuideAt >= .12) {
    guideData = guidance.update(state, normal, { revision: world.navigationRevision,
      objective: selectedPuzzleObjective() }); guideNormal.copy(normal); lastGuideAt = seconds;
  }
  const target = guideData ? [...world.lamps, ...world.interactions].find(item => item.id === guideData.id) : null;
  const detailed = !guideData?.coarse || (hintUntil > seconds && hintStage === guideData?.stageId);
  if (guideData) guideDirection.copy(parallelTransport(guideData.direction, guideNormal, normal));
  guideVisual.update({ normal, direction: guideData ? guideDirection : null,
    waypoints: guideData?.blocked || !detailed ? [] : guideData?.waypoints, target: detailed ? target : null,
    coarse: !detailed, visible: !puzzleCelebration }, seconds);
}

function paused() { return loading || !!ui.modal || orientationBlocked || focusBlocked || document.hidden; }
function frozen() { return !started || paused() || !!finale; }
function remember() {
  if (!started) return false;
  state.player.normal = normal.toArray(); state.player.forward = forward.toArray();
  const ok = saveState(state, scopedStorage);
  if (!ok && seconds - lastSaveError > 15) {
    ui.toast('暂时无法自动保存，离开页面后可能丢失进度。', 6000); lastSaveError = seconds;
  }
  lastSave = seconds; return ok;
}
function updatePose() {
  position.copy(normal).multiplyScalar(world.sampleRadius(normal));
  if (actor) { actor.root.position.copy(position); actor.root.quaternion.copy(sphereOrientation(normal, forward)); }
}
function resetPose() {
  normal.fromArray(state.player.normal).normalize();
  forward.copy(sphereTangent(normal, new THREE.Vector3().fromArray(state.player.forward)));
  if (collidesOnSphere(normal, world.footprints)) {
    const fresh = createState(state.avatar); normal.fromArray(fresh.player.normal); forward.fromArray(fresh.player.forward);
  }
  updatePose(); follow.reset(normal, forward);
  sunForward.copy(sphereTangent(normal)); previousSunNormal.copy(normal);
}
function nearestUnsolvedPuzzle() {
  return PUZZLE_DISTRICTS.filter(region => !state.puzzles?.[region.id]?.solved)
    .sort((a, b) => arcDistance(normal, dir(a.lat, a.lon)) - arcDistance(normal, dir(b.lat, b.lon)))[0]?.id || null;
}
function lampPrompt(id) {
  const label = LAMPS.find(lamp => lamp.id === id)?.label || '灯笼';
  if (isAvailable(state, id)) return `用春烛点亮${label}`;
  if (id === 'tutorial' && !state.starterCandle) return '先拾起小路上的春烛';
  if (!state.lit.includes('tutorial')) return '先点亮小路春灯';
  if (getCandleProgress(state).available < 1) {
    const objective = getRequiredPuzzleObjective(state);
    const region = PUZZLE_DISTRICTS.find(item => item.id === objective?.district);
    return `春烛不足 · 通关${region?.name || '庭院'}获取春烛`;
  }
  return id === EXPLORATION_LAMP ? '按照片解开石狐机关' : '完成林间寻迹与七盏灯';
}
function selectedPuzzleObjective() {
  if (!activePuzzle) return undefined;
  if (puzzleCelebration) {
    const region = PUZZLE_DISTRICTS.find(item => item.id === puzzleCelebration.district);
    return { id: `${region.id}-clue`, stageId: `puzzle:${region.id}:complete`, kind: 'puzzle',
      label: `${region.name}已解开`, objective: `获得 ${getPuzzleProgress(state).find(row => row.id === region.id).reward} 支春烛，可以继续点灯了。`,
      hint: '春烛已收好，线索记入探索手记。继续沿着灯火散步吧。', district: region.id, coarse: true };
  }
  const objective = getPuzzleObjective(state, activePuzzle);
  if (objective) return objective;
  const region = PUZZLE_DISTRICTS.find(item => item.id === activePuzzle);
  return region ? { id: `${region.id}-clue`, stageId: `puzzle:${region.id}:revisit`, kind: 'puzzle',
    label: `重访${region.name}`, objective: '沿着小路，看看已经解开的庭院', hint: '循区域方向返回石刻旁，可以重看记录并欣赏庭院的变化。', district: region.id, coarse: true } : undefined;
}
async function startGame(candidate) {
  if (loading) return;
  input?.releasePointer();
  loading = true; ui.loading('正在走进樱花与灯火之间…');
  await audio.unlock();
  try {
    const nextActor = await loadAvatar({ scene, avatar: candidate.avatar,
      textureAnisotropy: renderer.capabilities.getMaxAnisotropy(),
      onProgress: p => ui.loading(`正在准备旅人… ${Math.round(p * 100)}%`) });
    actor?.dispose(); actor = nextActor; state = candidate; started = true; lighting = null; finale = null;
    visualProgress = state.lit.length / 8;
    world.sync(state, { instant: true }); world.setFinale(state.lit.includes('shrine') ? 1 : 0);
    resetPose(); actor.root.visible = true; input.clear();
    puzzleTour = state.lit.includes('shrine'); activePuzzle = puzzleTour ? nearestUnsolvedPuzzle() : null;
    puzzleCelebration = null;
    lastGuideAt = -Infinity; guideData = null; hintUntil = 0; hintStage = null; guidance.invalidate();
    ui.close(); ui.finale(false); ui.playing(coarse.matches); ui.update(state);
    ui.loading('', false); remember();
    if (state.lit.includes('shrine') && !state.finaleSeen) beginFinale();
    else ui.toast(state.lit.length ? '灯火还在，继续散步吧。' : '小路上留着一缕春火，走近拾起春烛吧。');
  } catch (error) { console.error(error); ui.loading('', false); ui.toast(error.message, 6000); }
  finally { loading = false; updateDevice(); if (started && !frozen() && !finale) input.requestPointer(); }
}
function findTarget() {
  if (!started || frozen() || lighting || actor?.busy) return null;
  let best = null, distance = 2.2;
  eye.copy(position).addScaledVector(normal, 1.15);
  for (const lamp of world.lamps) {
    if (state.lit.includes(lamp.id)) continue;
    const d = arcDistance(normal, lamp.normal, PLANET_RADIUS);
    if (d > distance || !hasLineOfSight(eye, lamp.focus, world.obstacles)) continue;
    best = lamp; distance = d;
  }
  return best;
}
function explorationVisible(target) {
  eye.copy(position).addScaledVector(normal, 1.15);
  return hasLineOfSight(eye, target.focus, target.occluder ? world.obstacles.filter(object => object !== target.occluder) : world.obstacles);
}
function muralReady() {
  const target = world.interactions.find(item => item.id === 'mural');
  return state.lit.includes(EXPLORATION_LAMP) && target && world.colorRevival.sample(target.normal).amount > .95;
}
function findExplorationTarget() {
  if (!started || frozen() || lighting || actor?.busy) return null;
  let best = null, distance = 2.2;
  const step = getExplorationStep(state);
  for (const target of world.interactions) {
    if (target.id === 'starter-candle') {
      if (state.starterCandle) continue;
      const d = arcDistance(normal, target.normal, PLANET_RADIUS);
      if (d <= distance && explorationVisible(target)) { best = target; distance = d; }
      continue;
    }
    const puzzle = puzzlePoints.get(target.id);
    if (puzzle && state.puzzles?.[puzzle.district]?.solved && !target.id.endsWith('-clue')) continue;
    // Completed discoveries stay in the journal; only the photo can be reread in place.
    if (target.id === 'trail' && state.exploration.trail) continue;
    if (target.id.startsWith('fox-') && state.exploration.solved) continue;
    if (target.id === 'mural' && (!state.lit.includes(EXPLORATION_LAMP) || state.exploration.mural)) continue;
    if (target.id === 'gate' && state.exploration.gate) continue;
    const d = arcDistance(normal, target.normal, PLANET_RADIUS);
    if (d > distance || !explorationVisible(target)) continue;
    // Locked statues remain discoverable, with a useful prerequisite prompt.
    if (['tutorial', 'starter-candle'].includes(step?.id) && target.id !== 'photo') continue;
    best = target; distance = d;
  }
  return best;
}
function interact() {
  audio.unlock();
  if (finale) { if (!paused()) endFinale(); return; }
  if (frozen() || lighting || actor?.busy) return;
  const discovery = findExplorationTarget();
  if (discovery) {
    if (discovery.id === 'starter-candle') {
      input.clear();
      const result = collectStarterCandle(state, { distance: arcDistance(normal, discovery.normal, PLANET_RADIUS), visible: explorationVisible(discovery) });
      if (result.ok) { world.sync(state); audio.play('discover'); remember(); lastGuideAt = -Infinity; }
      ui.toast(result.message);
      return;
    }
    const puzzle = puzzlePoints.get(discovery.id);
    if (puzzle) {
      const result = interactPuzzle(state, discovery.id, { distance: arcDistance(normal, discovery.normal, PLANET_RADIUS), visible: explorationVisible(discovery) });
      if (!result.ok) { ui.toast(result.message); return; }
      input.clear(); world.sync(state); world.expanded.feedback(result); lastGuideAt = -Infinity;
      if (result.changed) {
        if (result.cue) audio.play(result.cue);
        remember();
      }
      puzzleTour = true;
      if (puzzleCelebration?.district !== puzzle.district) puzzleCelebration = null;
      activePuzzle = puzzle.district;
      if (result.completed) {
        puzzleCelebration = { district: puzzle.district, elapsed: 0 };
        world.candles.burst(discovery.focus, result.reward, discovery.id.startsWith('chime-') ? 0 : .48);
      }
      if (discovery.id.endsWith('-clue')) ui.showPuzzleClue(state, puzzle.district);
      else if (!result.completed && !result.cue?.startsWith('chime-')) ui.toast(result.message, 3500);
      return;
    }
    if (discovery.id === 'mural' && !muralReady()) { ui.toast('春色还在沿着墙面铺开，稍等片刻再看看。'); return; }
    const result = interactExploration(state, discovery.id, { distance: arcDistance(normal, discovery.normal, PLANET_RADIUS), visible: explorationVisible(discovery) });
    if (discovery.id !== 'photo' || !result.ok) ui.toast(result.message, 5000);
    if (!result.ok) return;
    input.clear(); world.sync(state); lastGuideAt = -Infinity;
    if (result.changed) { audio.play(discovery.id.startsWith('fox-') ? result.completed ? 'solve-fox' : 'buildHome' : 'discover'); remember(); }
    if (result.completed) world.candles.burst(discovery.focus, result.reward, .48);
    if (discovery.id === 'photo') ui.showPhoto();
    return;
  }
  const lamp = findTarget();
  if (!lamp) { if (!puzzleCelebration) ui.toast((getRequiredPuzzleObjective(state) || getExplorationStep(state))?.objective || '沿着小路寻找微光，走近灯笼就能点亮。'); return; }
  if (!isAvailable(state, lamp.id)) {
    ui.toast(tryLight(state, lamp.id, { distance: arcDistance(normal, lamp.normal, PLANET_RADIUS), visible: true }).message); return;
  }
  lighting = { lamp, elapsed: 0 }; input.clear();
  world.startLight(lamp.id, position.clone().addScaledVector(normal, 1), LIGHT_DURATION);
}
function finishLighting() {
  const lamp = lighting.lamp; lighting = null;
  eye.copy(position).addScaledVector(normal, 1.15);
  const result = tryLight(state, lamp.id, {
    distance: arcDistance(normal, lamp.normal, PLANET_RADIUS),
    visible: hasLineOfSight(eye, lamp.focus, world.obstacles),
  });
  if (!result.ok) { ui.toast(result.message); return; }
  world.sync(state); world.burst(lamp.id); audio.play(result.finale ? 'finale' : 'light');
  lastGuideAt = -Infinity;
  ui.update(state); remember(); ui.toast(result.finale ? '八盏灯都亮了，色彩正在回到 D 区。' : result.message, 3500);
  if (result.finale) { notifyPark('sakura:completed'); beginFinale(); }
}
function beginFinale() {
  input.clear(); input.releasePointer(); marker.visible = false; ui.context(null); ui.finale(true);
  // Start above the shrine roofs so the pullback never travels through the avatar or a building.
  finale = { elapsed: 0, from: position.clone().addScaledVector(normal, 14).addScaledVector(forward, -9), up: normal.clone() };
}
function endFinale() {
  if (!finale) return;
  finale = null; state.finaleSeen = true; world.setFinale(1); ui.finale(false);
  follow.reset(normal, forward); input.clear(); remember();
  puzzleTour = true; activePuzzle = nearestUnsolvedPuzzle(); lastGuideAt = -Infinity;
  ui.toast(activePuzzle ? '八灯齐亮，新的故事还在等你。去风铃竹庭、水庭和星园看看吧。' : '八灯齐亮，三处庭院也已解开。沿着灯火，继续散步吧。', 5500);
}
function titleCamera() {
  const angle = seconds * .10 + .32;
  camera.position.set(Math.cos(angle) * 91, Math.sin(angle) * 83, 40).add(overviewPosition);
  camera.up.copy(overviewNormal); camera.lookAt(overviewFocus);
}
function finaleCamera() {
  const t = THREE.MathUtils.smoothstep(finale.elapsed, 0, 5.8);
  const target = position.clone().lerp(overviewPosition, t);
  const end = overviewPosition.clone().add(finaleOffset);
  camera.position.lerpVectors(finale.from, end, t);
  camera.up.copy(finale.up).lerp(overviewNormal, t).normalize(); camera.lookAt(target);
  finale.focusDepth = camera.position.distanceTo(target);
  world.setFinale(Math.min(1, finale.elapsed / 3));
}
function lightScene(dt) {
  visualProgress = THREE.MathUtils.damp(visualProgress, started ? state.lit.length / 8 : .32, 1.8, paused() ? 0 : dt);
  const progress = visualProgress;
  const up = started ? normal : overviewNormal;
  const center = started ? position : overviewPosition;
  sunForward.copy(parallelTransport(sunForward, previousSunNormal, up)); previousSunNormal.copy(up);
  positionPlanetSun(sun, center, up, sunForward);
  sun.intensity = 1.92 - progress * 1.02; sun.color.copy(warmSun).lerp(nightSun, progress);
  fill.position.copy(center).addScaledVector(up, 25).addScaledVector(sunForward, -30); fill.intensity = .9 - progress * .25;
  hemi.position.copy(up); hemi.intensity = 1.15 - progress * .35;
  updateCameraFog(scene.fog, started ? finale?.focusDepth : camera.position.distanceTo(overviewPosition));
  const skyChroma = started ? progress : 1;
  sky.update(up, camera.position, progress, camera.position.dot(up)-center.dot(up), skyChroma);
  scene.fog.color.copy(warmFog).lerp(nightFog, progress).lerp(paperFog, 1 - skyChroma);
  world.setView(position);
}
function updateDevice() {
  document.body.classList.toggle('coarse', coarse.matches);
  orientationBlocked = coarse.matches && innerWidth < innerHeight;
  ui.orientation(orientationBlocked); input?.clear();
  if (started) {
    document.querySelector('#touch').hidden = !!finale || !coarse.matches;
    document.querySelector('#desktop-help').hidden = !!finale || coarse.matches;
  }
  resize();
}
function resize() {
  if (!renderer) return;
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  const profile = renderProfile(quality, coarse.matches);
  pipeline.pixelBudget = profile.pixelBudget; pipeline.setSize(innerWidth, innerHeight);
  setOutlineResolution(pipeline.size.x, pipeline.size.y); setShadowResolution(sun, profile.shadowSize);
}
function openPause() { if (started && !loading) { input.clear(); ui.showMenu(audio.getEnabled(), quality); } }
async function handleUI(action, data = {}) {
  if (action === 'new' || action === 'restart') {
    pendingNewAvatar = action === 'restart' ? state.avatar : (data.avatar || ui.selectedAvatar);
    if (action === 'restart' && (started || loadProgress())) {
      ui.showDialog('newConfirm', '再走进一个春夜', '<p>重新开始会替换本次点灯进度。</p><div class="pause-grid"><button data-action="close">继续散步</button><button class="primary" data-action="confirmNew">重新开始</button></div>'); return;
    }
    return startGame(createState(pendingNewAvatar));
  }
  if (action === 'confirmNew') return startGame(createState(pendingNewAvatar));
  if (action === 'continue') { const saved = loadProgress(); if (saved) return startGame(saved); ui.toast('暂时没有有效的灯会存档，请开启新的春夜。'); return; }
  if (action === 'close') { ui.close(); input?.clear(); if (started && !frozen() && !finale) input?.requestPointer(); return; }
  if (action === 'lockPointer') { input?.requestPointer(); return; }
  if (action === 'interact' || action === 'skipFinale') return interact();
  if (action === 'sound') { audio.setEnabled(!audio.getEnabled()); if (ui.modal) openPause(); return; }
  if (!started) return;
  audio.unlock();
  if (action === 'zoomIn' || action === 'zoomOut') {
    if (!paused() && !finale) follow.zoom(action === 'zoomIn' ? -.7 : .7);
    return;
  }
  if (action === 'journal') { input.clear(); ui.showJournal(state); return; }
  if (action === 'hint') {
    const step = activePuzzle ? selectedPuzzleObjective() : getRequiredPuzzleObjective(state) || getExplorationStep(state);
    if (ui.modal === 'journal' || ui.modal === 'clue') ui.close();
    input.clear();
    hintStage = guideData?.stageId; hintUntil = seconds + 20;
    ui.toast(step?.hint || '跟随方向前往下一盏灯，也可以自由探索其他街区。', 7000);
    if (!frozen() && !finale) input.requestPointer();
    return;
  }
  if (action === 'pause') return openPause();
  if (action === 'quality') { quality = quality === 'auto' ? 'low' : quality === 'low' ? 'standard' : 'auto'; resize(); return openPause(); }
  if (action === 'help') return ui.showDialog('help', '散步手册', '<div class="controls-guide"><p><strong>移动</strong>WASD / 方向键 · Shift 跑步</p><p><strong>镜头</strong>点击画面锁定鼠标 · 移动鼠标转镜头 · 滚轮缩放</p><p><strong>互动</strong>E / 空格</p><p><strong>工具</strong>H 提示 · J 探索手记 · P 设置 · Esc 暂停并释放鼠标</p><p><strong>触屏</strong>横屏使用摇杆，轻推走路、拉远跑步；画面右侧单指拖动转镜头、双指开合缩放，也可点击右下角「拉近／拉远」。点击底部中间的操作按钮互动。</p></div><p>在出生小路上拾起春烛，用它引燃第一盏春灯。风铃、石狐、水渠与星盘的故事藏在沿途，解开机关后，春烛会跃出并飞回身边。每点亮一盏灯消耗 1 支。</p><p>有春烛后，沿指引寻找旧照片，解开林间石狐机关。已经发现的线索会保存在「探索手记」。需要帮助时点击「提示」，临时显示精确路线。完成寻迹并点齐七盏灯后，前往神社点亮终灯。</p><p>进度自动保存在当前浏览器中。</p>');
  if (action === 'toTitle') {
    remember(); actor.cancelWork(); lighting = null; finale = null; puzzleCelebration = null; started = false; actor.root.visible = false;
    input.releasePointer(); ui.close(); ui.finale(false); ui.title(!!loadProgress()); input.clear();
  }
}
function frame(time) {
  if (crashed) return;
  requestAnimationFrame(frame);
  const dt = Math.min(.05, Math.max(0, (time - (frame.last || time)) / 1000)); frame.last = time; seconds += dt;
  try {
    let actualSpeed = 0;
    if (frozen() || coarse.matches) input.releasePointer();
    ui.pointerLock(input.pointerLocked, !coarse.matches && !frozen() && !finale);
    audio.setMusicActive(!paused());
    if (!frozen()) {
      if (lighting) {
        lighting.elapsed += dt;
        if (lighting.elapsed >= LIGHT_DURATION) finishLighting();
      }
      else if (!actor.busy) {
        const control = input.read(), cameraForward = sphereTangent(normal, follow.forward);
        const right = new THREE.Vector3().crossVectors(cameraForward, normal).normalize();
        movement.copy(right).multiplyScalar(control.x).addScaledVector(cameraForward, -control.z);
        const amount = Math.min(1, movement.length());
        if (amount > .0001) {
          const result = moveOnSphere(normal, forward, movement.normalize(), amount * (control.running ? actor.runSpeed : actor.walkSpeed) * dt,
            world.footprints, { radius: PLANET_RADIUS, playerRadius: .28, sampleRadius: world.sampleRadius });
          normal.copy(result.normal); forward.copy(result.forward);
          if (result.distance > 1e-7) { forward.lerp(sphereTangent(normal, result.direction), 1 - Math.exp(-dt * 15)); forward.copy(sphereTangent(normal, forward)); }
          actualSpeed = dt ? result.distance / dt : 0;
        }
      }
      updatePose(); if (seconds - lastSave > 5) remember();
    }
    if (started && !paused()) {
      actor.update(dt, actualSpeed); world.update(dt, state); audio.tick(seconds, state.lit.length >= 6);
      if (puzzleCelebration) {
        puzzleCelebration.elapsed += dt;
        if (puzzleCelebration.elapsed >= 7) {
          puzzleCelebration = null; puzzleTour = state.lit.includes('shrine');
          activePuzzle = puzzleTour ? nearestUnsolvedPuzzle() : null;
          lastGuideAt = -Infinity; hintUntil = 0; guidance.invalidate();
        }
      }
    }
    else if (!started) world.update(dt, state);
    nearest = findTarget(); nearestExploration = findExplorationTarget();
    if (nearestExploration) {
      const puzzle = puzzlePoints.get(nearestExploration.id);
      const enabled = nearestExploration.id === 'starter-candle' || (puzzle ? isPuzzleReady(state, nearestExploration.id) : isExplorationReady(state, nearestExploration.id) && (nearestExploration.id !== 'mural' || muralReady()));
      ui.context(nearestExploration.id === 'mural' && !muralReady() ? '等待墙绘恢复色彩' : nearestExploration.label, enabled,
        nearestExploration.id.startsWith('fox-') || /^(water-[abc]|stars-(outer|middle|inner))$/.test(nearestExploration.id) ? '转动'
          : nearestExploration.id.startsWith('chime-') ? '敲响' : nearestExploration.id === 'starter-candle' ? '拾取' : nearestExploration.id === 'gate' ? '开门' : '查看');
      marker.visible = false;
    } else if (nearest) {
      const enabled = isAvailable(state, nearest.id);
      ui.context(lampPrompt(nearest.id), enabled, '点灯');
      marker.visible = true; marker.position.copy(nearest.position).addScaledVector(nearest.normal, .04);
      marker.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), nearest.normal);
    } else { ui.context(null); marker.visible = false; }
    if (!started) {
      titleCamera();
      camera.updateMatrixWorld();
      titleProjection.copy(overviewPosition).project(camera);
    }
    else {
      if (finale) {
        if (!paused()) finale.elapsed += dt;
        if (finale.elapsed >= 8) endFinale();
      }
      if (finale) finaleCamera();
      else follow.update(paused() ? 0 : dt, { position, normal, forward }, world.obstacles);
    }
    if (actor && started) actor.root.visible = finale ? camera.position.distanceTo(position) > 1.6 : follow.boom > .8;
    lightScene(dt); if (started) ui.update(state);
    updateGuidance();
    world.colorRevival.setTitlePreview(!started, titleProjection.x * .5 + .5, pipeline.size.x);
    renderer.info.reset(); pipeline.render();
    if (new URLSearchParams(location.search).has('perf')) document.title = `樱花灯会 · ${Math.round(1 / (dt || .016))} fps · ${renderer.info.render.calls} draws`;
  } catch (error) { crashed = true; input.releasePointer(); audio.setMusicActive(false); console.error(error); remember(); ui.fatal(error.message); notifyPark('sakura:error'); }
}

try {
  renderer = new THREE.WebGLRenderer({ canvas: document.querySelector('#view'), antialias: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(1); renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.NoToneMapping;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.info.autoReset = false;
  scene = new THREE.Scene(); scene.fog = new THREE.Fog(warmFog);
  camera = new THREE.PerspectiveCamera(47, innerWidth / innerHeight, .08, 350);
  sun = new THREE.DirectionalLight(warmSun, 1.92); sun.castShadow = true;
  Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: .5, far: 110 });
  sun.shadow.bias = -.00015; sun.shadow.normalBias = .035; scene.add(sun, sun.target);
  fill = new THREE.DirectionalLight(0xc3caec, .85); scene.add(fill);
  hemi = new THREE.HemisphereLight(0xf2ebeb, 0x977d91, 1.1); scene.add(hemi);
  ui.loading('正在准备樱花小镇…');
  const district = await loadDistrictMap();
  sky = createPlanetSky(scene); world = createWorld(scene, district); world.sync(state, { instant: true });
  overviewPosition.copy(overviewNormal).multiplyScalar(world.sampleRadius(overviewNormal));
  overviewFocus.copy(overviewPosition).addScaledVector(overviewNormal, 8);
  ui.loading('', false);
  guidance = createGuidance(world.footprints); guideVisual = createGuidanceVisual(scene, world.sampleRadius);
  normal.fromArray(state.player.normal); forward.fromArray(state.player.forward); updatePose();
  marker = new THREE.Mesh(new THREE.RingGeometry(.7, .76, 48), new THREE.MeshBasicMaterial({ color: 0xffdf9a, transparent: true, opacity: .8, depthWrite: false, side: THREE.DoubleSide }));
  marker.visible = false; scene.add(marker);
  pipeline = new Pipeline(renderer, scene, camera); follow = createFollowCamera(camera);
  input = createInput(renderer.domElement, {
    isMenuOpen: () => !!ui.modal || ui.titleVisible,
    canLockPointer: () => started && !frozen() && !finale,
    onInteract: interact, onMenu: () => ui.modal ? handleUI('close') : openPause(),
    onShortcut: action => {
      if (!started || loading || finale || focusBlocked || orientationBlocked || document.hidden) return;
      if ((action === 'journal' && ui.modal === 'journal') || (action === 'pause' && ui.modal === 'pause')) return handleUI('close');
      if (ui.modal && !(action === 'hint' && ['journal', 'clue'].includes(ui.modal))) return;
      handleUI(action);
    },
    onRotate: (dx, dy) => { if (started && !paused() && !finale) follow.orbit(dx, dy); },
    onZoom: d => { if (started && !paused() && !finale) follow.zoom(d); },
  });
  input.attachJoystick();
  window.addEventListener('keydown', () => audio.unlock()); window.addEventListener('pointerdown', () => audio.unlock());
  window.addEventListener('resize', updateDevice); coarse.addEventListener('change', updateDevice);
  window.addEventListener('blur', () => { focusBlocked = true; input.clear(); remember(); });
  window.addEventListener('focus', () => { focusBlocked = false; input.clear(); });
  window.addEventListener('pagehide', () => remember());
  document.addEventListener('visibilitychange', () => { if (document.hidden) { input.clear(); remember(); } });
  renderer.domElement.addEventListener('webglcontextlost', event => { event.preventDefault(); crashed = true; audio.setMusicActive(false); remember(); ui.fatal('图形暂时中断，灯火进度已尝试保存，请重新加载。'); });
  ui.sound(audio.getEnabled());
  window.addEventListener('sakura-sound', () => {
    const enabled = audio.getEnabled();
    ui.sound(enabled); notifyPark('sakura:sound', { enabled });
  });
  ui.title(!!loadProgress()); updateDevice(); requestAnimationFrame(frame); notifyPark('sakura:ready');
  if (qaMode) window.SakuraQA = {
    get state() { return structuredClone(state); },
    get navigation() { return { footprints: world.footprints.map(f => ({ ...f, normal: f.normal.toArray(), forward: f.forward.toArray() })) }; },
    get info() { return { started, loading, busy: !!lighting || !!actor?.busy, finale: !!finale, modal: ui.modal, target: nearestExploration?.id || nearest?.id,
      explorationStep: getExplorationStep(state), navigationRevision: world.navigationRevision, muralReady: Boolean(muralReady()),
      activePuzzle, puzzleTour, candles: getCandleProgress(state), puzzles: getPuzzleProgress(state), scenery: world.expanded?.stats(),
      puzzleCelebration: puzzleCelebration?.district || null, puzzleEffects: world.expanded.feedbackState(), candleEffects: world.candles.snapshot(), characterBusy: !!actor?.busy, lightingElapsed: lighting?.elapsed || 0,
      position: position.toArray(), normal: normal.toArray(), forward: forward.toArray(),
      camera: camera.position.toArray(), cameraUp: camera.up.toArray(), cameraForward: follow.forward.toArray(), cameraDistance: follow.distance, cameraBoom: follow.boom,
      view: 'follow', guidance: guideData ? { id: guideData.id, label: guideData.label, stageId: guideData.stageId, kind: guideData.kind, coarse: guideData.coarse, detailed: !guideData.coarse || (hintUntil > seconds && hintStage === guideData.stageId), visibleWaypoints: !guideData.blocked && (!guideData.coarse || (hintUntil > seconds && hintStage === guideData.stageId)) ? guideData.waypoints.length : 0, distance: guideData.distance, blocked: guideData.blocked, direction: guideData.direction.toArray(), waypoints: guideData.waypoints.map(n => n.toArray()) } : null,
      colorRevival: world.colorRevival.snapshot(), foxfire: world.exploration.foxfire.inspect(),
      orientationBlocked, draws: renderer.info.render.calls, triangles: renderer.info.render.triangles,
      lamps: world.lamps.map(l => ({ id: l.id, position: l.position.toArray(), focus: l.focus.toArray() })),
      interactions: world.interactions.map(item => ({ id: item.id, normal: item.normal.toArray(), position: item.position.toArray(), focus: item.focus.toArray() })),
      rendering: { quality, scene: pipeline.size.toArray(), canvas: [renderer.domElement.width, renderer.domElement.height], shadowMap: sun.shadow.mapSize.toArray(), fog: { near: scene.fog.near, far: scene.fog.far } } }; },
    async start(avatar = '009') { await startGame(createState(avatar)); },
    sampleColor(lat, lon) { return world.colorRevival.sample(dir(lat, lon)); },
    teleport(lat, lon) { normal.copy(dir(lat, lon)); forward.copy(sphereTangent(normal)); updatePose(); follow.reset(normal, forward); },
    interact, skipFinale: endFinale,
    clearTestSave() { try { localStorage.removeItem(QA_SAVE_KEY); } catch {} },
  };
} catch (error) { console.error(error); ui.fatal(error.message); notifyPark('sakura:error'); }
