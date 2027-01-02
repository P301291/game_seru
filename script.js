const AudioCtx = window.AudioContext || window.webkitAudioContext;
let audioCtx = null;

function ensureAudioContext() {
    if (!audioCtx) audioCtx = new AudioCtx();
    if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
}

function playSound(type) {
    try {
        ensureAudioContext();
        const now = audioCtx.currentTime;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.connect(gain);
        gain.connect(audioCtx.destination);

        if (type === 'shoot') {
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(800, now);
            osc.frequency.exponentialRampToValueAtTime(100, now + 0.1);
            gain.gain.setValueAtTime(0.25, now);
            gain.gain.linearRampToValueAtTime(0.01, now + 0.1);
            osc.start(now); osc.stop(now + 0.1);
        } else if (type === 'buy') {
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(620, now);
            osc.frequency.exponentialRampToValueAtTime(1240, now + 0.14);
            gain.gain.setValueAtTime(0.28, now);
            gain.gain.linearRampToValueAtTime(0.01, now + 0.14);
            osc.start(now); osc.stop(now + 0.14);
        } else if (type === 'bomb' || type === 'explosion') {
            osc.type = 'square';
            osc.frequency.setValueAtTime(120, now);
            osc.frequency.exponentialRampToValueAtTime(20, now + 0.5);
            gain.gain.setValueAtTime(0.5, now);
            gain.gain.linearRampToValueAtTime(0.01, now + 0.5);
            osc.start(now); osc.stop(now + 0.5);
        } else if (type === 'heal' || type === 'win') {
            osc.type = 'sine';
            osc.frequency.setValueAtTime(380, now);
            osc.frequency.exponentialRampToValueAtTime(980, now + 0.35);
            gain.gain.setValueAtTime(0.3, now);
            gain.gain.linearRampToValueAtTime(0.01, now + 0.35);
            osc.start(now); osc.stop(now + 0.35);
        } else if (type === 'hit') {
            osc.type = 'square';
            osc.frequency.setValueAtTime(150, now);
            osc.frequency.exponentialRampToValueAtTime(30, now + 0.2);
            gain.gain.setValueAtTime(0.35, now);
            gain.gain.linearRampToValueAtTime(0.01, now + 0.2);
            osc.start(now); osc.stop(now + 0.2);
        } else if (type === 'coin') {
            osc.type = 'sine';
            osc.frequency.setValueAtTime(920, now);
            osc.frequency.exponentialRampToValueAtTime(1520, now + 0.12);
            gain.gain.setValueAtTime(0.28, now);
            gain.gain.linearRampToValueAtTime(0.01, now + 0.12);
            osc.start(now); osc.stop(now + 0.12);
        } else if (type === 'scream') {
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(520, now);
            osc.frequency.linearRampToValueAtTime(760, now + 0.08);
            osc.frequency.exponentialRampToValueAtTime(140, now + 0.42);
            gain.gain.setValueAtTime(0.32, now);
            gain.gain.exponentialRampToValueAtTime(0.01, now + 0.42);
            osc.start(now); osc.stop(now + 0.42);
        } else if (type === 'boss_roar') {
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(190, now);
            osc.frequency.linearRampToValueAtTime(260, now + 0.14);
            osc.frequency.exponentialRampToValueAtTime(55, now + 0.75);
            gain.gain.setValueAtTime(0.45, now);
            gain.gain.exponentialRampToValueAtTime(0.01, now + 0.75);
            osc.start(now); osc.stop(now + 0.75);
        }
    } catch (e) {}
}

// --- Auto Landscape Lock (Android & iOS Fallback) ---
let landscapeLocked = false;
let forceRotatePortrait = false;

function isMobileDevice() {
    return /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) ||
        (navigator.maxTouchPoints && navigator.maxTouchPoints > 1 && window.innerWidth < 1024);
}

function injectLandscapeFallbackStyle() {
    if (document.getElementById('autoLandscapeStyle')) return;
    const style = document.createElement('style');
    style.id = 'autoLandscapeStyle';
    style.textContent = `
        #canvasContainer.force-landscape-portrait {
            position: fixed !important;
            top: 50% !important;
            left: 50% !important;
            width: 100dvh !important;
            height: 100vw !important;
            transform: translate(-50%, -50%) rotate(90deg) !important;
            transform-origin: center center !important;
        }
        #landscapePromptBtn {
            position: fixed;
            bottom: calc(16px + env(safe-area-inset-bottom));
            right: calc(16px + env(safe-area-inset-right));
            z-index: 2000;
            background: linear-gradient(180deg, #facc15, #ea580c);
            color: #0f172a;
            border: 2.5px solid #0f172a;
            border-radius: 999px;
            padding: 7px 14px;
            font-weight: 900;
            font-size: 0.76rem;
            box-shadow: 0 3px 0 #0f172a;
            display: none;
            cursor: pointer;
        }
    `;
    document.head.appendChild(style);
}

function updateLandscapeFallback() {
    const containerEl = document.getElementById('canvasContainer');
    const promptBtn = document.getElementById('landscapePromptBtn');
    if (!containerEl) return;

    const isPortraitViewport = window.innerHeight > window.innerWidth;
    const shouldRotate = isMobileDevice() && isPortraitViewport && !landscapeLocked;
    forceRotatePortrait = shouldRotate;

    containerEl.classList.toggle('force-landscape-portrait', shouldRotate);
    if (promptBtn) {
        promptBtn.style.display = (isMobileDevice() && isPortraitViewport && !landscapeLocked) ? 'block' : 'none';
    }
    if (typeof syncViewportSize === 'function') {
        requestAnimationFrame(syncViewportSize);
    }
}

async function requestLandscapeMode(fromGesture = false) {
    injectLandscapeFallbackStyle();
    if (!isMobileDevice()) {
        updateLandscapeFallback();
        return;
    }

    if (fromGesture && document.documentElement.requestFullscreen && !document.fullscreenElement) {
        try { await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); } catch (e) {}
    }

    if (screen.orientation && typeof screen.orientation.lock === 'function') {
        try {
            await screen.orientation.lock('landscape');
            landscapeLocked = true;
        } catch (e) {
            landscapeLocked = false;
        }
    }
    updateLandscapeFallback();
}

function injectLandscapePromptButton() {
    if (!isMobileDevice() || document.getElementById('landscapePromptBtn')) return;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'landscapePromptBtn';
    btn.innerText = '🔄 Kunci Landscape';
    btn.onclick = () => requestLandscapeMode(true);
    document.body.appendChild(btn);
}

window.addEventListener('pointerdown', () => {
    ensureAudioContext();
    if (isMobileDevice() && !landscapeLocked) {
        requestLandscapeMode(true);
    }
}, { passive: true });

const gameLevels = [
    { level: 1, name: "PARK 1", fullName: "Taman Kota Cerah", difficulty: "Sangat Mudah", color: 0x4ade80, fogColor: 0xbae6fd, enemies: 6, speedMultiplier: 1.0, boss: { name: "Raja Serigala", animal: "wolf", color: 0xd97706, hp: 320, dmg: 12 } },
    { level: 2, name: "PARK 2", fullName: "Padang Rumput Luas", difficulty: "Mudah", color: 0x34d399, fogColor: 0x7dd3fc, enemies: 9, speedMultiplier: 1.1, boss: { name: "Raja Singa", animal: "lion", color: 0xea580c, hp: 460, dmg: 15 } },
    { level: 3, name: "SNOW 3", fullName: "Pegunungan Salju Es", difficulty: "Sedang", color: 0xe2e8f0, fogColor: 0xcbd5e1, enemies: 13, speedMultiplier: 1.2, boss: { name: "Raja Gorila", animal: "gorilla", color: 0x1f2937, hp: 620, dmg: 18 } },
    { level: 4, name: "DESERT 4", fullName: "Gurun Pasir Tandus", difficulty: "Menengah", color: 0xfbbf24, fogColor: 0xfde68a, enemies: 16, speedMultiplier: 1.3, boss: { name: "Raja Badak", animal: "rhino", color: 0x6b7280, hp: 800, dmg: 21 } },
    { level: 5, name: "SWAMP 5", fullName: "Rawa Berkabut", difficulty: "Sulit", color: 0x475569, fogColor: 0x64748b, enemies: 20, speedMultiplier: 1.4, boss: { name: "Raja Buaya", animal: "croc", color: 0x15803d, hp: 980, dmg: 24 } },
    { level: 6, name: "VOLCANO 6", fullName: "Pulau Vulkanik Lava", difficulty: "Sangat Sulit", color: 0x991b1b, fogColor: 0xf87171, enemies: 24, speedMultiplier: 1.5, boss: { name: "Raja Gajah", animal: "elephant", color: 0x4b5563, hp: 1200, dmg: 28 } },
    { level: 7, name: "CYBER 7", fullName: "Kota Cyber Masa Depan", difficulty: "Ekstrem", color: 0x1e1b4b, fogColor: 0x818cf8, enemies: 28, speedMultiplier: 1.6, boss: { name: "Raja Jaguar", animal: "jaguar", color: 0xf59e0b, hp: 1450, dmg: 32 } },
    { level: 8, name: "BOSS 8", fullName: "Dimensi Akhir", difficulty: "Master / Boss", color: 0x581c87, fogColor: 0xc084fc, enemies: 36, speedMultiplier: 1.8, boss: { name: "Raja Titan Beast", animal: "titan", color: 0x7e22ce, hp: 1850, dmg: 38 } }
];

let currentLevelData = gameLevels[0];

const container = document.getElementById('canvasContainer');
const canvas = document.getElementById('threeCanvas');

const scene = new THREE.Scene();
scene.background = new THREE.Color(currentLevelData.fogColor);
scene.fog = new THREE.FogExp2(currentLevelData.fogColor, 0.0022);

const camera = new THREE.PerspectiveCamera(55, Math.max(container.clientWidth, 320) / Math.max(container.clientHeight, 320), 0.1, 2000);
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setSize(Math.max(container.clientWidth, 320), Math.max(container.clientHeight, 320), false);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;

const hemiLight = new THREE.HemisphereLight(0xf0f9ff, 0x365314, 0.88);
scene.add(hemiLight);

const dirLight = new THREE.DirectionalLight(0xfffbeb, 1.35);
dirLight.position.set(100, 180, 90);
dirLight.castShadow = true;
dirLight.shadow.mapSize.width = 2048;
dirLight.shadow.mapSize.height = 2048;
dirLight.shadow.camera.near = 10;
dirLight.shadow.camera.far = 450;
const shadowExtent = 95;
dirLight.shadow.camera.left = -shadowExtent;
dirLight.shadow.camera.right = shadowExtent;
dirLight.shadow.camera.top = shadowExtent;
dirLight.shadow.camera.bottom = -shadowExtent;
scene.add(dirLight);
scene.add(dirLight.target);

let playerState = {
    gender: 'male', level: 1, hp: 100, maxHp: 100, gold: 350, score: 0,
    currentWeapon: 'Pistol Standard', weaponType: 'bullet', weaponDmg: 30,
    mode: 'walk', activeVehicle: null, activeJetLivery: 'galaxy',
    isGameOver: false, isVictory: false, isPaused: true,
    invulnUntil: 0
};

const collisionBoxes = [];
let terrainMesh;
const dynamicEnvironment = [];
const animatedProps = [];
const activeParticles = [];
let activeCatalogTab = 'weapon';
let bonusMoveSpeed = 0;
let lastShotAt = 0;
let currentBoss = null;
let autoAimEnabled = true;
let lastFacingAngle = 0;
const frameClock = new THREE.Clock();

// --- Tekstur Prosedural Realistis + Livery Jet Gaya Referensi ---
function makePatternTexture(baseHex, lineHex, mode = 'brick', repeatX = 2, repeatY = 2) {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#' + baseHex.toString(16).padStart(6, '0');
    ctx.fillRect(0, 0, 256, 256);

    if (mode === 'brick') {
        ctx.strokeStyle = '#' + lineHex.toString(16).padStart(6, '0');
        ctx.lineWidth = 3;
        const rows = 8;
        const rh = 256 / rows;
        for (let r = 0; r < rows; r++) {
            const y = r * rh;
            ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(256, y); ctx.stroke();
            const offset = (r % 2) * 32;
            for (let x = offset; x < 256; x += 64) {
                ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + rh); ctx.stroke();
            }
        }
    } else if (mode === 'wood') {
        ctx.strokeStyle = '#' + lineHex.toString(16).padStart(6, '0');
        ctx.lineWidth = 2;
        for (let y = 0; y < 256; y += 16) {
            ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(256, y); ctx.stroke();
        }
    } else if (mode === 'roof') {
        ctx.fillStyle = '#' + lineHex.toString(16).padStart(6, '0');
        for (let y = 0; y < 256; y += 24) {
            for (let x = 0; x < 256; x += 32) {
                const shift = ((y / 24) % 2) * 16;
                ctx.fillRect(x + shift, y, 26, 14);
            }
        }
    }

    for (let i = 0; i < 900; i++) {
        ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.08)';
        ctx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    return tex;
}

const jetTextureCache = {};
function makeJetLiveryTexture(livery = 'galaxy') {
    if (jetTextureCache[livery]) return jetTextureCache[livery];
    const c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    const ctx = c.getContext('2d');

    if (livery === 'galaxy') {
        const g = ctx.createLinearGradient(0, 0, 512, 512);
        g.addColorStop(0, '#2e1065');
        g.addColorStop(0.5, '#7e22ce');
        g.addColorStop(1, '#1d4ed8');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 512, 512);
        for (let i = 0; i < 24; i++) {
            const rad = ctx.createRadialGradient(
                Math.random() * 512, Math.random() * 512, 4,
                Math.random() * 512, Math.random() * 512, 40 + Math.random() * 90
            );
            rad.addColorStop(0, i % 3 === 0 ? 'rgba(240,171,252,0.55)' : 'rgba(56,189,248,0.38)');
            rad.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = rad;
            ctx.fillRect(0, 0, 512, 512);
        }
        for (let i = 0; i < 420; i++) {
            ctx.fillStyle = Math.random() > 0.3 ? '#ffffff' : '#fde047';
            ctx.fillRect(Math.random() * 512, Math.random() * 512, 2 + Math.random() * 2, 2 + Math.random() * 2);
        }
    } else if (livery === 'lava') {
        ctx.fillStyle = '#292524';
        ctx.fillRect(0, 0, 512, 512);
        ctx.strokeStyle = '#f97316';
        ctx.lineWidth = 6;
        for (let i = 0; i < 36; i++) {
            let x = Math.random() * 512, y = Math.random() * 512;
            ctx.beginPath(); ctx.moveTo(x, y);
            for (let s = 0; s < 5; s++) {
                x += (Math.random() - 0.5) * 110;
                y += (Math.random() - 0.5) * 110;
                ctx.lineTo(x, y);
            }
            ctx.strokeStyle = i % 2 === 0 ? '#fb923c' : '#facc15';
            ctx.stroke();
        }
    } else if (livery === 'camo') {
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(0, 0, 512, 512);
        const tones = ['#475569', '#cbd5e1', '#1e293b', '#64748b'];
        for (let i = 0; i < 42; i++) {
            ctx.fillStyle = tones[i % tones.length];
            ctx.fillRect(Math.random() * 460, Math.random() * 460, 48 + Math.random() * 68, 28 + Math.random() * 44);
        }
    } else if (livery === 'crimson') {
        const g = ctx.createLinearGradient(0, 0, 512, 512);
        g.addColorStop(0, '#dc2626');
        g.addColorStop(1, '#7f1d1d');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 512, 512);
    } else {
        const g = ctx.createLinearGradient(0, 0, 512, 512);
        g.addColorStop(0, '#f8fafc');
        g.addColorStop(1, '#cbd5e1');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 512, 512);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
    jetTextureCache[livery] = tex;
    return tex;
}

const MAT_BRICK_RED = new THREE.MeshStandardMaterial({ map: makePatternTexture(0x9f3a2b, 0xd6c7b2, 'brick', 2, 2), roughness: 0.85 });
const MAT_STONE = new THREE.MeshStandardMaterial({ map: makePatternTexture(0x8a94a6, 0x475569, 'brick', 2, 2), roughness: 0.9 });
const MAT_WOOD = new THREE.MeshStandardMaterial({ map: makePatternTexture(0x854d27, 0x451a03, 'wood', 2, 2), roughness: 0.82 });
const MAT_ROOF_RED = new THREE.MeshStandardMaterial({ map: makePatternTexture(0xb91c1c, 0x7f1d1d, 'roof', 2, 2), roughness: 0.72 });
const MAT_ROOF_BLUE = new THREE.MeshStandardMaterial({ map: makePatternTexture(0x1d4ed8, 0x1e3a8a, 'roof', 2, 2), roughness: 0.72 });
const MAT_GLASS = new THREE.MeshStandardMaterial({ color: 0x38bdf8, metalness: 0.75, roughness: 0.12, transparent: true, opacity: 0.72 });
const MAT_WINDOW_GLOW = new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 0.45, roughness: 0.25 });

// --- Sub-World Zones: Lapangan Luas -> Hutan Lebat, Gua Kristal & Rumah Besar di Gunung Berapi ---
const WORLD_ZONES = {
    field: {
        id: 'field',
        label: 'LAPANGAN LUAS',
        fogDensity: 0.0022,
        spawn: { x: 0, y: 0, z: 0 },
        flatRadius: 0
    },
    forest: {
        id: 'forest',
        label: 'HUTAN LEBAT',
        fogColor: 0x14532d,
        fogDensity: 0.0105,
        spawn: { x: -240, y: 0, z: 0 },
        portal: { x: -95, z: 0, color: 0x4ade80 },
        flatRadius: 56
    },
    cave: {
        id: 'cave',
        label: 'GUA KRISTAL',
        fogColor: 0x0f172a,
        fogDensity: 0.013,
        spawn: { x: 0, y: 0, z: -245 },
        portal: { x: 0, z: -98, color: 0x38bdf8 },
        flatRadius: 52
    },
    volcano_house: {
        id: 'volcano_house',
        label: 'RUMAH GUNUNG BERAPI',
        fogColor: 0x450a0a,
        fogDensity: 0.0072,
        spawn: { x: 250, y: 0, z: 0 },
        portal: { x: 98, z: 0, color: 0xf97316 },
        flatRadius: 62
    }
};

let activeZoneId = 'field';
let zoneCooldownUntil = 0;
const zoneProps = [];
const zonePortals = [];
const zoneEnemies = [];
let zoneBoss = null;
const zoneLabels = [];

function getTerrainHeight(x, z) {
    if (Math.abs(x) < 18 || Math.abs(z) < 18) return 0;
    for (const key of Object.keys(WORLD_ZONES)) {
        const zCfg = WORLD_ZONES[key];
        if (zCfg.flatRadius > 0 && Math.hypot(x - zCfg.spawn.x, z - zCfg.spawn.z) < zCfg.flatRadius) {
            return 0;
        }
    }
    return Math.sin(x * 0.035) * Math.cos(z * 0.035) * (currentLevelData.level * 1.1);
}

function createProceduralGrassTexture(levelObj) {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#' + levelObj.color.toString(16).padStart(6, '0');
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 2400; i++) {
        ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.09)' : 'rgba(20,83,45,0.12)';
        ctx.fillRect(Math.random() * 256, Math.random() * 256, 2, 4 + Math.random() * 4);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(32, 32);
    return tex;
}

function createDirtPathTexture() {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#9a3412'; ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 2200; i++) {
        ctx.fillStyle = Math.random() > 0.5 ? 'rgba(180,83,9,0.45)' : 'rgba(67,20,7,0.3)';
        ctx.beginPath(); ctx.arc(Math.random() * 256, Math.random() * 256, 1 + Math.random() * 3.5, 0, Math.PI * 2); ctx.fill();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(4, 24);
    return tex;
}

function spawnExplosionEffect(pos, color = 0xf97316, count = 14) {
    for (let i = 0; i < count; i++) {
        const p = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.42), new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xfde047 : color }));
        p.position.copy(pos);
        const vel = new THREE.Vector3((Math.random() - 0.5) * 0.9, Math.random() * 0.7 + 0.15, (Math.random() - 0.5) * 0.9);
        scene.add(p); activeParticles.push({ mesh: p, vel, life: 30 });
    }
}

function appendGameLog(msg, sql = '') {
    const logEl = document.getElementById('gameLog');
    if (logEl) { logEl.innerHTML += `<div>[${currentLevelData.name}] ${msg}</div>`; logEl.scrollTop = logEl.scrollHeight; }
    const sqlEl = document.getElementById('sqlLog');
    if (sqlEl && sql) sqlEl.innerHTML += `<br>${sql}`;
}

function createZoneLabelSprite(text, colorHex = '#fde047') {
    const c = document.createElement('canvas');
    c.width = 420; c.height = 100;
    const ctx = c.getContext('2d');
    ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
    ctx.strokeStyle = colorHex;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.roundRect(12, 12, 396, 76, 20);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 28px Fredoka, Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 210, 50);
    const tex = new THREE.CanvasTexture(c);
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
    sprite.scale.set(8.5, 2.0, 1);
    sprite.renderOrder = 997;
    return sprite;
}

