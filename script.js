// Sound Effects Controller (Native Web Audio API)
class SoundController {
    constructor() {
        this.ctx = null;
        this.masterGain = null;
        this.enabled = true;
        this.userToggled = false;
        this.activeTimeouts = [];
        this.loadPreference();
    }

    async loadPreference() {
        try {
            if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
                chrome.storage.local.get(['soundEnabled'], (result) => {
                    if (!this.userToggled && result.soundEnabled !== undefined) {
                        this.enabled = result.soundEnabled === true;
                        this.applyGainState();
                        this.updateIcon();
                    }
                });
            } else {
                const stored = localStorage.getItem('soundEnabled');
                if (!this.userToggled && stored !== null) {
                    this.enabled = stored === 'true';
                    this.applyGainState();
                    this.updateIcon();
                }
            }
        } catch (e) {
            console.warn('Storage not available for sound preference', e);
        }
    }

    applyGainState() {
        if (this.masterGain && this.ctx) {
            try {
                this.masterGain.gain.setValueAtTime(this.enabled ? 1 : 0, this.ctx.currentTime);
            } catch (e) {}
        }
        if (this.ctx) {
            try {
                if (!this.enabled && this.ctx.state === 'running') {
                    this.ctx.suspend();
                } else if (this.enabled && this.ctx.state === 'suspended') {
                    this.ctx.resume();
                }
            } catch (e) {}
        }
    }

    toggle() {
        this.userToggled = true;
        this.enabled = !this.enabled;

        // Clear any pending melody timeouts (win/gameover sounds)
        this.activeTimeouts.forEach(t => clearTimeout(t));
        this.activeTimeouts = [];

        this.applyGainState();

        try {
            if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
                chrome.storage.local.set({ soundEnabled: this.enabled });
            } else {
                localStorage.setItem('soundEnabled', this.enabled.toString());
            }
        } catch (e) {}

        this.updateIcon();

        // If muting and Lo-Fi music is playing, pause it so all audio completely stops
        if (!this.enabled) {
            if (window.lofiPlayer && window.lofiPlayer.isPlaying) {
                window.lofiPlayer.pause();
            }
        } else {
            this.playTone(520, 'sine', 0.1, 0.1);
        }
    }

    updateIcon() {
        const icon = document.getElementById('soundIcon');
        if (icon) {
            icon.textContent = this.enabled ? '🔊' : '🔇';
        }
        const topBtn = document.getElementById('soundToggleBtn');
        if (topBtn) {
            topBtn.classList.toggle('muted', !this.enabled);
            topBtn.title = this.enabled ? 'Game Sound: ON (Press M to mute)' : 'Game Sound: OFF (Press M to unmute)';
            topBtn.setAttribute('aria-label', this.enabled ? 'Mute Game Sound' : 'Unmute Game Sound');
        }

        const arcadeIcon = document.getElementById('arcadeSoundIcon');
        if (arcadeIcon) {
            arcadeIcon.textContent = this.enabled ? '🔊' : '🔇';
        }
        const arcadeText = document.getElementById('arcadeSoundText');
        if (arcadeText) {
            arcadeText.textContent = this.enabled ? 'Sound: ON' : 'Sound: OFF';
        }
        const arcadeBtn = document.getElementById('arcadeSoundToggleBtn');
        if (arcadeBtn) {
            arcadeBtn.classList.toggle('muted', !this.enabled);
            arcadeBtn.title = this.enabled ? 'Disable Game Sound (Press M)' : 'Enable Game Sound (Press M)';
            arcadeBtn.setAttribute('aria-label', this.enabled ? 'Disable Game Sound' : 'Enable Game Sound');
        }

        // Also update all in-cabinet game sound buttons
        document.querySelectorAll('.cabinet-sound-btn').forEach(btn => {
            btn.classList.toggle('muted', !this.enabled);
            const bIcon = btn.querySelector('.cabinet-sound-icon');
            if (bIcon) bIcon.textContent = this.enabled ? '🔊' : '🔇';
            const bText = btn.querySelector('.cabinet-sound-text');
            if (bText) bText.textContent = this.enabled ? 'Sound: ON' : 'Sound: OFF';
            btn.title = this.enabled ? 'Disable Sound (Press M)' : 'Enable Sound (Press M)';
        });
    }

    init() {
        if (!this.ctx) {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            if (AudioContext) {
                this.ctx = new AudioContext();
                this.masterGain = this.ctx.createGain();
                this.masterGain.gain.setValueAtTime(this.enabled ? 1 : 0, this.ctx.currentTime);
                this.masterGain.connect(this.ctx.destination);
            }
        }
    }

    playTone(freq, type = 'sine', duration = 0.1, gainVal = 0.1) {
        if (!this.enabled) return;
        this.init();
        if (!this.ctx) return;
        try {
            if (this.ctx.state === 'suspended') {
                this.ctx.resume();
            }
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = type;
            osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
            gain.gain.setValueAtTime(gainVal, this.ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + duration);
            osc.connect(gain);
            gain.connect(this.masterGain || this.ctx.destination);
            osc.start();
            osc.stop(this.ctx.currentTime + duration);
        } catch (e) {
            console.warn('Audio play error:', e);
        }
    }

    paddleHit() { this.playTone(320, 'triangle', 0.08, 0.12); }
    brickHit(combo = 1) { 
        const baseFreq = 440;
        const freq = Math.min(900, baseFreq * Math.pow(1.06, combo));
        this.playTone(freq, 'square', 0.09, 0.1);
    }
    launch() { this.playTone(520, 'sine', 0.12, 0.1); }
    lostLife() { this.playTone(180, 'sawtooth', 0.25, 0.15); }
    score() { this.playTone(660, 'triangle', 0.1, 0.1); }
    move() { this.playTone(280, 'sine', 0.04, 0.05); }
    win() {
        if (!this.enabled) return;
        const notes = [523.25, 659.25, 783.99, 1046.50, 1318.51, 1567.98];
        notes.forEach((f, i) => {
            const t = setTimeout(() => {
                if (this.enabled) this.playTone(f, 'triangle', 0.22, 0.14);
            }, i * 95);
            this.activeTimeouts.push(t);
        });
        const chordTimeout = setTimeout(() => {
            if (this.enabled) {
                this.playTone(523.25, 'triangle', 0.45, 0.09);
                this.playTone(783.99, 'triangle', 0.45, 0.09);
                this.playTone(1046.50, 'triangle', 0.45, 0.11);
                this.playTone(1567.98, 'sine', 0.5, 0.08);
            }
        }, notes.length * 95 + 60);
        this.activeTimeouts.push(chordTimeout);
    }
    gameOver() {
        if (!this.enabled) return;
        [300, 240, 180].forEach((f, i) => {
            const t = setTimeout(() => {
                if (this.enabled) this.playTone(f, 'sawtooth', 0.22, 0.15);
            }, i * 140);
            this.activeTimeouts.push(t);
        });
    }
}

