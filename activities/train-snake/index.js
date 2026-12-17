import {landmarkGuide,mountGameAssistant} from '../../game-assistant/index.js?v=landmark-assistants';

const guide=landmarkGuide('train-snake','方块小火车','返回上车站台','沿立方体表面收集小火车头、加挂车厢，避开自己的车身。用方向键、WASD、滑动或屏幕方向按钮转弯，按 V 切换视角。');

// The original game owns its DOM, Three.js context and keyboard handlers.
export function start({ host, signal, finish }) {
  const frame = document.createElement('iframe');
  frame.title = '方块小火车';
  const url = new URL('./index.html?v=landmark-assistants', import.meta.url);
  url.searchParams.set('playloopSound', Number(host.sound.getEnabled()));
  frame.src = url.href;
  frame.inert = true;
  let game,soundButton;
  function syncSound() {
    const enabled = host.sound.getEnabled();
    game?.setSound(enabled);
    soundButton?.setAttribute('aria-pressed',String(enabled));
    if(soundButton) soundButton.textContent = enabled ? '🔊' : '🔇';
  }
  window.addEventListener('park-sound-change', syncSound, {signal});
  const timeout = setTimeout(() => finish({status: 'error'}), 20000);
  frame.addEventListener('load', () => {
    clearTimeout(timeout);
    game = frame.contentWindow.TrainActivity;
    if (!game) { finish({status: 'error'}); return; }
    soundButton=frame.contentDocument.getElementById('btn-sound');
    soundButton.hidden=false;
    soundButton.addEventListener('click',()=>host.sound.setEnabled(!host.sound.getEnabled()),{signal});
    syncSound();
    game.prepareArrival();
    host.ready();
  }, {once: true, signal});
  signal.addEventListener('abort', () => {
    clearTimeout(timeout);
    try { game?.stop(); } finally { frame.remove(); }
  }, {once: true});
  host.surface.append(frame);
  return {
    result: () => game?.result() ?? {status:'exit'},
    reveal: progress => game.setArrival(progress),
    play() {
      frame.inert = false;
      frame.focus();
      game.depart();
      mountGameAssistant({frame,game:guide,sound:host.sound,signal,
        onExit:()=>finish(game.result()),onOpenChange:game.setAssistantOpen}).catch(error=>console.warn(error));
    }
  };
}
