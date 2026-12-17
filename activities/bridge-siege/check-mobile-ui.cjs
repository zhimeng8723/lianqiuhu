// Run against npm run dev with Playwright on NODE_PATH. BRIDGE_CAPTURE_DIR optionally saves previews.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright-core');

const base = process.env.TOUR_URL || 'http://127.0.0.1:4173/';
const captureDir = process.env.BRIDGE_CAPTURE_DIR;
const phones = [[568, 320], [667, 375], [915, 412], [320, 568], [390, 844], [844, 390]];

async function capture(page, name) {
  if (!captureDir) return;
  fs.mkdirSync(captureDir, { recursive: true });
  await page.screenshot({ path: path.join(captureDir, name + '.png') });
}

// Check before tapping. Playwright's normal tap would scroll an off-screen button into view.
async function checkLayout(page, selectors, interactive) {
  // Chromium can resolve setViewportSize before sending the resize event.
  await page.waitForFunction(() => document.documentElement.dataset.forceLandscape ===
    String(matchMedia('(pointer:coarse)').matches && innerWidth < innerHeight));
  const issues = await page.evaluate(({ selectors, interactive }) => {
    const elements = [...document.querySelectorAll(selectors)].filter(el => el.getClientRects().length);
    const boxes = elements.map(el => el.getBoundingClientRect());
    const errors = [];
    const stage = document.querySelector('.bs-stage');
    if (matchMedia('(pointer:coarse)').matches && stage.clientWidth < stage.clientHeight) {
      errors.push('portrait WebView did not get a landscape stage');
    }
    for (const [i, el] of elements.entries()) {
      const a = boxes[i];
      const label = el.getAttribute('aria-label') || el.className || el.textContent;
      if (a.left < -1 || a.top < -1 || a.right > innerWidth + 1 || a.bottom > innerHeight + 1) errors.push(label + ' outside viewport');
      if (el.matches(interactive)) {
        const target = document.elementFromPoint(a.x + a.width / 2, a.y + a.height / 2);
        if (!el.contains(target)) errors.push(label + ' covered by ' + target?.className);
        if (matchMedia('(pointer:coarse)').matches && (a.width < 43.9 || a.height < 43.9)) errors.push(label + ' smaller than 44px');
      }
      for (let j = 0; j < i; j++) {
        const b = boxes[j];
        if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 &&
            Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1) errors.push(label + ' overlaps ' + elements[j].className);
      }
    }
    return errors;
  }, { selectors, interactive });
  assert.deepEqual(issues, [], JSON.stringify(page.viewportSize()));
}

async function checkRoomLayout(page, press) {
  // Only the room UI is under test. Keep this check independent of GOBE credentials and public rooms.
  await page.route('**/activities/bridge-siege/room.js', route => route.fulfill({
    contentType: 'text/javascript',
    body: `export class BridgeSiegeLobby {
      async listRooms() { return []; }
      takeSession() { return null; }
      async close() {}
    }
    export class BridgeSiegeRoom {
      constructor(options) { this.options = options; }
      setTerrainRaycast() {}
      async open() {
        this.options.onLobby({ roomCode: 'TEST', slots: ['local', ...Array(9).fill(null)],
          names: ['队员'], myTeam: 0, mySlot: 0, isHost: true, canStart: true, fillBots: true, membersCount: 1 });
      }
      async close() {}
    }`,
  }));
  await press('[data-mode="online"]');
  await page.locator('.bs-room-item').waitFor();
  await checkLayout(page, '.bs-lobby-exit, .bs-modes button', 'button');
  await press('.bs-create-room');
  await page.locator('.bs-btn-start:enabled').waitFor();
  assert.equal(await page.locator('.bs-list-def li').count(), 5);
  assert.equal(await page.locator('.bs-list-atk li').count(), 5);
  await checkLayout(page, '.bs-lobby-exit, .bs-modes button', 'button');
  await press('.bs-lobby-back');
}

async function moveAndFire(page) {
  const client = await page.context().newCDPSession(page);
  const stick = await page.locator('.cf-stick').boundingBox();
  const fire = await page.locator('.bs-fire-alt').boundingBox();
  const move = { x: stick.x + stick.width * .5, y: stick.y + stick.height * .22, id: 1 };
  const shoot = { x: fire.x + fire.width / 2, y: fire.y + fire.height / 2, id: 2 };
  try {
    await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [move] });
    await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [move, shoot] });
    await page.waitForFunction(() => document.querySelector('.cf-stick i').style.transform &&
      Number(document.querySelector('.bs-ammo b').textContent) < 30);
  } finally {
    await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await client.detach();
  }
  await page.waitForFunction(() => !document.querySelector('.cf-stick i').style.transform);
}

