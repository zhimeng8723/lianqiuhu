const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

function loadCampusEnv() {
  const ctx = vm.createContext({ devicePixelRatio: 1 });
  for (const script of [
    "renderer",
    "district-light",
    "spatial-lod",
    "render-settings",
    "urban-quarter",
    "plan",
    "architecture",
    "plaza-station",
    "station-halls",
    "fountain-court",
    "island",
    "campus",
  ]) {
    const file = path.join(__dirname, "..", "assets", script + ".js");
    vm.runInContext(fs.readFileSync(file, "utf8"), ctx, { filename: file });
  }
  return {
    campus: vm.runInContext("Campus", ctx),
    Lake3D: vm.runInContext("Lake3D", ctx),
  };
}

const { campus, Lake3D } = loadCampusEnv();

test("H-district kart trial viewpoint and both tracks sit cleanly on real Lianqiu Lake geometry", async () => {
  const { buildTrack, sampleTrackAt, projectToTrack, detectUpcomingTurn } = await import("../activities/kart-race/tracks.js");

  const spot = campus.viewpoints.find(v => v.activityId === "kart-race");
  assert.ok(spot, "H district kart-race viewpoint exists");
  assert.equal(spot.zone, "H");
  assert.equal(spot.virtualOnly, true, "kart trial is shown only in virtual mode");
  assert.notEqual(campus.surface(...spot.view), null);
  assert.equal(campus.buildingAt(...spot.view, 0.35), undefined);

  const outer = buildTrack(campus, "outer");
  const inner = buildTrack(campus, "inner");
  assert.equal(outer.laps, 1);
  assert.equal(inner.laps, 2);
  assert.ok(outer.length > 3000 && outer.length < 4000, `outer length ${outer.length}`);
  assert.ok(inner.length > 1200 && inner.length < 1800, `inner length ${inner.length}`);
  assert.ok(outer.boostPads.length >= 10 && outer.itemBoxes.length >= 16);
  assert.ok(inner.boostPads.length >= 8 && inner.itemBoxes.length >= 12);
  assert.ok(outer.roadArrows.length > 80 && outer.edgeGuides.length > 160);
  assert.ok(inner.roadArrows.length > 45 && inner.edgeGuides.length > 100);
  assert.ok(outer.turnMarkers.length > 5 && inner.turnMarkers.length > 8);
  assert.ok(outer.turnMarkers.every(tm => tm.dir === 1 || tm.dir === -1));
  assert.ok(inner.turnMarkers.every(tm => tm.dir === 1 || tm.dir === -1));

  // 前方弯道预判能够准确识别内环连续急弯
  let detectedTurns = 0;
  for (let s = 0; s < inner.length; s += 20) {
    const t = detectUpcomingTurn(inner, s);
    if (t) {
      assert.ok(t.dir === 1 || t.dir === -1);
      assert.ok(t.distanceMeters >= 0 && t.distanceMeters <= 85);
      detectedTurns++;
    }
  }
  assert.ok(detectedTurns >= 8, `expected inner track upcoming turns, got ${detectedTurns}`);

  for (const track of [outer, inner]) {
    for (let i = 0; i < track.samples.length; i++) {
      const s = track.samples[i];
      const next = track.samples[(i + 1) % track.samples.length];
      assert.ok(Number.isFinite(s.x) && Number.isFinite(s.y) && Number.isFinite(s.z));
      assert.ok(Math.abs(s.y - next.y) < 2.4, `${track.id} smooth grade at ${i}: ${s.y} -> ${next.y}`);
      assert.equal(campus.buildingAt(s.x, s.z, 1.0, s.y), undefined, `${track.id} clears buildings at ${i}`);
      assert.ok(s.halfWidth >= 2.0, `${track.id} drivable width at ${i}`);
    }
    // 5-player starting grid is distinct and valid
    const grid = Array.from({ length: 5 }, (_, slot) => track.startPose(slot, 5));
    for (let i = 0; i < grid.length; i++) {
      const p = grid[i];
      assert.ok(Number.isFinite(p.x) && Number.isFinite(p.y) && Number.isFinite(p.z));
      const proj = projectToTrack(track, p.x, p.z, p.index);
      assert.ok(Math.abs(proj.lateral) <= proj.sample.halfWidth);
      for (let j = i + 1; j < grid.length; j++) {
        assert.ok(Math.hypot(p.x - grid[j].x, p.z - grid[j].z) > 2.0);
      }
    }
    const mid = sampleTrackAt(track, track.length * 0.5);
    assert.ok(Math.hypot(mid.tx, mid.tz) > 0.99);
  }

  // 外环赛道穿过西南隧道底层车行道而非顶部池塘花园
  const tunnelRoad = campus.ringRoads.find(r => r.kind === "tunnel");
  const tunnelMid = tunnelRoad.frames[Math.floor((tunnelRoad.tunnel.first + tunnelRoad.tunnel.last) / 2)];
  const tunnelProj = projectToTrack(outer, tunnelMid.x, tunnelMid.z);
  assert.ok(tunnelProj.sample.y < tunnelRoad.tunnel.roofY - 3.5, "outer track stays inside southwest tunnel bore");
});

test("ASTRA 63 appends a stable vehicle index and builds finite static and articulated geometry", async () => {
  const { buildKartModels, VEHICLE_IDS } = await import("../activities/kart-race/models.js");
  assert.deepEqual(VEHICLE_IDS, ["scooter", "shuttle", "maybach", "astra"]);
  const models = buildKartModels(Lake3D.Mesh);
  for (let i=1; i<models.boostPad.length; i+=10) {
    assert.ok(Math.abs(models.boostPad[i]) < .01, "acceleration arrows lie flat on the track");
  }
  for (const name of [
    "astra",
    "astraLive",
    "scooter",
    "shuttle",
    "maybach",
    "kartShadow",
    "boostPad",
    "itemNitro",
    "itemShield",
    "itemMystery",
    "itemBlue",
    "itemGold",
    "itemHaloBlue",
    "itemHaloGreen",
    "itemHaloGold",
    "startArch",
    "turnSign",
    "turnSignLeft",
    "turnSignRight",
    "roadArrow",
    "edgeGuide",
    "edgeGuideTurn",
    "smokeSmall",
    "smokeLarge",
    "sparkBlue",
    "sparkOrange",
    "nitroFlame",
    "shieldAura",
    "hazardCone",
  ]) {
    const buf = models[name];
    assert.ok(buf instanceof Float32Array, `${name} is Float32Array`);
    assert.ok(buf.length >= 30 && buf.length % 10 === 0, `${name} has valid vertex stride`);
    assert.ok(buf.every(Number.isFinite), `${name} vertices are finite`);
  }
});

