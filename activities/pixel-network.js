import { openService } from '../multiplayer/service.js';

// The landmark uses the park page's SDK and guest identity. A direct game or
// a cabinet frame has its own page-scoped guest, obtained by the same service.
export function openPixelService(disconnect) {
  if (new URLSearchParams(window.location.search).get('parkPixel') !== '1') return openService();
  if (!window.pixelParkHost) throw new Error('园区联机入口已关闭，请重新进入游戏。');
  return window.pixelParkHost.open(disconnect);
}

export function createPixelParkHost(enterDuelRoom, signal, service = openService) {
  let switching, disconnect, closing;
  return {
    async open(stopGame) {
      signal.throwIfAborted();
      disconnect = stopGame;
      switching ??= enterDuelRoom();
      try { await switching; }
      catch (error) { switching = undefined; throw error; }
      signal.throwIfAborted();
      const result = await service({signal});
      signal.throwIfAborted();
      return result;
    },
    close() {
      // Invoke synchronously so in-flight game logins invalidate their generation.
      if (!closing) {
        try { closing = Promise.resolve(disconnect?.()); }
        catch (error) { closing = Promise.reject(error); }
      }
      return closing;
    }
  };
}
