// Momentum Arcade — Memory Matrix & Musical Sequence Recall
(function () {
    const PENTATONIC = [261.63, 293.66, 329.63, 392.00, 440.00, 523.25, 587.33, 659.25, 783.99];

    class MemoryMatrixGame {
        constructor() {
            this.mode = 'pattern'; // 'pattern' | 'sequence'
            this.difficulty = 'medium'; // 'easy' | 'medium' | 'hard'
            this.level = 1;
            this.bestLevel = 1;
            this.lives = 3;
            this.gridSize = 3;
            this.phase = 'idle'; // 'idle' | 'showing' | 'input' | 'gameover'
            this.targetCells = []; // array of cell indices
            this.foundCells = new Set();
            this.wrongCells = new Set();
            this.seqStep = 0;
            this.timers = [];

            this.gridEl = document.getElementById('memoryMatrixGrid');
            this.levelEl = document.getElementById('memoryLevel');
            this.bestEl = document.getElementById('memoryBest');
            this.livesEl = document.getElementById('memoryLives');
            this.statusEl = document.getElementById('memoryStatus');

            if (!this.gridEl) return;
            this.loadStats();
            this.bindEvents();
            this.renderGrid();
        }

        loadStats() {
            if (window.ScoreStorage) {
                window.ScoreStorage.get('memoryMatrixBest', (v) => {
                    this.bestLevel = v || 1;
                    if (this.bestEl) this.bestEl.textContent = this.bestLevel;
                });
            }
        }

        bindEvents() {
            document.querySelectorAll('#memoryModeGroup .diff-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    document.querySelectorAll('#memoryModeGroup .diff-btn').forEach(b => b.classList.remove('active'));
                    btn.classList.add('active');
                    this.mode = btn.dataset.mode || 'pattern';
                    this.startGame();
                });
            });

            document.querySelectorAll('#memoryDiffGroup .diff-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    document.querySelectorAll('#memoryDiffGroup .diff-btn').forEach(b => b.classList.remove('active'));
                    btn.classList.add('active');
                    this.difficulty = btn.dataset.diff || 'medium';
                    this.startGame();
                });
            });

            const startBtn = document.getElementById('startMemoryMatrix');
            if (startBtn) startBtn.addEventListener('click', () => this.startGame());
        }

        clearTimers() {
            this.timers.forEach(t => clearTimeout(t));
            this.timers = [];
        }

        pause() {
            this.clearTimers();
        }

        startGame() {
            this.clearTimers();
            this.level = 1;
            this.lives = this.difficulty === 'easy' ? 4 : (this.difficulty === 'hard' ? 2 : 3);
            this.startLevel();
        }

        startLevel() {
            this.clearTimers();
            this.gridSize = this.level <= 2 ? 3 : (this.level <= 5 ? 4 : (this.level <= 9 ? 5 : 6));
            const totalCells = this.gridSize * this.gridSize;
            const bonusTiles = this.difficulty === 'hard' ? 1 : 0;
            const count = Math.min(totalCells - 2, 2 + this.level + bonusTiles);

            const pool = Array.from({ length: totalCells }, (_, i) => i).sort(() => Math.random() - 0.5);
            this.targetCells = pool.slice(0, count);
            this.foundCells = new Set();
            this.wrongCells = new Set();
            this.seqStep = 0;
            this.phase = 'showing';

            if (this.statusEl) {
                this.statusEl.textContent = this.mode === 'pattern'
                    ? `👀 Memorize the ${count} glowing tiles...`
                    : `👀 Watch the ${count}-step sequence carefully...`;
            }

            this.renderGrid();

            const speedFactor = this.difficulty === 'easy' ? 1.3 : (this.difficulty === 'hard' ? 0.72 : 1.0);
            if (this.mode === 'pattern') {
                const showDuration = Math.round(Math.max(850, 1550 - this.level * 45) * speedFactor);
                if (window.sounds) window.sounds.playTone(440, 'sine', 0.12, 0.08);
                this.timers.push(setTimeout(() => {
                    this.phase = 'input';
                    if (this.statusEl) this.statusEl.textContent = `🎯 Tap all ${count} tiles from memory!`;
                    this.renderGrid();
                }, showDuration));
            } else {
                const stepMs = Math.round(Math.max(360, 620 - this.level * 20) * speedFactor);
                this.targetCells.forEach((cellIdx, step) => {
                    this.timers.push(setTimeout(() => {
                        this.highlightSequenceCell(cellIdx, stepMs * 0.72);
                    }, 350 + step * stepMs));
                });
                this.timers.push(setTimeout(() => {
                    this.phase = 'input';
                    if (this.statusEl) this.statusEl.textContent = `🎵 Repeat the ${count}-tile sequence in order!`;
                    this.renderGrid();
                }, 400 + this.targetCells.length * stepMs));
            }
        }

        highlightSequenceCell(cellIdx, duration) {
            const cells = this.gridEl ? this.gridEl.querySelectorAll('.mmx-cell') : [];
            const el = cells[cellIdx];
            if (!el) return;
            el.classList.add('lit');
            const freq = PENTATONIC[cellIdx % PENTATONIC.length];
            if (window.sounds) window.sounds.playTone(freq, 'triangle', 0.18, 0.1);
            this.timers.push(setTimeout(() => el.classList.remove('lit'), duration));
        }

        handleTileClick(idx) {
            if (this.phase !== 'input') return;

            if (this.mode === 'pattern') {
                if (this.foundCells.has(idx) || this.wrongCells.has(idx)) return;
                if (this.targetCells.includes(idx)) {
                    this.foundCells.add(idx);
                    if (window.sounds) window.sounds.playTone(PENTATONIC[this.foundCells.size % PENTATONIC.length], 'triangle', 0.09, 0.09);
                    this.renderGrid();
                    if (this.foundCells.size === this.targetCells.length) {
                        this.advanceLevel();
                    }
                } else {
                    this.wrongCells.add(idx);
                    this.handleMistake();
                }
            } else {
                const expected = this.targetCells[this.seqStep];
                if (idx === expected) {
                    this.foundCells.add(idx);
                    this.seqStep++;
                    if (window.sounds) window.sounds.playTone(PENTATONIC[idx % PENTATONIC.length], 'triangle', 0.12, 0.1);
                    this.renderGrid();
                    if (this.seqStep === this.targetCells.length) {
                        this.advanceLevel();
                    }
                } else {
                    this.wrongCells.add(idx);
                    this.handleMistake();
                }
            }
        }

        handleMistake() {
            this.lives--;
            if (window.sounds) window.sounds.lostLife();
            this.renderGrid();

            if (this.lives <= 0) {
                this.phase = 'gameover';
                if (this.statusEl) this.statusEl.textContent = `Out of lives at Level ${this.level}!`;
                if (window.showGameOverModal) {
                    window.showGameOverModal({
                        title: 'MEMORY CHALLENGE OVER',
                        subtitle: `You reached Level ${this.level} (${this.mode === 'pattern' ? 'Pattern Grid' : 'Sequence Recall'})!`,
                        icon: '⚡',
                        stats: [
                            { label: 'Level', val: this.level },
                            { label: 'Best Level', val: this.bestLevel }
                        ],
                        onRestart: () => this.startGame()
                    });
                }
            } else {
                this.phase = 'showing';
                if (this.statusEl) this.statusEl.textContent = `Oops! ${this.lives} ❤️ left — retrying Level ${this.level}...`;
                this.timers.push(setTimeout(() => this.startLevel(), 900));
            }
        }

        advanceLevel() {
            this.phase = 'showing';
            this.level++;
            if (this.level > this.bestLevel) {
                this.bestLevel = this.level;
                if (this.bestEl) this.bestEl.textContent = this.bestLevel;
                if (window.ScoreStorage) window.ScoreStorage.set('memoryMatrixBest', this.bestLevel);
            }
            if (window.sounds) window.sounds.score();
            if (this.statusEl) this.statusEl.textContent = `✨ Perfect! Advancing to Level ${this.level}...`;
            this.timers.push(setTimeout(() => this.startLevel(), 750));
        }

        renderGrid() {
            if (!this.gridEl) return;
            if (this.levelEl) this.levelEl.textContent = this.level;
            if (this.livesEl) this.livesEl.textContent = '❤️'.repeat(Math.max(0, this.lives)) || '💔';

            const total = this.gridSize * this.gridSize;
            this.gridEl.innerHTML = '';
            this.gridEl.style.gridTemplateColumns = `repeat(${this.gridSize}, 1fr)`;

            for (let i = 0; i < total; i++) {
                const cell = document.createElement('button');
                cell.type = 'button';
                const showPattern = this.mode === 'pattern' && this.phase === 'showing' && this.targetCells.includes(i);
                const isFound = this.foundCells.has(i);
                const isWrong = this.wrongCells.has(i);

                cell.className = 'mmx-cell' +
                    (showPattern ? ' lit' : '') +
                    (isFound ? ' found' : '') +
                    (isWrong ? ' wrong' : '');

                if (this.mode === 'sequence' && isFound) {
                    const orderIdx = this.targetCells.indexOf(i);
                    cell.textContent = orderIdx !== -1 ? String(orderIdx + 1) : '';
                }

                cell.addEventListener('click', () => this.handleTileClick(i));
                this.gridEl.appendChild(cell);
            }
        }
    }

    document.addEventListener('DOMContentLoaded', () => {
        const game = new MemoryMatrixGame();
        if (window.arcadeApp) window.arcadeApp.registerGame('memorymatrix', game);
    });
})();
