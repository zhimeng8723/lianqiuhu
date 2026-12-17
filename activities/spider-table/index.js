import {tableGame} from '../table-frame.js?v=landmark-assistants';

export const start = tableGame({game:'spider-cards', gameUrl:new URL('./game/index.html', import.meta.url), title:'星愿 · 蜘蛛纸牌',
  exitLabel:'返回花园牌桌', instructions:'点选或拖动明牌到大一点的牌上，整理出同花色从 K 到 A 的顺子。空列可以用来周转牌组。',
  readySelector:'#tableau .card', focusSelector:'#tableau-viewport'});
