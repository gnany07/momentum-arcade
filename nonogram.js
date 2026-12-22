// Momentum Arcade — Nonogram (Picross) Logic Grid Game
(function () {
    const CURATED_5X5 = [
        { name: 'Heart',   grid: ['01010', '11111', '11111', '01110', '00100'] },
        { name: 'Smile',   grid: ['01010', '01010', '00000', '10001', '01110'] },
        { name: 'House',   grid: ['00100', '01110', '11111', '10101', '11111'] },
        { name: 'Crown',   grid: ['10101', '11111', '11111', '01110', '01110'] },
        { name: 'Rocket',  grid: ['00100', '01110', '01010', '11111', '10101'] },
        { name: 'Cup',     grid: ['11110', '11111', '11110', '01100', '11110'] },
        { name: 'Star',    grid: ['00100', '11111', '01110', '01010', '10001'] },
        { name: 'Key',     grid: ['01100', '10010', '01111', '00010', '00001'] }
    ];

    class NonogramGame {
        constructor() {
            this.size = 5;
            this.solution = [];
            this.board = []; // 0 = empty, 1 = filled, 2 = marked X
            this.rowClues = [];
            this.colClues = [];
            this.markMode = false;
            this.mistakes = 0;
            this.solvedCount = 0;
            this.puzzleName = '';
            this.isPlaying = false;
            this.seconds = 0;
            this.timerInterval = null;
            this.isDragging = false;
            this.dragValue = 1;

            this.gridEl = document.getElementById('nonogramGrid');
            this.winsEl = document.getElementById('nonogramWins');
            this.timerEl = document.getElementById('nonogramTimer');
            this.progressEl = document.getElementById('nonogramProgress');
            this.markBtn = document.getElementById('nonogramMarkToggle');

            if (!this.gridEl) return;
            this.loadStats();
            this.bindEvents();
            this.newPuzzle();
        }

        loadStats() {
            if (window.ScoreStorage) {
                window.ScoreStorage.get('nonogramWins', (v) => {
                    this.solvedCount = v || 0;
                    if (this.winsEl) this.winsEl.textContent = this.solvedCount;
                });
            }
        }

        bindEvents() {
            document.querySelectorAll('#nonogramSizeGroup .diff-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    document.querySelectorAll('#nonogramSizeGroup .diff-btn').forEach(b => b.classList.remove('active'));
                    btn.classList.add('active');
                    this.size = parseInt(btn.dataset.size, 10) || 5;
                    this.newPuzzle();
                });
            });

            if (this.markBtn) {
                this.markBtn.addEventListener('click', () => {
                    this.markMode = !this.markMode;
                    this.markBtn.classList.toggle('active', this.markMode);
                    this.markBtn.textContent = this.markMode ? '✕ Mark Mode: ON' : '⬛ Fill Mode';
                });
            }

            const newBtn = document.getElementById('newNonogram');
            if (newBtn) newBtn.addEventListener('click', () => this.newPuzzle());

            const hintBtn = document.getElementById('hintNonogram');
            if (hintBtn) hintBtn.addEventListener('click', () => this.giveHint());

            const clearBtn = document.getElementById('clearNonogram');
            if (clearBtn) clearBtn.addEventListener('click', () => {
                this.board = Array.from({ length: this.size }, () => Array(this.size).fill(0));
                this.render();
                if (window.sounds) window.sounds.move();
            });

            window.addEventListener('mouseup', () => { this.isDragging = false; });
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

        pause() {
            this.stopTimer();
        }

        updateTimerDisplay() {
            if (!this.timerEl) return;
            const m = Math.floor(this.seconds / 60);
            const s = this.seconds % 60;
            this.timerEl.textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
        }

        computeLineClues(line) {
            const clues = [];
            let run = 0;
            for (const v of line) {
                if (v === 1) run++;
                else if (run > 0) { clues.push(run); run = 0; }
            }
            if (run > 0) clues.push(run);
            return clues.length ? clues : [0];
        }

        generateSolution(size) {
            if (size === 5 && Math.random() < 0.7) {
                const pick = CURATED_5X5[Math.floor(Math.random() * CURATED_5X5.length)];
                this.puzzleName = pick.name;
                return pick.grid.map(row => row.split('').map(Number));
            }
            this.puzzleName = `${size}×${size} Pattern`;
            const density = size === 5 ? 0.58 : (size === 7 ? 0.54 : 0.52);
            let grid;
            for (let attempt = 0; attempt < 15; attempt++) {
                grid = Array.from({ length: size }, () =>
                    Array.from({ length: size }, () => (Math.random() < density ? 1 : 0))
                );
                // Ensure every row and column has at least 1 filled cell
                const validRows = grid.every(r => r.some(v => v === 1));
                const validCols = Array.from({ length: size }, (_, c) => grid.some(r => r[c] === 1)).every(Boolean);
                if (validRows && validCols) return grid;
            }
            return grid;
        }

        newPuzzle() {
            this.solution = this.generateSolution(this.size);
            this.board = Array.from({ length: this.size }, () => Array(this.size).fill(0));
            this.rowClues = this.solution.map(row => this.computeLineClues(row));
            this.colClues = Array.from({ length: this.size }, (_, c) =>
                this.computeLineClues(this.solution.map(r => r[c]))
            );
            this.isPlaying = true;
            this.seconds = 0;
            this.updateTimerDisplay();
            this.startTimer();
            this.render();
        }

        isLineSatisfied(currentLine, targetClues) {
            const cur = this.computeLineClues(currentLine.map(v => (v === 1 ? 1 : 0)));
            return cur.length === targetClues.length && cur.every((v, i) => v === targetClues[i]);
        }

        applyCell(r, c, value) {
            if (!this.isPlaying) return;
            if (this.board[r][c] === value) return;
            this.board[r][c] = value;
            if (window.sounds) window.sounds.playTone(value === 1 ? 520 : 300, 'sine', 0.05, 0.06);
            this.render();
            this.checkWin();
        }

        giveHint() {
            if (!this.isPlaying) return;
            const candidates = [];
            for (let r = 0; r < this.size; r++) {
                for (let c = 0; c < this.size; c++) {
                    const want = this.solution[r][c];
                    const cur = this.board[r][c] === 1 ? 1 : 0;
                    if (want !== cur) candidates.push({ r, c, want });
                }
            }
            if (!candidates.length) return;
            const pick = candidates[Math.floor(Math.random() * candidates.length)];
            this.board[pick.r][pick.c] = pick.want === 1 ? 1 : 2;
            if (window.sounds) window.sounds.score();
            this.render();
            this.checkWin();
        }

        checkWin() {
            for (let r = 0; r < this.size; r++) {
                if (!this.isLineSatisfied(this.board[r], this.rowClues[r])) return;
            }
            for (let c = 0; c < this.size; c++) {
                const col = this.board.map(row => row[c]);
                if (!this.isLineSatisfied(col, this.colClues[c])) return;
            }
            this.isPlaying = false;
            this.stopTimer();
            this.solvedCount++;
            if (this.winsEl) this.winsEl.textContent = this.solvedCount;
            if (window.ScoreStorage) window.ScoreStorage.set('nonogramWins', this.solvedCount);

            if (window.celebrateWin) {
                window.celebrateWin({
                    title: 'NONOGRAM SOLVED!',
                    subtitle: `Revealed "${this.puzzleName}"!`,
                    trophy: '🖼️',
                    stats: [
                        { label: 'Grid', val: `${this.size}×${this.size}` },
                        { label: 'Time', val: this.timerEl ? this.timerEl.textContent : '00:00' },
                        { label: 'Solved', val: this.solvedCount }
                    ],
                    onRestart: () => this.newPuzzle()
                });
            }
        }

        render() {
            if (!this.gridEl) return;
            const totalTarget = this.solution.flat().filter(v => v === 1).length;
            const filledNow = this.board.flat().filter(v => v === 1).length;
            if (this.progressEl) this.progressEl.textContent = `${filledNow} / ${totalTarget}`;

            this.gridEl.innerHTML = '';
            this.gridEl.style.gridTemplateColumns = `auto repeat(${this.size}, 1fr)`;
            this.gridEl.dataset.size = String(this.size);

            // Top-left empty corner
            const corner = document.createElement('div');
            corner.className = 'nono-corner';
            this.gridEl.appendChild(corner);

            // Column clues
            for (let c = 0; c < this.size; c++) {
                const colEl = document.createElement('div');
                const colLine = this.board.map(row => row[c]);
                const done = this.isLineSatisfied(colLine, this.colClues[c]);
                colEl.className = 'nono-col-clue' + (done ? ' satisfied' : '');
                colEl.innerHTML = this.colClues[c].map(n => `<span>${n}</span>`).join('');
                this.gridEl.appendChild(colEl);
            }

            // Rows
            for (let r = 0; r < this.size; r++) {
                const rowClueEl = document.createElement('div');
                const done = this.isLineSatisfied(this.board[r], this.rowClues[r]);
                rowClueEl.className = 'nono-row-clue' + (done ? ' satisfied' : '');
                rowClueEl.innerHTML = this.rowClues[r].map(n => `<span>${n}</span>`).join('');
                this.gridEl.appendChild(rowClueEl);

                for (let c = 0; c < this.size; c++) {
                    const cell = document.createElement('button');
                    cell.type = 'button';
                    const val = this.board[r][c];
                    cell.className = 'nono-cell' +
                        (val === 1 ? ' filled' : '') +
                        (val === 2 ? ' marked' : '') +
                        (this.size === 10 && c === 4 ? ' guide-right' : '') +
                        (this.size === 10 && r === 4 ? ' guide-bottom' : '');
                    cell.textContent = val === 2 ? '✕' : '';

                    cell.addEventListener('mousedown', (e) => {
                        e.preventDefault();
                        const rightClick = e.button === 2;
                        const targetTool = (rightClick || this.markMode) ? 2 : 1;
                        this.dragValue = this.board[r][c] === targetTool ? 0 : targetTool;
                        this.isDragging = true;
                        this.applyCell(r, c, this.dragValue);
                    });
                    cell.addEventListener('mouseenter', () => {
                        if (this.isDragging) this.applyCell(r, c, this.dragValue);
                    });
                    cell.addEventListener('contextmenu', (e) => e.preventDefault());

                    this.gridEl.appendChild(cell);
                }
            }
        }
    }

    document.addEventListener('DOMContentLoaded', () => {
        const game = new NonogramGame();
        if (window.arcadeApp) window.arcadeApp.registerGame('nonogram', game);
    });
})();
