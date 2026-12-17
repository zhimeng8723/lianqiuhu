import {tableGame} from '../table-frame.js?v=landmark-assistants';

export const start = tableGame({game:'cat-mouse-gomoku', gameUrl:new URL('./game/index.html', import.meta.url), title:'猫鼠五子棋 · 同屏双人',
  exitLabel:'返回喷泉棋桌', instructions:'两人轮流点棋盘空位落子。横、竖或斜向先连成五子的一方获胜。',
  readySelector:'#board .cell', focusSelector:'.cell[tabindex="0"]'});
