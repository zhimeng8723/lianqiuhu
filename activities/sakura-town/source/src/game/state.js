import { LAMPS, SPAWN, INTERACTION_DISTANCE } from './config.js';
import { createExploration, normalizeExploration } from './exploration.js';
import { EXPLORATION_LAMP } from './exploration-config.js';
import { createPuzzles, normalizePuzzles, getCandleProgress, getRequiredPuzzleObjective } from './puzzles.js';
import { WATER_INITIAL } from './puzzle-config.js';

const avatars = new Set(['009', '005', '003']);
const lampIds = new Set(LAMPS.map(lamp => lamp.id));
const firstSeven = LAMPS.filter(lamp => lamp.id !== 'shrine').map(lamp => lamp.id);
const radians = degrees => degrees * Math.PI / 180;
export { getCandleProgress } from './puzzles.js';

function spawnPlayer() {
  const lat = radians(SPAWN.lat), lon = radians(SPAWN.lon), bearing = radians(SPAWN.bearing);
  const normal = [Math.cos(lat) * Math.sin(lon), Math.sin(lat), Math.cos(lat) * Math.cos(lon)];
  const north = [-Math.sin(lat) * Math.sin(lon), Math.cos(lat), -Math.sin(lat) * Math.cos(lon)];
  const east = [Math.cos(lon), 0, -Math.sin(lon)];
  return { normal, forward: north.map((v, i) => v * Math.cos(bearing) + east[i] * Math.sin(bearing)) };
}

export function createState(avatar = '009') {
  return { version: 1, mode: 'lantern', avatar: avatars.has(avatar) ? avatar : '009', player: spawnPlayer(), lit: [], finaleSeen: false, exploration: createExploration(), puzzles: createPuzzles(), candleCredit: 0, starterCandle: false };
}

export function collectStarterCandle(state, { distance, visible } = {}) {
  if (state.starterCandle) return { ok: false, changed: false, message: '春烛已经收好了。' };
  if (!Number.isFinite(distance) || distance < 0 || distance > INTERACTION_DISTANCE || visible !== true) return { ok: false, changed: false, message: '走近小路上的春烛，再伸手拾起。' };
  state.starterCandle = true;
  return { ok: true, changed: true, reward: 1, message: '拾起一支春烛。把这缕春火，送进前面的春灯吧。' };
}

export function isAvailable(state, id) {
  if (!lampIds.has(id) || state.lit.includes(id)) return false;
  if (id === 'tutorial') return state.starterCandle === true;
  if (!state.lit.includes('tutorial')) return false;
  if (getCandleProgress(state).available < 1) return false;
  if (id === EXPLORATION_LAMP) return state.exploration?.solved === true;
  return id !== 'shrine' || (firstSeven.every(lampId => state.lit.includes(lampId)) && state.exploration?.gate === true);
}

/** State changes only after the caller confirms actual proximity and line of sight. */
export function tryLight(state, id, { distance, visible } = {}) {
  const fail = message => ({ ok: false, message, finale: false });
  if (!lampIds.has(id)) return fail('没有找到这盏灯。');
  if (state.lit.includes(id)) return fail('这盏灯已经亮着。');
  if (typeof distance !== 'number' || !Number.isFinite(distance) || distance < 0 || distance > INTERACTION_DISTANCE) return fail('再走近一点，就能把灯点亮。');
  if (visible !== true) return fail('绕到灯笼前面，再试一下吧。');
  if (!isAvailable(state, id)) {
    if (id === 'tutorial') return fail('先拾起出生小路上的春烛，再用它点亮春灯。');
    if (!state.lit.includes('tutorial')) return fail('先点亮出生小路上的第一盏灯吧。');
    if (getCandleProgress(state).available < 1) return fail(getRequiredPuzzleObjective(state)?.objective || '春烛不足，先解开庭院机关，获得春烛再继续点灯。');
    if (id === EXPLORATION_LAMP) return fail('先沿旧照片走进树林，解开小祠前的石狐机关。');
    return fail(state.exploration?.gate ? '先点亮小镇里的七盏灯，再来古樱下。' : '先完成林中小祠的探索，读懂墙绘并打开侧门，再让七盏灯引你去古樱下。');
  }
  state.lit.push(id);
  const lamp = LAMPS.find(item => item.id === id);
  return { ok: true, message: id === 'shrine' ? '八盏灯都亮了，色彩正在回到整颗星球。' : id === 'tutorial'
    ? '春烛引燃了第一盏春灯。竹庭深处传来风铃声，循声去看看吧。'
    : `${lamp.label}亮了，街景正在恢复色彩。消耗 1 支春烛，剩余 ${getCandleProgress(state).available} 支。`, finale: id === 'shrine' };
}

