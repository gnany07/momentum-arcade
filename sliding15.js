// Momentum Arcade — Sliding 15-Puzzle (3x3, 4x4, 5x5)
(function () {
    class Sliding15Game {
        constructor() {
            this.size = 4;
            this.tiles = []; // length size*size, 0 = blank
            this.moves = 0;
            this.wins = 0;
            this.seconds = 0;
            this.timerInterval = null;
            this.isPlaying = false;

            this.gridEl = document.getElementById('sliding15Grid');
            this.movesEl = document.getElementById('sliding15Moves');
            this.winsEl = document.getElementById('sliding15Wins');
            this.timerEl = document.getElementById('sliding15Timer');

            if (!this.gridEl) return;
            this.loadStats();
            this.bindEvents();
            this.newGame();
        }

        loadStats() {
            if (window.ScoreStorage) {
                window.ScoreStorage.get('sliding15Wins', (v) => {
                    this.wins = v || 0;
                    if (this.winsEl) this.winsEl.textContent = this.wins;
                });
            }
        }

        bindEvents() {
            document.querySelectorAll('#sliding15SizeGroup .diff-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    document.querySelectorAll('#sliding15SizeGroup .diff-btn').forEach(b => b.classList.remove('active'));
                    btn.classList.add('active');
                    this.size = parseInt(btn.dataset.size, 10) || 4;
                    this.newGame();
                });
            });

            const newBtn = document.getElementById('newSliding15');
            if (newBtn) newBtn.addEventListener('click', () => this.newGame());

            window.addEventListener('keydown', (e) => {
                if (!window.arcadeApp || !window.arcadeApp.isGameActive('sliding15')) return;
                if (!this.isPlaying) return;
                const tag = (e.target && e.target.tagName) || '';
                if (tag === 'INPUT' || tag === 'TEXTAREA') return;

                const blank = this.tiles.indexOf(0);
                const br = Math.floor(blank / this.size);
                const bc = blank % this.size;
                let tr = br, tc = bc;

                // Arrow key slides the neighboring tile INTO the empty slot
                if (e.key === 'ArrowUp' || e.key === 'w') tr = br + 1;
                else if (e.key === 'ArrowDown' || e.key === 's') tr = br - 1;
                else if (e.key === 'ArrowLeft' || e.key === 'a') tc = bc + 1;
                else if (e.key === 'ArrowRight' || e.key === 'd') tc = bc - 1;
                else return;

                if (tr >= 0 && tr < this.size && tc >= 0 && tc < this.size) {
                    e.preventDefault();
                    this.slideIndex(tr * this.size + tc);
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

        newGame() {
            const total = this.size * this.size;
            this.tiles = Array.from({ length: total }, (_, i) => (i === total - 1 ? 0 : i + 1));

            // Scramble via valid random moves so the puzzle is 100% mathematically solvable
            let blank = total - 1;
            let lastBlank = -1;
            const scrambleSteps = this.size === 3 ? 60 : (this.size === 4 ? 140 : 240);
            for (let s = 0; s < scrambleSteps; s++) {
                const br = Math.floor(blank / this.size);
                const bc = blank % this.size;
                const neighbors = [];
                if (br > 0) neighbors.push(blank - this.size);
                if (br < this.size - 1) neighbors.push(blank + this.size);
                if (bc > 0) neighbors.push(blank - 1);
                if (bc < this.size - 1) neighbors.push(blank + 1);
                const filtered = neighbors.filter(n => n !== lastBlank);
                const pick = filtered[Math.floor(Math.random() * filtered.length)];
                [this.tiles[blank], this.tiles[pick]] = [this.tiles[pick], this.tiles[blank]];
                lastBlank = blank;
                blank = pick;
            }

            this.moves = 0;
            this.seconds = 0;
            this.isPlaying = true;
            this.updateTimerDisplay();
            this.startTimer();
            this.render();
        }

        slideIndex(idx) {
            if (!this.isPlaying) return;
            const blank = this.tiles.indexOf(0);
            const r1 = Math.floor(idx / this.size), c1 = idx % this.size;
            const r2 = Math.floor(blank / this.size), c2 = blank % this.size;
            if (Math.abs(r1 - r2) + Math.abs(c1 - c2) !== 1) return;

            [this.tiles[idx], this.tiles[blank]] = [this.tiles[blank], this.tiles[idx]];
            this.moves++;
            if (window.sounds) window.sounds.playTone(460, 'sine', 0.05, 0.07);
            this.render();
            this.checkWin();
        }

        checkWin() {
            const total = this.size * this.size;
            for (let i = 0; i < total - 1; i++) {
                if (this.tiles[i] !== i + 1) return;
            }
            if (this.tiles[total - 1] !== 0) return;

            this.isPlaying = false;
            this.stopTimer();
            this.wins++;
            if (this.winsEl) this.winsEl.textContent = this.wins;
            if (window.ScoreStorage) window.ScoreStorage.set('sliding15Wins', this.wins);

            if (window.celebrateWin) {
                window.celebrateWin({
                    title: 'PUZZLE SOLVED!',
                    subtitle: `Ordered all ${total - 1} tiles!`,
                    trophy: '🧩',
                    stats: [
                        { label: 'Grid', val: `${this.size}×${this.size}` },
                        { label: 'Moves', val: this.moves },
                        { label: 'Time', val: this.timerEl ? this.timerEl.textContent : '00:00' }
                    ],
                    onRestart: () => this.newGame()
                });
            }
        }

        render() {
            if (!this.gridEl) return;
            if (this.movesEl) this.movesEl.textContent = this.moves;

            this.gridEl.innerHTML = '';
            this.gridEl.style.gridTemplateColumns = `repeat(${this.size}, 1fr)`;

            this.tiles.forEach((val, idx) => {
                const cell = document.createElement('button');
                cell.type = 'button';
                if (val === 0) {
                    cell.className = 'slide15-tile empty';
                } else {
                    const isCorrect = val === idx + 1;
                    cell.className = 'slide15-tile' + (isCorrect ? ' correct' : '');
                    cell.textContent = String(val);
                    cell.addEventListener('click', () => this.slideIndex(idx));
                }
                this.gridEl.appendChild(cell);
            });
        }
    }

    document.addEventListener('DOMContentLoaded', () => {
        const game = new Sliding15Game();
        if (window.arcadeApp) window.arcadeApp.registerGame('sliding15', game);
    });
})();
