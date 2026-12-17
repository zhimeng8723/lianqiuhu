import { guestEndpoint } from './config.js';

const TOKEN_REFRESH_MARGIN = 30_000;

const tokenCache = new Map();

function statusError(response, pageUrl) {
  const status = response.status;
  const messages = {
    401: '联机服务器未允许签发游客凭证。',
    403: `联机服务器拒绝了当前页面来源（${pageUrl ? new URL(pageUrl).origin : '未知来源'}）。请把它加入服务端的来源允许列表。`,
    404: '联机服务器上没有这个接口，请核对地址是否指向 /api/multiplayer/guest-session。',
    429: '获取联机凭证过于频繁，请稍后重试。',
    503: '联机服务器尚未配置华为联机服务（HUAWEI_GOBE_*）。',
    502: '联机服务器向华为获取凭证失败，请稍后重试。',
    504: '联机服务器向华为获取凭证超时，请稍后重试。',
  };
  const error = new Error(messages[status] || `获取联机凭证失败：HTTP ${status}。`);
  error.status = status;
  return error;
}

function validateBackendSession(data, now = Date.now()) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new Error('后端联机凭证响应格式无效。');
  }
  if (['clientSecret', 'client_secret', 'gameSecret', 'game_secret'].some(key => key in data)) {
    throw new Error('后端不应向前端返回长期密钥，请检查接口实现。');
  }
  for (const key of ['appId', 'clientId', 'openId', 'accessToken']) {
    if (typeof data[key] !== 'string' || !data[key].trim()) {
      throw new Error(`后端联机凭证缺少 ${key}。`);
    }
  }
  if (!Number.isSafeInteger(data.expiresAt) || data.expiresAt >= 1e11 || data.expiresAt * 1000 <= now + 5000) {
    throw new Error('后端返回的联机凭证已过期或有效期无效，请重新连接。');
  }
  return {
    appId: data.appId,
    clientId: data.clientId,
    openId: data.openId,
    accessToken: data.accessToken,
    expiresAt: data.expiresAt,
  };
}

const unwrap = json => (json && typeof json === 'object' && json.data && typeof json.data === 'object' ? json.data : json);

/** A CORS rejection and an unreachable host both surface as the same TypeError.
 *  An opaque `no-cors` request tells them apart: it resolves whenever the server
 *  answered at all, even if the browser hid the response from us. */
async function reachable(target) {
  try {
    await fetch(target, {
      mode: 'no-cors',
      credentials: 'omit',
      method: 'GET',
      cache: 'no-store',
      signal: AbortSignal.timeout(4000),
    });
    return true;
  } catch {
    return false;
  }
}

async function requestJson(target, init) {
  const pageUrl = globalThis.location?.href;
  const controller = new AbortController();
  const cancel = () => controller.abort();
  init.signal?.addEventListener('abort', cancel, { once: true });
  const timer = setTimeout(cancel, 15000);
  try {
    const response = await fetch(target, {
      cache: 'no-store',
      redirect: 'error',
      ...init,
      signal: controller.signal,
    });
    if (!response.ok) throw statusError(response, pageUrl);
    return await response.json();
  } catch (error) {
    if (init.signal?.aborted) throw new Error('联机连接已取消。');
    if (controller.signal.aborted) {
      throw new Error('请求联机服务器超时，请检查网络后重试。');
    }
    if (error.status) throw error;
    if (error instanceof SyntaxError) throw new Error('联机服务器未返回有效 JSON。');
    const server = new URL(target).origin;
    const origin = pageUrl ? new URL(pageUrl).origin : '当前页面';
    if (await reachable(target)) {
      throw new Error(`联机服务器（${server}）可以访问，但拒绝了 ${origin} 的跨域请求。请在服务端把这个来源加入允许列表（CORS 预检未通过时浏览器只会报网络错误）。`);
    }
    throw new Error(`无法连接联机服务器（${server}）。请检查地址是否可达，以及 HTTPS 证书是否对该地址有效。`);
  } finally {
    clearTimeout(timer);
    init.signal?.removeEventListener('abort', cancel);
  }
}

export async function fetchGuestSession(instanceId, { endpoint, signal } = {}) {
  if (!/^[A-Za-z0-9_-]{16,64}$/.test(instanceId)) {
    throw new Error('客户端实例标识无效，请刷新页面。');
  }
  const target = guestEndpoint(endpoint);
  if (signal?.aborted) throw new Error('联机连接已取消。');
  const key = target + '|' + instanceId;
  const cached = tokenCache.get(key);
  if (cached && cached.expiresAt * 1000 > Date.now() + TOKEN_REFRESH_MARGIN) return cached;
  const json = await requestJson(target, {
    signal,
    method: 'POST',
    credentials: 'omit',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ instanceId }),
  });
  const credentials = validateBackendSession(unwrap(json));
  tokenCache.set(key, credentials);
  return credentials;
}
