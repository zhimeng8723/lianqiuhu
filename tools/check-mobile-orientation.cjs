// Run with npm run dev and Playwright on NODE_PATH. Set CHROME_PATH for a custom Chromium.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { chromium } = require("playwright-core");

const url = new URL("index.html?playloopSound=0", process.env.TOUR_URL || "http://127.0.0.1:4173/");
const portrait = { width: 390, height: 844 }, landscape = { width: 844, height: 390 };
const games = [
  { id: "plant-vs-zoo", key: "garden", exit: "返回 A 区", ready: "#raids-home", blocked: "#rotate", afterTap: "#raid-button" },
  { id: "sakura-town", key: "sakura-town", exit: "返回樱花小镇", ready: '[data-avatar="003"]', blocked: "#orientation", afterTap: '[data-avatar="003"][aria-pressed="true"]' },
  { id: "cf-trial", key: "cf", exit: "返回六角厅广场", ready: '[data-mode="solo"]:enabled' }
];

// The layout and its physical extent must both match, including while a dialog is open.
async function checkSurface(page, surface, game) {
  const { width, height } = page.viewportSize();
  await page.locator('html[data-force-landscape="' + (width < height) + '"]').waitFor({ state: "attached" });
  const size = await surface.evaluate(node => {
    const rect = node.getBoundingClientRect();
    const frame = node.querySelector("iframe")?.contentWindow;
    const stage = node.querySelector(".cf-stage") || node;
    return {
      bounds: [rect.left, rect.top, rect.right, rect.bottom].map(Math.round),
      layout: frame ? [frame.innerWidth, frame.innerHeight] : [stage.clientWidth, stage.clientHeight]
    };
  });
  assert.deepEqual(size.bounds, [0, 0, width, height], "surface should cover the phone");
  assert.deepEqual(size.layout, [landscape.width, landscape.height], "game should see the same landscape layout");
  if (game?.blocked) await surface.frameLocator("iframe").locator(game.blocked).waitFor({ state: "hidden" });
}

// In the locked portrait viewport, dragging to physical right should move the stick forward.
async function holdForward(page, joystick, check) {
  await joystick.waitFor();
  const stick = await joystick.boundingBox();
  const session = await page.context().newCDPSession(page);
  const x = stick.x + stick.width / 2, y = stick.y + stick.height / 2;
  try {
    await session.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });
    await session.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: x + stick.width * .22, y }] });
    await check();
  } finally {
    await session.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await session.detach();
  }
}

async function leave(modal, label) {
  const reveal = modal.locator(".game-assistant-reveal:visible");
  const launcher = modal.locator('.game-assistant-anchor[data-motion="idle"] .game-assistant-launcher:visible');
  await reveal.or(launcher).first().waitFor();
  if (await reveal.isVisible()) await reveal.tap();
  await launcher.tap();
  await modal.locator(".game-guide-window").getByRole("button", { name: label, exact: true }).tap({ timeout: 10000 });
  await modal.waitFor({ state: "hidden" });
  assert.equal(await modal.locator("iframe, .cf-stage").count(), 0, "game should unmount on exit");
}

