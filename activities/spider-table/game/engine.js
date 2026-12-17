/** Spider Solitaire rules. Rendering, time, sound, and history live in the UI. */
const SUITS = ['spades', 'hearts', 'clubs', 'diamonds'];
const DIFFICULTIES = [1, 2, 4];

export function createGame(suitCount = 1, random = Math.random) {
  if (!DIFFICULTIES.includes(suitCount)) throw new RangeError('Use 1, 2, or 4 suits.');
  const deck = [];
  for (let copy = 0; copy < 8; copy += 1) {
    for (let rank = 1; rank <= 13; rank += 1) {
      deck.push({ id: `${copy}-${rank}`, rank, suit: SUITS[copy % suitCount], faceUp: false });
    }
  }
  for (let i = deck.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  const columns = Array.from({ length: 10 }, (_, index) => {
    const cards = deck.splice(0, index < 4 ? 6 : 5);
    cards[cards.length - 1].faceUp = true;
    return cards;
  });
  return { columns, stock: deck, completed: [], aceSlots: Array(4).fill(null), score: 500, moves: 0, suitCount };
}

export function isMovableSequence(cards, index) {
  if (!Array.isArray(cards) || !Number.isInteger(index) || index < 0 || index >= cards.length) return false;
  for (let i = index; i < cards.length; i += 1) {
    if (!cards[i].faceUp) return false;
    if (i > index && (cards[i].suit !== cards[i - 1].suit || cards[i].rank !== cards[i - 1].rank - 1)) return false;
  }
  return true;
}

function validColumn(state, index) {
  return Number.isInteger(index) && index >= 0 && index < 10 && Array.isArray(state?.columns?.[index]);
}

export function canMove(state, fromCol, fromIndex, toCol) {
  if (fromCol === toCol || !validColumn(state, fromCol) || !validColumn(state, toCol)) return false;
  const source = state.columns[fromCol];
  const target = state.columns[toCol];
  if (!isMovableSequence(source, fromIndex)) return false;
  const last = target[target.length - 1];
  return !last || (last.faceUp && last.rank === source[fromIndex].rank + 1);
}

function copyForAction(state) {
  return {
    ...state,
    columns: state.columns.map(column => [...column]),
    stock: [...state.stock],
    completed: [...state.completed],
    aceSlots: [...(state.aceSlots || Array(4).fill(null))],
    score: state.score - 1,
    moves: state.moves + 1,
  };
}

function settle(state) {
  for (const column of state.columns) {
    // A completed run can expose another completed run underneath it.
    while (column.length) {
      const top = column.length - 1;
      if (!column[top].faceUp) column[top] = { ...column[top], faceUp: true };
      const start = column.length - 13;
      if (start < 0 || column[start].rank !== 13 || !isMovableSequence(column, start)) break;
      state.completed.push(column.splice(start, 13));
      state.score += 100;
    }
  }
  return state;
}

export function moveCards(state, fromCol, fromIndex, toCol) {
  if (!canMove(state, fromCol, fromIndex, toCol)) return null;
  const next = copyForAction(state);
  next.columns[toCol].push(...next.columns[fromCol].splice(fromIndex));
  return settle(next);
}

export function dealRow(state) {
  if (!state || state.stock.length < 10 || state.columns.length !== 10 || state.columns.some(column => !column.length)) return null;
  const next = copyForAction(state);
  for (const column of next.columns) column.push({ ...next.stock.pop(), faceUp: true });
  return settle(next);
}

const validAceSlot = slot => Number.isInteger(slot) && slot >= 0 && slot < 4;

export function canMoveToAceSlot(state, fromCol, slot) {
  if (!validColumn(state, fromCol) || !validAceSlot(slot) || state.aceSlots?.[slot]) return false;
  const card = state.columns[fromCol].at(-1);
  return Boolean(card?.faceUp && card.rank === 1);
}

export function moveToAceSlot(state, fromCol, slot) {
  if (!canMoveToAceSlot(state, fromCol, slot)) return null;
  const next = copyForAction(state);
  next.aceSlots[slot] = next.columns[fromCol].pop();
  return settle(next);
}

export function canMoveFromAceSlot(state, slot, toCol) {
  if (!validAceSlot(slot) || !validColumn(state, toCol) || !state.aceSlots?.[slot]) return false;
  const last = state.columns[toCol].at(-1);
  return !last || (last.faceUp && last.rank === 2);
}

export function moveFromAceSlot(state, slot, toCol) {
  if (!canMoveFromAceSlot(state, slot, toCol)) return null;
  const next = copyForAction(state);
  next.columns[toCol].push(next.aceSlots[slot]);
  next.aceSlots[slot] = null;
  return settle(next);
}

function legalActions(state) {
  const hints = [];
  for (let fromCol = 0; fromCol < 10; fromCol += 1) {
    const source = state.columns[fromCol];
    for (let fromIndex = 0; fromIndex < source.length; fromIndex += 1) {
      if (!isMovableSequence(source, fromIndex)) continue;
      for (let toCol = 0; toCol < 10; toCol += 1) {
        if (!canMove(state, fromCol, fromIndex, toCol)) continue;
        const target = state.columns[toCol];
        // Relocating a whole column to an empty column does not improve the board.
        if (!target.length && fromIndex === 0) continue;
        const card = source[fromIndex];
        const previous = source[fromIndex - 1];
        const sameSuit = target.at(-1)?.suit === card.suit;
        let priority = source.length - fromIndex;
        if (previous && !previous.faceUp) priority += 1000;
        if (sameSuit) priority += 100;
        if (!fromIndex) priority += 50;
        if (previous?.faceUp && previous.suit === card.suit && previous.rank === card.rank + 1) priority -= 200;
        if (sameSuit && card.rank === source.length - fromIndex) {
          let index = target.length - 1;
          while (index > 0 && target[index - 1].faceUp && target[index - 1].suit === card.suit && target[index - 1].rank === target[index].rank + 1) index -= 1;
          if (target[index].rank === 13) priority += 5000;
        }
        hints.push({ action: { fromCol, fromIndex, toCol }, priority });
      }
    }
  }
  // Empty reserve slots are interchangeable; show only one target for each A.
  const emptySlot = (state.aceSlots || Array(4).fill(null)).findIndex(card => !card);
  if (emptySlot !== -1) {
    for (let fromCol = 0; fromCol < 10; fromCol += 1) {
      if (!canMoveToAceSlot(state, fromCol, emptySlot)) continue;
      const previous = state.columns[fromCol].at(-2);
      hints.push({ action: { type: 'stash', fromCol, slot: emptySlot }, priority: previous && !previous.faceUp ? 1000 : 0 });
    }
  }
  const suits = new Set();
  for (let slot = 0; slot < 4; slot += 1) {
    const ace = state.aceSlots?.[slot];
    if (!ace || suits.has(ace.suit)) continue;
    suits.add(ace.suit);
    for (let toCol = 0; toCol < 10; toCol += 1) {
      if (canMoveFromAceSlot(state, slot, toCol)) hints.push({ action: { type: 'restore', slot, toCol }, priority: state.columns[toCol].at(-1)?.suit === ace.suit ? 100 : 0 });
    }
  }
  return hints.sort((a, b) => b.priority - a.priority).map(({ action }) => action);
}

function applyAction(state, action) {
  if (action.type === 'stash') return moveToAceSlot(state, action.fromCol, action.slot);
  if (action.type === 'restore') return moveFromAceSlot(state, action.slot, action.toCol);
  return moveCards(state, action.fromCol, action.fromIndex, action.toCol);
}

const canDeal = state => state.stock.length >= 10 && state.columns.every(column => column.length);

function progressMetrics(state) {
  let hidden = 0, sequenceValue = 0, empty = 0;
  for (const column of state.columns) {
    if (!column.length) empty += 1;
    let length = 0;
    for (let i = 0; i < column.length; i += 1) {
      const card = column[i], previous = column[i - 1];
      if (!card.faceUp) { hidden += 1; length = 0; continue; }
      length = previous?.faceUp && previous.suit === card.suit && previous.rank === card.rank + 1 ? length + 1 : 1;
      // Longer intact runs are worth more than the same cards in short runs.
      // A reserves deliberately make the 2–A link reversible. Counting that
      // link as progress would suggest putting a just-stashed A straight back.
      if (card.rank !== 1) sequenceValue += length - 1;
    }
  }
  return [state.completed.length, -hidden, Number(canDeal(state)), sequenceValue, empty];
}

function improves(next, baseline) {
  const metrics = progressMetrics(next);
  // A single ordering prevents alternating between two kinds of improvement,
  // especially filling a column for a deal and immediately emptying it again.
  for (let i = 0; i < metrics.length; i += 1) {
    if (metrics[i] !== baseline[i]) return metrics[i] > baseline[i];
  }
  return false;
}

// IDs, score and the order of interchangeable columns/reserve slots cannot
// create a new move. Ignoring them collapses back-and-forth moves and A swaps.
function positionKey(state) {
  const encode = card => `${card.faceUp ? '+' : '-'}${SUITS.indexOf(card.suit)}:${card.rank}`;
  return `${state.columns.map(column => column.map(encode).join(',')).sort().join('|')}#${(state.aceSlots || []).filter(Boolean).map(encode).sort().join(',')}`;
}

const analysisCache = new WeakMap();
let plannedSteps = [];
function orderedPositionKey(state) {
  return JSON.stringify([state.columns.map(column => column.map(card => [card.rank, card.suit, card.faceUp])), (state.aceSlots || Array(4).fill(null)).map(card => card?.suit || null), state.stock.length, state.completed.length]);
}
function rememberPlan(state, path = []) {
  plannedSteps = [];
  let current = state;
  for (const action of path) {
    plannedSteps.push({ key: orderedPositionKey(current), action });
    current = applyAction(current, action);
  }
}
function analyzeMoves(state) {
  const key = orderedPositionKey(state);
  const planned = plannedSteps.find(step => step.key === key);
  if (planned) return { hints: [planned.action], status: 'playing' };
  plannedSteps = [];
  const cached = analysisCache.get(state);
  if (cached?.key === key) { rememberPlan(state, cached.result.path); return cached.result; }
  const baseline = progressMetrics(state);
  const canDealNow = canDeal(state);
  const actions = legalActions(state);
  const children = actions.map(action => ({ state: applyAction(state, action), first: action, path: [action] }));
  const hints = children.filter(child => improves(child.state, baseline)).map(child => child.first);
  let result;
  if (hints.length || canDealNow) result = { hints, status: 'playing' };
  else {
    // A split or a reserve move can be a useful preparation. Search through
    // these reversible moves before calling a position lost. The limit is
    // conservative: an unfinished search never means game over.
    const seen = new Set([positionKey(state)]), queue = [];
    let limited = false, transitions = children.length;
    const enqueue = child => {
      const childKey = positionKey(child.state);
      if (seen.has(childKey)) return;
      if (seen.size >= 160) { limited = true; return; }
      seen.add(childKey); queue.push(child);
    };
    children.forEach(enqueue);
    for (let cursor = 0; cursor < queue.length && !result && transitions < 6000; cursor += 1) {
      const current = queue[cursor];
      for (const action of legalActions(current.state)) {
        const next = applyAction(current.state, action);
        transitions += 1;
        if (improves(next, baseline)) { result = { hints: [current.first], status: 'playing', path: [...current.path, action] }; break; }
        enqueue({ state: next, first: current.first, path: [...current.path, action] });
        if (transitions >= 6000) { limited = true; break; }
      }
    }
    result ||= { hints: [], status: limited ? 'playing' : 'lost' };
  }
  rememberPlan(state, result.path);
  analysisCache.set(state, { key, result });
  return result;
}

export function getHints(state) {
  return state.completed.length === 8 ? [] : analyzeMoves(state).hints;
}

export function getGameStatus(state) {
  return state.completed.length === 8 ? 'won' : analyzeMoves(state).status;
}

/** Reject incomplete or corrupt browser saves before using them as a game. */
export function validateState(state) {
  if (!state || !DIFFICULTIES.includes(state.suitCount) || !Number.isInteger(state.score) || !Number.isInteger(state.moves) || state.moves < 0) return false;
  if (!Array.isArray(state.columns) || state.columns.length !== 10 || !state.columns.every(Array.isArray)) return false;
  if (!Array.isArray(state.stock) || state.stock.length > 50 || state.stock.length % 10 !== 0) return false;
  if (!Array.isArray(state.completed) || state.completed.length > 8 || !state.completed.every(Array.isArray)) return false;
  if (state.aceSlots !== undefined && (!Array.isArray(state.aceSlots) || state.aceSlots.length !== 4 || state.aceSlots.some(card => card !== null && (!card || card.rank !== 1 || card.faceUp !== true)))) return false;
  const cards = [...state.columns.flat(), ...state.stock, ...state.completed.flat(), ...(state.aceSlots || []).filter(Boolean)];
  if (cards.length !== 104) return false;
  const ids = new Set();
  const counts = new Map();
  for (const card of cards) {
    if (!card || typeof card.id !== 'string' || !card.id || ids.has(card.id) || !Number.isInteger(card.rank) || card.rank < 1 || card.rank > 13 || !SUITS.slice(0, state.suitCount).includes(card.suit) || typeof card.faceUp !== 'boolean') return false;
    ids.add(card.id);
    const key = `${card.suit}-${card.rank}`;
    counts.set(key, (counts.get(key) || 0) + 1);
  }
  if ([...counts.values()].some(count => count !== 8 / state.suitCount)) return false;
  if (state.stock.some(card => card.faceUp)) return false;
  if (state.completed.some(run => run.length !== 13 || run[0].rank !== 13 || !isMovableSequence(run, 0))) return false;
  for (const column of state.columns) {
    if (column.length && !column.at(-1).faceUp) return false;
    let faceUp = false;
    for (const card of column) {
      if (!card.faceUp && faceUp) return false;
      faceUp ||= card.faceUp;
    }
  }
  return true;
}
