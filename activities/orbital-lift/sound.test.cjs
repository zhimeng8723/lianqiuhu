const assert=require('node:assert/strict');
const test=require('node:test');
const {createSound,dockingAudio,prepareRideLoop,ascentAudio,launchSound}=require('./sound.js');
const {rendezvousSec,contactSec,durationSec}=require('./flight.js');
const {transferSec}=require('./watch.js');

test('docking mix covers the entire approach and puts the first impact at contact',()=>{
  const clip=dockingAudio({createBuffer(channels,count,rate){
    const samples=new Float32Array(count);
    return {samples,rate,getChannelData:()=>samples};
  }});
  assert.equal(clip.samples.length/clip.rate,durationSec-rendezvousSec);
  assert.ok(clip.samples.every(value=>Math.abs(value)<=1));
  function peak(timeSec){
    const first=Math.round((timeSec-rendezvousSec)*clip.rate);
    return clip.samples.subarray(first,first+2205).reduce((p,v)=>Math.max(p,Math.abs(v)),0);
  }
  assert.ok(peak(contactSec)>peak(contactSec-.3)*1.5);
});

function makeBuffer(channels,count,rate){
  const data=Array.from({length:channels},()=>new Float32Array(count));
  return {numberOfChannels:channels,sampleRate:rate,length:count,duration:count/rate,getChannelData:i=>data[i]};
}

test('the musical crossfade ends on the sample immediately preceding the loop in both channels',()=>{
  for(const rate of [44100,48000]){
    const buffer=makeBuffer(2,59*rate,rate);
    const tone=i=>Math.sin(2*Math.PI*73.4*i/rate);
    for(let i=0;i<buffer.length;i++){
      buffer.getChannelData(0)[i]=tone(i);
      buffer.getChannelData(1)[i]=-tone(i);
    }
    const {startSec,endSec}=prepareRideLoop(buffer);
    assert.ok(Math.abs(endSec-startSec-40*60/86)<1/rate);
    const last=Math.round(endSec*rate)-1,first=Math.round(startSec*rate);
    for(const [channel,sign] of [[0,1],[1,-1]]){
      const samples=buffer.getChannelData(channel);
      assert.equal(samples[54*rate],Math.fround(sign*tone(54*rate)));
      assert.equal(samples[last],samples[first-1]);
      assert.ok(Math.abs(samples[first]-samples[last])<.011);
      const mid=last-Math.floor(rate*60/86);
      assert.ok(Math.abs(samples[mid]-(tone(mid)+tone(mid+first-last-1))*sign*Math.SQRT1_2)<.0001);
    }
  }
});

function soundFixture(t,{delayStation=false}={}){
  const controller=new AbortController(),sources=[],gains=[];
  const previous={window:global.window,document:global.document,fetch:global.fetch};
  t.after(()=>{
    controller.abort();
    for(const [name,value] of Object.entries(previous)){
      if(value===undefined)delete global[name];else global[name]=value;
    }
  });
  global.window=new EventTarget();
  global.document=new EventTarget();
  const recording=makeBuffer(2,59*8000,8000),station={duration:150};
  const pending=Promise.withResolvers();
  global.fetch=async url=>{
    if(url.pathname.endsWith('/orbital-lift/assets/music/space.mp3')){
      return {ok:true,arrayBuffer:async()=>delayStation?pending.promise:station};
    }
    assert.match(url.pathname,/orbital-lift\/assets\/c1-ride\.m4a$/);
    return {ok:true,arrayBuffer:async()=>recording};
  };
  let enabled=true;
  const context={
    currentTime:0,
    createGain(){
      const ramps=[];
      const bus={ramps,gain:{cancelScheduledValues(){ramps.length=0;},setValueAtTime(){},
        linearRampToValueAtTime(level,when){ramps.push([level,when]);}},
        connect(){},disconnect(){this.released=true;}};
      gains.push(bus);
      return bus;
    },
    createBuffer:makeBuffer,
    createBufferSource(){
      const node={connect(bus){this.bus=bus;},disconnect(){this.released=true;},
        start(when,offset){Object.assign(this,{when,offset});},
        stop(when){if(when===undefined)this.stopped=true;else this.stopTime=when;}};
      sources.push(node);
      return node;
    },
    decodeAudioData:async bytes=>bytes
  };
  const mix=createSound(context,{getEnabled:()=>enabled},controller.signal);
  return {mix,controller,sources,gains,context,recording,station,
    active:()=>sources.filter(node=>!node.stopped),
    setEnabled(value){enabled=value;window.dispatchEvent(new Event('park-sound-change'));},
    async finishLoad(){pending.resolve(station);await new Promise(resolve=>setImmediate(resolve));}};
}