test("kart physics handle vehicle speed tiers, drifting mini-turbo, boost, shields, anti-cheat laps, and ranking", async () => {
  const { buildTrack, sampleTrackAt } = await import("../activities/kart-race/tracks.js");
  const {
    DISPLAY_KMH_SCALE,
    VEHICLE_SPECS,
    createKartState,
    stepKartPhysics,
    applyHitSlow,
    computeRankings,
  } = await import("../activities/kart-race/physics.js");

  assert.ok(DISPLAY_KMH_SCALE >= 4.5 && DISPLAY_KMH_SCALE <= 6.5);
  assert.ok(VEHICLE_SPECS.maybach.maxSpeedMs > VEHICLE_SPECS.shuttle.maxSpeedMs);
  assert.ok(VEHICLE_SPECS.shuttle.maxSpeedMs > VEHICLE_SPECS.scooter.maxSpeedMs);
  assert.ok(VEHICLE_SPECS.maybach.maxSpeedMs <= 30, "1:1 campus speed stays comfortable and non-nauseating");

  const track = buildTrack(campus, "inner");
  const kart = createKartState({ id: "p1", name: "测试车手", vehicle: "maybach", slotIndex: 0, total: 1, track });

  // 直线加速并保持在允许的 10m 偏道边界内
  for (let i = 0; i < 45; i++) {
    stepKartPhysics(kart, { throttle: 1, steer: 0, drift: false }, 0.05, track, { campus, raceElapsedMs: i * 50 });
  }
  assert.ok(kart.speedMs > 18, `accelerated speed ${kart.speedMs}`);
  assert.ok(kart.offTrackMeters <= 10.05, `stayed within 10m off-track allowance, got ${kart.offTrackMeters}`);

  // 漂移起跳、反打控弧、集气与释放触发小喷
  const gaugeBefore = kart.boostGauge;
  let sawDriftHop = false;
  for (let i = 0; i < 16; i++) {
    const ev = stepKartPhysics(kart, { throttle: 1, steer: i < 8 ? 1 : -1, drift: true }, 0.05, track, { campus, raceElapsedMs: 4000 + i * 50 });
    if (ev.some(e => e.type === "drift-start")) sawDriftHop = true;
  }
  assert.equal(sawDriftHop, true, "initiating drift emits drift-start event");
  assert.equal(kart.driftDir, 1);
  assert.equal(kart.airborne, false, "drifting stays smoothly grounded instead of jumping on Shift");
  assert.ok(kart.boostGauge > gaugeBefore, "drifting charges boost gauge");
  assert.ok(Number.isFinite(kart.travelYaw), "tracks smoothed travel heading for stable camera");
  const releaseEvents = stepKartPhysics(kart, { throttle: 1, steer: 0, drift: false }, 0.05, track, { campus, raceElapsedMs: 4900 });
  assert.ok(releaseEvents.some(e => e.type === "mini-turbo"), "releasing drift triggers mini-turbo");
  assert.ok(kart.miniTurboSec > 0);

  // 护盾抵消干扰减速，无护盾则减速
  kart.shieldRemainingSec = 4;
  const speedPre = kart.speedMs;
  assert.equal(applyHitSlow(kart, 1.5), false);
  assert.equal(kart.shieldRemainingSec, 0);
  assert.equal(kart.speedMs, speedPre);
  assert.equal(applyHitSlow(kart, 1.5), true);
  assert.ok(kart.speedMs < speedPre);

  // 防倒车刷圈与正常检查点完赛判定
  const racer = createKartState({ id: "r1", name: "车手A", vehicle: "shuttle", slotIndex: 0, total: 2, track });
  racer.passedStart = true;
  racer.lapStartMs = 0;
  // 未经检查点直接越线不应加圈
  const nearEnd = sampleTrackAt(track, track.length - 0.8);
  racer.x = nearEnd.x;
  racer.z = nearEnd.z;
  racer.trackS = track.length - 0.8;
  racer.trackIndex = nearEnd.index;
  racer.yaw = nearEnd.yaw;
  racer.travelYaw = nearEnd.yaw;
  racer.vx = Math.sin(nearEnd.yaw) * 24;
  racer.vz = -Math.cos(nearEnd.yaw) * 24;
  racer.speedMs = 24;
  stepKartPhysics(racer, { throttle: 1, steer: 0 }, 0.05, track, { campus, raceElapsedMs: 25000 });
  assert.equal(racer.lap, 1, "skipping checkpoints cannot advance lap");

  // 通过全部检查点后正常跨线进入第 2 圈，再完赛
  racer.checkpointMask = 7;
  racer.x = nearEnd.x;
  racer.z = nearEnd.z;
  racer.trackS = track.length - 0.8;
  racer.trackIndex = nearEnd.index;
  racer.yaw = nearEnd.yaw;
  racer.travelYaw = nearEnd.yaw;
  racer.vx = Math.sin(nearEnd.yaw) * 24;
  racer.vz = -Math.cos(nearEnd.yaw) * 24;
  racer.speedMs = 24;
  const lapEvents = stepKartPhysics(racer, { throttle: 1, steer: 0 }, 0.05, track, { campus, raceElapsedMs: 30000 });
  assert.ok(lapEvents.some(e => e.type === "lap" && e.lap === 2));
  assert.equal(racer.lap, 2);

  racer.checkpointMask = 7;
  racer.x = nearEnd.x;
  racer.z = nearEnd.z;
  racer.trackS = track.length - 0.8;
  racer.trackIndex = nearEnd.index;
  racer.yaw = nearEnd.yaw;
  racer.travelYaw = nearEnd.yaw;
  racer.vx = Math.sin(nearEnd.yaw) * 24;
  racer.vz = -Math.cos(nearEnd.yaw) * 24;
  racer.speedMs = 24;
  const finEvents = stepKartPhysics(racer, { throttle: 1, steer: 0 }, 0.05, track, { campus, raceElapsedMs: 62000 });
  assert.ok(finEvents.some(e => e.type === "finish"));
  assert.equal(racer.finished, true);

  const other = createKartState({ id: "r2", name: "车手B", vehicle: "scooter", slotIndex: 1, total: 2, track });
  other.totalProgress = 900;
  const ranked = computeRankings([other, racer]);
  assert.equal(ranked[0].id, "r1");
});

