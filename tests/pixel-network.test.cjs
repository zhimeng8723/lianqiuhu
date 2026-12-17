const assert = require('node:assert/strict');
const {test} = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const network = import('../activities/pixel-network.js');

test('pixel landmark login waits for the park and retries guest auth without switching twice', async () => {
  const {createPixelParkHost} = await network;
  const run = new AbortController();
  const park = Promise.withResolvers(), game = Promise.withResolvers();
  let switches = 0, requests = 0, stops = 0;
  const host = createPixelParkHost(() => { switches++; return park.promise; }, run.signal, async ({signal}) => {
    assert.equal(signal,run.signal);
    if (++requests === 1) throw new Error('unavailable');
    return {sdk:{},config:{openId:'park-visitor'}};
  });
  const stop = () => { stops++; return game.promise; };
  const first = host.open(stop);
  assert.equal(requests,0);
  park.resolve();
  await assert.rejects(first,/unavailable/);
  assert.equal((await host.open(stop)).config.openId,'park-visitor');
  assert.equal(switches,1);
  run.abort();
  const closed = host.close();
  assert.equal(host.close(),closed);
  assert.equal(stops,1);
  await assert.rejects(host.open(stop),{name:'AbortError'});
  game.resolve();
  await closed;
});

test('leaving during handoff or a late guest response cannot start a game client', async () => {
  const {createPixelParkHost} = await network;
  for (const stage of ['handoff','credentials']) {
    const run = new AbortController(), pending = Promise.withResolvers();
    let requests = 0, stopped = false;
    const host = createPixelParkHost(() => stage === 'handoff' ? pending.promise : Promise.resolve(),
      run.signal, () => { requests++; return pending.promise; });
    const login = host.open(() => { stopped = true; });
    await Promise.resolve();
    run.abort();
    await host.close();
    pending.resolve({sdk:{},config:{}});
    await assert.rejects(login,{name:'AbortError'});
    assert.equal(stopped,true);
    assert.equal(requests,stage === 'credentials' ? 1 : 0);
  }
});

test('published pixel games load the park service from their own relative paths', () => {
  for (const id of ['minecraft','minecraft-moba']) {
    const dir = path.resolve(__dirname,'../activities',id,'game');
    const html = fs.readFileSync(path.join(dir,'index.html'),'utf8');
    const entry = path.join(dir, html.match(/src="(\.\/assets\/index-[\w-]+\.js)"/)[1]);
    const source = fs.readFileSync(entry,'utf8');
    const shared = source.match(/from\s*"([^"]*\/pixel-network\.js)"/)[1];
    assert.equal(path.resolve(path.dirname(entry),shared), require.resolve('../activities/pixel-network.js'));
    assert.doesNotMatch(source,/playloop:multiplayer-session-request|\/api\/auth\/me|signatureUrl|clientSecret|vendor\/GOBE\.js/);
    assert.ok(source.includes(id === 'minecraft' ? 'lianqiu-blocklands-v1' : 'lianqiu-block-rift-5v5-v1'));
  }
});
