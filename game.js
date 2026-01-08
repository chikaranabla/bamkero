// WHERE IS KERO? - Game Engine

class SoundManager {
    constructor() {
        this.audioContext = null;
        this.bgmOscillators = [];
        this.bgmGain = null;
        this.isBgmPlaying = false;
    }

    init() {
        this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }

    ensureContext() {
        if (!this.audioContext) {
            this.init();
        }
        if (this.audioContext.state === 'suspended') {
            this.audioContext.resume();
        }
    }

    // Shooting sound - quick laser-like
    playShoot() {
        this.ensureContext();
        const osc = this.audioContext.createOscillator();
        const gain = this.audioContext.createGain();

        osc.connect(gain);
        gain.connect(this.audioContext.destination);

        osc.type = 'square';
        osc.frequency.setValueAtTime(880, this.audioContext.currentTime);
        osc.frequency.exponentialRampToValueAtTime(220, this.audioContext.currentTime + 0.1);

        gain.gain.setValueAtTime(0.15, this.audioContext.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.1);

        osc.start();
        osc.stop(this.audioContext.currentTime + 0.1);
    }

    // Correct hit sound - happy chime
    playCorrectHit() {
        this.ensureContext();
        const notes = [523.25, 659.25, 783.99]; // C5, E5, G5

        notes.forEach((freq, i) => {
            const osc = this.audioContext.createOscillator();
            const gain = this.audioContext.createGain();

            osc.connect(gain);
            gain.connect(this.audioContext.destination);

            osc.type = 'sine';
            osc.frequency.value = freq;

            const startTime = this.audioContext.currentTime + i * 0.05;
            gain.gain.setValueAtTime(0, startTime);
            gain.gain.linearRampToValueAtTime(0.2, startTime + 0.02);
            gain.gain.exponentialRampToValueAtTime(0.01, startTime + 0.3);

            osc.start(startTime);
            osc.stop(startTime + 0.3);
        });
    }

    // Wrong hit sound - buzzer
    playWrongHit() {
        this.ensureContext();
        const osc1 = this.audioContext.createOscillator();
        const osc2 = this.audioContext.createOscillator();
        const gain = this.audioContext.createGain();

        osc1.connect(gain);
        osc2.connect(gain);
        gain.connect(this.audioContext.destination);

        osc1.type = 'sawtooth';
        osc2.type = 'square';
        osc1.frequency.value = 150;
        osc2.frequency.value = 155;

        gain.gain.setValueAtTime(0.15, this.audioContext.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.3);

        osc1.start();
        osc2.start();
        osc1.stop(this.audioContext.currentTime + 0.3);
        osc2.stop(this.audioContext.currentTime + 0.3);
    }

    // Button click sound
    playClick() {
        this.ensureContext();
        const osc = this.audioContext.createOscillator();
        const gain = this.audioContext.createGain();

        osc.connect(gain);
        gain.connect(this.audioContext.destination);

        osc.type = 'sine';
        osc.frequency.value = 600;

        gain.gain.setValueAtTime(0.1, this.audioContext.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.05);

        osc.start();
        osc.stop(this.audioContext.currentTime + 0.05);
    }

    // Game over sound
    playGameOver() {
        this.ensureContext();
        const notes = [392, 349.23, 329.63, 293.66]; // G4, F4, E4, D4

        notes.forEach((freq, i) => {
            const osc = this.audioContext.createOscillator();
            const gain = this.audioContext.createGain();

            osc.connect(gain);
            gain.connect(this.audioContext.destination);

            osc.type = 'triangle';
            osc.frequency.value = freq;

            const startTime = this.audioContext.currentTime + i * 0.2;
            gain.gain.setValueAtTime(0.2, startTime);
            gain.gain.exponentialRampToValueAtTime(0.01, startTime + 0.4);

            osc.start(startTime);
            osc.stop(startTime + 0.4);
        });
    }

    // BGM - Simple retro loop
    startBGM() {
        if (this.isBgmPlaying) return;
        this.ensureContext();

        this.bgmGain = this.audioContext.createGain();
        this.bgmGain.gain.value = 0.08;
        this.bgmGain.connect(this.audioContext.destination);

        this.isBgmPlaying = true;
        this.playBGMLoop();
    }