async function visit(page, game) {
  const { zone, name } = await page.evaluate(id => {
    const spot = Campus.viewpoints.find(view => view.activityId === id);
    return { zone: spot.zone, name: spot.name };
  }, game.id);
  await page.locator("#map-button").tap();
  await page.locator("#map-zone").selectOption(zone);
  await page.locator("#landmark-view").selectOption({ label: name });
  await page.locator("#go-view").tap();
  const entrance = page.locator("#" + game.key + "-trial");
  const modal = page.locator("#" + game.key + "-modal");
  if (game.id === "sakura-town") {
    await holdForward(page, page.locator("#joystick"), () => entrance.waitFor({ timeout: 15000 }));
  }
  for (let round = 0; round < 2; round++) {
    await entrance.tap();
    const scope = game.blocked ? modal.frameLocator("iframe") : modal;
    const ready = scope.locator(game.ready);
    await ready.waitFor();
    await checkSurface(page, modal, game);
    if (round === 0 && game.blocked) {
      // Use real screen coordinates. The browser must deliver the touch to the child document.
      const [x, y] = await ready.evaluate(node => {
        const rect = node.getBoundingClientRect();
        return [innerHeight - rect.top - rect.height / 2, rect.left + rect.width / 2];
      });
      await page.touchscreen.tap(x, y);
      await scope.locator(game.afterTap).waitFor();
    } else if (round === 0) {
      await ready.tap();
      const stick = modal.locator(".cf-stick");
      await holdForward(page, stick, async () => {
        const [dx, dy] = await stick.locator("i").evaluate(knob => {
          const m = new DOMMatrixReadOnly(getComputedStyle(knob).transform);
          return [m.e, m.f];
        });
        assert.ok(Math.abs(dx) < 1 && dy < -5, "rotated joystick should move forward");
      });
    }
    if (round === 1) {
      await page.setViewportSize(landscape);
      await checkSurface(page, modal, game);
      await page.setViewportSize(portrait);
      await checkSurface(page, modal, game);
    }
    await leave(modal, game.exit);
    await entrance.waitFor();
    await checkSurface(page, page.locator("#scene-input"));
    console.log(name, round ? "re-entry and rotation passed" : "locked portrait passed");
  }
}

async function run(browser) {
  const context = await browser.newContext({ viewport: portrait, hasTouch: true, isMobile: true, reducedMotion: "reduce" });
  // On hosts without a loopback server, use the same files and origin without opening a port.
  if (process.env.TOUR_OFFLINE === "1") {
    const root = path.resolve(__dirname, "..");
    await context.route(url.origin + "/**", route => {
      const pathname = decodeURIComponent(new URL(route.request().url()).pathname);
      const file = path.resolve(root, "." + pathname);
      if (pathname.split("/").some(part => part.startsWith(".")) ||
          !file.startsWith(root + path.sep) || !fs.statSync(file, { throwIfNoEntry: false })?.isFile()) {
        return route.fulfill({ status: 404 });
      }
      return route.fulfill({ path: file });
    });
  }
  await context.addInitScript(() => {
    const reject = async () => { throw new DOMException("Blocked by test WebView", "NotAllowedError"); };
    Object.defineProperty(screen.orientation, "lock", { value: reject });
    Element.prototype.requestFullscreen = reject;
    localStorage.setItem("lianqiu-tour-quality", "low");
  });
  const page = await context.newPage(), errors = [];
  page.on("pageerror", error => errors.push(error.message));
  page.setDefaultTimeout(60000);
  try {
    await page.goto(url.href);
    await page.locator("#enter-fullscreen").tap();
    await page.locator("#start").tap();
    await checkSurface(page, page.locator("#scene-input"));
    await page.setViewportSize(portrait);
    await checkSurface(page, page.locator("#scene-input"));
    await page.locator("#glasses-toggle").tap();
    await page.locator("body.virtual-world #map-button").waitFor();
    for (const game of games) await visit(page, game);
    await page.setViewportSize(landscape);
    await checkSurface(page, page.locator("#scene-input"));
    await page.locator("#glasses-toggle").tap();
    await page.locator("body:not(.virtual-world) #map-button").tap();
    await page.locator("#close-guide").tap();
    assert.deepEqual(errors, []);
    console.log("Native landscape tour passed");
  } catch (error) {
    console.error("Page errors", errors, "Open dialogs", await page.locator("dialog[open]").evaluateAll(nodes => nodes.map(node => node.id)));
    throw error;
  } finally { await context.close(); }
}

(async () => {
  const browser = await chromium.launch({
    channel: process.env.CHROME_PATH ? undefined : "chrome", executablePath: process.env.CHROME_PATH,
    args: ["--enable-unsafe-swiftshader"]
  });
  try { await run(browser); } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
