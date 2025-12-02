const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Game state
let gameState = 'start'; // 'start', 'playing', 'gameOver'
let score = 0;
let highScore = 0;
let frameCount = 0;
let confettiTriggered = false; // Flag to prevent multiple confetti spawns in same session

// Kiro character
const kiro = {
    x: 80,
    y: 250,
    width: 40,
    height: 40,
    velocity: 0,
    gravity: 0.3,
    jumpPower: -6,
    image: new Image()
};

// Load Kiro image
kiro.image.src = 'kiro-logo.png';

// Score Storage Manager - localStorage wrapper functions
function loadHighScore() {
    try {
        const saved = localStorage.getItem('flappyKiroHighScore');
        return saved ? parseInt(saved, 10) : 0;
    } catch (e) {
        console.warn('Failed to load high score:', e);
        return 0;
    }
}

function saveHighScore(score) {
    try {
        localStorage.setItem('flappyKiroHighScore', score.toString());
    } catch (e) {
        console.warn('Failed to save high score:', e);
    }
}

function checkAndUpdateHighScore(currentScore) {
    if (currentScore > highScore) {
        highScore = currentScore;
        saveHighScore(highScore);
        return true;
    }
    return false;
}

// Particle System
const particles = [];

// Particle configuration constants for all effect types
const PARTICLE_CONFIG = {
    trail: {
        size: 4,
        decay: 0.02,
        colors: ['#790ECB', '#9D4EDB'],
        spawnRate: 3  // frames between spawns
    },
    explosion: {
        size: 6,
        decay: 0.015,
        count: 20,
        colors: ['#FF6B6B', '#FFA500', '#FFD700'],
        speed: 3
    },
    sparkle: {
        size: 5,
        decay: 0.025,
        count: 12,
        colors: ['#FFD700', '#FFF700', '#FFFF00'],
        speed: 2
    },
    confetti: {
        size: 8,
        decay: 0.008,
        count: 50,
        colors: ['#790ECB', '#FF6B6B', '#FFD700', '#4ECDC4', '#FF6B9D'],
        gravity: 0.15,
        rotationSpeed: 0.1
    }
};

// Update all particles - handle position, velocity, and life decay
function updateParticles() {
    for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        
        // Update position based on velocity
        p.x += p.vx;
        p.y += p.vy;
        
        // Apply gravity if particle has gravity property
        if (p.gravity !== undefined) {
            p.vy += p.gravity;
        }
        
        // Update rotation for confetti
        if (p.rotation !== undefined && p.rotationSpeed !== undefined) {
            p.rotation += p.rotationSpeed;
        }
        
        // Decay life
        p.life -= p.decay;
    }
}

// Draw all active particles
function drawParticles() {
    for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        
        // Skip if life is depleted
        if (p.life <= 0) continue;
        
        ctx.save();
        
        // Set opacity based on remaining life
        ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
        
        // Apply rotation for confetti
        if (p.rotation !== undefined) {
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rotation);
            ctx.fillStyle = p.color;
            ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
        } else {
            // Draw regular circular particle
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
        }
        
        ctx.restore();
    }
}

// Remove dead particles (life <= 0)
function cleanupParticles() {
    for (let i = particles.length - 1; i >= 0; i--) {
        if (particles[i].life <= 0) {
            particles.splice(i, 1);
        }
    }
}

// Spawn trail particle at Kiro's position
function spawnTrailParticle(x, y) {
    const config = PARTICLE_CONFIG.trail;
    const color = config.colors[Math.floor(Math.random() * config.colors.length)];
    
    particles.push({
        x: x,
        y: y,
        vx: 0,
        vy: 0,
        life: 1.0,
        decay: config.decay,
        size: config.size,
        color: color,
        type: 'trail'
    });
}

// Clear all trail particles
function clearTrailParticles() {
    for (let i = particles.length - 1; i >= 0; i--) {
        if (particles[i].type === 'trail') {
            particles.splice(i, 1);
        }
    }
}