test("boost pads keep the kart grounded while accelerating, widening FOV and preserving typed 3D rewards", async () => {
  const { buildTrack, sampleTrackAt } = await import("../activities/kart-race/tracks.js");
  const { createKartState, stepKartPhysics } = await import("../activities/kart-race/physics.js");
  const { CAMERA_PRESETS, createCameraState, stepChaseCamera } = await import("../activities/kart-race/camera.js");

  const outer = buildTrack(campus, "outer");
  // 所有奖励物均有明确类型与地面锚点，涵盖氮气瓶、护盾徽章与金色幸运星
  const kinds = new Set(outer.itemBoxes.map(b => b.kind));
  assert.ok(kinds.has("nitro") && kinds.has("shield") && kinds.has("mystery"), "track exposes all 3 distinct reward kinds");
  assert.ok(outer.itemBoxes.every(b => Number.isFinite(b.groundY) && b.y > b.groundY + 0.8));

  // 过板只获得水平推进，镜头保持速度反馈。
  const pad = outer.boostPads[0];
  const kart = createKartState({ id: "pad1", name: "贴地测试", vehicle: "maybach", slotIndex: 0, total: 1, track: outer });
  kart.x = pad.x;
  kart.y = pad.y;
  kart.groundY = pad.y;
  kart.prevSurfaceY = pad.y;
  kart.z = pad.z;
  kart.yaw = pad.yaw;
  kart.travelYaw = pad.yaw;
  kart.speedMs = 22;
  kart.vx = Math.sin(pad.yaw) * 22;
  kart.vz = -Math.cos(pad.yaw) * 22;

  const camState = createCameraState(kart, CAMERA_PRESETS.standard);
  let pads = 0, sawBoostFovWiden = false;
  for (let i = 0; i < 36; i++) {
    const ev = stepKartPhysics(kart, { throttle: 1 }, 0.04, outer, { campus, raceElapsedMs: 1000 + i * 40 });
    pads += ev.filter(e => e.type === "boost-pad").length;
    assert.ok(!ev.some(e => ["takeoff", "land", "landing-boost"].includes(e.type)));
    assert.equal(kart.airborne, false);
    assert.equal(kart.vy, 0);
    assert.ok(Math.abs(kart.y-kart.groundY) < .05);
    const cam = stepChaseCamera(camState, kart, outer, CAMERA_PRESETS.standard, kart.boostRemainingSec > 0, 0.04);
    if (cam.zoom < CAMERA_PRESETS.standard.zoom - 0.05) sawBoostFovWiden = true;
  }
  assert.equal(pads, 1);
  assert.ok(kart.speedMs > 27 && kart.boostGauge > .5);
  assert.equal(sawBoostFovWiden, true);

  // 拾取氮气瓶 / 护盾徽章所见即所得
  const cooldowns = new Map();
  const nitroBox = outer.itemBoxes.find(b => b.kind === "nitro");
  const shieldBox = outer.itemBoxes.find(b => b.kind === "shield");
  kart.item = null;
  kart.x = nitroBox.x;
  kart.z = nitroBox.z;
  const pickNitro = stepKartPhysics(kart, { throttle: 0, steer: 0 }, 0.02, outer, { campus, raceElapsedMs: 5000, itemBoxCooldowns: cooldowns });
  assert.ok(pickNitro.some(e => e.type === "item-pickup" && e.item === "nitro"));
  assert.equal(kart.item, "nitro");

  kart.item = null;
  kart.x = shieldBox.x;
  kart.z = shieldBox.z;
  const pickShield = stepKartPhysics(kart, { throttle: 0, steer: 0 }, 0.02, outer, { campus, raceElapsedMs: 5100, itemBoxCooldowns: cooldowns });
  assert.ok(pickShield.some(e => e.type === "item-pickup" && e.item === "shield"));
  assert.equal(kart.item, "shield");

  // 同一排道具横向间隔足够大，直行穿过中线只会吃到一个，不会连环吞掉整排
  const clusterSample = outer.itemBoxes.filter(b => Math.abs(b.s - outer.itemBoxes[0].s) < 0.01);
  assert.equal(clusterSample.length, 3);
  const sortedLats = clusterSample.map(b => b.lateral).sort((a, b) => a - b);
  assert.ok(sortedLats[1] - sortedLats[0] >= 2.2 && sortedLats[2] - sortedLats[1] >= 2.2, `expected >= 2.2m lateral spacing, got ${sortedLats}`);
  const passCooldowns = new Map();
  const centerBox = clusterSample.find(b => Math.abs(b.lateral) < 0.01);
  const passSp = sampleTrackAt(outer, centerBox.s - 2.0);
  kart.item = null;
  kart.boostGauge = 0;
  kart.x = passSp.x;
  kart.y = passSp.y;
  kart.z = passSp.z;
  kart.yaw = passSp.yaw;
  kart.speedMs = 20;
  kart.vx = Math.sin(passSp.yaw) * 20;
  kart.vz = Math.cos(passSp.yaw) * 20;
  for (let i = 0; i < 12; i++) {
    stepKartPhysics(kart, { throttle: 1, steer: 0 }, 0.02, outer, { campus, raceElapsedMs: 6000 + i * 20, itemBoxCooldowns: passCooldowns });
  }
  const triggeredInCluster = clusterSample.filter(b => passCooldowns.has(b.id));
  assert.equal(triggeredInCluster.length, 1, `driving straight through cluster should only pick up 1 box, got ${triggeredInCluster.length}`);
});

test("两条赛道的所有加速板均贴地，坡度突变不会在板上触发腾空", async () => {
  const { buildTrack, sampleTrackAt } = await import("../activities/kart-race/tracks.js");
  const { createKartState, stepKartPhysics } = await import("../activities/kart-race/physics.js");
  for (const id of ["outer", "inner"]) {
    const track = buildTrack(campus, id);
    for (const pad of track.boostPads) {
      const sp = sampleTrackAt(track, pad.s);
      const kart = createKartState({ track, vehicle:"astra" });
      Object.assign(kart, {x:pad.x, y:pad.y+.18, prevSurfaceY:pad.y+.18, groundY:sp.y, z:pad.z, yaw:sp.yaw,
        trackS:sp.s, trackIndex:sp.index, speedMs:25, vx:sp.tx*25, vz:sp.tz*25});
      const events = stepKartPhysics(kart, { throttle:1 }, 1/120, track, { campus });
      assert.ok(events.some(e=>e.type==="boost-pad" && e.padId===pad.id), pad.id);
      assert.ok(!events.some(e=>e.type==="takeoff"));
      assert.equal(kart.y, kart.groundY);
      assert.equal(kart.vy, 0);
    }
  }
});