    playBGMLoop() {
        if (!this.isBgmPlaying) return;

        // Simple bass line pattern
        const bassNotes = [130.81, 146.83, 164.81, 146.83]; // C3, D3, E3, D3
        const beatDuration = 0.25;

        bassNotes.forEach((freq, i) => {
            const osc = this.audioContext.createOscillator();
            const gain = this.audioContext.createGain();

            osc.connect(gain);
            gain.connect(this.bgmGain);

            osc.type = 'square';
            osc.frequency.value = freq;

            const startTime = this.audioContext.currentTime + i * beatDuration;
            gain.gain.setValueAtTime(0.3, startTime);
            gain.gain.exponentialRampToValueAtTime(0.01, startTime + beatDuration * 0.8);

            osc.start(startTime);
            osc.stop(startTime + beatDuration * 0.9);
        });

        // Melody layer
        const melodyNotes = [523.25, 0, 659.25, 0, 783.99, 0, 659.25, 0]; // C5, E5, G5, E5
        melodyNotes.forEach((freq, i) => {
            if (freq === 0) return;
            const osc = this.audioContext.createOscillator();
            const gain = this.audioContext.createGain();

            osc.connect(gain);
            gain.connect(this.bgmGain);

            osc.type = 'sine';
            osc.frequency.value = freq;

            const startTime = this.audioContext.currentTime + i * (beatDuration / 2);
            gain.gain.setValueAtTime(0.15, startTime);
            gain.gain.exponentialRampToValueAtTime(0.01, startTime + beatDuration * 0.4);

            osc.start(startTime);
            osc.stop(startTime + beatDuration * 0.5);
        });

        // Schedule next loop
        const loopDuration = bassNotes.length * beatDuration * 1000;
        this.bgmTimeout = setTimeout(() => this.playBGMLoop(), loopDuration);
    }

    stopBGM() {
        this.isBgmPlaying = false;
        if (this.bgmTimeout) {
            clearTimeout(this.bgmTimeout);
        }
    }
}

class Game {
    constructor() {
        this.canvas = document.getElementById('game-canvas');
        this.ctx = this.canvas.getContext('2d');

        // Sound Manager
        this.sound = new SoundManager();

        // Screens
        this.startScreen = document.getElementById('start-screen');
        this.gameScreen = document.getElementById('game-screen');
        this.gameoverScreen = document.getElementById('gameover-screen');

        // UI Elements
        this.scoreDisplay = document.getElementById('score');
        this.timerFill = document.getElementById('timer-fill');
        this.timerText = document.getElementById('timer-text');
        this.hitRyosuke = document.getElementById('hit-ryosuke');
        this.hitKero = document.getElementById('hit-kero');
        this.hitDobby = document.getElementById('hit-dobby');
        this.hitYamaguchi = document.getElementById('hit-yamaguchi');

        // Game Over Elements
        this.finalScoreDisplay = document.getElementById('final-score');
        this.rankDisplay = document.getElementById('rank');
        this.finalRyosuke = document.getElementById('final-ryosuke');
        this.finalKero = document.getElementById('final-kero');
        this.finalDobby = document.getElementById('final-dobby');
        this.finalYamaguchi = document.getElementById('final-yamaguchi');

        // Buttons
        this.startBtn = document.getElementById('start-btn');
        this.retryBtn = document.getElementById('retry-btn');

        // Game State
        this.state = 'start'; // start, playing, gameover
        this.score = 0;
        this.timeLeft = 60;
        this.lives = 3;
        this.maxLives = 3;
        this.characters = [];
        this.particles = [];
        this.bullets = [];
        this.hitCount = {
            ryosuke: 0,
            kero: 0,
            dobby: 0,
            yamaguchi: 0
        };

        // Shooter (vehicle at bottom)
        this.shooter = {
            x: 0,
            y: 0,
            width: 80,
            height: 60,
            speed: 10,
            color: '#00ffff'
        };

        // Input state
        this.keys = {
            left: false,
            right: false
        };

        // Character Configuration
        this.characterTypes = [
            { type: 'ryosuke', images: ['image/ryosuke_1.png', 'image/ryosuke_2.png'], points: 100 },
            { type: 'kero', images: ['image/kero_1.png', 'image/kero_2.png'], points: -50 },
            { type: 'dobby', images: ['image/doby.png'], points: -50 },
            { type: 'yamaguchi', images: ['image/yamaguti.png'], points: -50 }
        ];

        // Loaded Images
        this.loadedImages = {};
        this.imagesLoaded = false;

        // Timing
        this.lastSpawnTime = 0;
        this.spawnInterval = 800; // ms
        this.baseSpeed = 2;

        // Ground height
        this.groundHeight = 80;

        // Bind methods
        this.update = this.update.bind(this);
        this.handleKeyDown = this.handleKeyDown.bind(this);
        this.handleKeyUp = this.handleKeyUp.bind(this);

        // Initialize
        this.init();
    }

