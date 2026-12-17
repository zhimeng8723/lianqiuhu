import {createRoot} from "react-dom/client";
import {AssistantOverlay} from "./overlay.jsx";
import "./landmark.css";

// Run in the game's document so pointer coordinates follow the rotated phone viewport.
window.ParkGameAssistant = {
  mount(node,options) {
    const root=createRoot(node);
    root.render(<AssistantOverlay {...options} ready tutorialEnabled={false}/>);
    return {unmount:()=>root.unmount()};
  }
};
