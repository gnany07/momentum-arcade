// Momentum Arcade — Crown Queens (LinkedIn-style N-Queens with Color Regions)
(function () {
    const REGION_COLORS = [
        'rgba(99, 102, 241, 0.36)',  // Indigo
        'rgba(16, 185, 129, 0.36)',  // Emerald
        'rgba(245, 158, 11, 0.36)',  // Amber
        'rgba(236, 72, 153, 0.36)',  // Pink
        'rgba(6, 182, 212, 0.36)',   // Cyan
        'rgba(168, 85, 247, 0.36)',  // Purple
        'rgba(244, 63, 94, 0.36)',   // Rose
        'rgba(132, 204, 22, 0.36)'   // Lime
    ];

    class QueensGame {
        constructor() {
            this.size = 6;
            this.solutionCols = []; // solutionCols[r] = c
            this.regions = [];      // regions[r][c] = 0..size-1
            this.board = [];        // 0 = empty, 1 = X mark, 2 = Crown
            this.history = [];
            this.wins = 0;
            this.isPlaying = false;
            this.seconds = 0;
            this.timerInterval = null;

            this.gridEl = document.getElementById('queensGrid');
            this.countEl = document.getElementById('queensPlaced');
            this.winsEl = document.getElementById('queensWins');
            this.timerEl = document.getElementById('queensTimer');

            if (!this.gridEl) return;
            this.loadStats();
            this.bindEvents();
            this.newPuzzle();
        }

        loadStats() {
            if (window.ScoreStorage) {
                window.ScoreStorage.get('queensWins', (v) => {
                    this.wins = v || 0;
                    if (this.winsEl) this.winsEl.textContent = this.wins;
                });
            }
        }

        bindEvents() {
            document.querySelectorAll('#queensSizeGroup .diff-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    document.querySelectorAll('#queensSizeGroup .diff-btn').forEach(b => b.classList.remove('active'));
                    btn.classList.add('active');
                    this.size = parseInt(btn.dataset.size, 10) || 6;
                    this.newPuzzle();
                });
            });

            const newBtn = document.getElementById('newQueens');
            if (newBtn) newBtn.addEventListener('click', () => this.newPuzzle());

            const undoBtn = document.getElementById('undoQueens');
            if (undoBtn) undoBtn.addEventListener('click', () => this.undo());

            const hintBtn = document.getElementById('hintQueens');
            if (hintBtn) hintBtn.addEventListener('click', () => this.giveHint());

            const clearBtn = document.getElementById('clearQueens');
            if (clearBtn) clearBtn.addEventListener('click', () => {
                this.history = [];
                this.board = Array.from({ length: this.size }, () => Array(this.size).fill(0));
                this.render();
                if (window.sounds) window.sounds.move();
            });
        }

        startTimer() {
            this.stopTimer();
            this.timerInterval = setInterval(() => {
                this.seconds++;
                this.updateTimerDisplay();
            }, 1000);
        }

        stopTimer() {
            if (this.timerInterval) {
                clearInterval(this.timerInterval);
                this.timerInterval = null;
            }
        }

        pause() { this.stopTimer(); }

        updateTimerDisplay() {
            if (!this.timerEl) return;
            const m = Math.floor(this.seconds / 60);
            const s = this.seconds % 60;
            this.timerEl.textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
        }

        // Generates a valid placement where 1 queen per row/col and no two queens are adjacent (incl. diagonally)
        generateValidQueens(n) {
            const cols = Array(n).fill(-1);
            const used = new Set();

            const solve = (row) => {
                if (row === n) return true;
                const order = Array.from({ length: n }, (_, i) => i).sort(() => Math.random() - 0.5);
                for (const c of order) {
                    if (used.has(c)) continue;
                    // No touching previous row's queen (within 1 col diagonally)
                    if (row > 0 && Math.abs(cols[row - 1] - c) <= 1) continue;
                    cols[row] = c;
                    used.add(c);
                    if (solve(row + 1)) return true;
                    used.delete(c);
                    cols[row] = -1;
                }
                return false;
            };

            solve(0);
            return cols;
        }

        // Grows n contiguous organic color regions seeded at each queen's cell
        generateRegions(n, queenCols) {
            const reg = Array.from({ length: n }, () => Array(n).fill(-1));
            const frontiers = Array.from({ length: n }, () => []);

            for (let r = 0; r < n; r++) {
                const c = queenCols[r];
                reg[r][c] = r;
                frontiers[r].push([r, c]);
            }

            const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
            let remaining = n * n - n;
            while (remaining > 0) {
                const order = Array.from({ length: n }, (_, i) => i).sort(() => Math.random() - 0.5);
                for (const id of order) {
                    const list = frontiers[id];
                    if (!list.length) continue;
                    const idx = Math.floor(Math.random() * list.length);
                    const [cr, cc] = list[idx];
                    const neighbors = dirs
                        .map(([dr, dc]) => [cr + dr, cc + dc])
                        .filter(([nr, nc]) => nr >= 0 && nr < n && nc >= 0 && nc < n && reg[nr][nc] === -1);
                    if (neighbors.length === 0) {
                        list.splice(idx, 1);
                    } else {
                        const [nr, nc] = neighbors[Math.floor(Math.random() * neighbors.length)];
                        reg[nr][nc] = id;
                        list.push([nr, nc]);
                        remaining--;
                        if (remaining === 0) break;
                    }
                }
            }
            return reg;
        }

        newPuzzle() {
            this.solutionCols = this.generateValidQueens(this.size);
            this.regions = this.generateRegions(this.size, this.solutionCols);
            this.board = Array.from({ length: this.size }, () => Array(this.size).fill(0));
            this.history = [];
            this.isPlaying = true;
            this.seconds = 0;
            this.updateTimerDisplay();
            this.startTimer();
            this.render();
        }

        getConflicts() {
            const conflicts = new Set();
            const crowns = [];
            for (let r = 0; r < this.size; r++) {
                for (let c = 0; c < this.size; c++) {
                    if (this.board[r][c] === 2) crowns.push({ r, c, reg: this.regions[r][c] });
                }
            }
            for (let i = 0; i < crowns.length; i++) {
                for (let j = i + 1; j < crowns.length; j++) {
                    const a = crowns[i], b = crowns[j];
                    const sameRow = a.r === b.r;
                    const sameCol = a.c === b.c;
                    const sameReg = a.reg === b.reg;
                    const touching = Math.abs(a.r - b.r) <= 1 && Math.abs(a.c - b.c) <= 1;
                    if (sameRow || sameCol || sameReg || touching) {
                        conflicts.add(`${a.r},${a.c}`);
                        conflicts.add(`${b.r},${b.c}`);
                    }
                }
            }
            return { conflicts, crowns };
        }

        cycleCell(r, c, rightClick = false) {
            if (!this.isPlaying) return;
            const prev = this.board[r][c];
            this.history.push({ r, c, prev });
            if (rightClick) {
                this.board[r][c] = prev === 1 ? 0 : 1;
            } else {
                this.board[r][c] = (prev + 1) % 3; // 0 -> 1 (X) -> 2 (Crown) -> 0
            }
            if (window.sounds) {
                if (this.board[r][c] === 2) window.sounds.playTone(620, 'triangle', 0.08, 0.09);
                else window.sounds.move();
            }
            this.render();
            this.checkWin();
        }

        undo() {
            if (!this.isPlaying || !this.history.length) return;
            const last = this.history.pop();
            this.board[last.r][last.c] = last.prev;
            if (window.sounds) window.sounds.move();
            this.render();
        }

        giveHint() {
            if (!this.isPlaying) return;
            for (let r = 0; r < this.size; r++) {
                const c = this.solutionCols[r];
                if (this.board[r][c] !== 2) {
                    // Clear any misplaced crown in this row first
                    for (let cc = 0; cc < this.size; cc++) {
                        if (this.board[r][cc] === 2) this.board[r][cc] = 0;
                    }
                    this.board[r][c] = 2;
                    if (window.sounds) window.sounds.score();
                    this.render();
                    this.checkWin();
                    return;
                }
            }
        }

        checkWin() {
            const { conflicts, crowns } = this.getConflicts();
            if (crowns.length !== this.size || conflicts.size > 0) return;

            this.isPlaying = false;
            this.stopTimer();
            this.wins++;
            if (this.winsEl) this.winsEl.textContent = this.wins;
            if (window.ScoreStorage) window.ScoreStorage.set('queensWins', this.wins);

            if (window.celebrateWin) {
                window.celebrateWin({
                    title: 'CROWN VICTORY!',
                    subtitle: `All ${this.size} Queens placed with zero conflicts!`,
                    trophy: '👑',
                    stats: [
                        { label: 'Board', val: `${this.size}×${this.size}` },
                        { label: 'Time', val: this.timerEl ? this.timerEl.textContent : '00:00' },
                        { label: 'Solved', val: this.wins }
                    ],
                    onRestart: () => this.newPuzzle()
                });
            }
        }

        render() {
            if (!this.gridEl) return;
            const { conflicts, crowns } = this.getConflicts();
            if (this.countEl) this.countEl.textContent = `${crowns.length} / ${this.size}`;

            this.gridEl.innerHTML = '';
            this.gridEl.style.gridTemplateColumns = `repeat(${this.size}, 1fr)`;

            for (let r = 0; r < this.size; r++) {
                for (let c = 0; c < this.size; c++) {
                    const cell = document.createElement('button');
                    cell.type = 'button';
                    const regId = this.regions[r][c];
                    const val = this.board[r][c];
                    const isConflict = conflicts.has(`${r},${c}`);

                    cell.className = 'queens-cell' +
                        (val === 2 ? ' has-crown' : '') +
                        (val === 1 ? ' has-x' : '') +
                        (isConflict ? ' conflict' : '');
                    cell.style.background = REGION_COLORS[regId % REGION_COLORS.length];

                    // Bold borders between different color regions
                    if (r === 0 || this.regions[r - 1][c] !== regId) cell.style.borderTop = '2.5px solid rgba(255,255,255,0.65)';
                    if (r === this.size - 1 || this.regions[r + 1][c] !== regId) cell.style.borderBottom = '2.5px solid rgba(255,255,255,0.65)';
                    if (c === 0 || this.regions[r][c - 1] !== regId) cell.style.borderLeft = '2.5px solid rgba(255,255,255,0.65)';
                    if (c === this.size - 1 || this.regions[r][c + 1] !== regId) cell.style.borderRight = '2.5px solid rgba(255,255,255,0.65)';

                    cell.textContent = val === 2 ? '👑' : (val === 1 ? '✕' : '');
                    cell.addEventListener('click', () => this.cycleCell(r, c, false));
                    cell.addEventListener('contextmenu', (e) => {
                        e.preventDefault();
                        this.cycleCell(r, c, true);
                    });

                    this.gridEl.appendChild(cell);
                }
            }
        }
    }

    document.addEventListener('DOMContentLoaded', () => {
        const game = new QueensGame();
        if (window.arcadeApp) window.arcadeApp.registerGame('queens', game);
    });
})();
