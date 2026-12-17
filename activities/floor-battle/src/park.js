export const embedded = window.parent !== window && new URLSearchParams(location.search).get('park') === '1';

function send(type, data) {
  window.parent.postMessage({ type, ...data }, location.origin);
}

export function connectParkFrame({ audio, getReady, shutdown }) {
  let request;
  let playerName;
  let closing = false;
  if (embedded) {
    window.addEventListener('message', async event => {
      if (event.source !== window.parent || event.origin !== location.origin) return;
      const message = event.data;
      if (message?.type === 'floor-battle:shutdown' && !closing) {
        closing = true;
        request?.finish(false);
        try { await shutdown(); }
        finally { send('floor-battle:closed'); }
      }
      if (closing) return;
      if (message?.type === 'floor-battle:init') playerName = message.playerName;
      if ((message?.type === 'floor-battle:init' || message?.type === 'floor-battle:sound') &&
          typeof message.enabled === 'boolean' && message.enabled !== audio.getEnabled()) audio.setEnabled(message.enabled);
      if (message?.type === 'floor-battle:online-result') request?.finish(message.ok === true);
    });
    window.addEventListener('floor-battle-audio', () => {
      if (!closing) send('floor-battle:sound', { enabled: audio.getEnabled() });
    });
    send(getReady() ? 'floor-battle:ready' : 'floor-battle:error');
  }

  return {
    leave() { if (embedded && !closing) send('floor-battle:exit'); },
    async openOnline() {
      if (!embedded) return {};
      if (!request) {
        let finish;
        const result = new Promise(resolve => {
          const timeout = setTimeout(() => finish(false), 20000);
          finish = ok => { clearTimeout(timeout); resolve(ok); };
        });
        request = { finish, result };
        send('floor-battle:online');
      }
      if (!await request.result || closing) {
        request = undefined;
        throw new Error('暂时无法退出园区联机，请稍后重试。');
      }
      return { playerName };
    },
  };
}