test("finish locks the result while the kart coasts and the victory camera sweeps to the front", async () => {
  const { buildTrack, sampleTrackAt } = await import("../activities/kart-race/tracks.js");
  const { createKartState, stepKartPhysics, FINISH_ROLL_MS } = await import("../activities/kart-race/physics.js");
  const { CAMERA_PRESETS, createCameraState, stepChaseCamera, stepVictoryCamera } = await import("../activities/kart-race/camera.js");

  const outer = buildTrack(campus, "outer");
  const kart = createKartState({ id: "v1", name: "冠军车手", vehicle: "maybach", slotIndex: 0, total: 1, track: outer });
  const sp = sampleTrackAt(outer, outer.length-.25);
  Object.assign(kart, { x:sp.x, y:sp.y, z:sp.z, groundY:sp.y, yaw:sp.yaw, travelYaw:sp.yaw,
    trackIndex:sp.index, trackS:sp.s, speedMs:24, vx:sp.tx*24, vz:sp.tz*24, passedStart:true, checkpointMask:7 });
  const events = stepKartPhysics(kart, { throttle:1 }, .03, outer, { campus, raceElapsedMs:118500 });
  assert.equal(events.filter(e=>e.type==="finish").length, 1);
  const speed = kart.speedMs, startS = kart.trackS, progress = kart.totalProgress;
  assert.ok(speed > 23);
  assert.equal(kart.finishTimeMs, 118500);

  const camState = createCameraState(kart, CAMERA_PRESETS.standard);
  const startCam = stepChaseCamera(camState, kart, outer, CAMERA_PRESETS.standard, false, 0.05);
  assert.ok(startCam.eye.every(Number.isFinite));

  // 全油门、道具和复位不能干扰冲线，车速连续回落，镜头从车尾环绕至车头。
  let frontHeroSeen = false;
  let camAtStart = null;
  for (let i = 0; i <= 75; i++) {
    const previous = kart.speedMs;
    assert.deepEqual(stepKartPhysics(kart, { throttle: 1, boost: true, reset: true }, 0.05, outer, { campus, raceElapsedMs: 118500 + i * 50 }), []);
    assert.ok(kart.speedMs <= previous && previous-kart.speedMs < 1);
    assert.equal(kart.totalProgress, progress);
    assert.equal(kart.finishTimeMs, 118500);
    if (i*50 < FINISH_ROLL_MS) assert.ok(kart.speedMs > 0);
    if (i*50 === FINISH_ROLL_MS/2) assert.ok(Math.abs(kart.speedMs-speed*.5) < .01);
    const cam = stepVictoryCamera(camState, kart, i * 0.05, 0.05, { spectatingRacing: false, campus });
    assert.ok(cam.eye.every(Number.isFinite) && Number.isFinite(cam.yaw) && Number.isFinite(cam.pitch));
    if (i === 0) camAtStart = cam;
    const fx = Math.sin(kart.travelYaw);
    const fz = -Math.cos(kart.travelYaw);
    const ex = cam.eye[0] - kart.x;
    const ez = cam.eye[2] - kart.z;
    if (i >= 35 && ex * fx + ez * fz > 2.0) frontHeroSeen = true;
  }
  assert.equal(kart.speedMs, 0);
  assert.ok(Math.abs(kart.trackS-startS-speed*FINISH_ROLL_MS/2000) < .01);
  assert.equal(frontHeroSeen, true, "victory camera sweeps smoothly in front of kart to watch it sprint");
  assert.ok(camAtStart && Math.hypot(camAtStart.eye[0] - startCam.eye[0], camAtStart.eye[2] - startCam.eye[2]) < 3.0, "smooth transition from chase cam");

  // 切换观战仍在冲刺的对手时，镜头平滑切至后侧转播视角
  const specCam = stepVictoryCamera(camState, kart, 2.0, 0.05, { spectatingRacing: true, campus });
  assert.ok(specCam.eye.every(Number.isFinite) && Number.isFinite(specCam.yaw));
});

test("kart physics allow up to 10m off-track driving while protecting against water drops and buildings", async () => {
  const { buildTrack, sampleTrackAt } = await import("../activities/kart-race/tracks.js");
  const {
    OFF_TRACK_MARGIN_METERS,
    createKartState,
    stepKartPhysics,
  } = await import("../activities/kart-race/physics.js");

  assert.equal(OFF_TRACK_MARGIN_METERS, 10);

  // 1. 开阔区域（无建筑阻挡）允许偏离跑道边缘最多 10m，并在 10m 上限处平滑拦截
  const outer = buildTrack(campus, "outer");
  const wideKart = createKartState({ id: "w1", name: "越界测试", vehicle: "scooter", slotIndex: 0, total: 1, track: outer });
  const straight = sampleTrackAt(outer, 40);
  wideKart.x = straight.x;
  wideKart.y = straight.y;
  wideKart.z = straight.z;
  wideKart.trackS = straight.s;
  wideKart.trackIndex = straight.index;
  // 朝向跑道右侧斜切驶出跑道
  wideKart.yaw = straight.yaw + Math.PI / 2;
  wideKart.speedMs = 20;
  wideKart.vx = Math.sin(wideKart.yaw) * 20;
  wideKart.vz = -Math.cos(wideKart.yaw) * 20;
  let maxOffTrack = 0;
  for (let i = 0; i < 40; i++) {
    stepKartPhysics(wideKart, { throttle: 1, steer: 0 }, 0.05, outer, { campus: null, raceElapsedMs: i * 50 });
    if (wideKart.offTrackMeters > maxOffTrack) maxOffTrack = wideKart.offTrackMeters;
  }
  assert.ok(maxOffTrack > 8.5, `expected kart to drive freely into 10m off-track margin, got ${maxOffTrack}`);
  assert.ok(wideKart.offTrackMeters <= OFF_TRACK_MARGIN_METERS + 0.05, `off-track clamped at 10m, got ${wideKart.offTrackMeters}`);

  // 2. 真实园区几何中，开阔路段草坪/广场允许偏出跑道超过 3m，但绝不穿入任何建筑
  const realOpenKart = createKartState({ id: "w2", name: "实景借道", vehicle: "shuttle", slotIndex: 0, total: 1, track: outer });
  let foundRealOffTrack = 0;
  for (let s = 20; s < outer.length; s += 45) {
    const sp = sampleTrackAt(outer, s);
    for (const side of [-1, 1]) {
      realOpenKart.x = sp.x;
      realOpenKart.y = sp.y;
      realOpenKart.z = sp.z;
      realOpenKart.trackS = sp.s;
      realOpenKart.trackIndex = sp.index;
      realOpenKart.yaw = sp.yaw + side * (Math.PI / 2);
      realOpenKart.speedMs = 18;
      realOpenKart.vx = Math.sin(realOpenKart.yaw) * 18;
      realOpenKart.vz = -Math.cos(realOpenKart.yaw) * 18;
      for (let i = 0; i < 20; i++) {
        stepKartPhysics(realOpenKart, { throttle: 1, steer: 0 }, 0.05, outer, { campus, raceElapsedMs: i * 50 });
        assert.equal(
          campus.buildingAt(realOpenKart.x, realOpenKart.z, 0.4, realOpenKart.y),
          undefined,
          `never clips into building at s=${s}`,
        );
        if (realOpenKart.offTrackMeters > foundRealOffTrack) foundRealOffTrack = realOpenKart.offTrackMeters;
      }
    }
  }
  assert.ok(foundRealOffTrack > 4.0, `expected real campus open areas to allow >4m off-track driving, got ${foundRealOffTrack}`);

  // 3. 驶向内环月亮桥侧边栏杆时不会坠入练秋湖水面
  const inner = buildTrack(campus, "inner");
  const bridgePoint = campus.mapPoint([908, 646]); // 月亮桥跨湖中段
  let bestBridgeSample = inner.samples[0];
  let bestDist = Infinity;
  for (const sp of inner.samples) {
    const d = Math.hypot(sp.x - bridgePoint[0], sp.z - bridgePoint[1]);
    if (d < bestDist) {
      bestDist = d;
      bestBridgeSample = sp;
    }
  }
  const bridgeKart = createKartState({ id: "w3", name: "桥梁护栏", vehicle: "maybach", slotIndex: 0, total: 1, track: inner });
  bridgeKart.x = bestBridgeSample.x;
  bridgeKart.y = bestBridgeSample.y;
  bridgeKart.z = bestBridgeSample.z;
  bridgeKart.trackS = bestBridgeSample.s;
  bridgeKart.trackIndex = bestBridgeSample.index;
  bridgeKart.yaw = bestBridgeSample.yaw + Math.PI / 2;
  bridgeKart.speedMs = 16;
  bridgeKart.vx = Math.sin(bridgeKart.yaw) * 16;
  bridgeKart.vz = -Math.cos(bridgeKart.yaw) * 16;
  for (let i = 0; i < 25; i++) {
    stepKartPhysics(bridgeKart, { throttle: 1, steer: 0 }, 0.05, inner, { campus, raceElapsedMs: i * 50 });
    assert.notEqual(campus.surface(bridgeKart.x, bridgeKart.z, bridgeKart.y), null, "stays on solid bridge surface, never falls in lake");
    assert.ok(Math.abs(bridgeKart.y - bestBridgeSample.y) < 1.5, "stays at bridge deck height");
  }
});

