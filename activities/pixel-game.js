import { landmarkGuide, mountGameAssistant } from '../game-assistant/index.js';
import { createPixelParkHost } from './pixel-network.js';

export function pixelGame(id, title, instructions) {
  const game = landmarkGuide(id, title, '返回像素小镇', instructions);
  const entry = new URL('./'+id+'/game/index.html', import.meta.url);
  return function start({host, signal, finish}) {
    signal.throwIfAborted();
    const status = host.surface.querySelector('[role="status"]');
    const back = host.surface.querySelector('#pixel-game-back');
    const frame = document.createElement('iframe');
    const url = new URL(entry);
    url.searchParams.set('parkPixel', '1');
    url.searchParams.set('playloopSound', Number(host.sound.getEnabled()));
    frame.title = title;
    // Keep the park's return control accessible when the mobile game requests landscape.
    frame.allow = "fullscreen 'none'";
    frame.inert = true;
    frame.src = url.href;
    const leave = () => finish({status:'exit'});
    const fail = () => finish({status:'error'});
    const timer = setTimeout(fail, 90000);
    const network = createPixelParkHost(host.enterDuelRoom, signal);
    let resolveClosed;
    const closed = new Promise(resolve => { resolveClosed = resolve; });
    let observer;

    frame.addEventListener('load', () => {
      const page = frame.contentDocument;
      const loading = page?.getElementById('loading'), fatal = page?.getElementById('fatal');
      if (!loading || !fatal) { fail(); return; }
      frame.contentWindow.pixelParkHost = network;
      let ready = false;
      function checkBoot() {
        if (!fatal.hidden) { fail(); return; }
        if (ready || !loading.hidden) return;
        const audio = frame.contentWindow.PlayloopAudio;
        if (!audio) { fail(); return; }
        ready = true;
        clearTimeout(timer);
        status.hidden = true;
        frame.inert = false;
        frame.focus();
        const syncSound = () => {
          const enabled = host.sound.getEnabled();
          if (audio.getEnabled() !== enabled) audio.setEnabled(enabled);
        };
        window.addEventListener('park-sound-change', syncSound, {signal});
        page.addEventListener('soundchange', () => {
          if (audio.getEnabled() !== host.sound.getEnabled()) host.sound.setEnabled(audio.getEnabled());
        }, {signal});
        syncSound();
        mountGameAssistant({frame, container:host.surface, backButton:back, game, signal, sound:host.sound, onExit:leave,
          onOpenChange(open) {
            frame.inert = open;
            if (open && page.pointerLockElement) page.exitPointerLock();
            if (!open) frame.focus();
          }
        }).catch(error => console.warn(error));
      }
      observer = new MutationObserver(checkBoot);
      for (const element of [loading,fatal]) observer.observe(element,{attributes:true,attributeFilter:['hidden']});
      checkBoot();
    }, {once:true,signal});
    frame.addEventListener('error', fail, {once:true,signal});
    signal.addEventListener('abort', () => {
      clearTimeout(timer);
      observer?.disconnect();
      if (frame.contentDocument?.pointerLockElement) frame.contentDocument.exitPointerLock();
      frame.inert = frame.hidden = true;
      status.hidden = false;
      // Keep the child realm alive until its GOBE client finishes destroying.
      network.close().catch(error => console.warn('游戏联机清理失败',error?.code)).finally(() => {
        frame.remove();
        resolveClosed();
      });
    }, {once:true});
    host.surface.append(frame);
    return {leave,closed};
  };
}
