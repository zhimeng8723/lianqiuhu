import { createGame, canMove, moveCards, dealRow, getHints, getGameStatus, isMovableSequence, validateState, canMoveToAceSlot, moveToAceSlot, canMoveFromAceSlot, moveFromAceSlot } from './engine.js';
import { layoutColumn, getSequenceGroups } from './layout.js';
import { playCompletionEffects } from './effects.js';
import { createGameAudio } from './audio.js';
import { playDealEffects } from './deal-effects.js';

const $ = id => document.getElementById(id);
const tableau = $('tableau');
const tableauViewport = $('tableau-viewport');
const playArea = tableauViewport.parentElement;
const aceSlots = $('ace-slots');
const stockArea = $('stock-cards').closest('.stock-area');
const footer = document.querySelector('.footer');
const modal = $('modal');
const SAVE_KEY = 'starwish-spider-v1';
const PREFS_KEY = 'starwish-preferences-v1';
const SUIT = { spades: '♠', hearts: '♥', clubs: '♣', diamonds: '♦' };
const SUIT_NAME = { spades: '黑桃', hearts: '红桃', clubs: '梅花', diamonds: '方块' };
const MODE = { 1: '单色 · 轻松', 2: '双色 · 挑战', 4: '四色 · 大师' };
const rankName = rank => ({ 1: 'A', 11: 'J', 12: 'Q', 13: 'K' }[rank] || String(rank));
let state, history = [], elapsed = 0, started = false, selected = null, hintIndex = 0;
let preferences = { reduceMotion: false, musicEnabled: true };
let toastTimer, hintTimer, pointer = null, dragLayer = null, lastTick = performance.now();
let completionEffect = null;
let pendingVictory = false;
let renderedState, dealScrollTop = 0;
let statusState, gameStatus = 'playing', lossNotifiedState;

try { preferences = { ...preferences, ...JSON.parse(localStorage.getItem(PREFS_KEY) || '{}') }; } catch { /* Storage is optional. */ }
try {
  const saved = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
  if (saved?.version === 1 && validateState(saved.state)) {
    state = saved.state;
    elapsed = Number.isFinite(saved.elapsed) ? Math.max(0, saved.elapsed) : 0;
    started = Boolean(saved.started);
    history = Array.isArray(saved.history) ? saved.history.filter(validateState).slice(-50) : [];
  }
} catch { /* Start a fresh game if storage is unavailable or damaged. */ }
state ||= createGame(1);

const soundParam = new URLSearchParams(location.search).get('playloopSound');
let cookieSound;
try { cookieSound = document.cookie.match(/(?:^|;\s*)playloop_sound=([01])(?:;|$)/)?.[1]; } catch { /* Embedded players may block cookies. */ }
let soundEnabled = (soundParam === '1' || soundParam === '0') ? soundParam === '1' : cookieSound !== '0';
const audio = createGameAudio({ enabled: soundEnabled, musicEnabled: preferences.musicEnabled !== false });
const speaker = enabled => `<svg viewBox="0 0 24 24"><path d="M4 9h4l5-5v16l-5-5H4Z"/>${enabled ? '<path d="M17 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>' : '<path d="m17 9 5 6m0-6-5 6"/>'}</svg>`;
function updateSoundButton() {
  $('sound-button').innerHTML = speaker(soundEnabled);
  $('sound-button').setAttribute('aria-label', soundEnabled ? '关闭声音' : '开启声音');
  $('sound-button').setAttribute('aria-pressed', String(soundEnabled));
  const toggle = $('sound-switch');
  if (toggle) toggle.setAttribute('aria-checked', String(soundEnabled));
  const musicToggle = $('music-switch');
  if (musicToggle) musicToggle.setAttribute('aria-checked', String(preferences.musicEnabled !== false));
}
function setSound(enabled) {
  soundEnabled = Boolean(enabled);
  audio.setEnabled(soundEnabled);
  updateSoundButton();
  try { document.cookie = `playloop_sound=${soundEnabled ? '1' : '0'}; Path=/; SameSite=Lax`; } catch { /* Keep actual audio working when persistence is blocked. */ }
}
window.PlayloopAudio = { getEnabled: () => soundEnabled, setEnabled: setSound };

// Input handlers unlock audio; host preferences alone never initialize playback.
const playSound = kind => audio.play(kind);

function save() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify({ version: 1, state, history, elapsed, started })); } catch { /* Private browsing / full storage: play without persistence. */ }
}
function savePreferences() {
  document.documentElement.classList.toggle('reduced-motion', Boolean(preferences.reduceMotion));
  try { localStorage.setItem(PREFS_KEY, JSON.stringify(preferences)); } catch { /* Optional. */ }
}
function formatTime(seconds) {
  const whole = Math.floor(seconds);
  return `${String(Math.floor(whole / 60)).padStart(2, '0')}:${String(whole % 60).padStart(2, '0')}`;
}
function begin() { if (!started) { started = true; lastTick = performance.now(); } }
function toast(text) {
  clearTimeout(toastTimer);
  $('toast').textContent = text;
  $('toast').classList.add('visible');
  toastTimer = setTimeout(() => $('toast').classList.remove('visible'), 3100);
}

