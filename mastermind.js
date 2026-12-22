// Momentum Arcade — Mastermind Codebreaker Deduction Game
(function () {
    const PEG_COLORS = [
        { id: 0, name: 'Ruby',    hex: '#ef4444' },
        { id: 1, name: 'Amber',   hex: '#f59e0b' },
        { id: 2, name: 'Emerald', hex: '#10b981' },
        { id: 3, name: 'Sky',     hex: '#38bdf8' },
        { id: 4, name: 'Violet',  hex: '#a855f7' },
        { id: 5, name: 'Rose',    hex: '#ec4899' }
    ];

    class MastermindGame {
        constructor() {
            this.codeLength = 4;
            this.allowDuplicates = true;
            this.maxGuesses = 10;
            this.secret = [];
            this.guesses = []; // { pegs: number[], exact: number, misplaced: number }
            this.currentPegs = [];
            this.wins = 0;
            this.streak = 0;
            this.isPlaying = false;

            this.boardEl = document.getElementById('mastermindBoard');
            this.paletteEl = document.getElementById('mastermindPalette');
            this.secretEl = document.getElementById('mastermindSecret');
            this.winsEl = document.getElementById('mastermindWins');
            this.streakEl = document.getElementById('mastermindStreak');
            this.triesEl = document.getElementById('mastermindTries');

            if (!this.boardEl) return;
            this.loadStats();
            this.bindEvents();
            this.newGame();
        }

        loadStats() {
            if (window.ScoreStorage) {
                window.ScoreStorage.get('mastermindWins', (v) => {
                    this.wins = v || 0;
                    if (this.winsEl) this.winsEl.textContent = this.wins;
                });
                window.ScoreStorage.get('mastermindStreak', (v) => {
                    this.streak = v || 0;
                    if (this.streakEl) this.streakEl.textContent = this.streak;
                });
            }
        }

        bindEvents() {
            document.querySelectorAll('#mastermindDiffGroup .diff-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    document.querySelectorAll('#mastermindDiffGroup .diff-btn').forEach(b => b.classList.remove('active'));
                    btn.classList.add('active');
                    this.codeLength = parseInt(btn.dataset.len, 10) || 4;
                    this.newGame();
                });
            });

            const dupToggle = document.getElementById('mastermindDupToggle');
            if (dupToggle) {
                dupToggle.addEventListener('click', () => {
                    this.allowDuplicates = !this.allowDuplicates;
                    dupToggle.classList.toggle('active', this.allowDuplicates);
                    dupToggle.textContent = this.allowDuplicates ? 'Duplicates: ON' : 'Unique Colors';
                    this.newGame();
                });
            }

            const submitBtn = document.getElementById('submitMastermind');
            if (submitBtn) submitBtn.addEventListener('click', () => this.submitGuess());

            const backBtn = document.getElementById('backMastermind');
            if (backBtn) backBtn.addEventListener('click', () => this.removeLastPeg());

            const hintBtn = document.getElementById('hintMastermind');
            if (hintBtn) hintBtn.addEventListener('click', () => this.giveHint());

            const newBtn = document.getElementById('newMastermind');
            if (newBtn) newBtn.addEventListener('click', () => this.newGame());

            window.addEventListener('keydown', (e) => {
                if (!window.arcadeApp || !window.arcadeApp.isGameActive('mastermind')) return;
                if (!this.isPlaying) return;
                const tag = (e.target && e.target.tagName) || '';
                if (tag === 'INPUT' || tag === 'TEXTAREA') return;

                const num = parseInt(e.key, 10);
                if (num >= 1 && num <= PEG_COLORS.length) {
                    e.preventDefault();
                    this.addPeg(num - 1);
                } else if (e.key === 'Backspace') {
                    e.preventDefault();
                    this.removeLastPeg();
                } else if (e.key === 'Enter') {
                    e.preventDefault();
                    this.submitGuess();
                }
            });
        }

        pause() {}

        newGame() {
            this.guesses = [];
            this.currentPegs = [];
            this.isPlaying = true;
            this.secret = [];

            if (this.allowDuplicates) {
                for (let i = 0; i < this.codeLength; i++) {
                    this.secret.push(Math.floor(Math.random() * PEG_COLORS.length));
                }
            } else {
                const pool = PEG_COLORS.map(c => c.id).sort(() => Math.random() - 0.5);
                this.secret = pool.slice(0, this.codeLength);
            }

            this.renderPalette();
            this.render();
        }

        addPeg(colorId) {
            if (!this.isPlaying || this.currentPegs.length >= this.codeLength) return;
            if (!this.allowDuplicates && this.currentPegs.includes(colorId)) {
                if (window.showToast) window.showToast('Unique Colors mode: pick a different color!', '🎨', 1800);
                return;
            }
            this.currentPegs.push(colorId);
            if (window.sounds) window.sounds.playTone(360 + colorId * 65, 'triangle', 0.07, 0.08);
            this.render();
        }

        removeLastPeg() {
            if (!this.isPlaying || !this.currentPegs.length) return;
            this.currentPegs.pop();
            if (window.sounds) window.sounds.move();
            this.render();
        }

        evaluateGuess(guess) {
            let exact = 0;
            const secRest = [];
            const gRest = [];
            for (let i = 0; i < this.codeLength; i++) {
                if (guess[i] === this.secret[i]) exact++;
                else {
                    secRest.push(this.secret[i]);
                    gRest.push(guess[i]);
                }
            }
            let misplaced = 0;
            for (const g of gRest) {
                const idx = secRest.indexOf(g);
                if (idx !== -1) {
                    misplaced++;
                    secRest.splice(idx, 1);
                }
            }
            return { exact, misplaced };
        }

        submitGuess() {
            if (!this.isPlaying) return;
            if (this.currentPegs.length < this.codeLength) {
                if (window.showToast) window.showToast(`Select ${this.codeLength} colors before submitting!`, '🎨', 1800);
                return;
            }

            const pegs = [...this.currentPegs];
            const { exact, misplaced } = this.evaluateGuess(pegs);
            this.guesses.push({ pegs, exact, misplaced });
            this.currentPegs = [];

            if (exact === this.codeLength) {
                this.isPlaying = false;
                this.wins++;
                this.streak++;
                if (this.winsEl) this.winsEl.textContent = this.wins;
                if (this.streakEl) this.streakEl.textContent = this.streak;
                if (window.ScoreStorage) {
                    window.ScoreStorage.set('mastermindWins', this.wins);
                    window.ScoreStorage.set('mastermindStreak', this.streak);
                }
                this.render();
                if (window.celebrateWin) {
                    window.celebrateWin({
                        title: 'CODE CRACKED!',
                        subtitle: `Solved in ${this.guesses.length} of ${this.maxGuesses} attempts!`,
                        trophy: '🎨',
                        stats: [
                            { label: 'Attempts', val: `${this.guesses.length}/${this.maxGuesses}` },
                            { label: 'Streak', val: this.streak },
                            { label: 'Wins', val: this.wins }
                        ],
                        onRestart: () => this.newGame()
                    });
                }
                return;
            }

            if (this.guesses.length >= this.maxGuesses) {
                this.isPlaying = false;
                this.streak = 0;
                if (this.streakEl) this.streakEl.textContent = 0;
                if (window.ScoreStorage) window.ScoreStorage.set('mastermindStreak', 0);
                this.render();
                if (window.showGameOverModal) {
                    window.showGameOverModal({
                        title: 'OUT OF ATTEMPTS',
                        subtitle: 'The secret code has been revealed above.',
                        icon: '🔐',
                        stats: [
                            { label: 'Code', val: this.secret.map(id => PEG_COLORS[id].name).join(' · '), wide: true }
                        ],
                        onRestart: () => this.newGame()
                    });
                }
                return;
            }

            if (window.sounds) window.sounds.playTone(exact > 0 ? 540 : 340, 'sine', 0.09, 0.09);
            this.render();
        }

        giveHint() {
            if (!this.isPlaying) return;
            const pos = Math.floor(Math.random() * this.codeLength);
            const col = PEG_COLORS[this.secret[pos]];
            if (window.sounds) window.sounds.score();
            if (window.showToast) {
                window.showToast(`Clue: Slot #${pos + 1} is ${col.name}!`, '💡', 3200);
            }
        }

        renderPalette() {
            if (!this.paletteEl) return;
            this.paletteEl.innerHTML = '';
            PEG_COLORS.forEach((c, idx) => {
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'mm-palette-btn';
                btn.title = `${c.name} (Key ${idx + 1})`;
                btn.innerHTML = `<span class="mm-peg" style="background:${c.hex};box-shadow:0 0 10px ${c.hex}66"></span><span class="mm-key-hint">${idx + 1}</span>`;
                btn.addEventListener('click', () => this.addPeg(c.id));
                this.paletteEl.appendChild(btn);
            });
        }

        render() {
            if (!this.boardEl) return;
            if (this.triesEl) this.triesEl.textContent = `${this.guesses.length} / ${this.maxGuesses}`;

            // Secret code bar (hidden until game over)
            if (this.secretEl) {
                this.secretEl.innerHTML = this.secret.map(id => {
                    if (this.isPlaying) return `<span class="mm-slot secret-hidden">?</span>`;
                    const hex = PEG_COLORS[id].hex;
                    return `<span class="mm-slot filled" style="background:${hex};box-shadow:0 0 12px ${hex}88"></span>`;
                }).join('');
            }

            this.boardEl.innerHTML = '';
            for (let row = 0; row < this.maxGuesses; row++) {
                const rowEl = document.createElement('div');
                const isActive = row === this.guesses.length && this.isPlaying;
                rowEl.className = 'mm-row' + (isActive ? ' active' : '');

                const numEl = document.createElement('span');
                numEl.className = 'mm-row-num';
                numEl.textContent = String(row + 1);
                rowEl.appendChild(numEl);

                const pegsWrap = document.createElement('div');
                pegsWrap.className = 'mm-pegs';

                const rowPegs = row < this.guesses.length
                    ? this.guesses[row].pegs
                    : (isActive ? this.currentPegs : []);

                for (let i = 0; i < this.codeLength; i++) {
                    const slot = document.createElement('span');
                    if (rowPegs[i] !== undefined) {
                        const hex = PEG_COLORS[rowPegs[i]].hex;
                        slot.className = 'mm-slot filled';
                        slot.style.background = hex;
                        slot.style.boxShadow = `0 0 8px ${hex}77`;
                    } else {
                        slot.className = 'mm-slot';
                    }
                    pegsWrap.appendChild(slot);
                }
                rowEl.appendChild(pegsWrap);

                // Feedback pegs (Green = exact match, Gold = wrong position)
                const fbWrap = document.createElement('div');
                fbWrap.className = 'mm-feedback';
                if (row < this.guesses.length) {
                    const { exact, misplaced } = this.guesses[row];
                    for (let k = 0; k < this.codeLength; k++) {
                        const dot = document.createElement('span');
                        if (k < exact) dot.className = 'mm-fb-dot exact';
                        else if (k < exact + misplaced) dot.className = 'mm-fb-dot misplaced';
                        else dot.className = 'mm-fb-dot';
                        fbWrap.appendChild(dot);
                    }
                } else {
                    for (let k = 0; k < this.codeLength; k++) {
                        const dot = document.createElement('span');
                        dot.className = 'mm-fb-dot';
                        fbWrap.appendChild(dot);
                    }
                }
                rowEl.appendChild(fbWrap);
                this.boardEl.appendChild(rowEl);
            }
        }
    }

    document.addEventListener('DOMContentLoaded', () => {
        const game = new MastermindGame();
        if (window.arcadeApp) window.arcadeApp.registerGame('mastermind', game);
    });
})();