test('sortie audio follows the launch clock, mute and early exit',async t=>{
  const {context,active,mix}=soundFixture(t);
  await mix.ready;
  let enabled=false;
  const api={getEnabled:()=>enabled};
  assert.equal(launchSound(context,api),undefined);
  enabled=true;
  const engine=launchSound(context,api);
  engine.update(0);
  const first=active()[0];
  assert.ok(first.buffer.getChannelData(0).every(v=>Number.isFinite(v) && Math.abs(v)<1));
  context.currentTime=.15;engine.update(.15);
  assert.equal(active().length,1);
  enabled=false;engine.update(.25);
  assert.ok(first.stopped && first.released);
  enabled=true;engine.update(2);
  assert.equal(active()[0].offset,2);
  engine.stop();engine.stop();
  assert.equal(active().length,0);
});

test('S1 crossfades at the cabin cut and leaves only the station loop after arrival',async t=>{
  const {mix,controller,sources,active,gains,context,recording,station,setEnabled}=soundFixture(t);
  mix(.22,true);
  await mix.ready;
  assert.equal(sources.length,4);
  const [music,rise,motor,explore]=sources;
  assert.equal(rise.offset,.22);
  assert.equal(rise.buffer.duration,32);
  assert.equal(rise.bus,motor.bus);
  assert.equal(music.offset,.22);
  assert.equal(music.loop,true);
  assert.equal(music.buffer,recording);
  assert.equal(motor.when,rendezvousSec-.22);
  assert.equal(motor.offset,0);
  assert.notEqual(motor.bus,music.bus);
  assert.deepEqual(music.bus.ramps.at(-1),[0,durationSec-.22]);
  assert.equal(music.stopTime,durationSec-.22);
  assert.equal(explore.buffer,station);
  assert.equal(explore.loop,true);
  assert.equal(explore.when,transferSec-.22);
  assert.equal(explore.offset,0);
  assert.notEqual(explore.bus,music.bus);
  for(const time of [55,56,58,58.8,70,80,81,111,2000]){
    context.currentTime=time-.22;
    mix(time,true);
    assert.equal(sources.length,4);
    assert.ok(!explore.stopped);
  }
  mix(67,true);
  assert.ok(music.stopped && motor.stopped && explore.stopped);
  const [seekMusic,seekMotor]=active();
  assert.ok(Math.abs(seekMusic.offset-(music.loopStart+67-music.loopEnd))<1e-8);
  assert.equal(seekMotor.offset,67-rendezvousSec);
  assert.equal(seekMotor.when,context.currentTime);
  mix(67,false);
  mix(72,false);
  assert.ok(sources.every(node=>node.released));
  mix(72,true);
  assert.equal(active()[1].offset,72-rendezvousSec);
  setEnabled(false);
  mix(270,true);
  assert.ok(sources.every(node=>node.released));
  setEnabled(true);
  assert.equal(active().length,1);
  const [free]=active();
  assert.equal(free.buffer,station);
  assert.ok(Math.abs(free.offset-(270-transferSec)%station.duration)<1e-8);
  document.hidden=true;document.dispatchEvent(new Event('visibilitychange'));
  assert.ok(free.stopped);
  document.hidden=false;document.dispatchEvent(new Event('visibilitychange'));
  assert.equal(active()[0].offset,free.offset);
  mix(0,true);
  const [replay,,replayMotor,replayStation]=active();
  assert.equal(replay.offset,0);
  assert.equal(replay.buffer,recording);
  assert.equal(replayMotor.when,context.currentTime+rendezvousSec);
  assert.equal(replayStation.when,context.currentTime+transferSec);
  const count=sources.length;
  controller.abort();
  window.dispatchEvent(new Event('park-sound-change'));
  mix(2,true);
  assert.equal(sources.length,count);
  assert.ok(sources.every(node=>node.released && node.stopped));
  assert.ok(gains.every(bus=>bus.released));
});

test('skip before station decode starts only the exploration track, even with slow frames',async t=>{
  const {mix,finishLoad,sources,station,context}=soundFixture(t,{delayStation:true});
  mix(0,true);
  await mix.ready;
  assert.equal(sources.length,3);
  mix(durationSec,true);
  assert.ok(sources.every(node=>node.stopped));
  await finishLoad();
  assert.equal(sources.length,4);
  assert.equal(sources.at(-1).buffer,station);
  context.currentTime+=2;
  mix(durationSec+.25,true);
  assert.equal(sources.length,4);
  mix(durationSec+.25,false);
  assert.ok(sources.at(-1).stopped);
});

test('leaving before station decode prevents late playback',async t=>{
  const {mix,finishLoad,sources,controller}=soundFixture(t,{delayStation:true});
  mix(durationSec,true);
  await mix.ready;
  controller.abort();
  await finishLoad();
  assert.equal(sources.length,0);
});

test('air and drive noises rise with speed then decay above the weather',()=>{
  const audio=ascentAudio({createBuffer:makeBuffer}),data=audio.getChannelData(0);
  assert.ok(data.every(v=>Number.isFinite(v) && Math.abs(v)<1));
  const power=t=>data.subarray(t*audio.sampleRate,(t+1)*audio.sampleRate).reduce((a,b)=>a+b*b,0);
  assert.equal(power(0),0);
  assert.ok(power(14)>power(5)*2);
  assert.ok(power(30)<power(14)*.01);
});