function clearZoneObjects() {
    while (zoneProps.length) {
        const obj = zoneProps.pop();
        scene.remove(obj);
    }
    while (zoneEnemies.length) {
        const e = zoneEnemies.pop();
        scene.remove(e);
        const idx = enemies.indexOf(e);
        if (idx !== -1) enemies.splice(idx, 1);
    }
    if (zoneBoss) {
        scene.remove(zoneBoss);
        zoneBoss = null;
    }
    zoneLabels.length = 0;
}

function createPortalGate(targetZoneId, x, z, colorHex, labelText, isZoneProp = false) {
    const g = new THREE.Group();
    const ring = new THREE.Mesh(
        new THREE.TorusGeometry(4.2, 0.36, 10, 28),
        new THREE.MeshBasicMaterial({ color: colorHex })
    );
    ring.position.y = 4.3;
    const pad = new THREE.Mesh(
        new THREE.CylinderGeometry(4.4, 4.7, 0.45, 16),
        new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.32 })
    );
    pad.position.y = 0.25;
    const label = createZoneLabelSprite(labelText, '#' + colorHex.toString(16).padStart(6, '0'));
    label.position.set(0, 9.6, 0);
    g.add(ring, pad, label);
    g.position.set(x, getTerrainHeight(x, z), z);
    scene.add(g);

    if (isZoneProp) {
        zoneProps.push(g);
    } else {
        dynamicEnvironment.push(g);
    }
    animatedProps.push({ mesh: ring, axis: 'y', speed: 0.025 });
    zoneLabels.push(label);
    zonePortals.push({ zoneId: targetZoneId, labelText, x, z, radius: 5.6, colorHex });
}

function buildWorldZonePortals() {
    zonePortals.length = 0;
    createPortalGate('forest', WORLD_ZONES.forest.portal.x, WORLD_ZONES.forest.portal.z, WORLD_ZONES.forest.portal.color, '🌲 Hutan Lebat', false);
    createPortalGate('cave', WORLD_ZONES.cave.portal.x, WORLD_ZONES.cave.portal.z, WORLD_ZONES.cave.portal.color, '💎 Gua Kristal', false);
    createPortalGate('volcano_house', WORLD_ZONES.volcano_house.portal.x, WORLD_ZONES.volcano_house.portal.z, WORLD_ZONES.volcano_house.portal.color, '🌋 Rumah Gunung', false);
}

function buildZoneInterior(zoneId) {
    clearZoneObjects();
    zonePortals.length = 0;

    if (zoneId === 'field') {
        buildWorldZonePortals();
        return;
    }

    const zCfg = WORLD_ZONES[zoneId];
    const cx = zCfg.spawn.x;
    const cz = zCfg.spawn.z;

    // Portal keluar kembali ke lapangan luas
    createPortalGate('field', cx, cz + 18, 0xfde047, '⬅️ Lapangan Luas', true);

    if (zoneId === 'forest') {
        const floor = new THREE.Mesh(
            new THREE.CircleGeometry(54, 32),
            new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.95 })
        );
        floor.rotation.x = -Math.PI / 2; floor.position.set(cx, 0.05, cz); floor.receiveShadow = true;
        scene.add(floor); zoneProps.push(floor);

        for (let i = 0; i < 105; i++) {
            const ang = Math.random() * Math.PI * 2;
            const rad = 18 + Math.random() * 34;
            const tx = cx + Math.cos(ang) * rad;
            const tz = cz + Math.sin(ang) * rad;
            const tree = createVariedFlora(tx, tz, 2);
            tree.scale.setScalar(1.2 + Math.random() * 0.9);
            scene.add(tree); zoneProps.push(tree);
        }

        const mushMat = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0x7f1d1d, emissiveIntensity: 0.45 });
        for (let i = 0; i < 16; i++) {
            const a = (i / 16) * Math.PI * 2;
            const m = new THREE.Mesh(new THREE.SphereGeometry(0.9, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2), mushMat);
            m.position.set(cx + Math.cos(a) * 14, 0.45, cz + Math.sin(a) * 14);
            scene.add(m); zoneProps.push(m);
        }
    } else if (zoneId === 'cave') {
        const floor = new THREE.Mesh(
            new THREE.CircleGeometry(50, 32),
            new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.95 })
        );
        floor.rotation.x = -Math.PI / 2; floor.position.set(cx, 0.05, cz); floor.receiveShadow = true;
        scene.add(floor); zoneProps.push(floor);

        const dome = new THREE.Mesh(
            new THREE.SphereGeometry(50, 22, 14, 0, Math.PI * 2, 0, Math.PI / 2),
            new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.95, side: THREE.BackSide })
        );
        dome.position.set(cx, 0, cz); scene.add(dome); zoneProps.push(dome);

        const crystalMat = new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x0284c7, emissiveIntensity: 0.85, roughness: 0.15 });
        for (let i = 0; i < 28; i++) {
            const a = (i / 28) * Math.PI * 2;
            const r = 12 + (i % 4) * 9;
            const cMesh = new THREE.Mesh(new THREE.OctahedronGeometry(1.5 + (i % 3) * 0.75), crystalMat);
            cMesh.position.set(cx + Math.cos(a) * r, 1.5, cz + Math.sin(a) * r);
            scene.add(cMesh); zoneProps.push(cMesh);
        }
    } else if (zoneId === 'volcano_house') {
        const ground = new THREE.Mesh(
            new THREE.CircleGeometry(60, 32),
            new THREE.MeshStandardMaterial({ color: 0x1c1917, roughness: 0.95 })
        );
        ground.rotation.x = -Math.PI / 2; ground.position.set(cx, 0.04, cz); ground.receiveShadow = true;
        scene.add(ground); zoneProps.push(ground);

        const crater = new THREE.Mesh(
            new THREE.CylinderGeometry(42, 60, 28, 24, 1, true),
            new THREE.MeshStandardMaterial({ color: 0x292524, roughness: 0.95, side: THREE.DoubleSide })
        );
        crater.position.set(cx, 13, cz); scene.add(crater); zoneProps.push(crater);

        const lavaRing = new THREE.Mesh(
            new THREE.RingGeometry(28, 41, 32),
            new THREE.MeshBasicMaterial({ color: 0xf97316, side: THREE.DoubleSide })
        );
        lavaRing.rotation.x = -Math.PI / 2; lavaRing.position.set(cx, 0.12, cz);
        scene.add(lavaRing); zoneProps.push(lavaRing);

        // Rumah besar di dalam gunung berapi
        const mansion = new THREE.Group();
        const base = new THREE.Mesh(new THREE.BoxGeometry(30, 13, 26), MAT_STONE);
        base.position.y = 6.5; base.castShadow = true; mansion.add(base);

        const roof = new THREE.Mesh(new THREE.ConeGeometry(24, 11, 4), MAT_ROOF_RED);
        roof.rotation.y = Math.PI / 4; roof.position.y = 18.5; mansion.add(roof);

        const doorGlow = new THREE.Mesh(new THREE.BoxGeometry(6.5, 8.5, 0.7), MAT_WINDOW_GLOW);
        doorGlow.position.set(0, 4.25, 13.1); mansion.add(doorGlow);

        addWindowsRow(mansion, 8.2, 13.1, [-9, -4.5, 4.5, 9]);
        mansion.position.set(cx, 0, cz - 12);
        scene.add(mansion); zoneProps.push(mansion);

        // Penjaga boss di depan rumah gunung berapi
        const guardBoss = createBeastBossMesh({ name: 'Penjaga Kawah', animal: 'titan', color: 0x991b1b, hp: 550, dmg: 22 });
        guardBoss.position.set(cx, 0, cz + 4);
        guardBoss.userData = { name: 'Penjaga Kawah', hp: 550, maxHp: 550, dmg: 22, shootCooldown: 65, isZoneBoss: true };
        scene.add(guardBoss);
        zoneBoss = guardBoss;
    }

    const count = zoneId === 'volcano_house' ? 5 : 4;
    for (let i = 0; i < count; i++) {
        const e = createCharacterMesh('male', 'enemy');
        const ang = (i / count) * Math.PI * 2;
        e.position.set(cx + Math.cos(ang) * 14, 0, cz + Math.sin(ang) * 14 - 4);
        e.userData = { hp: 70 + currentLevelData.level * 15, shootCooldown: 55 + i * 15 };
        scene.add(e); enemies.push(e); zoneEnemies.push(e);
    }
    updateHUD();
}

function enterWorldZone(zoneId) {
    const now = performance.now();
    if (now < zoneCooldownUntil || zoneId === activeZoneId) return;
    const cfg = WORLD_ZONES[zoneId];
    if (!cfg) return;

    zoneCooldownUntil = now + 1400;
    activeZoneId = zoneId;

    const fogHex = zoneId === 'field' ? currentLevelData.fogColor : cfg.fogColor;
    scene.background.setHex(fogHex);
    scene.fog.color.setHex(fogHex);
    scene.fog.density = cfg.fogDensity;

    playerGroup.position.set(cfg.spawn.x, cfg.spawn.y, cfg.spawn.z);
    if (playerState.mode === 'plane' && playerState.activeVehicle) {
        playerState.activeVehicle.position.copy(playerGroup.position);
    }

    buildZoneInterior(zoneId);
    const locEl = document.getElementById('hudLocationName');
    if (locEl) locEl.innerText = zoneId === 'field' ? currentLevelData.name : cfg.label;
    playSound('coin');
    showToast(`Masuk ke ${cfg.label}!`);
    appendGameLog(`Berpindah zona ke ${cfg.label}.`);
}

function checkZonePortalCollisions() {
    if (playerState.isPaused || playerState.isGameOver || playerState.isVictory) return;
    const px = playerGroup.position.x;
    const pz = playerGroup.position.z;
    for (const p of zonePortals) {
        if (Math.hypot(px - p.x, pz - p.z) < p.radius) {
            enterWorldZone(p.zoneId);
            break;
        }
    }
}

function buildParkProps() {
    const pathMat = new THREE.MeshStandardMaterial({ map: createDirtPathTexture(), roughness: 0.92 });
    const roadNS = new THREE.Mesh(new THREE.BoxGeometry(10, 0.08, 180), pathMat); roadNS.position.set(0, 0.04, 0); roadNS.receiveShadow = true; scene.add(roadNS); dynamicEnvironment.push(roadNS);
    const roadEW = new THREE.Mesh(new THREE.BoxGeometry(180, 0.08, 10), pathMat); roadEW.position.set(0, 0.04, 0); roadEW.receiveShadow = true; scene.add(roadEW); dynamicEnvironment.push(roadEW);
    for (let i = 0; i < 3; i++) {
        const arrow = new THREE.Mesh(new THREE.ConeGeometry(0.95, 1.8, 3), new THREE.MeshBasicMaterial({ color: 0xfde047 }));
        arrow.rotation.x = -Math.PI / 2; arrow.position.set(0, 0.14, -5 - i * 4.5); scene.add(arrow); dynamicEnvironment.push(arrow);
    }
    const fountain = new THREE.Group();
    const base = new THREE.Mesh(new THREE.CylinderGeometry(5.5, 6, 1.1, 20), MAT_STONE); base.position.y = 0.55; base.castShadow = true; fountain.add(base);
    const water = new THREE.Mesh(new THREE.CylinderGeometry(4.8, 4.8, 0.9, 20), new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.1 })); water.position.y = 0.72; fountain.add(water);
    fountain.position.set(0, 0, -40); scene.add(fountain); dynamicEnvironment.push(fountain);
}

function createVariedFlora(x, z, lvl) {
    const floraGroup = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.6, 3.6, 7), MAT_WOOD); trunk.position.y = 1.8; floraGroup.add(trunk);
    const leafColor = lvl === 3 ? 0xf8fafc : (lvl === 6 ? 0xea580c : 0x16a34a);
    const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(2.6), new THREE.MeshStandardMaterial({ color: leafColor, roughness: 0.75 })); crown.position.y = 4.2; crown.castShadow = true; floraGroup.add(crown);
    floraGroup.position.set(x, getTerrainHeight(x, z), z);
    return floraGroup;
}

function buildEnvironmentForLevel(levelObj) {
    clearZoneObjects();
    dynamicEnvironment.forEach(obj => scene.remove(obj)); dynamicEnvironment.length = 0; animatedProps.length = 0; collisionBoxes.length = 0;
    activeZoneId = 'field';
    scene.background.setHex(levelObj.fogColor); scene.fog.color.setHex(levelObj.fogColor); scene.fog.density = WORLD_ZONES.field.fogDensity;
    if (terrainMesh) scene.remove(terrainMesh);
    const terrainGeo = new THREE.PlaneGeometry(660, 660, 72, 72); terrainGeo.rotateX(-Math.PI / 2);
    const posAttr = terrainGeo.attributes.position;
    for (let i = 0; i < posAttr.count; i++) posAttr.setY(i, getTerrainHeight(posAttr.getX(i), posAttr.getZ(i)));
    terrainGeo.computeVertexNormals();
    terrainMesh = new THREE.Mesh(terrainGeo, new THREE.MeshStandardMaterial({ map: createProceduralGrassTexture(levelObj), roughness: 0.88 }));
    terrainMesh.receiveShadow = true; scene.add(terrainMesh); dynamicEnvironment.push(terrainMesh);
    buildParkProps();
    buildWorldZonePortals();
    for (let t = 0; t < 55; t++) {
        const rx = (Math.random() - 0.5) * 320, rz = (Math.random() - 0.5) * 320;
        if (Math.abs(rx) > 16 && Math.abs(rz) > 16) { const tree = createVariedFlora(rx, rz, levelObj.level); scene.add(tree); dynamicEnvironment.push(tree); }
    }
}

// --- Speech Bubble 3D untuk Tiruan Suara Pemain (Anti-Loop & Anti-Echo) ---
let speechBubbleSprite = null;
let speechBubbleTimeout = null;
let speechAnimUntil = 0;
let voiceMimicEnabled = true;
let recognition = null;
let isListening = false;
let lastMimicText = '';
let lastMimicAt = 0;
let isSpeakingMimic = false;
let restartMicTimer = null;

const activeEnemyBubbles = [];
let enemyScreamCooldownUntil = 0;

function createEnemyBubbleTexture(text, borderColor = '#ef4444') {
    const c = document.createElement('canvas');
    c.width = 440; c.height = 140;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, c.width, c.height);

    ctx.fillStyle = 'rgba(69, 10, 10, 0.92)';
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.roundRect(14, 10, 412, 92, 24);
    ctx.fill(); ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(200, 102); ctx.lineTo(240, 102); ctx.lineTo(220, 132); ctx.closePath();
    ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#fef2f2';
    ctx.font = 'bold 30px Fredoka, Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 220, 56);

    return new THREE.CanvasTexture(c);
}

function triggerEnemyDefeatScream(targetObj, isBoss = false) {
    if (!targetObj) return;
    const now = performance.now();
    const lines = isBoss
        ? ['GROAAARGH!!', 'TIDAAAK!!', 'RRAAAHH!!']
        : ['Aaargh!', 'Ughh!', 'Adduh!', 'Aduuh!'];
    const line = lines[Math.floor(Math.random() * lines.length)];

    playSound(isBoss ? 'boss_roar' : 'scream');
    appendGameLog(`${isBoss ? '👑 ' + (targetObj.userData?.name || currentLevelData.boss.name) : 'Musuh'} berteriak: "${line}"`);

    const pos = targetObj.position.clone().add(new THREE.Vector3(0, isBoss ? 5.8 : 3.9, 0));
    const mat = new THREE.SpriteMaterial({
        map: createEnemyBubbleTexture(line, isBoss ? '#facc15' : '#ef4444'),
        transparent: true,
        depthTest: false
    });
    const sprite = new THREE.Sprite(mat);
    sprite.position.copy(pos);
    sprite.scale.set(isBoss ? 6.8 : 4.6, isBoss ? 2.1 : 1.45, 1);
    sprite.renderOrder = 998;
    scene.add(sprite);
    activeEnemyBubbles.push({ sprite, bornAt: now, ttl: isBoss ? 1800 : 1200, vy: 0.025 });

    if (voiceMimicEnabled && 'speechSynthesis' in window && !isSpeakingMimic && now > enemyScreamCooldownUntil) {
        enemyScreamCooldownUntil = now + 1800;
        try {
            const utter = new SpeechSynthesisUtterance(isBoss ? 'Groaargh!' : 'Aaargh!');
            utter.lang = 'id-ID';
            utter.rate = isBoss ? 0.72 : 1.35;
            utter.pitch = isBoss ? 0.45 : 1.55;
            utter.volume = 0.65;
            window.speechSynthesis.speak(utter);
        } catch (e) {}
    }
}

function createSpeechBubbleTexture(text) {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 160;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, c.width, c.height);

    ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.roundRect(16, 12, 480, 104, 28);
    ctx.fill(); ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(236, 116); ctx.lineTo(276, 116); ctx.lineTo(256, 150); ctx.closePath();
    ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 30px Fredoka, Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const clipped = text.length > 34 ? text.slice(0, 33) + '…' : text;
    ctx.fillText(clipped, 256, 64);

    return new THREE.CanvasTexture(c);
}

function attachSpeechBubbleToPlayer(text) {
    if (!playerGroup) return;
    if (!speechBubbleSprite) {
        const mat = new THREE.SpriteMaterial({ map: createSpeechBubbleTexture(text), transparent: true, depthTest: false });
        speechBubbleSprite = new THREE.Sprite(mat);
        speechBubbleSprite.scale.set(5.4, 1.7, 1);
        speechBubbleSprite.renderOrder = 999;
        playerGroup.add(speechBubbleSprite);
    } else {
        speechBubbleSprite.material.map.dispose();
        speechBubbleSprite.material.map = createSpeechBubbleTexture(text);
        speechBubbleSprite.material.needsUpdate = true;
    }
    speechBubbleSprite.position.set(0, 4.35, 0);
    speechBubbleSprite.visible = true;

    clearTimeout(speechBubbleTimeout);
    speechBubbleTimeout = setTimeout(() => {
        if (speechBubbleSprite) speechBubbleSprite.visible = false;
    }, 3400);
}

function safeStopRecognition() {
    clearTimeout(restartMicTimer);
    if (!recognition) return;
    try { recognition.onend = null; recognition.stop(); } catch (e) {}
}

function safeStartRecognition(delay = 0) {
    clearTimeout(restartMicTimer);
    if (!recognition || !isListening || isSpeakingMimic) return;
    restartMicTimer = setTimeout(() => {
        if (!recognition || !isListening || isSpeakingMimic || playerState.isPaused || playerState.isGameOver || playerState.isVictory) return;
        recognition.onend = () => {
            if (isListening && !isSpeakingMimic) safeStartRecognition(300);
        };
        try { recognition.start(); } catch (e) {}
    }, delay);
}

function mimicPlayerSpeech(transcript) {
    const clean = (transcript || '').trim().replace(/\s+/g, ' ');
    if (!clean) return;

    const now = performance.now();
    const norm = clean.toLowerCase();
    if (norm === lastMimicText && (now - lastMimicAt) < 3500) return;
    lastMimicText = norm;
    lastMimicAt = now;

    appendGameLog(`Kamu: "${clean}"`);
    attachSpeechBubbleToPlayer(`"${clean}"`);
    speechAnimUntil = now + Math.min(3200, Math.max(1100, clean.length * 70));

    if (voiceMimicEnabled && 'speechSynthesis' in window) {
        try {
            safeStopRecognition();
            window.speechSynthesis.cancel();

            const utter = new SpeechSynthesisUtterance(clean);
            utter.lang = 'id-ID';
            utter.rate = 1.05;
            utter.pitch = playerState.gender === 'female' ? 1.25 : 0.95;

            utter.onstart = () => { isSpeakingMimic = true; };
            utter.onend = utter.onerror = () => {
                isSpeakingMimic = false;
                lastMimicAt = performance.now();
                safeStartRecognition(450);
            };

            window.speechSynthesis.speak(utter);
        } catch (e) {
            isSpeakingMimic = false;
            safeStartRecognition(450);
        }
    }
}

function setupVoiceRecognition() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return;
    recognition = new SR();
    recognition.lang = 'id-ID';
    recognition.interimResults = false;
    recognition.continuous = false;

    recognition.onresult = (event) => {
        if (isSpeakingMimic) return;
        const res = event.results[event.results.length - 1];
        if (res && res[0] && res.isFinal) {
            mimicPlayerSpeech(res[0].transcript);
        }
    };

    recognition.onerror = (e) => {
        if (e.error === 'not-allowed' || e.error === 'service-not-allowed') {
            isListening = false;
            updateMicButtonUI();
            showToast('Izin mikrofon ditolak browser.');
        }
    };

    recognition.onend = () => {
        if (isListening && !isSpeakingMimic) {
            safeStartRecognition(300);
        }
    };
}

