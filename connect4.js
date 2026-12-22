// Momentum Arcade — Connect Four (7x6 Grid vs Alpha-Beta Minimax AI)
(function () {
    const ROWS = 6;
    const COLS = 7;

    class Connect4Game {
        constructor() {
            this.board = []; // 0 = empty, 1 = Red (Player), 2 = Gold (AI)
            this.turn = 1;
            this.difficulty = 'medium'; // 'easy' (depth 2) | 'medium' (depth 4) | 'hard' (depth 5)
            this.history = [];
            this.winCells = new Set();
            this.wins = 0;
            this.isPlaying = false;
            this.aiTimer = null;

            this.gridEl = document.getElementById('connect4Grid');
            this.statusEl = document.getElementById('connect4Status');
            this.winsEl = document.getElementById('connect4Wins');

            if (!this.gridEl) return;
            this.loadStats();
            this.bindEvents();
            this.newGame();
        }

        loadStats() {
            if (window.ScoreStorage) {
                window.ScoreStorage.get('connect4Wins', (v) => {
                    this.wins = v || 0;
                    if (this.winsEl) this.winsEl.textContent = this.wins;
                });
            }
        }

        bindEvents() {
            document.querySelectorAll('#connect4DiffGroup .diff-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    document.querySelectorAll('#connect4DiffGroup .diff-btn').forEach(b => b.classList.remove('active'));
                    btn.classList.add('active');
                    this.difficulty = btn.dataset.diff || 'medium';
                    this.newGame();
                });
            });

            const newBtn = document.getElementById('newConnect4');
            if (newBtn) newBtn.addEventListener('click', () => this.newGame());

            const undoBtn = document.getElementById('undoConnect4');
            if (undoBtn) undoBtn.addEventListener('click', () => this.undo());
        }

        pause() {
            if (this.aiTimer) {
                clearTimeout(this.aiTimer);
                this.aiTimer = null;
            }
        }

        newGame() {
            this.pause();
            this.board = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
            this.turn = 1;
            this.history = [];
            this.winCells = new Set();
            this.isPlaying = true;
            this.render();
        }

        getDropRow(board, col) {
            for (let r = ROWS - 1; r >= 0; r--) {
                if (board[r][col] === 0) return r;
            }
            return -1;
        }

        findWinLine(board, player) {
            const dirs = [[0, 1], [1, 0], [1, 1], [1, -1]];
            for (let r = 0; r < ROWS; r++) {
                for (let c = 0; c < COLS; c++) {
                    if (board[r][c] !== player) continue;
                    for (const [dr, dc] of dirs) {
                        const line = [[r, c]];
                        for (let k = 1; k < 4; k++) {
                            const nr = r + dr * k, nc = c + dc * k;
                            if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS && board[nr][nc] === player) {
                                line.push([nr, nc]);
                            } else break;
                        }
                        if (line.length === 4) return line;
                    }
                }
            }
            return null;
        }

        isFull(board) {
            return board[0].every(v => v !== 0);
        }

        dropColumn(col) {
            if (!this.isPlaying || this.turn !== 1) return;
            const row = this.getDropRow(this.board, col);
            if (row === -1) return;

            this.history.push(this.board.map(r => [...r]));
            this.board[row][col] = 1;
            if (window.sounds) window.sounds.playTone(480, 'triangle', 0.08, 0.09);

            const win = this.findWinLine(this.board, 1);
            if (win) {
                this.handleEnd(1, win);
                return;
            }
            if (this.isFull(this.board)) {
                this.handleEnd(0, null);
                return;
            }

            this.turn = 2;
            this.render();
            this.aiTimer = setTimeout(() => this.doAiMove(), 340);
        }

        scoreWindow(windowCells, aiPlayer) {
            const opp = aiPlayer === 2 ? 1 : 2;
            let aiCount = 0, oppCount = 0, empty = 0;
            for (const v of windowCells) {
                if (v === aiPlayer) aiCount++;
                else if (v === opp) oppCount++;
                else empty++;
            }
            if (aiCount === 4) return 1000;
            if (aiCount === 3 && empty === 1) return 12;
            if (aiCount === 2 && empty === 2) return 4;
            if (oppCount === 3 && empty === 1) return -16;
            if (oppCount === 2 && empty === 2) return -3;
            return 0;
        }

        evaluate(board) {
            let score = 0;
            // Center column preference
            const center = Math.floor(COLS / 2);
            for (let r = 0; r < ROWS; r++) {
                if (board[r][center] === 2) score += 5;
                else if (board[r][center] === 1) score -= 5;
            }
            // Horizontal
            for (let r = 0; r < ROWS; r++) {
                for (let c = 0; c <= COLS - 4; c++) {
                    score += this.scoreWindow([board[r][c], board[r][c + 1], board[r][c + 2], board[r][c + 3]], 2);
                }
            }
            // Vertical
            for (let c = 0; c < COLS; c++) {
                for (let r = 0; r <= ROWS - 4; r++) {
                    score += this.scoreWindow([board[r][c], board[r + 1][c], board[r + 2][c], board[r + 3][c]], 2);
                }
            }
            // Diagonals
            for (let r = 0; r <= ROWS - 4; r++) {
                for (let c = 0; c <= COLS - 4; c++) {
                    score += this.scoreWindow([board[r][c], board[r + 1][c + 1], board[r + 2][c + 2], board[r + 3][c + 3]], 2);
                    score += this.scoreWindow([board[r + 3][c], board[r + 2][c + 1], board[r + 1][c + 2], board[r][c + 3]], 2);
                }
            }
            return score;
        }

        minimax(board, depth, alpha, beta, maximizing) {
            if (this.findWinLine(board, 2)) return { score: 100000 + depth };
            if (this.findWinLine(board, 1)) return { score: -100000 - depth };
            const validCols = [3, 2, 4, 1, 5, 0, 6].filter(c => board[0][c] === 0);
            if (validCols.length === 0) return { score: 0 };
            if (depth === 0) return { score: this.evaluate(board) };

            let bestCol = validCols[0];
            if (maximizing) {
                let value = -Infinity;
                for (const col of validCols) {
                    const row = this.getDropRow(board, col);
                    board[row][col] = 2;
                    const res = this.minimax(board, depth - 1, alpha, beta, false).score;
                    board[row][col] = 0;
                    if (res > value) { value = res; bestCol = col; }
                    alpha = Math.max(alpha, value);
                    if (alpha >= beta) break;
                }
                return { col: bestCol, score: value };
            } else {
                let value = Infinity;
                for (const col of validCols) {
                    const row = this.getDropRow(board, col);
                    board[row][col] = 1;
                    const res = this.minimax(board, depth - 1, alpha, beta, true).score;
                    board[row][col] = 0;
                    if (res < value) { value = res; bestCol = col; }
                    beta = Math.min(beta, value);
                    if (alpha >= beta) break;
                }
                return { col: bestCol, score: value };
            }
        }

        doAiMove() {
            if (!this.isPlaying || this.turn !== 2) return;
            const validCols = [3, 2, 4, 1, 5, 0, 6].filter(c => this.board[0][c] === 0);
            if (!validCols.length) return;

            let chosenCol;
            if (this.difficulty === 'easy' && Math.random() < 0.45) {
                chosenCol = validCols[Math.floor(Math.random() * validCols.length)];
            } else {
                const depth = this.difficulty === 'easy' ? 2 : (this.difficulty === 'medium' ? 4 : 5);
                const clone = this.board.map(r => [...r]);
                chosenCol = this.minimax(clone, depth, -Infinity, Infinity, true).col;
            }

            const row = this.getDropRow(this.board, chosenCol);
            this.board[row][chosenCol] = 2;
            if (window.sounds) window.sounds.playTone(340, 'sine', 0.08, 0.08);

            const win = this.findWinLine(this.board, 2);
            if (win) {
                this.handleEnd(2, win);
                return;
            }
            if (this.isFull(this.board)) {
                this.handleEnd(0, null);
                return;
            }

            this.turn = 1;
            this.render();
        }

        undo() {
            if (!this.isPlaying || !this.history.length) return;
            this.pause();
            this.board = this.history.pop();
            this.turn = 1;
            this.winCells = new Set();
            if (window.sounds) window.sounds.move();
            this.render();
        }

        handleEnd(winner, winLine) {
            this.isPlaying = false;
            if (winLine) {
                this.winCells = new Set(winLine.map(([r, c]) => `${r},${c}`));
            }
            this.render();

            if (winner === 1) {
                this.wins++;
                if (this.winsEl) this.winsEl.textContent = this.wins;
                if (window.ScoreStorage) window.ScoreStorage.set('connect4Wins', this.wins);
                if (window.celebrateWin) {
                    window.celebrateWin({
                        title: 'CONNECT FOUR!',
                        subtitle: `You defeated the ${this.difficulty} Minimax AI!`,
                        trophy: '🔴',
                        stats: [
                            { label: 'Difficulty', val: this.difficulty.toUpperCase() },
                            { label: 'Wins', val: this.wins }
                        ],
                        onRestart: () => this.newGame()
                    });
                }
            } else {
                if (window.showGameOverModal) {
                    window.showGameOverModal({
                        title: winner === 0 ? 'DRAW BOARD!' : 'AI CONNECTS FOUR!',
                        subtitle: winner === 0 ? 'Board filled with no winner!' : 'Watch the diagonals and center column next round!',
                        icon: winner === 0 ? '🤝' : '🟡',
                        stats: [{ label: 'Your Wins', val: this.wins }],
                        onRestart: () => this.newGame()
                    });
                }
            }
        }

        render() {
            if (!this.gridEl) return;
            if (this.statusEl) {
                this.statusEl.textContent = !this.isPlaying
                    ? 'Match Over'
                    : (this.turn === 1 ? '🔴 Your Turn (Click any column)' : '🟡 AI Thinking...');
            }

            this.gridEl.innerHTML = '';
            for (let r = 0; r < ROWS; r++) {
                for (let c = 0; c < COLS; c++) {
                    const cell = document.createElement('button');
                    cell.type = 'button';
                    const val = this.board[r][c];
                    const isWin = this.winCells.has(`${r},${c}`);
                    cell.className = 'c4-cell' + (isWin ? ' win-cell' : '');

                    const disc = document.createElement('span');
                    disc.className = 'c4-disc' + (val === 1 ? ' p1' : (val === 2 ? ' p2' : ''));
                    cell.appendChild(disc);

                    cell.addEventListener('click', () => this.dropColumn(c));
                    this.gridEl.appendChild(cell);
                }
            }
        }
    }

    document.addEventListener('DOMContentLoaded', () => {
        const game = new Connect4Game();
        if (window.arcadeApp) window.arcadeApp.registerGame('connect4', game);
    });
})();
