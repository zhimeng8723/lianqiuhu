const assert = require('node:assert/strict');
const test = require('node:test');

test('finale fog follows the aerial pullback and resets for walking', async () => {
  const { updateCameraFog } = await import('./src/camera-fog.js');
  const fog = {};
  updateCameraFog(fog, Math.hypot(14, 9));
  assert.deepEqual(fog, { near: 44, far: 125 });

  for (const focusDepth of [40, 70, 116]) {
    updateCameraFog(fog, focusDepth);
    assert.ok(fog.near >= focusDepth + 25, 'the streets around the camera target stay clear');
    assert.equal(fog.far - fog.near, 81, 'the haze still fades in behind the streets');
  }

  updateCameraFog(fog);
  assert.deepEqual(fog, { near: 44, far: 125 });
});