function cardElement(card, col, index, cards = state.columns[col], sequence = null) {
  const element = document.createElement(card.faceUp ? 'button' : 'div');
  element.className = `card ${card.faceUp ? 'face-up' : 'face-down'}${card.suit === 'hearts' || card.suit === 'diamonds' ? ' red-suit' : ''}${card.faceUp && card.rank >= 11 ? ' face-card' : ''}`;
  element.dataset.col = col;
  element.dataset.index = index;
  element.dataset.cardId = card.id;
  if (!card.faceUp) { element.setAttribute('aria-hidden', 'true'); return element; }
  element.type = 'button';
  const sequenceLabel = sequence ? `，${sequence.length} 张同花连牌${sequence.movable ? '，可一起移动' : '，需先移开下方纸牌'}` : '';
  element.setAttribute('aria-label', `第 ${col + 1} 列，${SUIT_NAME[card.suit]} ${rankName(card.rank)}${index === cards.length - 1 ? '，底牌' : ''}${sequenceLabel}`);
  if (sequence) {
    element.classList.add('sequence-card', sequence.movable ? 'sequence-movable' : 'sequence-blocked');
    if (index === sequence.start) element.classList.add('sequence-start');
    if (index === sequence.end) element.classList.add('sequence-end');
    element.title = `${sequence.length} 张同花连牌 · ${sequence.movable ? '可以一起移动' : '先移开下方纸牌'}`;
  }
  element.tabIndex = isMovableSequence(cards, index) ? 0 : -1;
  const corner = `<span class="card-corner"><span class="rank">${rankName(card.rank)}</span><span class="suit">${SUIT[card.suit]}</span></span>`;
  const center = card.rank >= 11 ? `<img class="card-art" src="./assets/cat-${{ 11: 'jack', 12: 'queen', 13: 'king' }[card.rank]}.svg" alt="" draggable="false">` : `<span class="card-center">${SUIT[card.suit]}</span>`;
  element.innerHTML = `${corner}${center}${sequence ? '<span class="sequence-rail" aria-hidden="true"></span>' : ''}`;
  return element;
}

function render(collecting = 0, board = state) {
  renderedState = board;
  const scrollTop = tableauViewport.scrollTop;
  clearHints(); selected = null;
  const fragment = document.createDocumentFragment();
  board.columns.forEach((cards, col) => {
    const column = document.createElement('div');
    column.className = 'column'; column.dataset.col = col;
    column.setAttribute('role', 'group');
    column.setAttribute('aria-label', `第 ${col + 1} 列，${cards.length ? `${cards.length} 张牌` : '空列'}`);
    if (!cards.length) column.tabIndex = 0;
    const sequences = getSequenceGroups(cards);
    cards.forEach((card, index) => {
      const sequence = sequences.find(group => index >= group.start && index <= group.end);
      const element = cardElement(card, col, index, cards, sequence);
      column.append(element);
    });
    fragment.append(column);
  });
  tableau.replaceChildren(fragment);
  Array.from(aceSlots.children).forEach((slot, index) => {
    const card = board.aceSlots?.[index];
    slot.className = `ace-slot${card ? ' filled' : ''}${card && ['hearts', 'diamonds'].includes(card.suit) ? ' red-suit' : ''}`;
    slot.innerHTML = card
      ? `<span class="ace-rank">A</span><span class="ace-suit">${SUIT[card.suit]}</span><span class="ace-number">${index + 1}</span>`
      : `<span class="ace-empty">A</span><span class="ace-number">${index + 1}</span>`;
    slot.setAttribute('aria-label', card ? `暂存位 ${index + 1}，${SUIT_NAME[card.suit]} A，点击或拖动移回牌桌` : `暂存位 ${index + 1}，空位，仅可放一张 A`);
    slot.setAttribute('aria-pressed', 'false');
  });
  if (board === state && statusState !== state) {
    statusState = state;
    gameStatus = getGameStatus(state);
  }
  $('score').textContent = board.score;
  $('moves').textContent = board.moves;
  $('time').textContent = formatTime(elapsed);
  $('difficulty-label').textContent = MODE[board.suitCount];
  $('completed-count').innerHTML = `${board.completed.length} <i>/ 8</i>`;
  $('undo-button').disabled = !history.length;
  $('deal-button').disabled = !board.stock.length || board.completed.length === 8;
  $('hint-button').disabled = board.completed.length === 8;
  $('foundations').innerHTML = Array.from({ length: 8 }, (_, i) => i < board.completed.length
    ? `<div class="foundation filled${i >= board.completed.length - collecting ? ' collecting' : ''}" aria-label="已完成第 ${i + 1} 组，${SUIT_NAME[board.completed[i][0].suit]} K 到 A"><img src="./assets/cat-king.svg" alt=""><span class="foundation-rank">K</span><span class="foundation-suit${['hearts', 'diamonds'].includes(board.completed[i][0].suit) ? ' red-suit' : ''}" aria-hidden="true">${SUIT[board.completed[i][0].suit]}</span></div>`
    : `<div class="foundation" aria-label="待完成第 ${i + 1} 组"><span>♠</span></div>`).join('');
  const rows = board.stock.length / 10;
  $('stock-cards').innerHTML = rows ? Array.from({ length: rows }, (_, i) => `<span class="stock-card" style="left:${i * 11}%" aria-hidden="true"></span>`).join('') : '<span class="stock-empty">星牌已发完</span>';
  $('stock-cards').setAttribute('aria-label', rows ? `发一行牌，还可发 ${rows} 次` : '牌堆已空');
  $('stock-cards').setAttribute('aria-disabled', String(!rows));
  $('stock-count').innerHTML = rows ? `（还可发 <b>${rows}</b> 次）` : '（已发完）';
  layoutCards();
  tableauViewport.scrollTop = scrollTop;
  updateScrollButton();
  queueMicrotask(checkGameOver);
}