test("kart matches in its own GOBE room and never publishes a racer to park visitors", async t => {
  const { OnlinePark } = await import("../multiplayer/park.js");
  const { KartRoomSession } = await import("../activities/kart-race/network.js");
  const { createGobeFixture } = require("../activities/kart-race/gobe-fixture.cjs");
  const fixture = createGobeFixture();
  const stroller = new OnlinePark({
    name: "游客", pose: () => [0, 2, 0, 0], status() {},
  }, fixture.service("stroller"));
  const host = new KartRoomSession({ name: "房主", trackId: "inner", vehicle: "maybach" }, fixture.service("host"));
  const guest = new KartRoomSession({ name: "车手", vehicle: "astra" }, fixture.service("guest"));
  t.after(() => Promise.all([host.close(), guest.close(), stroller.stop()]));
  await stroller.start();
  await host.autoMatch();
  await guest.autoMatch();

  assert.equal(fixture.rooms.length, 2);
  const [park, race] = fixture.rooms;
  assert.equal(park.roomType, "lianqiu-legacy-tour-v2");
  assert.equal(race.roomType, "lianqiu-kart-race-v1");
  assert.deepEqual(JSON.parse(race.customRoomProperties), { game: "lianqiu-kart-race", version: 1 });
  assert.equal(host.lobbyId, guest.lobbyId);
  assert.notEqual(host.lobbyId, park.id);
  assert.equal(guest.trackId, "inner");
  assert.equal(host.startRace(), true);
  await new Promise(setImmediate);
  for (const racer of [host, guest]) {
    racer.setRacingActive(() => ({ x: 120, y: 7.5, z: -20, yaw: 1.1, speedMs: 42, vehicle: racer.vehicle }));
    racer.lastStateSendAt = -Infinity;
    racer.tickSync();
  }
  assert.equal(host.sampleRemote("guest").vehicle, "astra");
  assert.equal(guest.sampleRemote("host").vehicle, "maybach");
  host.sendItemEvent({ type: "emp" });
  host.reportLocalFinish(58400);
  guest.reportLocalFinish(64200);
  assert.ok(fixture.frames.length >= 2);
  assert.ok(fixture.messages.some(m => JSON.parse(m.msg)[2] === "end"));
  assert.ok([...fixture.frames, ...fixture.messages].every(m => m.roomId === race.id));
  assert.deepEqual(park.players.map(p => p.playerId), ["stroller"]);
  clearTimeout(stroller.poll);
  await stroller.refresh();
  assert.equal(stroller.count, 1);
  assert.deepEqual(stroller.visitors(), []);
});

test("boost acceleration ramps smoothly without single-frame jump and decays smoothly after boost ends", async () => {
  const { buildTrack, sampleTrackAt } = await import("../activities/kart-race/tracks.js");
  const { VEHICLE_SPECS, createKartState, stepKartPhysics } = await import("../activities/kart-race/physics.js");

  const track = buildTrack(campus, "inner");
  const spec = VEHICLE_SPECS.shuttle;
  const kart = createKartState({ id: "smooth1", name: "平顺测试", vehicle: "shuttle", slotIndex: 0, total: 1, track });
  kart.speedMs = 10;
  kart.vx = Math.sin(kart.yaw) * 10;
  kart.vz = -Math.cos(kart.yaw) * 10;
  kart.boostGauge = 1.0;

  // 触发手动氮气时，单帧增量应平滑受控（不瞬间跳表到极速）
  const dt = 0.02;
  stepKartPhysics(kart, { throttle: 1, steer: 0, boost: true }, dt, track, { campus, raceElapsedMs: 100 });
  assert.ok(kart.boostRemainingSec > 0);
  assert.ok(kart.speedMs > 10 && kart.speedMs < 12, `single-frame boost gain should be smooth, got ${kart.speedMs}`);

  // 持续加速到接近氮气极速
  for (let i = 0; i < 40; i++) {
    stepKartPhysics(kart, { throttle: 1, steer: 0 }, dt, track, { campus, raceElapsedMs: 200 + i * 20 });
  }
  assert.ok(kart.speedMs > spec.maxSpeedMs + 4, `reached boost speed, got ${kart.speedMs}`);

  // 加速结束那一帧，保持全油门时速度不应单帧硬截断回 maxSpeedMs，而是随惯性平滑回落
  kart.boostRemainingSec = 0.01;
  kart.miniTurboSec = 0;
  const speedBeforeEnd = kart.speedMs;
  stepKartPhysics(kart, { throttle: 1, steer: 0 }, dt, track, { campus, raceElapsedMs: 2000 });
  assert.equal(kart.boostRemainingSec, 0);
  assert.ok(kart.speedMs > spec.maxSpeedMs + 3, `speed should not hard-clamp on boost end, got ${kart.speedMs} from ${speedBeforeEnd}`);
  assert.ok(kart.speedMs <= speedBeforeEnd, "speed starts decaying smoothly after boost ends");

  // 约 1 秒内平稳回落至正常极速
  for (let i = 0; i < 60; i++) {
    stepKartPhysics(kart, { throttle: 1, steer: 0 }, dt, track, { campus, raceElapsedMs: 2100 + i * 20 });
  }
  assert.ok(Math.abs(kart.speedMs - spec.maxSpeedMs) < 0.3, `settles smoothly to maxSpeedMs, got ${kart.speedMs}`);
});

