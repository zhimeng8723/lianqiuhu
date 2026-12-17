import {mountGameAssistant} from '../../game-assistant/index.js?v=landmark-assistants';

const assistantGame = {
  id:'yugong', name:'愚公移山', title:'愚公移山', exitLabel:'返回山顶',
  guide:[
    ['怎么玩？','玩法 怎么玩 操作 移动 挖矿','键鼠用 WASD 移动、鼠标左键挖掘。触屏用左侧摇杆移动，拖动转向，长按方块挖掘。'],
    ['怎么铺轨？','铁轨 铁路 冶炼 制作 工程','先采木头和矿石，在工程菜单制作工具、冶炼铁锭，再制作铁轨，连接开采地点和中转站。'],
    ['怎么保存？','存档 保存 退出 返回 山顶','在助手首页点「返回山顶」会保存本次工程。下次到山顶选择「继续移山工程」即可接着玩。']
  ]
};

export function start({host, signal, finish}) {
  const frame = document.createElement('iframe');
  const loading = host.surface.querySelector('p');
  const back = host.surface.querySelector('#leave-yugong');
  const url = new URL('./game/index.html', import.meta.url);
  url.searchParams.set('playloopSound', Number(host.sound.getEnabled()));
  frame.title = '愚公移山 · 移山工程队';
  frame.src = url.href;
  frame.hidden = true;
  let game, observer, leaving = false;
  const fail = () => finish({status:'error'});
  const timeout = setTimeout(fail, 45000);

  frame.addEventListener('load', () => {
    const child = frame.contentWindow, doc = frame.contentDocument;
    game = child?.__yugong;
    if (!game || !doc) { fail(); return; }
    const home = doc.getElementById('home'), fatal = doc.getElementById('fatal');
    function checkBoot() {
      if (!fatal.hidden) { fail(); return; }
      if (home.hidden) return;
      clearTimeout(timeout);
      observer.disconnect();
      loading.hidden = true;
      frame.hidden = false;
      frame.focus();
      let restoreInput = false;
      mountGameAssistant({frame,game:assistantGame,sound:host.sound,signal,onExit:leave,backButton:back,
        onOpenChange(open) {
          if (open) {
            restoreInput = game.input.active;
            game.input.setActive(false);
          } else {
            if (restoreInput && game.mode === 'play' && !game.ui.modal) game.input.setActive(true);
            game.canvas.tabIndex = -1;
            game.canvas.focus({preventScroll:true});
          }
        }
      }).catch(error=>console.warn(error));
    }
    observer = new MutationObserver(checkBoot);
    for (const element of [home,fatal]) observer.observe(element,{attributes:true,attributeFilter:['hidden']});
    const audio = child.PlayloopAudio;
    function syncSound() {
      const enabled = host.sound.getEnabled();
      if (audio.getEnabled() !== enabled) audio.setEnabled(enabled);
    }
    window.addEventListener('park-sound-change',syncSound,{signal});
    doc.addEventListener('soundchange',() => {
      if (host.sound.getEnabled() !== audio.getEnabled()) host.sound.setEnabled(audio.getEnabled());
    },{signal});
    syncSound();
    checkBoot();
  }, {once:true,signal});
  frame.addEventListener('error',fail,{once:true,signal});
  signal.addEventListener('abort', () => {
    clearTimeout(timeout);
    observer?.disconnect();
    try {
      game?.input.dispose();
      game?.audio.setMusicActive(false);
      game?.audio.context?.close().catch(() => {});
      game?.renderer.dispose();
    } finally {
      frame.remove();
      loading.hidden = false;
    }
  }, {once:true});
  host.surface.append(frame);

  async function leave() {
    if (leaving || signal.aborted) return;
    leaving = true;
    const result = game?.economy.victoryAchieved
      ? {status:'completed',score:game.economy.totalBlocksMined} : {status:'exit'};
    if (game?.mode === 'play' || game?.mode === 'pause') {
      game.pauseGame();
      try { result.saved = await game.saveGame(false); }
      catch { result.saved = false; }
    }
    if (!signal.aborted) finish(result);
  }
  return {leave};
}
