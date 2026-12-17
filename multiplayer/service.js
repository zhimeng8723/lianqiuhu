import { fetchGuestSession } from './backend-session.js';

let sdkTask;
let instanceId;

function loadSdk() {
  if (window.GOBE?.Client) return Promise.resolve(window.GOBE);
  if (!sdkTask) sdkTask = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    const fail = () => {
      clearTimeout(timer);
      script.remove();
      sdkTask = null;
      reject(new Error('联机组件加载失败'));
    };
    const timer = setTimeout(fail, 15000);
    script.src = new URL('./vendor/GOBE.js', import.meta.url).href;
    script.onerror = fail;
    script.onload = () => {
      if (!window.GOBE?.Client) return fail();
      clearTimeout(timer);
      resolve(window.GOBE);
    };
    document.head.append(script);
  });
  return sdkTask;
}

export async function openService({ signal } = {}) {
  instanceId ??= Array.from(crypto.getRandomValues(new Uint8Array(16)), n => n.toString(16).padStart(2, '0')).join('');
  const [sdk, auth] = await Promise.all([loadSdk(), fetchGuestSession(instanceId, { signal })]);
  if (sdk.Logger) sdk.Logger.level = sdk.LogLevel?.OFF ?? 4;
  return { sdk, config: { ...auth, playerName: '游客' } };
}