test("湖心双桥沿园区桥面闭合，四种车型可依次过线并连续漂移跑完两圈", async () => {
  const { buildTrack, projectToTrack, sampleTrackAt } = await import("../activities/kart-race/tracks.js");
  const { createKartState, stepKartPhysics, VEHICLE_SPECS } = await import("../activities/kart-race/physics.js");
  const track = buildTrack(campus, "inner");
  assert.ok(Math.abs(track.length - 1330) < 15);
  const start = campus.mapPoint([898, 730]);
  assert.ok(Math.hypot(track.samples[0].x - start[0], track.samples[0].z - start[1]) < 1);
  const spans = ["彩虹桥", "月亮桥（中央大道一号桥）"].map(name => {
    const bridge = campus.bridges.find(b => b.name === name);
    const ends = [bridge.start, bridge.end].map(point => {
      const hit = projectToTrack(track, ...point);
      assert.ok(hit.distSq < 4, name + " bridgehead");
      return hit.s;
    });
    return ends.sort((a, b) => a - b);
  });
  assert.ok(spans[0][1] < spans[1][0]);
  for (const vehicle of Object.keys(VEHICLE_SPECS)) {
    const kart = createKartState({ track, vehicle, id: vehicle });
    const masks = [], driftSides = new Set();
    let laps = 0, finishes = 0;
    for (let tick = 0; tick < 6000 && !kart.finished; tick++) {
      const lookahead = 6 + kart.speedMs * 0.26;
      const aim = sampleTrackAt(track, kart.trackS + lookahead);
      const yawError = Math.atan2(aim.x - kart.x, kart.z - aim.z) - kart.yaw;
      const steer = Math.max(-1, Math.min(1, 2.8 * Math.atan2(Math.sin(yawError), Math.cos(yawError))));
      const near = sampleTrackAt(track, kart.trackS + lookahead * 0.75);
      const bend = Math.max(Math.abs(near.curvature), Math.abs(aim.curvature));
      const speedLimit = bend > 0.035 ? 14 : bend > 0.018 ? 18 : VEHICLE_SPECS[vehicle].maxSpeedMs;
      const input = { steer, throttle: kart.speedMs > speedLimit + 1 ? -0.75 : 1,
        drift: Math.abs(steer) > 0.25 && bend > 0.016 && Math.sign(steer) === Math.sign(aim.curvature) };
      const maskBefore = kart.checkpointMask, driftBefore = kart.driftDir;
      const events = stepKartPhysics(kart, input, 1 / 30, track, { campus, raceElapsedMs: tick * 1000 / 30 });
      if (maskBefore !== kart.checkpointMask) masks.push(kart.checkpointMask);
      if (spans.some(([from, to]) => kart.trackS >= from && kart.trackS <= to)) {
        assert.equal(kart.offTrackMeters, 0, vehicle + " stays on the bridge");
        assert.notEqual(campus.surface(kart.x, kart.z, kart.groundY), null);
      }
      for (const event of events) {
        if (event.type === "lap") laps++;
        if (event.type === "finish") finishes++;
        if (event.type === "mini-turbo" && kart.trackS > spans[0][1] && kart.trackS < spans[1][0]) {
          driftSides.add(driftBefore);
        }
      }
    }
    assert.deepEqual(masks, [1, 3, 7, 0, 1, 3, 7, 0], vehicle);
    assert.deepEqual(driftSides, new Set([-1, 1]), vehicle + " releases both left and right drifts in G");
    assert.equal(laps, 1);
    assert.equal(finishes, 1);
  }
});