function layoutCards() {
  if (dragLayer) cancelPointer();
  const firstColumn = tableau.firstElementChild;
  if (!firstColumn) return;
  const width = firstColumn.getBoundingClientRect().width;
  // Touch reserves track the actual tableau card size, including after rotation.
  playArea.style.setProperty('--reserve-card-width', `${width * 1.1}px`);
  const areaHeight = Math.max(0, tableauViewport.clientHeight - 12);
  // Keep the same playing-card proportions in every orientation.
  // Column length only changes gaps, never card dimensions or type size.
  const height = width * 1.43;
  tableau.style.setProperty('--card-width', `${width}px`);
  tableau.style.setProperty('--card-height', `${height}px`);
  const corner = tableau.querySelector('.card-corner');
  const minimumOpenGap = corner ? corner.offsetTop + corner.getBoundingClientRect().height + 2 : undefined;
  let boardHeight = areaHeight;
  (renderedState || state).columns.forEach((cards, col) => {
    const column = tableau.children[col];
    const elements = column.children;
    const layout = layoutColumn(cards, { cardWidth: width, cardHeight: height, availableHeight: areaHeight, minimumOpenGap });
    column.style.height = `${Math.max(height, layout.height)}px`;
    cards.forEach((_, i) => {
      elements[i].style.top = `${layout.positions[i]}px`;
      elements[i].style.zIndex = i + 1;
    });
    boardHeight = Math.max(boardHeight, layout.height);
  });
  tableau.style.height = `${boardHeight}px`;
  tableauViewport.classList.toggle('scrollable', boardHeight > areaHeight + 1);
  updateScrollButton();
}
function updateScrollButton() {
  const button = $('table-scroll-button');
  button.hidden = !tableauViewport.classList.contains('scrollable');
  button.textContent = tableauViewport.scrollTop + tableauViewport.clientHeight >= tableauViewport.scrollHeight - 3 ? '↑ 返回牌列顶部' : '↓ 查看长牌列';
}

