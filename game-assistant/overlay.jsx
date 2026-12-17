import {useRef,useState} from "react";
import GameAssistant from "@playloop/components/GameAssistant";
import GameGuide from "./GameGuide.tsx";
import {LocalAssistant} from "./local-assistant.jsx";

export function AssistantOverlay({game,ready,onExit,onOpenChange,tutorialEnabled=true}) {
  const launcher=useRef(null);
  const [open,setOpen]=useState(false), [stow,setStow]=useState(0);
  function show() {
    setOpen(true);onOpenChange(true);
  }
  function close() {
    if(open) {setOpen(false);onOpenChange(false);}
  }
  return <LocalAssistant game={game}>
    <GameAssistant launcherRef={launcher} onGuide={show} onCloseGuide={close} guideOpen={open}
      dismissRequest={stow} loadState={ready?"ready":"loading"} tutorialEnabled={tutorialEnabled}/>
    <GameGuide game={game} open={open} onClose={close} onExit={onExit}
      onStow={()=>{close();setStow(n=>n+1);}}/>
  </LocalAssistant>;
}