function updateMicButtonUI() {
    const btn = document.getElementById('btnVoiceMimic');
    if (!btn) return;
    btn.innerHTML = `<div class="dock-icon">${isListening ? '🎙️' : '🔇'}</div><span>${isListening ? 'MIC ON' : 'TIRU'}</span>`;
}

function toggleVoiceMimic() {
    if (!recognition) setupVoiceRecognition();
    if (!recognition) {
        showToast('Browser tidak mendukung SpeechRecognition.');
        return;
    }
    if (!isListening) {
        isListening = true;
        voiceMimicEnabled = true;
        lastMimicText = '';
        safeStartRecognition(0);
        playSound('coin');
        showToast('Mode tiru aktif (1x per perintah).');
    } else {
        isListening = false;
        isSpeakingMimic = false;
        safeStopRecognition();
        if ('speechSynthesis' in window) window.speechSynthesis.cancel();
        showToast('Mode tiru suara dimatikan.');
    }
    updateMicButtonUI();
}

function injectVoiceDockButton() {
    const dock = document.querySelector('.hud-bottom-dock');
    if (!dock || document.getElementById('btnVoiceMimic')) return;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'dock-btn';
    btn.id = 'btnVoiceMimic';
    btn.onclick = toggleVoiceMimic;
    btn.innerHTML = `<div class="dock-icon">🔇</div><span>TIRU</span>`;
    dock.appendChild(btn);
}

function injectJetDockButton() {
    const dock = document.querySelector('.hud-bottom-dock');
    if (!dock || document.getElementById('btnJetHangar')) return;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'dock-btn';
    btn.id = 'btnJetHangar';
    btn.onclick = cycleOrSummonPlayerJet;
    btn.innerHTML = `<div class="dock-icon">✈️</div><span>JET</span>`;
    dock.appendChild(btn);
}

function injectScoreHudBadge() {
    if (document.getElementById('hudScore')) return;
    const goldEl = document.getElementById('hudGold');
    const host = (goldEl && goldEl.parentElement) || document.querySelector('.hud-top-bar') || document.body;
    const badge = document.createElement('div');
    badge.className = 'hud-pill';
    badge.style.cssText = 'display:inline-flex;align-items:center;gap:6px;padding:4px 10px;border-radius:999px;background:rgba(15,23,42,0.82);color:#fef08a;font-weight:800;font-size:0.82rem;border:1.5px solid rgba(250,204,21,0.55);margin-left:6px;';
    badge.innerHTML = `<span>⭐ POIN</span><span id="hudScore">0</span>`;
    host.appendChild(badge);
}

function createCharacterMesh(gender = 'male', type = 'player') {
    const charGroup = new THREE.Group();
    const isEnemy = type === 'enemy';
    const skinMat = new THREE.MeshStandardMaterial({ color: isEnemy ? 0xc2410c : 0xffedd5, roughness: 0.5 });
    const jacketMat = new THREE.MeshStandardMaterial({ color: isEnemy ? 0x991b1b : (gender === 'male' ? 0x1e293b : 0xdb2777), roughness: 0.45 });
    const pantsMat = new THREE.MeshStandardMaterial({ color: isEnemy ? 0x450a0a : 0x0f172a, roughness: 0.6 });
    const shoeMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 });
    const hairMat = new THREE.MeshStandardMaterial({ color: isEnemy ? 0x111827 : (gender === 'male' ? 0x451a03 : 0x7c2d12), roughness: 0.7 });
    const eyeWhiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const pupilMat = new THREE.MeshBasicMaterial({ color: isEnemy ? 0xfef08a : 0x0f172a });
    const mouthMat = new THREE.MeshBasicMaterial({ color: isEnemy ? 0x450a0a : 0x9f1239 });

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.24, 8), skinMat); neck.position.y = 2.15; charGroup.add(neck);
    const head = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.1, 1.1), skinMat); head.position.y = 2.68; head.castShadow = true; charGroup.add(head);

    const hairTop = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.34, 1.18), hairMat); hairTop.position.set(0, 3.24, -0.02); charGroup.add(hairTop);
    const hairBack = new THREE.Mesh(new THREE.BoxGeometry(1.2, gender === 'female' ? 0.95 : 0.55, 0.26), hairMat); hairBack.position.set(0, gender === 'female' ? 2.62 : 2.86, -0.56); charGroup.add(hairBack);
    if (!isEnemy && gender === 'female') {
        const ribbon = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.24, 0.22), new THREE.MeshStandardMaterial({ color: 0xef4444 })); ribbon.position.set(0, 3.36, -0.45); charGroup.add(ribbon);
    }

    const earGeo = new THREE.BoxGeometry(0.14, 0.32, 0.24);
    const earL = new THREE.Mesh(earGeo, skinMat); earL.position.set(0.62, 2.68, 0);
    const earR = new THREE.Mesh(earGeo, skinMat); earR.position.set(-0.62, 2.68, 0); charGroup.add(earL, earR);

    const eyeWhiteGeo = new THREE.BoxGeometry(0.24, 0.22, 0.08), pupilGeo = new THREE.BoxGeometry(0.12, 0.16, 0.1), browGeo = new THREE.BoxGeometry(0.26, 0.07, 0.09);
    const eyeL = new THREE.Mesh(eyeWhiteGeo, eyeWhiteMat); eyeL.position.set(0.26, 2.74, 0.56);
    const eyeR = new THREE.Mesh(eyeWhiteGeo, eyeWhiteMat); eyeR.position.set(-0.26, 2.74, 0.56);
    const pupilL = new THREE.Mesh(pupilGeo, pupilMat); pupilL.position.set(0.26, 2.73, 0.59);
    const pupilR = new THREE.Mesh(pupilGeo, pupilMat); pupilR.position.set(-0.26, 2.73, 0.59);
    const browL = new THREE.Mesh(browGeo, hairMat); browL.position.set(0.26, 2.91, 0.57); browL.rotation.z = isEnemy ? -0.22 : 0;
    const browR = new THREE.Mesh(browGeo, hairMat); browR.position.set(-0.26, 2.91, 0.57); browR.rotation.z = isEnemy ? 0.22 : 0;
    charGroup.add(eyeL, eyeR, pupilL, pupilR, browL, browR);

    const nose = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.2, 0.22), skinMat); nose.position.set(0, 2.6, 0.62); charGroup.add(nose);
    const mouth = new THREE.Mesh(new THREE.BoxGeometry(isEnemy ? 0.42 : 0.32, 0.12, 0.09), mouthMat);
    mouth.position.set(0, 2.36, 0.56); mouth.name = "playerMouth";
    charGroup.add(mouth);

    const torso = new THREE.Mesh(new THREE.BoxGeometry(1.45, 1.45, 0.8), jacketMat); torso.position.y = 1.45; torso.castShadow = true; charGroup.add(torso);

    const leftLegGroup = new THREE.Group(); leftLegGroup.position.set(0.36, 0.8, 0); leftLegGroup.name = "leftLegGroup";
    const lLeg = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.72, 0.65), pantsMat); lLeg.position.y = -0.35; leftLegGroup.add(lLeg);
    const lShoe = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.24, 0.82), shoeMat); lShoe.position.set(0, -0.75, 0.1); leftLegGroup.add(lShoe);
    charGroup.add(leftLegGroup);

    const rightLegGroup = new THREE.Group(); rightLegGroup.position.set(-0.36, 0.8, 0); rightLegGroup.name = "rightLegGroup";
    const rLeg = lLeg.clone(); rightLegGroup.add(rLeg); const rShoe = lShoe.clone(); rightLegGroup.add(rShoe);
    charGroup.add(rightLegGroup);

    const leftArmGroup = new THREE.Group(); leftArmGroup.position.set(1.02, 2.0, 0); leftArmGroup.name = "leftArmGroup";
    const lArm = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.92, 0.58), jacketMat); lArm.position.y = -0.36; leftArmGroup.add(lArm);
    const lHand = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.28, 0.48), skinMat); lHand.position.y = -0.92; leftArmGroup.add(lHand);
    charGroup.add(leftArmGroup);

    const rightArmGroup = new THREE.Group(); rightArmGroup.position.set(-1.02, 2.0, 0); rightArmGroup.name = "rightArmGroup";
    const rArm = lArm.clone(); rightArmGroup.add(rArm); const rHand = lHand.clone(); rightArmGroup.add(rHand);
    const gun = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.26, 0.9), new THREE.MeshStandardMaterial({ color: isEnemy ? 0xef4444 : 0x334155 })); gun.position.set(0, -1.0, 0.45); rightArmGroup.add(gun);
    charGroup.add(rightArmGroup);

    return charGroup;
}

function createBeastBossMesh(bossCfg) {
    const g = new THREE.Group();
    const bodyMat = new THREE.MeshStandardMaterial({ color: bossCfg.color, roughness: 0.55 });
    const accentMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.5 });
    const eyeGlowMat = new THREE.MeshBasicMaterial({ color: 0xff2a2a });
    const fangMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const mouthMat = new THREE.MeshBasicMaterial({ color: 0x3b0707 });

    const body = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.4, 5.2), bodyMat); body.position.y = 2.4; body.castShadow = true; g.add(body);
    const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.35, 3.4, 6), bodyMat); tail.rotation.x = -Math.PI / 3; tail.position.set(0, 2.7, -3.5); g.add(tail);

    const head = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.0, 2.4), bodyMat); head.position.set(0, 3.2, 3.1); head.castShadow = true; g.add(head);
    const earL = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.95, 4), bodyMat); earL.position.set(0.85, 4.45, 2.9);
    const earR = earL.clone(); earR.position.x = -0.85; g.add(earL, earR);

    const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.32, 0.14), eyeGlowMat); eyeL.position.set(0.68, 3.55, 4.28);
    const eyeR = eyeL.clone(); eyeR.position.x = -0.68; g.add(eyeL, eyeR);

    const snout = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.05, 1.5), accentMat); snout.position.set(0, 2.85, 4.45); g.add(snout);
    const nose = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.38, 0.25), new THREE.MeshBasicMaterial({ color: 0x0f172a })); nose.position.set(0, 3.18, 5.18); g.add(nose);
    const mouth = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.24, 0.2), mouthMat); mouth.position.set(0, 2.45, 5.12); g.add(mouth);

    const fangL = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.55, 4), fangMat); fangL.rotation.x = Math.PI; fangL.position.set(0.42, 2.38, 5.05);
    const fangR = fangL.clone(); fangR.position.x = -0.42; g.add(fangL, fangR);

    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.15, 0.85, 6), new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xca8a04, emissiveIntensity: 0.35 })); crown.position.set(0, 4.75, 3.0); g.add(crown);

    if (bossCfg.animal === 'lion' || bossCfg.animal === 'titan') {
        const mane = new THREE.Mesh(new THREE.DodecahedronGeometry(2.05), new THREE.MeshStandardMaterial({ color: 0x991b1b })); mane.position.set(0, 3.2, 2.3); g.add(mane);
    } else if (bossCfg.animal === 'elephant') {
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.35, 3.0, 8), bodyMat); trunk.rotation.x = Math.PI / 3; trunk.position.set(0, 2.1, 4.9); g.add(trunk);
        const tuskL = new THREE.Mesh(new THREE.ConeGeometry(0.22, 1.8, 6), fangMat); tuskL.rotation.x = Math.PI / 2.4; tuskL.position.set(0.9, 2.1, 4.5);
        const tuskR = tuskL.clone(); tuskR.position.x = -0.9; g.add(tuskL, tuskR);
    } else if (bossCfg.animal === 'rhino') {
        const horn = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.75, 6), fangMat); horn.rotation.x = Math.PI / 2.5; horn.position.set(0, 3.55, 5.0); g.add(horn);
    } else if (bossCfg.animal === 'croc') {
        const jaw = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.6, 3.4), bodyMat); jaw.position.set(0, 2.4, 5.0); g.add(jaw);
    } else if (bossCfg.animal === 'gorilla') {
        const armL = new THREE.Mesh(new THREE.BoxGeometry(1.2, 3.1, 1.2), bodyMat); armL.position.set(2.3, 1.8, 1.2);
        const armR = armL.clone(); armR.position.x = -2.3; g.add(armL, armR);
    }

    const legGeo = new THREE.BoxGeometry(0.9, 1.8, 0.9), clawMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
    [[-1.2, -1.8], [1.2, -1.8], [-1.2, 1.8], [1.2, 1.8]].forEach(([lx, lz]) => {
        const leg = new THREE.Mesh(legGeo, bodyMat); leg.position.set(lx, 0.9, lz); leg.castShadow = true; g.add(leg);
        const paw = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.35, 1.05), accentMat); paw.position.set(lx, 0.18, lz + 0.12); g.add(paw);
        const claw = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.5, 4), clawMat); claw.rotation.x = Math.PI / 2; claw.position.set(lx, 0.16, lz + 0.72); g.add(claw);
    });
    return g;
}

function createShibaPet() {
    const dog = new THREE.Group();
    const furMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.6 }), whiteMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.6 });
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x0f172a }), noseMat = new THREE.MeshBasicMaterial({ color: 0x111827 }), tongueMat = new THREE.MeshBasicMaterial({ color: 0xfb7185 });

    const body = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.68, 1.25), furMat); body.position.y = 0.65; dog.add(body);
    const chest = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.52, 0.35), whiteMat); chest.position.set(0, 0.58, 0.52); dog.add(chest);
    const tail = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.1, 6, 10), furMat); tail.position.set(0, 1.05, -0.68); dog.add(tail);

    const head = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.7, 0.72), furMat); head.position.set(0, 1.15, 0.6); dog.add(head);
    const muzzle = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.3, 0.34), whiteMat); muzzle.position.set(0, 1.02, 1.04); dog.add(muzzle);
    const nose = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 0.1), noseMat); nose.position.set(0, 1.13, 1.22); dog.add(nose);
    const tongue = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.08), tongueMat); tongue.position.set(0, 0.87, 1.14); dog.add(tongue);

    const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.08), eyeMat); eyeL.position.set(0.22, 1.24, 0.96);
    const eyeR = eyeL.clone(); eyeR.position.x = -0.22; dog.add(eyeL, eyeR);

    const earL = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.35, 4), furMat); earL.position.set(0.24, 1.62, 0.55);
    const earR = earL.clone(); earR.position.x = -0.24; dog.add(earL, earR);

    const legGeo = new THREE.BoxGeometry(0.2, 0.42, 0.2);
    [[-0.22, -0.35], [0.22, -0.35], [-0.22, 0.38], [0.22, 0.38]].forEach(([lx, lz]) => { const leg = new THREE.Mesh(legGeo, whiteMat); leg.position.set(lx, 0.21, lz); dog.add(leg); });
    return dog;
}

// --- Jet Tempur Pemain Gaya Referensi (Stealth Twin-Tail + Livery) ---
function createStealthJetMesh(livery = 'galaxy', canopyHex = 0x22d3ee) {
    const jet = new THREE.Group();
    const hullMat = new THREE.MeshStandardMaterial({
        map: makeJetLiveryTexture(livery),
        metalness: 0.55,
        roughness: 0.28
    });
    const noseMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.65, roughness: 0.35 });
    const nozzleMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.85, roughness: 0.22 });
    const canopyMat = new THREE.MeshStandardMaterial({
        color: canopyHex,
        emissive: canopyHex,
        emissiveIntensity: 0.22,
        metalness: 0.85,
        roughness: 0.08,
        transparent: true,
        opacity: 0.9
    });
    const flameMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });

    const fuselage = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.05, 7.6), hullMat);
    fuselage.position.set(0, 1.15, 0); fuselage.castShadow = true; jet.add(fuselage);

    const noseCone = new THREE.Mesh(new THREE.ConeGeometry(1.05, 3.3, 4), noseMat);
    noseCone.rotation.x = Math.PI / 2; noseCone.rotation.y = Math.PI / 4;
    noseCone.position.set(0, 1.02, 5.4); noseCone.castShadow = true; jet.add(noseCone);

    const mainWing = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.22, 3.5), hullMat);
    mainWing.position.set(0, 1.05, -0.55); mainWing.castShadow = true; jet.add(mainWing);

    const canardL = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.14, 1.25), hullMat);
    canardL.position.set(1.8, 1.08, 2.55); canardL.rotation.y = -0.25;
    const canardR = canardL.clone(); canardR.position.x = -1.8; canardR.rotation.y = 0.25;
    jet.add(canardL, canardR);

    const tailL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.35, 2.1), hullMat);
    tailL.position.set(1.38, 2.25, -2.95); tailL.rotation.z = -0.34; tailL.rotation.x = -0.28; tailL.castShadow = true;
    const tailR = tailL.clone();
    tailR.position.x = -1.38; tailR.rotation.z = 0.34;
    jet.add(tailL, tailR);

    const intakeMat = new THREE.MeshBasicMaterial({ color: 0x090d16 });
    const intakeL = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.72, 1.4), intakeMat);
    intakeL.position.set(1.18, 0.92, 1.6);
    const intakeR = intakeL.clone(); intakeR.position.x = -1.18;
    jet.add(intakeL, intakeR);

    const canopy = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.72, 2.55), canopyMat);
    canopy.position.set(0, 1.82, 1.85); canopy.rotation.x = -0.08;
    jet.add(canopy);

    const flames = [];
    [-0.58, 0.58].forEach(nx => {
        const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.54, 1.15, 10), nozzleMat);
        nozzle.rotation.x = Math.PI / 2; nozzle.position.set(nx, 1.12, -4.15);
        const flame = new THREE.Mesh(new THREE.ConeGeometry(0.38, 2.4, 8), flameMat);
        flame.rotation.x = -Math.PI / 2; flame.position.set(nx, 1.12, -5.65); flame.name = 'afterburner';
        jet.add(nozzle, flame);
        flames.push(flame);
    });

    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.8 });
    [[0, 0.25, 2.9], [-1.35, 0.25, -0.7], [1.35, 0.25, -0.7]].forEach(([wx, wy, wz]) => {
        const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.28, 10), wheelMat);
        wheel.rotation.z = Math.PI / 2; wheel.position.set(wx, wy, wz);
        jet.add(wheel);
    });

    jet.userData.flames = flames;
    jet.userData.propeller = { rotation: { z: 0 } };
    return jet;
}

buildEnvironmentForLevel(currentLevelData);
let playerGroup = createCharacterMesh('male', 'player'); playerGroup.position.set(0, 0, 0); scene.add(playerGroup);
let shibaPet = createShibaPet(); shibaPet.position.set(2.4, 0, -1.2); scene.add(shibaPet);
injectVoiceDockButton();
injectJetDockButton();
injectLandscapePromptButton();
injectScoreHudBadge();
setupVoiceRecognition();

function callPet() { shibaPet.position.set(playerGroup.position.x + 2.2, playerGroup.position.y, playerGroup.position.z - 1.0); playSound('coin'); showToast("Guk! Shiba Inu mendekat!"); }

const planes = [];
const PLAYER_JET_PRESETS = [
    { livery: 'galaxy', canopy: 0x22d3ee, name: 'Galaxy Stealth F-35' },
    { livery: 'lava', canopy: 0x38bdf8, name: 'Magma Strike Jet' },
    { livery: 'crimson', canopy: 0xfacc15, name: 'Crimson Raptor' },
    { livery: 'camo', canopy: 0x38bdf8, name: 'Arctic Camo Jet' },
    { livery: 'silver', canopy: 0x0284c7, name: 'Silver Falcon' }
];

function createPlayerJet(x, z, presetIndex = 0) {
    const preset = PLAYER_JET_PRESETS[presetIndex % PLAYER_JET_PRESETS.length];
    const jetGroup = createStealthJetMesh(preset.livery, preset.canopy);
    jetGroup.position.set(x, getTerrainHeight(x, z), z);
    jetGroup.userData.name = preset.name;
    jetGroup.userData.livery = preset.livery;
    jetGroup.userData.presetIndex = presetIndex % PLAYER_JET_PRESETS.length;
    jetGroup.userData.isPlane = true;
    scene.add(jetGroup);
    planes.push(jetGroup);
    return jetGroup;
}

createPlayerJet(-18, 12, 0);
createPlayerJet(22, -16, 1);
createPlayerJet(-28, -22, 2);
createPlayerJet(28, 22, 3);