window.sounds = new SoundController();

// Global Arcade App Manager (26-Game Discovery Hub + Cabinet Switcher)
class ArcadeApp {
    constructor() {
        this.activeGame = 'nonogram';
        this.isArcadeOpen = false;
        this.viewMode = 'library'; // 'library' | 'playing'
        this.activeCategory = 'all';
        this.searchQuery = '';
        this.favorites = [];
        this.recentGames = [];
        this.games = {};
    }

    init() {
        this.setupClock();
        this.setupQuotes();
        this.setupBackground();
        this.setupSoundToggle();
        this.setupArcadeToggles();
        this.setupCabinetHelpButtons();
        this.setupLibraryControls();
        this.setupGlobalShortcuts();
        this.loadPreferences(() => {
            this.renderZenQuickPlay();
            this.renderCategoryBar();
            this.renderLibrary();
        });
    }

    getCatalog() {
        return Array.isArray(window.MOMENTUM_GAMES) ? window.MOMENTUM_GAMES : [];
    }

    getCategories() {
        return Array.isArray(window.MOMENTUM_CATEGORIES) ? window.MOMENTUM_CATEGORIES : [];
    }

    getGameMeta(id) {
        return this.getCatalog().find(g => g.id === id) || null;
    }

    loadPreferences(done) {
        const apply = (data) => {
            if (data && data.lastGame) this.activeGame = data.lastGame;
            if (data && Array.isArray(data.favoriteGames)) this.favorites = data.favoriteGames;
            if (data && Array.isArray(data.recentGames)) this.recentGames = data.recentGames;
            if (typeof done === 'function') done();
        };

        try {
            if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
                chrome.storage.local.get(['lastGame', 'favoriteGames', 'recentGames'], apply);
            } else {
                apply({
                    lastGame: localStorage.getItem('lastGame') || 'nonogram',
                    favoriteGames: JSON.parse(localStorage.getItem('favoriteGames') || '[]'),
                    recentGames: JSON.parse(localStorage.getItem('recentGames') || '[]')
                });
            }
        } catch (e) {
            apply({});
        }
    }

    savePreferences() {
        try {
            if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
                chrome.storage.local.set({
                    lastGame: this.activeGame,
                    favoriteGames: this.favorites,
                    recentGames: this.recentGames
                });
            } else {
                localStorage.setItem('lastGame', this.activeGame);
                localStorage.setItem('favoriteGames', JSON.stringify(this.favorites));
                localStorage.setItem('recentGames', JSON.stringify(this.recentGames));
            }
        } catch (e) {}
    }

    setupClock() {
        const update = () => {
            const now = new Date();
            const hours = now.getHours();
            const minutes = now.getMinutes();
            const timeString = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
            
            const timeEl = document.getElementById('time');
            if (timeEl) timeEl.textContent = timeString;

            const compactTimeEl = document.getElementById('compactClock');
            if (compactTimeEl) compactTimeEl.textContent = timeString;

            const dateEl = document.getElementById('date');
            if (dateEl) {
                const options = { weekday: 'long', month: 'long', day: 'numeric' };
                dateEl.textContent = now.toLocaleDateString(undefined, options);
            }

            const greetingEl = document.getElementById('greeting');
            if (greetingEl) {
                let greeting = 'Good evening!';
                if (hours < 12) greeting = 'Good morning!';
                else if (hours < 18) greeting = 'Good afternoon!';
                greetingEl.textContent = greeting;
            }
        };

        update();
        setInterval(update, 1000);
    }

    setupQuotes() {
        const updateQuote = () => {
            if (typeof quotes !== 'undefined' && quotes.length > 0) {
                const randomIndex = Math.floor(Math.random() * quotes.length);
                const quoteEl = document.getElementById('quote');
                if (quoteEl) {
                    quoteEl.textContent = `"${quotes[randomIndex]}"`;
                }
            }
        };

        updateQuote();

        const quoteRefreshBtn = document.getElementById('newQuoteBtn');
        if (quoteRefreshBtn) {
            quoteRefreshBtn.addEventListener('click', updateQuote);
        }
    }

    setupBackground() {
        const setBg = () => {
            const timestamp = new Date().getTime();
            const imageUrl = `https://bingw.jasonzeng.dev/?index=random&t=${timestamp}`;
            const img = new Image();
            img.onload = () => {
                document.body.style.backgroundImage = `url(${imageUrl})`;
            };
            img.src = imageUrl;
        };

        setBg();

        const refreshBgBtn = document.getElementById('refreshBgBtn');
        if (refreshBgBtn) {
            refreshBgBtn.addEventListener('click', () => {
                setBg();
                window.sounds.playTone(480, 'sine', 0.08, 0.08);
            });
        }
    }

    setupSoundToggle() {
        const btn = document.getElementById('soundToggleBtn');
        if (btn) {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                window.sounds.toggle();
            });
        }

        const arcadeBtn = document.getElementById('arcadeSoundToggleBtn');
        if (arcadeBtn) {
            arcadeBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                window.sounds.toggle();
            });
        }

        document.querySelectorAll('.cabinet-sound-btn').forEach(cBtn => {
            cBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                window.sounds.toggle();
            });
        });

        window.addEventListener('keydown', (e) => {
            if (e.key === 'm' || e.key === 'M') {
                if (e.ctrlKey || e.metaKey || e.altKey) return;
                const tag = (e.target && e.target.tagName) || '';
                if (tag === 'INPUT' || tag === 'TEXTAREA' || (e.target && e.target.isContentEditable)) return;
                if (this.isGameActive('wordle')) {
                    const wGame = this.games['wordle'];
                    if (wGame && wGame.isPlaying && !wGame.gameOver) {
                        return;
                    }
                }
                e.preventDefault();
                window.sounds.toggle();
            }
        });

        window.sounds.updateIcon();
    }

    setupArcadeToggles() {
        const openBtn = document.getElementById('openArcadeBtn');
        const closeBtn = document.getElementById('closeArcadeBtn');
        const backBtn = document.getElementById('backToLibraryBtn');
        const activeFavBtn = document.getElementById('activeGameFavBtn');
        const closeHowToPlayBtn = document.getElementById('closeHowToPlayBtn');
        const howToPlayModal = document.getElementById('howToPlayModal');
        const guidePlayBtn = document.getElementById('guidePlayBtn');

        if (openBtn) {
            openBtn.addEventListener('click', () => this.openArcade('library'));
        }
        if (closeBtn) {
            closeBtn.addEventListener('click', () => this.closeArcade());
        }
        if (backBtn) {
            backBtn.addEventListener('click', () => this.showLibraryView());
        }
        if (activeFavBtn) {
            activeFavBtn.addEventListener('click', () => {
                if (this.activeGame) this.toggleFavorite(this.activeGame);
            });
        }
        if (closeHowToPlayBtn) {
            closeHowToPlayBtn.addEventListener('click', () => this.closeHowToPlay());
        }
        if (howToPlayModal) {
            howToPlayModal.addEventListener('click', (e) => {
                if (e.target === howToPlayModal) this.closeHowToPlay();
            });
        }
        if (guidePlayBtn) {
            guidePlayBtn.addEventListener('click', () => {
                const targetId = this.guideGameId;
                this.closeHowToPlay();
                if (targetId && (this.viewMode !== 'playing' || this.activeGame !== targetId)) {
                    this.launchGame(targetId);
                }
            });
        }
    }

    setupCabinetHelpButtons() {
        document.querySelectorAll('.game-cabinet[id^="game-"]').forEach(cabinet => {
            const gameId = cabinet.id.replace('game-', '');
            const controlsBar = cabinet.querySelector('.controls-bar');
            if (!controlsBar || controlsBar.querySelector('.cabinet-help-btn')) return;

            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'btn btn-secondary cabinet-help-btn';
            btn.dataset.gameGuide = gameId;
            btn.title = 'How to Play & Strategy Tips (Press ?)';
            btn.textContent = '❓ How to Play';
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                this.openHowToPlay(gameId);
            });

            const soundBtn = controlsBar.querySelector('.cabinet-sound-btn');
            if (soundBtn) {
                controlsBar.insertBefore(btn, soundBtn);
            } else {
                controlsBar.appendChild(btn);
            }
        });
    }

    setupLibraryControls() {
        const searchInput = document.getElementById('gameSearchInput');
        const clearBtn = document.getElementById('clearGameSearchBtn');
        const surpriseBtn = document.getElementById('surpriseMeBtn');

        if (searchInput) {
            searchInput.addEventListener('input', () => {
                this.searchQuery = searchInput.value.trim();
                if (clearBtn) clearBtn.classList.toggle('hidden', !this.searchQuery);
                this.renderLibrary();
            });
        }

        if (clearBtn && searchInput) {
            clearBtn.addEventListener('click', () => {
                searchInput.value = '';
                this.searchQuery = '';
                clearBtn.classList.add('hidden');
                this.renderLibrary();
                searchInput.focus();
            });
        }

        if (surpriseBtn) {
            surpriseBtn.addEventListener('click', () => {
                const pool = this.getFilteredGames();
                const list = pool.length > 0 ? pool : this.getCatalog();
                if (!list.length) return;
                const pick = list[Math.floor(Math.random() * list.length)];
                this.launchGame(pick.id);
                if (window.showToast) window.showToast(`Surprise Pick: ${pick.icon} ${pick.name}!`, '🎲', 2200);
            });
        }
    }

    setupGlobalShortcuts() {
        window.addEventListener('keydown', (e) => {
            if (!this.isArcadeOpen) return;
            const tag = (e.target && e.target.tagName) || '';
            const isTyping = tag === 'INPUT' || tag === 'TEXTAREA' || (e.target && e.target.isContentEditable);
            const isQuestion = e.key === '?' || (e.code === 'Slash' && e.shiftKey);

            if (isQuestion && !isTyping && !e.ctrlKey && !e.metaKey && !e.altKey) {
                if (this.viewMode === 'playing' && this.activeGame) {
                    e.preventDefault();
                    e.stopPropagation();
                    const modal = document.getElementById('howToPlayModal');
                    if (modal && !modal.classList.contains('hidden')) {
                        this.closeHowToPlay();
                    } else {
                        this.openHowToPlay(this.activeGame);
                    }
                }
                return;
            }

            if (e.key === '/' && !e.shiftKey && !isTyping && !e.ctrlKey && !e.metaKey && !e.altKey) {
                e.preventDefault();
                this.closeHowToPlay();
                if (this.viewMode !== 'library') this.showLibraryView();
                const searchInput = document.getElementById('gameSearchInput');
                if (searchInput) searchInput.focus();
            } else if (e.key === 'Escape') {
                const guideModal = document.getElementById('howToPlayModal');
                if (guideModal && !guideModal.classList.contains('hidden')) {
                    e.preventDefault();
                    e.stopPropagation();
                    this.closeHowToPlay();
                    return;
                }
                const celeb = document.getElementById('winCelebrationOverlay');
                if (celeb && !celeb.classList.contains('hidden')) {
                    celeb.classList.add('hidden');
                    if (window.confetti) window.confetti.clear();
                    return;
                }
                if (isTyping && e.target.id === 'gameSearchInput' && this.searchQuery) {
                    e.target.value = '';
                    this.searchQuery = '';
                    const clearBtn = document.getElementById('clearGameSearchBtn');
                    if (clearBtn) clearBtn.classList.add('hidden');
                    this.renderLibrary();
                    return;
                }
                if (this.viewMode === 'playing') {
                    this.showLibraryView();
                } else {
                    this.closeArcade();
                }
            }
        }, true);
    }

    openArcade(mode = 'library', gameId = null) {
        this.isArcadeOpen = true;
        const zenSection = document.getElementById('zenSection');
        const arcadeHub = document.getElementById('arcadeHub');
        
        if (zenSection) zenSection.classList.add('hidden');
        if (arcadeHub) arcadeHub.classList.remove('hidden');

        window.sounds.playTone(587, 'triangle', 0.1, 0.1);

        if (mode === 'playing' && gameId) {
            this.launchGame(gameId);
        } else {
            this.showLibraryView();
        }
    }

    closeArcade() {
        this.isArcadeOpen = false;
        const zenSection = document.getElementById('zenSection');
        const arcadeHub = document.getElementById('arcadeHub');
        
        if (arcadeHub) arcadeHub.classList.add('hidden');
        if (zenSection) zenSection.classList.remove('hidden');

        if (this.games[this.activeGame] && typeof this.games[this.activeGame].pause === 'function') {
            this.games[this.activeGame].pause();
        }
        this.renderZenQuickPlay();
    }

    showLibraryView() {
        // Pause active game when returning to library
        if (this.games[this.activeGame] && typeof this.games[this.activeGame].pause === 'function') {
            this.games[this.activeGame].pause();
        }
        this.viewMode = 'library';

        const libView = document.getElementById('arcadeLibraryView');
        const playView = document.getElementById('arcadePlayView');
        const backBtn = document.getElementById('backToLibraryBtn');
        const favBtn = document.getElementById('activeGameFavBtn');
        const brandIcon = document.getElementById('arcadeBrandIcon');
        const titleEl = document.getElementById('arcadeHeaderTitle');
        const badgeEl = document.getElementById('arcadeHeaderBadge');

        if (libView) libView.classList.remove('hidden');
        if (playView) playView.classList.add('hidden');
        if (backBtn) backBtn.classList.add('hidden');
        if (favBtn) favBtn.classList.add('hidden');
        if (brandIcon) brandIcon.textContent = '🕹️';
        if (titleEl) titleEl.textContent = 'Arcade Lounge';
        if (badgeEl) badgeEl.textContent = `${this.getCatalog().length} Games`;

        this.renderCategoryBar();
        this.renderLibrary();
    }

    launchGame(gameName) {
        if (!this.isArcadeOpen) {
            this.openArcade('playing', gameName);
            return;
        }

        const libView = document.getElementById('arcadeLibraryView');
        const playView = document.getElementById('arcadePlayView');
        const backBtn = document.getElementById('backToLibraryBtn');
        const favBtn = document.getElementById('activeGameFavBtn');

        this.viewMode = 'playing';
        if (libView) libView.classList.add('hidden');
        if (playView) playView.classList.remove('hidden');
        if (backBtn) backBtn.classList.remove('hidden');
        if (favBtn) favBtn.classList.remove('hidden');

        this.switchTab(gameName);
    }

    openHowToPlay(gameId) {
        const meta = this.getGameMeta(gameId);
        const guide = (window.MOMENTUM_GUIDES && window.MOMENTUM_GUIDES[gameId]) || null;
        const modal = document.getElementById('howToPlayModal');
        if (!modal || !meta) return;

        this.guideGameId = gameId;

        const iconEl = document.getElementById('guideGameIcon');
        const titleEl = document.getElementById('guideGameTitle');
        const catEl = document.getElementById('guideGameCategory');
        const goalEl = document.getElementById('guideGoal');
        const rulesEl = document.getElementById('guideRules');
        const controlsEl = document.getElementById('guideControls');
        const tipEl = document.getElementById('guideTip');
        const playBtn = document.getElementById('guidePlayBtn');

        if (iconEl) iconEl.textContent = meta.icon;
        if (titleEl) titleEl.textContent = meta.name;
        if (catEl) catEl.textContent = meta.categoryLabel;
        if (goalEl) goalEl.textContent = guide ? guide.goal : meta.tagline;

        if (rulesEl) {
            rulesEl.innerHTML = '';
            const rulesList = guide && Array.isArray(guide.rules) ? guide.rules : [meta.tagline];
            rulesList.forEach(rule => {
                const li = document.createElement('li');
                li.textContent = rule;
                rulesEl.appendChild(li);
            });
        }

        if (controlsEl) {
            controlsEl.innerHTML = '';
            const ctrlList = guide && Array.isArray(guide.controls) ? guide.controls : ['Mouse / Keyboard'];
            ctrlList.forEach(ctrl => {
                const chip = document.createElement('span');
                chip.className = 'guide-control-chip';
                chip.textContent = ctrl;
                controlsEl.appendChild(chip);
            });
        }

        if (tipEl) {
            tipEl.textContent = guide && guide.tip ? guide.tip : 'Take your time and enjoy the challenge!';
        }

        if (playBtn) {
            const alreadyPlayingThis = this.viewMode === 'playing' && this.activeGame === gameId;
            playBtn.textContent = alreadyPlayingThis ? '✓ Got It, Back to Game' : `▶ Play ${meta.name}`;
        }

        modal.classList.remove('hidden');
        if (window.sounds) window.sounds.playTone(540, 'sine', 0.06, 0.06);
    }

    closeHowToPlay() {
        const modal = document.getElementById('howToPlayModal');
        if (modal) modal.classList.add('hidden');
    }

    toggleFavorite(gameId) {
        const idx = this.favorites.indexOf(gameId);
        if (idx === -1) {
            this.favorites.unshift(gameId);
            if (window.sounds) window.sounds.score();
        } else {
            this.favorites.splice(idx, 1);
            if (window.sounds) window.sounds.move();
        }
        this.savePreferences();
        this.updateActiveGameHeader();
        this.renderCategoryBar();
        this.renderLibrary();
    }

    recordRecent(gameId) {
        this.recentGames = [gameId, ...this.recentGames.filter(id => id !== gameId)].slice(0, 6);
        this.savePreferences();
    }

    updateActiveGameHeader() {
        const meta = this.getGameMeta(this.activeGame);
        if (!meta) return;
        const brandIcon = document.getElementById('arcadeBrandIcon');
        const titleEl = document.getElementById('arcadeHeaderTitle');
        const badgeEl = document.getElementById('arcadeHeaderBadge');
        const favBtn = document.getElementById('activeGameFavBtn');

        if (brandIcon) brandIcon.textContent = meta.icon;
        if (titleEl) titleEl.textContent = meta.name;
        if (badgeEl) badgeEl.textContent = meta.categoryLabel;
        if (favBtn) {
            const isFav = this.favorites.includes(meta.id);
            favBtn.textContent = isFav ? '★' : '☆';
            favBtn.classList.toggle('is-fav', isFav);
            favBtn.title = isFav ? 'Remove from Favorites' : 'Add to Favorites';
        }
    }

    getFilteredGames() {
        const all = this.getCatalog();
        const q = this.searchQuery.toLowerCase();

        return all.filter(g => {
            if (this.activeCategory === 'favorites' && !this.favorites.includes(g.id)) return false;
            else if (this.activeCategory === 'new' && !g.isNew) return false;
            else if (this.activeCategory !== 'all' && this.activeCategory !== 'favorites' && this.activeCategory !== 'new' && g.category !== this.activeCategory) {
                return false;
            }

            if (!q) return true;
            const hay = `${g.name} ${g.tagline} ${g.categoryLabel} ${(g.tags || []).join(' ')}`.toLowerCase();
            return q.split(/\s+/).every(token => hay.includes(token));
        });
    }

    getCategoryCount(catId) {
        const all = this.getCatalog();
        if (catId === 'all') return all.length;
        if (catId === 'favorites') return this.favorites.length;
        if (catId === 'new') return all.filter(g => g.isNew).length;
        return all.filter(g => g.category === catId).length;
    }

    renderCategoryBar() {
        const bar = document.getElementById('categoryFilterBar');
        if (!bar) return;
        bar.innerHTML = '';

        this.getCategories().forEach(cat => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'cat-pill' + (this.activeCategory === cat.id ? ' active' : '');
            const count = this.getCategoryCount(cat.id);
            btn.innerHTML = `<span>${cat.icon}</span><span>${cat.label}</span><span class="cat-count">${count}</span>`;
            btn.addEventListener('click', () => {
                this.activeCategory = cat.id;
                this.renderCategoryBar();
                this.renderLibrary();
                if (window.sounds) window.sounds.playTone(480, 'sine', 0.05, 0.05);
            });
            bar.appendChild(btn);
        });
    }

    renderLibrary() {
        const grid = document.getElementById('gameCardsGrid');
        const countEl = document.getElementById('libraryResultsCount');
        const recentSection = document.getElementById('recentGamesSection');
        const recentStrip = document.getElementById('recentGamesStrip');
        if (!grid) return;

        // Render Recently Played strip (only when not actively filtering by search)
        if (recentSection && recentStrip) {
            const validRecents = this.recentGames.map(id => this.getGameMeta(id)).filter(Boolean);
            if (validRecents.length > 0 && !this.searchQuery) {
                recentSection.classList.remove('hidden');
                recentStrip.innerHTML = '';
                validRecents.slice(0, 5).forEach(g => {
                    const chip = document.createElement('button');
                    chip.type = 'button';
                    chip.className = 'recent-game-chip';
                    chip.innerHTML = `<span>${g.icon}</span><span>${g.name}</span>`;
                    chip.addEventListener('click', () => this.launchGame(g.id));
                    recentStrip.appendChild(chip);
                });
            } else {
                recentSection.classList.add('hidden');
            }
        }

        const filtered = this.getFilteredGames();
        if (countEl) {
            countEl.textContent = this.searchQuery
                ? `Found ${filtered.length} game${filtered.length === 1 ? '' : 's'} for "${this.searchQuery}"`
                : `Showing ${filtered.length} game${filtered.length === 1 ? '' : 's'}`;
        }

        grid.innerHTML = '';
        if (filtered.length === 0) {
            grid.innerHTML = `
                <div class="library-empty-state">
                    <div class="empty-icon">🔍</div>
                    <div class="empty-title">No matching games found</div>
                    <div class="empty-desc">Try searching for "logic", "math", "word", "ai", or clear your category filter.</div>
                </div>
            `;
            return;
        }

        filtered.forEach(g => {
            const isFav = this.favorites.includes(g.id);
            const card = document.createElement('div');
            card.className = 'game-discovery-card';
            card.style.setProperty('--card-accent', g.accent || '#6366f1');
            card.setAttribute('role', 'button');
            card.setAttribute('tabindex', '0');

            card.innerHTML = `
                <div class="gdc-top">
                    <div class="gdc-icon-wrap">${g.icon}</div>
                    <div class="gdc-badges">
                        ${g.isNew ? '<span class="gdc-new-badge">NEW</span>' : ''}
                        <button type="button" class="gdc-info-btn" title="How to Play">ⓘ</button>
                        <button type="button" class="gdc-fav-btn ${isFav ? 'is-fav' : ''}" title="${isFav ? 'Remove Favorite' : 'Add to Favorites'}">${isFav ? '★' : '☆'}</button>
                    </div>
                </div>
                <div class="gdc-title">${g.name}</div>
                <div class="gdc-tagline">${g.tagline}</div>
                <div class="gdc-footer">
                    <span class="gdc-cat-tag">${g.categoryLabel}</span>
                    <span class="gdc-play-cta">Play →</span>
                </div>
            `;

            const infoBtn = card.querySelector('.gdc-info-btn');
            if (infoBtn) {
                infoBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    this.openHowToPlay(g.id);
                });
            }

            const favBtn = card.querySelector('.gdc-fav-btn');
            if (favBtn) {
                favBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    this.toggleFavorite(g.id);
                });
            }

            card.addEventListener('click', () => this.launchGame(g.id));
            card.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    this.launchGame(g.id);
                }
            });

            grid.appendChild(card);
        });
    }

    renderQuickSwitcher() {
        const nav = document.getElementById('gameTabs');
        if (!nav) return;
        const activeMeta = this.getGameMeta(this.activeGame);
        const all = this.getCatalog();
        // Put games from the same category first so related games are 1 click away!
        const ordered = activeMeta
            ? [...all.filter(g => g.category === activeMeta.category), ...all.filter(g => g.category !== activeMeta.category)]
            : all;

        nav.innerHTML = '';
        ordered.forEach(g => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'game-tab' + (g.id === this.activeGame ? ' active' : '');
            btn.dataset.game = g.id;
            btn.setAttribute('role', 'tab');
            btn.innerHTML = `<span class="tab-icon">${g.icon}</span><span class="tab-name">${g.name}</span>`;
            btn.addEventListener('click', () => this.switchTab(g.id));
            nav.appendChild(btn);
        });
    }

    renderZenQuickPlay() {
        const strip = document.getElementById('zenQuickPlayStrip');
        if (!strip) return;
        strip.innerHTML = '';

        // Random Mind Game quick pill
        const randBtn = document.createElement('button');
        randBtn.type = 'button';
        randBtn.className = 'zen-quick-pill accent';
        randBtn.innerHTML = '<span>🧠</span><span>Daily Mind Pick</span>';
        randBtn.addEventListener('click', () => {
            const mindPool = this.getCatalog().filter(g => g.category === 'mind' || g.category === 'numbers' || g.category === 'strategy');
            const pick = mindPool[Math.floor(Math.random() * mindPool.length)];
            if (pick) this.openArcade('playing', pick.id);
        });
        strip.appendChild(randBtn);

        // Top 3 recent games, or 3 featured new mind games if first visit
        const featuredIds = this.recentGames.length > 0
            ? this.recentGames.slice(0, 3)
            : ['nonogram', 'queens', 'mastermind'];

        featuredIds.forEach(id => {
            const g = this.getGameMeta(id);
            if (!g) return;
            const pill = document.createElement('button');
            pill.type = 'button';
            pill.className = 'zen-quick-pill';
            pill.innerHTML = `<span>${g.icon}</span><span>${g.name}</span>`;
            pill.addEventListener('click', () => this.openArcade('playing', g.id));
            strip.appendChild(pill);
        });
    }

    switchTab(gameName) {
        if (this.games[this.activeGame] && typeof this.games[this.activeGame].pause === 'function') {
            this.games[this.activeGame].pause();
        }

        this.activeGame = gameName;
        this.recordRecent(gameName);
        this.updateActiveGameHeader();
        this.renderQuickSwitcher();

        document.querySelectorAll('.game-cabinet').forEach(cab => {
            if (cab.id === `game-${gameName}`) {
                cab.classList.remove('hidden');
            } else {
                cab.classList.add('hidden');
            }
        });

        window.sounds.playTone(440, 'sine', 0.06, 0.06);
    }

    registerGame(name, instance) {
        this.games[name] = instance;
    }

    isGameActive(name) {
        return this.isArcadeOpen && this.viewMode === 'playing' && this.activeGame === name;
    }
}

