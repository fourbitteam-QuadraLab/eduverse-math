import * as THREE from 'three';
import { CHARACTERS, GAME_MODES } from './data.js';
import {
    createCartoonCharacter,
    buildFantasyWorld,
    buildNusantaraWorld,
    createModeInteractables
} from './worldBuilder.js';

class SoundSystem {
    constructor() {
        this.enabled = true;
        this.ctx = null;
        this.bgmTimer = null;
        this.stepIndex = 0;
        this.currentMode = 'fantasy';
    }

    init() {
        if (!this.ctx) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (AudioCtx) this.ctx = new AudioCtx();
        }
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    playNote(freq, type = 'sine', duration = 0.24, delay = 0, volume = 0.16) {
        if (!this.enabled) return;
        this.init();
        if (!this.ctx) return;

        const now = this.ctx.currentTime + delay;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, now);

        gain.gain.setValueAtTime(volume, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + duration);
    }

    startBGM(modeKey) {
        this.stopBGM();
        this.currentMode = modeKey;
        this.stepIndex = 0;

        const fantasyLead = [523.25, 659.25, 783.99, 659.25, 783.99, 880.00, 783.99, 659.25];
        const nusantaraLead = [293.66, 329.63, 440.00, 523.25, 587.33, 523.25, 440.00, 523.25];

        this.bgmTimer = setInterval(() => {
            if (!this.enabled) return;
            const seq = this.currentMode === 'fantasy' ? fantasyLead : nusantaraLead;
            const freq = seq[this.stepIndex % seq.length];
            this.playNote(freq, 'triangle', 0.3, 0, 0.12);
            this.stepIndex++;
        }, 240);
    }

    stopBGM() {
        if (this.bgmTimer) {
            clearInterval(this.bgmTimer);
            this.bgmTimer = null;
        }
    }

    playJump() {
        this.playNote(320, 'triangle', 0.16, 0, 0.20);
        this.playNote(460, 'sine', 0.14, 0.05, 0.16);
    }

    playCrystal() {
        this.playNote(660, 'sine', 0.14, 0, 0.22);
        this.playNote(990, 'sine', 0.22, 0.07, 0.22);
    }

    playSuccess() {
        [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
            this.playNote(f, 'triangle', 0.2, i * 0.11, 0.24);
        });
    }

    playError() {
        this.playNote(220, 'sawtooth', 0.22, 0, 0.22);
        this.playNote(165, 'sawtooth', 0.28, 0.16, 0.22);
    }

    playDragonRoar() {
        this.playNote(130, 'sawtooth', 0.45, 0, 0.28);
        this.playNote(98, 'sawtooth', 0.55, 0.12, 0.28);
    }

    playVictory() {
        this.stopBGM();
        [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
            this.playNote(f, 'triangle', 0.28, i * 0.13, 0.24);
        });
    }
}

class EduverseGame {
    constructor() {
        this.sound = new SoundSystem();
        this.state = 'OPENING';
        this.selectedModeKey = 'fantasy';
        this.selectedChar = CHARACTERS[0];

        this.score = 0;
        this.crystals = 0;
        this.solvedGates = 0;
        this.totalQuizAttempts = 0;
        this.correctQuizCount = 0;
        this.currentRegionIdx = 0;

        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.playerMesh = null;
        this.playerShip = null;
        this.isOnShip = false;
        this.interactables = [];
        this.animatedEntities = [];
        this.obstacles = [];
        this.solidColliders = [];
        this.activeInteractable = null;

        this.dragonNestEntity = null;
        this.dragonAlertState = 'SLEEPING';
        this.dragonTimer = 0;
        this.dragonActionTimer = 0;
        this.customBannerHint = '';

        this.keys = {};
        this.playerVelocityY = 0;
        this.isGrounded = true;
        this.playerHeading = 0;
        this.cameraYaw = 0;
        this.isDraggingMouse = false;
        this.lastMouseX = 0;
        this.walkCycle = 0;

        this.clock = new THREE.Clock();

        this.initThree();
        this.bindUIEvents();
        this.bindInputEvents();
        this.animate();
    }

    initThree() {
        const canvas = document.getElementById('game-canvas');
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x162a45);