async function visit(browser, touch) {
  const context = await browser.newContext({
    viewport: touch ? { width: 844, height: 390 } : { width: 1280, height: 720 },
    hasTouch: touch, isMobile: touch, reducedMotion: 'reduce', locale: 'zh-CN',
  });
  await context.addInitScript(() => Object.defineProperty(navigator, 'gpu', { value: undefined }));
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.setDefaultTimeout(45000);
  const press = selector => touch ? page.locator(selector).tap() : page.locator(selector).click();
  const enter = '#bridge-trial';
  const start = '[data-mode="solo"]';
  const screens = touch ? phones : [[1280, 720]];
  try {
    await page.goto(new URL('index.html?playloopSound=0', base).href);
    await press('#start');
    await press('#glasses-toggle');
    await page.locator('#arrival-visor').waitFor({ state: 'hidden' });
    await press('#map-button');
    await page.locator('#map-zone').selectOption('G');
    await page.locator('#landmark-view').selectOption({ label: '中央大桥北桥头 · 攻守桥试炼' });
    await press('#go-view');
    await press(enter);
    await page.locator(start + ':enabled').waitFor();
    for (const [width, height] of screens) {
      await page.setViewportSize({ width, height });
      await checkLayout(page, '.bs-lobby-exit, .bs-modes button', 'button');
      await press('.bs-intel-panel summary');
      await checkLayout(page, '.bs-lobby-exit, .bs-modes button', 'button');
      await press('.bs-intel-panel summary');
    }
    if (touch) {
      await page.setViewportSize({ width: 568, height: 320 });
      await checkRoomLayout(page, press);
      await page.setViewportSize({ width: 844, height: 390 });
    }
    await press('[data-lobby-backpack="1"]');
    await press(touch ? '[data-solo-team="1"]' : '[data-solo-team="0"]');
    if (touch) await capture(page, 'bridge-lobby');
    await press(start);
    await page.locator('[data-equip="0"][aria-label="AK-47"][aria-pressed="true"]').waitFor();
    assert.equal(await page.locator('.bs-squad li:visible').count(), 4);
    assert.equal(await page.locator('.bs-def-pips i').count(), 5);
    assert.equal(await page.locator('.bs-atk-pips i').count(), 5);
    assert.match(await page.locator('.bs-armor-badge').getAttribute('title'), touch ? /40% 减伤/ : /20% 减伤/);
    const controls = '.bs-touch-actions button, .cf-stick, [data-equip], .bs-backpack-open';
    for (const [width, height] of screens) {
      await page.setViewportSize({ width, height });
      await checkLayout(page, controls + ', .bs-radar, .bs-topbar, .bs-squad, .bs-vitals', controls);
    }
    await press('.bs-backpack-open');
    await press('[data-backpack="2"]');
    await page.locator('[data-equip="0"][aria-label="M4A1"]').waitFor();
    await press('.bs-backpack-open');
    await press('[data-backpack="1"]');
    await page.locator('[data-equip="0"][aria-label="AK-47"]').waitFor();
    if (touch) await press('[data-equip="1"]');
    else await page.keyboard.press('2');
    await page.locator('[data-equip="1"][aria-pressed="true"] .bs-ammo').waitFor();
    if (touch) await press('[data-equip="0"]');
    else await page.keyboard.press('1');
    await page.locator('[data-equip="0"][aria-pressed="true"] .bs-ammo').waitFor();
    await page.waitForFunction(() => document.querySelector('.bs-timer').textContent.startsWith('01:'));
    if (touch) {
      await press('.cf-btn-ads');
      await page.locator('.cf-btn-ads[aria-pressed="true"]').waitFor();
      await press('.cf-btn-ads');
      await moveAndFire(page);
      await press('.cf-btn-reload');
      await page.waitForFunction(() => document.querySelector('.bs-ammo small').textContent === '换弹中');
      await press('.cf-btn-crouch');
      await page.locator('.cf-btn-crouch[aria-pressed="true"]').waitFor();
      await press('.cf-btn-crouch');
      await press('.cf-btn-jump');
      await page.waitForFunction(() => document.querySelector('.bs-ammo b').textContent === '30');
      await press('.bs-fire-main');
      await page.waitForFunction(() => Number(document.querySelector('.bs-ammo b').textContent) < 30);
      await capture(page, 'bridge-match');
    } else {
      await page.keyboard.down('Tab');
      await page.locator('.bs-tab-board').waitFor();
      await page.keyboard.up('Tab');
    }
    await press('.game-assistant-reveal:visible');
    await press('.game-assistant-anchor:not([data-motion="stowing"]) .game-assistant-launcher:visible');
    const exit = page.getByRole('button', { name: '返回北桥头', exact: true });
    if (touch) await exit.tap();
    else await exit.click();
    await page.locator('#bridge-modal').waitFor({ state: 'hidden' });
    await press(enter);
    await page.locator(start + ':enabled').waitFor();
    await press('.bs-lobby-exit');
    await page.locator(enter).waitFor();
    await press('#glasses-toggle');
    await page.locator(enter).waitFor({ state: 'hidden' });
    assert.deepEqual(errors, []);
    console.log(touch ? 'Touch lobby, HUD, controls and repeat entry passed' : 'Desktop lobby, HUD, controls and repeat entry passed');
  } catch (error) {
    await capture(page, touch ? 'touch-failure' : 'desktop-failure');
    console.error('Page errors:', errors, await page.locator('#controls').textContent({ timeout: 2000 }).catch(() => ''));
    throw error;
  } finally {
    await context.close();
  }
}

(async () => {
  const browser = await chromium.launch({
    channel: process.env.CHROME_PATH ? undefined : 'chrome', executablePath: process.env.CHROME_PATH,
    args: ['--enable-unsafe-swiftshader'],
  });
  try {
    await visit(browser, true);
    await visit(browser, false);
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
