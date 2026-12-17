import {createContext,useContext} from "react";

// The shared PLAYLOOP launcher expects these controllers even in guide-only mode.
// No chat session, microphone or speech synthesis is created in the park.
const AssistantContext=createContext(null);
export const useVoiceAssistant=()=>useContext(AssistantContext);
export const usePlayerRemix=()=>({remix:{}});
const noop=()=>{};
const idle={
  messages:[],phase:"idle",activated:false,activeCapture:false,talkProps:{},
  preparePlayback:noop,startHold:noop,releaseHold:noop,updateHold:noop,interrupt:noop
};

export function LocalAssistant({game,children}) {
  return <AssistantContext.Provider value={{...idle,gameTitle:game.title}}>{children}</AssistantContext.Provider>;
}
