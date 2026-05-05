const bunny = document.getElementById('bunny');
const gameWorld = document.getElementById('game-world');
const scoreDisplay = document.getElementById('score');
const gameOverScreen = document.getElementById('game-over');
const finalScoreDisplay = document.getElementById('final-score');

let score = 0;
let isJumping = false;
let gameRunning = true;
let obstacles = [];
let spawnInterval;
let gameLoop;

// Food emojis for obstacles
const foods = ['🍔', '🍕', '🍔', '🍕', '🍔', '🍕'];

function jump() {
  if (isJumping || !gameRunning) return;
  
  isJumping = true;
  bunny.classList.add('jumping');
  
  // Jump lasts 500ms total (250ms up via CSS transition, 250ms down)
  setTimeout(() => {
    bunny.classList.remove('jumping');
    setTimeout(() => {
      isJumping = false;
    }, 250);
  }, 250);
}

function spawnObstacle() {
  if (!gameRunning) return;
  
  const obstacle = document.createElement('div');
  obstacle.className = 'obstacle';
  obstacle.textContent = foods[Math.floor(Math.random() * foods.length)];
  obstacle.style.right = '-50px';
  
  gameWorld.appendChild(obstacle);
  obstacles.push(obstacle);
}

function updateGame() {
  if (!gameRunning) return;
  
  const bunnyRect = bunny.getBoundingClientRect();
  
  obstacles.forEach((obstacle, index) => {
    // Move obstacle left
    const currentRight = parseInt(obstacle.style.right) || 0;
    obstacle.style.right = (currentRight + 5) + 'px';
    
    // Check collision
    const obsRect = obstacle.getBoundingClientRect();
    
    // Collision detection with some padding for fairness
    const collisionPadding = 15;
    if (
      bunnyRect.right - collisionPadding > obsRect.left &&
      bunnyRect.left + collisionPadding < obsRect.right &&
      bunnyRect.bottom - collisionPadding > obsRect.top &&
      bunnyRect.top + collisionPadding < obsRect.bottom
    ) {
      gameOver();
      return;
    }
    
    // Remove off-screen obstacles and add score
    if (currentRight > window.innerWidth + 50) {
      obstacle.remove();
      obstacles.splice(index, 1);
      score++;
      scoreDisplay.textContent = score;
    }
  });
}

function gameOver() {
  gameRunning = false;
  clearInterval(spawnInterval);
  clearInterval(gameLoop);
  
  finalScoreDisplay.textContent = score;
  gameOverScreen.classList.remove('hidden');
}

function resetGame() {
  // Clear all obstacles
  obstacles.forEach(obs => obs.remove());
  obstacles = [];
  
  // Reset state
  score = 0;
  scoreDisplay.textContent = 0;
  gameRunning = true;
  isJumping = false;
  bunny.classList.remove('jumping');
  
  // Hide game over screen
  gameOverScreen.classList.add('hidden');
  
  // Restart loops
  startGame();
}

function startGame() {
  // Spawn obstacles every 1.5-2.5 seconds
  spawnInterval = setInterval(() => {
    if (Math.random() > 0.3) { // 70% chance to spawn
      spawnObstacle();
    }
  }, 1500);
  
  // Game update loop (60fps)
  gameLoop = setInterval(updateGame, 16);
}

// Event listeners
document.addEventListener('keydown', (e) => {
  if (e.code === 'Space') {
    e.preventDefault();
    jump();
  }
});

// Touch support for mobile
document.addEventListener('touchstart', (e) => {
  if (gameRunning) {
    e.preventDefault();
    jump();
  }
});

// Start the game
startGame();
