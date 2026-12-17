const {test}=require('node:test');
const assert=require('node:assert/strict');

test('swimming keeps the water beyond the near plane at every view angle',async()=>{
  const {eyeHeight}=await import('./camera-height.js');
  const {EYE_HEIGHT,MAX_PITCH}=await import('./rifle.js');
  const near=.78, surfaceHeight=eyeHeight(true)-1.26;
  const halfFov=66*Math.PI/360;
  for(let pitch=-MAX_PITCH;pitch<=MAX_PITCH;pitch+=.01) {
    const lowestNearPoint=near*(Math.sin(pitch)-Math.cos(pitch)*Math.tan(halfFov));
    assert.ok(surfaceHeight+lowestNearPoint>0,`water clipped at pitch ${pitch}`);
  }
  assert.equal(eyeHeight(false),EYE_HEIGHT);
});
