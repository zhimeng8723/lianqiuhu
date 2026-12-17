import { landmarkGuide, mountGameAssistant } from '../../game-assistant/index.js';

const guide = landmarkGuide('floor-battle', '地板大逃杀', '返回 D7 展厅',
  '用 WASD、方向键或左下摇杆移动，按空格或右下按钮跳跃。踩过的砖会碎，提前选好下一块落脚点。掉出底层就会淘汰，坚持到最后即可获胜。');

export function start({ host, signal, finish }) {
  signal.throwIfAborted();
  const frame = document.createElement('iframe');
  const status = host.surface.querySelector('[role="status"]');
  const back = host.surface.querySelector('#floor-battle-back');
  const url = new URL('./game.html', import.meta.url);
  url.searchParams.set('park', '1');
  url.searchParams.set('playloopSound', Number(host.sound.getEnabled()));
  frame.title = '地板大逃杀';
  frame.hidden = true;
  frame.src = url.href;
  status.textContent = '正在载入地板大逃杀…';
  status.hidden = false;
  back.hidden = false;

  let ready = false;
  let leaving = false;
  let ended = false;
  let switchRoom;
  let resolveClosed;
  const closed = new Promise(resolve => { resolveClosed = resolve; });
  const send = (type, data) => frame.contentWindow?.postMessage({ type, ...data }, url.origin);
  let timeout = setTimeout(() => complete('error'), 20000);

  function cleanup() {
    clearTimeout(timeout);
    frame.remove();
    resolveClosed();
  }

  function complete(status) {
    if (ended || signal.aborted) return;
    ended = true;
    cleanup();
    finish({ status });
  }

  function leave() {
    if (leaving || ended || signal.aborted) return;
    if (!ready) { complete('exit'); return; }
    leaving = true;
    status.textContent = '正在返回 D7 展厅…';
    status.hidden = false;
    frame.hidden = true;
    send('floor-battle:shutdown');
    timeout = setTimeout(() => complete('exit'), 15000);
  }

  window.addEventListener('message', async event => {
    if (event.source !== frame.contentWindow || event.origin !== url.origin || ended) return;
    const message = event.data;
    if (message?.type === 'floor-battle:closed' && leaving) { complete('exit'); return; }
    if (leaving) return;
    if (message?.type === 'floor-battle:error') { complete('error'); return; }
    if (message?.type === 'floor-battle:ready' && !ready) {
      ready = true;
      clearTimeout(timeout);
      status.hidden = back.hidden = true;
      frame.hidden = false;
      send('floor-battle:init', { enabled: host.sound.getEnabled(), playerName: host.playerName });
      frame.focus();
      mountGameAssistant({ frame, playArea: frame, container: host.surface, game: guide,
        sound: host.sound, signal, onExit: leave }).catch(error => console.warn(error));
    }
    if (!ready) return;
    if (message?.type === 'floor-battle:exit') leave();
    if (message?.type === 'floor-battle:sound' && typeof message.enabled === 'boolean' && message.enabled !== host.sound.getEnabled())
      host.sound.setEnabled(message.enabled);
    if (message?.type === 'floor-battle:online') {
      try {
        switchRoom ??= Promise.resolve().then(() => { if (!signal.aborted && !leaving) return host.enterDuelRoom(); });
        await switchRoom;
        if (!leaving && !signal.aborted) send('floor-battle:online-result', { ok: true });
      } catch {
        switchRoom = undefined;
        if (!leaving && !signal.aborted) send('floor-battle:online-result', { ok: false });
      }
    }
  }, { signal });
  window.addEventListener('park-sound-change', () => {
    if (ready && !leaving) send('floor-battle:sound', { enabled: host.sound.getEnabled() });
  }, { signal });
  signal.addEventListener('abort', cleanup, { once: true });
  host.surface.append(frame);
  return { leave, closed };
}
