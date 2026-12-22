// Momentum Arcade — Tower of Hanoi Recursive Thinking Puzzle
(function () {
    const DISC_COLORS = [
        'linear-gradient(90deg, #38bdf8, #0ea5e9)',
        'linear-gradient(90deg, #818cf8, #6366f1)',
        'linear-gradient(90deg, #a855f7, #9333ea)',
        'linear-gradient(90deg, #ec4899, #db2777)',
        'linear-gradient(90deg, #f43f5e, #e11d48)',
        'linear-gradient(90deg, #f59e0b, #d97706)',
        'linear-gradient(90deg, #10b981, #059669)'
    ];

    class HanoiGame {
        constructor() {
            this.discCount = 4;
            this.pegs = [[], [], []];
            this.selectedPeg = null;
            this.moves = 0;
            this.history = [];
            this.wins = 0;
            this.isPlaying = false;
            this.autoTimer = null;

            this.stageEl = document.getElementById('hanoiStage');
            this.movesEl = document.getElementById('hanoiMoves');
            this.optimalEl = document.getElementById('hanoiOptimal');
            this.winsEl = document.getElementById('hanoiWins');

            if (!this.stageEl) return;
            this.loadStats();
            this.bindEvents();
            this.newGame();
        }

        loadStats() {
            if (window.ScoreStorage) {
                window.ScoreStorage.get('hanoiWins', (v) => {
                    this.wins = v || 0;
                    if (this.winsEl) this.winsEl.textContent = this.wins;
                });
            }
        }

        bindEvents() {
            document.querySelectorAll('#hanoiDiscGroup .diff-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    document.querySelectorAll('#hanoiDiscGroup .diff-btn').forEach(b => b.classList.remove('active'));
                    btn.classList.add('active');
                    this.discCount = parseInt(btn.dataset.discs, 10) || 4;
                    this.newGame();
                });
            });

            const resetBtn = document.getElementById('resetHanoi');
            if (resetBtn) resetBtn.addEventListener('click', () => this.newGame());

            const undoBtn = document.getElementById('undoHanoi');
            if (undoBtn) undoBtn.addEventListener('click', () => this.undo());

            const hintBtn = document.getElementById('hintHanoi');
            if (hintBtn) hintBtn.addEventListener('click', () => this.doOptimalHint());

            window.addEventListener('keydown', (e) => {
                if (!window.arcadeApp || !window.arcadeApp.isGameActive('hanoi')) return;
                if (!this.isPlaying) return;
                const tag = (e.target && e.target.tagName) || '';
                if (tag === 'INPUT' || tag === 'TEXTAREA') return;
                if (e.key === '1' || e.key === '2' || e.key === '3') {
                    e.preventDefault();
                    this.clickPeg(parseInt(e.key, 10) - 1);
                }
            });
        }

        pause() {
            if (this.autoTimer) {
                clearInterval(this.autoTimer);
                this.autoTimer = null;
            }
        }

        newGame() {
            this.pause();
            this.pegs = [[], [], []];
            for (let d = this.discCount; d >= 1; d--) {
                this.pegs[0].push(d);
            }
            this.selectedPeg = null;
            this.moves = 0;
            this.history = [];
            this.isPlaying = true;
            this.render();
        }

        clickPeg(idx) {
            if (!this.isPlaying) return;
            if (this.selectedPeg === null) {
                if (this.pegs[idx].length === 0) return;
                this.selectedPeg = idx;
                if (window.sounds) window.sounds.playTone(440, 'sine', 0.05, 0.06);
                this.render();
                return;
            }

            if (this.selectedPeg === idx) {
                this.selectedPeg = null;
                this.render();
                return;
            }

            const fromPeg = this.pegs[this.selectedPeg];
            const toPeg = this.pegs[idx];
            const disc = fromPeg[fromPeg.length - 1];
            const topDest = toPeg.length ? toPeg[toPeg.length - 1] : Infinity;

            if (disc < topDest) {
                fromPeg.pop();
                toPeg.push(disc);
                this.history.push({ from: this.selectedPeg, to: idx });
                this.moves++;
                this.selectedPeg = null;
                if (window.sounds) window.sounds.playTone(320 + (this.discCount - disc) * 65, 'triangle', 0.08, 0.09);
                this.render();
                this.checkWin();
            } else {
                if (window.sounds) window.sounds.lostLife();
                if (window.showToast) window.showToast('Cannot place a larger disc on top of a smaller disc!', '🚫', 1800);
                this.selectedPeg = null;
                this.render();
            }
        }

        undo() {
            if (!this.isPlaying || !this.history.length) return;
            const last = this.history.pop();
            const disc = this.pegs[last.to].pop();
            this.pegs[last.from].push(disc);
            this.moves = Math.max(0, this.moves - 1);
            this.selectedPeg = null;
            if (window.sounds) window.sounds.move();
            this.render();
        }

        // Computes the exact next optimal move from ANY legal Hanoi state toward Peg 2 (index 2)!
        findNextOptimalMove() {
            const loc = {};
            for (let p = 0; p < 3; p++) {
                for (const d of this.pegs[p]) loc[d] = p;
            }
            const getMove = (n, target) => {
                if (n === 0) return null;
                const cur = loc[n];
                if (cur === target) return getMove(n - 1, target);
                const aux = 3 - cur - target;
                const sub = getMove(n - 1, aux);
                if (sub) return sub;
                return { from: cur, to: target };
            };
            return getMove(this.discCount, 2);
        }

        doOptimalHint() {
            if (!this.isPlaying) return;
            const mv = this.findNextOptimalMove();
            if (!mv) return;
            this.selectedPeg = mv.from;
            this.clickPeg(mv.to);
        }

        checkWin() {
            if (this.pegs[2].length !== this.discCount) return;
            this.isPlaying = false;
            this.wins++;
            const optimal = Math.pow(2, this.discCount) - 1;
            if (this.winsEl) this.winsEl.textContent = this.wins;
            if (window.ScoreStorage) window.ScoreStorage.set('hanoiWins', this.wins);

            if (window.celebrateWin) {
                window.celebrateWin({
                    title: 'TOWER COMPLETE!',
                    subtitle: this.moves === optimal ? 'Flawless optimal recursive solve!' : `Moved all ${this.discCount} discs to Peg C!`,
                    trophy: '🗼',
                    stats: [
                        { label: 'Moves', val: this.moves },
                        { label: 'Optimal', val: optimal },
                        { label: 'Solved', val: this.wins }
                    ],
                    onRestart: () => this.newGame()
                });
            }
        }

        render() {
            if (!this.stageEl) return;
            const optimal = Math.pow(2, this.discCount) - 1;
            if (this.movesEl) this.movesEl.textContent = this.moves;
            if (this.optimalEl) this.optimalEl.textContent = optimal;

            const labels = ['Peg A (1)', 'Peg B (2)', 'Peg C (3) ★'];
            this.stageEl.innerHTML = '';

            for (let p = 0; p < 3; p++) {
                const pegCol = document.createElement('button');
                pegCol.type = 'button';
                pegCol.className = 'hanoi-peg-col' + (this.selectedPeg === p ? ' selected' : '') + (p === 2 ? ' target-peg' : '');

                const rod = document.createElement('div');
                rod.className = 'hanoi-rod';
                pegCol.appendChild(rod);

                const stack = document.createElement('div');
                stack.className = 'hanoi-disc-stack';

                this.pegs[p].forEach((discSize, idx) => {
                    const discEl = document.createElement('div');
                    const isTopSelected = this.selectedPeg === p && idx === this.pegs[p].length - 1;
                    discEl.className = 'hanoi-disc' + (isTopSelected ? ' lifted' : '');
                    const widthPct = 28 + (discSize / this.discCount) * 66;
                    discEl.style.width = `${widthPct}%`;
                    discEl.style.background = DISC_COLORS[(discSize - 1) % DISC_COLORS.length];
                    discEl.textContent = String(discSize);
                    stack.appendChild(discEl);
                });

                pegCol.appendChild(stack);

                const base = document.createElement('div');
                base.className = 'hanoi-base';
                base.textContent = labels[p];
                pegCol.appendChild(base);

                pegCol.addEventListener('click', () => this.clickPeg(p));
                this.stageEl.appendChild(pegCol);
            }
        }
    }

    document.addEventListener('DOMContentLoaded', () => {
        const game = new HanoiGame();
        if (window.arcadeApp) window.arcadeApp.registerGame('hanoi', game);
    });
})();
