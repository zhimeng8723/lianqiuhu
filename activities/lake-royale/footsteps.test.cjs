const test=require('node:test');
const assert=require('node:assert/strict');

test('soft footsteps reuse the game audio context, respect mute, and stop on exit',async()=>{
  const {createFootsteps}=await import('./footsteps.js');
  const controller=new AbortController(), played=[], buffers=[];
  let enabled=true, disconnected=false;
  const bus={gain:{value:1},connect(){},disconnect(){disconnected=true;}};
  const context={sampleRate:8000,destination:{},createGain:()=>bus,
    createBuffer(channels,length){
      const samples=new Float32Array(length); buffers.push(samples);
      return {getChannelData:()=>samples};
    },
    createBufferSource(){return {connect(){},start(){played.push(this.buffer);}};}
  };
  const footsteps=createFootsteps({getEnabled:()=>enabled},controller.signal);
  footsteps.unlock(context); footsteps.unlock(context);
  assert.equal(buffers.length,4);
  assert.ok(buffers.every(data=>data.some(value=>value!==0) && data.every(Number.isFinite)));
  footsteps.playStep(); footsteps.playStep();
  assert.equal(played.length,2);
  assert.notEqual(played[0],played[1]);
  enabled=false; footsteps.syncEnabled(); footsteps.playStep();
  assert.equal(bus.gain.value,0);
  assert.equal(played.length,2);
  enabled=true; footsteps.syncEnabled();
  assert.equal(bus.gain.value,1);
  controller.abort(); footsteps.playStep(); footsteps.unlock(context);
  assert.equal(disconnected,true);
  assert.equal(played.length,2);
  assert.equal(buffers.length,4);
});
