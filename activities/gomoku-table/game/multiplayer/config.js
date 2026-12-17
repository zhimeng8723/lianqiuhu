// Public deployment configuration only. Never put tokens or Huawei secrets here.
// Hosts may set window.PLAYLOOP_GOMOKU_CONFIG before the game's scripts load.
export const deployment = Object.freeze({
  signatureUrl: '',
});

export function resolveDeployment(host = globalThis.window || globalThis) {
  const location = host.location;
  if (!location || !['http:', 'https:'].includes(location.protocol)) {
    throw new Error('联机对战需要通过 HTTP 或 HTTPS 页面打开。');
  }
  const overrides = host.PLAYLOOP_GOMOKU_CONFIG || {};
  const config = { ...deployment, ...overrides };
  if (config.signatureUrl) {
    const signature = new URL(config.signatureUrl, location.href);
    if (!['http:', 'https:'].includes(signature.protocol) || signature.username || signature.password ||
      (location.protocol === 'https:' && signature.protocol !== 'https:')) {
      throw new Error('联机签名服务配置无效。');
    }
    config.signatureUrl = signature.href;
  }
  return { backendUrl: config.backendUrl, signatureUrl: config.signatureUrl || '' };
}
