import {landmarkGuide,mountGameAssistant} from '../game-assistant/index.js?v=landmark-assistants';

export function tableGame({game, gameUrl, title, readySelector, focusSelector, exitLabel, instructions}) {
  const guide = landmarkGuide(game,title,exitLabel,instructions);
  return function start({host, signal, finish}) {
    const frame = document.createElement('iframe');
    const stage = host.surface.querySelector('.table-stage');
    const loading = host.surface.querySelector('[role="status"]');
    const back = host.surface.querySelector('#leave-table');
    back.setAttribute('aria-label',exitLabel);
    back.title=exitLabel;
    let assistantStarted=false, previousFocus;
    const url = new URL(gameUrl);
    url.searchParams.set('parkTable', '1');
    url.searchParams.set('playloopSound', Number(host.sound.getEnabled()));
    frame.title = title;
    frame.hidden = true;
    frame.src = url.href;
    const fail = () => finish({status:'error'});
    const timeout = setTimeout(fail, 20000);
    const syncSound = () => {
      const audio = frame.contentDocument?.defaultView?.PlayloopAudio;
      const enabled = host.sound.getEnabled();
      if (audio && audio.getEnabled() !== enabled) audio.setEnabled(enabled);
    };
    window.addEventListener('park-sound-change', syncSound, {signal});
    // A restart can reload the child document while the player stays at the table.
    frame.addEventListener('load', () => {
      const page = frame.contentDocument, audio = page?.defaultView?.PlayloopAudio;
      if (!audio || !page?.querySelector(readySelector)) return fail();
      clearTimeout(timeout);
      page.defaultView.ParkTable = {requestFullscreen: () => stage.requestFullscreen()};
      page.addEventListener('click', () => {
        const enabled = audio.getEnabled();
        if (enabled !== host.sound.getEnabled()) host.sound.setEnabled(enabled);
      }, {signal});
      page.addEventListener('keydown', event => {
        if (event.key === 'Escape' && !event.defaultPrevented && !page.querySelector('dialog[open]')) {
          event.preventDefault();
          finish({status:'exit'});
        }
      }, {signal});
      syncSound();
      loading.hidden = true;
      frame.hidden = false;
      if(!frame.inert) (page.querySelector(focusSelector) || frame).focus({preventScroll:true});
      // Host above the iframe so native game dialogs and child reloads keep the same assistant.
      if(!assistantStarted) {
        assistantStarted=true;
        mountGameAssistant({frame,game:guide,sound:host.sound,signal,container:stage,backButton:back,
          onExit:()=>finish({status:'exit'}),
          onOpenChange(open) {
            if(open) previousFocus=frame.contentDocument.activeElement;
            frame.inert=open;
            if(!open) (previousFocus?.ownerDocument===frame.contentDocument && previousFocus.isConnected ? previousFocus : frame).focus({preventScroll:true});
          }
        }).catch(error=>console.warn(error));
      }
    }, {signal});
    frame.addEventListener('error', fail, {once:true, signal});
    signal.addEventListener('abort', () => {
      clearTimeout(timeout);
      if(document.fullscreenElement===stage) document.exitFullscreen().catch(()=>{});
      frame.remove();
      loading.hidden = false;
    }, {once:true});
    stage.append(frame);
  };
}
