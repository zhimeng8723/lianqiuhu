import { INTERACTION_DISTANCE, LAMPS } from './config.js';
import { PUZZLE_DISTRICTS, PUZZLE_POINTS, PUZZLE_REWARDS, CHIME_SEQUENCE, WATER_INITIAL, WATER_ANSWER, STAR_SYMBOLS, STAR_ANSWER } from './puzzle-config.js';

const districts = new Map(PUZZLE_DISTRICTS.map(district => [district.id, district]));
const points = new Map(PUZZLE_POINTS.map(point => [point.id, point]));
const controls = Object.freeze({
  water: Object.freeze(['water-a', 'water-b', 'water-c']),
  stars: Object.freeze(['stars-outer', 'stars-middle', 'stars-inner']),
});
const chimeNames = Object.freeze({ leaf: '叶纹', moon: '月纹', flower: '花纹' });
const same = (a, b) => a.every((value, index) => value === b[index]);
const rotationsOK = value => Array.isArray(value) && value.length === 3 && Array.from(value).every(turn => Number.isInteger(turn) && turn >= 0 && turn < 4);
const record = value => value && typeof value === 'object' && !Array.isArray(value);

/** Shared journal observations describe visible clues, rather than unlocking controls. */
export const PUZZLE_JOURNAL = Object.freeze({
  chimes: Object.freeze({ title: '风铃竹庭的短笺', text: '竹叶先应，月影随后，落花收尾。面向三枚风铃，依次敲响中间的叶纹、右边的月纹、左边的花纹。庭院等待这段春夜的回声。', hint: '看清三枚风铃的纹样，按短笺里的先后敲响风铃。敲错后，可以从短笺的第一声重新开始。' }),
  water: Object.freeze({ title: '山茶水庭的石刻', text: '竹筒是来水之处，山茶池是归水之处。转动三段弯渠，让每段的两个开口接上相邻的石渠，水就能穿过庭院。', hint: '沿固定水渠观察每段弯槽的开口，把水源到山茶池之间断开的三处连接起来。' }),
  stars: Object.freeze({ title: '星见石园的星图', text: '窗格依次刻着星、日、花。外、中、内三重星盘各有月、星、花、日四种符号，把对应图案转到固定的箭头下。', hint: '窗格从左到右对应外环、中环、内环。观察每环固定的箭头，让窗格里的图案停在箭头处。' }),
});

export function createPuzzles() {
  return {
    chimes: { read: false, progress: 0, solved: false },
    water: { read: false, turns: [...WATER_INITIAL], solved: false },
    stars: { read: false, turns: [0, 0, 0], solved: false },
  };
}

/** Rewards follow solved flags, so reading or revisiting can never duplicate candles. */
export function getCandleProgress(state) {
  const earned = (state.starterCandle ? 1 : 0) + (state.exploration?.solved ? 1 : 0)
    + PUZZLE_DISTRICTS.reduce((total, district) => total + (state.puzzles?.[district.id]?.solved ? PUZZLE_REWARDS[district.id] : 0), 0);
  const spent = state.lit.length;
  const credit = state.candleCredit || 0;
  return { available: Math.max(0, earned + credit - spent), earned, spent, credit };
}

/** Strict snapshot validation. An absent legacy field starts all three puzzles afresh. */
export function normalizePuzzles(value, { legacy = false } = {}) {
  if (value === undefined && legacy) return createPuzzles();
  if (!record(value)) return null;
  const { chimes, water, stars } = value;
  if (![chimes, water, stars].every(record)) return null;
  if ([chimes, water, stars].some(puzzle => typeof puzzle.read !== 'boolean' || typeof puzzle.solved !== 'boolean')) return null;
  if (!Number.isInteger(chimes.progress) || chimes.progress < 0 || chimes.progress > CHIME_SEQUENCE.length || chimes.solved !== (chimes.progress === CHIME_SEQUENCE.length)) return null;
  if (!rotationsOK(water.turns) || water.solved !== same(water.turns, WATER_ANSWER)) return null;
  if (!rotationsOK(stars.turns) || stars.solved !== same(stars.turns, STAR_ANSWER)) return null;
  return {
    chimes: { read: chimes.read, progress: chimes.progress, solved: chimes.solved },
    water: { read: water.read, turns: [...water.turns], solved: water.solved },
    stars: { read: stars.read, turns: [...stars.turns], solved: stars.solved },
  };
}

/** Solved controls remain readable but do not rotate or replay their completion. */
export function isPuzzleReady(state, id) {
  return points.has(id) && state.lit.includes('tutorial') && Boolean(state.puzzles?.[points.get(id).district]);
}