        this.camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 250);
        this.camera.position.set(0, 5, 10);

        this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.shadowMap.enabled = true;

        window.addEventListener('resize', () => {
            this.camera.aspect = window.innerWidth / window.innerHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(window.innerWidth, window.innerHeight);
        });
    }

    showScreen(screenId) {
        document.querySelectorAll('.ui-screen').forEach(el => el.classList.remove('active'));
        document.getElementById('hud-gameplay').classList.remove('active');

        if (screenId === 'hud-gameplay') {
            document.getElementById('hud-gameplay').classList.add('active');
        } else if (screenId) {
            document.getElementById(screenId).classList.add('active');
        }
    }

    toggleModal(modalId, show) {
        const modal = document.getElementById(modalId);
        if (!modal) return;
        if (show) {
            modal.classList.add('active');
            this.state = 'MODAL';
        } else {
            modal.classList.remove('active');
            if (document.getElementById('hud-gameplay').classList.contains('active')) {
                this.state = 'PLAYING';
            }
        }
    }

    openMapBriefing(modeKey) {
        this.selectedModeKey = modeKey;
        const modeData = GAME_MODES[modeKey];
        this.selectedChar = CHARACTERS[modeData.defaultCharIndex] || CHARACTERS[0];

        document.getElementById('briefing-badge').textContent = `Ekspedisi ${modeData.title}`;
        document.getElementById('briefing-title').textContent = modeData.title;
        document.getElementById('briefing-desc').textContent = modeData.briefingDesc;

        const grid = document.getElementById('briefing-regions-grid');
        grid.innerHTML = '';

        modeData.regions.forEach((reg) => {
            const card = document.createElement('div');
            card.className = 'region-brief-card';
            card.innerHTML = `
                <div class="region-icon-circle">${reg.icon}</div>
                <div>
                    <h4>${reg.name}</h4>
                    <p>${reg.summary}</p>
                </div>
            `;
            grid.appendChild(card);
        });

        this.state = 'BRIEFING';
        this.showScreen('screen-briefing');
    }

    bindUIEvents() {
        document.getElementById('btn-start').addEventListener('click', () => {
            this.sound.init();
            this.state = 'MODE_SELECT';
            this.showScreen('screen-mode');
        });

        document.getElementById('btn-guide').addEventListener('click', () => {
            document.getElementById('modal-guide').classList.add('active');
        });
        document.getElementById('btn-close-guide').addEventListener('click', () => {
            document.getElementById('modal-guide').classList.remove('active');
        });

        document.getElementById('btn-about').addEventListener('click', () => {
            document.getElementById('modal-about').classList.add('active');
        });
        document.getElementById('btn-close-about').addEventListener('click', () => {
            document.getElementById('modal-about').classList.remove('active');
        });

        document.getElementById('btn-mode-fantasy').addEventListener('click', () => this.openMapBriefing('fantasy'));
        document.getElementById('btn-mode-nusantara').addEventListener('click', () => this.openMapBriefing('nusantara'));

        document.getElementById('btn-back-opening').addEventListener('click', () => {
            this.state = 'OPENING';
            this.showScreen('screen-opening');
        });

        document.getElementById('btn-back-mode').addEventListener('click', () => {
            this.state = 'MODE_SELECT';
            this.showScreen('screen-mode');
        });

        document.getElementById('btn-confirm-start').addEventListener('click', () => this.startAdventure());

        document.getElementById('btn-sound').addEventListener('click', (e) => {
            this.sound.enabled = !this.sound.enabled;
            e.target.textContent = this.sound.enabled ? '🔊' : '🔇';
            if (this.sound.enabled && this.state === 'PLAYING') {
                this.sound.startBGM(this.selectedModeKey);
            } else {
                this.sound.stopBGM();
            }
        });

        document.getElementById('btn-pause').addEventListener('click', () => {
            if (this.state === 'PLAYING') {
                this.state = 'PAUSED';
                this.sound.stopBGM();
                document.getElementById('modal-pause').classList.add('active');
            }
        });

        document.getElementById('btn-resume').addEventListener('click', () => {
            document.getElementById('modal-pause').classList.remove('active');
            this.state = 'PLAYING';
            this.sound.startBGM(this.selectedModeKey);
        });

        document.getElementById('btn-restart-pause').addEventListener('click', () => {
            document.getElementById('modal-pause').classList.remove('active');
            this.startAdventure();
        });

        document.getElementById('btn-home-pause').addEventListener('click', () => {
            document.getElementById('modal-pause').classList.remove('active');
            this.sound.stopBGM();
            this.state = 'OPENING';
            this.showScreen('screen-opening');
        });

        document.getElementById('btn-interact-action').addEventListener('click', () => this.triggerInteraction());
        document.getElementById('btn-close-quiz').addEventListener('click', () => this.toggleModal('modal-quiz', false));
        document.getElementById('btn-close-info').addEventListener('click', () => this.toggleModal('modal-info', false));
        document.getElementById('btn-replay-mode').addEventListener('click', () => this.startAdventure());

        document.getElementById('btn-switch-mode').addEventListener('click', () => {
            const nextMode = this.selectedModeKey === 'fantasy' ? 'nusantara' : 'fantasy';
            this.openMapBriefing(nextMode);
        });

        document.getElementById('btn-victory-home').addEventListener('click', () => {
            this.sound.stopBGM();
            this.state = 'OPENING';
            this.showScreen('screen-opening');
        });
    }

    bindInputEvents() {
        window.addEventListener('keydown', (e) => {
            this.keys[e.code] = true;

            if (e.code === 'KeyF') {
                if (document.getElementById('modal-info').classList.contains('active')) {
                    this.toggleModal('modal-info', false);
                } else if (this.state === 'PLAYING') {
                    this.triggerInteraction();
                }
            }

            if (e.code === 'Escape') {
                if (this.state === 'PLAYING') {
                    this.state = 'PAUSED';
                    this.sound.stopBGM();
                    document.getElementById('modal-pause').classList.add('active');
                } else if (this.state === 'PAUSED') {
                    document.getElementById('modal-pause').classList.remove('active');
                    this.state = 'PLAYING';
                    this.sound.startBGM(this.selectedModeKey);
                }
            }
        });

        window.addEventListener('keyup', (e) => {
            this.keys[e.code] = false;
        });

        window.addEventListener('mousedown', (e) => {
            if (this.state === 'PLAYING') {
                this.isDraggingMouse = true;
                this.lastMouseX = e.clientX;
            }
        });
        window.addEventListener('mousemove', (e) => {
            if (this.isDraggingMouse && this.state === 'PLAYING') {
                const deltaX = e.clientX - this.lastMouseX;
                this.cameraYaw -= deltaX * 0.006;
                this.lastMouseX = e.clientX;
            }
        });
        window.addEventListener('mouseup', () => {
            this.isDraggingMouse = false;
        });
    }

    startAdventure() {
        const modeData = GAME_MODES[this.selectedModeKey];

        this.score = 0;
        this.crystals = 0;
        this.solvedGates = 0;
        this.totalQuizAttempts = 0;
        this.correctQuizCount = 0;
        this.currentRegionIdx = 0;
        this.playerHeading = 0;
        this.cameraYaw = 0;
        this.playerVelocityY = 0;
        this.isGrounded = true;
        this.isOnShip = false;
        this.dragonAlertState = 'SLEEPING';
        this.dragonTimer = 0;
        this.dragonActionTimer = 0;

        while (this.scene.children.length > 0) {
            this.scene.remove(this.scene.children[0]);
        }

        this.scene.background = new THREE.Color(modeData.skyColor);
        this.scene.fog = new THREE.Fog(modeData.fogColor, 36, 118);

        const hemiLight = new THREE.HemisphereLight(0xffffff, 0x3b7a57, 1.3);
        this.scene.add(hemiLight);

        const dirLight = new THREE.DirectionalLight(0xfff6d6, 1.75);
        dirLight.position.set(16, 28, 14);
        dirLight.castShadow = true;
        this.scene.add(dirLight);

        if (this.selectedModeKey === 'fantasy') {
            const built = buildFantasyWorld(this.scene);
            this.animatedEntities = built.animatedEntities;
            this.playerShip = built.playerShip;
            this.obstacles = built.obstacles;
            this.dragonNestEntity = built.dragonNestEntity;
            this.solidColliders = built.solidColliders;
        } else {
            const built = buildNusantaraWorld(this.scene);
            this.animatedEntities = built.animatedEntities;
            this.playerShip = built.playerShip;
            this.obstacles = built.obstacles;
            this.dragonNestEntity = null;
            this.solidColliders = built.solidColliders;
        }

        this.interactables = createModeInteractables(this.scene, modeData, this.solidColliders);

        this.playerMesh = createCartoonCharacter(this.selectedChar);
        this.playerMesh.position.set(0, 0, 6);
        this.playerMesh.rotation.y = Math.PI;
        this.scene.add(this.playerMesh);

        this.updateHUD();
        this.state = 'PLAYING';
        this.showScreen('hud-gameplay');
        this.sound.startBGM(this.selectedModeKey);
    }

    updateHUD() {
        const modeData = GAME_MODES[this.selectedModeKey];
        const activeRegion = modeData.regions[this.currentRegionIdx] || modeData.regions[3];

        document.getElementById('hud-mode-name').textContent = modeData.title;
        document.getElementById('hud-region-name').textContent = activeRegion.name;

        let objText = `Misi: Buka Gerbang Wilayah (${this.solvedGates}/4 Selesai)`;
        if (this.isOnShip) {
            objText = `⛵ Berlayar Menuju Mercusuar (${this.solvedGates}/4)`;
        }
        document.getElementById('hud-objective').textContent = objText;
        document.getElementById('hud-score').textContent = this.score;
        document.getElementById('hud-crystals').textContent = this.crystals;
    }

    triggerDragonFireBreath() {
        if (!this.dragonNestEntity || this.dragonAlertState === 'FIRING' || this.dragonAlertState === 'FLYING') return;

        this.dragonAlertState = 'FIRING';
        this.dragonActionTimer = 0;
        this.sound.playDragonRoar();

        const d = this.dragonNestEntity;
        d.closedEyeL.visible = false;
        d.closedEyeR.visible = false;
        d.awakeEyeL.visible = true;
        d.awakeEyeR.visible = true;
        d.zzzGroup.visible = false;
        d.fireGroup.visible = true;

        document.getElementById('info-badge').textContent = '🔥 NAGA TERBANGUN!';
        document.getElementById('info-title').textContent = 'Semburan Api Merah Penjaga Sarang!';
        document.getElementById('info-body').textContent =
            'Kamu mengganggu naga yang sedang tidur! Semburan api merah memaksamu mundur ke Jembatan Berkabut. Tunggu naga selesai terbang dan tidur kembali.';
        document.getElementById('info-reward').classList.add('hidden');
        this.toggleModal('modal-info', true);

        setTimeout(() => {
            if (this.playerMesh) {
                this.playerMesh.position.set(0, 0, -36.5);
                this.playerHeading = 0;
                this.cameraYaw = 0;
                this.currentRegionIdx = 1;
                this.updateHUD();
            }
        }, 1200);
    }

    checkProximityInteractions() {
        if (!this.playerMesh) return;

        let nearest = null;
        let minDist = Infinity;

        for (const item of this.interactables) {
            if (item.collected) continue;
            if (item.type === 'gate' && item.solved) continue;

            if (item.type === 'crystal') {
                if (this.playerMesh.position.distanceTo(item.position) <= item.radius) {
                    this.collectCrystal(item);
                }
                continue;
            }

            if (item.type === 'gate') {
                const zDist = Math.abs(this.playerMesh.position.z - item.position.z);
                if (zDist <= item.radius && zDist < minDist) {
                    minDist = zDist;
                    nearest = item;
                }
                continue;
            }

            const dist = this.playerMesh.position.distanceTo(item.position);
            if (dist <= item.radius && dist < minDist) {
                minDist = dist;
                nearest = item;
            }
        }

        this.activeInteractable = nearest;
        const promptEl = document.getElementById('interact-prompt');
        const interactBtn = document.getElementById('btn-interact-action');

        if (nearest) {
            interactBtn.classList.remove('hidden');
            if (nearest.isDragonNest) {
                document.getElementById('interact-label').textContent =
                    this.dragonAlertState === 'SLEEPING'
                        ? '😴 Naga Tertidur Pulas — Tekan [F] Perlahan Ambil Kristal Sarang Naga!'
                        : '⚠️ AWAS! Naga Tidak Tidur Pulas — Tunggu Sampai Tertidur Lagi!';
            } else {
                document.getElementById('interact-label').textContent = nearest.label;
            }
            promptEl.classList.remove('hidden');
        } else if (this.customBannerHint) {
            document.getElementById('interact-label').textContent = this.customBannerHint;
            interactBtn.classList.add('hidden');
            promptEl.classList.remove('hidden');
        } else {
            promptEl.classList.add('hidden');
        }
    }

    collectCrystal(item) {
        item.collected = true;
        item.mesh.visible = false;
        this.crystals += 1;
        this.score += 25;
        this.sound.playCrystal();
        this.updateHUD();
    }

    triggerInteraction() {
        if (!this.activeInteractable) return;
        const item = this.activeInteractable;

        if (item.type === 'signboard') {
            document.getElementById('info-badge').textContent = 'Papan Petunjuk';
            document.getElementById('info-title').textContent = item.data.title;
            document.getElementById('info-body').textContent = item.data.body;
            document.getElementById('info-reward').classList.add('hidden');
            this.toggleModal('modal-info', true);
        } else if (item.type === 'mystery') {
            if (item.isDragonNest && this.dragonAlertState !== 'SLEEPING') {
                this.triggerDragonFireBreath();
                return;
            }

            document.getElementById('info-badge').textContent = item.isDragonNest ? '🐉 Kristal Sarang Naga' : 'Artefak Pengetahuan';
            document.getElementById('info-title').textContent = item.data.title;
            document.getElementById('info-body').textContent = item.data.body;

            const rewardTag = document.getElementById('info-reward');
            if (!item.collected) {
                item.collected = true;
                item.mesh.visible = false;
                this.crystals += 2;
                this.score += 50;
                this.sound.playCrystal();
                this.updateHUD();
                rewardTag.classList.remove('hidden');
            } else {
                rewardTag.classList.add('hidden');
            }
            this.toggleModal('modal-info', true);
        } else if (item.type === 'gate' && !item.solved) {
            this.openMathQuiz(item);
        }
    }

    openMathQuiz(gateItem) {
        const region = gateItem.data;
        const q = region.question;

        document.getElementById('quiz-badge').textContent = region.name;
        document.getElementById('quiz-title').textContent = region.gateName;
        document.getElementById('quiz-question').textContent = q.equation;

        const feedbackPanel = document.getElementById('quiz-feedback');
        feedbackPanel.classList.add('hidden');
        feedbackPanel.classList.remove('success', 'error');

        const optionsContainer = document.getElementById('quiz-options');
        optionsContainer.innerHTML = '';

        q.options.forEach((optText, index) => {
            const btn = document.createElement('button');
            btn.className = 'option-btn';
            btn.textContent = optText;
            btn.addEventListener('click', () => this.evaluateAnswer(gateItem, index));
            optionsContainer.appendChild(btn);
        });

        this.toggleModal('modal-quiz', true);
    }

    evaluateAnswer(gateItem, selectedIndex) {
        const q = gateItem.data.question;
        this.totalQuizAttempts += 1;

        const feedbackPanel = document.getElementById('quiz-feedback');
        const feedbackTitle = document.getElementById('quiz-feedback-title');
        const feedbackText = document.getElementById('quiz-feedback-text');
        const actionBtn = document.getElementById('btn-quiz-action');

        document.querySelectorAll('.option-btn').forEach(b => (b.disabled = true));

        if (selectedIndex === q.correctIndex) {
            this.correctQuizCount += 1;
            this.sound.playSuccess();

            gateItem.solved = true;
            this.solvedGates += 1;
            this.score += 100;
            this.crystals += 2;
            this.updateHUD();

            feedbackPanel.classList.remove('hidden', 'error');
            feedbackPanel.classList.add('success');
            feedbackTitle.textContent = '✅ Jawaban Benar! (+100 Skor & +2 Kristal)';
            feedbackText.textContent = `Portal terbuka! Pembahasan: ${q.explanation}`;

            if (this.solvedGates >= 4) {
                actionBtn.textContent = '🏆 Lihat Hasil Akhir Petualangan';
                actionBtn.onclick = () => {
                    this.toggleModal('modal-quiz', false);
                    this.finishAdventure();
                };
            } else {
                actionBtn.textContent = '▶ Lanjutkan ke Wilayah Berikutnya';
                actionBtn.onclick = () => this.toggleModal('modal-quiz', false);
            }
        } else {
            this.sound.playError();
            feedbackPanel.classList.remove('hidden', 'success');
            feedbackPanel.classList.add('error');
            feedbackTitle.textContent = '❌ Jawaban Belum Tepat — Coba Lagi!';
            feedbackText.textContent = `Petunjuk: ${q.hint}`;

            actionBtn.textContent = '🔄 Coba Jawab Kembali';
            actionBtn.onclick = () => {
                feedbackPanel.classList.add('hidden');
                document.querySelectorAll('.option-btn').forEach(b => (b.disabled = false));
            };
        }
    }

    finishAdventure() {
        this.state = 'VICTORY';
        this.sound.playVictory();

        const modeData = GAME_MODES[this.selectedModeKey];
        const accuracy = this.totalQuizAttempts > 0
            ? Math.round((this.correctQuizCount / this.totalQuizAttempts) * 100)
            : 100;

        document.getElementById('victory-mode-label').textContent = `Kamu telah menaklukkan seluruh wilayah ${modeData.title}!`;
        document.getElementById('victory-score').textContent = this.score;
        document.getElementById('victory-crystals').textContent = `${this.crystals} 💎`;
        document.getElementById('victory-accuracy').textContent = `${accuracy}%`;

        const achievements = ['🎓 Penakluk Persamaan Kuadrat'];
        achievements.push(this.selectedModeKey === 'fantasy' ? '🧙‍♂️ Penjelajah Dunia Fantasy' : '🏝️ Duta Petualang Nusantara');
        if (accuracy === 100) achievements.push('⚡ Jenius Tanpa Salah');

        document.getElementById('victory-achievements').innerHTML = achievements
            .map(a => `<span class="achievement-badge">${a}</span>`)
            .join('');

        this.showScreen('screen-victory');
    }

    updatePlayerAndCamera(dt, elapsed) {
        if (this.state !== 'PLAYING' || !this.playerMesh) return;

        this.customBannerHint = '';
        const turnSpeed = 2.1;
        let isTurning = false;

        if (this.keys['KeyA'] || this.keys['ArrowLeft']) {
            this.playerHeading += turnSpeed * dt;
            isTurning = true;
        }
        if (this.keys['KeyD'] || this.keys['ArrowRight']) {
            this.playerHeading -= turnSpeed * dt;
            isTurning = true;
        }
        if (this.keys['KeyQ']) this.cameraYaw += 1.8 * dt;
        if (this.keys['KeyE']) this.cameraYaw -= 1.8 * dt;

        let forwardInput = 0;
        if (this.keys['KeyW'] || this.keys['ArrowUp']) forwardInput += 1;
        if (this.keys['KeyS'] || this.keys['ArrowDown']) forwardInput -= 1;
        if (isTurning && forwardInput === 0) forwardInput = 0.65;

        const isRunning = this.keys['ShiftLeft'] || this.keys['ShiftRight'];
        const baseSpeed = this.isOnShip ? 8.5 : (isRunning ? 10.5 : 6.4);
        const speed = baseSpeed * (this.selectedChar.speedBonus || 1.0);
        const isMoving = Math.abs(forwardInput) > 0.01 || isTurning;

        const { bodyPivot, leftArm, rightArm, leftLeg, rightLeg } = this.playerMesh.userData;

        if (isMoving) {
            const forwardDir = new THREE.Vector3(-Math.sin(this.playerHeading), 0, -Math.cos(this.playerHeading));
            const nextX = this.playerMesh.position.x + forwardDir.x * forwardInput * speed * dt;
            const nextZ = this.playerMesh.position.z + forwardDir.z * forwardInput * speed * dt;

            const onFantasyBridge = (this.selectedModeKey === 'fantasy' && nextZ < -41 && nextZ > -63);
            const onNusantaraBoardwalk = (this.selectedModeKey === 'nusantara' && nextZ <= -106);
            const maxHalfWidth = onFantasyBridge ? 3.05 : (onNusantaraBoardwalk ? 2.55 : 10.0);

            let clampedX = THREE.MathUtils.clamp(nextX, -maxHalfWidth, maxHalfWidth);
            let clampedZ = THREE.MathUtils.clamp(nextZ, -135, 9);

            // Solid collision pohon, semak, tunggul, papan, bebatuan, danau
            if (!this.isOnShip) {
                const playerRadius = 0.48;
                for (const col of this.solidColliders) {
                    const dx = clampedX - col.x;
                    const dz = clampedZ - col.z;
                    const dist = Math.hypot(dx, dz);
                    const minSep = col.radius + playerRadius;
                    if (dist < minSep) {
                        if (dist > 0.0001) {
                            clampedX = col.x + (dx / dist) * minSep;
                            clampedZ = col.z + (dz / dist) * minSep;
                        } else {
                            clampedZ = col.z + minSep;
                        }
                    }
                }
            }

            // Anti-tembus portal sebelum terpecahkan & pilar samping portal
            for (const item of this.interactables) {
                if (item.type === 'gate') {
                    const gateZ = item.position.z;
                    if (!item.solved) {
                        if (this.playerMesh.position.z >= gateZ + 1.15 && clampedZ < gateZ + 1.15) {
                            clampedZ = gateZ + 1.15;
                        }
                    } else if (item.hasSideWalls) {
                        if (Math.abs(clampedZ - gateZ) < 1.0 && Math.abs(clampedX) > 2.2) {
                            clampedX = Math.sign(clampedX) * 2.2;
                        }
                    }
                }
            }

            // Rintangan lompat [Spasi]
            if (!this.isOnShip) {
                for (const obs of this.obstacles) {
                    if (Math.abs(clampedX - obs.x) < obs.halfWidth && Math.abs(clampedZ - obs.z) < 0.62 && this.playerMesh.position.y < obs.height) {
                        clampedZ = this.playerMesh.position.z;
                        this.customBannerHint = '🪵 Ada rintangan kayu! Tekan [Spasi] untuk melompatinya!';
                    }
                }
            }

            this.playerMesh.position.x = clampedX;
            this.playerMesh.position.z = clampedZ;
            this.playerMesh.rotation.y = this.playerHeading + Math.PI;

            if (!this.isDraggingMouse && !this.keys['KeyQ'] && !this.keys['KeyE']) {
                const angleDiff = Math.atan2(
                    Math.sin(this.playerHeading - this.cameraYaw),
                    Math.cos(this.playerHeading - this.cameraYaw)
                );
                this.cameraYaw += angleDiff * Math.min(1, 5.5 * dt);
            }

            if (!this.isOnShip) {
                this.walkCycle += dt * (isRunning ? 15 : 9.5);
                const swing = Math.sin(this.walkCycle) * 0.68;
                leftArm.rotation.x = swing;
                rightArm.rotation.x = -swing;
                leftLeg.rotation.x = -swing;
                rightLeg.rotation.x = swing;
                bodyPivot.rotation.x = isRunning ? 0.14 : 0.05;
            }
        } else {
            leftArm.rotation.x = THREE.MathUtils.lerp(leftArm.rotation.x, 0, 0.15);
            rightArm.rotation.x = THREE.MathUtils.lerp(rightArm.rotation.x, 0, 0.15);
            leftLeg.rotation.x = THREE.MathUtils.lerp(leftLeg.rotation.x, 0, 0.15);
            rightLeg.rotation.x = THREE.MathUtils.lerp(rightLeg.rotation.x, 0, 0.15);
            bodyPivot.rotation.x = THREE.MathUtils.lerp(bodyPivot.rotation.x, 0, 0.15);
        }

        if (this.dragonNestEntity && this.dragonAlertState === 'WARNING') {
            if (this.playerMesh.position.distanceTo(this.dragonNestEntity.nestWorldPos) < 4.5 && isRunning && isMoving) {
                this.triggerDragonFireBreath();
                return;
            }
        }

        if (this.selectedModeKey === 'fantasy' && this.playerShip) {
            const pz = this.playerMesh.position.z;
            const wasOnShip = this.isOnShip;
            this.isOnShip = pz <= -113.2;

            if (this.isOnShip) {
                const waveY = -0.25 + Math.sin(elapsed * 2.5) * 0.12;
                this.playerShip.position.set(this.playerMesh.position.x, waveY, pz);
                this.playerShip.rotation.y = this.playerHeading;
                this.playerMesh.position.y = waveY + 0.72;
                this.playerVelocityY = 0;
                this.isGrounded = true;
            } else {
                this.playerShip.position.set(0, -0.25 + Math.sin(elapsed * 2.2) * 0.1, -115.2);
                this.playerShip.rotation.y = 0;
            }
            if (wasOnShip !== this.isOnShip) this.updateHUD();
        }

        if (!this.isOnShip) {
            if (this.keys['Space'] && this.isGrounded) {
                this.playerVelocityY = 8.8;
                this.isGrounded = false;
                this.sound.playJump();
            }
            this.playerVelocityY -= 20 * dt;
            this.playerMesh.position.y += this.playerVelocityY * dt;
            if (this.playerMesh.position.y <= 0) {
                this.playerMesh.position.y = 0;
                this.playerVelocityY = 0;
                this.isGrounded = true;
            }
        }

        const modeData = GAME_MODES[this.selectedModeKey];
        const foundIdx = modeData.regions.findIndex(r => this.playerMesh.position.z <= r.zStart && this.playerMesh.position.z > r.zEnd);
        if (foundIdx !== -1 && foundIdx !== this.currentRegionIdx) {
            this.currentRegionIdx = foundIdx;
            this.updateHUD();
        }

        const camDist = this.isOnShip ? 9.2 : 7.4;
        const camHeight = this.isOnShip ? 4.8 : 4.1;
        const desiredCamPos = new THREE.Vector3(
            this.playerMesh.position.x + Math.sin(this.cameraYaw) * camDist,
            this.playerMesh.position.y + camHeight,
            this.playerMesh.position.z + Math.cos(this.cameraYaw) * camDist
        );
        const lookTarget = new THREE.Vector3(
            this.playerMesh.position.x - Math.sin(this.cameraYaw) * 2.5,
            this.playerMesh.position.y + 1.45,
            this.playerMesh.position.z - Math.cos(this.cameraYaw) * 2.5
        );

        this.camera.position.lerp(desiredCamPos, 0.16);
        this.camera.lookAt(lookTarget);
        this.checkProximityInteractions();
    }

    animateWorldEntities(dt, elapsed) {
        for (const item of this.interactables) {
            if (item.type === 'crystal' && !item.collected) {
                item.outerCrystal.rotation.y = elapsed * 2.2;
                item.mesh.position.y = (item.baseY || 1.15) + Math.sin(elapsed * 3.2) * 0.16;
            }
            if (item.type === 'mystery' && !item.collected && item.relicCore) {
                item.relicCore.rotation.y = elapsed * 1.5;
            }
            if (item.type === 'gate') {
                if (item.topCrown) {
                    item.topCrown.rotation.y = elapsed * 1.8;
                }
                if (item.energySwirl && !item.solved) {
                    item.energySwirl.rotation.z = elapsed * 1.6;
                    const pulse = 0.94 + Math.sin(elapsed * 3.5) * 0.06;
                    item.energySwirl.scale.setScalar(pulse);
                }
                if (item.solved && item.doorMesh.visible) {
                    const nextScale = item.doorMesh.scale.x - 2.8 * dt;
                    if (nextScale <= 0.05) {
                        item.doorMesh.visible = false;
                        if (item.energySwirl) item.energySwirl.visible = false;
                    } else {
                        item.doorMesh.scale.setScalar(nextScale);
                        if (item.energySwirl) item.energySwirl.scale.setScalar(nextScale);
                    }
                }
            }
        }

        for (const ent of this.animatedEntities) {
            if (ent.type === 'cloud') {
                ent.mesh.position.x += ent.speed * dt;
                if (ent.mesh.position.x > 26) ent.mesh.position.x = -26;
            } else if (ent.type === 'fallingPetal') {
                ent.mesh.position.y -= ent.speedY * dt;
                ent.mesh.position.x = ent.baseX + Math.sin(elapsed * 1.8 + ent.phase) * 0.55;
                ent.mesh.rotation.y += 1.8 * dt;
                if (ent.mesh.position.y <= 0.05) ent.mesh.position.y = 4.6;
            } else if (ent.type === 'mistCloud') {
                ent.mesh.position.x = ent.baseX + Math.sin(elapsed * 0.7 + ent.phase) * ent.amp;
            } else if (ent.type === 'squirrelEating') {
                const nibble = Math.sin(elapsed * 14 + ent.phase) * 0.12;
                ent.headPivot.rotation.x = 0.25 + nibble;
                ent.pawGroup.position.y = 0.4 + Math.abs(nibble) * 0.18;
                ent.tail.rotation.z = Math.sin(elapsed * 3.5 + ent.phase) * 0.18;
            } else if (ent.type === 'monkeyEating') {
                const chew = Math.sin(elapsed * 11 + ent.phase) * 0.14;
                ent.headPivot.rotation.x = 0.2 + chew;
                ent.handGroup.position.y = 0.46 + Math.abs(chew) * 0.22;
                ent.tail.rotation.z = Math.sin(elapsed * 3.0 + ent.phase) * 0.16;
            } else if (ent.type === 'brownRabbit') {
                const hopCycle = Math.max(0, Math.sin(elapsed * 3.2 + ent.phase));
                ent.mesh.position.y = hopCycle * 0.38;
                ent.mesh.position.z = ent.baseZ + Math.sin(elapsed * 1.1 + ent.phase) * 1.1;
                ent.mesh.rotation.y = Math.cos(elapsed * 1.1 + ent.phase) > 0 ? 0 : Math.PI;
                ent.hindL.rotation.x = 0.4 - hopCycle * 0.5;
                ent.hindR.rotation.x = 0.4 - hopCycle * 0.5;
            } else if (ent.type === 'butterfly') {
                const flap = Math.sin(elapsed * 16 + ent.phase) * 0.72;
                ent.leftWing.rotation.z = flap;
                ent.rightWing.rotation.z = -flap;
                ent.mesh.position.x = ent.baseX + Math.sin(elapsed * 1.6 + ent.phase) * 1.3;
                ent.mesh.position.y = 1.45 + Math.sin(elapsed * 3 + ent.phase) * 0.35;
                ent.mesh.position.z = ent.baseZ + Math.cos(elapsed * 1.6 + ent.phase) * 1.3;
            } else if (ent.type === 'bird') {
                const flap = Math.sin(elapsed * 10 + ent.phase) * 0.48;
                ent.leftWing.rotation.z = flap;
                ent.rightWing.rotation.z = -flap;
                ent.mesh.position.x = ent.baseX + Math.cos(elapsed * 0.9 + ent.phase) * 4.5;
                ent.mesh.position.z = ent.baseZ + Math.sin(elapsed * 0.9 + ent.phase) * 3.5;
                ent.mesh.rotation.y = -(elapsed * 0.9 + ent.phase);
            } else if (ent.type === 'sleepingDragon') {
                if (this.dragonAlertState === 'FIRING') {
                    this.dragonActionTimer += dt;
                    ent.dragon.position.y = 0.85;
                    ent.headGroup.rotation.y = Math.sin(elapsed * 7) * 0.55;
                    ent.leftWing.rotation.z = 0.35 + Math.sin(elapsed * 14) * 0.25;
                    ent.rightWing.rotation.z = -0.35 - Math.sin(elapsed * 14) * 0.25;
                    const flamePulse = 0.85 + Math.sin(elapsed * 22) * 0.3;
                    ent.fireGroup.scale.set(flamePulse, flamePulse, 1 + Math.sin(elapsed * 18) * 0.25);

                    if (this.dragonActionTimer >= 2.0) {
                        this.dragonAlertState = 'FLYING';
                        this.dragonActionTimer = 0;
                        ent.fireGroup.visible = false;
                        ent.headGroup.rotation.y = 0;
                    }
                } else if (this.dragonAlertState === 'FLYING') {
                    this.dragonActionTimer += dt;
                    const flyProgress = this.dragonActionTimer / 3.0;
                    const arcHeight = Math.sin(flyProgress * Math.PI) * 2.6;
                    ent.dragon.position.set(
                        Math.sin(flyProgress * Math.PI * 2) * 1.4,
                        0.42 + arcHeight,
                        -0.22 + Math.cos(flyProgress * Math.PI * 2) * 1.1
                    );
                    ent.dragon.rotation.y = flyProgress * Math.PI * 2;
                    const flap = Math.sin(elapsed * 14) * 0.65;
                    ent.leftWing.rotation.z = flap;
                    ent.rightWing.rotation.z = -flap;

                    if (this.dragonActionTimer >= 3.0) {
                        ent.dragon.position.set(0, 0.42, -0.22);
                        ent.dragon.rotation.y = 0;
                        ent.closedEyeL.visible = true;
                        ent.closedEyeR.visible = true;
                        ent.awakeEyeL.visible = false;
                        ent.awakeEyeR.visible = false;
                        ent.zzzGroup.visible = true;
                        this.dragonAlertState = 'SLEEPING';
                        this.dragonTimer = 0;
                    }
                } else {
                    this.dragonTimer += dt;
                    const cycleTime = this.dragonTimer % 7.5;
                    this.dragonAlertState = cycleTime < 5.2 ? 'SLEEPING' : 'WARNING';

                    if (this.dragonAlertState === 'SLEEPING') {
                        const breath = Math.sin(elapsed * 2.2) * 0.035;
                        ent.bodyPivot.scale.set(1 + breath, 1 + breath, 1);
                        ent.leftWing.rotation.z = -0.25 + Math.sin(elapsed * 2.2) * 0.05;
                        ent.rightWing.rotation.z = 0.25 - Math.sin(elapsed * 2.2) * 0.05;
                        ent.zzzGroup.visible = true;
                        ent.zzzGroup.position.y = 1.05 + ((elapsed * 0.55) % 0.65);
                    } else {
                        ent.bodyPivot.rotation.z = Math.sin(elapsed * 14) * 0.05;
                        ent.leftWing.rotation.z = 0.18 + Math.sin(elapsed * 12) * 0.22;
                        ent.rightWing.rotation.z = -0.18 - Math.sin(elapsed * 12) * 0.22;
                        ent.zzzGroup.visible = false;
                    }
                }
            } else if (ent.type === 'jumpingFish') {
                const cycle = (elapsed * 1.45 + ent.phase) % (Math.PI * 2);
                ent.mesh.position.y = Math.sin(cycle) * 2.15 - 0.55;
                ent.mesh.position.z = ent.baseZ + Math.cos(cycle) * 1.65;
                ent.mesh.rotation.x = Math.cos(cycle) * 0.78;
                ent.tailPivot.rotation.y = Math.sin(elapsed * 18) * 0.38;
            } else if (ent.type === 'lighthouseBeam') {
                ent.mesh.rotation.y = elapsed * 0.9;
            } else if (ent.type === 'komodo') {
                ent.tailPivot.rotation.y = Math.sin(elapsed * 3.0 + ent.phase) * 0.24;
                if (ent.tongueGroup) {
                    const flick = Math.max(0, Math.sin(elapsed * 5.5 + ent.phase));
                    ent.tongueGroup.scale.z = 0.1 + flick * 0.95;
                }
                if (ent.isDrinking) {
                    ent.headPivot.rotation.x = 0.18 + Math.max(0, Math.sin(elapsed * 1.8 + ent.phase)) * 0.38;
                } else {
                    ent.headPivot.rotation.y = Math.sin(elapsed * 0.9 + ent.phase) * 0.16;
                }
            } else if (ent.type === 'boat') {
                ent.mesh.position.y = ent.baseY + Math.sin(elapsed * 2) * 0.14;
                ent.mesh.rotation.z = Math.sin(elapsed * 1.5) * 0.06;
            }
        }
    }

    animate() {
        requestAnimationFrame(() => this.animate());
        const dt = Math.min(this.clock.getDelta(), 0.05);
        const elapsed = this.clock.getElapsedTime();
        this.updatePlayerAndCamera(dt, elapsed);
        this.animateWorldEntities(dt, elapsed);
        this.renderer.render(this.scene, this.camera);
    }
}

window.addEventListener('DOMContentLoaded', () => {
    new EduverseGame();
});