function clearHints() {
  clearTimeout(hintTimer);
  playArea.querySelectorAll('.hint-source,.hint-destination,.drop-target').forEach(element => element.classList.remove('hint-source', 'hint-destination', 'drop-target'));
}
function selectCard(col, index) {
  clearHints();
  playArea.querySelectorAll('.selected').forEach(element => { element.classList.remove('selected'); if (element.classList.contains('ace-slot')) element.setAttribute('aria-pressed', 'false'); });
  selected = col == null ? null : { col, index };
  if (selected) Array.from(tableau.children[col].children).slice(index).forEach(element => element.classList.add('selected'));
}
function selectAce(slot) {
  selectCard(null);
  selected = { slot };
  aceSlots.children[slot].classList.add('selected');
  aceSlots.children[slot].setAttribute('aria-pressed', 'true');
}
function commit(next, kind = 'move') {
  if (!next || completionEffect) return false;
  begin();
  const previous = state;
  const source = kind === 'deal' ? dealSource() : null;
  const completed = next.completed.length - state.completed.length;
  let collectionRuns = completed ? captureCollection(next.completed.slice(state.completed.length)) : [];
  history.push(state); if (history.length > 50) history.shift();
  state = next; hintIndex = 0;
  save();
  if (kind === 'deal') {
    // Keep the incoming cards on the table until they land, even when one
    // immediately completes a run. The saved game already contains the result.
    const dealingBoard = {
      ...previous, score: previous.score - 1, moves: previous.moves + 1,
      stock: previous.stock.slice(0, -10),
      columns: previous.columns.map((cards, col) => [...cards, { ...previous.stock.at(-1 - col), faceUp: true }]),
    };
    render(0, dealingBoard);
    collectionRuns = completed ? captureCollection(next.completed.slice(previous.completed.length)) : [];
    pendingVictory = next.completed.length === 8;
    playSound('deal');
    startDealing(Array.from(tableau.children, (column, col) => ({ element: column.lastElementChild, delay: col * 22 })), source, () => {
      render(completed);
      if (completed) { playSound('complete'); collectRuns(collectionRuns, completed); }
    });
  } else {
    playSound(completed ? 'complete' : kind);
    render(completed);
    if (completed) collectRuns(collectionRuns, completed);
  }
  return true;
}
function collectRuns(collectionRuns, completed) {
  const victory = state.completed.length === 8;
  pendingVictory = victory;
  collectionRuns.forEach((run, i) => {
    run.target = $('foundations').children[state.completed.length - completed + i].getBoundingClientRect();
  });
  $('game').classList.add('is-collecting');
  tableau.setAttribute('aria-busy', 'true');
  const effect = playCompletionEffects({ runs: collectionRuns, reducedMotion: preferences.reduceMotion || matchMedia('(prefers-reduced-motion: reduce)').matches, victory });
  completionEffect = effect;
  effect.finished.then(() => {
    if (completionEffect !== effect) return;
    completionEffect = null;
    $('game').classList.remove('is-collecting');
    tableau.removeAttribute('aria-busy');
    document.querySelectorAll('.foundation.collecting').forEach(slot => slot.classList.remove('collecting'));
    if (victory) { pendingVictory = false; showWin(); }
    else { toast(`星光 +${completed} · 又完成一组！`); checkGameOver(); }
  });
}
function dealSource() {
  const pile = $('stock-cards').querySelector('.stock-card:last-child') || $('stock-cards');
  const rect = pile.getBoundingClientRect();
  return rect.width && rect.height ? rect : $('deal-button').getBoundingClientRect();
}
function startDealing(cards, source, onFinished = () => {}) {
  const effect = playDealEffects({ cards, source, reducedMotion: preferences.reduceMotion || matchMedia('(prefers-reduced-motion: reduce)').matches });
  effect.dealing = true;
  completionEffect = effect;
  dealScrollTop = tableauViewport.scrollTop;
  $('game').classList.add('is-dealing');
  tableau.setAttribute('aria-busy', 'true');
  effect.finished.then(() => {
    if (completionEffect !== effect) return;
    completionEffect = null;
    $('game').classList.remove('is-dealing');
    tableau.removeAttribute('aria-busy');
    onFinished();
    checkGameOver();
  });
}
function captureCollection(runs) {
  const visibleCards = new Map(Array.from(tableau.querySelectorAll('.card')).map(element => [element.dataset.cardId, element]));
  state.aceSlots?.forEach((card, slot) => { if (card) visibleCards.set(card.id, aceSlots.children[slot]); });
  const pileRect = $('stock-cards').getBoundingClientRect();
  const stockRect = pileRect.width ? pileRect : $('deal-button').getBoundingClientRect();
  const sampleRect = tableau.querySelector('.card')?.getBoundingClientRect();
  return runs.map(run => ({ cards: run.map(card => {
    const element = visibleCards.get(card.id);
    if (element) return { element: element.classList.contains('ace-slot') ? cardElement(card, 0, 0, [card]) : element.cloneNode(true), rect: element.getBoundingClientRect() };
    // A completing card can come directly from a newly dealt stock row.
    return { element: cardElement(card, 0, 0), rect: { left: stockRect.left, top: stockRect.top, width: sampleRect?.width || 90, height: sampleRect?.height || 129 } };
  }) }));
}
function cancelCompletion({ preserveVictory = false } = {}) {
  if (!preserveVictory) pendingVictory = false;
  const effect = completionEffect;
  completionEffect = null;
  effect?.cancel();
  $('game').classList.remove('is-collecting', 'is-dealing');
  tableau.removeAttribute('aria-busy');
  if (effect?.dealing) render();
  document.querySelectorAll('.foundation.collecting').forEach(slot => slot.classList.remove('collecting'));
}
function attemptMove(fromCol, fromIndex, toCol) {
  return commit(moveCards(state, fromCol, fromIndex, toCol));
}
function onCardClick(col, index) {
  if (modal.open || completionEffect || gameStatus !== 'playing') return;
  begin();
  if (selected?.slot != null) {
    if (!commit(moveFromAceSlot(state, selected.slot, col))) toast('把暂存的 A 放到 2 上，或移到空列');
    return;
  }
  if (selected && selected.col !== col) {
    if (attemptMove(selected.col, selected.index, col)) return;
    toast('把牌放在比它大 1 点的牌上，或移到空列');
    return;
  }
  if (index == null || !state.columns[col]?.[index]?.faceUp) return;
  if (selected?.col === col && selected.index === index) { selectCard(null); return; }
  if (!isMovableSequence(state.columns[col], index)) { toast('只有同花色、连续递减的牌组可以一起移动'); return; }
  selectCard(col, index); playSound('tap');
}
function onAceClick(slot) {
  if (modal.open || completionEffect || gameStatus !== 'playing') return;
  begin();
  if (selected?.col != null) {
    if (selected.index !== state.columns[selected.col].length - 1 || !commit(moveToAceSlot(state, selected.col, slot))) toast('每个暂存位只能放一张 A，请选择牌列底部的 A');
    return;
  }
  if (selected?.slot === slot) { selectCard(null); return; }
  if (!state.aceSlots?.[slot]) { toast('先选中牌列底部的 A，再点击空暂存位'); return; }
  selectAce(slot); playSound('tap');
}
function deal() {
  if (modal.open || completionEffect || state.completed.length === 8) return;
  if (!state.stock.length) { toast('星牌已全部发完，试着整理现有牌组吧'); return; }
  if (state.columns.some(column => !column.length)) { toast('先给每个空列放一张牌，再发新牌'); return; }
  cancelPointer(); commit(dealRow(state), 'deal');
}
function undo() {
  if (modal.open || !history.length) return;
  cancelCompletion();
  cancelPointer(); state = history.pop(); hintIndex = 0;
  playSound('undo'); render(); save(); toast('已撤销上一步');
}
function hint() {
  if (modal.open || completionEffect || state.completed.length === 8) return;
  if (gameStatus === 'lost') { showLoss(); return; }
  begin(); selectCard(null);
  const hints = getHints(state);
  if (!hints.length) {
    toast(state.stock.length && state.columns.every(column => column.length) ? '暂时没有可整理的牌组，可以发一行新牌' : '暂未找到能推进牌局的提示，可以尝试暂存 A、整理牌组或撤销'); return;
  }
  const suggestion = hints[hintIndex++ % hints.length];
  const source = suggestion.type === 'restore' ? aceSlots.children[suggestion.slot]
    : tableau.children[suggestion.fromCol].children[suggestion.type === 'stash' ? state.columns[suggestion.fromCol].length - 1 : suggestion.fromIndex];
  const destination = suggestion.type === 'stash' ? aceSlots.children[suggestion.slot] : tableau.children[suggestion.toCol].lastElementChild;
  source.classList.add('hint-source');
  if (!source.classList.contains('ace-slot')) revealCard(source, true);
  if (destination) { destination.classList.add('hint-destination'); if (!destination.classList.contains('ace-slot')) revealCard(destination); }
  else tableau.children[suggestion.toCol].classList.add('drop-target');
  toast(suggestion.type === 'stash' ? `将第 ${suggestion.fromCol + 1} 列的 A 放入暂存位 ${suggestion.slot + 1}`
    : suggestion.type === 'restore' ? `将暂存位 ${suggestion.slot + 1} 的 A 移到第 ${suggestion.toCol + 1} 列`
    : `将第 ${suggestion.fromCol + 1} 列的 ${rankName(state.columns[suggestion.fromCol][suggestion.fromIndex].rank)} 移到第 ${suggestion.toCol + 1} 列`);
  playSound('hint'); hintTimer = setTimeout(clearHints, 3400);
}
function revealCard(element, stripOnly = false) {
  const top = parseFloat(element.style.top);
  const corner = element.querySelector('.card-corner');
  const visibleHeight = stripOnly && corner ? corner.offsetTop + corner.offsetHeight + 3 : element.offsetHeight;
  const bottom = top + visibleHeight;
  if (top < tableauViewport.scrollTop) tableauViewport.scrollTop = top;
  else if (bottom > tableauViewport.scrollTop + tableauViewport.clientHeight) tableauViewport.scrollTop = bottom - tableauViewport.clientHeight + 12;
}

