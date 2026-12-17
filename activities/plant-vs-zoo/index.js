import { landmarkGuide, mountGameAssistant } from '../../game-assistant/index.js';

const game = landmarkGuide('plant-vs-zoo','庭院对决','返回 A 区',
  '在 A6 教学场学习移动、建墓、买盾和爪击。清掉守军后，在旗点按住 E 或占领按钮三秒。正式关从 A7 西侧出发，沿林荫道推进到 A4 核心。');
export function start({host,signal,finish}) {
  signal.throwIfAborted();
  const frame = document.createElement('iframe'), status = host.surface.querySelector('[role=status]');
  const back = host.surface.querySelector('#garden-back');
  const url = new URL('./index.html',import.meta.url);
  url.searchParams.set('playloopSound', host.sound.getEnabled() ? '1' : '0');
  frame.title = 'A 区庭院对决';
  frame.allow = "fullscreen 'none'";
  frame.hidden = true;
  frame.src = url.href;
  const fail = () => finish({status:'error'});
  const leave = () => finish(frame.contentWindow?.gardenActivity?.result() ?? {status:'exit'});
  const timeout = setTimeout(fail,90000);
  window.addEventListener('message',event => {
    if (event.source !== frame.contentWindow || event.origin !== url.origin) return;
    if (event.data?.type === 'garden-error') { fail(); return; }
    if (event.data?.type !== 'garden-ready' || !frame.hidden) return;
    clearTimeout(timeout);
    const page = frame.contentDocument, runtime = frame.contentWindow, audio = runtime.PlayloopAudio;
    const sync = () => { if (audio.getEnabled() !== host.sound.getEnabled()) audio.setEnabled(host.sound.getEnabled()); };
    window.addEventListener('park-sound-change',sync,{signal});
    page.addEventListener('garden-sound',() => {
      if (host.sound.getEnabled() !== audio.getEnabled()) host.sound.setEnabled(audio.getEnabled());
    },{signal});
    sync();
    status.hidden = true;
    frame.hidden = false;
    frame.focus();
    mountGameAssistant({frame,container:host.surface,backButton:back,game,signal,sound:host.sound,onExit:leave,
      onOpenChange(open) {
        frame.inert = open;
        if (open) runtime.gardenActivity.pause();
        else frame.focus();
      }
    }).catch(error => console.warn(error));
  },{signal});
  frame.addEventListener('error',fail,{once:true,signal});
  signal.addEventListener('abort',() => {
    clearTimeout(timeout);
    if (frame.contentDocument?.pointerLockElement) frame.contentDocument.exitPointerLock();
    frame.remove();
    status.hidden = false;
  },{once:true});
  host.surface.append(frame);
  return {leave};
}
