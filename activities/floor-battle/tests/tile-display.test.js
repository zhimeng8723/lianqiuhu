import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BREAK_TICKS, FRAME, WARNING_TICKS } from '../src/simulation.js';
import { FALL_TICKS, presentationClock, tileDisplay } from '../src/tile-display.js';

test('a tile retains a falling visual after its collision disappears', () => {
  const deadline = 157;
  assert.equal(tileDisplay(0, 99).stage, 'fresh');
  assert.equal(tileDisplay(deadline, deadline - BREAK_TICKS).stage, 'stressed');
  assert.equal(tileDisplay(deadline, deadline - WARNING_TICKS - 1).stage, 'stressed');
  assert.equal(tileDisplay(deadline, deadline - WARNING_TICKS).stage, 'warning');
  assert.equal(tileDisplay(deadline, deadline).stage, 'falling');
  assert.equal(tileDisplay(deadline, deadline + FALL_TICKS - 1).stage, 'falling');
  assert.equal(tileDisplay(deadline, deadline + FALL_TICKS).stage, 'gone');
});

test('visual interpolation stays inside its tick and freezes while paused', () => {
  const sample = presentationClock();
  assert.equal(sample(32, 1000, true), 32);
  assert.ok(Math.abs(sample(32, 1000 + FRAME / 2, true) - 32.5) < 0.00001);
  assert.ok(sample(32, 1320, true) < 33);
  assert.equal(sample(32, 1340, false), 32);
  assert.equal(sample(7, 1400, true), 7);
});
