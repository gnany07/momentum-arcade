const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const distDir = path.join(__dirname, 'dist');
if (!fs.existsSync(distDir)) {
    fs.mkdirSync(distDir, { recursive: true });
}

const manifest = JSON.parse(fs.readFileSync(path.join(__dirname, 'manifest.json'), 'utf8'));
const version = manifest.version || '1.0.0';
const zipName = `momentum-arcade-v${version}.zip`;
const zipPath = path.join(distDir, zipName);

console.log(`Packaging Momentum Arcade v${version} (26 Games + Discovery Hub + Lo-Fi) for Chrome Web Store...`);

const filesToInclude = [
    'manifest.json',
    'index.html',
    'styles.css',
    'games_catalog.js',
    'script.js',
    'quotes.js',
    'lofi.js',
    'snake.js',
    'sudoku.js',
    'wordle_words.js',
    'wordle.js',
    'connections.js',
    'codenames.js',
    'nerdle.js',
    'strands.js',
    'contexto.js',
    'worldle.js',
    'tetris.js',
    'blockbreaker.js',
    'game2048.js',
    'flappybird.js',
    'minesweeper.js',
    'pong.js',
    'spaceinvaders.js',
    'nonogram.js',
    'queens.js',
    'kenken.js',
    'mastermind.js',
    'lightsout.js',
    'hanoi.js',
    'sliding15.js',
    'memorymatrix.js',
    'reversi.js',
    'connect4.js',
    'privacy_policy.html',
    'icons'
];

filesToInclude.forEach(file => {
    if (!fs.existsSync(path.join(__dirname, file))) {
        console.error(`ERROR: Required extension file missing: ${file}`);
        process.exit(1);
    }
});

if (fs.existsSync(zipPath)) {
    fs.unlinkSync(zipPath);
}

try {
    const includeArgs = filesToInclude.map(f => `"${f}"`).join(' ');
    execSync(`zip -r "${zipPath}" ${includeArgs}`, { cwd: __dirname, stdio: 'inherit' });
    const stat = fs.statSync(zipPath);
    console.log(`\nSUCCESS! Chrome Web Store package created:`);
    console.log(`  Path: ${zipPath}`);
    console.log(`  Size: ${(stat.size / 1024).toFixed(1)} KB`);
    console.log(`\nYou can directly upload this ZIP to the Chrome Web Store Developer Dashboard!`);
} catch (err) {
    console.error('Failed to create zip file:', err);
    process.exit(1);
}
