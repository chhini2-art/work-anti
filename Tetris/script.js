const canvas = document.getElementById('tetris-canvas');
const ctx = canvas.getContext('2d');
const nextCanvas = document.getElementById('next-canvas');
const nextCtx = nextCanvas.getContext('2d');

const scoreElement = document.getElementById('score-display');
const levelElement = document.getElementById('level-display');
const linesElement = document.getElementById('lines-display');

const overlay = document.getElementById('overlay');
const overlayTitle = document.getElementById('overlay-title');
const overlayMsg = document.getElementById('overlay-msg');
const startBtn = document.getElementById('start-btn');

const COLS = 10;
const ROWS = 20;
const BLOCK_SIZE = 30;

// Tetromino colors - Neon aesthetic
const COLORS = [
    null,
    '#38bdf8', // I - Cyan
    '#3b82f6', // J - Blue
    '#f97316', // L - Orange
    '#eab308', // O - Yellow
    '#4ade80', // S - Green
    '#a855f7', // T - Purple
    '#ef4444'  // Z - Red
];

// Tetromino Matrices
const PIECES = [
    [],
    [ // I
        [0, 0, 0, 0],
        [1, 1, 1, 1],
        [0, 0, 0, 0],
        [0, 0, 0, 0]
    ],
    [ // J
        [2, 0, 0],
        [2, 2, 2],
        [0, 0, 0]
    ],
    [ // L
        [0, 0, 3],
        [3, 3, 3],
        [0, 0, 0]
    ],
    [ // O
        [4, 4],
        [4, 4]
    ],
    [ // S
        [0, 5, 5],
        [5, 5, 0],
        [0, 0, 0]
    ],
    [ // T
        [0, 6, 0],
        [6, 6, 6],
        [0, 0, 0]
    ],
    [ // Z
        [7, 7, 0],
        [0, 7, 7],
        [0, 0, 0]
    ]
];

let board = [];
let score = 0;
let lines = 0;
let level = 1;
let dropCounter = 0;
let dropInterval = 1000;
let lastTime = 0;
let animationId;
let gameActive = false;

let player = {
    pos: {x: 0, y: 0},
    matrix: null,
};
let nextPieceMatrix = null;

// Initialize board
function createMatrix(w, h) {
    const matrix = [];
    while (h--) {
        matrix.push(new Array(w).fill(0));
    }
    return matrix;
}

function collide(board, player) {
    const m = player.matrix;
    const o = player.pos;
    for (let y = 0; y < m.length; ++y) {
        for (let x = 0; x < m[y].length; ++x) {
            if (m[y][x] !== 0 &&
               (board[y + o.y] && board[y + o.y][x + o.x]) !== 0) {
                return true;
            }
        }
    }
    return false;
}

function merge(board, player) {
    player.matrix.forEach((row, y) => {
        row.forEach((value, x) => {
            if (value !== 0) {
                board[y + player.pos.y][x + player.pos.x] = value;
            }
        });
    });
}

function drawMatrix(matrix, offset, context, blockSize = BLOCK_SIZE) {
    matrix.forEach((row, y) => {
        row.forEach((value, x) => {
            if (value !== 0) {
                context.fillStyle = COLORS[value];
                context.fillRect((x + offset.x) * blockSize, (y + offset.y) * blockSize, blockSize, blockSize);
                
                // Add inner shadow/highlight for block depth
                context.fillStyle = 'rgba(255, 255, 255, 0.3)';
                context.fillRect((x + offset.x) * blockSize, (y + offset.y) * blockSize, blockSize, 4);
                context.fillStyle = 'rgba(0, 0, 0, 0.3)';
                context.fillRect((x + offset.x) * blockSize, (y + offset.y) * blockSize + blockSize - 4, blockSize, 4);
                
                context.strokeStyle = 'rgba(0, 0, 0, 0.5)';
                context.lineWidth = 1;
                context.strokeRect((x + offset.x) * blockSize, (y + offset.y) * blockSize, blockSize, blockSize);
            }
        });
    });
}

function draw() {
    // Clear main canvas
    ctx.fillStyle = '#0f172a'; // Match board background slightly darker
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw Grid lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 1;
    for(let i=0; i<=COLS; i++) {
        ctx.beginPath();
        ctx.moveTo(i * BLOCK_SIZE, 0);
        ctx.lineTo(i * BLOCK_SIZE, canvas.height);
        ctx.stroke();
    }
    for(let i=0; i<=ROWS; i++) {
        ctx.beginPath();
        ctx.moveTo(0, i * BLOCK_SIZE);
        ctx.lineTo(canvas.width, i * BLOCK_SIZE);
        ctx.stroke();
    }

    drawMatrix(board, {x: 0, y: 0}, ctx);
    drawMatrix(player.matrix, player.pos, ctx);
}

function drawNextPiece() {
    nextCtx.clearRect(0, 0, nextCanvas.width, nextCanvas.height);
    if (!nextPieceMatrix) return;
    
    // Center the piece
    const blockSize = 25;
    const offsetX = (nextCanvas.width / blockSize - nextPieceMatrix[0].length) / 2;
    const offsetY = (nextCanvas.height / blockSize - nextPieceMatrix.length) / 2;
    drawMatrix(nextPieceMatrix, {x: offsetX, y: offsetY}, nextCtx, blockSize);
}

