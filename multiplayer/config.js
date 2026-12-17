// Public deployment endpoint for guest credentials on all hosts.
export const GUEST_SESSION_URL = 'https://onlinegamesk-ycberfhpao.cn-beijing.fcapp.run/api/multiplayer/guest-session';

export function guestEndpoint(value) {
  if (!value) return GUEST_SESSION_URL;
  let url;
  try { url = new URL(value); }
  catch { throw new Error('请填写完整的游客凭证接口地址。'); }
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.search || url.hash) {
    throw new Error('游客凭证接口地址无效，请检查协议和路径。');
  }
  // Older clients saved the platform login endpoint in their preferences.
  if (url.pathname.replace(/\/+$/, '') === '/api/multiplayer/session') return GUEST_SESSION_URL;
  if (globalThis.location?.protocol === 'https:' && url.protocol !== 'https:') {
    throw new Error('HTTPS 游戏需要使用 HTTPS 游客凭证接口。');
  }
  return url.href;
}