    async init() {
        this.resizeCanvas();
        window.addEventListener('resize', () => this.resizeCanvas());

        // Load images
        await this.loadImages();

        // Event listeners
        this.startBtn.addEventListener('click', () => {
            this.sound.playClick();
            this.startGame();
        });
        this.retryBtn.addEventListener('click', () => {
            this.sound.playClick();
            this.startGame();
        });

        // Keyboard controls
        window.addEventListener('keydown', this.handleKeyDown);
        window.addEventListener('keyup', this.handleKeyUp);

        console.log('Game initialized!');
    }

    async loadImages() {
        const loadPromises = [];

        for (const charType of this.characterTypes) {
            for (const imagePath of charType.images) {
                loadPromises.push(
                    new Promise((resolve, reject) => {
                        const img = new Image();
                        img.onload = () => {
                            this.loadedImages[imagePath] = img;
                            resolve();
                        };
                        img.onerror = reject;
                        img.src = imagePath;
                    })
                );
            }
        }

        await Promise.all(loadPromises);
        this.imagesLoaded = true;
        console.log('All images loaded!');
    }

    resizeCanvas() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;

        // Update shooter position
        this.shooter.x = this.canvas.width / 2 - this.shooter.width / 2;
        this.shooter.y = this.canvas.height - this.groundHeight - this.shooter.height;
    }

    handleKeyDown(e) {
        if (this.state === 'playing') {
            if (e.key === 'ArrowLeft') {
                this.keys.left = true;
                e.preventDefault();
            } else if (e.key === 'ArrowRight') {
                this.keys.right = true;
                e.preventDefault();
            } else if (e.key === 'Enter') {
                this.shoot();
                e.preventDefault();
            }
        }
    }

    handleKeyUp(e) {
        if (e.key === 'ArrowLeft') {
            this.keys.left = false;
        } else if (e.key === 'ArrowRight') {
            this.keys.right = false;
        }
    }

    shoot() {
        // Play shoot sound
        this.sound.playShoot();

        // Create bullet from shooter position
        this.bullets.push({
            x: this.shooter.x + this.shooter.width / 2,
            y: this.shooter.y,
            width: 8,
            height: 20,
            speed: 15
        });
    }

    startGame() {
        this.state = 'playing';
        this.score = 0;
        this.timeLeft = 60;
        this.lives = 3;
        this.characters = [];
        this.particles = [];
        this.bullets = [];
        this.hitCount = {
            ryosuke: 0,
            kero: 0,
            dobby: 0,
            yamaguchi: 0
        };
        this.lastSpawnTime = 0;

        // Reset shooter position
        this.shooter.x = this.canvas.width / 2 - this.shooter.width / 2;

        // Show game screen
        this.startScreen.classList.add('hidden');
        this.gameoverScreen.classList.add('hidden');
        this.gameScreen.classList.remove('hidden');

        // Start BGM
        this.sound.startBGM();

        // Update UI
        this.updateUI();
        this.updateLivesUI();

        // Start timer
        this.timerInterval = setInterval(() => {
            this.timeLeft--;
            this.updateTimerUI();

            if (this.timeLeft <= 0) {
                this.endGame();
            }
        }, 1000);

        // Start game loop
        this.lastTime = performance.now();
        requestAnimationFrame(this.update);
    }

    endGame() {
        this.state = 'gameover';
        clearInterval(this.timerInterval);

        // Stop BGM and play game over sound
        this.sound.stopBGM();
        this.sound.playGameOver();

        // Show game over screen
        this.gameScreen.classList.add('hidden');
        this.gameoverScreen.classList.remove('hidden');

        // Update final stats
        this.finalScoreDisplay.textContent = this.formatScore(this.score);
        this.finalRyosuke.textContent = this.hitCount.ryosuke;
        this.finalKero.textContent = this.hitCount.kero;
        this.finalDobby.textContent = this.hitCount.dobby;
        this.finalYamaguchi.textContent = this.hitCount.yamaguchi;

        // Calculate rank
        const rank = this.calculateRank(this.score);
        this.rankDisplay.textContent = rank;
        this.rankDisplay.className = 'rank ' + rank;
    }

    calculateRank(score) {
        if (score >= 2000) return 'S';
        if (score >= 1500) return 'A';
        if (score >= 1000) return 'B';
        if (score >= 500) return 'C';
        return 'D';
    }

    update(currentTime) {
        if (this.state !== 'playing') return;

        const deltaTime = currentTime - this.lastTime;
        this.lastTime = currentTime;

        // Clear canvas
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        // Update shooter position
        this.updateShooter(deltaTime);

        // Spawn characters
        if (currentTime - this.lastSpawnTime > this.spawnInterval) {
            this.spawnCharacter();
            this.lastSpawnTime = currentTime;

            // Increase difficulty over time
            const elapsed = 60 - this.timeLeft;
            this.spawnInterval = Math.max(400, 800 - elapsed * 8);
        }

        // Update and draw
        this.updateCharacters(deltaTime);
        this.updateBullets(deltaTime);
        this.checkCollisions();

        this.drawGround();
        this.drawCharacters();
        this.drawBullets();
        this.drawShooter();

        // Update and draw particles
        this.updateParticles(deltaTime);
        this.drawParticles();

        requestAnimationFrame(this.update);
    }

    updateShooter(deltaTime) {
        const speedMultiplier = deltaTime / 16.67;

        if (this.keys.left) {
            this.shooter.x -= this.shooter.speed * speedMultiplier;
        }
        if (this.keys.right) {
            this.shooter.x += this.shooter.speed * speedMultiplier;
        }

        // Keep shooter in bounds
        if (this.shooter.x < 0) this.shooter.x = 0;
        if (this.shooter.x > this.canvas.width - this.shooter.width) {
            this.shooter.x = this.canvas.width - this.shooter.width;
        }
    }

    drawShooter() {
        const x = this.shooter.x;
        const y = this.shooter.y;
        const w = this.shooter.width;
        const h = this.shooter.height;

        this.ctx.save();

        // Glow effect
        this.ctx.shadowBlur = 20;
        this.ctx.shadowColor = '#00ffff';

        // Tank body
        this.ctx.fillStyle = '#1a3a4a';
        this.ctx.fillRect(x + 5, y + 25, w - 10, h - 25);

        // Tank top
        this.ctx.fillStyle = '#00ffff';
        this.ctx.fillRect(x + 15, y + 15, w - 30, 20);

        // Cannon
        this.ctx.fillStyle = '#00ffff';
        this.ctx.fillRect(x + w/2 - 4, y, 8, 20);

        // Wheels
        this.ctx.fillStyle = '#333';
        this.ctx.beginPath();
        this.ctx.arc(x + 15, y + h - 5, 12, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.beginPath();
        this.ctx.arc(x + w - 15, y + h - 5, 12, 0, Math.PI * 2);
        this.ctx.fill();

        // Wheel details
        this.ctx.fillStyle = '#00ffff';
        this.ctx.beginPath();
        this.ctx.arc(x + 15, y + h - 5, 5, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.beginPath();
        this.ctx.arc(x + w - 15, y + h - 5, 5, 0, Math.PI * 2);
        this.ctx.fill();

        this.ctx.restore();
    }

    drawGround() {
        // Draw ground
        this.ctx.fillStyle = '#1a1a2e';
        this.ctx.fillRect(0, this.canvas.height - this.groundHeight, this.canvas.width, this.groundHeight);

        // Ground line
        this.ctx.strokeStyle = '#00ffff';
        this.ctx.lineWidth = 3;
        this.ctx.shadowBlur = 10;
        this.ctx.shadowColor = '#00ffff';
        this.ctx.beginPath();
        this.ctx.moveTo(0, this.canvas.height - this.groundHeight);
        this.ctx.lineTo(this.canvas.width, this.canvas.height - this.groundHeight);
        this.ctx.stroke();
        this.ctx.shadowBlur = 0;
    }

    spawnCharacter() {
        // Random character type (equal probability)
        const charType = this.characterTypes[Math.floor(Math.random() * this.characterTypes.length)];
        const imagePath = charType.images[Math.floor(Math.random() * charType.images.length)];

        // Size is 3x larger (180-300 pixels)
        const size = 180 + Math.random() * 120;

        // Random position
        const x = Math.random() * (this.canvas.width - size);
        const y = -size;

        // Speed increases over time
        const elapsed = 60 - this.timeLeft;
        const speed = this.baseSpeed + elapsed * 0.05 + Math.random() * 1.5;

        // Slight horizontal movement
        const vx = (Math.random() - 0.5) * 2;

        this.characters.push({
            type: charType.type,
            image: this.loadedImages[imagePath],
            points: charType.points,
            x: x,
            y: y,
            size: size,
            speed: speed,
            vx: vx,
            rotation: (Math.random() - 0.5) * 0.05,
            angle: 0
        });
    }

    updateCharacters(deltaTime) {
        const speedMultiplier = deltaTime / 16.67; // Normalize to 60fps
        const groundY = this.canvas.height - this.groundHeight;

        this.characters = this.characters.filter(char => {
            char.y += char.speed * speedMultiplier;
            char.x += char.vx * speedMultiplier;
            char.angle += char.rotation * speedMultiplier;

            // Bounce off walls
            if (char.x < 0 || char.x > this.canvas.width - char.size) {
                char.vx *= -1;
            }

            // Check collision with shooter
            if (this.checkShooterCollision(char)) {
                this.onShooterHit(char);
                return false; // Remove character
            }

            // Remove if hits ground or off screen
            return char.y < groundY - char.size * 0.3;
        });
    }

    checkShooterCollision(char) {
        const charCenterX = char.x + char.size / 2;
        const charCenterY = char.y + char.size / 2;
        const charRadius = char.size / 2 * 0.7; // Slightly smaller hitbox

        const shooterCenterX = this.shooter.x + this.shooter.width / 2;
        const shooterCenterY = this.shooter.y + this.shooter.height / 2;

        // Simple box collision with some tolerance
        const dx = Math.abs(charCenterX - shooterCenterX);
        const dy = Math.abs(charCenterY - shooterCenterY);

        const combinedHalfWidth = charRadius + this.shooter.width / 2;
        const combinedHalfHeight = charRadius + this.shooter.height / 2;

        return dx < combinedHalfWidth && dy < combinedHalfHeight;
    }

    onShooterHit(char) {
        // Lose a life
        this.lives--;
        this.updateLivesUI();

        // Play damage sound
        this.sound.playWrongHit();

        // Create particles at collision point
        const x = this.shooter.x + this.shooter.width / 2;
        const y = this.shooter.y;
        this.createParticles(x, y, false);

        // Flash effect
        this.createFlashEffect(false);

        // Check game over
        if (this.lives <= 0) {
            this.endGame();
        }
    }

    updateLivesUI() {
        for (let i = 1; i <= this.maxLives; i++) {
            const heart = document.getElementById(`life-${i}`);
            if (heart) {
                if (i <= this.lives) {
                    heart.classList.remove('lost');
                } else {
                    heart.classList.add('lost');
                }
            }
        }
    }

    updateBullets(deltaTime) {
        const speedMultiplier = deltaTime / 16.67;

        this.bullets = this.bullets.filter(bullet => {
            bullet.y -= bullet.speed * speedMultiplier;
            return bullet.y > -bullet.height;
        });
    }

    checkCollisions() {
        for (let i = this.bullets.length - 1; i >= 0; i--) {
            const bullet = this.bullets[i];

            for (let j = this.characters.length - 1; j >= 0; j--) {
                const char = this.characters[j];
                const charCenterX = char.x + char.size / 2;
                const charCenterY = char.y + char.size / 2;

                // Check if bullet hits character (circular hit detection)
                const dx = bullet.x - charCenterX;
                const dy = bullet.y - charCenterY;
                const distance = Math.sqrt(dx * dx + dy * dy);

                if (distance < char.size / 2) {
                    // Hit!
                    this.onHit(char, j, charCenterX, charCenterY);
                    this.bullets.splice(i, 1);
                    break;
                }
            }
        }
    }

    drawCharacters() {
        for (const char of this.characters) {
            this.ctx.save();
            this.ctx.translate(char.x + char.size / 2, char.y + char.size / 2);
            this.ctx.rotate(char.angle);
            this.ctx.drawImage(
                char.image,
                -char.size / 2,
                -char.size / 2,
                char.size,
                char.size
            );
            this.ctx.restore();
        }
    }

    drawBullets() {
        this.ctx.save();
        this.ctx.fillStyle = '#ffff00';
        this.ctx.shadowBlur = 15;
        this.ctx.shadowColor = '#ffff00';

        for (const bullet of this.bullets) {
            this.ctx.fillRect(
                bullet.x - bullet.width / 2,
                bullet.y - bullet.height / 2,
                bullet.width,
                bullet.height
            );
        }

        this.ctx.restore();
    }

    onHit(char, index, x, y) {
        // Play appropriate sound
        if (char.points > 0) {
            this.sound.playCorrectHit();
        } else {
            this.sound.playWrongHit();
        }

        // Update score
        this.score += char.points;
        if (this.score < 0) this.score = 0;

        // Update hit count
        this.hitCount[char.type]++;

        // Create particles
        this.createParticles(x, y, char.points > 0);

        // Create score popup
        this.createScorePopup(x, y, char.points);

        // Flash effect
        this.createFlashEffect(char.points > 0);

        // Remove character
        this.characters.splice(index, 1);

        // Update UI
        this.updateUI();
    }

    createParticles(x, y, isPositive) {
        const color = isPositive ? '#00ff00' : '#ff0066';
        const count = 20;

        for (let i = 0; i < count; i++) {
            const angle = (Math.PI * 2 * i) / count;
            const speed = 5 + Math.random() * 8;

            this.particles.push({
                x: x,
                y: y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                size: 4 + Math.random() * 6,
                color: color,
                life: 1
            });
        }
    }

    updateParticles(deltaTime) {
        const speedMultiplier = deltaTime / 16.67;

        this.particles = this.particles.filter(p => {
            p.x += p.vx * speedMultiplier;
            p.y += p.vy * speedMultiplier;
            p.vy += 0.3 * speedMultiplier; // Gravity
            p.life -= 0.025 * speedMultiplier;
            return p.life > 0;
        });
    }

    drawParticles() {
        for (const p of this.particles) {
            this.ctx.save();
            this.ctx.globalAlpha = p.life;
            this.ctx.fillStyle = p.color;
            this.ctx.shadowBlur = 15;
            this.ctx.shadowColor = p.color;
            this.ctx.beginPath();
            this.ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.restore();
        }
    }

    createScorePopup(x, y, points) {
        const popup = document.createElement('div');
        popup.className = 'score-popup ' + (points > 0 ? 'positive' : 'negative');
        popup.textContent = (points > 0 ? '+' : '') + points;
        popup.style.left = x + 'px';
        popup.style.top = y + 'px';

        document.querySelector('.game-container').appendChild(popup);

        setTimeout(() => popup.remove(), 1000);
    }

    createFlashEffect(isPositive) {
        const flash = document.createElement('div');
        flash.className = 'hit-flash ' + (isPositive ? 'positive' : 'negative');

        document.querySelector('.game-container').appendChild(flash);

        setTimeout(() => flash.remove(), 100);
    }

    updateUI() {
        this.scoreDisplay.textContent = this.formatScore(this.score);
        this.hitRyosuke.textContent = this.hitCount.ryosuke;
        this.hitKero.textContent = this.hitCount.kero;
        this.hitDobby.textContent = this.hitCount.dobby;
        this.hitYamaguchi.textContent = this.hitCount.yamaguchi;
    }

    updateTimerUI() {
        const percentage = (this.timeLeft / 60) * 100;
        this.timerFill.style.width = percentage + '%';
        this.timerText.textContent = this.timeLeft;

        // Change color when low
        if (this.timeLeft <= 10) {
            this.timerFill.style.background = 'linear-gradient(90deg, #ff0066, #ff0000)';
        } else {
            this.timerFill.style.background = 'linear-gradient(90deg, #00ffff, #00ff00)';
        }
    }

    formatScore(score) {
        return score.toString().padStart(5, '0');
    }
}

// Start game when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new Game();
});
