const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const test = require("node:test");

test("touch portrait uses landscape coordinates and restores them after rotation", () => {
  const listeners = {}, mediaListeners = [], media = { matches: true, addEventListener(type, fn) { mediaListeners.push(fn); } };
  const hint = { hidden: true }, button = { hidden: true, addEventListener() {} };
  const root = { dataset: {} };
  const changes = [];
  const context = vm.createContext({
    Event, innerWidth: 390, innerHeight: 844,
    matchMedia: () => media,
    document: { documentElement: root, getElementById: id => id === "orientation-status" ? hint : button, addEventListener(type, fn) { listeners[type] = fn; } },
    window: { addEventListener(type, fn) { listeners[type] = fn; },
      dispatchEvent(event) { changes.push([event.type, root.dataset.forceLandscape]); } },
    screen: { orientation: { lock() { throw Error("WebView refuses orientation lock"); } } },
    setTimeout: () => 1, clearTimeout() {}
  });
  vm.runInContext(fs.readFileSync(require.resolve("../assets/orientation.js"), "utf8"), context);
  listeners.pointerdown();
  listeners.resize();
  assert.equal(root.dataset.forceLandscape, "true");
  assert.equal(hint.hidden, false);
  assert.deepEqual(Array.from(context.window.LakeOrientation.delta(3, 5)), [5, -3]);
  context.innerWidth = 844; context.innerHeight = 390; listeners.resize();
  assert.equal(root.dataset.forceLandscape, "false");
  assert.deepEqual(Array.from(context.window.LakeOrientation.delta(3, 5)), [3, 5]);
  context.innerWidth = 390; context.innerHeight = 844; media.matches = false; mediaListeners.forEach(fn => fn());
  assert.equal(root.dataset.forceLandscape, "false");
  assert.deepEqual(changes, [["lakeorientationchange", "true"], ["lakeorientationchange", "false"]]);
});

test("fullscreen button follows touch capability and fullscreen state", async () => {
  const listeners = {}, mediaListeners = [];
  const media = { matches: true, addEventListener(type, fn) { mediaListeners.push(fn); } };
  const button = { hidden: true, addEventListener(type, fn) { listeners.click = fn; } };
  let requests = 0;
  const root = { dataset: {}, requestFullscreen() { requests++; return Promise.resolve(); } };
  const document = {
    documentElement: root, fullscreenElement: null, fullscreenEnabled: true,
    getElementById: id => id === "orientation-status" ? { hidden: true } : button,
    addEventListener(type, fn) { listeners[type] = fn; }
  };
  const context = vm.createContext({
    innerWidth: 844, innerHeight: 390, matchMedia: () => media, document,
    window: { addEventListener() {} }, screen: {}, setTimeout() {}, clearTimeout() {}
  });
  vm.runInContext(fs.readFileSync(require.resolve("../assets/orientation.js"), "utf8"), context);
  assert.equal(button.hidden, false);
  listeners.click();
  assert.equal(requests, 1);
  document.fullscreenElement = root; listeners.fullscreenchange();
  assert.equal(button.hidden, true);
  document.fullscreenElement = null; listeners.fullscreenchange();
  assert.equal(button.hidden, false);
  media.matches = false; mediaListeners.forEach(fn => fn());
  assert.equal(button.hidden, true);
  media.matches = true; document.fullscreenEnabled = false; mediaListeners.forEach(fn => fn());
  assert.equal(button.hidden, true);
});

test("landscape landmark dialogs opt in before game code loads, tables stay adaptive", () => {
  const html = fs.readFileSync(require.resolve("../index.html"), "utf8");
  const dialogs = new Map([...html.matchAll(/<dialog id="([^"]+)"([^>]*)>/g)].map(([, id, attrs]) => [id, attrs]));
  for (const id of ["cf-modal", "bridge-modal", "garden-modal", "sakura-town-modal", "pixel-game-modal",
    "monster-modal", "royale-modal", "yugong-modal", "rain-modal", "activity", "lift-modal"]) {
    assert.match(dialogs.get(id), /data-orientation="landscape"/, id);
  }
  assert.doesNotMatch(dialogs.get("table-modal"), /data-orientation/);
});

test("assistant hit boxes and drags follow both rotations without rotating iframe-local events twice", async () => {
  const { assistantRect, assistantPointerDelta } = await import("../game-assistant/coordinates.js");
  const player = { dataset: {} };
  const element = {
    getRootNode: () => ({}), closest: () => player,
    getBoundingClientRect: () => ({ left: 20, top: 40, width: 36, height: 48, right: 56, bottom: 88 })
  };
  assert.deepEqual(assistantPointerDelta(element, 8, 5), [8, 5]);
  assert.deepEqual(assistantRect(element), element.getBoundingClientRect());
  try {
    player.dataset.rotation = "landscape";
    global.innerWidth = 390;
    assert.deepEqual(assistantPointerDelta(element, 8, 5), [5, -8]);
    assert.deepEqual(assistantRect(element), { left: 40, top: 334, width: 48, height: 36, right: 88, bottom: 370 });
    player.dataset.rotation = "portrait";
    global.innerHeight = 390;
    assert.deepEqual(assistantPointerDelta(element, 8, 5), [-5, 8]);
    assert.deepEqual(assistantRect(element), { left: 302, top: 20, width: 48, height: 36, right: 350, bottom: 56 });
  } finally {
    delete global.innerWidth;
    delete global.innerHeight;
  }
});