playArea.addEventListener('pointerdown', event => {
  if (event.button !== 0 || !event.isPrimary || modal.open || completionEffect || gameStatus !== 'playing') return;
  const slotElement = event.target.closest('.ace-slot');
  if (slotElement) {
    const slot = Number(slotElement.dataset.slot);
    pointer = { id: event.pointerId, slot, x: event.clientX, y: event.clientY, card: slotElement, dragging: false, movable: Boolean(state.aceSlots?.[slot]) };
    playArea.setPointerCapture(event.pointerId);
    if (event.pointerType === 'mouse') event.preventDefault();
    return;
  }
  const column = event.target.closest('.column') || tableau.children[dropColumn(event.clientX, event.clientY)];
  if (!column) return;
  const card = event.target.closest('.card');
  const col = Number(column.dataset.col), index = card ? Number(card.dataset.index) : null;
  pointer = { id: event.pointerId, col, index, x: event.clientX, y: event.clientY, scrollTop: tableauViewport.scrollTop, card, dragging: false, scrolling: false, movable: index != null && isMovableSequence(state.columns[col], index) };
  playArea.setPointerCapture(event.pointerId);
  if (event.pointerType === 'mouse') event.preventDefault();
});
playArea.addEventListener('pointermove', event => {
  if (!pointer || pointer.id !== event.pointerId) return;
  if (!pointer.movable) {
    if (pointer.slot == null && tableauViewport.classList.contains('scrollable') && Math.abs(event.clientY - pointer.y) > 5) {
      pointer.scrolling = true;
      tableauViewport.scrollTop = pointer.scrollTop + pointer.y - event.clientY;
      event.preventDefault();
    }
    return;
  }
  if (!pointer.dragging && Math.hypot(event.clientX - pointer.x, event.clientY - pointer.y) > 7) {
    begin();
    if (pointer.slot != null) selectAce(pointer.slot);
    else selectCard(pointer.col, pointer.index);
    pointer.dragging = true;
    const bounds = pointer.card.getBoundingClientRect();
    pointer.offsetX = pointer.x - bounds.left; pointer.offsetY = pointer.y - bounds.top;
    dragLayer = document.createElement('div'); dragLayer.className = 'drag-layer';
    dragLayer.style.width = `${bounds.width}px`;
    dragLayer.style.setProperty('--card-width', `${bounds.width}px`);
    dragLayer.style.setProperty('--card-height', `${bounds.height}px`);
    if (pointer.slot != null) {
      const card = state.aceSlots[pointer.slot];
      const clone = cardElement(card, 0, 0, [card]);
      clone.tabIndex = -1; clone.style.top = '0px';
      dragLayer.append(clone); pointer.card.classList.add('drag-hidden');
    } else {
      const top = parseFloat(pointer.card.style.top);
      Array.from(tableau.children[pointer.col].children).slice(pointer.index).forEach(element => {
        const clone = element.cloneNode(true);
        clone.removeAttribute('id'); clone.tabIndex = -1; clone.classList.remove('selected');
        clone.style.top = `${parseFloat(element.style.top) - top}px`;
        dragLayer.append(clone); element.classList.add('drag-hidden');
      });
    }
    document.body.append(dragLayer);
  }
  if (pointer.dragging) {
    event.preventDefault();
    dragLayer.style.left = `${event.clientX - pointer.offsetX}px`;
    dragLayer.style.top = `${event.clientY - pointer.offsetY}px`;
    playArea.querySelectorAll('.drop-target').forEach(element => element.classList.remove('drop-target'));
    const target = dropColumn(event.clientX, event.clientY);
    if (target >= 0 && (pointer.slot != null ? canMoveFromAceSlot(state, pointer.slot, target) : canMove(state, pointer.col, pointer.index, target))) tableau.children[target].classList.add('drop-target');
    const slot = dropAceSlot(event.clientX, event.clientY);
    if (slot >= 0 && pointer.slot == null && pointer.index === state.columns[pointer.col].length - 1 && canMoveToAceSlot(state, pointer.col, slot)) aceSlots.children[slot].classList.add('drop-target');
  }
});
function dropColumn(x, y) {
  const viewport = tableauViewport.getBoundingClientRect();
  if (y < viewport.top || y > viewport.bottom) return -1;
  return Array.from(tableau.children).findIndex(column => {
    const rect = column.getBoundingClientRect();
    return x >= rect.left - 4 && x <= rect.right + 4;
  });
}
function cancelPointer() {
  if (pointer && playArea.hasPointerCapture(pointer.id)) playArea.releasePointerCapture(pointer.id);
  pointer = null; dragLayer?.remove(); dragLayer = null;
  playArea.querySelectorAll('.drag-hidden,.drop-target').forEach(element => element.classList.remove('drag-hidden', 'drop-target'));
}
function dropAceSlot(x, y) {
  return Array.from(aceSlots.children).findIndex(slot => {
    const rect = slot.getBoundingClientRect();
    return x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
  });
}
playArea.addEventListener('pointerup', event => {
  if (!pointer || pointer.id !== event.pointerId) return;
  const current = pointer;
  const target = current.dragging ? dropColumn(event.clientX, event.clientY) : null;
  const slot = current.dragging ? dropAceSlot(event.clientX, event.clientY) : -1;
  cancelPointer();
  if (current.scrolling) return;
  if (current.dragging) {
    const moved = current.slot != null ? target >= 0 && commit(moveFromAceSlot(state, current.slot, target))
      : slot >= 0 ? current.index === state.columns[current.col].length - 1 && commit(moveToAceSlot(state, current.col, slot))
      : target >= 0 && attemptMove(current.col, current.index, target);
    if (!moved) { selectCard(null); toast(slot >= 0 ? '暂存位只能放一张牌列底部的 A' : '这里还放不下，试试大 1 点的牌或空列'); }
  } else if (current.slot != null) onAceClick(current.slot);
  else onCardClick(current.col, current.index);
});
playArea.addEventListener('pointercancel', cancelPointer);
playArea.addEventListener('lostpointercapture', () => { if (pointer) cancelPointer(); });
playArea.addEventListener('click', event => {
  // Keyboard and assistive-technology activation; pointer clicks are handled above.
  if (event.detail !== 0) return;
  const slot = event.target.closest('.ace-slot');
  if (slot) { onAceClick(Number(slot.dataset.slot)); return; }
  const card = event.target.closest('.card'), column = event.target.closest('.column');
  if (column) onCardClick(Number(column.dataset.col), card ? Number(card.dataset.index) : null);
});
tableau.addEventListener('keydown', event => {
  if ((event.key === 'Enter' || event.key === ' ') && event.target.classList.contains('column')) {
    event.preventDefault(); onCardClick(Number(event.target.dataset.col), null);
  }
});

