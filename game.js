class OnePieceRunner {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.score = 0;
        this.highScore = localStorage.getItem('onePieceHighScore') || 0;
        this.gameSpeed = 5;
        this.isGameRunning = false;
        this.isPaused = false;
        this.selectedCharacter = 'luffy';
        this.isMobile = window.innerWidth <= 768;
        this.isMobile = window.innerWidth <= 768;
        
        // Character definitions
        this.characters = {
            luffy: { color: '#FF0000', hatColor: '#FFD700' },
            zoro: { color: '#228B22', hairColor: '#32CD32' },
            sanji: { color: '#000080', hairColor: '#FFD700' },
            nami: { color: '#FF69B4', hairColor: '#FFA500' }
        };
        
        // Game objects
        this.player = {
            x: 400,
            y: 300,
            width: 40,
            height: 60,
            velocityY: 0,
            isJumping: false,
            isRolling: false,
            lane: 1
        };
        
        this.obstacles = [];
        this.collectibles = [];
        this.lanes = [300, 400, 500];
        
        this.init();
    }
    
    init() {
        this.setupCanvas();
        this.updateScore();
        this.bindEvents();
        this.setupCharacterSelect();
        this.gameLoop();
    }
    
    setupCanvas() {
        // Make canvas responsive
        const resizeCanvas = () => {
            const container = this.canvas.parentElement;
            const containerWidth = container.clientWidth - 40; // Account for padding
            
            if (this.isMobile) {
                // On mobile, make canvas fit screen width
                this.canvas.style.width = containerWidth + 'px';
                this.canvas.style.height = (containerWidth * 0.5) + 'px'; // 2:1 aspect ratio
            } else {
                // On desktop, maintain original size
                this.canvas.style.width = '800px';
                this.canvas.style.height = '400px';
            }
        };
        
        resizeCanvas();
        window.addEventListener('resize', resizeCanvas);
    }
    
    bindEvents() {
        document.getElementById('startBtn').addEventListener('click', () => this.startGame());
        document.getElementById('pauseBtn').addEventListener('click', () => this.togglePause());
        document.getElementById('restartBtn').addEventListener('click', () => this.restartGame());
        document.getElementById('selectBtn').addEventListener('click', () => this.confirmCharacterSelection());
        
        // Desktop keyboard controls
        document.addEventListener('keydown', (e) => {
            if (!this.isGameRunning || this.isPaused) return;
            
            switch(e.key) {
                case 'ArrowLeft':
                    e.preventDefault();
                    this.movePlayer('left');
                    break;
                case 'ArrowRight':
                    e.preventDefault();
                    this.movePlayer('right');
                    break;
                case ' ':
                    e.preventDefault();
                    this.jump();
                    break;
                case 'ArrowDown':
                    e.preventDefault();
                    this.roll();
                    break;
            }
        });
        
        // Mobile touch controls
        if (this.isMobile) {
            this.setupMobileControls();
        }
    }
    
    setupMobileControls() {
        // Left button
        document.getElementById('leftBtn').addEventListener('touchstart', (e) => {
            e.preventDefault();
            if (this.isGameRunning && !this.isPaused) {
                this.movePlayer('left');
            }
        });
        
        // Right button
        document.getElementById('rightBtn').addEventListener('touchstart', (e) => {
            e.preventDefault();
            if (this.isGameRunning && !this.isPaused) {
                this.movePlayer('right');
            }
        });
        
        // Jump button
        document.getElementById('jumpBtn').addEventListener('touchstart', (e) => {
            e.preventDefault();
            if (this.isGameRunning && !this.isPaused) {
                this.jump();
            }
        });
        
        // Roll button
        document.getElementById('rollBtn').addEventListener('touchstart', (e) => {
            e.preventDefault();
            if (this.isGameRunning && !this.isPaused) {
                this.roll();
            }
        });
        
        // Also add click events for testing on desktop
        document.getElementById('leftBtn').addEventListener('click', (e) => {
            e.preventDefault();
            if (this.isGameRunning && !this.isPaused) {
                this.movePlayer('left');
            }
        });
        
        document.getElementById('rightBtn').addEventListener('click', (e) => {
            e.preventDefault();
            if (this.isGameRunning && !this.isPaused) {
                this.movePlayer('right');
            }
        });
        
        document.getElementById('jumpBtn').addEventListener('click', (e) => {
            e.preventDefault();
            if (this.isGameRunning && !this.isPaused) {
                this.jump();
            }
        });
        
        document.getElementById('rollBtn').addEventListener('click', (e) => {
            e.preventDefault();
            if (this.isGameRunning && !this.isPaused) {
                this.roll();
            }
        });
    }
    
    startGame() {
        this.isGameRunning = true;
        this.isPaused = false;
        this.score = 0;
        this.gameSpeed = 5;
        this.obstacles = [];
        this.collectibles = [];
        this.player.lane = 1;
        this.player.x = this.lanes[1];
        this.player.y = 300;
        this.player.velocityY = 0;
        this.player.isJumping = false;
        this.player.isRolling = false;
        
        document.getElementById('startBtn').style.display = 'none';
        document.getElementById('pauseBtn').style.display = 'inline-block';
        document.getElementById('gameOver').style.display = 'none';
    }
    
    togglePause() {
        this.isPaused = !this.isPaused;
        document.getElementById('pauseBtn').textContent = this.isPaused ? 'Resume' : 'Pause';
    }
    
    setupCharacterSelect() {
        document.querySelectorAll('.character').forEach(char => {
            char.addEventListener('click', () => {
                document.querySelectorAll('.character').forEach(c => c.classList.remove('selected'));
                char.classList.add('selected');
                this.selectedCharacter = char.dataset.character;
            });
        });
        
        // Show character select screen initially
        document.getElementById('characterSelect').style.display = 'block';
        document.getElementById('startBtn').style.display = 'none';
        document.getElementById('pauseBtn').style.display = 'none';
    }
    
    confirmCharacterSelection() {
        if (this.selectedCharacter) {
            document.getElementById('characterSelect').style.display = 'none';
            document.getElementById('startBtn').style.display = 'inline-block';
        }
    }
    
    restartGame() {
        this.setupCharacterSelect();
    }
    
    movePlayer(direction) {
        if (direction === 'left' && this.player.lane > 0) {
            this.player.lane--;
        } else if (direction === 'right' && this.player.lane < 2) {
            this.player.lane++;
        }
        this.player.x = this.lanes[this.player.lane];
    }
    
    jump() {
        if (!this.player.isJumping) {
            this.player.velocityY = -15;
            this.player.isJumping = true;
        }
    }
    
    roll() {
        if (!this.player.isRolling && !this.player.isJumping) {
            this.player.isRolling = true;
            setTimeout(() => {
                this.player.isRolling = false;
            }, 500);
        }
    }
    
    updatePlayer() {
        // Gravity
        this.player.velocityY += 0.8;
        this.player.y += this.player.velocityY;
        
        // Ground collision
        if (this.player.y > 300) {
            this.player.y = 300;
            this.player.velocityY = 0;
            this.player.isJumping = false;
        }
        
        // Adjust height when rolling
        if (this.player.isRolling) {
            this.player.height = 30;
        } else {
            this.player.height = 60;
        }
    }
    
    spawnObstacles() {
        if (Math.random() < 0.02) {
            const lane = Math.floor(Math.random() * 3);
            this.obstacles.push({
                x: this.lanes[lane],
                y: 320,
                width: 40,
                height: 60,
                type: 'marine'
            });
        }
    }
    
    spawnCollectibles() {
        if (Math.random() < 0.03) {
            const lane = Math.floor(Math.random() * 3);
            this.collectibles.push({
                x: this.lanes[lane],
                y: Math.random() * 200 + 150,
                width: 30,
                height: 30,
                type: Math.random() < 0.5 ? 'meat' : 'treasure'
            });
        }
    }
    
    updateObstacles() {
        for (let i = this.obstacles.length - 1; i >= 0; i--) {
            this.obstacles[i].x -= this.gameSpeed;
            if (this.obstacles[i].x < -50) {
                this.obstacles.splice(i, 1);
            }
        }
    }
    
    updateCollectibles() {
        for (let i = this.collectibles.length - 1; i >= 0; i--) {
            this.collectibles[i].x -= this.gameSpeed;
            if (this.collectibles[i].x < -50) {
                this.collectibles.splice(i, 1);
            }
        }
    }
    
    checkCollisions() {
        // Obstacle collisions
        for (let obstacle of this.obstacles) {
            if (this.player.x < obstacle.x + obstacle.width &&
                this.player.x + this.player.width > obstacle.x &&
                this.player.y < obstacle.y + obstacle.height &&
                this.player.y + this.player.height > obstacle.y) {
                this.gameOver();
                return;
            }
        }
        
        // Collectible collisions
        for (let i = this.collectibles.length - 1; i >= 0; i--) {
            let collectible = this.collectibles[i];
            if (this.player.x < collectible.x + collectible.width &&
                this.player.x + this.player.width > collectible.x &&
                this.player.y < collectible.y + collectible.height &&
                this.player.y + this.player.height > collectible.y) {
                this.score += collectible.type === 'meat' ? 10 : 50;
                this.collectibles.splice(i, 1);
                this.updateScore();
            }
        }
    }
    
    gameOver() {
        this.isGameRunning = false;
        document.getElementById('pauseBtn').style.display = 'none';
        document.getElementById('startBtn').style.display = 'inline-block';
        document.getElementById('finalScore').textContent = this.score;
        document.getElementById('gameOver').style.display = 'block';
        
        if (this.score > this.highScore) {
            this.highScore = this.score;
            localStorage.setItem('onePieceHighScore', this.highScore);
            document.getElementById('highScore').textContent = this.highScore;
        }
    }
    
    updateScore() {
        document.getElementById('score').textContent = this.score;
        document.getElementById('highScore').textContent = this.highScore;
    }
    
    drawBackground() {
        this.ctx.fillStyle = '#1a1a2e';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Draw ground
        this.ctx.fillStyle = '#0f3460';
        this.ctx.fillRect(0, 360, this.canvas.width, 40);
        
        // Draw lane lines
        this.ctx.strokeStyle = '#e94560';
        this.ctx.lineWidth = 2;
        this.lanes.forEach(lane => {
            this.ctx.beginPath();
            this.ctx.moveTo(lane, 360);
            this.ctx.lineTo(lane, 400);
            this.ctx.stroke();
        });
    }
    
    drawPlayer() {
        const char = this.characters[this.selectedCharacter];
        
        // Main body
        this.ctx.fillStyle = char.color;
        this.ctx.fillRect(this.player.x, this.player.y, this.player.width, this.player.height);
        
        // Character details
        if (this.selectedCharacter === 'luffy') {
            // Straw hat
            this.ctx.fillStyle = char.hatColor;
            this.ctx.fillRect(this.player.x + 5, this.player.y + 5, 30, 15);
        } else if (this.selectedCharacter === 'zoro') {
            // Green hair
            this.ctx.fillStyle = char.hairColor;
            this.ctx.fillRect(this.player.x + 5, this.player.y + 5, 30, 15);
        } else if (this.selectedCharacter === 'sanji') {
            // Blonde hair
            this.ctx.fillStyle = char.hairColor;
            this.ctx.fillRect(this.player.x + 5, this.player.y + 5, 30, 15);
        } else if (this.selectedCharacter === 'nami') {
            // Orange hair
            this.ctx.fillStyle = char.hairColor;
            this.ctx.fillRect(this.player.x + 5, this.player.y + 5, 30, 15);
        }
    }
    
    drawObstacles() {
        for (let obstacle of this.obstacles) {
            this.ctx.fillStyle = '#000080';
            this.ctx.fillRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height);
        }
    }
    
    drawCollectibles() {
        for (let collectible of this.collectibles) {
            if (collectible.type === 'meat') {
                this.ctx.fillStyle = '#8B0000';
            } else {
                this.ctx.fillStyle = '#FFD700';
            }
            this.ctx.fillRect(collectible.x, collectible.y, collectible.width, collectible.height);
        }
    }
    
    render() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.drawBackground();
        this.drawObstacles();
        this.drawCollectibles();
        this.drawPlayer();
    }
    
    update() {
        if (!this.isGameRunning || this.isPaused) return;
        
        this.updatePlayer();
        this.spawnObstacles();
        this.spawnCollectibles();
        this.updateObstacles();
        this.updateCollectibles();
        this.checkCollisions();
        
        // Increase score and speed
        this.score++;
        if (this.score % 100 === 0) {
            this.gameSpeed += 0.5;
        }
        
        this.updateScore();
    }
    
    gameLoop() {
        this.update();
        this.render();
        requestAnimationFrame(() => this.gameLoop());
    }
}

// Start the game when page loads
window.addEventListener('load', () => {
    new OnePieceRunner();
});
