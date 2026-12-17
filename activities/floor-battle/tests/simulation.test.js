import assert from 'node:assert/strict';
import { test } from 'node:test';
import { AREA, BOARD, BREAK_TICKS, COLLAPSE_TIMES, DROP_DELAY, HEIGHTS, HZ, advanceRound, createRound, center, padAt, tileAt, tileId } from '../src/simulation.js';

const seats = [{ id: 'a', name: 'A' }, { id: 'b', name: 'B' }];

function run(game, ticks, inputs = {}) {
  for (let i = 0; i < ticks; i++) advanceRound(game, inputs);
  return game;
}

test('a stationary player breaks one brick per floor before both players tie in the abyss', () => {
  const game = run(createRound(seats, 1, 1), 1);
  const actor = game.players[0];
  const first = tileAt(2, actor.x, actor.z);
  assert.equal(game.tiles.length, 432);
  assert.equal(game.tiles[first], 1 + BREAK_TICKS);
  run(game, 22);
  assert.equal(game.tiles[first], 1 + BREAK_TICKS);
  run(game, BREAK_TICKS);
  assert.equal(actor.layer, 1);
  run(game, BREAK_TICKS + HZ);
  assert.equal(actor.layer, 0);
  run(game, BREAK_TICKS + HZ);
  assert.equal(game.phase, 'ended');
  assert.equal(game.tie, true);
  assert.equal(game.winner, null);
});

test('a running jump crosses a one-cell hole, then lands on the same deck', () => {
  const game = run(createRound(seats, 1, 1), 1);
  const actor = game.players[0];
  game.tiles[tileAt(2, actor.x + 1, actor.z)] = game.tick;
  run(game, 18, { a: { x: 1, z: 0, jump: 1 } });
  assert.equal(actor.layer, 2);
  assert.equal(actor.y, HEIGHTS[2]);
  assert.equal(actor.grounded, true);
  assert.ok(actor.x > -0.5);
});

test('forecast marks exposed tiles and neutral helpers do not count as opponents', () => {
  const game = createRound(seats, 12, 1);
  assert.equal(game.nextDrop, game.start + HZ * 8);
  game.nextDrop = game.start + 20;
  run(game, game.nextDrop);
  assert.equal(game.helpers.length, 2);
  assert.ok(game.helpers.every((helper) => helper.drop?.layer === 2));
  assert.equal(game.players.length, 2);
  const targets = game.helpers.map((helper) => helper.drop.id);
  run(game, DROP_DELAY);
  assert.ok(targets.every((id) => game.tiles[id] > game.tick && id >= AREA * 2));
});

test('single-player opponents finish a match after the human falls', () => {
  const game = createRound([seats[0], { id: 'bot-1', name: 'Bot 1', cpu: true }, { id: 'bot-2', name: 'Bot 2', cpu: true }], 42, 1);
  run(game, HZ * 120);
  assert.equal(game.phase, 'ended');
  assert.notEqual(game.players[0].rank, null);
  assert.ok(game.winner === null || game.winner.startsWith('bot-'));
});

test('a spring jump clears two missing tiles and lands on the same roof', () => {
  const game = run(createRound(seats, 1, 1), 1);
  const actor = game.players[0];
  actor.x = center(2);
  actor.z = center(3);
  assert.equal(padAt(tileAt(2, actor.x, actor.z)), 'spring');
  for (const col of [3, 4]) game.tiles[tileId(2, col, 3)] = game.tick;
  run(game, 29, { a: { x: 1, jump: 1 } });
  assert.equal(actor.grounded, true);
  assert.equal(actor.layer, 2);
  assert.ok(actor.x >= center(5));
});

test('jumping from a blast pad shortens only its cross and preserves earlier breaks', () => {
  const game = run(createRound(seats, 1, 1), 1);
  const actor = game.players[0];
  actor.x = center(3);
  actor.z = center(2);
  run(game, 2);
  assert.equal(game.tiles[tileId(2, 3, 1)], 0);
  game.tiles[tileId(2, 4, 2)] = game.tick;
  const earlier = game.tick;
  run(game, 1, { a: { jump: 1 } });
  assert.equal(game.tiles[tileId(2, 3, 1)], game.tick + 15);
  assert.equal(game.tiles[tileId(2, 3, 0)], game.tick + 20);
  assert.equal(game.tiles[tileId(2, 4, 2)], earlier);
  assert.equal(game.tiles[tileId(2, 4, 1)], 0);
  assert.equal(game.tiles[tileId(1, 3, 2)], 0);
});

test('each collapse warns exactly the next perimeter on every floor', () => {
  const game = run(createRound(seats, 1, 1), 1);
  for (const [ring, time] of COLLAPSE_TIMES.entries()) {
    game.tick = game.start + time - 1;
    advanceRound(game);
    for (let layer = 0; layer < HEIGHTS.length; layer++) {
      for (let n = ring; n < BOARD - ring; n++) {
        assert.ok(game.tiles[tileId(layer, n, ring)] > game.tick);
        assert.ok(game.tiles[tileId(layer, BOARD - 1 - ring, n)] > game.tick);
      }
      assert.equal(game.tiles[tileId(layer, 5, ring + 1)], 0);
    }
  }
});