// Spawn explosion particles at collision point
function spawnExplosionParticles(x, y) {
    const config = PARTICLE_CONFIG.explosion;
    
    for (let i = 0; i < config.count; i++) {
        // Generate random angle for outward direction
        const angle = (Math.PI * 2 * i) / config.count + (Math.random() - 0.5) * 0.5;
        const speed = config.speed * (0.5 + Math.random() * 0.5);
        
        const color = config.colors[Math.floor(Math.random() * config.colors.length)];
        
        particles.push({
            x: x,
            y: y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            life: 1.0,
            decay: config.decay,
            size: config.size,
            color: color,
            type: 'explosion',
            gravity: 0.15  // Apply gravity to explosion particles
        });
    }
}

// Spawn sparkle particles at Kiro's position when scoring
function spawnSparkleParticles(x, y) {
    const config = PARTICLE_CONFIG.sparkle;
    
    for (let i = 0; i < config.count; i++) {
        // Generate upward and outward velocities
        const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI / 2; // Upward cone
        const speed = config.speed * (0.5 + Math.random() * 0.5);
        
        const color = config.colors[Math.floor(Math.random() * config.colors.length)];
        
        particles.push({
            x: x,
            y: y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            life: 1.0,
            decay: config.decay,
            size: config.size,
            color: color,
            type: 'sparkle'
        });
    }
}

// Spawn confetti particles across screen for new high score celebration
function spawnConfettiParticles() {
    const config = PARTICLE_CONFIG.confetti;
    
    for (let i = 0; i < config.count; i++) {
        // Random position across the screen width
        const x = Math.random() * canvas.width;
        // Start from top or slightly above
        const y = Math.random() * canvas.height * 0.3;
        
        // Random falling velocity (downward and slightly sideways)
        const vx = (Math.random() - 0.5) * 2;
        const vy = Math.random() * 2 + 1; // Falling downward
        
        // Random rotation
        const rotation = Math.random() * Math.PI * 2;
        const rotationSpeed = (Math.random() - 0.5) * config.rotationSpeed;
        
        const color = config.colors[Math.floor(Math.random() * config.colors.length)];
        
        particles.push({
            x: x,
            y: y,
            vx: vx,
            vy: vy,
            life: 1.0,
            decay: config.decay,
            size: config.size,
            color: color,
            type: 'confetti',
            gravity: config.gravity,
            rotation: rotation,
            rotationSpeed: rotationSpeed
        });
    }
}

// Obstacles
const obstacles = [];
const obstacleWidth = 60;
const obstacleGap = 180;
const obstacleSpeed = 1.5;

// Initialize game
function init() {
    gameState = 'start';
    score = 0;
    frameCount = 0;
    kiro.y = 250;
    kiro.velocity = 0;
    obstacles.length = 0;
    confettiTriggered = false; // Reset confetti flag for new game session
    // Load high score from localStorage on initialization
    highScore = loadHighScore();
}

// Handle input
function handleJump() {
    if (gameState === 'start') {
        gameState = 'playing';
        kiro.velocity = kiro.jumpPower;
    } else if (gameState === 'playing') {
        kiro.velocity = kiro.jumpPower;
    } else if (gameState === 'gameOver') {
        init();
    }
}

// Event listeners
document.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
        e.preventDefault();
        handleJump();
    }
});

canvas.addEventListener('click', handleJump);

// Update game logic
function update() {
    if (gameState !== 'playing') return;

    frameCount++;

    // Update Kiro
    kiro.velocity += kiro.gravity;
    kiro.y += kiro.velocity;

    // Spawn trail particles every 2-3 frames during flight
    if (frameCount % PARTICLE_CONFIG.trail.spawnRate === 0) {
        spawnTrailParticle(kiro.x + kiro.width / 2, kiro.y + kiro.height / 2);
    }

    // Check boundaries
    if (kiro.y + kiro.height > canvas.height || kiro.y < 0) {
        gameState = 'gameOver';
        checkAndUpdateHighScore(score);
        clearTrailParticles();
    }

    // Spawn obstacles every 180 frames
    if (frameCount % 180 === 0) {
        const minHeight = 50;
        const maxHeight = canvas.height - obstacleGap - 50;
        const topHeight = Math.random() * (maxHeight - minHeight) + minHeight;
        
        obstacles.push({
            x: canvas.width,
            topHeight: topHeight,
            bottomY: topHeight + obstacleGap,
            scored: false
        });
    }

    // Update obstacles
    for (let i = obstacles.length - 1; i >= 0; i--) {
        obstacles[i].x -= obstacleSpeed;

        // Check collision
        if (checkCollision(kiro, obstacles[i])) {
            // Spawn explosion particles at collision point
            spawnExplosionParticles(kiro.x + kiro.width / 2, kiro.y + kiro.height / 2);
            gameState = 'gameOver';
            checkAndUpdateHighScore(score);
            clearTrailParticles();
        }

        // Update score
        if (!obstacles[i].scored && obstacles[i].x + obstacleWidth < kiro.x) {
            obstacles[i].scored = true;
            score++;
            // Spawn sparkle particles when successfully passing obstacle
            spawnSparkleParticles(kiro.x + kiro.width / 2, kiro.y + kiro.height / 2);
            
            // Check for new high score and trigger confetti (only once per session)
            if (!confettiTriggered && score > highScore) {
                confettiTriggered = true;
                spawnConfettiParticles();
            }
        }

        // Remove off-screen obstacles
        if (obstacles[i].x + obstacleWidth < 0) {
            obstacles.splice(i, 1);
        }
    }

}

