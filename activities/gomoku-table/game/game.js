(() => {
  'use strict';

  const localGame = new window.GomokuCore.GomokuGame(15);
  let game = localGame;
  let mode = 'online';
  let onlineController = null;
  let onlineLoad = null;
  let onlineState = null;
  let lastOnlineRun = '';
  let lastOnlineMoves = 0;
  let resultShown = '';
  const names = ['', '小黑猫', '小白鼠'];
  const images = ['', 'assets/cat.webp', 'assets/mouse.webp'];
  const board = document.querySelector('#board');
  const lines = document.querySelector('#board-lines');
  const turnText = document.querySelector('#turn-text');
  const turnBanner = document.querySelector('#turn-banner');
  const caption = document.querySelector('#board-caption');
  const undoButton = document.querySelector('#undo-button');
  const soundButton = document.querySelector('#sound-toggle');
  const dialog = document.querySelector('#game-dialog');
  const onlineDialog = document.querySelector('#online-dialog');
  const gameShell = document.querySelector('.game-shell');
  const orientationNotice = document.querySelector('#orientation-notice');
  const toast = document.querySelector('#toast');
  const cells = [];
  let focusedIndex = 7 * 15 + 7;
  let previewCell = null;
  let toastTimer;
  let finishTimer;
  let dialogMode = 'restart';
  let audioContext;
  let masterGain;
  let audioResume = null;
  let audioRevision = 0;
  let portraitBlocked = false;

  function initialSoundSetting() {
    const parameter = new URLSearchParams(location.search).get('playloopSound');
    if (parameter === '1' || parameter === '0') return parameter === '1';
    try {
      const saved = document.cookie.match(/(?:^|;\s*)playloop_sound=([01])(?:;|$)/);
      if (saved) return saved[1] === '1';
    } catch (_) { /* File previews may not expose cookies. */ }
    return true;
  }

  let soundEnabled = initialSoundSetting();
  function updateSoundButton() {
    soundButton.setAttribute('aria-pressed', String(soundEnabled));
    soundButton.setAttribute('aria-label', soundEnabled ? '关闭音效' : '开启音效');
    soundButton.title = soundEnabled ? '关闭音效' : '开启音效';
    soundButton.querySelector('use').setAttribute('href', soundEnabled ? '#icon-sound' : '#icon-muted');
  }

  function setSoundEnabled(enabled) {
    const nextEnabled = Boolean(enabled);
    if (nextEnabled !== soundEnabled) audioRevision += 1;
    soundEnabled = nextEnabled;
    if (masterGain && audioContext) {
      masterGain.gain.cancelScheduledValues(audioContext.currentTime);
      masterGain.gain.setValueAtTime(soundEnabled ? 0.18 : 0, audioContext.currentTime);
    }
    try {
      document.cookie = `playloop_sound=${soundEnabled ? '1' : '0'}; Path=/; SameSite=Lax; Max-Age=31536000`;
    } catch (_) { /* Sound still works when browser storage is unavailable. */ }
    updateSoundButton();
  }

  window.PlayloopAudio = {
    getEnabled: () => soundEnabled,
    setEnabled: setSoundEnabled,
  };

  // An already gesture-unlocked context may be interrupted between turns.
  function resumeAudio(fromGesture = false) {
    const context = audioContext;
    if (!context || context.state === 'closed') return Promise.resolve(false);
    if (context.state === 'running') return Promise.resolve(true);
    // A background resume can remain pending until a fresh user activation.
    if (audioResume && !fromGesture) return audioResume;
    try {
      const pending = Promise.resolve(context.resume()).then(
        () => context === audioContext && context.state === 'running',
        () => false,
      );
      audioResume = pending;
      pending.then(() => { if (audioResume === pending) audioResume = null; });
      return pending;
    } catch (_) { return Promise.resolve(false); }
  }

  // Called only from a click or keyboard gesture, never from the host setter.
  function unlockAudio() {
    if (!soundEnabled) return;
    try {
      if (!audioContext || audioContext.state === 'closed') {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!AudioContext) return;
        audioContext = new AudioContext({ latencyHint: 'interactive' });
        audioResume = null;
        masterGain = audioContext.createGain();
        masterGain.gain.value = 0.18;
        masterGain.connect(audioContext.destination);
      }
      void resumeAudio(true);
    } catch (_) { /* An unsupported audio device must not interrupt play. */ }
  }

  function note(frequency, delay = 0, duration = 0.13) {
    if (!soundEnabled || !audioContext || !masterGain || document.hidden) return;
    const context = audioContext;
    const revision = audioRevision;
    const requestedAt = Date.now();
    function play() {
      if (!soundEnabled || document.hidden || revision !== audioRevision || context !== audioContext ||
          context.state !== 'running' || Date.now() - requestedAt > 1000) return;
      try {
        // Schedule against the resumed clock, with a small render-quantum margin.
        const start = context.currentTime + 0.012 + delay;
        const oscillator = context.createOscillator();
        const envelope = context.createGain();
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(frequency, start);
        oscillator.frequency.exponentialRampToValueAtTime(frequency * 0.76, start + duration);
        envelope.gain.setValueAtTime(0, start);
        envelope.gain.linearRampToValueAtTime(0.65, start + 0.008);
        envelope.gain.exponentialRampToValueAtTime(0.001, start + duration);
        oscillator.connect(envelope);
        envelope.connect(masterGain);
        oscillator.start(start);
        oscillator.stop(start + duration + 0.02);
        oscillator.onended = () => { oscillator.disconnect(); envelope.disconnect(); };
      } catch (_) { /* Audio device changes must not interrupt a move or sync. */ }
    }
    if (context.state === 'running') play();
    else resumeAudio().then(ready => { if (ready) play(); });
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) audioRevision += 1;
    else if (soundEnabled) void resumeAudio();
  });

  function showToast(message) {
    clearTimeout(toastTimer);
    toast.textContent = message;
    toast.classList.add('is-visible');
    toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 2300);
  }

  function drawGrid() {
    const ns = 'http://www.w3.org/2000/svg';
    for (let index = 0; index < 15; index += 1) {
      const position = 50 + index * 100;
      for (const attributes of [
        { x1: 50, y1: position, x2: 1450, y2: position },
        { x1: position, y1: 50, x2: position, y2: 1450 },
      ]) {
        const line = document.createElementNS(ns, 'line');
        Object.entries(attributes).forEach(([key, value]) => line.setAttribute(key, value));
        lines.append(line);
      }
    }
    [[3, 3], [3, 11], [7, 7], [11, 3], [11, 11]].forEach(([row, col]) => {
      const star = document.createElementNS(ns, 'circle');
      star.setAttribute('cx', 50 + col * 100);
      star.setAttribute('cy', 50 + row * 100);
      star.setAttribute('r', 8);
      lines.append(star);
    });
  }

  function clearPreview() {
    if (previewCell) previewCell.classList.remove('is-preview');
    previewCell = null;
  }

  function createCells() {
    for (let row = 0; row < game.size; row += 1) {
      const rowElement = document.createElement('div');
      rowElement.className = 'board-row';
      rowElement.setAttribute('role', 'row');
      rowElement.setAttribute('aria-rowindex', row + 1);
      for (let col = 0; col < game.size; col += 1) {
        const cell = document.createElement('button');
        cell.className = 'cell';
        cell.type = 'button';
        cell.dataset.row = row;
        cell.dataset.col = col;
        cell.setAttribute('role', 'gridcell');
        cell.setAttribute('aria-colindex', col + 1);
        cell.tabIndex = row * 15 + col === focusedIndex ? 0 : -1;
        rowElement.append(cell);
        cells.push(cell);
      }
      board.append(rowElement);
    }
  }

  function updateBoard(animatedIndex = -1) {
    const last = game.moves.at(-1);
    const winning = new Set(game.winningLine.map(({ row, col }) => row * 15 + col));
    const over = Boolean(game.winner || game.draw);
    board.classList.toggle('is-over', over);
    board.style.setProperty('--preview-piece', `url("${images[game.currentPlayer]}")`);
    cells.forEach((cell, index) => {
      const row = Math.floor(index / 15);
      const col = index % 15;
      const player = game.board[row][col];
      const isLast = Boolean(last && last.row === row && last.col === col);
      const changed = cell.dataset.player !== String(player);
      if (changed) {
        cell.replaceChildren();
        if (player) {
          const image = document.createElement('img');
          image.src = images[player];
          image.alt = '';
          image.draggable = false;
          cell.append(image);
        }
        cell.dataset.player = player;
      }
      cell.classList.toggle('has-piece', Boolean(player));
      // Lobby and match callbacks can render the same move several times.
      // Keep its landing animation alive until another move replaces it.
      if (index === animatedIndex) cell.classList.add('just-placed');
      else if (!isLast || changed) cell.classList.remove('just-placed');
      cell.classList.toggle('is-last', isLast);
      cell.classList.toggle('is-winning', winning.has(index));
      cell.setAttribute('aria-current', String(isLast));
      cell.setAttribute('aria-label', `第 ${row + 1} 行第 ${col + 1} 列，${player ? names[player] : '空位'}${isLast ? '，上一手' : ''}${winning.has(index) ? '，获胜连线' : ''}`);
      cell.setAttribute('aria-disabled', String(Boolean(player) || over || (mode === 'online' && !onlineState?.canMove)));
    });
    undoButton.disabled = game.moves.length === 0;
    document.querySelector('#cat-count').textContent = Math.ceil(game.moves.length / 2);
    document.querySelector('#mouse-count').textContent = Math.floor(game.moves.length / 2);
    document.querySelector('#move-counter').textContent = over ? `共 ${game.moves.length} 手` : `第 ${game.moves.length + 1} 手`;
    for (const [player, id] of [[1, 'player-cat'], [2, 'player-mouse']]) {
      const active = !over && game.currentPlayer === player;
      const card = document.getElementById(id);
      card.classList.toggle('is-active', active || game.winner === player);
      card.setAttribute('aria-label', `玩家${player === 1 ? '一' : '二'}，${names[player]}，${game.winner === player ? '获胜' : active ? '当前回合' : '等待回合'}`);
    }
    turnBanner.classList.toggle('is-over', over);
    if (game.winner) {
      turnText.textContent = `${names[game.winner]}获胜！`;
      caption.textContent = '五子连线啦！再来一盘吧';
    } else if (game.draw) {
      turnText.textContent = '这局平分秋色';
      caption.textContent = '棋盘满啦，猫鼠打成平手';
    } else {
      turnText.textContent = `轮到${names[game.currentPlayer]}`;
      if (last) {
        const who = mode === 'online' && onlineState
          ? (last.player === onlineState.localPlayer ? '你' : '对方') : names[last.player];
        caption.textContent = `${who}上一手：第 ${last.row + 1} 行，第 ${last.col + 1} 列 · 红圈标记`;
      } else caption.textContent = '小黑猫先手，点击棋盘交点落子';
    }
    if (mode === 'online' && onlineState) {
      const waiting = onlineState.undoRequest || onlineState.rematchRequest || onlineState.pendingMove;
      undoButton.disabled = !game.moves.length || Boolean(waiting) || !['playing', 'finished'].includes(onlineState.phase);
      document.querySelector('#restart-button').disabled = Boolean(waiting) || !['playing', 'finished'].includes(onlineState.phase);
      if (onlineState.phase === 'interrupted') {
        turnText.textContent = '对局已中断';
        caption.textContent = onlineState.reason || '连接已中断，请返回大厅重新加入';
      } else if (onlineState.pendingMove) {
        turnText.textContent = '正在同步落子';
      } else if (waiting) {
        turnText.textContent = '等待双方确认';
      } else if (!over) {
        turnText.textContent = onlineState.canMove ? '轮到你落子啦' : '等待对方落子';
      }
      document.querySelector('#player-cat .player-label').textContent = onlineState.localPlayer === 1 ? '你 · 先手' : '对方 · 先手';
      document.querySelector('#player-mouse .player-label').textContent = onlineState.localPlayer === 2 ? '你 · 后手' : '对方 · 后手';
    } else {
      document.querySelector('#restart-button').disabled = false;
      document.querySelector('#player-cat .player-label').textContent = '玩家一 · 先手';
      document.querySelector('#player-mouse .player-label').textContent = '玩家二 · 后手';
    }
  }

  function focusCell(index, moveFocus = true) {
    cells[focusedIndex].tabIndex = -1;
    focusedIndex = index;
    cells[index].tabIndex = 0;
    if (moveFocus) cells[index].focus({ preventScroll: true });
  }

  function playAt(cell) {
    if (portraitBlocked) return;
    clearPreview();
    if (dialog.open) return;
    unlockAudio();
    const row = Number(cell.dataset.row);
    const col = Number(cell.dataset.col);
    if (mode === 'online') {
      if (game.board[row][col]) { showToast('这里已经有小伙伴啦，换个位置吧'); return; }
      if (!onlineState?.canMove) {
        showToast(onlineState?.pendingMove ? '正在确认上一手，请稍等' : '请等对方落子或完成对局确认');
        return;
      }
      onlineController?.move(row, col);
      return;
    }
    const player = game.currentPlayer;
    const result = game.play(row, col);
    if (!result.ok) {
      showToast(result.reason === 'occupied' ? '这里已经有小伙伴啦，换个位置吧' : '这盘已结束，点击重新开始再来一局吧');
      return;
    }
    focusCell(row * 15 + col, false);
    updateBoard(row * 15 + col);
    note(player === 1 ? 510 : 680);
    if (result.winner || result.draw) {
      if (result.winner) [660, 830, 990, 1320].forEach((frequency, index) => note(frequency, 0.15 + index * 0.12, 0.2));
      finishTimer = setTimeout(() => openDialog('result'), 650);
    }
  }

  function openDialog(dialogKind) {
    clearTimeout(finishTimer);
    dialogMode = dialogKind;
    const result = dialogKind === 'result';
    document.querySelector('#dialog-title').textContent = result ? game.winner ? `${names[game.winner]}赢啦！` : '默契满分，平局！' : '重新开始吗？';
    document.querySelector('#dialog-eyebrow').textContent = result ? '这场小小的较量，有了答案' : '再来一场小小的较量';
    document.querySelector('#dialog-description').textContent = result ? game.winner ? `连成五子，用了 ${game.moves.length} 手。给${names[game.winner]}一个小小的掌声！` : '整张棋盘都坐满了小伙伴。再来一局分个胜负吧。' : '这一盘会清空，小黑猫重新先手。';
    document.querySelector('#dialog-cancel').textContent = result ? '看看棋盘' : '继续这盘';
    document.querySelector('#dialog-confirm').textContent = mode === 'online' ? '邀请再来一局' : result ? '再来一局' : '重新开始';
    const picture = document.querySelector('#dialog-picture');
    picture.replaceChildren();
    (result && game.winner ? [game.winner] : [1, 2]).forEach((player) => {
      const image = document.createElement('img');
      image.src = images[player];
      image.alt = '';
      picture.append(image);
    });
    if (!dialog.open) dialog.showModal();
    document.querySelector('#dialog-cancel').focus();
  }

  function restart() {
    clearTimeout(finishTimer);
    clearPreview();
    if (dialog.open) dialog.close();
    game.reset();
    updateBoard();
    focusCell(112);
    showToast('新的一盘，小黑猫先手');
  }

  board.addEventListener('click', (event) => {
    const cell = event.target.closest('.cell');
    if (cell) playAt(cell);
  });
  board.addEventListener('pointermove', (event) => {
    if (event.pointerType === 'touch' || game.winner || game.draw || (mode === 'online' && !onlineState?.canMove)) return;
    const cell = event.target.closest('.cell');
    if (cell === previewCell) return;
    clearPreview();
    if (cell && !game.board[Number(cell.dataset.row)][Number(cell.dataset.col)]) {
      previewCell = cell;
      cell.classList.add('is-preview');
    }
  });
  board.addEventListener('pointerleave', clearPreview);
  board.addEventListener('keydown', (event) => {
    if (portraitBlocked) return;
    const cell = event.target.closest('.cell');
    if (!cell) return;
    let row = Number(cell.dataset.row);
    let col = Number(cell.dataset.col);
    if (event.key === 'ArrowUp') row = Math.max(0, row - 1);
    else if (event.key === 'ArrowDown') row = Math.min(14, row + 1);
    else if (event.key === 'ArrowLeft') col = Math.max(0, col - 1);
    else if (event.key === 'ArrowRight') col = Math.min(14, col + 1);
    else if (event.key === 'Home') { col = 0; if (event.ctrlKey) row = 0; }
    else if (event.key === 'End') { col = 14; if (event.ctrlKey) row = 14; }
    else return;
    event.preventDefault();
    clearPreview();
    focusCell(row * 15 + col);
  });
  undoButton.addEventListener('click', () => {
    clearTimeout(finishTimer);
    clearPreview();
    unlockAudio();
    if (mode === 'online') { onlineController?.requestUndo(); return; }
    const previous = game.moves.at(-1);
    if (!game.undo()) return;
    updateBoard();
    focusCell(previous.row * 15 + previous.col);
    note(380, 0, 0.1);
    showToast(`退回一步，轮到${names[game.currentPlayer]}`);
  });
  document.querySelector('#restart-button').addEventListener('click', () => {
    unlockAudio();
    if (mode === 'online') { onlineController?.requestRematch(); return; }
    if (game.moves.length) openDialog('restart');
    else showToast('小黑猫已经准备好啦，落下第一子吧');
  });
  document.querySelector('#dialog-cancel').addEventListener('click', () => dialog.close());
  document.querySelector('#dialog-confirm').addEventListener('click', () => {
    unlockAudio();
    if (mode === 'online') { dialog.close(); onlineController?.requestRematch(); }
    else restart();
  });
  dialog.addEventListener('click', (event) => {
    const bounds = dialog.getBoundingClientRect();
    if (event.target === dialog && (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom)) dialog.close();
  });
  dialog.addEventListener('close', () => {
    if (dialogMode === 'result') focusCell(focusedIndex);
  });
  soundButton.addEventListener('click', () => {
    setSoundEnabled(!soundEnabled);
    if (soundEnabled) { unlockAudio(); note(740); }
    showToast(soundEnabled ? '落子音效已开启' : '安静下棋，音效已关闭');
  });

  function setMode(nextMode) {
    if (mode !== nextMode) audioRevision += 1;
    clearTimeout(finishTimer);
    clearPreview();
    if (dialog.open) dialog.close();
    mode = nextMode;
    document.documentElement.dataset.mode = mode;
    for (const choice of ['local', 'online']) {
      const button = document.querySelector(`#mode-${choice}`);
      button.classList.toggle('is-selected', mode === choice);
      button.setAttribute('aria-pressed', String(mode === choice));
    }
    document.querySelector('#online-panel').hidden = mode === 'local';
    document.querySelector('#match-topbar').hidden = true;
    document.querySelector('#game-layout').hidden = mode === 'online';
    if (mode === 'local') { game = localGame; updateBoard(); }
    else onlineController?.render();
  }

  function renderOnline(state) {
    onlineState = state;
    if (mode !== 'online') return;
    const active = ['playing', 'finished', 'interrupted'].includes(state.phase);
    document.querySelector('#online-panel').hidden = active;
    document.querySelector('#game-layout').hidden = !active;
    document.querySelector('#match-topbar').hidden = !active;
    if (!active) return;
    game = state.game;
    const newRun = lastOnlineRun !== state.runId;
    const newMove = !newRun && game.moves.length > lastOnlineMoves;
    if (newRun || state.phase !== 'finished' || state.undoRequest || state.rematchRequest) {
      clearTimeout(finishTimer);
      if (dialog.open) dialog.close();
    }
    const last = game.moves.at(-1);
    updateBoard(newMove && last ? last.row * 15 + last.col : -1);
    if (newMove) note(last.player === 1 ? 510 : 680);
    if (state.phase === 'finished' && !state.undoRequest && !state.rematchRequest && resultShown !== `${state.runId}:${state.revision}`) {
      resultShown = `${state.runId}:${state.revision}`;
      finishTimer = setTimeout(() => openDialog('result'), 650);
    }
    lastOnlineRun = state.runId;
    lastOnlineMoves = game.moves.length;
  }

  async function ensureOnline() {
    if (onlineController) return onlineController;
    if (!onlineLoad) {
      onlineLoad = import('./multiplayer/lobby-ui.js').then(({ setupMultiplayer }) => {
        onlineController = setupMultiplayer({ Game: window.GomokuCore.GomokuGame, renderGame: renderOnline, setMode, showToast, unlockAudio });
        return onlineController;
      }).catch((error) => { onlineLoad = null; throw error; });
    }
    return onlineLoad;
  }

  document.querySelector('#mode-local').addEventListener('click', () => {
    if (onlineController) onlineController.switchToLocal();
    else setMode('local');
  });
  document.querySelector('#mode-online').addEventListener('click', () => setMode('online'));
  document.querySelector('#connect-online').addEventListener('click', async () => {
    unlockAudio();
    const button = document.querySelector('#connect-online');
    button.disabled = true;
    try { await (await ensureOnline()).connect(); }
    catch (_) { document.querySelector('#online-status').textContent = '联机模块加载失败。请通过 HTTP 或 HTTPS 页面打开游戏后重试。'; }
    finally { button.disabled = false; }
  });

  const coarsePointer = window.matchMedia('(pointer:coarse)');
  const parkTable = new URLSearchParams(location.search).get('parkTable') === '1';
  document.documentElement.toggleAttribute('data-park-table', parkTable);
  function updateDeviceHints() {
    const portrait = innerWidth < innerHeight;
    document.documentElement.dataset.pointer = coarsePointer.matches ? 'coarse' : 'fine';
    document.documentElement.dataset.orientation = portrait ? 'portrait' : 'landscape';
    portraitBlocked = !parkTable && coarsePointer.matches && !portrait;
    gameShell.inert = portraitBlocked;
    dialog.inert = portraitBlocked;
    onlineDialog.inert = portraitBlocked;
    orientationNotice.hidden = !portraitBlocked;
    if (portraitBlocked) clearPreview();
  }
  coarsePointer.addEventListener('change', updateDeviceHints);
  window.addEventListener('resize', updateDeviceHints);
  updateDeviceHints();
  drawGrid();
  createCells();
  updateBoard();
  updateSoundButton();
  setMode('local');
})();
