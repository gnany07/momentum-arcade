// Momentum Arcade — KenKen (Calcudoku) Arithmetic Logic Puzzle
(function () {
    class KenKenGame {
        constructor() {
            this.size = 4;
            this.solution = [];
            this.board = [];
            this.cages = []; // { id, cells: [[r,c],...], op, target, label }
            this.cellToCage = [];
            this.selected = null; // [r, c]
            this.wins = 0;
            this.isPlaying = false;
            this.seconds = 0;
            this.timerInterval = null;

            this.gridEl = document.getElementById('kenkenGrid');
            this.numpadEl = document.getElementById('kenkenNumpad');
            this.winsEl = document.getElementById('kenkenWins');
            this.timerEl = document.getElementById('kenkenTimer');

            if (!this.gridEl) return;
            this.loadStats();
            this.bindEvents();
            this.newPuzzle();
        }

        loadStats() {
            if (window.ScoreStorage) {
                window.ScoreStorage.get('kenkenWins', (v) => {
                    this.wins = v || 0;
                    if (this.winsEl) this.winsEl.textContent = this.wins;
                });
            }
        }

        bindEvents() {
            document.querySelectorAll('#kenkenSizeGroup .diff-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    document.querySelectorAll('#kenkenSizeGroup .diff-btn').forEach(b => b.classList.remove('active'));
                    btn.classList.add('active');
                    this.size = parseInt(btn.dataset.size, 10) || 4;
                    this.newPuzzle();
                });
            });

            const newBtn = document.getElementById('newKenken');
            if (newBtn) newBtn.addEventListener('click', () => this.newPuzzle());

            const hintBtn = document.getElementById('hintKenken');
            if (hintBtn) hintBtn.addEventListener('click', () => this.giveHint());

            const checkBtn = document.getElementById('checkKenken');
            if (checkBtn) checkBtn.addEventListener('click', () => this.checkProgress());

            window.addEventListener('keydown', (e) => {
                if (!window.arcadeApp || !window.arcadeApp.isGameActive('kenken')) return;
                if (!this.isPlaying || !this.selected) return;
                const tag = (e.target && e.target.tagName) || '';
                if (tag === 'INPUT' || tag === 'TEXTAREA') return;

                const num = parseInt(e.key, 10);
                if (num >= 1 && num <= this.size) {
                    e.preventDefault();
                    this.setCellValue(num);
                } else if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') {
                    e.preventDefault();
                    this.setCellValue(0);
                } else if (e.key.startsWith('Arrow')) {
                    e.preventDefault();
                    let [r, c] = this.selected;
                    if (e.key === 'ArrowUp') r = (r + this.size - 1) % this.size;
                    if (e.key === 'ArrowDown') r = (r + 1) % this.size;
                    if (e.key === 'ArrowLeft') c = (c + this.size - 1) % this.size;
                    if (e.key === 'ArrowRight') c = (c + 1) % this.size;
                    this.selected = [r, c];
                    this.render();
                }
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

        generateLatinSquare(n) {
            const base = Array.from({ length: n }, (_, r) =>
                Array.from({ length: n }, (_, c) => ((r + c) % n) + 1)
            );
            // Shuffle rows, columns, and symbols to create random valid Latin squares
            const shuffle = (arr) => arr.sort(() => Math.random() - 0.5);
            const rowOrder = shuffle(Array.from({ length: n }, (_, i) => i));
            const colOrder = shuffle(Array.from({ length: n }, (_, i) => i));
            const symMap = shuffle(Array.from({ length: n }, (_, i) => i + 1));

            return rowOrder.map(r => colOrder.map(c => symMap[base[r][c] - 1]));
        }

        generateCages(n, sol) {
            const assigned = Array.from({ length: n }, () => Array(n).fill(-1));
            const cages = [];
            const dirs = [[1, 0], [0, 1], [-1, 0], [0, -1]];

            for (let r = 0; r < n; r++) {
                for (let c = 0; c < n; c++) {
                    if (assigned[r][c] !== -1) continue;
                    const id = cages.length;
                    const maxCage = Math.random() < 0.14 ? 1 : (Math.random() < 0.65 ? 2 : 3);
                    const cells = [[r, c]];
                    assigned[r][c] = id;

                    while (cells.length < maxCage) {
                        const [cr, cc] = cells[Math.floor(Math.random() * cells.length)];
                        const free = dirs
                            .map(([dr, dc]) => [cr + dr, cc + dc])
                            .filter(([nr, nc]) => nr >= 0 && nr < n && nc >= 0 && nc < n && assigned[nr][nc] === -1);
                        if (!free.length) break;
                        const [nr, nc] = free[Math.floor(Math.random() * free.length)];
                        assigned[nr][nc] = id;
                        cells.push([nr, nc]);
                    }

                    const vals = cells.map(([rr, cc]) => sol[rr][cc]);
                    let op = '';
                    let target = vals[0];
                    if (vals.length === 1) {
                        op = '';
                        target = vals[0];
                    } else if (vals.length === 2) {
                        const [a, b] = vals[0] >= vals[1] ? [vals[0], vals[1]] : [vals[1], vals[0]];
                        const choices = ['+', '−', '×'];
                        if (a % b === 0) choices.push('÷');
                        op = choices[Math.floor(Math.random() * choices.length)];
                        if (op === '+') target = a + b;
                        else if (op === '−') target = a - b;
                        else if (op === '×') target = a * b;
                        else target = a / b;
                    } else {
                        op = Math.random() < 0.6 ? '+' : '×';
                        target = op === '+' ? vals.reduce((x, y) => x + y, 0) : vals.reduce((x, y) => x * y, 1);
                    }

                    // Sort cells so label always sits in top-leftmost cell
                    cells.sort((p, q) => p[0] - q[0] || p[1] - q[1]);
                    cages.push({ id, cells, op, target, label: `${target}${op}` });
                }
            }

            return { cages, cellToCage: assigned };
        }

        newPuzzle() {
            this.solution = this.generateLatinSquare(this.size);
            const { cages, cellToCage } = this.generateCages(this.size, this.solution);
            this.cages = cages;
            this.cellToCage = cellToCage;
            this.board = Array.from({ length: this.size }, () => Array(this.size).fill(0));
            this.selected = [0, 0];
            this.isPlaying = true;
            this.seconds = 0;
            this.updateTimerDisplay();
            this.startTimer();
            this.renderNumpad();
            this.render();
        }

        setCellValue(val) {
            if (!this.isPlaying || !this.selected) return;
            const [r, c] = this.selected;
            this.board[r][c] = val;
            if (window.sounds) window.sounds.playTone(val ? 420 + val * 45 : 260, 'sine', 0.06, 0.07);
            this.render();
            this.checkWin();
        }

        isCageValid(cage) {
            const vals = cage.cells.map(([r, c]) => this.board[r][c]);
            if (vals.some(v => v === 0)) return null; // incomplete
            if (cage.op === '') return vals[0] === cage.target;
            if (cage.op === '+') return vals.reduce((a, b) => a + b, 0) === cage.target;
            if (cage.op === '×') return vals.reduce((a, b) => a * b, 1) === cage.target;
            const [a, b] = vals[0] >= vals[1] ? [vals[0], vals[1]] : [vals[1], vals[0]];
            if (cage.op === '−') return a - b === cage.target;
            if (cage.op === '÷') return b !== 0 && a / b === cage.target;
            return false;
        }

        getDuplicateCells() {
            const dup = new Set();
            for (let r = 0; r < this.size; r++) {
                const seen = {};
                for (let c = 0; c < this.size; c++) {
                    const v = this.board[r][c];
                    if (!v) continue;
                    if (seen[v] !== undefined) { dup.add(`${r},${c}`); dup.add(`${r},${seen[v]}`); }
                    else seen[v] = c;
                }
            }
            for (let c = 0; c < this.size; c++) {
                const seen = {};
                for (let r = 0; r < this.size; r++) {
                    const v = this.board[r][c];
                    if (!v) continue;
                    if (seen[v] !== undefined) { dup.add(`${r},${c}`); dup.add(`${seen[v]},${c}`); }
                    else seen[v] = r;
                }
            }
            return dup;
        }

        giveHint() {
            if (!this.isPlaying) return;
            const wrong = [];
            for (let r = 0; r < this.size; r++) {
                for (let c = 0; c < this.size; c++) {
                    if (this.board[r][c] !== this.solution[r][c]) wrong.push([r, c]);
                }
            }
            if (!wrong.length) return;
            const [r, c] = wrong[Math.floor(Math.random() * wrong.length)];
            this.board[r][c] = this.solution[r][c];
            this.selected = [r, c];
            if (window.sounds) window.sounds.score();
            this.render();
            this.checkWin();
        }

        checkProgress() {
            const dups = this.getDuplicateCells();
            const badCages = this.cages.filter(cg => this.isCageValid(cg) === false).length;
            if (dups.size === 0 && badCages === 0) {
                if (window.showToast) window.showToast('Looking great! No conflicts found so far.', '✅');
            } else {
                if (window.showToast) window.showToast(`Found ${dups.size} row/col conflict(s) and ${badCages} cage mismatch(es).`, '⚠️');
            }
        }

        checkWin() {
            if (this.board.some(row => row.some(v => v === 0))) return;
            if (this.getDuplicateCells().size > 0) return;
            if (!this.cages.every(cg => this.isCageValid(cg) === true)) return;

            this.isPlaying = false;
            this.stopTimer();
            this.wins++;
            if (this.winsEl) this.winsEl.textContent = this.wins;
            if (window.ScoreStorage) window.ScoreStorage.set('kenkenWins', this.wins);

            if (window.celebrateWin) {
                window.celebrateWin({
                    title: 'KENKEN SOLVED!',
                    subtitle: `All ${this.cages.length} arithmetic cages verified!`,
                    trophy: '➕',
                    stats: [
                        { label: 'Grid', val: `${this.size}×${this.size}` },
                        { label: 'Time', val: this.timerEl ? this.timerEl.textContent : '00:00' },
                        { label: 'Solved', val: this.wins }
                    ],
                    onRestart: () => this.newPuzzle()
                });
            }
        }

        renderNumpad() {
            if (!this.numpadEl) return;
            this.numpadEl.innerHTML = '';
            for (let n = 1; n <= this.size; n++) {
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'num-key';
                btn.textContent = String(n);
                btn.addEventListener('click', () => this.setCellValue(n));
                this.numpadEl.appendChild(btn);
            }
            const erase = document.createElement('button');
            erase.type = 'button';
            erase.className = 'num-key erase-key';
            erase.textContent = '⌫';
            erase.addEventListener('click', () => this.setCellValue(0));
            this.numpadEl.appendChild(erase);
        }

        render() {
            if (!this.gridEl) return;
            const dups = this.getDuplicateCells();
            const cageStatus = this.cages.map(cg => this.isCageValid(cg));

            this.gridEl.innerHTML = '';
            this.gridEl.style.gridTemplateColumns = `repeat(${this.size}, 1fr)`;

            for (let r = 0; r < this.size; r++) {
                for (let c = 0; c < this.size; c++) {
                    const cageId = this.cellToCage[r][c];
                    const cage = this.cages[cageId];
                    const isLabelCell = cage.cells[0][0] === r && cage.cells[0][1] === c;
                    const isSelected = this.selected && this.selected[0] === r && this.selected[1] === c;
                    const isInvalid = dups.has(`${r},${c}`) || cageStatus[cageId] === false;

                    const cell = document.createElement('button');
                    cell.type = 'button';
                    cell.className = 'kenken-cell' +
                        (isSelected ? ' selected' : '') +
                        (isInvalid ? ' invalid' : '') +
                        (cageStatus[cageId] === true ? ' cage-ok' : '');

                    if (r === 0 || this.cellToCage[r - 1][c] !== cageId) cell.style.borderTop = '2.5px solid #cbd5e1';
                    if (r === this.size - 1 || this.cellToCage[r + 1][c] !== cageId) cell.style.borderBottom = '2.5px solid #cbd5e1';
                    if (c === 0 || this.cellToCage[r][c - 1] !== cageId) cell.style.borderLeft = '2.5px solid #cbd5e1';
                    if (c === this.size - 1 || this.cellToCage[r][c + 1] !== cageId) cell.style.borderRight = '2.5px solid #cbd5e1';

                    cell.innerHTML = `
                        ${isLabelCell ? `<span class="kenken-cage-label">${cage.label}</span>` : ''}
                        <span class="kenken-val">${this.board[r][c] || ''}</span>
                    `;
                    cell.addEventListener('click', () => {
                        this.selected = [r, c];
                        this.render();
                    });
                    this.gridEl.appendChild(cell);
                }
            }
        }
    }

    document.addEventListener('DOMContentLoaded', () => {
        const game = new KenKenGame();
        if (window.arcadeApp) window.arcadeApp.registerGame('kenken', game);
    });
})();
