import assert from 'node:assert/strict';
import { test } from 'node:test';
import { start } from '../index.js';
import assistantHost from '../../../tests/assistant-host.cjs';

function fixture(t) {
  const browser = new EventTarget();
  const status = {};
  const back = {};
  const sent = [];
  const results = [];
  const controller = new AbortController();
  const frame = Object.assign(new EventTarget(), {
    contentWindow: { postMessage: (message) => sent.push(message) },
    contains: () => false,
    focus() {}, remove() { this.removed = true; },
  });
  const surface = { append(...nodes) { for (const node of nodes) node.onload?.(); },
    querySelector: (selector) => selector === '#floor-battle-back' ? back : status };
  const assistants = assistantHost(surface);
  let sound = true;
  const host = { surface, sound: { getEnabled: () => sound, setEnabled: value => { sound = value; } }, playerName: '来客' };
  t.mock.method(globalThis, 'setTimeout', () => 1);
  t.mock.method(globalThis, 'clearTimeout', () => {});
  globalThis.window = browser;
  globalThis.document = { createElement: () => frame };
  t.after(() => { controller.abort(); delete globalThis.window; delete globalThis.document; });
  function receive(type, source = frame.contentWindow, origin = 'null') {
    const event = Object.assign(new Event('message'), { source, origin, data: { type } });
    browser.dispatchEvent(event);
  }
  return { controller, frame, host, receive, results, sent, status, assistants,
    start: () => start({ host, signal: controller.signal, finish: result => results.push(result.status) }) };
}

test('canceling while the game loads removes its frame and ignores a late ready', async t => {
  const run = fixture(t);
  const game = run.start();
  game.leave();
  await game.closed;
  run.receive('floor-battle:ready');
  assert.equal(run.frame.removed, true);
  assert.deepEqual(run.results, ['exit']);
  assert.deepEqual(run.sent, []);
});

test('D7 attaches one assistant on ready, isolates input and preserves the shutdown handshake', async t => {
  const run = fixture(t);
  const game = run.start();
  assert.equal(run.assistants.length, 0);
  run.receive('floor-battle:ready');
  run.receive('floor-battle:ready');
  await new Promise(setImmediate);
  assert.equal(run.assistants.length, 1);
  const assistant = run.assistants[0];
  assert.equal(assistant.game.title, '地板大逃杀');
  assistant.onOpenChange(true);
  assert.equal(run.frame.inert, true);
  assistant.onOpenChange(false);
  assert.equal(run.frame.inert, false);
  assistant.onExit();
  assert.equal(run.sent.at(-1).type, 'floor-battle:shutdown');
  run.receive('floor-battle:closed');
  await game.closed;
  run.controller.abort();
  assert.equal(run.assistants.length, 0);
});

test('the park hands off once, then waits for game cleanup before finishing', async t => {
  const run = fixture(t);
  let switched = 0;
  run.host.enterDuelRoom = async () => { switched++; };
  const game = run.start();
  run.receive('floor-battle:ready', {});
  run.receive('floor-battle:ready', run.frame.contentWindow, 'https://elsewhere.example');
  assert.equal(run.frame.hidden, true);
  run.receive('floor-battle:ready');
  assert.equal(run.frame.hidden, false);
  run.receive('floor-battle:online');
  run.receive('floor-battle:online');
  await new Promise(setImmediate);
  assert.equal(switched, 1);
  game.leave();
  assert.equal(run.frame.removed, undefined);
  assert.deepEqual(run.results, []);
  assert.equal(run.sent.at(-1).type, 'floor-battle:shutdown');
  run.receive('floor-battle:closed');
  run.receive('floor-battle:closed');
  await game.closed;
  assert.deepEqual(run.results, ['exit']);
});
