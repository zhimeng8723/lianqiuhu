const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

function loadCampus() {
  const root = path.resolve(__dirname, '../..');
  const context = vm.createContext({ devicePixelRatio: 1 });
  const entry = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  for (const [, src] of entry.matchAll(/<script defer src="([^"?]+)[^"]*"/g)) {
    vm.runInContext(fs.readFileSync(path.join(root, src), 'utf8'), context, { filename: src });
    if (src.endsWith('/campus.js')) break;
  }
  return { campus: vm.runInContext('Campus', context), Mesh: vm.runInContext('Lake3D.Mesh', context) };
}

test('both real circuits register their scenery and keep roadside facilities clear of the racing line', async () => {
  const { campus, Mesh } = loadCampus();
  const { buildSceneryModels } = await import('./scenery.js');
  const { buildTrack, projectToTrack } = await import('./tracks.js');
  const models = buildSceneryModels(Mesh);
  for (const mesh of Object.values(models)) {
    assert.ok(mesh.length > 0 && mesh.length % 30 === 0);
    assert.ok(mesh.every(Number.isFinite));
  }
  for (const id of ['outer', 'inner']) {
    const track = buildTrack(campus, id);
    assert.ok(track.edgeGuides.some(guide => guide.model === 'raceKerb'));
    assert.equal(new Set(track.scenery.map(prop => prop.id)).size, track.scenery.length);
    for (const prop of track.scenery) {
      assert.ok(models[prop.model], prop.model);
      const [x, y, z] = prop.position;
      assert.ok([x, y, z, prop.yaw].every(Number.isFinite));
      if (prop.model === 'cupBalloon') continue;
      const near = projectToTrack(track, x, z);
      assert.ok(Math.abs(near.lateral) > near.sample.halfWidth, prop.id);
      assert.equal(campus.surface(x, z, y), y, prop.id);
    }
    const nearStart = track.scenery.filter(({position:[x,,z]}) =>
      Math.hypot(x-track.samples[0].x, z-track.samples[0].z) < 65);
    assert.ok(nearStart.some(prop => prop.model === (id === 'inner' ? 'lakeBanner' : 'coralBanner')));
    if (id === 'outer') {
      for (const model of ['raceStand', 'pitTent', 'pitWall']) assert.ok(nearStart.some(prop => prop.model === model));
    }
  }
});

test('外环三名电脑车手主动使用起步氮气，并在第一处坡道起飞', async () => {
  const { campus } = loadCampus();
  const { buildTrack } = await import('./tracks.js');
  const { createKartState } = await import('./physics.js');
  const { createSoloRace, stepRaceFrame } = await import('./solo-race.js');
  const track = buildTrack(campus,'outer');
  const player = createKartState({track,vehicle:'astra',slotIndex:2,total:4});
  const race = createSoloRace(track,player);
  const boosted = new Set(), airborne = new Set();
  for (let i=0;i<120;i++) {
    stepRaceFrame(player,race,{},1/30,track,{campus,raceElapsedMs:(i+1)*1000/30});
    for (const rival of race.rivals) {
      if (rival.boostRemainingSec > 0 && rival.speedMs > 28) boosted.add(rival.id);
      if (rival.airborne && rival.y-rival.groundY > 1.5) airborne.add(rival.id);
    }
  }
  assert.equal(boosted.size,3);
  assert.equal(airborne.size,3);
});

test('两条实景赛道每处飞跃坡四款车均能高速腾空，落在赛道内', async () => {
  const { campus, Mesh } = loadCampus();
  const { buildTrack, sampleTrackAt } = await import('./tracks.js');
  const { buildJumpRamp } = await import('./ramps.js');
  const { createKartState, stepKartPhysics, VEHICLE_SPECS } = await import('./physics.js');
  const mesh = buildJumpRamp(Mesh);
  assert.ok(mesh.length > 0 && mesh.length % 30 === 0 && mesh.every(Number.isFinite));
  for (const id of ['outer','inner']) {
    const track = buildTrack(campus,id);
    assert.ok(track.ramps.length >= 3);
    for (const ramp of track.ramps) {
      const p = sampleTrackAt(track,ramp.s-10);
      for (const vehicle of Object.keys(VEHICLE_SPECS)) {
        const kart = createKartState({track,vehicle});
        const speedMs = VEHICLE_SPECS[vehicle].boostSpeedMs;
        Object.assign(kart,{x:p.x,y:p.y,z:p.z,groundY:p.y,prevSurfaceY:p.y,yaw:p.yaw,trackS:p.s,
          trackIndex:p.index,speedMs,vx:p.tx*speedMs,vz:p.tz*speedMs,boostRemainingSec:2});
        const jumps = [];
        for (let i=0;i<90;i++) {
          for (const ev of stepKartPhysics(kart,{throttle:1},1/60,track,{campus})) {
            if (ev.type === 'takeoff' || ev.type === 'land') jumps.push(ev.type);
          }
          if (jumps.at(-1) === 'land') break;
        }
        assert.deepEqual(jumps,['takeoff','land'],ramp.id + vehicle);
        assert.equal(kart.offTrackMeters,0,ramp.id + vehicle);
        assert.ok(kart.miniTurboSec > 0);
      }
    }
  }
});
