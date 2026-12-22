// Momentum Arcade — Lights Out Toggle Logic Puzzle
(function () {
    class LightsOutGame {
        constructor() {
            this.size = 5;
            this.board = [];
            this.initialBoard = [];
            this.solutionToggles = new Set(); // tracks odd-parity taps needed to solve!
            this.parMoves = 0;
            this.moves = 0;
            this.wins = 0;
            this.hintKey = null;
            this.isPlaying = false;

            this.gridEl = document.getElementById('lightsoutGrid');
            this.movesEl = document.getElementById('lightsoutMoves');
            this.parEl = document.getElementById('lightsoutPar');
            this.winsEl = document.getElementById('lightsoutWins');

            if (!this.gridEl) return;
            this.loadStats();
            this.bindEvents();
            this.newPuzzle();
        }

        loadStats() {
            if (window.ScoreStorage) {
                window.ScoreStorage.get('lightsoutWins', (v) => {
                    this.wins = v || 0;
                    if (this.winsEl) this.winsEl.textContent = this.wins;
                });
            }
        }

        bindEvents() {
            document.querySelectorAll('#lightsoutSizeGroup .diff-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    document.querySelectorAll('#lightsoutSizeGroup .diff-btn').forEach(b => b.classList.remove('active'));
                    btn.classList.add('active');
                    this.size = parseInt(btn.dataset.size, 10) || 5;
                    this.newPuzzle();
                });
            });

            const newBtn = document.getElementById('newLightsOut');
            if (newBtn) newBtn.addEventListener('click', () => this.newPuzzle());

            const resetBtn = document.getElementById('resetLightsOut');
            if (resetBtn) resetBtn.addEventListener('click', () => this.resetBoard());

            const hintBtn = document.getElementById('hintLightsOut');
            if (hintBtn) hintBtn.addEventListener('click', () => this.giveHint());
        }

        pause() {}

        toggleAt(grid, r, c) {
            const coords = [[r, c], [r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]];
            for (const [nr, nc] of coords) {
                if (nr >= 0 && nr < this.size && nc >= 0 && nc < this.size) {
                    grid[nr][nc] = grid[nr][nc] ? 0 : 1;
                }
            }
        }

        newPuzzle() {
            // Start from all-off (solved) and apply K unique random toggles so puzzle is 100% solvable
            const grid = Array.from({ length: this.size }, () => Array(this.size).fill(0));
            const numToggles = this.size === 4 ? 6 : (this.size === 5 ? 9 : 12);
            const allCoords = [];
            for (let r = 0; r < this.size; r++) {
                for (let c = 0; c < this.size; c++) allCoords.push([r, c]);
            }
            allCoords.sort(() => Math.random() - 0.5);

            this.solutionToggles = new Set();
            for (let i = 0; i < numToggles; i++) {
                const [r, c] = allCoords[i];
                this.toggleAt(grid, r, c);
                this.solutionToggles.add(`${r},${c}`);
            }

            this.board = grid;
            this.initialBoard = grid.map(row => [...row]);
            this.initialSolution = new Set(this.solutionToggles);
            this.parMoves = this.solutionToggles.size;
            this.moves = 0;
            this.hintKey = null;
            this.isPlaying = true;
            this.render();
        }

        resetBoard() {
            this.board = this.initialBoard.map(row => [...row]);
            this.solutionToggles = new Set(this.initialSolution);
            this.moves = 0;
            this.hintKey = null;
            this.isPlaying = true;
            if (window.sounds) window.sounds.move();
            this.render();
        }

        handleTap(r, c) {
            if (!this.isPlaying) return;
            this.toggleAt(this.board, r, c);
            this.moves++;
            this.hintKey = null;

            // Because XOR toggles are self-inverse and commutative, flipping membership tracks exact remaining solution!
            const key = `${r},${c}`;
            if (this.solutionToggles.has(key)) this.solutionToggles.delete(key);
            else this.solutionToggles.add(key);

            if (window.sounds) window.sounds.playTone(this.board[r][c] ? 580 : 360, 'sine', 0.06, 0.07);
            this.render();

            const allOff = this.board.every(row => row.every(v => v === 0));
            if (allOff) {
                this.isPlaying = false;
                this.wins++;
                if (this.winsEl) this.winsEl.textContent = this.wins;
                if (window.ScoreStorage) window.ScoreStorage.set('lightsoutWins', this.wins);

                if (window.celebrateWin) {
                    window.celebrateWin({
                        title: 'LIGHTS OUT!',
                        subtitle: this.moves <= this.parMoves ? 'Optimal solve — right on Par!' : 'Every single light switched off!',
                        trophy: '💡',
                        stats: [
                            { label: 'Moves', val: this.moves },
                            { label: 'Par', val: this.parMoves },
                            { label: 'Solved', val: this.wins }
                        ],
                        onRestart: () => this.newPuzzle()
                    });
                }
            }
        }

        giveHint() {
            if (!this.isPlaying || this.solutionToggles.size === 0) return;
            const first = this.solutionToggles.values().next().value;
            this.hintKey = first;
            if (window.sounds) window.sounds.score();
            this.render();
        }

        render() {
            if (!this.gridEl) return;
            if (this.movesEl) this.movesEl.textContent = this.moves;
            if (this.parEl) this.parEl.textContent = this.parMoves;

            this.gridEl.innerHTML = '';
            this.gridEl.style.gridTemplateColumns = `repeat(${this.size}, 1fr)`;

            for (let r = 0; r < this.size; r++) {
                for (let c = 0; c < this.size; c++) {
                    const btn = document.createElement('button');
                    btn.type = 'button';
                    const isOn = this.board[r][c] === 1;
                    const isHint = this.hintKey === `${r},${c}`;
                    btn.className = 'lightsout-cell' + (isOn ? ' on' : '') + (isHint ? ' hint-pulse' : '');
                    btn.addEventListener('click', () => this.handleTap(r, c));
                    this.gridEl.appendChild(btn);
                }
            }
        }
    }

    document.addEventListener('DOMContentLoaded', () => {
        const game = new LightsOutGame();
        if (window.arcadeApp) window.arcadeApp.registerGame('lightsout', game);
    });
})();