/** Every physical interaction checks its own reach and sight; reading a plaque is optional. */
export function interactPuzzle(state, id, { distance, visible } = {}) {
  const point = points.get(id), district = point?.district;
  const fail = message => ({ ok: false, changed: false, completed: false, reward: 0, message, district });
  if (!point) return fail('这里没有可以操作的庭院机关。');
  if (typeof distance !== 'number' || !Number.isFinite(distance) || distance < 0 || distance > INTERACTION_DISTANCE) return fail('再走近一点，才能观察或转动这里的机关。');
  if (visible !== true) return fail('绕到机关前面，先看清它的纹样。');
  if (!state.lit.includes('tutorial')) return fail('先点亮出生小路上的春灯，再去探索这些庭院。');
  if (!isPuzzleReady(state, id)) return fail('这座庭院的机关还没有准备好。');
  const puzzle = state.puzzles[district];
  if (id.endsWith('-clue')) {
    const changed = !puzzle.read; puzzle.read = true;
    return { ok: true, changed, completed: false, reward: 0, message: PUZZLE_JOURNAL[district].text, solved: puzzle.solved, district, cue: changed ? 'read' : undefined };
  }
  if (puzzle.solved) return { ok: true, changed: false, completed: false, reward: 0, message: `${districts.get(district).name}的机关已经解开，春烛已领取。`, solved: true, district };
  if (district === 'chimes') {
    const bell = id.slice('chime-'.length), correct = bell === CHIME_SEQUENCE[puzzle.progress];
    puzzle.progress = correct ? puzzle.progress + 1 : bell === CHIME_SEQUENCE[0] ? 1 : 0;
    puzzle.solved = puzzle.progress === CHIME_SEQUENCE.length;
    return { ok: true, changed: true, completed: puzzle.solved, reward: puzzle.solved ? PUZZLE_REWARDS[district] : 0, message: puzzle.solved ? `叶→月→花，三声完成，花开为终！风铃竹庭的春夜小调已奏响。获得 ${PUZZLE_REWARDS[district]} 支春烛，可以继续点灯了。`
      : correct ? `${chimeNames[bell]}风铃响了。已经接上 ${puzzle.progress} 段回声。`
        : puzzle.progress ? '回声断开了，叶纹风铃又奏起第一声。接着想想短笺中的下一句。' : '这次铃声没有接上。听听短笺里的顺序，再从第一声开始。',
    solved: puzzle.solved, district, cue: puzzle.solved ? 'solve-chimes' : `chime-${bell}` };
  }
  const index = controls[district].indexOf(id);
  puzzle.turns[index] = (puzzle.turns[index] + 1) % 4;
  puzzle.solved = same(puzzle.turns, district === 'water' ? WATER_ANSWER : STAR_ANSWER);
  const message = district === 'water'
    ? puzzle.solved ? '三段弯渠接通了！清水流进山茶池，水车转起来，池中的花也开放了。' : `${point.label.replace('转动', '')}转过了九十度。沿着两道开口，看看水能否接上下一段。`
    : puzzle.solved ? '星、日、花依次停在箭头下，三重星盘发出柔光，石园的星图完整了。' : `${point.label.replace('转动', '')}的箭头现在指向「${STAR_SYMBOLS[puzzle.turns[index]]}」。再看看窗格与另外两重星盘。`;
  return { ok: true, changed: true, completed: puzzle.solved, reward: puzzle.solved ? PUZZLE_REWARDS[district] : 0,
    message: puzzle.solved ? `${message}获得 ${PUZZLE_REWARDS[district]} 支春烛，可以继续点灯了。` : message,
    solved: puzzle.solved, district, cue: `${puzzle.solved ? 'solve' : 'turn'}-${district}` };
}

/** Journal-friendly copies: callers cannot mutate the saved puzzle arrays through these rows. */
export function getPuzzleProgress(state) {
  const puzzles = state.puzzles || createPuzzles();
  return PUZZLE_DISTRICTS.map(district => {
    const puzzle = puzzles[district.id], journal = PUZZLE_JOURNAL[district.id];
    const status = puzzle.solved ? '已解开' : district.id === 'chimes' ? `${puzzle.progress} / ${CHIME_SEQUENCE.length} 段回声` : '机关尚未接通';
    return { id: district.id, name: district.name, read: puzzle.read, solved: puzzle.solved, reward: PUZZLE_REWARDS[district.id],
      ...(district.id === 'chimes' ? { progress: puzzle.progress } : { turns: [...puzzle.turns] }),
      status, clue: puzzle.read ? journal.text : null, hint: puzzle.read ? journal.hint : `先看看${district.name}留下的短笺或石刻，记录庭院的线索。` };
  });
}

/** Explicit selection stays in that region rather than switching gardens after success. */
export function getPuzzleObjective(state, selectedDistrict) {
  if (!state.lit.includes('tutorial')) return null;
  const puzzles = state.puzzles || createPuzzles();
  const district = selectedDistrict ? districts.get(selectedDistrict) : PUZZLE_DISTRICTS.find(item => !puzzles[item.id].solved);
  if (!district || puzzles[district.id].solved) return null;
  const puzzle = puzzles[district.id], journal = PUZZLE_JOURNAL[district.id];
  let id = `${district.id}-clue`;
  if (puzzle.read) {
    if (district.id === 'chimes') id = `chime-${CHIME_SEQUENCE[puzzle.progress]}`;
    else {
      const answer = district.id === 'water' ? WATER_ANSWER : STAR_ANSWER;
      id = controls[district.id][puzzle.turns.findIndex((turn, index) => turn !== answer[index])];
    }
  }
  const labels = { chimes: '让风铃回应短笺', water: '接通流向山茶池的水路', stars: '拼合三重星图' };
  return { id, stageId: `puzzle:${district.id}:${id}`, kind: 'puzzle', label: puzzle.read ? labels[district.id] : points.get(id).label,
    objective: puzzle.read ? `解开${district.name}的机关` : `寻找${district.name}留下的线索`,
    hint: puzzle.read ? journal.hint : `先看看${district.name}留下的短笺或石刻，记录庭院的线索。`, district: district.id, coarse: true };
}

/** Running out of candles makes the next unsolved courtyard part of the lamp journey. */
export function getRequiredPuzzleObjective(state) {
  if (!state.lit.includes('tutorial') || state.lit.length >= LAMPS.length || getCandleProgress(state).available > 0) return null;
  const objective = getPuzzleObjective(state);
  if (!objective) return null;
  const reward = PUZZLE_REWARDS[objective.district], name = districts.get(objective.district).name;
  return { ...objective, objective: `循线索解开${name}的机关`,
    hint: `${objective.hint}机关深处似乎藏着点灯的春火。`, reward, required: true };
}