function openModal(content) {
  cancelCompletion({ preserveVictory: true });
  cancelPointer(); selectCard(null);
  $('modal-content').innerHTML = `<div class="modal-inner"><button class="modal-close" aria-label="关闭">×</button>${content}</div>`;
  $('modal-content').querySelector('.modal-close').addEventListener('click', () => modal.close());
  if (!modal.open) modal.showModal();
  lastTick = performance.now();
}
modal.addEventListener('click', event => {
  if (event.target === modal) {
    const rect = modal.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) modal.close();
  }
});
modal.addEventListener('close', () => {
  lastTick = performance.now(); save();
  finishPendingVictory();
});
function finishPendingVictory() {
  if (pendingVictory && state.completed.length === 8 && !completionEffect && !modal.open && !document.hidden) {
    pendingVictory = false;
    showWin();
  }
  checkGameOver();
}
function checkGameOver() {
  if (gameStatus === 'lost' && lossNotifiedState !== state && !completionEffect && !modal.open && !document.hidden) showLoss();
}
function showLoss() {
  lossNotifiedState = state;
  openModal(`<div class="modal-emblem">☾</div><h2>游戏结束</h2><p>当前牌局已无可推进的走法，也无法继续发牌。<br>${history.length ? '可以撤销上一步，或开启一局新的挑战。' : '可以开启一局新的挑战。'}</p><div class="win-stats"><div><strong>${state.score}</strong>最终得分</div><div><strong>${formatTime(elapsed)}</strong>用时</div><div><strong>${state.moves}</strong>步数</div></div>${history.length ? '<button class="gold-button" id="loss-undo">撤销上一步</button>' : '<button class="gold-button" id="loss-new">开启新游戏</button>'}<div class="loss-actions">${history.length ? '<button class="modal-secondary" id="loss-new">开启新游戏</button>' : ''}<button class="modal-secondary" id="loss-close">查看牌桌</button></div>`);
  $('loss-undo')?.addEventListener('click', () => { modal.close(); undo(); });
  $('loss-new').addEventListener('click', showNewGame);
  $('loss-close').addEventListener('click', () => modal.close());
}
function showNewGame() {
  let choice = state.suitCount;
  openModal(`<div class="modal-emblem">✧ ☾ ✧</div><h2>开启一场星愿</h2><p>选一个喜欢的难度，让思绪慢下来。${state.moves ? '<br>开始新游戏后，将替换当前牌局。' : ''}</p><div class="mode-options">${[[1,'♠','单色','轻松时光'],[2,'♠ ♥','双色','小小挑战'],[4,'♠ ♥ ♣ ♦','四色','大师之旅']].map(([value, suits, title, description]) => `<button class="mode-option ${value === choice ? 'active' : ''}" data-mode="${value}" aria-pressed="${value === choice}"><strong style="font-size:${value === 4 ? 17 : 23}px">${suits}</strong><span>${title}</span><small>${description}</small></button>`).join('')}</div><button class="gold-button" id="confirm-new">开启新游戏 <span>✦</span></button><button class="modal-secondary" id="keep-playing">继续当前牌局</button>`);
  document.querySelectorAll('.mode-option').forEach(button => button.addEventListener('click', () => {
    choice = Number(button.dataset.mode);
    document.querySelectorAll('.mode-option').forEach(option => { option.classList.toggle('active', option === button); option.setAttribute('aria-pressed', String(option === button)); });
    playSound('tap');
  }));
  $('confirm-new').addEventListener('click', () => {
    pendingVictory = false;
    state = createGame(choice); history = []; elapsed = 0; started = false; hintIndex = 0; tableauViewport.scrollTop = 0;
    modal.close(); render(); playSound('deal'); save();
    toast('新的星愿已开启 · 祝你好运');
  });
  $('keep-playing').addEventListener('click', () => modal.close());
}
function showSettings() {
  openModal(`<div class="modal-emblem">✧</div><h2>你的星光时刻</h2><p>调到最舒服的状态，安心玩一局。</p><div class="settings-row"><span>游戏声音<small>控制背景音乐与全部音效</small></span><button class="switch" id="sound-switch" role="switch" aria-label="游戏声音" aria-checked="${soundEnabled}"></button></div><div class="settings-row"><span>背景音乐<small>舒缓琴音，陪你慢慢整理</small></span><button class="switch" id="music-switch" role="switch" aria-label="背景音乐" aria-checked="${preferences.musicEnabled !== false}"></button></div><div class="settings-row"><span>减少动画<small>让纸牌移动更加安静</small></span><button class="switch" id="motion-switch" role="switch" aria-label="减少动画" aria-checked="${Boolean(preferences.reduceMotion)}"></button></div><button class="gold-button" id="fullscreen-button">全屏游玩</button><button class="modal-secondary" id="settings-help">查看玩法说明</button>`);
  $('sound-switch').addEventListener('click', () => { setSound(!soundEnabled); playSound('tap'); });
  $('music-switch').addEventListener('click', () => {
    preferences.musicEnabled = preferences.musicEnabled === false;
    audio.setMusicEnabled(preferences.musicEnabled);
    savePreferences(); updateSoundButton();
  });
  $('motion-switch').addEventListener('click', event => { preferences.reduceMotion = !preferences.reduceMotion; savePreferences(); event.currentTarget.setAttribute('aria-checked', String(preferences.reduceMotion)); });
  $('fullscreen-button').addEventListener('click', async () => { modal.close(); await enterFullscreen(); });
  $('settings-help').addEventListener('click', showHelp);
}
function showHelp() {
  openModal(`<div class="modal-emblem">✧ ♠ ✧</div><h2>星愿游玩指南</h2><p>将散落的纸牌整理成八组，点亮整片星空。</p><ol class="rules-list"><li><b>由大到小排列：</b>把牌移到比它大 1 点的牌上，花色可以不同。空列可以放任意牌。</li><li><b>同花色一起移动：</b>连续递减、花色相同的牌可以整组拖动。青绿色实线标记可移动的连牌，淡紫色虚线表示需先移开下方纸牌。也可以先点选，再点击目标列。</li><li><b>A 专用暂存：</b>四个暂存位各可放一张牌列底部的 A。点选或拖动移入，再移回任意 2 或空列；存入、取回均计一步，可以撤销。</li><li><b>收齐 K → A：</b>同花色的 13 张牌组成完整序列后会自动收起。完成 8 组即可获胜。</li><li><b>适时发牌：</b>每次向十列各发一张，共可发 5 次。发牌前需要填满所有空列。</li><li><b>无路可走：</b>没有能推进牌局的走法且无法继续发牌时，会提示游戏结束，可撤销或重开。</li></ol><div class="rules-keys">每步 −1 分 · 每完成一组 +100 分<br><br>Z 撤销 · H 提示 · N 新游戏 · Esc 取消选择</div><button class="gold-button" id="help-done">明白了，开始整理</button>`);
  $('help-done').addEventListener('click', () => modal.close());
}
function showWin() {
  openModal(`<div class="modal-emblem">✦ ☾ ✦</div><img class="win-cat" src="./assets/cat-king.svg" alt="庆祝胜利的魔法猫咪"><h2>星愿，圆满了</h2><p>八组纸牌归位，整片星空为你闪耀。</p><div class="win-stats"><div><strong>${state.score}</strong>最终得分</div><div><strong>${formatTime(elapsed)}</strong>用时</div><div><strong>${state.moves}</strong>步数</div></div><button class="gold-button" id="win-new">再许一个星愿</button><button class="modal-secondary" id="win-close">欣赏我的星空</button>`);
  $('win-new').addEventListener('click', showNewGame);
  $('win-close').addEventListener('click', () => modal.close());
}

