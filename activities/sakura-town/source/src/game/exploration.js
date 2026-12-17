import { INTERACTION_DISTANCE } from './config.js';
import { EXPLORATION_LAMP, EXPLORATION_POINTS, FOX_ANSWER, FOX_DIRECTIONS } from './exploration-config.js';

const points = new Set(EXPLORATION_POINTS.map(point => point.id));
const matchesAnswer = fox => fox.every((direction, index) => direction === FOX_ANSWER[index]);

/** Readable again from the journal; these observations survive saving and loading. */
export const EXPLORATION_JOURNAL = Object.freeze({
  photo: Object.freeze({ title: '旧照片的背面', text: '照片里的小路通向两棵相依的樱树。背面写着：穿过双生樱，左狐望古樱，右狐听溪声。灯亮以后，墙上的春路才会显现。' }),
  trail: Object.freeze({ title: '双生樱下的踪迹', text: '两棵樱树与旧照片重合了。落花间的石阶通向林中小祠；两尊石狐的底座都能转动。' }),
  mural: Object.freeze({ title: '复色墙绘', text: '灯火染回墙绘：双生樱旁的竹篱侧门后，藏着一条绕回祭典小院的春日小路。现在可以打开小祠侧门了。' }),
});

export function createExploration() {
  return { photo: false, trail: false, fox: [0, 0], solved: false, mural: false, gate: false };
}

/**
 * Copy and validate a route snapshot, returning null for malformed or impossible state.
 * Only callers explicitly passing legacy:true may migrate an absent old snapshot.
 */
export function normalizeExploration(value, { lit = [], legacy = false } = {}) {
  if (value === undefined && legacy) {
    return lit.includes(EXPLORATION_LAMP)
      ? { photo: true, trail: true, fox: [...FOX_ANSWER], solved: true, mural: true, gate: true }
      : createExploration();
  }
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  if (['photo', 'trail', 'solved', 'mural', 'gate'].some(key => typeof value[key] !== 'boolean')) return null;
  if (!Array.isArray(value.fox) || value.fox.length !== 2 || value.fox.some(direction => !Number.isInteger(direction) || direction < 0 || direction > 3)) return null;
  if (value.photo && !lit.includes('tutorial')) return null;
  if (value.trail && !value.photo) return null;
  if (!value.trail && (value.fox.some(direction => direction !== 0) || value.solved)) return null;
  if (value.solved !== matchesAnswer(value.fox)) return null;
  if (lit.includes(EXPLORATION_LAMP) && !value.solved) return null;
  if (value.mural && !lit.includes(EXPLORATION_LAMP)) return null;
  if (value.gate && !value.mural) return null;
  if (lit.includes('shrine') && !value.gate) return null;
  return { photo: value.photo, trail: value.trail, fox: [...value.fox], solved: value.solved, mural: value.mural, gate: value.gate };
}

/** Eligibility only; successful interactions additionally require proximity and line of sight. */
export function isExplorationReady(state, id) {
  const route = state.exploration;
  if (!route || !state.lit.includes('tutorial')) return false;
  if (id === 'photo') return true;
  if (id === 'trail') return route.photo;
  if (id === 'fox-left' || id === 'fox-right') return route.trail;
  if (id === 'mural') return state.lit.includes(EXPLORATION_LAMP);
  if (id === 'gate') return route.mural;
  return false;
}

