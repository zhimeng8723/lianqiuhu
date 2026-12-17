(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.GomokuCore = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const DIRECTIONS = [[0, 1], [1, 0], [1, 1], [1, -1]];

  class GomokuGame {
    constructor(size = 15) {
      if (!Number.isInteger(size) || size < 5) {
        throw new RangeError('The board size must be an integer of at least 5.');
      }
      this.size = size;
      this.reset();
    }

    reset() {
      this.board = Array.from({ length: this.size }, () => Array(this.size).fill(0));
      this.moves = [];
      this.currentPlayer = 1;
      this.winner = 0;
      this.draw = false;
      this.winningLine = [];
      return this;
    }

    isInside(row, col) {
      return Number.isInteger(row) && Number.isInteger(col) &&
        row >= 0 && col >= 0 && row < this.size && col < this.size;
    }

    result(ok, reason) {
      const result = {
        ok,
        winner: this.winner,
        draw: this.draw,
        winningLine: this.winningLine.map(({ row, col }) => ({ row, col }))
      };
      if (reason) result.reason = reason;
      return result;
    }

    play(row, col) {
      if (this.winner || this.draw) return this.result(false, 'game-over');
      if (!this.isInside(row, col)) return this.result(false, 'invalid-position');
      if (this.board[row][col] !== 0) return this.result(false, 'occupied');

      const player = this.currentPlayer;
      this.board[row][col] = player;
      this.moves.push({ row, col, player });

      for (const [dr, dc] of DIRECTIONS) {
        const line = [{ row, col }];
        for (const sign of [-1, 1]) {
          let r = row + dr * sign;
          let c = col + dc * sign;
          while (this.isInside(r, c) && this.board[r][c] === player) {
            if (sign === -1) line.unshift({ row: r, col: c });
            else line.push({ row: r, col: c });
            r += dr * sign;
            c += dc * sign;
          }
        }
        if (line.length >= 5) {
          this.winner = player;
          this.winningLine = line;
          return this.result(true);
        }
      }

      this.draw = this.moves.length === this.size * this.size;
      if (!this.draw) this.currentPlayer = 3 - player;
      return this.result(true);
    }

    undo() {
      const move = this.moves.pop();
      if (!move) return false;
      this.board[move.row][move.col] = 0;
      this.currentPlayer = move.player;
      this.winner = 0;
      this.draw = false;
      this.winningLine = [];
      return true;
    }
  }

  return { GomokuGame };
});