window.arcadeApp = new ArcadeApp();

// Timer Class with Pause and Resume
class Timer {
    constructor(elementId) {
        this.element = document.getElementById(elementId);
        this.seconds = 0;
        this.timer = null;
    }

    start() {
        if (this.timer) return;
        this.timer = setInterval(() => {
            this.seconds++;
            this.updateDisplay();
        }, 1000);
        this.updateDisplay();
    }

    stop() {
        if (this.timer) {
            clearInterval(this.timer);
            this.timer = null;
        }
    }

    reset() {
        this.stop();
        this.seconds = 0;
        this.updateDisplay();
    }

    updateDisplay() {
        if (!this.element) return;
        const minutes = Math.floor(this.seconds / 60);
        const remainingSeconds = this.seconds % 60;
        this.element.textContent = `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
    }
}

// Global Timers for Games
const snakeTimer = new Timer('snakeTimer');
const sudokuTimer = new Timer('sudokuTimer');
const wordleTimer = new Timer('wordleTimer');
const nerdleTimer = new Timer('nerdleTimer');
const tetrisTimer = new Timer('tetrisTimer');
const blockbreakerTimer = new Timer('blockbreakerTimer');

// High Score Storage Helper
window.ScoreStorage = {
    get: function(key, callback) {
        try {
            if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
                chrome.storage.local.get([key], (res) => callback(res[key] || 0));
            } else {
                callback(parseInt(localStorage.getItem(key) || '0', 10));
            }
        } catch (e) {
            callback(0);
        }
    },
    set: function(key, val) {
        try {
            if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
                chrome.storage.local.set({ [key]: val });
            } else {
                localStorage.setItem(key, val.toString());
            }
        } catch (e) {}
    }
};

// ==========================================================================
// Universal Victory Celebration & Confetti Engine
// ==========================================================================
class ConfettiEngine {
    constructor(canvasId = 'confettiCanvas') {
        this.canvasId = canvasId;
        this.canvas = null;
        this.ctx = null;
        this.particles = [];
        this.animationFrame = null;
        this.colors = ['#f59e0b', '#ec4899', '#38bdf8', '#10b981', '#a855f7', '#fbbf24', '#f43f5e'];
    }

    init() {
        if (!this.canvas) {
            this.canvas = document.getElementById(this.canvasId);
            if (this.canvas) {
                this.ctx = this.canvas.getContext('2d');
                window.addEventListener('resize', () => this.resize());
            }
        }
    }

    resize() {
        if (!this.canvas) return;
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    burst(count = 95) {
        this.init();
        if (!this.canvas || !this.ctx) return;
        this.resize();
        this.particles = [];
        const centerX = this.canvas.width / 2;
        const centerY = this.canvas.height / 2 - 40;

        for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const velocity = 6 + Math.random() * 14;
            this.particles.push({
                x: centerX,
                y: centerY,
                vx: Math.cos(angle) * velocity,
                vy: Math.sin(angle) * velocity - 4,
                color: this.colors[Math.floor(Math.random() * this.colors.length)],
                size: 6 + Math.random() * 8,
                rotation: Math.random() * 360,
                rotationSpeed: (Math.random() - 0.5) * 12,
                opacity: 1,
                gravity: 0.28,
                drag: 0.982,
                decay: 0.007 + Math.random() * 0.008,
                shape: Math.random() > 0.4 ? 'rect' : 'circle'
            });
        }

        if (this.animationFrame) cancelAnimationFrame(this.animationFrame);
        this.render();
    }

    render() {
        if (!this.ctx) return;
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.x += p.vx;
            p.y += p.vy;
            p.vy += p.gravity;
            p.vx *= p.drag;
            p.vy *= p.drag;
            p.rotation += p.rotationSpeed;
            p.opacity -= p.decay;

            if (p.opacity <= 0 || p.y > this.canvas.height + 20) {
                this.particles.splice(i, 1);
                continue;
            }

            this.ctx.save();
            this.ctx.translate(p.x, p.y);
            this.ctx.rotate((p.rotation * Math.PI) / 180);
            this.ctx.globalAlpha = Math.max(0, p.opacity);
            this.ctx.fillStyle = p.color;

            if (p.shape === 'rect') {
                this.ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.6);
            } else {
                this.ctx.beginPath();
                this.ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
                this.ctx.fill();
            }
            this.ctx.restore();
        }

        if (this.particles.length > 0) {
            this.animationFrame = requestAnimationFrame(() => this.render());
        } else {
            this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        }
    }

    clear() {
        if (this.animationFrame) cancelAnimationFrame(this.animationFrame);
        if (this.ctx && this.canvas) {
            this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        }
        this.particles = [];
    }
}

window.confetti = new ConfettiEngine();

// Universal Floating Toast Notification (Replaces alert())
window.showToast = function(text, icon = 'ℹ️', duration = 3000) {
    const toast = document.getElementById('gameToast');
    const toastIcon = document.getElementById('gameToastIcon');
    const toastText = document.getElementById('gameToastText');
    if (!toast || !toastText) return;

    if (toastIcon) toastIcon.textContent = icon;
    toastText.textContent = text;
    toast.classList.remove('hidden');

    if (window._toastTimeout) clearTimeout(window._toastTimeout);
    window._toastTimeout = setTimeout(() => {
        toast.classList.add('hidden');
    }, duration);
};

// Universal Win Celebration Modal
window.celebrateWin = function({ title = 'VICTORY!', subtitle = 'You beat the challenge!', trophy = '🏆', stats = [], onRestart = null }) {
    if (window.sounds) window.sounds.win();
    window.confetti.burst(110);

    const overlay = document.getElementById('winCelebrationOverlay');
    const trophyEl = document.getElementById('winTrophy');
    const titleEl = document.getElementById('winTitle');
    const subtitleEl = document.getElementById('winSubtitle');
    const statsContainer = document.getElementById('winStats');
    const playAgainBtn = document.getElementById('winPlayAgainBtn');
    const closeBtn = document.getElementById('winCloseBtn');

    if (trophyEl) trophyEl.textContent = trophy;
    if (titleEl) titleEl.textContent = title;
    if (subtitleEl) subtitleEl.textContent = subtitle;

    if (statsContainer) {
        statsContainer.innerHTML = '';
        stats.forEach(s => {
            const pill = document.createElement('div');
            pill.className = 'stat-pill' + (s.wide ? ' stat-pill-wide' : '');
            pill.innerHTML = `<span class="stat-pill-label">${s.label}</span><span class="stat-pill-val">${s.val}</span>`;
            statsContainer.appendChild(pill);
        });
    }

    const closeOverlay = () => {
        if (overlay) overlay.classList.add('hidden');
        window.confetti.clear();
    };

    if (playAgainBtn) {
        playAgainBtn.innerHTML = '<span>🎮 Play Again</span>';
        playAgainBtn.onclick = () => {
            closeOverlay();
            if (typeof onRestart === 'function') onRestart();
        };
    }

    if (closeBtn) {
        closeBtn.onclick = () => {
            closeOverlay();
        };
    }

    if (overlay) overlay.classList.remove('hidden');
};

// Universal Game Over Modal for non-canvas games (Wordle, 2048, Minesweeper)
window.showGameOverModal = function({ title = 'GAME OVER', subtitle = 'Better luck next time!', icon = '💀', stats = [], onRestart = null }) {
    if (window.sounds) window.sounds.gameOver();

    const overlay = document.getElementById('winCelebrationOverlay');
    const trophyEl = document.getElementById('winTrophy');
    const titleEl = document.getElementById('winTitle');
    const subtitleEl = document.getElementById('winSubtitle');
    const statsContainer = document.getElementById('winStats');
    const playAgainBtn = document.getElementById('winPlayAgainBtn');
    const closeBtn = document.getElementById('winCloseBtn');

    if (trophyEl) trophyEl.textContent = icon;
    if (titleEl) titleEl.textContent = title;
    if (subtitleEl) subtitleEl.textContent = subtitle;

    if (statsContainer) {
        statsContainer.innerHTML = '';
        stats.forEach(s => {
            const pill = document.createElement('div');
            pill.className = 'stat-pill' + (s.wide ? ' stat-pill-wide' : '');
            pill.innerHTML = `<span class="stat-pill-label">${s.label}</span><span class="stat-pill-val">${s.val}</span>`;
            statsContainer.appendChild(pill);
        });
    }

    const closeOverlay = () => {
        if (overlay) overlay.classList.add('hidden');
    };

    if (playAgainBtn) {
        playAgainBtn.innerHTML = '<span>🔄 Try Again</span>';
        playAgainBtn.onclick = () => {
            closeOverlay();
            if (typeof onRestart === 'function') onRestart();
        };
    }

    if (closeBtn) {
        closeBtn.onclick = () => {
            closeOverlay();
        };
    }

    if (overlay) overlay.classList.remove('hidden');
};

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
    window.confetti.init();
    window.arcadeApp.init();
});