const test=require('node:test');
const assert=require('node:assert/strict');

let createTransit;
test.before(async()=>{({createTransit}=await import('./transit.js'));});

function run({deltaMs=16,skip=false,reduced=false}={}) {
  const advance=createTransit(reduced);
  const frames=[advance(0,true,skip)];
  while(!frames.at(-1).done&&frames.length<300)frames.push(advance(deltaMs,true,false));
  const firstDraw=frames.findIndex(f=>f.draw);
  assert.ok(firstDraw>0);
  assert.equal(frames.filter(f=>f.prepare).length,1);
  for(const f of [frames[firstDraw-1],frames[firstDraw]]) {
    assert.equal(f.veil,1);
    assert.equal(f.hud,0);
  }
  const last=frames.at(-1);
  assert.ok(last.done&&last.draw);
  assert.equal(last.approach,0);
  assert.equal(last.veil,0);
  assert.equal(last.caption,0);
  assert.equal(last.hud,1);
  return frames;
}

test('the destination fades in before the HUD, with the title clear of the first cue',()=>{
  const frames=run();
  assert.equal(frames[0].veil,0);
  assert.equal(frames[0].hud,1);
  assert.ok(frames.some(f=>!f.draw&&f.veil>0&&f.veil<1));
  assert.ok(frames.some(f=>f.draw&&f.veil>0&&f.veil<1&&f.caption===1));
  assert.ok(frames.some(f=>f.draw&&f.hud>0&&f.hud<1));
  for(const f of frames.filter(f=>f.draw&&f.hud>0)) {
    assert.equal(f.veil,0);
    assert.equal(f.caption,0);
  }
  assert.ok(frames.find(f=>f.draw).approach>0);
});

test('skip accelerates the cut but even a stalled frame cannot expose the swap',()=>{
  assert.ok(run({skip:true}).length<run().length/4);
  run({deltaMs:1000,skip:true});
  run({deltaMs:1000});
});

test('a slow platform load holds full cover through skip and resumes from the same frame',()=>{
  const advance=createTransit(false);
  let state=advance(0,false,false);
  for(let i=0;i<10;i++)state=advance(100,false,false);
  assert.ok(state.waiting&&!state.draw&&!state.done);
  assert.equal(state.veil,1);
  assert.deepEqual(advance(5000,false,true),state);
  const firstDraw=advance(16,true,false);
  assert.ok(firstDraw.draw&&!firstDraw.waiting);
  assert.equal(firstDraw.veil,1);
  const held=advance(0,true,false);
  assert.ok(!held.draw&&!held.prepare);
  assert.equal(held.progress,firstDraw.progress);
  for(let i=0;i<20;i++)state=advance(16,true,false);
  assert.ok(state.done);
});

test('reduced motion keeps the fade and holds the camera and light still',()=>{
  const frames=run({reduced:true});
  assert.ok(frames.every(f=>f.approach===0&&f.progress===1));
  assert.ok(frames.some(f=>f.draw&&f.veil>0&&f.veil<1));
});