test("内环检查线允许内外线并行，拒绝漏门、抄街角和逆向穿门", async () => {
  const { buildTrack } = await import("../activities/kart-race/tracks.js");
  const { createKartState, stepKartPhysics } = await import("../activities/kart-race/physics.js");
  const track = buildTrack(campus, "inner");
  const kart = createKartState({ track, id: "gate-test" });
  kart.passedStart = true;
  let raceElapsedMs = 0;
  function cross(gate, lateral = 0, direction = 1, terrain = campus) {
    const yaw = gate.yaw + (direction < 0 ? Math.PI : 0);
    const fx = Math.sin(yaw), fz = -Math.cos(yaw);
    Object.assign(kart, { x: gate.x + lateral * gate.nx - fx * 0.35, z: gate.z + lateral * gate.nz - fz * 0.35,
      y: gate.y, groundY: gate.y, prevSurfaceY: gate.y, trackIndex: gate.index, trackS: gate.s,
      yaw, travelYaw: yaw, speedMs: 20, vx: fx * 20, vz: fz * 20 });
    raceElapsedMs += 5000;
    return stepKartPhysics(kart, { throttle: 1 }, 0.05, track, { campus: terrain, raceElapsedMs });
  }
  const [court, north, south] = track.checkpoints;
  assert.equal(track.gateMarkers.length, 8);
  for (const { x, y, z } of track.gateMarkers) {
    assert.equal(campus.surface(x, z, y), y, "marker rests on terrain");
    assert.ok(!campus.buildingAt(x, z, 0.85, y), "marker stays visible outside buildings");
  }
  cross(north);
  cross(court, 0, -1);
  assert.equal(kart.checkpointMask, 0);
  for (const lateral of [-1.5, 1.5, -court.halfWidth - 10, court.halfWidth + 10]) {
    kart.checkpointMask = 0;
    cross(court, lateral);
    assert.equal(kart.checkpointMask, 1, "both D8 lines count");
  }
  cross(north, north.halfWidth + 10.1, 1, null);
  cross(south);
  assert.equal(kart.checkpointMask, 1, "cutting outside G gate cannot collect the following gate");
  assert.ok(cross(track.samples[0]).some(e => e.type === "missed-checkpoint"));
  assert.equal(kart.lap, 1);
  assert.equal(kart.checkpointMask, 0);
  // 北侧直道从路缘到 10 米之间均可行驶，超出后夹回到同一边界。
  for (const side of [-1, 1]) {
    for (const distance of [2.5, 9.9, 10, 10.5]) {
      cross(north, side * (north.halfWidth + distance), 1, null);
      const lateral = (kart.x - north.x) * north.nx + (kart.z - north.z) * north.nz;
      assert.ok(Math.abs(lateral - side * (north.halfWidth + Math.min(distance, 10))) < 0.01);
    }
  }
  // 在开阔地隔离赛道边界规则，直接经过两侧 10 米端点，涵盖发车、计圈与完赛。
  const start = track.samples[0];
  kart.passedStart = false;
  for (const side of [-1, 1]) {
    const crossShoulder = (gate, direction = 1) => cross(gate, side * (gate.halfWidth + 10), direction, null);
    if (!kart.passedStart) {
      crossShoulder(start);
      assert.ok(kart.passedStart, "start from the shoulder");
    }
    crossShoulder(court, -1);
    crossShoulder(north);
    assert.equal(kart.checkpointMask, 0, "reverse and out-of-order shoulder crossings are ignored");
    for (const [i, gate] of track.checkpoints.entries()) {
      crossShoulder(gate);
      assert.equal(kart.checkpointMask, (1 << (i + 1)) - 1, "ordered crossing at the shoulder limit");
    }
    const events = crossShoulder(start);
    assert.ok(events.some(e => e.type === (side < 0 ? "lap" : "finish")));
  }
});

test("外环四车独立发车，三名电脑车手可以跑完全圈并在倒计时内冲线", async () => {
  const { buildTrack } = await import("../activities/kart-race/tracks.js");
  const { createKartState } = await import("../activities/kart-race/physics.js");
  const { createSoloRace, stepSoloRace } = await import("../activities/kart-race/solo-race.js");
  const track = buildTrack(campus, "outer");
  const player = createKartState({ track, id:"local", vehicle:"astra", slotIndex:2, total:4 });
  const race = createSoloRace(track, player);
  const world = { campus, itemBoxCooldowns:new Map(), hazards:[], rng:()=>.77 };
  assert.equal(new Set(race.racers.map(r=>r.slotIndex)).size, 4);
  for (let tick=0; tick<6000 && !race.results; tick++) {
    world.raceElapsedMs = tick*1000/30;
    stepSoloRace(race, {}, 1/30, track, world);
  }
  assert.equal(race.results.length, 4);
  assert.ok(race.rivals.every(r=>r.finished && r.lap===1 && r.totalProgress>=track.length));
  assert.deepEqual(race.results.map(r=>r.finished), [true,true,true,false]);
  assert.equal(race.results[3].id, player.id);
});

test("双桥单人四车共用物理和计圈，晚发车后可以换线和用道具追回", async () => {
  const { buildTrack, sampleTrackAt } = await import("../activities/kart-race/tracks.js");
  const { createKartState } = await import("../activities/kart-race/physics.js");
  const { createSoloRace, stepSoloRace, soloResults } = await import("../activities/kart-race/solo-race.js");
  const track = buildTrack(campus, "inner");
  const player = createKartState({ id: "local", vehicle: "shuttle", slotIndex: 2, total: 4, track });
  const race = createSoloRace(track, player);
  const world = { campus, itemBoxCooldowns: new Map(), hazards: [], rng: () => 0.77 };
  const grid = race.racers.map(k => [k.x, k.z].join(","));
  assert.equal(new Set(grid).size, 4);
  let maxDeficit = 0, itemsUsed = 0;
  for (let tick = 0; tick < 6600 && !race.results; tick++) {
    world.raceElapsedMs = tick * 1000 / 30;
    world.hazards = world.hazards.filter(h => h.expireAtMs > world.raceElapsedMs);
    const reach = 6 + player.speedMs * 0.26;
    const aim = sampleTrackAt(track, player.trackS + reach);
    const near = sampleTrackAt(track, player.trackS + reach * 0.75);
    const blocker = race.rivals.find(k => !k.finished && k.totalProgress > player.totalProgress &&
      k.totalProgress < player.totalProgress + 14 && Math.abs(k.lateral) < 2.4);
    const lane = blocker ? (blocker.lateral > 0 ? -1 : 1) * Math.min(2.7, aim.halfWidth - 1) : 0;
    const yaw = Math.atan2(aim.x + lane * aim.nx - player.x, player.z - aim.z - lane * aim.nz);
    const delta = yaw - player.yaw;
    const steer = Math.max(-1, Math.min(1, 2.8 * Math.atan2(Math.sin(delta), Math.cos(delta))));
    const bend = Math.max(Math.abs(aim.curvature), Math.abs(near.curvature));
    const target = bend > 0.035 ? 14 : bend > 0.018 ? 18 : 24.5;
    const brake = (bend > 0.014 || player.boostRemainingSec <= 0) && player.speedMs > target + 1;
    const events = stepSoloRace(race, {
      steer, throttle: tick < 60 ? 0 : brake ? -0.75 : 1,
      drift: Math.abs(steer) > 0.25 && bend > 0.016 && Math.sign(steer) === Math.sign(aim.curvature),
      useItem: Boolean(player.item) && (player.item !== "nitro" || bend < 0.015),
      boost: player.boostGauge > 0.5 && bend < 0.012 && player.boostRemainingSec <= 0,
    }, 1 / 30, track, world);
    itemsUsed += events.filter(e => e.type === "item-used").length;
    maxDeficit = Math.max(maxDeficit, ...race.rivals.map(k => k.totalProgress - player.totalProgress));
  }
  const rows = soloResults(race);
  assert.ok(maxDeficit > 25 && itemsUsed > 0);
  assert.deepEqual(rows, race.results);
  const finishers = rows.filter(r => r.finished);
  assert.ok(finishers.length > 0);
  assert.deepEqual(rows.slice(0, finishers.length), finishers);
  assert.ok(finishers.every(r => r.finishTimeMs > 0 && r.finishTimeMs <= finishers[0].finishTimeMs + 10000));
  assert.ok(race.racers.filter(k => k.finished).every(k => k.lap === 2 && k.checkpointMask === 0));
  assert.ok(rows.find(r => r.id === "local").rank < 4);
  assert.deepEqual(finishers.map(r => r.finishTimeMs), finishers.map(r => r.finishTimeMs).sort((a, b) => a - b));
});

