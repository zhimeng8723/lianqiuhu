const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const assetsDir = path.join(__dirname, 'assets');

function readGlbJson(filePath) {
  const buf = fs.readFileSync(filePath);
  assert.equal(buf.toString('ascii', 0, 4), 'glTF');
  const jsonLen = buf.readUInt32LE(12);
  return JSON.parse(buf.slice(20, 20 + jsonLen).toString('utf8'));
}

test('Character_01_SK.glb and Character_03_SK.glb contain valid skeletons and Mixamo animations', () => {
  const glb1 = readGlbJson(path.join(assetsDir, 'Character_01_SK.glb'));
  const glb3 = readGlbJson(path.join(assetsDir, 'Character_03_SK.glb'));

  const expectedAnims = [
    'idle',
    'walk_fwd',
    'walk_bwd',
    'run_fwd',
    'run_bwd',
    'strafe_left',
    'strafe_right',
    'jump',
    'fire',
    'reload',
    'hit',
    'throw',
  ];
  const animNames = (glb1.animations || []).map(a => a.name);
  for (const name of expectedAnims) {
    assert.ok(animNames.includes(name), `Missing Mixamo animation clip: ${name}`);
  }

  for (const [label, glb] of [['Character_01_SK', glb1], ['Character_03_SK', glb3]]) {
    assert.ok(glb.skins && glb.skins.length > 0, `${label} missing skin`);
    const nodeNames = new Set((glb.nodes || []).map(n => n.name));
    for (const bone of ['pelvis', 'spine_02', 'spine_03', 'head', 'hand_r', 'hand_l']) {
      assert.ok(nodeNames.has(bone), `${label} missing bone: ${bone}`);
    }
    assert.ok(!nodeNames.has('Icosphere'), `${label} should not contain stray Icosphere`);
  }
});

test('mixamo-soldier.js and Three.js r149 loader modules resolve cleanly', async () => {
  const mod = await import('./mixamo-soldier.js');
  assert.equal(typeof mod.createMixamoRigPool, 'function');
  assert.equal(typeof mod.selectLocomotionClip, 'function');

  const yaw = 0.6;
  const fx = Math.sin(yaw), fz = -Math.cos(yaw);
  const rx = Math.cos(yaw), rz = Math.sin(yaw);
  assert.equal(mod.selectLocomotionClip(0, 0, 0, yaw, 0, false), 'idle');
  assert.equal(mod.selectLocomotionClip(fx * 5, fz * 5, 5, yaw, 0, false), 'run_fwd');
  assert.equal(mod.selectLocomotionClip(fx * 2, fz * 2, 2, yaw, 0, false), 'walk_fwd');
  assert.equal(mod.selectLocomotionClip(-fx * 5, -fz * 5, 5, yaw, 0, false), 'run_bwd');
  assert.equal(mod.selectLocomotionClip(rx * 4, rz * 4, 4, yaw, 0, false), 'strafe_right');
  assert.equal(mod.selectLocomotionClip(-rx * 4, -rz * 4, 4, yaw, 0, false), 'strafe_left');
  assert.equal(mod.selectLocomotionClip(fx * 5, fz * 5, 5, yaw, 0.8, false), 'jump');
});