const vectorOK = value => Array.isArray(value) && value.length === 3 && value.every(n => typeof n === 'number' && Number.isFinite(n));
const length = v => Math.hypot(...v);

/** A different mode/version can never be confused with the old farming save. */
export function parseSave(text) {
  try {
    if (typeof text !== 'string' || text.length > 100_000) return null;
    const value = JSON.parse(text);
    if (!value || value.version !== 1 || value.mode !== 'lantern' || !avatars.has(value.avatar)
      || !Array.isArray(value.lit) || value.lit.length > LAMPS.length
      || value.lit.some(id => typeof id !== 'string' || !lampIds.has(id))
      || new Set(value.lit).size !== value.lit.length || typeof value.finaleSeen !== 'boolean') return null;
    if (value.lit.some(id => id !== 'tutorial') && !value.lit.includes('tutorial')) return null;
    if (value.lit.includes('shrine') && !firstSeven.every(id => value.lit.includes(id))) return null;
    if (value.finaleSeen && !value.lit.includes('shrine')) return null;
    const exploration = normalizeExploration(value.exploration, { lit: value.lit, legacy: !Object.hasOwn(value, 'exploration') });
    if (!exploration) return null;
    const puzzles = normalizePuzzles(value.puzzles, { legacy: !Object.hasOwn(value, 'puzzles') });
    if (!puzzles) return null;
    const starterCandle = Object.hasOwn(value, 'starterCandle') ? value.starterCandle : value.lit.includes('tutorial');
    if (typeof starterCandle !== 'boolean' || (value.lit.includes('tutorial') && !starterCandle)) return null;
    const { earned, spent } = getCandleProgress({ ...value, puzzles, exploration, starterCandle });
    // Legacy candles only pay for lamps already lit, preserving old journeys without free future lights.
    const candleCredit = Object.hasOwn(value, 'candleCredit') ? value.candleCredit : Math.max(0, spent - earned);
    if (!Number.isInteger(candleCredit) || candleCredit < 0 || candleCredit > value.lit.filter(id => id !== 'tutorial').length || earned + candleCredit < spent) return null;
    if (!value.lit.includes('tutorial') && (Object.values(puzzles).some(puzzle => puzzle.read || puzzle.solved)
      || puzzles.chimes.progress !== 0 || puzzles.water.turns.some((turn, index) => turn !== WATER_INITIAL[index]) || puzzles.stars.turns.some(turn => turn !== 0))) return null;
    const player = value.player;
    if (!player || !vectorOK(player.normal) || !vectorOK(player.forward)) return null;
    const normalLength = length(player.normal), forwardLength = length(player.forward);
    if (normalLength < .5 || normalLength > 1.5 || forwardLength < .5 || forwardLength > 1.5) return null;
    const normal = player.normal.map(n => n / normalLength);
    const dot = normal.reduce((sum, n, i) => sum + n * player.forward[i], 0);
    const tangent = player.forward.map((n, i) => n - dot * normal[i]);
    const tangentLength = length(tangent);
    if (tangentLength < .1) return null;
    return { version: 1, mode: 'lantern', avatar: value.avatar,
      player: { normal, forward: tangent.map(n => n / tangentLength) },
      lit: [...value.lit], finaleSeen: value.finaleSeen, exploration, puzzles, candleCredit, starterCandle };
  } catch { return null; }
}

export function serialize(state) {
  return JSON.stringify({ version: 1, mode: 'lantern', avatar: state.avatar, player: state.player, lit: state.lit, finaleSeen: state.finaleSeen, exploration: state.exploration, puzzles: state.puzzles, candleCredit: state.candleCredit, starterCandle: state.starterCandle });
}