test("双桥首车冲线后只计时一次，全员冲线或满十秒即锁定排名", async () => {
  const { buildTrack } = await import("../activities/kart-race/tracks.js");
  const { createKartState } = await import("../activities/kart-race/physics.js");
  const { createSoloRace, stepSoloRace } = await import("../activities/kart-race/solo-race.js");
  const track = buildTrack(campus, "inner");
  const gate = track.samples[0];
  function readyToFinish(kart) {
    Object.assign(kart, { passedStart: true, lap: track.laps, checkpointMask: 7,
      x: gate.x - gate.tx * 0.25, z: gate.z - gate.tz * 0.25, groundY: gate.y, y: gate.y,
      trackIndex: gate.index, trackS: track.length - 0.25, yaw: gate.yaw, travelYaw: gate.yaw,
      speedMs: 20, vx: gate.tx * 20, vz: gate.tz * 20 });
  }
  for (const early of [true, false]) {
    const player = createKartState({ track, id: "local", slotIndex: 2, total: 4 });
    const race = createSoloRace(track, player);
    const tick = ms => stepSoloRace(race, { throttle: 1 }, 0.05, track, { raceElapsedMs: ms, hazards: [] });
    const winner = early ? player : race.rivals[0];
    const others = race.racers.filter(k => k !== winner);
    readyToFinish(winner);
    tick(20000);
    assert.equal(winner.finished, true);
    assert.ok(winner.speedMs > 18);
    const pose = [winner.x, winner.z], progress = winner.totalProgress;
    assert.equal(race.finishDeadlineMs, 30000);
    readyToFinish(others[0]);
    tick(24000);
    assert.equal(others[0].finished, true);
    assert.equal(race.finishDeadlineMs, 30000);
    assert.equal(race.results, null);
    if (early) {
      others.slice(1).forEach(readyToFinish);
      tick(28000);
      assert.ok(race.results.every(r => r.finished));
      const last = others.at(-1), speed = last.speedMs, progress = last.totalProgress;
      tick(29750);
      assert.ok(speed > 0 && Math.abs(last.speedMs-speed*.5) < .001);
      assert.equal(last.totalProgress, progress);
      assert.equal(last.finishTimeMs, 28000);
    } else {
      tick(29999);
      assert.equal(race.results, null);
      readyToFinish(others[1]);
      tick(30001);
      assert.ok(race.results.slice(2).every(r => !r.finished && r.finishTimeMs === null));
      const remaining = others.slice(1).sort((a, b) => b.totalProgress - a.totalProgress);
      assert.deepEqual(race.results.slice(2).map(r => r.id), remaining.map(k => k.id));
    }
    const standings = race.results;
    tick(40000);
    assert.equal(race.results, standings);
    assert.ok(Math.hypot(winner.x-pose[0], winner.z-pose[1]) > 20);
    assert.equal(winner.totalProgress, progress);
    assert.equal(winner.finishTimeMs, 20000);
    assert.ok(race.racers.every(k => k.speedMs === 0));
  }
});

test("双桥脉冲按距离命中、护盾可抵消，锥桶只生成一次", async () => {
  const { buildTrack, sampleTrackAt } = await import("../activities/kart-race/tracks.js");
  const { createKartState, pickRandomItem } = await import("../activities/kart-race/physics.js");
  const { createSoloRace, stepSoloRace } = await import("../activities/kart-race/solo-race.js");
  const track = buildTrack(campus, "inner");
  const player = createKartState({ id: "local", track, slotIndex: 2, total: 4 });
  const race = createSoloRace(track, player);
  for (const [i, s] of [100, 130, 150, 205].entries()) {
    const p = sampleTrackAt(track, s);
    Object.assign(race.racers[i], { passedStart: true, trackS: s, totalProgress: s, trackIndex: p.index,
      x: p.x, y: p.y, groundY: p.y, z: p.z, yaw: p.yaw, travelYaw: p.yaw });
  }
  const world = { campus, raceElapsedMs: 15000, itemBoxCooldowns: new Map(), hazards: [] };
  race.rivals[1].shieldRemainingSec = 2;
  player.item = "emp";
  const hits = stepSoloRace(race, { useItem: true }, 1 / 30, track, world).filter(e => e.type === "pulse-hit");
  assert.equal(hits.length, 2);
  assert.ok(race.rivals[0].slowRemainingSec > 0);
  assert.equal(race.rivals[1].slowRemainingSec, 0);
  assert.equal(race.rivals[1].shieldRemainingSec, 0);
  assert.equal(race.rivals[2].slowRemainingSec, 0);
  player.item = "cone";
  stepSoloRace(race, { useItem: true }, 1 / 30, track, world);
  assert.deepEqual(world.hazards.map(h => h.ownerId), ["local"]);
  assert.deepEqual([0, 0.99].map(value => pickRandomItem(true, () => value, true)), ["nitro", "emp"]);
});

test("高速弯道按行驶顺序预告，连续弯中保留当前方向和下一个出口", async () => {
  const { buildTrack, detectUpcomingTurn } = await import("../activities/kart-race/tracks.js");
  const { buildCourseEdges } = await import("../activities/kart-race/models.js");
  const track = buildTrack(campus, "inner");
  const i = track.turns.findIndex((t, n) => t.startS > 660 && track.turns[n + 1]?.dir === -t.dir &&
    track.turns[n + 1].startS - t.endS < 30);
  assert.ok(i >= 0);
  const turn = track.turns[i], next = track.turns[i + 1];
  for (const s of [turn.startS, (turn.startS + turn.endS) / 2, turn.endS]) {
    const cue = detectUpcomingTurn(track, s, 31);
    assert.equal(cue.dir, turn.dir);
    assert.equal(cue.nextDir, next.dir);
    assert.ok(cue.inTurn);
  }
  const fast = detectUpcomingTurn(track, track.length - 50, 32);
  assert.ok(fast.distanceMeters > 85 && fast.dir === track.turns[0].dir);
  assert.equal(detectUpcomingTurn(track, track.length - 50, 8), null);
  const edges = buildCourseEdges(Lake3D.Mesh, track, campus);
  assert.ok(edges.length > track.samples.length * 60 && edges.every(Number.isFinite));
});
