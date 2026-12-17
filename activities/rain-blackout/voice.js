import {voiceCues} from './dialogue.js';

// Fetch alongside the models. Only a gameplay frame can start a line, so a
// delayed decode can't resurrect a skipped scene or speak over a pause menu.
export function createVoice(signal) {
  const track=fetch(new URL('./assets/dialogue.mp3',import.meta.url),{signal})
    .then(response=>response.ok?response.arrayBuffer():null)
    .catch(()=>null);
  let ac,output,background,buffer,source,current,startedSec,played;

  async function attach(context,master,ambience) {
    ac=context;output=master;background=ambience;
    const bytes=await track;
    if(!bytes||signal.aborted)return;
    try {
      const decoded=await ac.decodeAudioData(bytes);
      if(!signal.aborted)buffer=decoded;
    } catch { /* Subtitles and synthesized effects remain available. */ }
  }
  function release() {
    source.disconnect();
    source=null;
    background.gain.setTargetAtTime(1,ac.currentTime,.14);
  }
  function clear() {
    current=null;
    if(!source)return;
    source.onended=null;
    source.stop();
    release();
  }
  function update(text,timeSec) {
    if(text!==current) {
      clear();
      current=text;
      startedSec=timeSec;
      played=false;
    }
    if(!text||played||!buffer)return;
    played=true;
    const cue=voiceCues.get(text);
    if(!cue)return;
    // Allow a short decode delay without losing the first syllable. For a
    // late unmute, join the current line at the simulation's position.
    const elapsed=timeSec-startedSec;
    const offset=elapsed<.2?0:elapsed;
    if(offset>=cue.durationSec||cue.startSec+cue.durationSec>buffer.duration)return;
    source=ac.createBufferSource();
    source.buffer=buffer;
    source.connect(output);
    source.onended=release;
    background.gain.setTargetAtTime(.38,ac.currentTime,.035);
    source.start(0,cue.startSec+offset,cue.durationSec-offset);
  }
  signal.addEventListener('abort',()=>{clear();buffer=null;},{once:true});
  return {attach,clear,update};
}