async function enterFullscreen() {
  if (!document.documentElement.requestFullscreen) {
    toast('当前浏览器暂不支持全屏，可直接继续游玩');
    return;
  }
  try {
    if (window.ParkTable) await window.ParkTable.requestFullscreen();
    else if (!document.fullscreenElement) await document.documentElement.requestFullscreen();
  } catch { toast('暂时无法进入全屏，可直接继续游玩'); }
}
function updateDevice() {
  if (completionEffect?.dealing) { cancelCompletion({ preserveVictory: true }); finishPendingVictory(); }
  const portrait = innerWidth < innerHeight;
  const coarse = matchMedia('(pointer:coarse)').matches;
  document.documentElement.classList.toggle('portrait', portrait);
  document.documentElement.classList.toggle('landscape', !portrait);
  document.documentElement.classList.toggle('coarse', coarse);
  // Move the existing control so its listeners and deal-animation source stay intact.
  const stockParent = coarse ? playArea : footer;
  if (stockArea.parentElement !== stockParent) stockParent.prepend(stockArea);
  requestAnimationFrame(layoutCards);
}
$('sound-button').addEventListener('click', () => { setSound(!soundEnabled); playSound('tap'); });
$('settings-button').addEventListener('click', showSettings);
$('difficulty-button').addEventListener('click', showNewGame);
$('new-button').addEventListener('click', showNewGame);
$('hint-button').addEventListener('click', hint);
$('undo-button').addEventListener('click', undo);
$('deal-button').addEventListener('click', deal);
$('help-button').addEventListener('click', showHelp);
$('stock-cards').addEventListener('click', deal);
$('stock-cards').addEventListener('keydown', event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); deal(); } });
$('table-scroll-button').addEventListener('click', () => {
  const atBottom = tableauViewport.scrollTop + tableauViewport.clientHeight >= tableauViewport.scrollHeight - 3;
  tableauViewport.scrollTo({ top: atBottom ? 0 : tableauViewport.scrollTop + tableauViewport.clientHeight * .7, behavior: preferences.reduceMotion || matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
});
tableauViewport.addEventListener('scroll', () => {
  if (completionEffect?.dealing && tableauViewport.scrollTop !== dealScrollTop) {
    cancelCompletion({ preserveVictory: true }); finishPendingVictory();
  }
  updateScrollButton();
}, { passive: true });
document.addEventListener('pointerdown', event => {
  if (event.isTrusted && event.isPrimary && event.button === 0) audio.startFromGesture();
}, { capture: true, passive: true });
document.addEventListener('keydown', event => {
  if (event.isTrusted && !event.repeat && !event.ctrlKey && !event.metaKey && !event.altKey && (event.key.length === 1 || event.key === 'Enter')) audio.startFromGesture();
}, { capture: true });
document.addEventListener('keydown', event => {
  if (modal.open || event.ctrlKey || event.metaKey || event.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(event.target.tagName)) return;
  if (event.key.toLowerCase() === 'z') { event.preventDefault(); undo(); }
  else if (event.key.toLowerCase() === 'h') { event.preventDefault(); hint(); }
  else if (event.key.toLowerCase() === 'n') { event.preventDefault(); showNewGame(); }
  else if (event.key === 'Escape') { cancelPointer(); selectCard(null); }
});
window.addEventListener('resize', updateDevice);
window.visualViewport?.addEventListener('resize', updateDevice);
matchMedia('(pointer:coarse)').addEventListener('change', updateDevice);
new ResizeObserver(layoutCards).observe(tableauViewport);
document.addEventListener('visibilitychange', () => {
  lastTick = performance.now();
  if (document.hidden) {
    audio.pause(); cancelPointer();
    if (completionEffect) cancelCompletion({ preserveVictory: true });
    save();
  } else { audio.resume(); finishPendingVictory(); }
});
window.addEventListener('pagehide', () => { audio.pause(); cancelCompletion({ preserveVictory: true }); save(); });
window.addEventListener('pageshow', () => { if (!document.hidden) { audio.resume(); finishPendingVictory(); } });
setInterval(() => {
  const now = performance.now();
  if (started && !document.hidden && !modal.open && gameStatus === 'playing') {
    elapsed += Math.min((now - lastTick) / 1000, 2);
    $('time').textContent = formatTime(elapsed);
  }
  lastTick = now;
}, 1000);
setInterval(() => { if (started && !document.hidden) save(); }, 5000);
savePreferences(); updateSoundButton(); updateDevice(); render();