/** Mutate only the addressed interaction after its actual reach and sight are confirmed. */
export function interactExploration(state, id, { distance, visible } = {}) {
  const fail = message => ({ ok: false, message, kind: id, changed: false });
  if (!points.has(id)) return fail('这里没有可以查看的线索。');
  if (typeof distance !== 'number' || !Number.isFinite(distance) || distance < 0 || distance > INTERACTION_DISTANCE) return fail('再走近一点，看看这里留下了什么。');
  if (visible !== true) return fail('绕到前面，才能看清这里的线索。');
  if (!state.lit.includes('tutorial')) return fail('先点亮小路上的春灯，再走进树林。');
  const route = state.exploration;
  if (!route) return fail('这一段探索还没有准备好。');
  if (!isExplorationReady(state, id)) {
    if (id === 'trail') return fail('先看看住宅门前的旧照片，才能认出这条小路。');
    if (id.startsWith('fox-')) return fail('先沿旧照片找到双生樱，辨认通向小祠的踪迹。');
    if (id === 'mural') return fail('墙绘仍是一片纸色。先解开石狐机关，点亮小祠灯。');
    if (id === 'gate') return fail('先看看灯火下的墙绘，寻找侧门的线索。');
    return fail('还需要寻找前面的线索。');
  }
  if (id === 'photo' || id === 'trail' || id === 'mural') {
    const changed = !route[id]; route[id] = true;
    return { ok: true, message: EXPLORATION_JOURNAL[id].text, kind: id, changed };
  }
  if (id === 'gate') {
    const changed = !route.gate; route.gate = true;
    return { ok: true, message: changed ? '竹篱侧门打开了！沿着新小路，可以回到祭典小院。' : '侧门已经打开，祭典小院就在这条小路的另一端。', kind: 'gate', changed };
  }
  if (route.solved) return { ok: true, message: '左狐望古樱，右狐听溪声。石狐机关已经解开。', kind: 'fox', changed: false };
  const index = id === 'fox-left' ? 0 : 1;
  route.fox[index] = (route.fox[index] + 1) % FOX_DIRECTIONS.length;
  route.solved = matchesAnswer(route.fox);
  return { ok: true, message: route.solved ? '两尊石狐轻轻一响，一支春烛从底座间跃出。循着樱瓣狐火，去点亮小祠灯吧。' : `${index === 0 ? '左' : '右'}石狐现在朝向${FOX_DIRECTIONS[route.fox[index]]}。再想想旧照片背面的话。`, kind: 'fox', changed: true, completed: route.solved, reward: route.solved ? 1 : 0 };
}

/** One actionable route stage; null means the forest route is complete. */
export function getExplorationStep(state) {
  const route = state.exploration || createExploration();
  if (!state.starterCandle && !state.lit.includes('tutorial')) return { id: 'starter-candle', kind: 'exploration', label: '拾起春烛', objective: '小路上的一缕春火', hint: '出生点前方有一支微微发光的春烛。走近按 E，或点击「拾取」，把它收好。', coarse: false };
  if (!state.lit.includes('tutorial')) return { id: 'tutorial', kind: 'lamp', label: '点亮春灯', objective: '从第一盏灯开始', hint: '走近出生小路上的春灯，让小路恢复春色。' };
  if (!route.photo) return { id: 'photo', pointId: 'photo', kind: 'exploration', label: '查看旧照片', objective: '住宅门前的旧照片', hint: '河畔南侧的住宅门前，留着一张通向树林的旧照片。' };
  if (!route.trail) return { id: 'trail', pointId: 'trail', kind: 'exploration', label: '辨认双生樱', objective: '沿旧照片寻找双生樱', hint: '沿落花小路走进树林，寻找照片里相依的两棵樱树。' };
  if (!route.solved) return { id: 'fox', pointId: route.fox[0] !== FOX_ANSWER[0] ? 'fox-left' : 'fox-right', kind: 'exploration', label: '转动石狐', objective: '解开林中小祠的石狐机关', hint: '查看手记里的旧照片，转动两尊石狐，让它们望向照片所说的地方。' };
  if (!state.lit.includes(EXPLORATION_LAMP)) return { id: EXPLORATION_LAMP, kind: 'lamp', label: '点亮小祠灯', objective: '让灯火染回小祠春色', hint: '石狐机关已解开，走近小祠灯，把墙绘和庭院染回春色。' };
  if (!route.mural) return { id: 'mural', pointId: 'mural', kind: 'exploration', label: '查看复色墙绘', objective: '看看灯火显出的墙绘', hint: '等待色彩铺上小祠的墙面，看看画里藏着哪条小路。' };
  if (!route.gate) return { id: 'gate', pointId: 'gate', kind: 'exploration', label: '打开竹篱侧门', objective: '打开通往祭典小院的近路', hint: '墙绘指向小祠侧面的竹篱门。走近打开它，让两片街景连起来。' };
  return null;
}
