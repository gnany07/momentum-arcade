// Momentum Arcade — Master Game Catalog & Metadata Registry (26 Games)
// Powers Discovery Hub, Category Filters, Fuzzy Search, Favorites, Recents & Surprise Me!

window.MOMENTUM_CATEGORIES = [
    { id: 'all',      label: 'All Games',      icon: '✨' },
    { id: 'favorites',label: 'Favorites',      icon: '⭐' },
    { id: 'new',      label: 'New Mind Games', icon: '🆕' },
    { id: 'mind',     label: 'Logic & Mind',   icon: '🧠' },
    { id: 'word',     label: 'Word & Geo',     icon: '🔤' },
    { id: 'numbers',  label: 'Math & Grid',    icon: '🔢' },
    { id: 'strategy', label: 'Board & AI',     icon: '♟️' },
    { id: 'arcade',   label: 'Classic Arcade', icon: '🕹️' }
];

window.MOMENTUM_GAMES = [
    // === 10 NEW MIND / THINKING GAMES ===
    {
        id: 'nonogram',
        name: 'Nonogram',
        icon: '🖼️',
        category: 'mind',
        categoryLabel: 'Logic & Mind',
        tagline: 'Reveal hidden pixel art using row & column number clues.',
        tags: ['picross', 'griddlers', 'logic', 'puzzle', 'grid', 'japanese', 'deduction', 'pixel'],
        accent: '#38bdf8',
        isNew: true
    },
    {
        id: 'queens',
        name: 'Crown Queens',
        icon: '👑',
        category: 'mind',
        categoryLabel: 'Logic & Mind',
        tagline: 'Place 1 crown per row, column & color zone — no touching!',
        tags: ['n-queens', 'linkedin', 'chess', 'logic', 'deduction', 'regions', 'puzzle', 'viral'],
        accent: '#f59e0b',
        isNew: true
    },
    {
        id: 'kenken',
        name: 'KenKen',
        icon: '➕',
        category: 'numbers',
        categoryLabel: 'Math & Grid',
        tagline: 'Latin square meets arithmetic cages (+, −, ×, ÷).',
        tags: ['calcudoku', 'math', 'sudoku', 'arithmetic', 'numbers', 'logic', 'brain'],
        accent: '#a855f7',
        isNew: true
    },
    {
        id: 'mastermind',
        name: 'Mastermind',
        icon: '🎨',
        category: 'mind',
        categoryLabel: 'Logic & Mind',
        tagline: 'Crack the hidden color code using deduction pegs.',
        tags: ['codebreaker', 'colors', 'deduction', 'logic', 'clues', 'classic', 'brain'],
        accent: '#ec4899',
        isNew: true
    },
    {
        id: 'lightsout',
        name: 'Lights Out',
        icon: '💡',
        category: 'mind',
        categoryLabel: 'Logic & Mind',
        tagline: 'Toggle neighboring tiles to switch every light off.',
        tags: ['toggle', 'math', 'xor', 'grid', 'minimal', 'logic', 'puzzle'],
        accent: '#facc15',
        isNew: true
    },
    {
        id: 'hanoi',
        name: 'Tower of Hanoi',
        icon: '🗼',
        category: 'mind',
        categoryLabel: 'Logic & Mind',
        tagline: 'Move the glowing disc tower in minimum recursive moves.',
        tags: ['recursion', 'algorithm', 'stack', 'classic', 'logic', 'spatial', 'brain'],
        accent: '#22d3ee',
        isNew: true
    },
    {
        id: 'sliding15',
        name: '15-Puzzle',
        icon: '🧩',
        category: 'numbers',
        categoryLabel: 'Math & Grid',
        tagline: 'Slide numbered tiles into order on 3×3, 4×4, or 5×5 grids.',
        tags: ['sliding', 'tiles', 'spatial', 'numbers', 'classic', 'speed', 'puzzle'],
        accent: '#10b981',
        isNew: true
    },
    {
        id: 'memorymatrix',
        name: 'Memory Matrix',
        icon: '⚡',
        category: 'mind',
        categoryLabel: 'Logic & Mind',
        tagline: 'Train working memory with Pattern Grid & Sequence Recall.',
        tags: ['memory', 'simon', 'recall', 'pattern', 'lumosity', 'focus', 'brain'],
        accent: '#818cf8',
        isNew: true
    },
    {
        id: 'reversi',
        name: 'Othello / Reversi',
        icon: '⚫',
        category: 'strategy',
        categoryLabel: 'Board & AI',
        tagline: 'Outflank & flip discs on an 8×8 board vs tactical AI.',
        tags: ['board', 'ai', 'strategy', 'othello', 'reversi', 'classic', 'two-player'],
        accent: '#34d399',
        isNew: true
    },
    {
        id: 'connect4',
        name: 'Connect Four',
        icon: '🔴',
        category: 'strategy',
        categoryLabel: 'Board & AI',
        tagline: 'Drop discs to link 4 in a row against Minimax AI.',
        tags: ['board', 'ai', 'minimax', 'strategy', 'tactics', 'classic', 'four'],
        accent: '#f43f5e',
        isNew: true
    },

    // === 16 EXISTING FAVORITES ===
    {
        id: 'wordle',
        name: 'Wordle',
        icon: '🔤',
        category: 'word',
        categoryLabel: 'Word & Geo',
        tagline: '5, 6, or 7-letter word challenge with Solo & Dual Tournament.',
        tags: ['word', 'daily', 'vocabulary', 'letters', 'tournament', '2p'],
        accent: '#10b981',
        isNew: false
    },
    {
        id: 'connections',
        name: 'Connections',
        icon: '🟨',
        category: 'word',
        categoryLabel: 'Word & Geo',
        tagline: 'Group 16 words into 4 hidden categories.',
        tags: ['word', 'categories', 'nyt', 'associations', 'daily', 'mind'],
        accent: '#eab308',
        isNew: false
    },
    {
        id: 'codenames',
        name: 'Codenames Duet',
        icon: '🕵️',
        category: 'strategy',
        categoryLabel: 'Board & AI',
        tagline: 'Uncover 9 secret agents via AI or 2P Spymaster clues.',
        tags: ['word', 'spy', 'ai', '2p', 'board', 'deduction', 'party'],
        accent: '#22c55e',
        isNew: false
    },
    {
        id: 'strands',
        name: 'Strands',
        icon: '🧶',
        category: 'word',
        categoryLabel: 'Word & Geo',
        tagline: 'Trace theme words and the golden Spangram across the grid.',
        tags: ['word', 'search', 'nyt', 'theme', 'spangram', 'grid'],
        accent: '#38bdf8',
        isNew: false
    },
    {
        id: 'contexto',
        name: 'Contexto',
        icon: '🎯',
        category: 'word',
        categoryLabel: 'Word & Geo',
        tagline: 'Find the secret word ranked by semantic proximity.',
        tags: ['word', 'semantic', 'similarity', 'guessing', 'mind'],
        accent: '#14b8a6',
        isNew: false
    },
    {
        id: 'worldle',
        name: 'Worldle',
        icon: '🌍',
        category: 'word',
        categoryLabel: 'Word & Geo',
        tagline: 'Identify 240+ countries & world cities with compass radar.',
        tags: ['geography', 'map', 'countries', 'cities', 'satellite', 'trivia'],
        accent: '#0ea5e9',
        isNew: false
    },
    {
        id: 'sudoku',
        name: 'Sudoku',
        icon: '🔢',
        category: 'numbers',
        categoryLabel: 'Math & Grid',
        tagline: 'Classic 9×9 number logic with Easy, Medium & Hard modes.',
        tags: ['numbers', 'logic', 'grid', 'classic', 'puzzle', 'mind'],
        accent: '#6366f1',
        isNew: false
    },
    {
        id: 'nerdle',
        name: 'Nerdle',
        icon: '🧮',
        category: 'numbers',
        categoryLabel: 'Math & Grid',
        tagline: 'Guess the hidden 8-character math equation in 6 tries.',
        tags: ['math', 'equations', 'wordle', 'numbers', 'arithmetic'],
        accent: '#a855f7',
        isNew: false
    },
    {
        id: 'minesweeper',
        name: 'Minesweeper',
        icon: '💣',
        category: 'mind',
        categoryLabel: 'Logic & Mind',
        tagline: 'Clear the minefield using deductive neighbor counts.',
        tags: ['mines', 'logic', 'deduction', 'grid', 'classic', 'puzzle'],
        accent: '#ef4444',
        isNew: false
    },
    {
        id: '2048',
        name: '2048',
        icon: '🟪',
        category: 'numbers',
        categoryLabel: 'Math & Grid',
        tagline: 'Slide & merge powers of 2 to reach the 2048 tile.',
        tags: ['numbers', 'merge', 'sliding', 'math', 'puzzle', 'endless'],
        accent: '#f59e0b',
        isNew: false
    },
    {
        id: 'snake',
        name: 'Snake',
        icon: '🐍',
        category: 'arcade',
        categoryLabel: 'Classic Arcade',
        tagline: 'Neon arcade slither — grow longer without crashing.',
        tags: ['retro', 'arcade', 'reflex', 'classic', 'action'],
        accent: '#10b981',
        isNew: false
    },
    {
        id: 'tetris',
        name: 'Tetris',
        icon: '🧱',
        category: 'arcade',
        categoryLabel: 'Classic Arcade',
        tagline: 'Stack & clear falling tetrominoes at rising speeds.',
        tags: ['blocks', 'spatial', 'retro', 'arcade', 'classic'],
        accent: '#06b6d4',
        isNew: false
    },
    {
        id: 'blockbreaker',
        name: 'Block Breaker',
        icon: '🏏',
        category: 'arcade',
        categoryLabel: 'Classic Arcade',
        tagline: 'Smash neon brick formations across multi-stage levels.',
        tags: ['breakout', 'arkanoid', 'paddle', 'retro', 'arcade'],
        accent: '#ec4899',
        isNew: false
    },
    {
        id: 'flappy',
        name: 'Cyber Bird',
        icon: '🐦',
        category: 'arcade',
        categoryLabel: 'Classic Arcade',
        tagline: 'Tap to weave through glowing cyber pipes.',
        tags: ['flappy', 'reflex', 'endless', 'arcade', 'tap'],
        accent: '#38bdf8',
        isNew: false
    },
    {
        id: 'pong',
        name: 'Cyber Pong',
        icon: '🏓',
        category: 'arcade',
        categoryLabel: 'Classic Arcade',
        tagline: 'First to 5 wins in fast-paced neon paddle duels vs AI.',
        tags: ['paddle', 'ai', 'retro', 'arcade', 'classic'],
        accent: '#a855f7',
        isNew: false
    },
    {
        id: 'invaders',
        name: 'Space Invaders',
        icon: '👾',
        category: 'arcade',
        categoryLabel: 'Classic Arcade',
        tagline: 'Defend Earth against waves of pixel alien invaders.',
        tags: ['shooter', 'aliens', 'retro', 'arcade', 'classic'],
        accent: '#22c55e',
        isNew: false
    }
];