function cycleOrSummonPlayerJet() {
    if (playerState.mode === 'plane' && playerState.activeVehicle) {
        const nextIdx = ((playerState.activeVehicle.userData.presetIndex || 0) + 1) % PLAYER_JET_PRESETS.length;
        const pos = playerState.activeVehicle.position.clone();
        const rotY = playerState.activeVehicle.rotation.y;
        const oldIdx = planes.indexOf(playerState.activeVehicle);
        scene.remove(playerState.activeVehicle);
        if (oldIdx !== -1) planes.splice(oldIdx, 1);

        const nextJet = createPlayerJet(pos.x, pos.z, nextIdx);
        nextJet.position.copy(pos);
        nextJet.rotation.y = rotY;
        playerState.activeVehicle = nextJet;
        playerState.activeJetLivery = PLAYER_JET_PRESETS[nextIdx].livery;
        const badge = document.getElementById('vehicleStatusBadge');
        if (badge) badge.innerHTML = `<i class="bi bi-airplane-fill"></i> ${nextJet.userData.name}`;
        playSound('buy');
        showToast(`Livery jet diganti: ${nextJet.userData.name}`);
        return;
    }

    const forward = new THREE.Vector3(Math.sin(playerGroup.rotation.y), 0, Math.cos(playerGroup.rotation.y));
    const spawnPos = playerGroup.position.clone().addScaledVector(forward, 6);
    const presetIdx = PLAYER_JET_PRESETS.findIndex(p => p.livery === playerState.activeJetLivery);
    const jet = createPlayerJet(spawnPos.x, spawnPos.z, presetIdx >= 0 ? presetIdx : 0);
    jet.rotation.y = playerGroup.rotation.y;
    playerState.mode = 'plane';
    playerState.activeVehicle = jet;
    const badge = document.getElementById('vehicleStatusBadge');
    if (badge) badge.innerHTML = `<i class="bi bi-airplane-fill"></i> ${jet.userData.name}`;
    playSound('coin');
    showToast(`Naik ${jet.userData.name}! (Tekan lagi untuk ganti livery)`);
}

const bullets = [], enemyBullets = [];
let enemies = [];

