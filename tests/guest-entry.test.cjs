const assert = require("node:assert/strict");
const test = require("node:test");

const platform = "https://platform.example/";
const external = "https://game.example/";
const guestEndpoint = "https://onlinegamesk-ycberfhpao.cn-beijing.fcapp.run/api/multiplayer/guest-session";

test("every entry requests guest credentials without a login cookie", async t => {
  for (const [name, href, embedded] of [
    ["PLAYLOOP iframe", external + "?playloopReturnTo=" + encodeURIComponent(platform), true],
    ["PLAYLOOP direct", platform, false],
    ["external direct", external, false],
  ]) {
    await t.test(name, async t => {
      const sdk = { Client: class {} };
      globalThis.window = { GOBE: sdk };
      window.parent = embedded ? { postMessage: assert.fail } : window;
      globalThis.location = new URL(href);
      globalThis.document = { referrer: embedded ? platform : "" };
      t.after(() => {
        delete globalThis.window;
        delete globalThis.location;
        delete globalThis.document;
      });
      const credentials = {
        appId: "app", clientId: "client", openId: "guest", accessToken: "test-token",
        expiresAt: Math.floor(Date.now() / 1000) + 120,
      };
      const request = t.mock.method(globalThis, "fetch", async () => Response.json(credentials));
      const { openService } = await import("../multiplayer/service.js?entry=" + encodeURIComponent(name));
      assert.equal((await openService()).config.openId, credentials.openId);
      await openService();
      assert.equal(request.mock.callCount(), 1);
      const [url, options] = request.mock.calls[0].arguments;
      assert.equal(url, guestEndpoint);
      assert.equal(options.method, "POST");
      assert.equal(options.credentials, "omit");
      assert.deepEqual(options.headers, { "Content-Type": "application/json" });
      const body = JSON.parse(options.body);
      assert.deepEqual(Object.keys(body), ["instanceId"]);
      assert.match(body.instanceId, /^[a-f0-9]{32}$/);
    });
  }
});

test("bundled landmark games pass guest credentials to the Huawei SDK", async t => {
  const { HuaweiRoomService } = await import("../activities/gomoku-table/game/multiplayer/huawei-service.js");
  const { MultiplayerSession } = await import("../activities/orbital-lift/thunder-wing/multiplayer/session.js");
  const host = {
    location: new URL(external), parent: { postMessage: assert.fail }, crypto: globalThis.crypto,
    document: { referrer: platform },
  };
  const ids = new Set();
  const fetchMock = t.mock.method(globalThis, "fetch", async (url, init) => {
    assert.equal(url, guestEndpoint);
    assert.equal(init.credentials, "omit");
    assert.equal(init.method, "POST");
    assert.deepEqual(init.headers, { "Content-Type": "application/json" });
    const { instanceId } = JSON.parse(init.body);
    assert.match(instanceId, /^[\w-]{16,64}$/);
    assert.ok(!ids.has(instanceId));
    ids.add(instanceId);
    return Response.json({ appId: "app", clientId: "client", openId: instanceId,
      accessToken: "guest-token", expiresAt: Math.floor(Date.now() / 1000) + 120 });
  });
  const sdk = { Client: class {
    constructor(config) {
      assert.ok(ids.has(config.openId));
      assert.equal(config.accessToken, "guest-token");
      this.playerId = config.openId;
      this.onInitResult = callback => { this.notifyInit = callback; };
      this.onInitResult.off = () => {};
      this.onKickOff = () => {};
      this.onKickOff.off = () => {};
    }
    async init() { this.notifyInit(0); }
    async destroy() {}
  } };
  const dependencies = { host, sdk };
  const clients = [new HuaweiRoomService({}, dependencies), new MultiplayerSession({}, dependencies)];
  for (const client of clients) {
    await client.connect();
    await client.disconnect();
  }
  assert.equal(fetchMock.mock.callCount(), clients.length);
});

test("a saved login endpoint migrates to the guest service and custom servers keep separate tokens", async t => {
  const { fetchGuestSession } = await import("../multiplayer/backend-session.js");
  const requests = [];
  t.mock.method(globalThis, "fetch", async url => {
    requests.push(url);
    return Response.json({ appId: "app", clientId: "client", openId: "guest",
      accessToken: "guest-" + requests.length, expiresAt: Math.floor(Date.now() / 1000) + 120 });
  });
  const id = "saved_endpoint_guest", other = external + "custom/guest-session";
  const old = await fetchGuestSession(id, { endpoint: platform + "api/multiplayer/session" });
  const custom = await fetchGuestSession(id, { endpoint: other });
  assert.notEqual(old.accessToken, custom.accessToken);
  assert.equal((await fetchGuestSession(id)).accessToken, old.accessToken);
  assert.deepEqual(requests, [guestEndpoint, other]);
});

test("a rejected guest request can be retried without falling back to platform login", async t => {
  const { fetchGuestSession } = await import("../multiplayer/backend-session.js");
  let allowed = false;
  const request = t.mock.method(globalThis, "fetch", async (url, options) => {
    assert.equal(url, guestEndpoint);
    assert.equal(options.credentials, "omit");
    if (!allowed) return new Response(null, { status: 401 });
    return Response.json({ appId: "app", clientId: "client", openId: "guest",
      accessToken: "retry-token", expiresAt: Math.floor(Date.now() / 1000) + 120 });
  });
  const id = "retry_guest_session";
  await assert.rejects(fetchGuestSession(id), { status: 401 });
  allowed = true;
  assert.equal((await fetchGuestSession(id)).accessToken, "retry-token");
  assert.equal(request.mock.callCount(), 2);
});

test("leaving while a guest token is loading cancels the fetch", async t => {
  const { fetchGuestSession } = await import("../multiplayer/backend-session.js");
  const abort = new AbortController();
  const request = t.mock.method(globalThis, "fetch", (_url, { signal }) =>
    new Promise((_resolve, reject) => {
      signal.addEventListener("abort", () => reject(signal.reason), { once: true });
    }));
  const pending = fetchGuestSession("cancel_guest_session", { signal: abort.signal });
  abort.abort();
  await assert.rejects(pending, /已取消/);
  assert.equal(request.mock.callCount(), 1);
});
