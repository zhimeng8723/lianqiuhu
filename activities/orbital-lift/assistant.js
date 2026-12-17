import {mountGameAssistant} from '../../game-assistant/index.js';

// The base and the ride stay mounted while their child activity runs.
// Only the foreground stage owns an assistant, including during async loads.
export function liftAssistant({host,signal,stage,game,reset,onExit}){
  let session;
  function hide(){
    session?.abort();
    session=null;
  }
  signal.addEventListener('abort',hide,{once:true});
  function show(){
    if(session || signal.aborted)return;
    session=new AbortController();
    mountGameAssistant({playArea:stage,game,sound:host.sound,rotatesWithTour:true,
      signal:session.signal,onExit,onOpenChange:reset
    }).catch(error=>console.warn(error));
  }
  return {show,hide};
}
