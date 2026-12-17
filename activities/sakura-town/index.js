import { landmarkGuide, mountGameAssistant } from '../../game-assistant/index.js';

const guide = landmarkGuide('sakura-town', '樱花灯会', '返回樱花小镇',
  '用 WASD 或摇杆穿过花街，解开庭院机关收集春烛。走近灯笼按 E 或点亮灯笼按钮，点亮八盏灯。迷路时可以查看手记和提示。');

export function start({ host, signal, finish }) {
  signal.throwIfAborted();
  const frame = document.createElement('iframe');
  const status = host.surface.querySelector('[role="status"]');
  const url = new URL('./runtime/index.html', import.meta.url);
  const artVersion = new URL(import.meta.url).searchParams.get('v');
  if (artVersion) url.searchParams.set('v', artVersion);
  url.searchParams.set('park', '1');
  url.searchParams.set('playloopSound', Number(host.sound.getEnabled()));
  frame.title = '樱花灯会';
  frame.src = url.href;
  frame.hidden = true;
  status.hidden = false;

  let ready = false;
  let leaving = false;
  let completed = false;
  let ended = false;
  let timer = setTimeout(() => end('error'), 30000);

  function end(status) {
    if (ended || signal.aborted) return;
    ended = true;
    finish(status === 'completed' ? { status, score: 8 } : { status });
  }

  function leave() {
    if (leaving || ended || signal.aborted) return;
    if (!ready) { end('exit'); return; }
    leaving = true;
    frame.contentWindow.postMessage({ type: 'sakura:leave' }, url.origin);
    timer = setTimeout(() => end(completed ? 'completed' : 'exit'), 1200);
  }

  window.addEventListener('message', event => {
    if (event.origin !== url.origin || event.source !== frame.contentWindow || ended) return;
    const { type, enabled } = event.data || {};
    if (type === 'sakura:closed' && leaving) end(completed ? 'completed' : 'exit');
    if (leaving) return;
    if (type === 'sakura:ready' && !ready) {
      clearTimeout(timer);
      ready = true;
      frame.hidden = false;
      status.hidden = true;
      frame.focus();
      mountGameAssistant({ frame, playArea: frame, container: host.surface, game: guide,
        sound: host.sound, signal, onExit: leave }).catch(error => console.warn(error));
    }
    if (type === 'sakura:error') end('error');
    if (type === 'sakura:completed') completed = true;
    if (type === 'sakura:sound' && typeof enabled === 'boolean') host.sound.setEnabled(enabled);
  }, { signal });
  signal.addEventListener('abort', () => {
    clearTimeout(timer);
    frame.remove();
    status.hidden = false;
  }, { once: true });
  host.surface.prepend(frame);
  return { leave };
}