// Rich "How to Play" Instructions & Strategy Tips for all 26 Games
window.MOMENTUM_GUIDES = {
    nonogram: {
        goal: 'Reveal the hidden pixel pattern by filling the right cells using row and column number clues.',
        rules: [
            'Each number tells you the length of a consecutive block of filled squares in that row or column.',
            'Multiple numbers (e.g. "2 1") mean separate blocks in that exact order with at least 1 empty space between them.',
            'Completed row/column clues automatically turn green so you can track progress.'
        ],
        controls: ['Left-Click / Drag: Fill cell', 'Right-Click / Mark Mode: Place ✕', '💡 Hint: Reveal 1 cell'],
        tip: 'Start with the largest clue numbers (like a 5 on a 5×5 grid) to lock in guaranteed cells first.'
    },
    queens: {
        goal: 'Place exactly 1 Crown (👑) in every row, every column, and every colored region with zero conflicts.',
        rules: [
            'No two Crowns can share the same row, column, or colored region.',
            'Crowns cannot touch each other — not even diagonally!',
            'Red highlights immediately alert you if two Crowns conflict.'
        ],
        controls: ['Click: Cycle Empty → ✕ → 👑', 'Right-Click: Quick ✕ mark', '↩ Undo / 💡 Hint'],
        tip: 'Start with the smallest colored regions (1–2 cells) and mark ✕ on all surrounding cells once you place a Crown.'
    },
    kenken: {
        goal: 'Fill the N×N grid with numbers 1 to N so every row, column, and bold math cage is satisfied.',
        rules: [
            'Each row and column must contain every number 1..N exactly once (just like Sudoku).',
            'Each bold-outlined cage shows a target number and operator (+, −, ×, ÷) that its cells must equal.',
            'For subtraction (−) and division (÷), the larger number is always first regardless of cell order.'
        ],
        controls: ['Click cell + Keys 1–6 (or Numpad)', 'Arrow Keys: Move selection', 'Backspace: Clear cell'],
        tip: 'Fill single-cell "freebie" cages first, then look for multiplication/division cages with only one valid factor pair.'
    },
    mastermind: {
        goal: 'Crack the hidden color code within 10 guesses using logical deduction from the feedback pegs.',
        rules: [
            'Build a color sequence and submit to receive feedback dots on the right.',
            '🟢 Green dot = right color in the exact right position.',
            '🟡 Gold dot = right color exists in the code, but in a different slot.'
        ],
        controls: ['Click colors or Keys 1–6', 'Backspace: Undo peg', 'Enter: Submit code'],
        tip: 'Use your first two guesses to test 4–6 distinct colors to quickly narrow down which colors are in the secret code.'
    },
    lightsout: {
        goal: 'Switch every single glowing light OFF in as few moves as possible.',
        rules: [
            'Clicking any tile toggles its own state AND its 4 orthogonal neighbors (up, down, left, right).',
            'Order does not matter — toggling the same cell twice cancels itself out.',
            'Every puzzle is generated from a solved board and guaranteed solvable within Par moves.'
        ],
        controls: ['Click any tile to toggle cross', '💡 Optimal Hint: Highlights 1 exact move', '↺ Reset: Retry initial board'],
        tip: 'Use "Chasing the Lights": work row by row from top to bottom, clicking directly below any lit tile in the row above.'
    },
    hanoi: {
        goal: 'Move the entire stack of discs from Peg A to Peg C in the fewest possible moves.',
        rules: [
            'You can only move one top disc at a time.',
            'A larger disc can NEVER be placed on top of a smaller disc.',
            'The mathematical minimum for N discs is 2ⁿ − 1 moves (e.g., 15 moves for 4 discs).'
        ],
        controls: ['Click Source Peg → Target Peg', 'Keys 1, 2, 3: Select pegs', '↩ Undo / 💡 Next Optimal Step'],
        tip: 'Always move the smallest disc (1) every other turn in the same cyclic direction!'
    },
    sliding15: {
        goal: 'Slide numbered tiles into ascending order (1 → N) with the empty space in the bottom-right corner.',
        rules: [
            'Only tiles directly adjacent (up, down, left, right) to the empty slot can slide.',
            'Tiles turn emerald green when they are in their exact home position.',
            'Every shuffle is mathematically guaranteed solvable.'
        ],
        controls: ['Click adjacent tile', 'Arrow Keys / WASD to slide', '🔀 Shuffle New'],
        tip: 'Solve the top row first, then the leftmost column — reducing a 4×4 puzzle into an easier 3×3!'
    },
    memorymatrix: {
        goal: 'Train your working memory across expanding grids in Pattern Grid or Musical Sequence Recall mode.',
        rules: [
            'Pattern Grid: Memorize all glowing tiles at once, then tap them after they fade.',
            'Sequence Recall: Watch and listen to tiles light up one by one, then repeat them in exact order.',
            'Each cleared level increases tile count and expands the grid up to 6×6.'
        ],
        controls: ['Click tiles to recall', 'Switch Easy / Med / Hard for flash speed & lives'],
        tip: 'Group glowing tiles into familiar geometric shapes (like an "L", triangle, or diagonal) to remember larger patterns.'
    },
    reversi: {
        goal: 'Finish with more Black discs than White discs on the 8×8 board.',
        rules: [
            'Place a Black disc to sandwich one or more White discs in a straight line (horizontal, vertical, or diagonal).',
            'All sandwiched opponent discs flip to your color.',
            'If a player has no legal moves, their turn is automatically passed.'
        ],
        controls: ['Click any highlighted valid cell', '↩ Undo last turn', 'Easy / Medium / Hard AI'],
        tip: 'Corners can NEVER be flipped! Avoid placing discs diagonally adjacent to an empty corner.'
    },
    connect4: {
        goal: 'Be the first to connect 4 Red discs horizontally, vertically, or diagonally against the Minimax AI.',
        rules: [
            'Discs drop to the lowest available slot in the column you click.',
            'The AI scales from casual lookahead (Easy) to deep Alpha-Beta Minimax (Hard).',
            'Plan double-threats (two simultaneous winning spots) to beat Hard AI.'
        ],
        controls: ['Click any column to drop disc', '↩ Undo last move', 'Easy / Medium / Hard AI'],
        tip: 'Control the center column — it participates in the most horizontal and diagonal 4-in-a-row lines.'
    },
    wordle: {
        goal: 'Guess the hidden 5, 6, or 7-letter English word within 6 tries before the timer runs out.',
        rules: [
            'Green tile = right letter in the right spot; Gold = letter is in the word, wrong spot; Grey = not in word.',
            'Solo mode tracks streak & valid dictionary matches; Dual Tournament lets 2 players battle across 5 rounds.'
        ],
        controls: ['Type letters + Enter / Backspace', 'Or click on-screen keyboard', '💡 Clue for a letter hint'],
        tip: 'Open with vowel-rich words containing common consonants like CRANE, SLATE, or ADIEU.'
    },
    connections: {
        goal: 'Group 16 words into 4 secret categories of 4 words with at most 4 mistakes.',
        rules: [
            'Select 4 words that share a hidden theme and click Submit.',
            'Category difficulty colors: Yellow (Easiest) → Green → Blue → Purple (Tricky wordplay).'
        ],
        controls: ['Click 4 word tiles → Submit', '🔀 Shuffle to spot fresh patterns', '💡 Hint'],
        tip: 'Watch out for "red herrings" where 5 words look like they belong to the same group — solve the most specific group first.'
    },
    codenames: {
        goal: 'Uncover all 9 Green Agents using 1-word Spymaster clues while avoiding the 3 Black Assassins.',
        rules: [
            'Play solo with the AI Spymaster OR switch to 2-Player mode for local pass-and-play.',
            'Clicking an Assassin ends the mission immediately; hitting a Bystander ends your turn.'
        ],
        controls: ['Click word cards to guess', '⏭️ End Turn for next clue', '👁️ Show Key Map (2P Spymaster)'],
        tip: 'Don\'t feel forced to guess the full clue count if you\'re unsure — ending your turn safely protects you from Assassins.'
    },
    nerdle: {
        goal: 'Guess the hidden 8-character math equation in 6 tries (e.g., 12+35=47).',
        rules: [
            'Every guess must be a mathematically valid equation containing "=" and correct order of operations (×/÷ before +/−).',
            'Green = exact character & spot; Gold = in equation, wrong spot.'
        ],
        controls: ['Keys 0–9, +, -, *, /, =, Enter, Backspace', 'Or click the equation keypad'],
        tip: 'Use your first guess to test two different operators and 6 unique digits (like 12+34=46 or 9*8-20=52).'
    },
    strands: {
        goal: 'Uncover all Blue Theme Words and the Golden Spangram hidden inside the letter grid.',
        rules: [
            'Chain adjacent letters (horizontally, vertically, or diagonally) to spell theme-related words.',
            'The Spangram spans across the board and describes the entire puzzle theme.'
        ],
        controls: ['Click adjacent letters → Submit Word', 'Clear to reset chain', '💡 Hint'],
        tip: 'Finding the Golden Spangram early splits the board into smaller, much easier regions!'
    },
    contexto: {
        goal: 'Find the secret word (#1) using semantic similarity rankings.',
        rules: [
            'Every word you guess is ranked by how closely its meaning relates to the secret word.',
            'Lower rank numbers are closer: Green (1–300), Gold (301–1500), Red (1500+).'
        ],
        controls: ['Type any English word + Enter', '💡 Hint reveals a closer word', '🏳️ Reveal'],
        tip: 'Start with broad category words (food, nature, tech, travel, emotion) to pinpoint the semantic neighborhood.'
    },
    worldle: {
        goal: 'Identify the mystery Country or World City in 6 guesses using satellite/atlas views and compass radar.',
        rules: [
            'Each guess tells you the distance (km/miles), compass bearing arrow, and proximity percentage.',
            'Use Satellite, Physical Atlas, or Silhouette layers and optional Clue chips (at a point cost).'
        ],
        controls: ['Search & select country/city', 'Hotkeys: S (Layer), Z (Zoom), N (Neighbors)'],
        tip: 'Solve with 0 clues to earn the full 1,000-point No-Clue Bonus!'
    },
    sudoku: {
        goal: 'Fill the 9×9 grid so every row, column, and 3×3 box contains the digits 1 through 9.',
        rules: [
            'Pre-filled digits are locked; fill the empty cells using pure deduction.',
            'Choose Easy, Medium, or Hard for fewer starting clues.'
        ],
        controls: ['Click cell + Keys 1–9 (or Numpad)', '⌫ to erase', 'Check Solution'],
        tip: 'Scan one digit (1–9) at a time across all nine 3×3 boxes to spot "hidden singles" fast.'
    },
    minesweeper: {
        goal: 'Reveal all safe squares without detonating a hidden mine.',
        rules: [
            'Numbers indicate how many mines touch that square in the 8 surrounding cells.',
            'Flag suspected mines with right-click or Flag Mode.'
        ],
        controls: ['Left-Click: Dig', 'Right-Click / 🚩 Flag Mode: Flag', 'Easy (9×9) / Hard (12×12)'],
        tip: 'Look for classic "1-2-1" patterns along revealed edges — mines always sit under the two 1s!'
    },
    '2048': {
        goal: 'Slide and merge matching numbered tiles to create the 2048 tile (and beyond!).',
        rules: [
            'Every move slides all tiles in one direction; equal touching tiles merge into their sum.',
            'A new 2 or 4 tile spawns after each move; game ends when no merges remain.'
        ],
        controls: ['Arrow Keys or WASD to slide', 'Reset Grid anytime'],
        tip: 'Keep your highest-value tile anchored in one corner and build a descending snake along that edge.'
    },
    snake: {
        goal: 'Eat glowing food orbs to grow longer and beat your high score without hitting walls or yourself.',
        rules: [
            'Each orb awards points and lengthens your snake.',
            'Choose Easy (chill), Medium (classic), or Hard (turbo speed).'
        ],
        controls: ['Arrow Keys or WASD to steer', 'Start Game'],
        tip: 'Use wide perimeter loops once your snake grows long to avoid trapping yourself.'
    },
    tetris: {
        goal: 'Rotate and stack falling tetrominoes to clear horizontal lines and score big.',
        rules: [
            'Clearing 4 lines at once ("Tetris") scores maximum bonus points.',
            'Game speeds up as you clear more lines.'
        ],
        controls: ['◄ ► Move', '▲ or Space: Rotate', '▼ Soft Drop', 'P: Pause'],
        tip: 'Leave one vertical column open on the far edge specifically for the 4-block I-piece.'
    },
    blockbreaker: {
        goal: 'Bounce the energy ball off your paddle to shatter all neon brick formations.',
        rules: [
            'You start with 3 lives; letting the ball fall past your paddle costs a life.',
            'Hitting the edges of your paddle sends the ball at sharper angles.'
        ],
        controls: ['Mouse or ◄ ► / A D to move paddle', 'Space / Click: Launch', 'P: Pause'],
        tip: 'Try to carve a tunnel up one side so the ball bounces above the bricks and clears whole rows automatically!'
    },
    flappy: {
        goal: 'Fly through as many glowing cyber pipe gaps as possible without colliding.',
        rules: [
            'Each tap gives a short upward boost against gravity.',
            'Pass each pipe pair to score +1 point.'
        ],
        controls: ['Space, ▲, or Click canvas to flap'],
        tip: 'Use rhythmic, light taps near the bottom third of each gap rather than panic-tapping.'
    },
    pong: {
        goal: 'Outscore the Cyber AI — first player to 5 points wins the match!',
        rules: [
            'Hit the ball with the top or bottom edge of your paddle to add steep spin angles.',
            'Choose Easy, Medium, or Hard AI paddle speed.'
        ],
        controls: ['Mouse, ▲ ▼, or W / S to steer left paddle'],
        tip: 'Return shots toward the opposite corner from where the AI is drifting.'
    },
    invaders: {
        goal: 'Blast incoming waves of alien invaders before they reach your defense line.',
        rules: [
            'You have 3 ships (lives); dodge enemy plasma bolts while clearing formations.',
            'Remaining invaders accelerate as their numbers shrink.'
        ],
        controls: ['◄ ► or A / D to move', 'Space or Tap canvas to fire'],
        tip: 'Clear the outer columns first to slow down how quickly the alien wave drops closer to you.'
    }
};