const EnemyAirSystem = (() => {
    const airPlanes = [];
    const enemyProjectiles = [];
    let sceneRef = null;
    let currentLevel = 1;
    let spawnTimer = 0;
    let respawnsDone = 0;

    const geoBody = new THREE.BoxGeometry(1.6, 0.82, 4.2);
    const geoWing = new THREE.BoxGeometry(7.4, 0.22, 1.5);
    const geoTail = new THREE.BoxGeometry(2.8, 0.2, 0.85);
    const geoProp = new THREE.BoxGeometry(2.4, 0.16, 0.28);
    const geoBullet = new THREE.SphereGeometry(0.34, 6, 6);

    const matHull = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.45, roughness: 0.4 });
    const matTrim = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.4 });
    const matProp = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
    const matBullet = new THREE.MeshBasicMaterial({ color: 0xff3b30 });
    const matPilotSkin = new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.5 });
    const matPilotHelmet = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.4 });
    const matGoggle = new THREE.MeshBasicMaterial({ color: 0xfef08a });

    function createPilotMesh() {
        const pilot = new THREE.Group();
        const torso = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.55, 0.65), matPilotHelmet);
        torso.position.set(0, 0.12, -0.15);
        const head = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.56, 0.62), matPilotSkin);
        head.position.set(0, 0.62, -0.15);
        const helmet = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.26, 0.7), matPilotHelmet);
        helmet.position.set(0, 0.88, -0.15);
        const visor = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.16, 0.1), matGoggle);
        visor.position.set(0, 0.65, 0.17);
        pilot.add(torso, head, helmet, visor);
        return pilot;
    }

    function createPlaneMesh() {
        const group = new THREE.Group();
        const body = new THREE.Mesh(geoBody, matHull); body.castShadow = true; group.add(body);

        const stripe = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.28, 1.4), matTrim);
        stripe.position.set(0, 0.36, 0); group.add(stripe);

        const wing = new THREE.Mesh(geoWing, matHull);
        wing.position.set(0, 0.12, 0.2); wing.castShadow = true; group.add(wing);

        const tail = new THREE.Mesh(geoTail, matTrim);
        tail.position.set(0, 0.52, -1.85); group.add(tail);

        const prop = new THREE.Mesh(geoProp, matProp);
        prop.position.set(0, 0, 2.25); group.add(prop);

        const pilot = createPilotMesh();
        pilot.position.set(0, 0.58, 0.15);
        group.add(pilot);

        group.userData.prop = prop;
        group.userData.pilot = pilot;
        return group;
    }

    function clearAll() {
        while (airPlanes.length) {
            const p = airPlanes.pop();
            if (sceneRef && p.mesh) sceneRef.remove(p.mesh);
        }
        while (enemyProjectiles.length) {
            const b = enemyProjectiles.pop();
            if (sceneRef && b.mesh) sceneRef.remove(b.mesh);
        }
        spawnTimer = 0;
        respawnsDone = 0;
    }

    function spawnPlane(index = 0) {
        if (!sceneRef) return;
        const mesh = createPlaneMesh();
        const angle = (index * Math.PI * 0.85) + Math.random() * 0.4;
        const radius = 32 + Math.random() * 24;
        const altitude = 12 + Math.min(currentLevel * 1.4, 10) + Math.random() * 4;

        mesh.position.set(Math.cos(angle) * radius, altitude, Math.sin(angle) * radius);
        sceneRef.add(mesh);

        const maxHp = 65 + currentLevel * 25;
        airPlanes.push({
            id: `air_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            mesh,
            hp: maxHp,
            maxHp,
            orbitAngle: angle,
            orbitRadius: radius,
            altitude,
            speed: 0.34 + Math.min(currentLevel * 0.03, 0.22),
            fireCooldown: 1.8 + Math.random() * 1.5,
            hitFlash: 0
        });
    }

    function initForLevel(sceneObj, level = 1) {
        sceneRef = sceneObj;
        currentLevel = Math.max(1, Number(level) || 1);
        clearAll();

        const targetCount = currentLevel <= 2 ? 2 : Math.min(1 + Math.ceil(currentLevel / 2), 4);
        for (let i = 0; i < targetCount; i++) spawnPlane(i);

        appendGameLog(`✈️ ${targetCount} pilot musuh patroli di udara! (Jet stealth tersedia untuk pemain)`);
    }

    function fireAtPlayer(plane, playerPos) {
        if (!sceneRef) return;
        const start = plane.mesh.position.clone();
        const dir = playerPos.clone().add(new THREE.Vector3(0, 1.3, 0)).sub(start);
        const dist = dir.length();
        if (dist > 140 || dist < 1) return;
        dir.normalize();

        const mesh = new THREE.Mesh(geoBullet, matBullet);
        mesh.position.copy(start);
        sceneRef.add(mesh);

        enemyProjectiles.push({
            mesh,
            vel: dir.multiplyScalar(30),
            damage: 6 + Math.min(currentLevel * 2, 14),
            life: 3.6
        });
    }

    function damagePlane(plane, amount) {
        plane.hp -= amount;
        plane.hitFlash = 0.14;
        if (plane.hp <= 0) {
            const idx = airPlanes.indexOf(plane);
            if (idx !== -1) airPlanes.splice(idx, 1);
            if (sceneRef && plane.mesh) {
                triggerEnemyDefeatScream(plane.mesh, false);
                spawnExplosionEffect(plane.mesh.position, 0xf97316, 24);
                sceneRef.remove(plane.mesh);
            }
            playSound('explosion');

            const goldReward = 45 + currentLevel * 15;
            const scoreReward = 120 + currentLevel * 40;
            playerState.gold += goldReward;
            playerState.score += scoreReward;
            updateHUD();
            showToast(`✈️ Pilot musuh jatuh! +${goldReward} Gold & +${scoreReward} Poin`);
            appendGameLog(`Pilot pesawat musuh ditembak jatuh (+${goldReward} Gold, +${scoreReward} Poin).`);
            return true;
        }
        return false;
    }

    function update(dt) {
        const delta = Math.min(Math.max(dt || 0.016, 0), 0.05);
        const playerPos = playerGroup ? playerGroup.position : new THREE.Vector3(0, 0, 0);

        for (let i = airPlanes.length - 1; i >= 0; i--) {
            const p = airPlanes[i];
            p.orbitAngle += p.speed * delta;

            const targetX = Math.cos(p.orbitAngle) * p.orbitRadius;
            const targetZ = Math.sin(p.orbitAngle) * p.orbitRadius;
            const bobY = p.altitude + Math.sin(p.orbitAngle * 2.5) * 1.8;

            const prevPos = p.mesh.position.clone();
            p.mesh.position.lerp(new THREE.Vector3(targetX, bobY, targetZ), Math.min(1, delta * 3.2));

            const moveDir = p.mesh.position.clone().sub(prevPos);
            if (moveDir.lengthSq() > 0.0001) {
                p.mesh.lookAt(p.mesh.position.clone().add(moveDir));
                p.mesh.rotateZ(-0.32);
            }

            if (p.mesh.userData.prop) p.mesh.userData.prop.rotation.z += delta * 36;
            p.mesh.scale.setScalar(p.hitFlash > 0 ? 1.1 : 1.0);
            if (p.hitFlash > 0) p.hitFlash -= delta;

            p.fireCooldown -= delta;
            if (p.fireCooldown <= 0) {
                fireAtPlayer(p, playerPos);
                p.fireCooldown = Math.max(1.8, 3.5 - currentLevel * 0.18) + Math.random() * 1.1;
            }
        }

        if (currentLevel >= 3 && airPlanes.length === 0 && respawnsDone < 2) {
            spawnTimer += delta;
            if (spawnTimer > 14) {
                spawnTimer = 0;
                respawnsDone++;
                spawnPlane(respawnsDone);
                appendGameLog('✈️ Skuadron pilot pesawat musuh baru masuk arena!');
            }
        }

        for (let i = enemyProjectiles.length - 1; i >= 0; i--) {
            const b = enemyProjectiles[i];
            b.life -= delta;
            b.mesh.position.addScaledVector(b.vel, delta);

            const hitDist = b.mesh.position.distanceTo(playerPos.clone().add(new THREE.Vector3(0, 1.3, 0)));
            if (hitDist < (playerState.mode === 'plane' ? 3.8 : 2.3)) {
                reducePlayerHp(b.damage);
                sceneRef.remove(b.mesh);
                enemyProjectiles.splice(i, 1);
                continue;
            }
            if (b.life <= 0 || b.mesh.position.y <= 0.2) {
                sceneRef.remove(b.mesh);
                enemyProjectiles.splice(i, 1);
            }
        }
    }

    function checkPlayerBullets(bulletsArray) {
        if (!Array.isArray(bulletsArray) || airPlanes.length === 0) return;
        for (let i = bulletsArray.length - 1; i >= 0; i--) {
            const b = bulletsArray[i];
            if (!b || !b.position) continue;

            for (let j = airPlanes.length - 1; j >= 0; j--) {
                const plane = airPlanes[j];
                if (b.position.distanceTo(plane.mesh.position) < 4.5) {
                    const dmg = (b.userData && b.userData.damage) || playerState.weaponDmg || 25;
                    damagePlane(plane, dmg);
                    if (sceneRef) sceneRef.remove(b);
                    bulletsArray.splice(i, 1);
                    break;
                }
            }
        }
    }

    function getCandidates() {
        return airPlanes.map(p => p.mesh);
    }

    function drawOnMinimap(ctx, cx, cy, scale, playerPos) {
        if (!ctx || airPlanes.length === 0) return;
        ctx.save();
        for (const p of airPlanes) {
            const dx = (p.mesh.position.x - playerPos.x) * scale;
            const dz = (p.mesh.position.z - playerPos.z) * scale;
            ctx.beginPath();
            ctx.arc(cx + dx, cy + dz, 4.4, 0, Math.PI * 2);
            ctx.fillStyle = '#fb923c';
            ctx.fill();
            ctx.lineWidth = 1.4;
            ctx.strokeStyle = '#ffffff';
            ctx.stroke();
        }
        ctx.restore();
    }

    return { initForLevel, update, checkPlayerBullets, getCandidates, drawOnMinimap, getCount: () => airPlanes.length, clearAll };
})();

function spawnBossForLevel(levelObj) {
    if (currentBoss) { scene.remove(currentBoss); currentBoss = null; }
    const cfg = levelObj.boss;
    const boss = createBeastBossMesh(cfg);
    boss.position.set(0, getTerrainHeight(0, -58), -58);
    boss.userData = { name: cfg.name, hp: cfg.hp, maxHp: cfg.hp, dmg: cfg.dmg, shootCooldown: 70 };
    scene.add(boss); currentBoss = boss; updateBossHUD();
}

function updateBossHUD() {
    const box = document.getElementById('bossHudBox');
    if (!box) return;
    const activeBossObj = (zoneBoss && zoneBoss.userData && zoneBoss.userData.hp > 0)
        ? zoneBoss
        : ((currentBoss && currentBoss.userData && currentBoss.userData.hp > 0) ? currentBoss : null);
    if (!activeBossObj) { box.style.display = 'none'; return; }
    box.style.display = 'block';
    const pct = Math.max(0, Math.min(100, (activeBossObj.userData.hp / activeBossObj.userData.maxHp) * 100));
    document.getElementById('bossNameLabel').innerText = `👑 ${activeBossObj.userData.name}`;
    document.getElementById('bossHpText').innerText = `${Math.ceil(activeBossObj.userData.hp)}/${activeBossObj.userData.maxHp}`;
    document.getElementById('bossHpBar').style.width = `${pct}%`;
}

function spawnEnemiesForLevel(count) {
    enemies.forEach(e => scene.remove(e)); enemies = [];
    zoneEnemies.length = 0;
    for (let i = 0; i < count; i++) {
        const enemy = createCharacterMesh('male', 'enemy');
        let rx = (Math.random() - 0.5) * 180, rz = (Math.random() - 0.5) * 180;
        if (Math.hypot(rx, rz) < 20) rx += 26;
        enemy.position.set(rx, getTerrainHeight(rx, rz), rz);
        enemy.userData = { hp: 50 + (currentLevelData.level * 15), shootCooldown: 50 + Math.random() * 80 };
        scene.add(enemy); enemies.push(enemy);
    }
    spawnBossForLevel(currentLevelData);
    EnemyAirSystem.initForLevel(scene, currentLevelData.level);
    updateHUD();
}
spawnEnemiesForLevel(currentLevelData.enemies);

const coins = [];
function spawnCoins(amount = 45) {
    coins.forEach(c => scene.remove(c)); coins.length = 0;
    const coinGeo = new THREE.CylinderGeometry(0.55, 0.55, 0.14, 14), coinMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.75, roughness: 0.2 });
    for (let i = 0; i < amount; i++) {
        const coin = new THREE.Mesh(coinGeo, coinMat);
        const rx = (Math.random() - 0.5) * 180, rz = (Math.random() - 0.5) * 180;
        coin.position.set(rx, getTerrainHeight(rx, rz) + 0.8, rz); coin.rotation.x = Math.PI / 2; scene.add(coin); coins.push(coin);
    }
}
spawnCoins(45);

const treasureChests = [];
const mysteryGifts = [];

function createTreasureChestMesh() {
    const g = new THREE.Group();
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.7 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.75, roughness: 0.25 });

    const base = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.95, 1.15), woodMat);
    base.position.y = 0.48; base.castShadow = true;
    const lid = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.42, 1.22), woodMat);
    lid.position.y = 1.12; lid.castShadow = true;
    const lock = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.42, 0.22), goldMat);
    lock.position.set(0, 0.92, 0.62);
    const trimL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.35, 1.26), goldMat);
    trimL.position.set(-0.68, 0.68, 0);
    const trimR = trimL.clone(); trimR.position.x = 0.68;

    g.add(base, lid, lock, trimL, trimR);
    return g;
}

function createMysteryGiftMesh(variant = 0) {
    const g = new THREE.Group();
    const palette = [
        { box: 0xec4899, ribbon: 0xfef08a },
        { box: 0x06b6d4, ribbon: 0xf8fafc },
        { box: 0x8b5cf6, ribbon: 0x4ade80 }
    ];
    const theme = palette[variant % palette.length];

    const box = new THREE.Mesh(
        new THREE.BoxGeometry(1.25, 1.25, 1.25),
        new THREE.MeshStandardMaterial({ color: theme.box, roughness: 0.4 })
    );
    box.position.y = 0.65; box.castShadow = true;

    const ribbonMat = new THREE.MeshStandardMaterial({ color: theme.ribbon, metalness: 0.35, roughness: 0.3 });
    const ribA = new THREE.Mesh(new THREE.BoxGeometry(1.31, 1.29, 0.24), ribbonMat); ribA.position.y = 0.65;
    const ribB = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.29, 1.31), ribbonMat); ribB.position.y = 0.65;
    const bow = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.08, 8, 14), ribbonMat); bow.position.y = 1.38;

    g.add(box, ribA, ribB, bow);
    return g;
}

function spawnTreasureChests(amount = 8) {
    treasureChests.forEach(item => scene.remove(item.mesh));
    treasureChests.length = 0;

    for (let i = 0; i < amount; i++) {
        const mesh = createTreasureChestMesh();
        let rx = (Math.random() - 0.5) * 170;
        let rz = (Math.random() - 0.5) * 170;
        if (Math.hypot(rx, rz) < 18) rx += 24;
        mesh.position.set(rx, getTerrainHeight(rx, rz), rz);
        mesh.rotation.y = Math.random() * Math.PI * 2;
        scene.add(mesh);
        treasureChests.push({ mesh, baseY: mesh.position.y, phase: Math.random() * Math.PI * 2 });
    }
}

function spawnMysteryGifts(amount = 14) {
    mysteryGifts.forEach(item => scene.remove(item.mesh));
    mysteryGifts.length = 0;

    for (let i = 0; i < amount; i++) {
        const mesh = createMysteryGiftMesh(i);
        let rx = (Math.random() - 0.5) * 175;
        let rz = (Math.random() - 0.5) * 175;
        if (Math.hypot(rx, rz) < 16) rz -= 22;
        mesh.position.set(rx, getTerrainHeight(rx, rz) + 0.35, rz);
        mesh.rotation.y = Math.random() * Math.PI * 2;
        scene.add(mesh);
        mysteryGifts.push({ mesh, baseY: mesh.position.y, phase: Math.random() * Math.PI * 2 });
    }
}

spawnTreasureChests(8);
spawnMysteryGifts(14);

function claimTreasureChest(index) {
    const item = treasureChests[index];
    if (!item) return;

    const goldReward = 80 + currentLevelData.level * 15;
    const scoreReward = 250 + currentLevelData.level * 50;

    playerState.gold += goldReward;
    playerState.score += scoreReward;

    spawnExplosionEffect(item.mesh.position.clone().add(new THREE.Vector3(0, 1.0, 0)), 0xfacc15, 18);
    scene.remove(item.mesh);
    treasureChests.splice(index, 1);

    playSound('win');
    updateHUD();
    showToast(`💎 Harta Karun! +${scoreReward} Poin & +${goldReward} Gold`);
    appendGameLog(`Membuka Kotak Harta Karun (+${scoreReward} Poin, +${goldReward} Gold).`);
}

function claimMysteryGift(index) {
    const item = mysteryGifts[index];
    if (!item) return;

    const baseScore = 120 + currentLevelData.level * 25;
    const roll = Math.random();
    let bonusText = '';

    if (roll < 0.45) {
        const g = 45 + currentLevelData.level * 10;
        playerState.gold += g;
        playerState.score += baseScore;
        bonusText = `+${baseScore} Poin & +${g} Gold`;
        playSound('coin');
    } else if (roll < 0.75) {
        const heal = 30;
        playerState.hp = Math.min(playerState.maxHp, playerState.hp + heal);
        playerState.score += baseScore + 40;
        bonusText = `+${baseScore + 40} Poin & +${heal} HP`;
        playSound('heal');
    } else {
        bonusMoveSpeed = Math.min(0.45, bonusMoveSpeed + 0.06);
        playerState.score += baseScore + 80;
        bonusText = `+${baseScore + 80} Poin & Boost Lari`;
        playSound('win');
    }

    spawnExplosionEffect(item.mesh.position.clone().add(new THREE.Vector3(0, 0.9, 0)), 0x38bdf8, 16);
    scene.remove(item.mesh);
    mysteryGifts.splice(index, 1);

    updateHUD();
    showToast(`🎁 Kado Misteri! ${bonusText}`);
    appendGameLog(`Membuka Kado/Kotak Misteri (${bonusText}).`);
}

const lifeCrystals = [];
function spawnCrystals(amount = 18) {
    lifeCrystals.forEach(c => scene.remove(c)); lifeCrystals.length = 0;
    const geo = new THREE.OctahedronGeometry(0.7), mat = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0x991b1b, roughness: 0.2 });
    for (let i = 0; i < amount; i++) {
        const crystal = new THREE.Mesh(geo, mat);
        const rx = (Math.random() - 0.5) * 180, rz = (Math.random() - 0.5) * 180;
        crystal.position.set(rx, getTerrainHeight(rx, rz) + 1.0, rz); scene.add(crystal); lifeCrystals.push(crystal);
    }
}
spawnCrystals(18);

const minimapCanvas = document.getElementById('minimapCanvas');
const ctxMap = minimapCanvas ? minimapCanvas.getContext('2d') : null;
function renderMinimap() {
    if (!ctxMap || !minimapCanvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2), size = minimapCanvas.width / dpr, center = size / 2, radius = center - 4, scale = size / 260;
    ctxMap.clearRect(0, 0, size, size);
    ctxMap.fillStyle = playerState.mode === 'plane' ? '#c084fc' : '#38bdf8';
    ctxMap.beginPath(); ctxMap.arc(center, center, 4.5, 0, Math.PI * 2); ctxMap.fill();
    ctxMap.fillStyle = '#ef4444';
    enemies.forEach(e => {
        const dx = (e.position.x - playerGroup.position.x) * scale, dz = (e.position.z - playerGroup.position.z) * scale;
        if (Math.hypot(dx, dz) < radius) { ctxMap.beginPath(); ctxMap.arc(center + dx, center + dz, 3, 0, Math.PI * 2); ctxMap.fill(); }
    });
    EnemyAirSystem.drawOnMinimap(ctxMap, center, center, scale, playerGroup.position);
    zonePortals.forEach(p => {
        const dx = (p.x - playerGroup.position.x) * scale, dz = (p.z - playerGroup.position.z) * scale;
        if (Math.hypot(dx, dz) < radius) {
            ctxMap.fillStyle = '#' + (p.colorHex || 0x4ade80).toString(16).padStart(6, '0');
            ctxMap.beginPath(); ctxMap.arc(center + dx, center + dz, 4, 0, Math.PI * 2); ctxMap.fill();
        }
    });
    ctxMap.fillStyle = '#f59e0b';
    treasureChests.forEach(c => {
        const dx = (c.mesh.position.x - playerGroup.position.x) * scale, dz = (c.mesh.position.z - playerGroup.position.z) * scale;
        if (Math.hypot(dx, dz) < radius) { ctxMap.beginPath(); ctxMap.rect(center + dx - 3, center + dz - 3, 6, 6); ctxMap.fill(); }
    });
    ctxMap.fillStyle = '#ec4899';
    mysteryGifts.forEach(g => {
        const dx = (g.mesh.position.x - playerGroup.position.x) * scale, dz = (g.mesh.position.z - playerGroup.position.z) * scale;
        if (Math.hypot(dx, dz) < radius) { ctxMap.beginPath(); ctxMap.arc(center + dx, center + dz, 3.2, 0, Math.PI * 2); ctxMap.fill(); }
    });
    if (currentBoss && currentBoss.userData.hp > 0) {
        const dx = (currentBoss.position.x - playerGroup.position.x) * scale, dz = (currentBoss.position.z - playerGroup.position.z) * scale;
        ctxMap.fillStyle = '#facc15'; ctxMap.beginPath(); ctxMap.arc(center + dx, center + dz, 5.5, 0, Math.PI * 2); ctxMap.fill();
    }
}

function enemyShoot(enemy, isBoss = false) {
    const bullet = new THREE.Mesh(
        new THREE.SphereGeometry(isBoss ? 0.44 : 0.28, 8, 8),
        new THREE.MeshBasicMaterial({ color: isBoss ? 0xfacc15 : 0xef4444 })
    );
    const originPos = enemy.position.clone().add(new THREE.Vector3(0, isBoss ? 2.6 : 1.5, 0));
    const targetPos = playerGroup.position.clone().add(new THREE.Vector3(0, 1.65, 0));
    const dir = new THREE.Vector3().subVectors(targetPos, originPos).normalize();
    bullet.position.copy(originPos);
    bullet.userData = { dir, life: 110, dmg: isBoss ? enemy.userData.dmg : 10, isBoss };
    scene.add(bullet); enemyBullets.push(bullet);
}

function reducePlayerHp(amount) {
    if (playerState.isGameOver || playerState.isVictory) return;
    const now = performance.now();
    if (now < playerState.invulnUntil) return;
    playerState.invulnUntil = now + 350;

    const finalDmg = playerState.mode === 'plane' ? Math.max(2, Math.round(amount * 0.55)) : amount;
    playerState.hp -= finalDmg;
    if (playerState.hp <= 0) {
        playerState.hp = 0; playerState.isGameOver = true; resetJoystick();
        document.getElementById('gameOverScreen').style.display = 'flex'; playSound('hit');
    } else { playSound('hit'); showToast(`Terkena Serangan! (-${finalDmg} HP)`); }
    updateHUD();
}

function checkLevelVictory() {
    if (playerState.isVictory || playerState.isGameOver) return;
    if (activeZoneId !== 'field') return;
    if (enemies.length > 0 || (currentBoss && currentBoss.userData.hp > 0)) return;
    playerState.isVictory = true; playerState.isPaused = true; resetJoystick();
    const bonus = 150 + currentLevelData.level * 75;
    const scoreBonus = 300 + currentLevelData.level * 100;
    playerState.gold += bonus; playerState.score += scoreBonus; updateHUD(); playSound('win');
    document.getElementById('victorySubtitle').innerText = `${currentLevelData.boss.name} & semua musuh berhasil dikalahkan!`;
    document.getElementById('victoryBonus').innerText = `Bonus +${bonus} Gold & +${scoreBonus} Poin`;
    document.getElementById('victoryScreen').style.display = 'flex';
    appendGameLog(`MENANG! ${currentLevelData.boss.name} tumbang (+${bonus} Gold, +${scoreBonus} Poin).`);
}

function advanceToNextLevel() {
    document.getElementById('victoryScreen').style.display = 'none';
    const nextLevel = currentLevelData.level < gameLevels.length ? currentLevelData.level + 1 : 1;
    playerState.isVictory = false; playerGroup.position.set(0, 0, 0); selectLevel(nextLevel);
}

const ROBLOX_CATALOG = {
    weapon: [
        { id: 'pistol', name: 'Pistol Standard', tier: 'Common', icon: '🔫', cost: 0, dmg: 30, type: 'bullet', desc: 'Akurat & ringan untuk pemula.' },
        { id: 'smg', name: 'Neon SMG', tier: 'Rare', icon: '⚡', cost: 110, dmg: 45, type: 'bullet', desc: 'Tembakan cepat gaya arcade.' },
        { id: 'shotgun', name: 'Shotgun Sebar', tier: 'Rare', icon: '💥', cost: 140, dmg: 42, type: 'shotgun', desc: '3 proyektil menyebar jarak dekat.' },
        { id: 'grenade', name: 'Bom Granat', tier: 'Epic', icon: '💣', cost: 300, dmg: 180, type: 'bomb', desc: 'Ledakan area luas ke musuh & raja.' },
        { id: 'plasma', name: 'Plasma Blaster', tier: 'Legendary', icon: '🔮', cost: 520, dmg: 115, type: 'shotgun', desc: 'Energi tinggi + sebaran 3 arah.' }
    ],
    shop: [
        { id: 'medkit', name: 'Medkit Instan', tier: 'Common', icon: '🩺', cost: 45, heal: 45, desc: 'Pulihkan +45 HP.' },
        { id: 'bandage', name: 'Perban Cepat', tier: 'Common', icon: '🩹', cost: 25, heal: 25, desc: 'Pulihkan +25 HP.' },
        { id: 'soda', name: 'Energi Soda', tier: 'Common', icon: '🥤', cost: 40, speedBonus: 0.05, desc: 'Boost kecepatan lari.' },
        { id: 'shield_pot', name: 'Potion Tameng', tier: 'Rare', icon: '🧪', cost: 95, heal: 70, desc: 'Pulihkan +70 HP.' },
        { id: 'maxhp', name: 'Heart Booster', tier: 'Rare', icon: '❤️', cost: 160, maxHpBonus: 25, desc: 'Max HP +25 & heal penuh.' },
        { id: 'speed_boost', name: 'Hyper Sneakers', tier: 'Epic', icon: '👟', cost: 220, speedBonus: 0.14, desc: 'Kecepatan lari naik.' },
        { id: 'shiba_treat', name: 'Shiba Treat', tier: 'Legendary', icon: '🦴', cost: 120, petHeal: true, desc: 'Panggil Shiba & +30 HP.' },
        { id: 'pizza_gold', name: 'Pizza Emas', tier: 'Rare', icon: '🍕', cost: 85, heal: 60, desc: 'Pulihkan +60 HP.' },
        { id: 'coffee_turbo', name: 'Kopi Turbo', tier: 'Common', icon: '☕', cost: 55, speedBonus: 0.07, desc: 'Lari lebih gesit.' },
        { id: 'armor_vest', name: 'Rompi Baja', tier: 'Epic', icon: '🦺', cost: 210, maxHpBonus: 35, desc: 'Max HP +35.' },
        { id: 'magnet_ring', name: 'Cincin Magnet', tier: 'Rare', icon: '💍', cost: 130, goldBonus: 40, desc: 'Bonus +40 Gold.' },
        { id: 'elixir_life', name: 'Elixir Kehidupan', tier: 'Epic', icon: '🏺', cost: 240, fullHeal: true, desc: 'HP penuh 100%.' },
        { id: 'jet_boots', name: 'Sepatu Jet', tier: 'Legendary', icon: '🥾', cost: 340, speedBonus: 0.2, desc: 'Kecepatan super.' },
        { id: 'dragon_fruit', name: 'Buah Naga', tier: 'Epic', icon: '🐉', cost: 190, maxHpBonus: 20, desc: 'Max HP +20 & +50 HP.' },
        { id: 'royal_crown', name: 'Mahkota Raja', tier: 'Legendary', icon: '👑', cost: 450, maxHpBonus: 60, desc: 'Max HP +60 & heal penuh.' }
    ],
    house: [
        { id: 'house_classic', name: 'Cottage Kayu', tier: 'Common', icon: '🏡', cost: 60, desc: 'Rumah klasik atap merah & cerobong.' },
        { id: 'house_modern', name: 'Villa Modern', tier: 'Rare', icon: '🏢', cost: 150, desc: 'Hunian putih minimalis balkon kaca.' },
        { id: 'fort_stone', name: 'Benteng Batu', tier: 'Epic', icon: '🏰', cost: 200, desc: 'Dinding pertahanan & menara sudut.' },
        { id: 'cyber_tower', name: 'Cyber Spire', tier: 'Legendary', icon: '🗼', cost: 360, desc: 'Menara neon bersusun & antena.' },
        { id: 'watch_tower', name: 'Menara Pantau', tier: 'Common', icon: '🗼', cost: 90, desc: 'Pos pengawas tinggi berdek.' },
        { id: 'tavern', name: 'Kedai Petualang', tier: 'Common', icon: '🍺', cost: 110, desc: 'Kedai kayu dengan papan & lampu.' },
        { id: 'blacksmith', name: 'Bengkel Besi', tier: 'Rare', icon: '⚒️', cost: 165, desc: 'Bengkel dengan tungku & cerobong.' },
        { id: 'bunker', name: 'Bunker Baja', tier: 'Epic', icon: '🛡️', cost: 230, desc: 'Kubah baja tebal & kawat radar.' },
        { id: 'dojo', name: 'Dojo Samurai', tier: 'Rare', icon: '⛩️', cost: 185, desc: 'Gerbang torii & atap melengkung.' },
        { id: 'lighthouse', name: 'Mercusuar', tier: 'Epic', icon: '🚨', cost: 260, desc: 'Menara belang & lentera berputar.' },
        { id: 'pagoda', name: 'Pagoda 3 Lantai', tier: 'Epic', icon: '🏯', cost: 290, desc: 'Bangunan bertingkat 3 atap.' },
        { id: 'observatory', name: 'Observatorium', tier: 'Legendary', icon: '🔭', cost: 380, desc: 'Kubah riset langit & teleskop.' },
        { id: 'crystal_hall', name: 'Aula Kristal', tier: 'Legendary', icon: '💎', cost: 420, desc: 'Pilar kristal & kubah berkilau.' },
        { id: 'arena_gate', name: 'Gerbang Arena', tier: 'Rare', icon: '🚪', cost: 140, desc: 'Gapura megah dua pilar.' },
        { id: 'royal_castle', name: 'Istana Mega', tier: 'Legendary', icon: '👑', cost: 550, desc: 'Istana 4 menara & bendera emas.' }
    ],
    farm: [
        { id: 'farm_padi', name: 'Sawah Padi', tier: 'Common', icon: '🌾', cost: 30, desc: 'Petak sawah hijau & pagar kayu.' },
        { id: 'farm_apple', name: 'Kebun Apel', tier: 'Rare', icon: '🍎', cost: 50, desc: 'Pohon buah merah & keranjang.' },
        { id: 'greenhouse', name: 'Rumah Kaca', tier: 'Epic', icon: '🌿', cost: 130, desc: 'Kubah kaca & bedeng tanaman.' },
        { id: 'solar_garden', name: 'Taman Surya', tier: 'Legendary', icon: '☀️', cost: 240, desc: 'Panel surya & kincir angin mini.' },
        { id: 'corn_field', name: 'Ladang Jagung', tier: 'Common', icon: '🌽', cost: 35, desc: 'Barisan jagung kuning tinggi.' },
        { id: 'carrot_plot', name: 'Kebun Wortel', tier: 'Common', icon: '🥕', cost: 35, desc: 'Bedeng wortel oranye berdaun.' },
        { id: 'berry_bush', name: 'Semak Berry', tier: 'Common', icon: '🫐', cost: 45, desc: 'Semak biru & peti panen.' },
        { id: 'pumpkin_patch', name: 'Kebun Labu', tier: 'Rare', icon: '🎃', cost: 65, desc: 'Labu oranye raksasa & jerami.' },
        { id: 'bamboo_grove', name: 'Rumpun Bambu', tier: 'Rare', icon: '🎍', cost: 80, desc: 'Bambu hijau tinggi & batu pijakan.' },
        { id: 'flower_bed', name: 'Taman Bunga', tier: 'Common', icon: '🌷', cost: 55, desc: 'Hamparan bunga merah/kuning/ungu.' },
        { id: 'orchid_dome', name: 'Kebun Anggrek', tier: 'Rare', icon: '🌸', cost: 95, desc: 'Pergola & bunga anggrek ungu.' },
        { id: 'mushroom_ring', name: 'Lingkar Jamur', tier: 'Epic', icon: '🍄', cost: 120, desc: 'Jamur merah-putih melingkar.' },
        { id: 'bonsai_shrine', name: 'Bonsai Suci', tier: 'Epic', icon: '🌳', cost: 160, desc: 'Bonsai di atas batu & lentera.' },
        { id: 'oasis_pond', name: 'Kolam Oasis', tier: 'Epic', icon: '💧', cost: 195, desc: 'Kolam biru, sumur timba & palem.' },
        { id: 'eden_tree', name: 'Pohon Eden', tier: 'Legendary', icon: '✨', cost: 320, desc: 'Pohon emas, pagar & cincin cahaya.' }
    ]
};

function addFencePerimeter(group, halfX, halfZ, mat = MAT_WOOD) {
    const postGeo = new THREE.BoxGeometry(0.28, 1.15, 0.28);
    const railGeoX = new THREE.BoxGeometry(halfX * 2, 0.16, 0.14);
    const railGeoZ = new THREE.BoxGeometry(0.14, 0.16, halfZ * 2);

    const railBack = new THREE.Mesh(railGeoX, mat); railBack.position.set(0, 0.72, -halfZ);
    const railLeft = new THREE.Mesh(railGeoZ, mat); railLeft.position.set(-halfX, 0.72, 0);
    const railRight = new THREE.Mesh(railGeoZ, mat); railRight.position.set(halfX, 0.72, 0);
    group.add(railBack, railLeft, railRight);

    const step = 1.6;
    for (let x = -halfX; x <= halfX + 0.01; x += step) {
        const pBack = new THREE.Mesh(postGeo, mat); pBack.position.set(x, 0.58, -halfZ); group.add(pBack);
        if (Math.abs(x) > 1.2) {
            const pFront = new THREE.Mesh(postGeo, mat); pFront.position.set(x, 0.58, halfZ); group.add(pFront);
        }
    }
    for (let z = -halfZ; z <= halfZ + 0.01; z += step) {
        const pL = new THREE.Mesh(postGeo, mat); pL.position.set(-halfX, 0.58, z);
        const pR = new THREE.Mesh(postGeo, mat); pR.position.set(halfX, 0.58, z);
        group.add(pL, pR);
    }
}

function addWindowsRow(group, y, z, xs, mat = MAT_WINDOW_GLOW) {
    xs.forEach(x => {
        const frame = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.05, 0.18), MAT_WOOD);
        frame.position.set(x, y, z);
        const pane = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.82, 0.22), mat);
        pane.position.set(x, y, z + 0.02);
        group.add(frame, pane);
    });
}

function addHarvestBasket(group, x, z) {
    const basket = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.45, 0.65, 10), MAT_WOOD);
    basket.position.set(x, 0.34, z); group.add(basket);
    const colors = [0xef4444, 0xfacc15, 0x22c55e, 0xa855f7];
    for (let i = 0; i < 6; i++) {
        const veg = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), new THREE.MeshStandardMaterial({ color: colors[i % colors.length] }));
        const a = (i / 6) * Math.PI * 2;
        veg.position.set(x + Math.cos(a) * 0.25, 0.68, z + Math.sin(a) * 0.25);
        group.add(veg);
    }
}

function createHouseModel3D(type) {
    const obj = new THREE.Group();
    let colliderRadius = 3.2;
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.35, 6.2), MAT_STONE); plinth.position.y = 0.17; plinth.receiveShadow = true; obj.add(plinth);

    if (type === 'house_classic') {
        const wall = new THREE.Mesh(new THREE.BoxGeometry(5.2, 3.2, 4.6), MAT_BRICK_RED); wall.position.y = 1.9; wall.castShadow = true; obj.add(wall);
        const roof = new THREE.Mesh(new THREE.ConeGeometry(4.4, 2.5, 4), MAT_ROOF_RED); roof.position.y = 4.75; roof.rotation.y = Math.PI / 4; obj.add(roof);
        const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.8, 2.2, 0.8), MAT_STONE); chimney.position.set(1.6, 5.1, -1.0); obj.add(chimney);
        const door = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.0, 0.25), MAT_WOOD); door.position.set(0, 1.3, 2.34); obj.add(door);
        addWindowsRow(obj, 2.1, 2.32, [-1.7, 1.7]);
    } else if (type === 'house_modern') {
        const base = new THREE.Mesh(new THREE.BoxGeometry(6.8, 2.8, 5.2), new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 })); base.position.y = 1.7; base.castShadow = true; obj.add(base);
        const top = new THREE.Mesh(new THREE.BoxGeometry(4.6, 2.4, 4.0), new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5 })); top.position.set(-0.9, 4.3, -0.3); obj.add(top);
        const glass = new THREE.Mesh(new THREE.BoxGeometry(4.8, 1.25, 0.22), MAT_GLASS); glass.position.set(0.8, 1.8, 2.58); obj.add(glass);
        addWindowsRow(obj, 4.3, 1.72, [-1.8, 0.0], MAT_GLASS);
    } else if (type === 'fort_stone') {
        const wall = new THREE.Mesh(new THREE.BoxGeometry(8.5, 3.6, 7.5), MAT_STONE); wall.position.y = 2.0; wall.castShadow = true; obj.add(wall);
        [[-4.2, -3.7], [4.2, -3.7], [-4.2, 3.7], [4.2, 3.7]].forEach(([tx, tz]) => {
            const tower = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.4, 6.2, 8), MAT_STONE); tower.position.set(tx, 3.3, tz); obj.add(tower);
            const cap = new THREE.Mesh(new THREE.ConeGeometry(1.6, 1.4, 8), MAT_ROOF_BLUE); cap.position.set(tx, 7.1, tz); obj.add(cap);
        });
        colliderRadius = 4.6;
    } else if (type === 'cyber_tower') {
        const s1 = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 3.0, 6.5, 6), new THREE.MeshStandardMaterial({ color: 0x1e1b4b, metalness: 0.65, roughness: 0.25 })); s1.position.y = 3.5; obj.add(s1);
        const ring = new THREE.Mesh(new THREE.TorusGeometry(2.9, 0.22, 8, 20), new THREE.MeshBasicMaterial({ color: 0x22d3ee })); ring.rotation.x = Math.PI / 2; ring.position.y = 6.8; obj.add(ring);
        const s2 = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 1.5, 6.0, 6), new THREE.MeshStandardMaterial({ color: 0x818cf8, metalness: 0.5 })); s2.position.y = 9.8; obj.add(s2);
        animatedProps.push({ mesh: ring, axis: 'z', speed: 0.035 });
        colliderRadius = 3.6;
    } else if (type === 'watch_tower') {
        const legGeo = new THREE.BoxGeometry(0.45, 6.5, 0.45);
        [[-1.6, -1.6], [1.6, -1.6], [-1.6, 1.6], [1.6, 1.6]].forEach(([lx, lz]) => { const l = new THREE.Mesh(legGeo, MAT_WOOD); l.position.set(lx, 3.4, lz); obj.add(l); });
        const cabin = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.2, 4.4), MAT_WOOD); cabin.position.y = 7.6; obj.add(cabin);
        const roof = new THREE.Mesh(new THREE.ConeGeometry(3.6, 2.0, 4), MAT_ROOF_RED); roof.position.y = 9.6; roof.rotation.y = Math.PI / 4; obj.add(roof);
        addWindowsRow(obj, 7.6, 2.22, [-1.1, 1.1]);
    } else if (type === 'tavern') {
        const hall = new THREE.Mesh(new THREE.BoxGeometry(6.6, 3.4, 5.4), MAT_WOOD); hall.position.y = 1.9; obj.add(hall);
        const roof = new THREE.Mesh(new THREE.CylinderGeometry(3.3, 3.3, 6.8, 3), MAT_ROOF_RED); roof.rotation.z = Math.PI / 2; roof.rotation.y = Math.PI / 2; roof.position.y = 4.7; obj.add(roof);
        const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 1.1, 8), new THREE.MeshStandardMaterial({ color: 0xfbbf24 })); mug.position.set(0, 4.7, 3.1); obj.add(mug);
        addWindowsRow(obj, 2.1, 2.72, [-2.0, 2.0]);
    } else if (type === 'blacksmith') {
        const shop = new THREE.Mesh(new THREE.BoxGeometry(5.6, 3.0, 4.8), MAT_STONE); shop.position.y = 1.7; obj.add(shop);
        const anvil = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.7, 0.7), new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.85 })); anvil.position.set(0, 0.65, 3.3); obj.add(anvil);
        const glow = new THREE.Mesh(new THREE.SphereGeometry(0.65, 8, 8), new THREE.MeshBasicMaterial({ color: 0xf97316 })); glow.position.set(2.2, 2.3, 2.5); obj.add(glow);
    } else if (type === 'bunker') {
        const dome = new THREE.Mesh(new THREE.SphereGeometry(4.0, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x3f6212, metalness: 0.45, roughness: 0.7 })); dome.position.y = 0.25; obj.add(dome);
        const slit = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.6, 0.5), new THREE.MeshBasicMaterial({ color: 0xef4444 })); slit.position.set(0, 1.4, 3.8); obj.add(slit);
    } else if (type === 'dojo') {
        const plat = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.6, 6.2), new THREE.MeshStandardMaterial({ color: 0xf8fafc })); plat.position.y = 0.5; obj.add(plat);
        const roof = new THREE.Mesh(new THREE.ConeGeometry(5.8, 2.8, 4), new THREE.MeshStandardMaterial({ color: 0x1e293b })); roof.position.y = 4.8; roof.rotation.y = Math.PI / 4; obj.add(roof);
        const gate = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.45, 0.5), MAT_ROOF_RED); gate.position.set(0, 4.3, 3.4); obj.add(gate);
    } else if (type === 'lighthouse') {
        const base = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 2.6, 11, 12), new THREE.MeshStandardMaterial({ color: 0xf8fafc })); base.position.y = 5.6; obj.add(base);
        const stripe = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 2.05, 2.4, 12), MAT_ROOF_RED); stripe.position.y = 6.3; obj.add(stripe);
        const lamp = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 1.6, 8), MAT_WINDOW_GLOW); lamp.position.y = 11.7; obj.add(lamp);
        animatedProps.push({ mesh: lamp, axis: 'y', speed: 0.05 });
    } else if (type === 'pagoda') {
        [0, 2.6, 5.2].forEach((y, idx) => {
            const w = 6.2 - idx * 1.4;
            const tier = new THREE.Mesh(new THREE.BoxGeometry(w, 1.5, w), new THREE.MeshStandardMaterial({ color: 0xfef3c7 })); tier.position.y = y + 1.0; obj.add(tier);
            const roof = new THREE.Mesh(new THREE.ConeGeometry(w * 0.78, 1.4, 4), MAT_ROOF_RED); roof.position.y = y + 2.35; roof.rotation.y = Math.PI / 4; obj.add(roof);
        });
    } else if (type === 'observatory') {
        const cyl = new THREE.Mesh(new THREE.CylinderGeometry(3.5, 3.8, 4.2, 16), MAT_STONE); cyl.position.y = 2.3; obj.add(cyl);
        const dome = new THREE.Mesh(new THREE.SphereGeometry(3.55, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2), MAT_ROOF_BLUE); dome.position.y = 4.4; obj.add(dome);
        const scope = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 4.2, 8), new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.7 })); scope.rotation.x = Math.PI / 3; scope.position.set(0, 7.4, 1.6); obj.add(scope);
    } else if (type === 'crystal_hall') {
        const floor = new THREE.Mesh(new THREE.CylinderGeometry(4.8, 5.2, 0.6, 6), MAT_STONE); floor.position.y = 0.4; obj.add(floor);
        for (let i = 0; i < 6; i++) {
            const a = (i / 6) * Math.PI * 2;
            const shard = new THREE.Mesh(new THREE.ConeGeometry(0.75, 5.8, 5), new THREE.MeshStandardMaterial({ color: 0xe879f9, emissive: 0x701a75, emissiveIntensity: 0.5, metalness: 0.4 }));
            shard.position.set(Math.cos(a) * 3.5, 3.3, Math.sin(a) * 3.5); obj.add(shard);
        }
    } else if (type === 'arena_gate') {
        const pL = new THREE.Mesh(new THREE.BoxGeometry(1.5, 6.2, 1.6), MAT_STONE); pL.position.set(-3.4, 3.2, 0);
        const pR = pL.clone(); pR.position.x = 3.4;
        const arch = new THREE.Mesh(new THREE.BoxGeometry(8.8, 1.4, 1.8), new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.4 })); arch.position.y = 6.7;
        obj.add(pL, pR, arch);
    } else {
        const keep = new THREE.Mesh(new THREE.BoxGeometry(7.2, 5.6, 6.4), MAT_STONE); keep.position.y = 3.0; obj.add(keep);
        addWindowsRow(obj, 3.6, 3.22, [-2.0, 0, 2.0]);
        [[-4.2, -3.6], [4.2, -3.6], [-4.2, 3.6], [4.2, 3.6]].forEach(([tx, tz]) => {
            const t = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.5, 9.2, 10), MAT_STONE); t.position.set(tx, 4.7, tz); obj.add(t);
            const cap = new THREE.Mesh(new THREE.ConeGeometry(1.7, 2.8, 10), MAT_ROOF_BLUE); cap.position.set(tx, 10.7, tz); obj.add(cap);
        });
        colliderRadius = 5.2;
    }

    return { obj, colliderRadius };
}

function createFarmModel3D(type) {
    const obj = new THREE.Group();
    const soilMat = new THREE.MeshStandardMaterial({ map: makePatternTexture(0x5c2d16, 0x3b1b0c, 'wood', 3, 3), roughness: 0.95 });
    const plot = new THREE.Mesh(new THREE.BoxGeometry(8.0, 0.28, 8.0), soilMat); plot.position.y = 0.14; plot.receiveShadow = true; obj.add(plot);
    addFencePerimeter(obj, 4.2, 4.2, MAT_WOOD);

    if (type === 'farm_padi') {
        for (let r = -2.4; r <= 2.4; r += 1.2) {
            const row = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.9, 0.52), new THREE.MeshStandardMaterial({ color: 0x84cc16, roughness: 0.8 })); row.position.set(0, 0.6, r); obj.add(row);
        }
        addHarvestBasket(obj, 3.2, 2.8);
    } else if (type === 'farm_apple') {
        [[-1.8, -1.5], [1.8, 1.5]].forEach(([tx, tz]) => {
            const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.48, 2.6, 7), MAT_WOOD); trunk.position.set(tx, 1.3, tz); obj.add(trunk);
            const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(2.0), new THREE.MeshStandardMaterial({ color: 0x16a34a })); crown.position.set(tx, 3.2, tz); obj.add(crown);
            for (let i = 0; i < 4; i++) {
                const apple = new THREE.Mesh(new THREE.SphereGeometry(0.24, 6, 6), new THREE.MeshStandardMaterial({ color: 0xef4444 }));
                apple.position.set(tx + Math.cos(i * 1.6) * 1.3, 2.7 + (i % 2) * 0.6, tz + Math.sin(i * 1.6) * 1.3); obj.add(apple);
            }
        });
        addHarvestBasket(obj, 2.5, -2.2);
    } else if (type === 'greenhouse') {
        const dome = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.4, 5.6, 12, 1, false, 0, Math.PI), MAT_GLASS);
        dome.rotation.z = Math.PI / 2; dome.rotation.y = Math.PI / 2; dome.position.y = 0.3; obj.add(dome);
        for (let x = -1.8; x <= 1.8; x += 1.8) {
            const plant = new THREE.Mesh(new THREE.ConeGeometry(0.75, 1.6, 6), new THREE.MeshStandardMaterial({ color: 0x22c55e })); plant.position.set(x, 1.0, 0); obj.add(plant);
        }
    } else if (type === 'solar_garden') {
        [-1.8, 1.8].forEach(px => {
            const panel = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.14, 1.8), new THREE.MeshStandardMaterial({ color: 0x1d4ed8, metalness: 0.75 }));
            panel.rotation.x = -0.5; panel.position.set(px, 1.5, -1.2); obj.add(panel);
        });
        const rotor = new THREE.Group(); rotor.position.set(0, 3.6, 1.8);
        for (let i = 0; i < 3; i++) {
            const blade = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.2, 0.08), new THREE.MeshStandardMaterial({ color: 0xf8fafc }));
            blade.rotation.z = (i * Math.PI * 2) / 3; blade.position.set(Math.cos(blade.rotation.z + Math.PI / 2) * 1.0, Math.sin(blade.rotation.z + Math.PI / 2) * 1.0, 0); rotor.add(blade);
        }
        const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.28, 3.6, 6), new THREE.MeshStandardMaterial({ color: 0xe2e8f0 })); mast.position.set(0, 1.8, 1.8); obj.add(mast, rotor);
        animatedProps.push({ mesh: rotor, axis: 'z', speed: 0.04 });
    } else if (type === 'corn_field') {
        for (let x = -2.8; x <= 2.8; x += 1.4) for (let z = -2.6; z <= 2.6; z += 1.3) {
            const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, 2.2, 5), new THREE.MeshStandardMaterial({ color: 0x4d7c0f })); stalk.position.set(x, 1.2, z); obj.add(stalk);
            const cob = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.48, 0.24), new THREE.MeshStandardMaterial({ color: 0xfacc15 })); cob.position.set(x + 0.15, 1.45, z); obj.add(cob);
        }
    } else if (type === 'carrot_plot') {
        for (let r = -2.2; r <= 2.2; r += 1.1) for (let c = -2.4; c <= 2.4; c += 1.2) {
            const top = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.7, 5), new THREE.MeshStandardMaterial({ color: 0x22c55e })); top.position.set(c, 0.55, r); obj.add(top);
            const tip = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.35, 5), new THREE.MeshStandardMaterial({ color: 0xf97316 })); tip.rotation.x = Math.PI; tip.position.set(c, 0.22, r); obj.add(tip);
        }
    } else if (type === 'berry_bush') {
        for (let i = 0; i < 6; i++) {
            const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.95), new THREE.MeshStandardMaterial({ color: 0x15803d }));
            bush.position.set((i % 3 - 1) * 2.2, 0.9, (Math.floor(i / 3) - 0.5) * 3.2); obj.add(bush);
            const berry = new THREE.Mesh(new THREE.SphereGeometry(0.22, 6, 6), new THREE.MeshStandardMaterial({ color: 0x3b82f6 })); berry.position.set(bush.position.x + 0.4, 1.2, bush.position.z + 0.5); obj.add(berry);
        }
    } else if (type === 'pumpkin_patch') {
        for (let i = 0; i < 7; i++) {
            const p = new THREE.Mesh(new THREE.SphereGeometry(0.65 + (i % 3) * 0.25, 10, 8), new THREE.MeshStandardMaterial({ color: 0xea580c }));
            p.scale.y = 0.75; p.position.set((i - 3) * 1.05, 0.55, Math.sin(i * 1.7) * 2.1); obj.add(p);
        }
    } else if (type === 'bamboo_grove') {
        for (let i = 0; i < 10; i++) {
            const h = 4.2 + (i % 4) * 1.2;
            const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, h, 6), new THREE.MeshStandardMaterial({ color: 0x65a30d }));
            stalk.position.set((Math.random() - 0.5) * 5.8, h / 2, (Math.random() - 0.5) * 5.8); obj.add(stalk);
        }
    } else if (type === 'flower_bed') {
        const pal = [0xf43f5e, 0xfacc15, 0xc084fc, 0x38bdf8];
        for (let x = -2.8; x <= 2.8; x += 1.4) for (let z = -2.6; z <= 2.6; z += 1.3) {
            const f = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.65, 6), new THREE.MeshStandardMaterial({ color: pal[Math.abs(Math.round(x + z)) % pal.length] }));
            f.position.set(x, 0.55, z); obj.add(f);
        }
    } else if (type === 'orchid_dome') {
        const arch = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.16, 6, 16, Math.PI), MAT_WOOD); arch.position.y = 0.3; obj.add(arch);
        [-1.6, 0, 1.6].forEach(x => {
            const flower = new THREE.Mesh(new THREE.OctahedronGeometry(0.65), new THREE.MeshStandardMaterial({ color: 0xe879f9 })); flower.position.set(x, 1.2, 0); obj.add(flower);
        });
    } else if (type === 'mushroom_ring') {
        for (let i = 0; i < 8; i++) {
            const a = (i / 8) * Math.PI * 2, x = Math.cos(a) * 2.5, z = Math.sin(a) * 2.5;
            const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.85, 6), new THREE.MeshStandardMaterial({ color: 0xfef3c7 })); stem.position.set(x, 0.55, z);
            const cap = new THREE.Mesh(new THREE.SphereGeometry(0.62, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xef4444 })); cap.position.set(x, 0.9, z);
            obj.add(stem, cap);
        }
    } else if (type === 'bonsai_shrine') {
        const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(1.4), MAT_STONE); rock.position.y = 0.9; obj.add(rock);
        const crown = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.65, 2.2), new THREE.MeshStandardMaterial({ color: 0x15803d })); crown.position.y = 2.6; obj.add(crown);
        const lantern = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.9, 0.55), MAT_WINDOW_GLOW); lantern.position.set(2.2, 0.6, 1.8); obj.add(lantern);
    } else if (type === 'oasis_pond') {
        const water = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 2.5, 0.22, 16), new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.1 })); water.position.y = 0.25; obj.add(water);
        const well = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.8, 1.0, 10), MAT_STONE); well.position.set(2.5, 0.6, -2.0); obj.add(well);
        const palm = new THREE.Mesh(new THREE.ConeGeometry(1.6, 2.8, 5), new THREE.MeshStandardMaterial({ color: 0x16a34a })); palm.position.set(-2.4, 3.4, -1.8); obj.add(palm);
    } else {
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.85, 3.2, 8), MAT_WOOD); trunk.position.y = 1.6; obj.add(trunk);
        const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(2.9), new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xca8a04, emissiveIntensity: 0.35 })); crown.position.y = 4.6; obj.add(crown);
        const halo = new THREE.Mesh(new THREE.TorusGeometry(3.4, 0.12, 8, 24), new THREE.MeshBasicMaterial({ color: 0xfef08a })); halo.rotation.x = Math.PI / 2; halo.position.y = 4.6; obj.add(halo);
        animatedProps.push({ mesh: halo, axis: 'z', speed: 0.03 });
    }

    return { obj, colliderRadius: 0 };
}

function toggleMissionBanner(show) {
    playSound('coin');
    const banner = document.getElementById('missionBanner'), btnShow = document.getElementById('btnShowMission');
    if (banner) banner.style.display = show ? 'flex' : 'none';
    if (btnShow) btnShow.style.display = show ? 'none' : 'flex';
}

function switchCatalogTab(tab) {
    activeCatalogTab = tab;
    document.querySelectorAll('.catalog-tab').forEach(btn => btn.classList.toggle('active', btn.dataset.tab === tab));
    const titles = { weapon: 'Roblox Catalog — Senjata', shop: 'Roblox Shop — 15 Gear & Potion', house: 'Roblox Builder — 15 Bangunan', farm: 'Roblox Builder — 15 Kebun & Taman' };
    const titleEl = document.getElementById('modalTitle');
    if (titleEl) titleEl.innerText = titles[tab] || 'Toko & Pembangunan';
    renderCatalogItems();
}

function renderCatalogItems() {
    const box = document.getElementById('buildOptionsContainer'), searchEl = document.getElementById('catalogSearch'), goldEl = document.getElementById('modalGold');
    if (!box) return;
    if (goldEl) goldEl.innerText = playerState.gold;
    const q = (searchEl ? searchEl.value : '').trim().toLowerCase();
    const list = (ROBLOX_CATALOG[activeCatalogTab] || []).filter(item => !q || item.name.toLowerCase().includes(q) || item.desc.toLowerCase().includes(q));
    if (!list.length) { box.innerHTML = '<div class="text-white-50 small py-4">Item tidak ditemukan.</div>'; return; }
    box.innerHTML = list.map(item => {
        const tierClass = item.tier.toLowerCase();
        const statText = item.dmg ? `DMG ${item.dmg}` : (item.fullHeal ? 'Full HP' : (item.heal ? `+${item.heal} HP` : (item.maxHpBonus ? `+${item.maxHpBonus} Max HP` : (item.goldBonus ? `+${item.goldBonus} Gold` : (item.speedBonus ? 'Speed +' : '3D Prop')))));
        return `<button type="button" class="roblox-item-card ${tierClass}" onclick="handleCatalogAction('${activeCatalogTab}', '${item.id}')"><div><div class="d-flex justify-content-between align-items-center mb-1"><span class="fs-4">${item.icon}</span><span class="roblox-badge">${item.tier}</span></div><div class="fw-bold">${item.name}</div><div class="roblox-meta">${item.desc}</div></div><div class="d-flex justify-content-between align-items-center pt-1 border-top border-secondary"><span class="roblox-meta">${statText}</span><span class="roblox-price">${item.cost === 0 ? 'GRATIS' : item.cost + ' Gold'}</span></div></button>`;
    }).join('');
}

function handleCatalogAction(tab, id) {
    const item = (ROBLOX_CATALOG[tab] || []).find(i => i.id === id);
    if (!item) return;
    if (playerState.gold < item.cost) { playSound('hit'); showToast('Gold tidak cukup!'); return; }
    playerState.gold -= item.cost;
    if (tab === 'weapon') {
        playerState.currentWeapon = item.name; playerState.weaponDmg = item.dmg; playerState.weaponType = item.type;
        const hudWeapon = document.getElementById('hudWeapon'); if (hudWeapon) hudWeapon.innerText = item.name.split(' ')[0];
        playSound('shoot'); showToast(`Equip ${item.name}!`);
    } else if (tab === 'shop') {
        if (item.fullHeal) playerState.hp = playerState.maxHp;
        if (item.heal) playerState.hp = Math.min(playerState.maxHp, playerState.hp + item.heal);
        if (item.maxHpBonus) { playerState.maxHp += item.maxHpBonus; playerState.hp = playerState.maxHp; }
        if (item.speedBonus) bonusMoveSpeed = Math.min(0.45, bonusMoveSpeed + item.speedBonus);
        if (item.goldBonus) playerState.gold += item.goldBonus;
        if (item.petHeal) { playerState.hp = Math.min(playerState.maxHp, playerState.hp + 30); callPet(); }
        playSound('heal'); showToast(`Memakai ${item.name}!`);
    } else {
        buildSelectedObject(item.id, 0, true); playSound('buy');
    }
    updateHUD();
    appendGameLog(`Membeli ${item.name} (${item.cost} Gold).`, `INSERT INTO player_inventory (item_id, cost) VALUES ('${item.id}', ${item.cost});`);
    closeBuildModal();
}

function openBuildMenu(category = 'weapon') {
    resetJoystick(); playerState.isPaused = true;
    const searchEl = document.getElementById('catalogSearch'); if (searchEl) searchEl.value = '';
    const modal = document.getElementById('buildModal'); if (modal) modal.style.display = 'flex';
    switchCatalogTab(category);
}

function closeBuildModal() { const modal = document.getElementById('buildModal'); if (modal) modal.style.display = 'none'; playerState.isPaused = false; }
function toggleSqlModal() { resetJoystick(); const m = document.getElementById('sqlModal'); if (!m) return; const isHidden = m.style.display === 'none' || !m.style.display; m.style.display = isHidden ? 'flex' : 'none'; playerState.isPaused = isHidden; }

function buildSelectedObject(type, cost, silentSound = false) {
    if (playerState.gold < cost) { playSound('hit'); showToast("Gold tidak cukup!"); closeBuildModal(); return; }
    playerState.gold -= cost; updateHUD();
    const forward = new THREE.Vector3(0, 0, 1).applyAxisAngle(new THREE.Vector3(0, 1, 0), playerGroup.rotation.y);
    const pos = playerGroup.position.clone().add(forward.multiplyScalar(7.5)); pos.y = getTerrainHeight(pos.x, pos.z);
    const built = activeCatalogTab === 'farm' ? createFarmModel3D(type) : createHouseModel3D(type);
    built.obj.position.copy(pos); built.obj.rotation.y = playerGroup.rotation.y;
    scene.add(built.obj); dynamicEnvironment.push(built.obj);
    if (built.colliderRadius > 0) collisionBoxes.push({ x: pos.x, z: pos.z, r: built.colliderRadius });
    if (!silentSound) playSound('buy');
    showToast("Berhasil membangun " + type + "!");
}

function openLevelSelect() {
    resetJoystick(); playerState.isPaused = true;
    const containerEl = document.getElementById('levelContainer'); containerEl.innerHTML = '';
    gameLevels.forEach(lvl => {
        containerEl.innerHTML += `<div class="card bg-dark text-white p-3 m-1" style="width:210px; cursor:pointer; border:3px solid #${lvl.color.toString(16).padStart(6,'0')}" onclick="selectLevel(${lvl.level})"><h5 class="text-warning mb-1">${lvl.name}</h5><div class="small">${lvl.fullName}</div><div class="small text-warning mt-1">👑 ${lvl.boss.name}</div><div class="small text-info">Musuh: ${lvl.enemies}</div></div>`;
    });
    document.getElementById('levelSelectModal').style.display = 'flex';
}
function closeLevelSelect() { document.getElementById('levelSelectModal').style.display = 'none'; playerState.isPaused = false; }
function selectLevel(lvlNum) {
    currentLevelData = gameLevels.find(l => l.level === lvlNum);
    document.getElementById('hudLocationName').innerText = currentLevelData.name;
    buildEnvironmentForLevel(currentLevelData); spawnEnemiesForLevel(currentLevelData.enemies);
    spawnCoins(45); spawnTreasureChests(8); spawnMysteryGifts(14); spawnCrystals(18);
    playSound('coin'); closeLevelSelect();
    showToast(`${currentLevelData.name} — Lawan ${currentLevelData.boss.name} & Pilot Pesawat Musuh!`);
}

const keys = { w: false, a: false, s: false, d: false, space: false, shift: false };
const mobileInput = { x: 0, y: 0, active: false, pointerId: null };
let walkCycle = 0;

window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        const anySubModal = ['buildModal', 'levelSelectModal', 'sqlModal', 'guideModal'].some(id => {
            const el = document.getElementById(id);
            return el && el.style.display === 'flex';
        });
        if (anySubModal) {
            closeBuildModal(); closeLevelSelect();
            if (typeof closeGuideModal === 'function') closeGuideModal();
            const s = document.getElementById('sqlModal');
            if (s && s.style.display === 'flex') toggleSqlModal();
        } else if (typeof togglePauseGame === 'function') {
            togglePauseGame();
        }
        return;
    }
    if (e.key.toLowerCase() === 'p' && typeof togglePauseGame === 'function') {
        togglePauseGame();
        return;
    }
    if (playerState.isPaused) return;
    const k = e.key.toLowerCase();
    if (k === 'w' || e.key === 'ArrowUp') keys.w = true;
    if (k === 's' || e.key === 'ArrowDown') keys.s = true;
    if (k === 'a' || e.key === 'ArrowLeft') keys.a = true;
    if (k === 'd' || e.key === 'ArrowRight') keys.d = true;
    if (e.code === 'Space') keys.space = true;
    if (e.key === 'Shift') keys.shift = true;
    if (e.key === 'Enter') shootBullet();
    if (k === 'e') interactVehicle();
});
window.addEventListener('keyup', (e) => {
    const k = e.key.toLowerCase();
    if (k === 'w' || e.key === 'ArrowUp') keys.w = false;
    if (k === 's' || e.key === 'ArrowDown') keys.s = false;
    if (k === 'a' || e.key === 'ArrowLeft') keys.a = false;
    if (k === 'd' || e.key === 'ArrowRight') keys.d = false;
    if (e.code === 'Space') keys.space = false;
    if (e.key === 'Shift') keys.shift = false;
});

const joystickZone = document.getElementById('joystickZone'), joystickStick = document.getElementById('joystickStick');
function resetJoystick() { mobileInput.x = 0; mobileInput.y = 0; mobileInput.active = false; mobileInput.pointerId = null; keys.space = false; keys.shift = false; if (joystickStick) joystickStick.style.transform = 'translate(-50%, -50%)'; }
function updateJoystickFromClient(clientX, clientY) {
    if (!joystickZone || !joystickStick) return;
    const rect = joystickZone.getBoundingClientRect(), cx = rect.left + rect.width / 2, cy = rect.top + rect.height / 2, maxRadius = rect.width * 0.35;
    let dx = clientX - cx, dy = clientY - cy; const dist = Math.hypot(dx, dy);
    if (dist > maxRadius && dist > 0) { dx = (dx / dist) * maxRadius; dy = (dy / dist) * maxRadius; }
    mobileInput.x = maxRadius > 0 ? dx / maxRadius : 0; mobileInput.y = maxRadius > 0 ? dy / maxRadius : 0;
    joystickStick.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
}
if (joystickZone) {
    joystickZone.addEventListener('pointerdown', (e) => { if (!playerState.isPaused && !playerState.isGameOver && !playerState.isVictory) { e.preventDefault(); try { joystickZone.setPointerCapture(e.pointerId); } catch (_) {} mobileInput.active = true; mobileInput.pointerId = e.pointerId; updateJoystickFromClient(e.clientX, e.clientY); } }, { passive: false });
    joystickZone.addEventListener('pointermove', (e) => { if (mobileInput.active && e.pointerId === mobileInput.pointerId) { e.preventDefault(); updateJoystickFromClient(e.clientX, e.clientY); } }, { passive: false });
    const endJoystick = (e) => { if (e.pointerId === mobileInput.pointerId) resetJoystick(); };
    joystickZone.addEventListener('pointerup', endJoystick); joystickZone.addEventListener('pointercancel', endJoystick);
}

function bindHoldButton(id, keyName) {
    const btn = document.getElementById(id); if (!btn) return;
    const press = (e) => { if (!playerState.isPaused && !playerState.isGameOver && !playerState.isVictory) { e.preventDefault(); keys[keyName] = true; } };
    const release = (e) => { e.preventDefault(); keys[keyName] = false; };
    btn.addEventListener('pointerdown', press, { passive: false }); btn.addEventListener('pointerup', release); btn.addEventListener('pointercancel', release); btn.addEventListener('pointerleave', release);
}
bindHoldButton('btnAscend', 'space'); bindHoldButton('btnDescend', 'shift');
const btnVehicle = document.getElementById('btnVehicle'); if (btnVehicle) btnVehicle.addEventListener('pointerdown', (e) => { if (!playerState.isPaused) { e.preventDefault(); interactVehicle(); } }, { passive: false });
const btnFire = document.getElementById('btnFire'); if (btnFire) btnFire.addEventListener('pointerdown', (e) => { if (!playerState.isPaused) { e.preventDefault(); shootBullet(); } }, { passive: false });

function interactVehicle() {
    const badge = document.getElementById('vehicleStatusBadge');
    if (playerState.mode === 'walk') {
        const closest = planes.find(p => playerGroup.position.distanceTo(p.position) < 11.5);
        if (closest) {
            playerState.mode = 'plane';
            playerState.activeVehicle = closest;
            playerState.activeJetLivery = closest.userData.livery || 'galaxy';
            if (badge) badge.innerHTML = `<i class="bi bi-airplane-fill"></i> ${closest.userData.name}`;
            playSound('coin');
            showToast(`Naik ${closest.userData.name}!`);
        } else {
            showToast("Dekati jet di landasan atau tekan tombol JET!");
        }
    } else {
        if (playerState.activeVehicle) {
            playerGroup.position.y = getTerrainHeight(playerGroup.position.x, playerGroup.position.z);
            playerState.activeVehicle.position.y = playerGroup.position.y;
        }
        playerState.mode = 'walk';
        playerState.activeVehicle = null;
        if (badge) badge.innerHTML = `<i class="bi bi-person-walking"></i> Jalan Kaki`;
    }
}

function toggleAutoAim() {
    autoAimEnabled = !autoAimEnabled;
    const icon = document.getElementById('aimIcon');
    const label = document.getElementById('aimLabel');
    if (icon) icon.innerText = autoAimEnabled ? '🎯' : '➡️';
    if (label) label.innerText = autoAimEnabled ? 'LOCK' : 'LURUS';
    playSound('coin');
    showToast(autoAimEnabled ? 'Bidik Otomatis (Lock Target) aktif' : 'Bidik Manual Lurus aktif');
}

function getStraightAimDirection(originPos, fallbackYaw) {
    const forward = new THREE.Vector3(Math.sin(fallbackYaw), 0, Math.cos(fallbackYaw)).normalize();
    if (!autoAimEnabled) return forward;

    let bestTarget = null;
    let bestScore = Infinity;
    const candidates = [...enemies, ...EnemyAirSystem.getCandidates()];
    if (currentBoss && currentBoss.userData.hp > 0) candidates.push(currentBoss);
    if (zoneBoss && zoneBoss.userData.hp > 0) candidates.push(zoneBoss);

    for (const obj of candidates) {
        const toObj = new THREE.Vector3().subVectors(obj.position, originPos);
        toObj.y = 0;
        const dist = toObj.length();
        if (dist < 1 || dist > 110) continue;

        const dir = toObj.clone().normalize();
        const align = forward.dot(dir);
        if (align > 0.18) {
            const score = dist * (1.35 - align);
            if (score < bestScore) {
                bestScore = score;
                bestTarget = obj;
            }
        }
    }

    if (!bestTarget) return forward;
    const isAirPlane = EnemyAirSystem.getCandidates().includes(bestTarget);
    const isAnyBoss = bestTarget === currentBoss || bestTarget === zoneBoss;
    const targetCenter = bestTarget.position.clone().add(new THREE.Vector3(0, isAnyBoss ? 2.4 : (isAirPlane ? 0.3 : 1.5), 0));
    const aimDir = new THREE.Vector3().subVectors(targetCenter, originPos);
    if (aimDir.lengthSq() < 0.001) return forward;

    playerGroup.rotation.y = Math.atan2(aimDir.x, aimDir.z);
    lastFacingAngle = playerGroup.rotation.y;
    return aimDir.normalize();
}

function shootBullet() {
    if (playerState.isPaused || playerState.isGameOver || playerState.isVictory) return;
    const isJet = playerState.mode === 'plane' && playerState.activeVehicle;
    const now = performance.now(), cooldown = isJet ? 120 : (playerState.weaponType === 'bomb' ? 340 : 130);
    if (now - lastShotAt < cooldown) return;
    lastShotAt = now;

    const startPos = playerGroup.position.clone().add(new THREE.Vector3(0, isJet ? 1.4 : 1.55, 0));
    const baseYaw = playerGroup.rotation.y || lastFacingAngle;
    const aimDir = getStraightAimDirection(startPos, baseYaw);
    const dmg = isJet ? Math.max(playerState.weaponDmg + 25, 55) : playerState.weaponDmg;

    playSound(playerState.weaponType === 'bomb' && !isJet ? 'bomb' : 'shoot');
    const spreads = (playerState.weaponType === 'shotgun' || isJet) ? [-0.1, 0, 0.1] : [0];
    spreads.forEach(ang => {
        const dir = aimDir.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), ang).normalize();
        const b = new THREE.Mesh(
            new THREE.SphereGeometry(isJet ? 0.44 : (playerState.weaponType === 'bomb' ? 0.55 : 0.32), 8, 8),
            new THREE.MeshBasicMaterial({ color: isJet ? 0x38bdf8 : (playerState.weaponType === 'bomb' ? 0xf97316 : 0xfde047) })
        );
        b.position.copy(startPos).addScaledVector(dir, isJet ? 3.8 : 1.1);
        b.userData = { dir, life: 95, damage: dmg, isBomb: !isJet && playerState.weaponType === 'bomb' };
        scene.add(b); bullets.push(b);
    });
}

function syncViewportSize() {
    let w, h;
    if (forceRotatePortrait) {
        w = Math.max(window.innerHeight, 320);
        h = Math.max(window.innerWidth, 320);
    } else {
        w = Math.max(container.clientWidth, 320);
        h = Math.max(container.clientHeight, 320);
    }
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr); camera.aspect = w / h; camera.updateProjectionMatrix(); renderer.setSize(w, h, false);
    if (minimapCanvas && ctxMap) { minimapCanvas.width = 82 * dpr; minimapCanvas.height = 82 * dpr; ctxMap.setTransform(dpr, 0, 0, dpr, 0, 0); }
}
window.addEventListener('resize', updateLandscapeFallback);
window.addEventListener('orientationchange', () => setTimeout(requestLandscapeMode, 160));
if (screen.orientation && typeof screen.orientation.addEventListener === 'function') {
    screen.orientation.addEventListener('change', () => setTimeout(updateLandscapeFallback, 120));
}
requestLandscapeMode(false);
syncViewportSize();

function animate() {
    requestAnimationFrame(animate);
    const dt = frameClock.getDelta();
    for (let i = activeParticles.length - 1; i >= 0; i--) { const p = activeParticles[i]; p.mesh.position.add(p.vel); p.vel.y -= 0.03; p.life--; if (p.life <= 0) { scene.remove(p.mesh); activeParticles.splice(i, 1); } }
    animatedProps.forEach(item => { item.mesh.rotation[item.axis] += item.speed; });
    zoneLabels.forEach(lbl => { lbl.quaternion.copy(camera.quaternion); });

    const nowAnim = performance.now();
    for (let i = activeEnemyBubbles.length - 1; i >= 0; i--) {
        const b = activeEnemyBubbles[i];
        b.sprite.position.y += b.vy;
        b.sprite.quaternion.copy(camera.quaternion);
        if (nowAnim - b.bornAt >= b.ttl) {
            scene.remove(b.sprite);
            b.sprite.material.map.dispose();
            b.sprite.material.dispose();
            activeEnemyBubbles.splice(i, 1);
        }
    }

    if (playerState.isPaused || playerState.isGameOver) { renderer.render(scene, camera); return; }

    EnemyAirSystem.update(dt);

    const mouth = playerGroup.getObjectByName("playerMouth");
    if (mouth) {
        if (performance.now() < speechAnimUntil) {
            mouth.scale.y = 1.6 + Math.sin(performance.now() * 0.035) * 1.1;
        } else {
            mouth.scale.y = 1;
        }
    }
    if (speechBubbleSprite && speechBubbleSprite.visible) {
        speechBubbleSprite.quaternion.copy(camera.quaternion);
    }

    const isJetMode = playerState.mode === 'plane' && playerState.activeVehicle;
    playerGroup.visible = !isJetMode;

    const speed = ((isJetMode ? 1.05 : 0.35) + (!isJetMode ? bonusMoveSpeed : 0)) * currentLevelData.speedMultiplier;
    const moveX = ((keys.d ? 1 : 0) - (keys.a ? 1 : 0) + mobileInput.x) * speed, moveZ = ((keys.s ? 1 : 0) - (keys.w ? 1 : 0) + mobileInput.y) * speed;
    const isMoving = Math.abs(moveX) > 0.02 || Math.abs(moveZ) > 0.02;

    if (isMoving) {
        const nextX = playerGroup.position.x + moveX, nextZ = playerGroup.position.z + moveZ;
        if (!(playerState.mode === 'walk' && collisionBoxes.some(box => Math.hypot(nextX - box.x, nextZ - box.z) < box.r))) { playerGroup.position.x = nextX; playerGroup.position.z = nextZ; }
        playerGroup.rotation.y = Math.atan2(moveX, moveZ);
        lastFacingAngle = playerGroup.rotation.y;
        if (playerState.mode === 'walk') {
            playerGroup.position.y = getTerrainHeight(playerGroup.position.x, playerGroup.position.z); walkCycle += 0.3;
            playerGroup.getObjectByName("leftLegGroup").rotation.x = Math.sin(walkCycle) * 0.6;
            playerGroup.getObjectByName("rightLegGroup").rotation.x = -Math.sin(walkCycle) * 0.6;
            playerGroup.getObjectByName("leftArmGroup").rotation.x = -Math.sin(walkCycle) * 0.5;
            playerGroup.getObjectByName("rightArmGroup").rotation.x = Math.sin(walkCycle) * 0.5;
        }
    }

    checkZonePortalCollisions();

    if (isJetMode) {
        if (keys.space) playerGroup.position.y = Math.min(48, playerGroup.position.y + 0.42);
        if (keys.shift) playerGroup.position.y = Math.max(getTerrainHeight(playerGroup.position.x, playerGroup.position.z), playerGroup.position.y - 0.42);
        const jet = playerState.activeVehicle;
        jet.position.copy(playerGroup.position);
        jet.rotation.y = playerGroup.rotation.y;
        jet.rotation.z = THREE.MathUtils.lerp(jet.rotation.z, -mobileInput.x * 0.45 - ((keys.d ? 1 : 0) - (keys.a ? 1 : 0)) * 0.35, 0.15);
        if (Array.isArray(jet.userData.flames)) {
            const scaleZ = isMoving || keys.space ? 1.15 + Math.sin(performance.now() * 0.04) * 0.28 : 0.45;
            jet.userData.flames.forEach(f => f.scale.set(1, 1, scaleZ));
        }
    }

    shibaPet.position.x += ((playerGroup.position.x + Math.sin(playerGroup.rotation.y + 1.2) * 2.5) - shibaPet.position.x) * 0.08;
    shibaPet.position.z += ((playerGroup.position.z + Math.cos(playerGroup.rotation.y + 1.2) * 2.5) - shibaPet.position.z) * 0.08;
    shibaPet.position.y = getTerrainHeight(shibaPet.position.x, shibaPet.position.z); shibaPet.rotation.y = playerGroup.rotation.y;

    enemies.forEach(enemy => {
        const dx = playerGroup.position.x - enemy.position.x, dz = playerGroup.position.z - enemy.position.z, dist = Math.hypot(dx, dz);
        if (dist < 48) {
            if (dist > 6) { enemy.position.x += (dx / dist) * 0.045; enemy.position.z += (dz / dist) * 0.045; enemy.position.y = getTerrainHeight(enemy.position.x, enemy.position.z); }
            enemy.rotation.y = Math.atan2(dx, dz); enemy.userData.shootCooldown--;
            if (enemy.userData.shootCooldown <= 0) { enemyShoot(enemy, false); enemy.userData.shootCooldown = 95; }
        }
    });

    if (currentBoss && currentBoss.userData.hp > 0) {
        const dx = playerGroup.position.x - currentBoss.position.x, dz = playerGroup.position.z - currentBoss.position.z, dist = Math.hypot(dx, dz);
        if (dist < 110) {
            if (dist > 11) { currentBoss.position.x += (dx / dist) * 0.065; currentBoss.position.z += (dz / dist) * 0.065; currentBoss.position.y = getTerrainHeight(currentBoss.position.x, currentBoss.position.z); }
            currentBoss.rotation.y = Math.atan2(dx, dz); currentBoss.userData.shootCooldown--;
            if (currentBoss.userData.shootCooldown <= 0) { enemyShoot(currentBoss, true); currentBoss.userData.shootCooldown = 68; }
        }
    }

    if (zoneBoss && zoneBoss.userData.hp > 0) {
        const dx = playerGroup.position.x - zoneBoss.position.x, dz = playerGroup.position.z - zoneBoss.position.z, dist = Math.hypot(dx, dz);
        if (dist < 65) {
            if (dist > 12) { zoneBoss.position.x += (dx / dist) * 0.06; zoneBoss.position.z += (dz / dist) * 0.06; zoneBoss.position.y = getTerrainHeight(zoneBoss.position.x, zoneBoss.position.z); }
            zoneBoss.rotation.y = Math.atan2(dx, dz); zoneBoss.userData.shootCooldown--;
            if (zoneBoss.userData.shootCooldown <= 0) { enemyShoot(zoneBoss, true); zoneBoss.userData.shootCooldown = 70; }
        }
    }

    EnemyAirSystem.checkPlayerBullets(bullets);

    for (let i = bullets.length - 1; i >= 0; i--) {
        const b = bullets[i]; b.position.addScaledVector(b.userData.dir, 1.35); b.userData.life--; let hit = false;
        if (zoneBoss && zoneBoss.userData.hp > 0 && b.position.distanceTo(zoneBoss.position.clone().add(new THREE.Vector3(0, 2.2, 0))) < 5.4) {
            zoneBoss.userData.hp -= b.userData.damage; spawnExplosionEffect(b.position, 0xf97316, b.userData.isBomb ? 20 : 6);
            if (zoneBoss.userData.hp <= 0) {
                zoneBoss.userData.hp = 0;
                triggerEnemyDefeatScream(zoneBoss, true);
                spawnExplosionEffect(zoneBoss.position, 0xfacc15, 32);
                playSound('explosion');
                scene.remove(zoneBoss);
                zoneBoss = null;
                playerState.gold += 200;
                playerState.score += 650;
                showToast('🌋 Penjaga Kawah Kalah! +650 Poin & +200 Gold');
            }
            updateBossHUD(); updateHUD(); scene.remove(b); bullets.splice(i, 1); hit = true;
        }
        if (!hit && currentBoss && currentBoss.userData.hp > 0 && b.position.distanceTo(currentBoss.position.clone().add(new THREE.Vector3(0, 2.2, 0))) < 5.4) {
            currentBoss.userData.hp -= b.userData.damage; spawnExplosionEffect(b.position, 0xfacc15, b.userData.isBomb ? 20 : 6);
            if (b.userData.isBomb) playSound('explosion');
            if (currentBoss.userData.hp <= 0) {
                currentBoss.userData.hp = 0;
                triggerEnemyDefeatScream(currentBoss, true);
                spawnExplosionEffect(currentBoss.position, 0xf59e0b, 32);
                playSound('explosion');
                scene.remove(currentBoss);
                currentBoss = null;
                playerState.gold += 150;
                playerState.score += 500;
                showToast(`${currentLevelData.boss.name} Kalah! +500 Poin & +150 Gold`);
            }
            updateBossHUD(); updateHUD(); checkLevelVictory(); scene.remove(b); bullets.splice(i, 1); hit = true;
        }
        if (!hit) {
            for (let j = enemies.length - 1; j >= 0; j--) {
                if (b.position.distanceTo(enemies[j].position.clone().add(new THREE.Vector3(0, 1.4, 0))) < 2.6) {
                    if (b.userData.isBomb) {
                        spawnExplosionEffect(b.position, 0xf97316, 22); playSound('explosion');
                        for (let k = enemies.length - 1; k >= 0; k--) {
                            if (enemies[k].position.distanceTo(b.position) < 11) {
                                enemies[k].userData.hp -= b.userData.damage;
                                if (enemies[k].userData.hp <= 0) {
                                    triggerEnemyDefeatScream(enemies[k], false);
                                    scene.remove(enemies[k]);
                                    enemies.splice(k, 1);
                                    playerState.gold += 30;
                                    playerState.score += 75;
                                }
                            }
                        }
                        updateHUD(); checkLevelVictory();
                    } else {
                        enemies[j].userData.hp -= b.userData.damage;
                        if (enemies[j].userData.hp <= 0) {
                            triggerEnemyDefeatScream(enemies[j], false);
                            spawnExplosionEffect(enemies[j].position, 0xf97316, 12);
                            scene.remove(enemies[j]);
                            enemies.splice(j, 1);
                            playerState.gold += 30;
                            playerState.score += 75;
                            updateHUD();
                            checkLevelVictory();
                        }
                    }
                    scene.remove(b); bullets.splice(i, 1); hit = true; break;
                }
            }
        }
        if (!hit && b.userData.life <= 0) { scene.remove(b); bullets.splice(i, 1); }
    }

    for (let i = enemyBullets.length - 1; i >= 0; i--) {
        const eb = enemyBullets[i];
        eb.position.addScaledVector(eb.userData.dir, eb.userData.isBoss ? 0.68 : 0.55);
        eb.userData.life--;

        const playerCenter = playerGroup.position.clone().add(new THREE.Vector3(0, 1.65, 0));
        const hitRadius = isJetMode ? 3.2 : (eb.userData.isBoss ? 2.05 : 1.85);
        const dy = Math.abs(eb.position.y - playerCenter.y);
        const horizDist = Math.hypot(eb.position.x - playerCenter.x, eb.position.z - playerCenter.z);

        if (horizDist < hitRadius && dy < (isJetMode ? 2.6 : 1.85)) {
            spawnExplosionEffect(eb.position, eb.userData.isBoss ? 0xfacc15 : 0xef4444, eb.userData.isBoss ? 12 : 6);
            scene.remove(eb); enemyBullets.splice(i, 1);
            reducePlayerHp(eb.userData.dmg || 10);
        } else if (eb.userData.life <= 0) {
            scene.remove(eb); enemyBullets.splice(i, 1);
        }
    }

    coins.forEach((c, i) => {
        c.rotation.z += 0.05;
        if (playerGroup.position.distanceTo(c.position) < (isJetMode ? 3.2 : 1.8)) {
            scene.remove(c); coins.splice(i, 1);
            playerState.gold += 25; playerState.score += 10;
            playSound('coin'); updateHUD();
        }
    });

    const tLoot = performance.now() * 0.003;
    for (let i = treasureChests.length - 1; i >= 0; i--) {
        const c = treasureChests[i];
        c.mesh.position.y = c.baseY + Math.sin(tLoot + c.phase) * 0.22;
        if (playerGroup.position.distanceTo(c.mesh.position) < (isJetMode ? 3.8 : 2.6)) claimTreasureChest(i);
    }
    for (let i = mysteryGifts.length - 1; i >= 0; i--) {
        const g = mysteryGifts[i];
        g.mesh.rotation.y += 0.035;
        g.mesh.position.y = g.baseY + Math.sin(tLoot * 1.3 + g.phase) * 0.3;
        if (playerGroup.position.distanceTo(g.mesh.position) < (isJetMode ? 3.5 : 2.3)) claimMysteryGift(i);
    }

    lifeCrystals.forEach((c, i) => { c.rotation.y += 0.05; if (playerGroup.position.distanceTo(c.position) < (isJetMode ? 3.2 : 1.8)) { scene.remove(c); lifeCrystals.splice(i, 1); playerState.hp = Math.min(playerState.maxHp, playerState.hp + 35); playSound('heal'); updateHUD(); } });

    const camHeight = isJetMode ? 10.5 : 7.5;
    const camDist = isJetMode ? 19.5 : 13.0;
    dirLight.position.set(playerGroup.position.x + 80, playerGroup.position.y + 130, playerGroup.position.z + 70); dirLight.target.position.copy(playerGroup.position);
    camera.position.x += (playerGroup.position.x - camera.position.x) * 0.1; camera.position.y += (playerGroup.position.y + camHeight - camera.position.y) * 0.1; camera.position.z += (playerGroup.position.z + camDist - camera.position.z) * 0.1;
    camera.lookAt(playerGroup.position.x, playerGroup.position.y + 2.0, playerGroup.position.z);
    renderMinimap();
    document.getElementById('posX').innerText = Math.round(playerGroup.position.x); document.getElementById('posZ').innerText = Math.round(playerGroup.position.z);
    renderer.render(scene, camera);
}
animate();

function selectGender(gender) {
    requestLandscapeMode(true);
    playerState.gender = gender;
    scene.remove(playerGroup);
    playerGroup = createCharacterMesh(gender, 'player');
    playerGroup.position.set(0, 0, 0);
    scene.add(playerGroup);
    speechBubbleSprite = null;
    document.getElementById('genderModal').style.display = 'none';
    playerState.isPaused = false;
    playSound('coin');
    showToast(`Selamat bermain! Jet stealth siap dipakai di tombol JET!`);
}
function updateHUD() {
    document.getElementById('hudHp').innerText = playerState.hp + "/" + playerState.maxHp;
    document.getElementById('hudGold').innerText = playerState.gold;
    const hudScore = document.getElementById('hudScore');
    if (hudScore) hudScore.innerText = playerState.score;
    const zoneBossCount = (zoneBoss && zoneBoss.userData.hp > 0) ? 1 : 0;
    const mainBossCount = (currentBoss && currentBoss.userData.hp > 0) ? 1 : 0;
    document.getElementById('hudEnemies').innerText = enemies.length + EnemyAirSystem.getCount() + mainBossCount + zoneBossCount;
}
function showToast(text) { const toast = document.getElementById('toastMsg'); document.getElementById('toastText').innerText = text; toast.style.display = 'block'; setTimeout(() => toast.style.display = 'none', 2500); }
function restartGame() { resetJoystick(); playerState.hp = playerState.maxHp; playerState.score = 0; playerState.invulnUntil = 0; playerState.isGameOver = false; playerState.isVictory = false; playerState.isPaused = false; playerState.mode = 'walk'; playerState.activeVehicle = null; playerGroup.visible = true; playerGroup.position.set(0, 0, 0); document.getElementById('gameOverScreen').style.display = 'none'; buildEnvironmentForLevel(currentLevelData); spawnEnemiesForLevel(currentLevelData.enemies); spawnCoins(45); spawnTreasureChests(8); spawnMysteryGifts(14); spawnCrystals(18); updateHUD(); }

// =========================================================================
// FITUR PANDUAN PERMAINAN (Auto-Inject HTML/CSS + Tab PC / Android / iOS)
// =========================================================================
function detectGuidePlatform() {
    const ua = navigator.userAgent || '';
    if (/iPhone|iPad|iPod/i.test(ua) || (navigator.maxTouchPoints && navigator.maxTouchPoints > 1 && /Macintosh/i.test(ua))) {
        return 'ios';
    }
    if (/Android/i.test(ua)) {
        return 'android';
    }
    return 'pc';
}

function getGuidePlatformContent(platform) {
    const guides = {
        pc: {
            title: 'Panduan Bermain — Laptop / PC',
            controls: [
                'Gerak karakter / jet: WASD atau tombol panah (Arrow).',
                'Naik / turun ketinggian jet: Space (naik) dan Shift (turun).',
                'Menembak: Enter atau tombol tembak di layar.',
                'Naik / turun jet di landasan: tekan E, atau klik tombol JET di dock bawah untuk memanggil/mengganti livery jet.',
                'Pause / Lanjut permainan: tekan P (atau Esc saat tidak ada menu terbuka).', 'Tutup jendela / menu aktif: tekan Esc.'
            ],
            tips: [
                'Masuk portal di lapangan luas untuk menjelajahi Hutan Lebat, Gua Kristal, dan Rumah Besar di Gunung Berapi.',
                'Gunakan tombol bidik (LOCK / LURUS) untuk beralih antara bidik otomatis ke target terdekat atau tembakan lurus.'
            ]
        },
        android: {
            title: 'Panduan Bermain — HP / Tablet Android',
            controls: [
                'Gerak arah: geser virtual joystick di layar.',
                'Ketinggian jet: tahan tombol naik / turun yang tersedia.',
                'Menembak & jet: ketuk tombol tembak, tombol kendaraan, atau tombol JET di dock bawah.',
                'Layar mendatar: ketuk layar atau tombol Kunci Landscape untuk mengaktifkan mode landscape.'
            ],
            tips: [
                'Cari portal cahaya di lapangan untuk masuk ke Hutan Lebat, Gua Kristal, dan Rumah Gunung Berapi.',
                'Buka menu Toko, Bangunan, atau Level untuk membeli senjata, potion, dan membangun markas.'
            ]
        },
        ios: {
            title: 'Panduan Bermain — iPhone / iPad (iOS)',
            controls: [
                'Gerak arah: geser virtual joystick di layar.',
                'Menembak & jet: ketuk tombol tembak, tombol kendaraan, atau tombol JET di dock bawah.',
                'Layar mendatar: matikan kunci rotasi di Control Center iOS agar tampilan bisa mendatar penuh.'
            ],
            tips: [
                'Ketuk layar sekali sebelum memakai fitur suara (TIRU) agar audio browser aktif.',
                'Pantau HP, koin, kristal, peti harta karun, dan portal zona di minimap.'
            ]
        }
    };
    return guides[platform] || guides.pc;
}

function injectGuideModalIfMissing() {
    if (document.getElementById('guideModal')) return;

    const style = document.createElement('style');
    style.id = 'guideModalStyle';
    style.textContent = `
        #guideModal {
            position: fixed; inset: 0; z-index: 2500;
            background: rgba(2, 6, 23, 0.78);
            display: none; align-items: center; justify-content: center;
            padding: 16px;
        }
        .guide-card {
            width: 100%; max-width: 520px; max-height: 86vh; overflow-y: auto;
            background: #0f172a; color: #f8fafc;
            border: 2px solid #facc15; border-radius: 16px;
            padding: 18px 20px; box-shadow: 0 20px 45px rgba(0,0,0,0.6);
        }
        .guide-tabs { display: flex; gap: 8px; margin: 12px 0 14px; flex-wrap: wrap; }
        .guide-tab-btn {
            flex: 1; min-width: 90px; padding: 7px 10px; border-radius: 10px;
            border: 1.5px solid #475569; background: #1e293b; color: #cbd5e1;
            font-weight: 700; font-size: 0.85rem; cursor: pointer;
        }
        .guide-tab-btn.active {
            background: #facc15; color: #0f172a; border-color: #facc15;
        }
        .guide-close-btn {
            background: #ef4444; color: #fff; border: none; border-radius: 8px;
            padding: 4px 12px; font-weight: 800; cursor: pointer;
        }
        #guideContent ul { padding-left: 18px; margin: 6px 0 12px; line-height: 1.5; font-size: 0.9rem; }
        #guideContent li { margin-bottom: 4px; }
    `;
    document.head.appendChild(style);

    const modal = document.createElement('div');
    modal.id = 'guideModal';
    modal.innerHTML = `
        <div class="guide-card">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;">
                <h5 id="guideModalTitle" style="margin:0;color:#facc15;font-weight:900;">Panduan Bermain</h5>
                <button type="button" class="guide-close-btn" onclick="closeGuideModal()">Tutup</button>
            </div>
            <div class="guide-tabs">
                <button type="button" class="guide-tab-btn" data-guide-tab="pc" onclick="renderGuideTab('pc')">💻 PC / Laptop</button>
                <button type="button" class="guide-tab-btn" data-guide-tab="android" onclick="renderGuideTab('android')">🤖 Android</button>
                <button type="button" class="guide-tab-btn" data-guide-tab="ios" onclick="renderGuideTab('ios')">🍎 iOS</button>
            </div>
            <div id="guideContent"></div>
        </div>
    `;
    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeGuideModal();
    });
    document.body.appendChild(modal);
}

function renderGuideTab(platform = 'auto') {
    const activePlatform = platform === 'auto' ? detectGuidePlatform() : platform;
    const data = getGuidePlatformContent(activePlatform);

    document.querySelectorAll('[data-guide-tab]').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.guideTab === activePlatform);
    });

    const titleEl = document.getElementById('guideModalTitle');
    if (titleEl) titleEl.innerText = data.title;

    const contentEl = document.getElementById('guideContent');
    if (contentEl) {
        const controlsHtml = data.controls.map((item) => `<li>${item}</li>`).join('');
        const tipsHtml = data.tips.map((item) => `<li>${item}</li>`).join('');
        contentEl.innerHTML = `
            <div>
                <div style="font-weight:800;color:#fbbf24;">Kontrol Utama</div>
                <ul>${controlsHtml}</ul>
            </div>
            <div>
                <div style="font-weight:800;color:#38bdf8;">Tips Bermain</div>
                <ul>${tipsHtml}</ul>
            </div>
        `;
    }
}

function openGuideModal(platform = 'auto') {
    injectGuideModalIfMissing();
    resetJoystick();
    playerState.isPaused = true;
    const modal = document.getElementById('guideModal');
    if (modal) {
        modal.style.display = 'flex';
        renderGuideTab(platform);
    }
}

function closeGuideModal() {
    const modal = document.getElementById('guideModal');
    if (modal) modal.style.display = 'none';

    const anyOtherModalOpen = ['buildModal', 'levelSelectModal', 'sqlModal', 'genderModal', 'pauseModal'].some((id) => {
        const el = document.getElementById(id);
        return el && el.style.display === 'flex';
    });
    if (!anyOtherModalOpen && !playerState.isGameOver && !playerState.isVictory) {
        playerState.isPaused = false;
    }
}

function injectGuideDockButton() {
    const dock = document.querySelector('.hud-bottom-dock');
    if (!dock || document.getElementById('btnGameGuide')) return;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'dock-btn';
    btn.id = 'btnGameGuide';
    btn.onclick = () => openGuideModal('auto');
    btn.innerHTML = `<div class="dock-icon">📖</div><span>PANDUAN</span>`;
    dock.appendChild(btn);
}

injectGuideModalIfMissing();
injectGuideDockButton();

// =========================================================================
// FITUR PAUSE / RESUME (Auto-Inject HTML/CSS + Dock Button + Hotkey P/Esc)
// =========================================================================
function injectPauseModalIfMissing() {
    if (document.getElementById('pauseModal')) return;

    const style = document.createElement('style');
    style.id = 'pauseModalStyle';
    style.textContent = `
        #pauseModal {
            position: fixed; inset: 0; z-index: 2600;
            background: rgba(2, 6, 23, 0.72);
            backdrop-filter: blur(4px);
            display: none; align-items: center; justify-content: center;
            padding: 16px;
        }
        .pause-card {
            width: 100%; max-width: 340px;
            background: #0f172a; color: #f8fafc;
            border: 2.5px solid #38bdf8; border-radius: 18px;
            padding: 22px 20px; text-align: center;
            box-shadow: 0 20px 50px rgba(0, 0, 0, 0.65);
        }
        .pause-btn-group {
            display: flex; flex-direction: column; gap: 10px; margin-top: 16px;
        }
        .pause-action-btn {
            width: 100%; padding: 10px 14px; border-radius: 12px;
            border: 1.5px solid transparent; font-weight: 800; font-size: 0.92rem;
            cursor: pointer; transition: transform 0.1s ease;
        }
        .pause-action-btn:active { transform: scale(0.97); }
        .pause-btn-resume { background: linear-gradient(180deg, #22c55e, #16a34a); color: #052e16; }
        .pause-btn-guide { background: #1e293b; color: #facc15; border-color: #facc15; }
        .pause-btn-restart { background: #7f1d1d; color: #fee2e2; border-color: #ef4444; }
    `;
    document.head.appendChild(style);

    const modal = document.createElement('div');
    modal.id = 'pauseModal';
    modal.innerHTML = `
        <div class="pause-card">
            <div style="font-size:2.1rem;line-height:1;">⏸️</div>
            <h4 style="margin:8px 0 4px;color:#38bdf8;font-weight:900;">PERMAINAN DIJEDA</h4>
            <div style="font-size:0.84rem;color:#94a3b8;">Tekan <b>P</b> atau tombol di bawah untuk melanjutkan.</div>
            <div class="pause-btn-group">
                <button type="button" class="pause-action-btn pause-btn-resume" onclick="resumeGameFromPause()">▶️ Lanjut Main</button>
                <button type="button" class="pause-action-btn pause-btn-guide" onclick="openGuideModal('auto')">📖 Panduan Bermain</button>
                <button type="button" class="pause-action-btn pause-btn-restart" onclick="closePauseModalOnly(); restartGame();">🔄 Ulang Level</button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
}

function updatePauseDockButton() {
    const btn = document.getElementById('btnPauseGame');
    if (!btn) return;
    const isPausedModal = (() => {
        const m = document.getElementById('pauseModal');
        return m && m.style.display === 'flex';
    })();
    btn.innerHTML = `<div class="dock-icon">${isPausedModal ? '▶️' : '⏸️'}</div><span>${isPausedModal ? 'LANJUT' : 'PAUSE'}</span>`;
}

function closePauseModalOnly() {
    const modal = document.getElementById('pauseModal');
    if (modal) modal.style.display = 'none';
    updatePauseDockButton();
}

function pauseGameWithModal() {
    if (playerState.isGameOver || playerState.isVictory) return;
    const genderModal = document.getElementById('genderModal');
    if (genderModal && genderModal.style.display === 'flex') return;

    injectPauseModalIfMissing();
    resetJoystick();
    playerState.isPaused = true;
    const modal = document.getElementById('pauseModal');
    if (modal) modal.style.display = 'flex';
    updatePauseDockButton();
}

function resumeGameFromPause() {
    closePauseModalOnly();
    const anyOtherModalOpen = ['buildModal', 'levelSelectModal', 'sqlModal', 'guideModal', 'genderModal'].some((id) => {
        const el = document.getElementById(id);
        return el && el.style.display === 'flex';
    });
    if (!anyOtherModalOpen && !playerState.isGameOver && !playerState.isVictory) {
        playerState.isPaused = false;
    }
    updatePauseDockButton();
}

function togglePauseGame() {
    const modal = document.getElementById('pauseModal');
    const isOpen = modal && modal.style.display === 'flex';
    if (isOpen) {
        resumeGameFromPause();
    } else {
        pauseGameWithModal();
    }
}

function injectPauseDockButton() {
    const dock = document.querySelector('.hud-bottom-dock');
    if (!dock || document.getElementById('btnPauseGame')) return;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'dock-btn';
    btn.id = 'btnPauseGame';
    btn.onclick = togglePauseGame;
    btn.innerHTML = `<div class="dock-icon">⏸️</div><span>PAUSE</span>`;
    dock.appendChild(btn);
}

injectPauseModalIfMissing();
injectPauseDockButton();
