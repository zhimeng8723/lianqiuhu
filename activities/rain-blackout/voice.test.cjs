const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');

let createVoice,lines,voiceCues,crossings;
test.before(async()=>{
  ({createVoice}=await import('./voice.js'));
  ({lines,voiceCues,crossings}=await import('./dialogue.js'));
});

test('all spoken lines fit their subtitle windows and the bundled MP3',async()=>{
  const {createGame,step}=await import('./rules.js');
  const {createTransit}=await import('./transit.js');
  const windows=new Map();
  for(const stage of ['intro','outro']) {
    const g=createGame();
    g.stage=stage;
    while(g.stage===stage) {
      step(g);
      if(g.stage!==stage)break;
      windows.set(g.dialogue,(windows.get(g.dialogue)||0)+1);
    }
  }
  const advance=createTransit(false);
  let ms=0;
  while(!advance(10,true,false).done)ms+=10;
  const transitLines=Object.values(crossings);
  assert.equal(windows.size,10);
  assert.equal(voiceCues.size,26);
  let end=0;
  for(const text of Object.values(lines)) {
    const {startSec,durationSec}=voiceCues.get(text);
    const limit=transitLines.includes(text)?ms/1000:(windows.get(text)??300)/60;
    assert.ok(startSec>=end&&durationSec>0&&durationSec<=limit,text);
    end=startSec+durationSec;
  }
  // Mono constant bitrate, 64 kbit/s.
  const bytes=fs.statSync(path.join(__dirname,'assets/dialogue.mp3')).size;
  assert.ok(bytes/8000>=end&&bytes/8000<end+1);
});

function setup(t,decode=async()=>({duration:114})) {
  const controller=new AbortController();
  const sources=[],levels=[];
  t.mock.method(globalThis,'fetch',async(url,{signal})=>{
    assert.equal(signal,controller.signal);
    assert.ok(url.pathname.endsWith('/assets/dialogue.mp3'));
    return {ok:true,arrayBuffer:async()=>new ArrayBuffer(1)};
  });
  const ac={
    currentTime:0,decodeAudioData:decode,
    createBufferSource(){
      const node={
        connect(){},disconnect(){this.disconnected=true;},
        start(when,offset,duration){this.offset=offset;this.duration=duration;},
        stop(){this.stopped=true;}
      };
      sources.push(node);
      return node;
    }
  };
  const voice=createVoice(controller.signal);
  const ready=voice.attach(ac,{}, {gain:{setTargetAtTime(level){levels.push(level);}}});
  return {voice,ready,controller,sources,levels};
}

test('a line plays once, ducks the ambience and stops on skip, retry or exit',async t=>{
  const {voice,ready,controller,sources,levels}=setup(t);
  await ready;
  voice.update(lines.departure,0);
  voice.update(lines.departure,.25);
  assert.equal(sources.length,1);
  assert.ok(levels[0]<1);
  voice.update(lines.relay,.5);
  assert.ok(sources[0].stopped&&sources[0].disconnected);
  assert.equal(sources[0].onended,null);
  sources[1].onended();
  assert.equal(levels.at(-1),1);
  voice.update(lines.relay,5.2);
  assert.equal(sources.length,2);
  voice.clear();
  voice.update(lines.relay,6);
  assert.equal(sources.length,3);
  controller.abort();
  assert.ok(sources[2].stopped&&sources[2].disconnected);
  voice.update(lines.home,7);
  assert.equal(sources.length,3);
});

test('late audio joins only the current subtitle and never replays expired cues',async t=>{
  const {voice,ready,sources}=setup(t);
  voice.update(lines.departure,0);
  voice.update(lines.brake,5);
  await ready;
  assert.equal(sources.length,0);
  voice.update(lines.brake,6);
  const cue=voiceCues.get(lines.brake);
  assert.equal(sources[0].offset,cue.startSec+1);
  assert.equal(sources[0].duration,cue.durationSec-1);
  voice.update('',7);
  assert.ok(sources[0].stopped);
  const late=setup(t);
  late.voice.update(lines.home,20);
  await late.ready;
  late.voice.update(lines.home,24);
  assert.equal(late.sources.length,0);
});

test('failed decoding leaves the original mix alone',async t=>{
  const {voice,ready,sources,levels}=setup(t,async()=>{throw Error('codec unavailable');});
  await ready;
  voice.update(lines.home,0);
  assert.deepEqual(sources,[]);
  assert.deepEqual(levels,[]);
});