// Collision detection
function checkCollision(bird, obstacle) {
    const birdLeft = bird.x;
    const birdRight = bird.x + bird.width;
    const birdTop = bird.y;
    const birdBottom = bird.y + bird.height;

    const obstacleLeft = obstacle.x;
    const obstacleRight = obstacle.x + obstacleWidth;

    // Check if bird is within obstacle's x range
    if (birdRight > obstacleLeft && birdLeft < obstacleRight) {
        // Check if bird hits top or bottom obstacle
        if (birdTop < obstacle.topHeight || birdBottom > obstacle.bottomY) {
            return true;
        }
    }
    return false;
}

// Draw everything
function draw() {
    // Clear canvas
    ctx.fillStyle = '#0a0a0a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw obstacles
    ctx.fillStyle = '#790ECB';
    obstacles.forEach(obstacle => {
        // Top obstacle
        ctx.fillRect(obstacle.x, 0, obstacleWidth, obstacle.topHeight);
        // Bottom obstacle
        ctx.fillRect(obstacle.x, obstacle.bottomY, obstacleWidth, canvas.height - obstacle.bottomY);
    });

    // Draw particles (trail particles behind Kiro, others in front)
    drawParticles();

    // Draw Kiro
    if (kiro.image.complete) {
        ctx.drawImage(kiro.image, kiro.x, kiro.y, kiro.width, kiro.height);
    } else {
        // Fallback if image not loaded
        ctx.fillStyle = '#790ECB';
        ctx.fillRect(kiro.x, kiro.y, kiro.width, kiro.height);
    }

    // Draw score
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 32px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(score, canvas.width / 2, 50);

    // Draw start screen
    if (gameState === 'start') {
        ctx.fillStyle = 'rgba(10, 10, 10, 0.8)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 24px sans-serif';
        ctx.fillText('Flappy Kiro', canvas.width / 2, canvas.height / 2 - 40);
        
        ctx.font = '18px sans-serif';
        ctx.fillStyle = '#790ECB';
        ctx.fillText('Press SPACE or click to start!', canvas.width / 2, canvas.height / 2 + 20);
    }

    // Draw game over screen
    if (gameState === 'gameOver') {
        ctx.fillStyle = 'rgba(10, 10, 10, 0.8)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 32px sans-serif';
        ctx.fillText('Game Over!', canvas.width / 2, canvas.height / 2 - 60);
        
        ctx.font = '24px sans-serif';
        ctx.fillText(`Score: ${score}`, canvas.width / 2, canvas.height / 2 - 10);
        
        ctx.font = '20px sans-serif';
        ctx.fillStyle = '#FFD700';
        ctx.fillText(`High Score: ${highScore}`, canvas.width / 2, canvas.height / 2 + 25);
        
        ctx.font = '18px sans-serif';
        ctx.fillStyle = '#790ECB';
        ctx.fillText('Press SPACE or click to restart', canvas.width / 2, canvas.height / 2 + 70);
    }
}

// Game loop
function gameLoop() {
    update();
    // Update particle system regardless of game state (for confetti persistence)
    updateParticles();
    cleanupParticles();
    draw();
    requestAnimationFrame(gameLoop);
}

// Start the game
init();
gameLoop();