function getRandomPiece() {
    const index = Math.floor(Math.random() * 7) + 1;
    return PIECES[index];
}

function playerReset() {
    if (!nextPieceMatrix) {
        nextPieceMatrix = getRandomPiece();
    }
    player.matrix = nextPieceMatrix;
    nextPieceMatrix = getRandomPiece();
    drawNextPiece();
    
    player.pos.y = 0;
    player.pos.x = Math.floor(COLS / 2) - Math.floor(player.matrix[0].length / 2);
    
    // Game Over condition
    if (collide(board, player)) {
        gameOver();
    }
}

function playerDrop() {
    player.pos.y++;
    if (collide(board, player)) {
        player.pos.y--;
        merge(board, player);
        playerReset();
        arenaSweep();
    }
    dropCounter = 0;
}

function playerHardDrop() {
    while (!collide(board, player)) {
        player.pos.y++;
    }
    player.pos.y--;
    merge(board, player);
    playerReset();
    arenaSweep();
    dropCounter = 0;
}

function playerMove(offset) {
    player.pos.x += offset;
    if (collide(board, player)) {
        player.pos.x -= offset;
    }
}

function playerRotate() {
    const pos = player.pos.x;
    let offset = 1;
    rotate(player.matrix);
    while (collide(board, player)) {
        player.pos.x += offset;
        offset = -(offset + (offset > 0 ? 1 : -1));
        if (offset > player.matrix[0].length) {
            rotate(player.matrix, -1); // Reverse rotation if failed
            player.pos.x = pos;
            return;
        }
    }
}

function rotate(matrix, dir = 1) {
    for (let y = 0; y < matrix.length; ++y) {
        for (let x = 0; x < y; ++x) {
            [matrix[x][y], matrix[y][x]] = [
                matrix[y][x], matrix[x][y]
            ];
        }
    }
    if (dir > 0) {
        matrix.forEach(row => row.reverse());
    } else {
        matrix.reverse();
    }
}

function arenaSweep() {
    let rowCount = 0;
    outer: for (let y = board.length - 1; y >= 0; --y) {
        for (let x = 0; x < board[y].length; ++x) {
            if (board[y][x] === 0) {
                continue outer;
            }
        }
        const row = board.splice(y, 1)[0].fill(0);
        board.unshift(row);
        ++y;
        rowCount++;
    }
    
    if (rowCount > 0) {
        lines += rowCount;
        // Tetris scoring system
        switch(rowCount) {
            case 1: score += 100 * level; break;
            case 2: score += 300 * level; break;
            case 3: score += 500 * level; break;
            case 4: score += 800 * level; break;
        }
        level = Math.floor(lines / 10) + 1;
        dropInterval = Math.max(100, 1000 - (level - 1) * 100);
        
        updateScore();
    }
}

function updateScore() {
    scoreElement.innerText = score;
    levelElement.innerText = level;
    linesElement.innerText = lines;
}

function update(time = 0) {
    if (!gameActive) return;
    
    const deltaTime = time - lastTime;
    lastTime = time;
    
    dropCounter += deltaTime;
    if (dropCounter > dropInterval) {
        playerDrop();
    }
    
    draw();
    animationId = requestAnimationFrame(update);
}

function resetGame() {
    board = createMatrix(COLS, ROWS);
    score = 0;
    lines = 0;
    level = 1;
    dropInterval = 1000;
    updateScore();
    playerReset();
}

function startGame() {
    overlay.classList.add('hidden');
    gameActive = true;
    resetGame();
    lastTime = performance.now();
    update();
    // Re-focus the canvas or document so keys work immediately
    document.activeElement.blur();
}

function gameOver() {
    gameActive = false;
    cancelAnimationFrame(animationId);
    overlayTitle.innerText = "GAME OVER";
    overlayTitle.style.background = 'linear-gradient(135deg, #ef4444, #f97316, #fcd34d)';
    overlayTitle.style.webkitBackgroundClip = 'text';
    overlayMsg.innerText = `Final Score: ${score}`;
    startBtn.innerText = "PLAY AGAIN";
    overlay.classList.remove('hidden');
}

document.addEventListener('keydown', event => {
    // Prevent default scrolling for arrow keys and space when playing
    if (gameActive && [32, 37, 38, 39, 40].includes(event.keyCode)) {
        event.preventDefault();
    }
    
    if (!gameActive) return;
    
    switch(event.keyCode) {
        case 37: // Left
            playerMove(-1);
            break;
        case 39: // Right
            playerMove(1);
            break;
        case 40: // Down
            playerDrop();
            break;
        case 38: // Up
            playerRotate();
            break;
        case 32: // Space
            playerHardDrop();
            break;
    }
});

startBtn.addEventListener('click', startGame);

// Initial draw before start
board = createMatrix(COLS, ROWS);
draw();
