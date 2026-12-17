const assert = require("node:assert/strict");
const test = require("node:test");

test("activity labels appear within 100 meters and respect the view distance", async () => {
  const { visibleLabels } = await import("../assets/virtual-world.js");
  const view = {eye:[0,0,0], forward:[0,0,-1], right:[1,0,0], up:[0,1,0], fx:1, fy:1, far:200};
  const label = distance => ({model:"visor-label-game", name:"玩法", kind:"activity", position:[0,0,-distance]});
  for (const distance of [42, 75, 100]) {
    const activity = label(distance);
    assert.deepEqual(visibleLabels([activity], view, 1), [activity]);
  }
  assert.deepEqual(visibleLabels([label(100.01)], view, 1), []);
  assert.deepEqual(visibleLabels([label(80)], {...view, far:70}, 1), []);
  assert.deepEqual(visibleLabels([{...label(75), kind:"station"}], view, 1), []);
});

test("activity labels remain visible while approaching, including during guidance", async () => {
  const { visibleLabels } = await import("../assets/virtual-world.js");
  const view = {eye:[0,1.7,0], forward:[0,0,-1], right:[1,0,0], up:[0,1,0], fx:1, fy:1, far:200};
  const screen = {width:844, height:390, guided:true, occluded:()=>true};
  for (const distance of [100, 75, 42, 32, 16, 12, 5, 1, 0]) {
    const activity = {model:"visor-label-train-snake", name:"方块小火车", kind:"activity",
      position:[0,8,-distance], groundPosition:[0,0,-distance], anchor:{}};
    assert.deepEqual(visibleLabels([activity], view, 1, "station-ticket", screen), [activity], `${distance} m`);
    assert.ok(activity.screenY >= 0 && activity.screenY <= 1);
  }
});
