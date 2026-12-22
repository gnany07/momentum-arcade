// Momentum Arcade — Othello / Reversi (8x8 Board vs Positional Heuristic AI)
(function () {
    const DIRS = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
    // Classic Othello positional weights: corners high, X-squares/C-squares penalized
    const WEIGHTS = [
        [100, -20, 10,  5,  5, 10, -20, 100],
        [-20, -40, -2, -2, -2, -2, -40, -20],
        [ 10,  -2,  5,  1,  1,  5,  -2,  10],
        [  5,  -2,  1,  1,  1,  1,  -2,   5],
        [  5,  -2,  1,  1,  1,  1,  -2,   5],
        [ 10,  -2,  5,  1,  1,  5,  -2,  10],
        [-20, -40, -2, -2, -2, -2, -40, -20],
        [100, -20, 10,  5,  5, 10, -20, 100]
    ];

    class ReversiGame {
        constructor() {
            this.board = []; // 0 = empty, 1 = Black (Player), 2 = White (AI)
            this.turn = 1;
            this.difficulty = 'medium'; // 'easy' | 'medium' | 'hard'
            this.history = [];
            this.wins = 0;
            this.isPlaying = false;
            this.aiTimer = null;

            this.gridEl = document.getElementById('reversiGrid');
            this.blackEl = document.getElementById('reversiBlack');
            this.whiteEl = document.getElementById('reversiWhite');
            this.statusEl = document.getElementById('reversiStatus');
            this.winsEl = document.getElementById('reversiWins');

            if (!this.gridEl) return;
            this.loadStats();
            this.bindEvents();
            this.newGame();
        }

        loadStats() {
            if (window.ScoreStorage) {
                window.ScoreStorage.get('reversiWins', (v) => {
                    this.wins = v || 0;
                    if (this.winsEl) this.winsEl.textContent = this.wins;
                });
            }
        }

        bindEvents() {
            document.querySelectorAll('#reversiDiffGroup .diff-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    document.querySelectorAll('#reversiDiffGroup .diff-btn').forEach(b => b.classList.remove('active'));
                    btn.classList.add('active');
                    this.difficulty = btn.dataset.diff || 'medium';
                    this.newGame();
                });
            });

            const newBtn = document.getElementById('newReversi');
            if (newBtn) newBtn.addEventListener('click', () => this.newGame());

            const undoBtn = document.getElementById('undoReversi');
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
            this.board = Array.from({ length: 8 }, () => Array(8).fill(0));
            this.board[3][3] = 2; this.board[4][4] = 2;
            this.board[3][4] = 1; this.board[4][3] = 1;
            this.turn = 1;
            this.history = [];
            this.isPlaying = true;
            this.render();
        }

        getFlips(board, r, c, player) {
            if (board[r][c] !== 0) return [];
            const opp = player === 1 ? 2 : 1;
            const totalFlips = [];

            for (const [dr, dc] of DIRS) {
                const line = [];
                let nr = r + dr, nc = c + dc;
                while (nr >= 0 && nr < 8 && nc >= 0 && nc < 8 && board[nr][nc] === opp) {
                    line.push([nr, nc]);
                    nr += dr; nc += dc;
                }
                if (line.length > 0 && nr >= 0 && nr < 8 && nc >= 0 && nc < 8 && board[nr][nc] === player) {
                    totalFlips.push(...line);
                }
            }
            return totalFlips;
        }

        getValidMoves(board, player) {
            const moves = [];
            for (let r = 0; r < 8; r++) {
                for (let c = 0; c < 8; c++) {
                    const flips = this.getFlips(board, r, c, player);
                    if (flips.length > 0) moves.push({ r, c, flips });
                }
            }
            return moves;
        }

        applyMove(r, c, player) {
            const flips = this.getFlips(this.board, r, c, player);
            if (!flips.length) return false;
            this.board[r][c] = player;
            for (const [fr, fc] of flips) this.board[fr][fc] = player;
            return true;
        }

        handlePlayerMove(r, c) {
            if (!this.isPlaying || this.turn !== 1) return;
            const flips = this.getFlips(this.board, r, c, 1);
            if (!flips.length) return;

            this.history.push(this.board.map(row => [...row]));
            this.applyMove(r, c, 1);
            if (window.sounds) window.sounds.playTone(500, 'triangle', 0.08, 0.09);

            this.advanceTurn(2);
        }

        advanceTurn(nextPlayer) {
            const nextMoves = this.getValidMoves(this.board, nextPlayer);
            if (nextMoves.length > 0) {
                this.turn = nextPlayer;
                this.render();
                if (nextPlayer === 2) {
                    this.aiTimer = setTimeout(() => this.doAiMove(), 420);
                }
                return;
            }

            const otherPlayer = nextPlayer === 1 ? 2 : 1;
            const otherMoves = this.getValidMoves(this.board, otherPlayer);
            if (otherMoves.length > 0) {
                if (window.showToast) {
                    window.showToast(nextPlayer === 2 ? 'AI has no valid moves — your turn again!' : 'No valid moves — AI goes again!', '⏭️', 2200);
                }
                this.turn = otherPlayer;
                this.render();
                if (otherPlayer === 2) {
                    this.aiTimer = setTimeout(() => this.doAiMove(), 500);
                }
                return;
            }

            // Neither player can move -> Game Over
            this.finishGame();
        }

        evaluateBoard(board) {
            let score = 0;
            for (let r = 0; r < 8; r++) {
                for (let c = 0; c < 8; c++) {
                    if (board[r][c] === 2) score += WEIGHTS[r][c];
                    else if (board[r][c] === 1) score -= WEIGHTS[r][c];
                }
            }
            const aiMob = this.getValidMoves(board, 2).length;
            const plMob = this.getValidMoves(board, 1).length;
            score += (aiMob - plMob) * 4;
            return score;
        }

        doAiMove() {
            if (!this.isPlaying || this.turn !== 2) return;
            const moves = this.getValidMoves(this.board, 2);
            if (!moves.length) {
                this.advanceTurn(1);
                return;
            }

            let chosen = moves[0];
            if (this.difficulty === 'easy') {
                chosen = moves[Math.floor(Math.random() * moves.length)];
            } else if (this.difficulty === 'medium') {
                let bestScore = -Infinity;
                for (const m of moves) {
                    const s = WEIGHTS[m.r][m.c] + m.flips.length * 2 + Math.random() * 5;
                    if (s > bestScore) { bestScore = s; chosen = m; }
                }
            } else {
                // Hard: 2-ply Minimax positional lookahead
                let bestScore = -Infinity;
                for (const m of moves) {
                    const b1 = this.board.map(row => [...row]);
                    b1[m.r][m.c] = 2;
                    for (const [fr, fc] of m.flips) b1[fr][fc] = 2;

                    const oppMoves = this.getValidMoves(b1, 1);
                    let worstReply = Infinity;
                    if (oppMoves.length === 0) {
                        worstReply = this.evaluateBoard(b1) + 25;
                    } else {
                        for (const om of oppMoves) {
                            const b2 = b1.map(row => [...row]);
                            b2[om.r][om.c] = 1;
                            for (const [fr, fc] of om.flips) b2[fr][fc] = 1;
                            const val = this.evaluateBoard(b2);
                            if (val < worstReply) worstReply = val;
                        }
                    }
                    if (worstReply > bestScore) { bestScore = worstReply; chosen = m; }
                }
            }

            this.applyMove(chosen.r, chosen.c, 2);
            if (window.sounds) window.sounds.playTone(360, 'sine', 0.08, 0.08);
            this.advanceTurn(1);
        }

        undo() {
            if (!this.isPlaying || !this.history.length) return;
            this.pause();
            this.board = this.history.pop();
            this.turn = 1;
            if (window.sounds) window.sounds.move();
            this.render();
        }

        getCounts() {
            let black = 0, white = 0;
            for (const row of this.board) {
                for (const v of row) {
                    if (v === 1) black++;
                    else if (v === 2) white++;
                }
            }
            return { black, white };
        }

        finishGame() {
            this.isPlaying = false;
            this.render();
            const { black, white } = this.getCounts();
            if (black > white) {
                this.wins++;
                if (this.winsEl) this.winsEl.textContent = this.wins;
                if (window.ScoreStorage) window.ScoreStorage.set('reversiWins', this.wins);
                if (window.celebrateWin) {
                    window.celebrateWin({
                        title: 'OTHELLO VICTORY!',
                        subtitle: `You outflanked the ${this.difficulty} AI!`,
                        trophy: '⚫',
                        stats: [
                            { label: 'You (Black)', val: black },
                            { label: 'AI (White)', val: white },
                            { label: 'Wins', val: this.wins }
                        ],
                        onRestart: () => this.newGame()
                    });
                }
            } else {
                if (window.showGameOverModal) {
                    window.showGameOverModal({
                        title: black === white ? 'DRAW MATCH!' : 'AI WINS!',
                        subtitle: black === white ? 'Dead even 32–32 tie!' : 'Try capturing the 4 corners next round!',
                        icon: black === white ? '🤝' : '⚪',
                        stats: [
                            { label: 'You (Black)', val: black },
                            { label: 'AI (White)', val: white }
                        ],
                        onRestart: () => this.newGame()
                    });
                }
            }
        }

        render() {
            if (!this.gridEl) return;
            const { black, white } = this.getCounts();
            if (this.blackEl) this.blackEl.textContent = black;
            if (this.whiteEl) this.whiteEl.textContent = white;
            if (this.statusEl) {
                this.statusEl.textContent = !this.isPlaying
                    ? 'Match Finished'
                    : (this.turn === 1 ? '⚫ Your Turn' : '⚪ AI Thinking...');
            }

            const validSet = new Set(
                this.turn === 1 && this.isPlaying
                    ? this.getValidMoves(this.board, 1).map(m => `${m.r},${m.c}`)
                    : []
            );

            this.gridEl.innerHTML = '';
            for (let r = 0; r < 8; r++) {
                for (let c = 0; c < 8; c++) {
                    const cell = document.createElement('button');
                    cell.type = 'button';
                    const val = this.board[r][c];
                    const isHint = validSet.has(`${r},${c}`);
                    cell.className = 'reversi-cell' + (isHint ? ' valid-move' : '');

                    if (val === 1 || val === 2) {
                        const disc = document.createElement('span');
                        disc.className = 'reversi-disc ' + (val === 1 ? 'black' : 'white');
                        cell.appendChild(disc);
                    } else if (isHint) {
                        const dot = document.createElement('span');
                        dot.className = 'reversi-hint-dot';
                        cell.appendChild(dot);
                        cell.addEventListener('click', () => this.handlePlayerMove(r, c));
                    }
                    this.gridEl.appendChild(cell);
                }
            }
        }
    }

    document.addEventListener('DOMContentLoaded', () => {
        const game = new ReversiGame();
        if (window.arcadeApp) window.arcadeApp.registerGame('reversi', game);
    });
})();
