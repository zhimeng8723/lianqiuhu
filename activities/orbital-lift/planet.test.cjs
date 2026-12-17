const {test} = require("node:test");
const assert = require("node:assert/strict");
const {orbitalLens,orbitalCenter,planetLens} = require("./planet.js");
const {journey,rendezvousSec,durationSec} = require("./flight.js");
const {ridePose}=require("./tracking.js");

test("docking sees Earth beneath the car through the station camera, without rotating the globe on drag",()=>{
  for(const aspect of [16/9,9/16]){
    for(let t=rendezvousSec;t<=durationSec;t+=.25){
      const shot={...journey(t),yawRad:.6,pitchRad:-.22};
      shot.pose=ridePose(shot,aspect);
      const lens=planetLens(shot,aspect);
      assert.ok(lens.station);
      assert.equal(lens.tanHalfFov,shot.pose.tanHalfFov);
      assert.equal(lens.azimuth,shot.pose.azimuth);
      assert.equal(lens.bank,shot.pose.bank);
      assert.equal(lens.longitudeRad,120.977*Math.PI/180);
      assert.equal(lens.latitudeRad,31.072*Math.PI/180);
      const dir=shot.pose.eye.map((v,i)=>v-shot.pose.focus[i]);
      assert.ok(Math.abs(Math.cos(lens.tiltRad)-dir[1]/Math.hypot(...dir))<1e-12);
    }
    const before=journey(52.5);
    assert.equal(planetLens({...before,pose:ridePose(before,aspect)},aspect).station,false);
    const fallback=journey(durationSec);
    assert.equal(planetLens(fallback,aspect).station,false);
  }
});

test("the scripted ride stays above C1 as the view turns from east to north", () => {
  const lon = 120.977*Math.PI/180, lat = 31.072*Math.PI/180;
  for(const aspect of [9/16, 16/9]) {
    let previousBearing = 1.72;
    for(let sec=32; sec<=60; sec+=.125) {
      const {altitudeKm} = journey(sec);
      const lens = orbitalLens(altitudeKm,aspect,sec);
      assert.equal(lens.longitudeRad,lon);
      assert.equal(lens.latitudeRad,lat);
      assert.ok(lens.bearingRad<=previousBearing && previousBearing-lens.bearingRad<.02);
      previousBearing = lens.bearingRad;
    }
    assert.equal(previousBearing,0);
    for(const t of [35,45,55,56,58,60]) {
      const view = orbitalLens(journey(t).altitudeKm,aspect,t,.6,-.3);
      const amount = t<=56 ? 0 : t===58 ? .5 : 1;
      assert.equal(view.longitudeRad,lon+amount*.6);
      assert.equal(view.latitudeRad,lat-amount*.3);
    }
  }
});

test("orbital camera meets the atmospheric horizon at 27% of the viewport", () => {
  for(const aspect of [21/9,16/9,1,9/16]) {
    const {distance, tanHalfFov, tiltRad} = orbitalLens(80,aspect,34);
    const tangent = Math.asin(1/distance);
    const top = .5-.5*Math.tan(tangent-tiltRad)/tanHalfFov;
    assert.ok(Math.abs(top-.27)<1e-6);
  }
});

test("the tether converges on the projected nadir and the flyby clears the cabin", () => {
  const aspect=16/9;
  for(let sec=32; sec<=60; sec+=.25) {
    const {altitudeKm} = journey(sec);
    const lens = orbitalLens(altitudeKm,aspect,sec);
    const center = orbitalCenter(sec,aspect);
    assert.equal(center.x,lens.x);
    const tangent = Math.atan((2*center.y-1)*lens.tanHalfFov);
    assert.ok(Math.abs(tangent-lens.tiltRad)<1e-6);
  }
  for(const [sec,x,y] of [[48.3,.19,1.03],[51.67,.26,.67],[55,.345,.52]]) {
    const center=orbitalCenter(sec,aspect);
    assert.ok(Math.abs(center.x-x)<.015 && Math.abs(center.y-y)<.04);
  }
});

test("the lens recenters smoothly for inspection with a complete globe in either orientation", () => {
  for(const aspect of [21/9,16/9,1,9/16]) {
    let previous = orbitalCenter(56,aspect);
    for(let sec=56.125; sec<=60; sec+=.125) {
      const current = orbitalCenter(sec,aspect);
      assert.ok(current.x>=previous.x && current.x<=.5 && current.y<=previous.y && current.y>=.5);
      assert.ok(Math.hypot(current.x-previous.x,current.y-previous.y)<.01);
      previous = current;
    }
    assert.deepEqual(previous,{x:.5,y:.5});
    const {distance, tanHalfFov, tiltRad} = orbitalLens(35786,aspect,60);
    const fill = Math.tan(Math.asin(1/distance))/tanHalfFov/Math.min(1,aspect);
    assert.equal(tiltRad,0);
    assert.ok(fill>.75 && fill<.76);
  }
});
