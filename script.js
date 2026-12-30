// 1. SOUND SYNTHESIZER (AUDIO WEB API)
const AudioCtx = window.AudioContext || window.webkitAudioContext;
let audioCtx = null;

function playSound(type) {
    try {
        if (!audioCtx) audioCtx = new AudioCtx();
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.connect(gain);
        gain.connect(audioCtx.destination);

        if (type === 'shoot') {
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(800, audioCtx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(100, audioCtx.currentTime + 0.1);
            gain.gain.setValueAtTime(0.3, audioCtx.currentTime);
            gain.gain.linearRampToValueAtTime(0.01, audioCtx.currentTime + 0.1);
            osc.start(); osc.stop(audioCtx.currentTime + 0.1);
        } else if (type === 'bomb' || type === 'explosion') {
            osc.type = 'square';
            osc.frequency.setValueAtTime(120, audioCtx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(20, audioCtx.currentTime + 0.5);
            gain.gain.setValueAtTime(0.6, audioCtx.currentTime);
            gain.gain.linearRampToValueAtTime(0.01, audioCtx.currentTime + 0.5);
            osc.start(); osc.stop(audioCtx.currentTime + 0.5);
        } else if (type === 'jump') {
            osc.type = 'sine';
            osc.frequency.setValueAtTime(180, audioCtx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(450, audioCtx.currentTime + 0.15);
            gain.gain.setValueAtTime(0.2, audioCtx.currentTime);
            gain.gain.linearRampToValueAtTime(0.01, audioCtx.currentTime + 0.15);
            osc.start(); osc.stop(audioCtx.currentTime + 0.15);
        } else if (type === 'heal' || type === 'win') {
            osc.type = 'sine';
            osc.frequency.setValueAtTime(360, audioCtx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(980, audioCtx.currentTime + 0.35);
            gain.gain.setValueAtTime(0.32, audioCtx.currentTime);
            gain.gain.linearRampToValueAtTime(0.01, audioCtx.currentTime + 0.35);
            osc.start(); osc.stop(audioCtx.currentTime + 0.35);
        } else if (type === 'hit') {
            osc.type = 'square';
            osc.frequency.setValueAtTime(150, audioCtx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(30, audioCtx.currentTime + 0.2);
            gain.gain.setValueAtTime(0.4, audioCtx.currentTime);
            gain.gain.linearRampToValueAtTime(0.01, audioCtx.currentTime + 0.2);
            osc.start(); osc.stop(audioCtx.currentTime + 0.2);
        } else if (type === 'coin') {
            osc.frequency.setValueAtTime(900, audioCtx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(1500, audioCtx.currentTime + 0.12);
            gain.gain.setValueAtTime(0.3, audioCtx.currentTime);
            gain.gain.linearRampToValueAtTime(0.01, audioCtx.currentTime + 0.12);
            osc.start(); osc.stop(audioCtx.currentTime + 0.12);
        }
    } catch (e) {}
}

// 2. DATA 8 LEVEL & LOKASI ARENA
const gameLevels = [
    { level: 1, name: "Hutan Tropis Asri", difficulty: "Sangat Mudah", color: 0x48bb78, fogColor: 0x38bdf8, enemies: 6, speedMultiplier: 1.0 },
    { level: 2, name: "Padang Rumput Luas", difficulty: "Mudah", color: 0x34d399, fogColor: 0x7dd3fc, enemies: 9, speedMultiplier: 1.1 },
    { level: 3, name: "Pegunungan Salju Es", difficulty: "Sedang", color: 0xe2e8f0, fogColor: 0x94a3b8, enemies: 13, speedMultiplier: 1.2 },
    { level: 4, name: "Gurun Pasir Tandus", difficulty: "Menengah", color: 0xfbbf24, fogColor: 0xfde68a, enemies: 16, speedMultiplier: 1.3 },
    { level: 5, name: "Rawa Berkabut Misterius", difficulty: "Sulit", color: 0x334155, fogColor: 0x475569, enemies: 20, speedMultiplier: 1.4 },
    { level: 6, name: "Pulau Vulkanik Lava", difficulty: "Sangat Sulit", color: 0x991b1b, fogColor: 0xef4444, enemies: 24, speedMultiplier: 1.5 },
    { level: 7, name: "Kota Cyber Masa Depan", difficulty: "Ekstrem", color: 0x1e1b4b, fogColor: 0x818cf8, enemies: 28, speedMultiplier: 1.6 },
    { level: 8, name: "Dimensi Akhir (Boss World)", difficulty: "Master / Boss", color: 0x581c87, fogColor: 0xc084fc, enemies: 36, speedMultiplier: 1.8 }
];

let currentLevelData = gameLevels[0];

// 3. THREE.JS ENGINE SETUP
const container = document.getElementById('canvasContainer');
const canvas = document.getElementById('threeCanvas');

const scene = new THREE.Scene();
scene.background = new THREE.Color(currentLevelData.fogColor);
scene.fog = new THREE.FogExp2(currentLevelData.fogColor, 0.002);

const camera = new THREE.PerspectiveCamera(
    60,
    Math.max(container.clientWidth, 320) / Math.max(container.clientHeight, 320),
    0.1,
    2500
);

const renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true });
renderer.setSize(Math.max(container.clientWidth, 320), Math.max(container.clientHeight, 320), false);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;

const ambientLight = new THREE.AmbientLight(0xffffff, 0.55);
scene.add(ambientLight);

const hemiLight = new THREE.HemisphereLight(0xe0f2fe, 0x1e293b, 0.65);
scene.add(hemiLight);

const dirLight = new THREE.DirectionalLight(0xfffaed, 1.15);
dirLight.position.set(140, 210, 100);
dirLight.castShadow = true;
dirLight.shadow.mapSize.width = 2048;
dirLight.shadow.mapSize.height = 2048;
dirLight.shadow.camera.near = 10;
dirLight.shadow.camera.far = 520;
const shadowExtent = 110;
dirLight.shadow.camera.left = -shadowExtent;
dirLight.shadow.camera.right = shadowExtent;
dirLight.shadow.camera.top = shadowExtent;
dirLight.shadow.camera.bottom = -shadowExtent;
scene.add(dirLight);
scene.add(dirLight.target);

let playerState = {
    gender: 'male',
    level: 1,
    hp: 100,
    maxHp: 100,
    gold: 350,
    currentWeapon: 'Pistol Standard',
    weaponType: 'bullet',
    weaponDmg: 30,
    mode: 'walk',
    activeVehicle: null,
    isGameOver: false,
    isVictory: false,
    isPaused: true, // Tahan sampai karakter dipilih
    velocityY: 0,
    isGrounded: true
};

const collisionBoxes = [];
let terrainMesh;
const dynamicEnvironment = [];
const activeParticles = [];
let victoryAutoTimer = null;
let victoryCountdownInterval = null;

function getTerrainHeight(x, z) {
    return Math.sin(x * 0.04) * Math.cos(z * 0.04) * (currentLevelData.level * 1.8);
}

function createProceduralTerrainTexture(levelObj) {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#' + levelObj.color.toString(16).padStart(6, '0');
    ctx.fillRect(0, 0, 256, 256);

    for (let i = 0; i < 1800; i++) {
        const x = Math.random() * 256;
        const y = Math.random() * 256;
        const r = 1 + Math.random() * 3.5;
        ctx.fillStyle = levelObj.level === 6
            ? (Math.random() > 0.85 ? 'rgba(251, 146, 60, 0.48)' : 'rgba(15, 23, 42, 0.25)')
            : (Math.random() > 0.5 ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.12)');
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
    }

    if (levelObj.level === 7) {
        ctx.strokeStyle = 'rgba(129, 140, 248, 0.35)';
        ctx.lineWidth = 1;
        for (let g = 0; g <= 256; g += 32) {
            ctx.beginPath(); ctx.moveTo(g, 0); ctx.lineTo(g, 256); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(0, g); ctx.lineTo(256, g); ctx.stroke();
        }
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(28, 28);
    return tex;
}

function spawnExplosionEffect(pos, color = 0xf97316, count = 14) {
    const ring = new THREE.Mesh(
        new THREE.SphereGeometry(4.2, 18, 18),
        new THREE.MeshBasicMaterial({ color: color, transparent: true, opacity: 0.72 })
    );
    ring.position.copy(pos);
    scene.add(ring);
    setTimeout(() => scene.remove(ring), 240);

    for (let i = 0; i < count; i++) {
        const p = new THREE.Mesh(
            new THREE.BoxGeometry(0.35, 0.35, 0.35),
            new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xfde047 : color })
        );
        p.position.copy(pos);
        const vel = new THREE.Vector3(
            (Math.random() - 0.5) * 0.85,
            Math.random() * 0.65 + 0.15,
            (Math.random() - 0.5) * 0.85
        );
        scene.add(p);
        activeParticles.push({ mesh: p, vel, life: 28 });
    }
}

function appendGameLog(msg, sql = '') {
    const logEl = document.getElementById('gameLog');
    if (logEl) logEl.innerHTML += `<br>[Level ${currentLevelData.level}] ${msg}`;
    const sqlEl = document.getElementById('sqlLog');
    if (sqlEl && sql) sqlEl.innerHTML += `<br>${sql}`;
}

// FUNGSI MULTI-VEGETASI LENGKAP
function createVariedFlora(x, z, lvl) {
    let floraType = Math.floor(Math.random() * 4);
    const floraGroup = new THREE.Group();

    if (floraType === 0) {
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.45, 3.0, 6), new THREE.MeshStandardMaterial({ color: 0x5c4033, roughness: 0.9 }));
        trunk.position.y = 1.5; trunk.castShadow = true; floraGroup.add(trunk);
        const foliage1 = new THREE.Mesh(new THREE.ConeGeometry(2.4, 3.2, 7), new THREE.MeshStandardMaterial({ color: lvl === 3 ? 0xf8fafc : 0x166534, roughness: 0.85, flatShading: true }));
        foliage1.position.y = 3.5; foliage1.castShadow = true; floraGroup.add(foliage1);
    } else if (floraType === 1) {
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.45, 2.2, 6), new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.9 }));
        trunk.position.y = 1.1; trunk.castShadow = true; floraGroup.add(trunk);
        const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(2.2), new THREE.MeshStandardMaterial({ color: lvl === 6 ? 0xea580c : 0x22c55e, roughness: 0.8, flatShading: true }));
        crown.position.y = 3.2; crown.castShadow = true; floraGroup.add(crown);
    } else if (floraType === 2) {
        const bush = new THREE.Mesh(new THREE.SphereGeometry(1.2, 7, 7), new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.9 }));
        bush.position.set(0, 0.8, 0); bush.scale.set(1.4, 0.9, 1.2); bush.castShadow = true; floraGroup.add(bush);
        const flower = new THREE.Mesh(new THREE.SphereGeometry(0.3, 5, 5), new THREE.MeshStandardMaterial({ color: 0xf43f5e }));
        flower.position.set(0.4, 1.3, 0.3); floraGroup.add(flower);
    } else {
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.3, 4.0, 6), new THREE.MeshStandardMaterial({ color: 0x854d0e, roughness: 0.9 }));
        trunk.position.y = 2.0; trunk.rotation.z = 0.05; trunk.castShadow = true; floraGroup.add(trunk);
        for (let d = 0; d < 4; d++) {
            const leaf = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.08, 0.6), new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.8 }));
            leaf.position.y = 3.8; leaf.rotation.y = (Math.PI / 2) * d; leaf.rotation.x = 0.35;
            floraGroup.add(leaf);
        }
    }

    let groundY = getTerrainHeight(x, z);
    floraGroup.position.set(x, groundY, z);
    floraGroup.updateMatrixWorld(true);
    collisionBoxes.push(new THREE.Box3().setFromObject(floraGroup));
    return floraGroup;
}

function buildEnvironmentForLevel(levelObj) {
    dynamicEnvironment.forEach(obj => scene.remove(obj));
    dynamicEnvironment.length = 0;
    collisionBoxes.length = 0;

    scene.background.setHex(levelObj.fogColor);
    scene.fog.color.setHex(levelObj.fogColor);

    if (terrainMesh) scene.remove(terrainMesh);
    const terrainGeo = new THREE.PlaneGeometry(550, 550, 80, 80);
    terrainGeo.rotateX(-Math.PI / 2);

    const posAttr = terrainGeo.attributes.position;
    for (let i = 0; i < posAttr.count; i++) {
        let x = posAttr.getX(i);
        let z = posAttr.getZ(i);
        let y = getTerrainHeight(x, z);
        posAttr.setY(i, y);
    }
    terrainGeo.computeVertexNormals();

    const terrainMat = new THREE.MeshStandardMaterial({
        map: createProceduralTerrainTexture(levelObj),
        roughness: 0.82,
        metalness: levelObj.level === 7 ? 0.35 : 0.08,
        flatShading: true
    });
    terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
    terrainMesh.receiveShadow = true;
    scene.add(terrainMesh);
    dynamicEnvironment.push(terrainMesh);

    for (let t = 0; t < 70; t++) {
        let rx = (Math.random() - 0.5) * 400;
        let rz = (Math.random() - 0.5) * 400;
        if (Math.abs(rx) > 22 || Math.abs(rz) > 22) {
            let tree = createVariedFlora(rx, rz, levelObj.level);
            scene.add(tree);
            dynamicEnvironment.push(tree);
        }
    }
}

// 4. MODEL KARAKTER 3D LENGKAP
function createCharacterMesh(gender = 'male', type = 'player') {
    const charGroup = new THREE.Group();
    const isEnemy = (type === 'enemy');

    const skinMat = new THREE.MeshStandardMaterial({ color: isEnemy ? 0xb45309 : 0xffdbac, roughness: 0.6 });

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.7, 16, 16), skinMat);
    head.position.y = 1.85; head.scale.set(1, 1.1, 1); head.castShadow = true; charGroup.add(head);

    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x000000 });
    const lEye = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), eyeMat);
    lEye.position.set(0.25, 1.95, 0.6); charGroup.add(lEye);
    const rEye = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), eyeMat);
    rEye.position.set(-0.25, 1.95, 0.6); charGroup.add(rEye);

    let clothColor = isEnemy ? 0x991b1b : (gender === 'male' ? 0x0284c7 : 0xdb2777);
    const clothMat = new THREE.MeshStandardMaterial({ color: clothColor, roughness: 0.5 });

    if (isEnemy) {
        const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 0.22, 16), new THREE.MeshStandardMaterial({ color: 0x0f172a }));
        hat.position.y = 2.45; charGroup.add(hat);
    } else if (gender === 'male') {
        const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.15, 16), new THREE.MeshStandardMaterial({ color: 0x78350f }));
        hat.position.y = 2.45; charGroup.add(hat);
    } else {
        const bow = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.35, 0.25), new THREE.MeshStandardMaterial({ color: 0xf43f5e }));
        bow.position.set(0, 2.45, 0.3); charGroup.add(bow);
    }

    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.38, 1.0, 12), clothMat);
    body.position.y = 1.05; body.castShadow = true; charGroup.add(body);

    const legGeo = new THREE.CylinderGeometry(0.13, 0.1, 0.7, 8);
    const legMat = new THREE.MeshStandardMaterial({ color: 0x1e293b });

    const leftLegGroup = new THREE.Group();
    leftLegGroup.position.set(0.22, 0.7, 0); leftLegGroup.name = "leftLegGroup";
    const leftLegMesh = new THREE.Mesh(legGeo, legMat); leftLegMesh.position.y = -0.35; leftLegMesh.castShadow = true;
    leftLegGroup.add(leftLegMesh); charGroup.add(leftLegGroup);

    const rightLegGroup = new THREE.Group();
    rightLegGroup.position.set(-0.22, 0.7, 0); rightLegGroup.name = "rightLegGroup";
    const rightLegMesh = new THREE.Mesh(legGeo, legMat); rightLegMesh.position.y = -0.35; rightLegMesh.castShadow = true;
    rightLegGroup.add(rightLegMesh); charGroup.add(rightLegGroup);

    const leftArmGroup = new THREE.Group();
    leftArmGroup.position.set(0.52, 1.45, 0); leftArmGroup.name = "leftArmGroup";
    const sleeveLeft = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.1, 0.5, 8), clothMat);
    sleeveLeft.position.y = -0.25; sleeveLeft.castShadow = true; leftArmGroup.add(sleeveLeft);
    charGroup.add(leftArmGroup);

    const rightArmGroup = new THREE.Group();
    rightArmGroup.position.set(-0.52, 1.45, 0); rightArmGroup.name = "rightArmGroup";
    const sleeveRight = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.1, 0.5, 8), clothMat);
    sleeveRight.position.y = -0.25; sleeveRight.castShadow = true; rightArmGroup.add(sleeveRight);

    const gun = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.2, 0.75), new THREE.MeshStandardMaterial({ color: isEnemy ? 0xef4444 : 0x0f172a }));
    gun.position.set(0, -0.4, 0.28); rightArmGroup.add(gun);
    charGroup.add(rightArmGroup);

    return charGroup;
}

buildEnvironmentForLevel(currentLevelData);

let playerGroup = createCharacterMesh('male', 'player');
playerGroup.position.set(0, getTerrainHeight(0, 0), 0);
scene.add(playerGroup);

// KENDARAAN
const planes = [];
function createStandardPlane(x, z, colorMain, name) {
    const planeGroup = new THREE.Group();
    const fuselage = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.65, 6.5, 12), new THREE.MeshStandardMaterial({ color: colorMain, metalness: 0.4, roughness: 0.35 }));
    fuselage.rotation.x = Math.PI / 2; fuselage.position.y = 1.2; fuselage.castShadow = true; planeGroup.add(fuselage);

    const wing = new THREE.Mesh(new THREE.BoxGeometry(9.5, 0.12, 1.9), new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 }));
    wing.position.set(0, 1.45, 0); wing.castShadow = true; planeGroup.add(wing);

    const prop = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.2, 0.06), new THREE.MeshStandardMaterial({ color: 0x0f172a }));
    prop.position.set(0, 1.2, 3.3); prop.name = "propeller"; planeGroup.add(prop);

    let gy = getTerrainHeight(x, z);
    planeGroup.position.set(x, gy, z);
    planeGroup.userData = { name: name, isPlane: true };
    scene.add(planeGroup); planes.push(planeGroup);
}
createStandardPlane(-20, 15, 0xef4444, "Pesawat Merah-Putih");
createStandardPlane(40, -30, 0x3b82f6, "Jet Tempur Alpha");

const bullets = [];
const bombs = [];
const enemyBullets = [];
let enemies = [];

function spawnEnemiesForLevel(count) {
    enemies.forEach(e => scene.remove(e));
    enemies = [];
    for (let i = 0; i < count; i++) {
        let enemy = createCharacterMesh('male', 'enemy');
        let rx = (Math.random() - 0.5) * 300;
        let rz = (Math.random() - 0.5) * 300;
        let gy = getTerrainHeight(rx, rz);
        enemy.position.set(rx, gy, rz);
        enemy.userData = { hp: 50 + (currentLevelData.level * 15), shootCooldown: Math.random() * 80 };
        scene.add(enemy);
        enemies.push(enemy);
    }
    updateHUD();
}
spawnEnemiesForLevel(currentLevelData.enemies);

// KOIN & KRISTAL HP
const coins = [];
const coinGeo = new THREE.CylinderGeometry(0.5, 0.5, 0.12, 12);
const coinMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.8, roughness: 0.2 });

function spawnCoins(amount = 55) {
    coins.forEach(c => scene.remove(c));
    coins.length = 0;
    for (let i = 0; i < amount; i++) {
        const coin = new THREE.Mesh(coinGeo, coinMat);
        let rx = (Math.random() - 0.5) * 350;
        let rz = (Math.random() - 0.5) * 350;
        let gy = getTerrainHeight(rx, rz) + 0.6;
        coin.position.set(rx, gy, rz);
        coin.rotation.x = Math.PI / 2;
        scene.add(coin); coins.push(coin);
    }
}
spawnCoins(55);

const lifeCrystals = [];
const crystalGeo = new THREE.OctahedronGeometry(0.7);
const crystalMat = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0x991b1b, roughness: 0.2 });

function spawnCrystals(amount = 25) {
    lifeCrystals.forEach(c => scene.remove(c));
    lifeCrystals.length = 0;
    for (let i = 0; i < amount; i++) {
        const crystal = new THREE.Mesh(crystalGeo, crystalMat);
        let rx = (Math.random() - 0.5) * 350;
        let rz = (Math.random() - 0.5) * 350;
        let gy = getTerrainHeight(rx, rz) + 0.8;
        crystal.position.set(rx, gy, rz);
        scene.add(crystal); lifeCrystals.push(crystal);
    }
}
spawnCrystals(25);

// RADAR MINIMAP
const minimapCanvas = document.getElementById('minimapCanvas');
const ctxMap = minimapCanvas ? minimapCanvas.getContext('2d') : null;

function renderMinimap() {
    if (!ctxMap || !minimapCanvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const size = minimapCanvas.width / dpr;
    const center = size / 2;
    const radius = center - 4;
    const scale = size / 380;

    ctxMap.clearRect(0, 0, size, size);

    ctxMap.fillStyle = '#38bdf8';
    ctxMap.beginPath();
    ctxMap.arc(center, center, Math.max(3.5, size * 0.038), 0, Math.PI * 2);
    ctxMap.fill();

    ctxMap.fillStyle = '#ef4444';
    enemies.forEach(e => {
        const dx = (e.position.x - playerGroup.position.x) * scale;
        const dz = (e.position.z - playerGroup.position.z) * scale;
        if (Math.hypot(dx, dz) < radius) {
            ctxMap.beginPath();
            ctxMap.arc(center + dx, center + dz, Math.max(2.5, size * 0.025), 0, Math.PI * 2);
            ctxMap.fill();
        }
    });

    ctxMap.fillStyle = '#fbbf24';
    planes.forEach(p => {
        const px = (p.position.x - playerGroup.position.x) * scale;
        const pz = (p.position.z - playerGroup.position.z) * scale;
        if (Math.hypot(px, pz) < radius) {
            ctxMap.beginPath();
            ctxMap.arc(center + px, center + pz, Math.max(3, size * 0.03), 0, Math.PI * 2);
            ctxMap.fill();
        }
    });
}

function enemyShoot(enemy) {
    playSound('shoot');
    const bullet = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 8), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
    let dir = new THREE.Vector3().subVectors(playerGroup.position, enemy.position).normalize();
    bullet.position.copy(enemy.position).add(new THREE.Vector3(0, 1.2, 0));
    bullet.userData = { dir: dir, life: 80 };
    scene.add(bullet); enemyBullets.push(bullet);
}

function reducePlayerHp(amount) {
    if (playerState.isGameOver || playerState.isVictory) return;
    playerState.hp -= amount;
    if (playerState.hp <= 0) {
        playerState.hp = 0; playerState.isGameOver = true;
        document.getElementById('gameOverScreen').style.display = 'flex';
        playSound('hit');
    } else {
        playSound('hit'); showToast("Terkena Serangan Musuh! (-" + amount + " HP)");
    }
    updateHUD();
}

function checkLevelVictory() {
    if (playerState.isVictory || playerState.isGameOver) return;
    if (enemies.length > 0) return;

    playerState.isVictory = true;
    playerState.isPaused = true;
    resetJoystick();

    const bonus = 100 + currentLevelData.level * 50;
    playerState.gold += bonus;
    updateHUD();
    playSound('win');

    const hasNext = currentLevelData.level < gameLevels.length;
    const screen = document.getElementById('victoryScreen');
    const sub = document.getElementById('victorySubtitle');
    const bonusEl = document.getElementById('victoryBonus');
    const nextBtn = document.getElementById('btnNextLevel');
    const cdEl = document.getElementById('victoryCountdown');

    if (sub) {
        sub.innerText = hasNext
            ? `Semua musuh di Level ${currentLevelData.level} (${currentLevelData.name}) berhasil dikalahkan!`
            : `Luar biasa! Semua musuh di Level Terakhir (${currentLevelData.name}) telah ditaklukkan!`;
    }
    if (bonusEl) bonusEl.innerText = `Bonus +${bonus} Gold`;
    if (nextBtn) {
        nextBtn.innerHTML = hasNext
            ? '<i class="bi bi-arrow-right-circle-fill me-2"></i>Lanjut ke Level Berikutnya'
            : '<i class="bi bi-arrow-repeat me-2"></i>Ulang dari Level 1';
    }
    if (screen) screen.style.display = 'flex';

    appendGameLog(
        `SELAMAT ANDA MENANG! Bonus +${bonus} Gold.`,
        `UPDATE player_progress SET level = ${hasNext ? currentLevelData.level + 1 : 1}, gold = ${playerState.gold};`
    );

    let sisaDetik = 3;
    if (cdEl) {
        cdEl.innerText = hasNext
            ? `Otomatis lanjut ke Level ${currentLevelData.level + 1} dalam ${sisaDetik} detik...`
            : `Otomatis mengulang dari Level 1 dalam ${sisaDetik} detik...`;
    }

    clearInterval(victoryCountdownInterval);
    clearTimeout(victoryAutoTimer);

    victoryCountdownInterval = setInterval(() => {
        sisaDetik -= 1;
        if (cdEl && sisaDetik > 0) {
            cdEl.innerText = hasNext
                ? `Otomatis lanjut ke Level ${currentLevelData.level + 1} dalam ${sisaDetik} detik...`
                : `Otomatis mengulang dari Level 1 dalam ${sisaDetik} detik...`;
        }
    }, 1000);

    victoryAutoTimer = setTimeout(() => {
        if (playerState.isVictory) advanceToNextLevel();
    }, 3200);
}

function advanceToNextLevel() {
    clearInterval(victoryCountdownInterval);
    clearTimeout(victoryAutoTimer);

    const screen = document.getElementById('victoryScreen');
    if (screen) screen.style.display = 'none';

    const nextLevel = currentLevelData.level < gameLevels.length ? currentLevelData.level + 1 : 1;
    playerState.isVictory = false;
    playerState.hp = Math.min(playerState.maxHp, playerState.hp + 25);
    playerGroup.position.set(0, getTerrainHeight(0, 0), 0);
    updateHUD();
    selectLevel(nextLevel);
}

// 5. KATALOG BANGUNAN, KEBUN & TOKO SENJATA
function openBuildMenu(category) {
    playerState.isPaused = true;
    const modal = document.getElementById('buildModal');
    const title = document.getElementById('modalTitle');
    const optionsContainer = document.getElementById('buildOptionsContainer');
    optionsContainer.innerHTML = '';

    if (category === 'house') {
        title.innerText = "Pilih Rumah & Benteng";
        let options = [
            { name: "Cottage Kayu Klasik", cost: 60, type: "house_classic" },
            { name: "Villa Modern Luxury", cost: 150, type: "house_modern" },
            { name: "Benteng Batu Pertahanan", cost: 200, type: "fort_stone" },
            { name: "Menara Pengintai Tinggi", cost: 120, type: "tower_watch" }
        ];
        options.forEach(opt => {
            optionsContainer.innerHTML += `<button class="btn btn-outline-info p-3 text-start text-white border-2 m-2" style="width: 220px;" onclick="buildSelectedObject('${opt.type}', ${opt.cost})">
                <div class="fw-bold fs-6">${opt.name}</div>
                <small class="text-warning fw-bold">Biaya: ${opt.cost} Gold</small>
            </button>`;
        });
    } else if (category === 'farm') {
        title.innerText = "Sawah & Kebun";
        let options = [
            { name: "Sawah Padi Subur", cost: 30, type: "farm_padi" },
            { name: "Kebun Buah Apel", cost: 50, type: "farm_apple" },
            { name: "Kebun Wortel Segar", cost: 40, type: "farm_carrot" },
            { name: "Taman Bunga Indah", cost: 35, type: "farm_flower" }
        ];
        options.forEach(opt => {
            optionsContainer.innerHTML += `<button class="btn btn-outline-success p-3 text-start text-white border-2 m-2" style="width: 220px;" onclick="buildSelectedObject('${opt.type}', ${opt.cost})">
                <div class="fw-bold fs-6">${opt.name}</div>
                <small class="text-warning fw-bold">Biaya: ${opt.cost} Gold</small>
            </button>`;
        });
    } else if (category === 'weapon') {
        title.innerText = "Toko Senjata & Peledak";
        let items = [
            { name: "Pistol Standard", cost: 0, dmg: 30, type: "bullet" },
            { name: "Submachine Gun (SMG)", cost: 90, dmg: 45, type: "bullet" },
            { name: "Shotgun Sebar", cost: 140, dmg: 70, type: "shotgun" },
            { name: "Assault Rifle AK-47", cost: 180, dmg: 65, type: "bullet" },
            { name: "Peluncur Roket (Bazooka)", cost: 260, dmg: 120, type: "rocket" },
            { name: "Bom Granat Peledak (AoE)", cost: 300, dmg: 180, type: "bomb" }
        ];
        items.forEach(item => {
            optionsContainer.innerHTML += `<button class="btn btn-outline-warning p-3 text-start text-white border-2 m-2" style="width: 220px;" onclick="buyWeapon('${item.name}', ${item.cost}, ${item.dmg}, '${item.type}')">
                <div class="fw-bold fs-6">${item.name}</div>
                <small class="text-danger fw-bold">Damage: ${item.dmg}</small><br>
                <small class="text-warning fw-bold">Harga: ${item.cost} Gold</small>
            </button>`;
        });
    }
    modal.style.display = 'flex';
}

function closeBuildModal() {
    document.getElementById('buildModal').style.display = 'none';
    playerState.isPaused = false;
}

function buyWeapon(name, cost, dmg, type) {
    if (playerState.gold < cost) { showToast("Gold tidak cukup!"); closeBuildModal(); return; }
    playerState.gold -= cost;
    playerState.currentWeapon = name;
    playerState.weaponDmg = dmg;
    playerState.weaponType = type;
    document.getElementById('hudWeapon').innerText = name; updateHUD(); closeBuildModal();
    showToast("Berhasil membeli " + name + "!");
}

function buildSelectedObject(type, cost) {
    if (playerState.gold < cost) { showToast("Gold tidak cukup!"); closeBuildModal(); return; }
    playerState.gold -= cost; updateHUD(); closeBuildModal();

    let forward = new THREE.Vector3(0, 0, 1).applyAxisAngle(new THREE.Vector3(0, 1, 0), playerGroup.rotation.y);
    let targetPos = playerGroup.position.clone().add(forward.multiplyScalar(6.0));
    let groundY = getTerrainHeight(targetPos.x, targetPos.z);
    targetPos.y = groundY;

    let objGroup = new THREE.Group();

    if (type === 'house_classic') {
        const wall = new THREE.Mesh(new THREE.BoxGeometry(4, 2.8, 4), new THREE.MeshStandardMaterial({ color: 0x854d0e }));
        wall.position.y = 1.4; wall.castShadow = true; objGroup.add(wall);
        const roof = new THREE.Mesh(new THREE.ConeGeometry(3.5, 2.0, 4), new THREE.MeshStandardMaterial({ color: 0x991b1b }));
        roof.position.y = 3.8; roof.rotation.y = Math.PI / 4; roof.castShadow = true; objGroup.add(roof);
    } else if (type === 'house_modern') {
        const wall = new THREE.Mesh(new THREE.BoxGeometry(5, 3.5, 5), new THREE.MeshStandardMaterial({ color: 0xf8fafc }));
        wall.position.y = 1.75; wall.castShadow = true; objGroup.add(wall);
        const glass = new THREE.Mesh(new THREE.BoxGeometry(2.5, 1.8, 0.2), new THREE.MeshStandardMaterial({ color: 0x38bdf8 }));
        glass.position.set(0, 2.0, 2.51); objGroup.add(glass);
    } else if (type === 'fort_stone') {
        const wall = new THREE.Mesh(new THREE.BoxGeometry(6, 3.0, 1.2), new THREE.MeshStandardMaterial({ color: 0x475569 }));
        wall.position.y = 1.5; wall.castShadow = true; objGroup.add(wall);
    } else if (type === 'tower_watch') {
        const tower = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.5, 7.0, 8), new THREE.MeshStandardMaterial({ color: 0x334155 }));
        tower.position.y = 3.5; tower.castShadow = true; objGroup.add(tower);
    } else if (type === 'farm_padi') {
        const soil = new THREE.Mesh(new THREE.BoxGeometry(5, 0.2, 5), new THREE.MeshStandardMaterial({ color: 0x78350f }));
        soil.position.y = 0.1; objGroup.add(soil);
        for (let rx = -1.8; rx <= 1.8; rx += 1.2) {
            for (let rz = -1.8; rz <= 1.8; rz += 1.2) {
                const plant = new THREE.Mesh(new THREE.ConeGeometry(0.3, 1.0, 4), new THREE.MeshStandardMaterial({ color: 0x84cc16 }));
                plant.position.set(rx, 0.6, rz); objGroup.add(plant);
            }
        }
    } else if (type === 'farm_apple') {
        const tree = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.4, 2.5, 6), new THREE.MeshStandardMaterial({ color: 0x5c4033 }));
        tree.position.y = 1.25; objGroup.add(tree);
        const leaves = new THREE.Mesh(new THREE.SphereGeometry(1.6, 8, 8), new THREE.MeshStandardMaterial({ color: 0x16a34a }));
        leaves.position.y = 2.8; objGroup.add(leaves);
        const apple = new THREE.Mesh(new THREE.SphereGeometry(0.25, 6, 6), new THREE.MeshStandardMaterial({ color: 0xef4444 }));
        apple.position.set(0.6, 2.8, 1.2); objGroup.add(apple);
    } else if (type === 'farm_carrot') {
        const soil = new THREE.Mesh(new THREE.BoxGeometry(4, 0.2, 4), new THREE.MeshStandardMaterial({ color: 0x451a03 }));
        soil.position.y = 0.1; objGroup.add(soil);
        for (let rx = -1.2; rx <= 1.2; rx += 1.2) {
            for (let rz = -1.2; rz <= 1.2; rz += 1.2) {
                const carrot = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.8, 5), new THREE.MeshStandardMaterial({ color: 0xf97316 }));
                carrot.position.set(rx, 0.4, rz); carrot.rotation.x = Math.PI; objGroup.add(carrot);
            }
        }
    } else if (type === 'farm_flower') {
        const patch = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 2.5, 0.15, 12), new THREE.MeshStandardMaterial({ color: 0x15803d }));
        patch.position.y = 0.08; objGroup.add(patch);
        const flower = new THREE.Mesh(new THREE.DodecahedronGeometry(0.5), new THREE.MeshStandardMaterial({ color: 0xec4899 }));
        flower.position.set(0, 0.5, 0); objGroup.add(flower);
    }

    objGroup.position.copy(targetPos);
    scene.add(objGroup);
    collisionBoxes.push(new THREE.Box3().setFromObject(objGroup));
    playSound('coin'); showToast("Berhasil membangun " + type + "!");
}

function openLevelSelect() {
    clearInterval(victoryCountdownInterval);
    clearTimeout(victoryAutoTimer);
    document.getElementById('victoryScreen').style.display = 'none';
    playerState.isVictory = false;
    playerState.isPaused = true;

    const modal = document.getElementById('levelSelectModal');
    const levelContainer = document.getElementById('levelContainer');
    levelContainer.innerHTML = '';

    gameLevels.forEach(lvl => {
        let activeBadge = (currentLevelData.level === lvl.level) ? '<span class="badge bg-success ms-2">Aktif</span>' : '';
        const hexColor = '#' + lvl.color.toString(16).padStart(6, '0');
        levelContainer.innerHTML += `
            <div class="card bg-secondary text-white p-3 m-1" style="width: 220px; cursor: pointer; border: 2px solid ${hexColor};" onclick="selectLevel(${lvl.level})">
                <h5>Level ${lvl.level} ${activeBadge}</h5>
                <h6 class="text-info">${lvl.name}</h6>
                <p class="small mb-1">Kesulitan: <strong>${lvl.difficulty}</strong></p>
                <p class="small text-warning mb-0">Musuh: ${lvl.enemies} Unit</p>
            </div>
        `;
    });
    modal.style.display = 'flex';
}

function selectLevel(lvlNum) {
    currentLevelData = gameLevels.find(l => l.level === lvlNum);
    document.getElementById('hudLevel').innerText = currentLevelData.level;
    document.getElementById('hudLocationName').innerText = currentLevelData.name;

    buildEnvironmentForLevel(currentLevelData);
    spawnEnemiesForLevel(currentLevelData.enemies);
    spawnCoins(55);
    spawnCrystals(25);

    document.getElementById('levelSelectModal').style.display = 'none';
    playerState.isVictory = false;
    playerState.isPaused = false;
    showToast("Level " + lvlNum + " (" + currentLevelData.name + ") siap dimainkan!");
}

// 6. KONTROL KEYBOARD + MOBILE TOUCH
const keys = { w: false, a: false, s: false, d: false, space: false, shift: false };
const mobileInput = { x: 0, y: 0, active: false, pointerId: null };
let walkCycle = 0;

window.addEventListener('keydown', (e) => {
    if (playerState.isPaused) return;
    let k = e.key.toLowerCase();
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
    let k = e.key.toLowerCase();
    if (k === 'w' || e.key === 'ArrowUp') keys.w = false;
    if (k === 's' || e.key === 'ArrowDown') keys.s = false;
    if (k === 'a' || e.key === 'ArrowLeft') keys.a = false;
    if (k === 'd' || e.key === 'ArrowRight') keys.d = false;
    if (e.code === 'Space') keys.space = false;
    if (e.key === 'Shift') keys.shift = false;
});

function interactVehicle() {
    const badge = document.getElementById('vehicleStatusBadge');
    if (playerState.mode === 'walk') {
        let closestPlane = null, minDist = 999;
        planes.forEach(p => {
            let d = playerGroup.position.distanceTo(p.position);
            if (d < minDist) { minDist = d; closestPlane = p; }
        });
        if (closestPlane && minDist < 7.0) {
            playerState.mode = 'plane';
            playerState.activeVehicle = closestPlane;
            if (badge) badge.innerHTML = '<i class="bi bi-airplane-fill text-info"></i> ' + closestPlane.userData.name;
            showToast("Naik " + closestPlane.userData.name + "!");
        } else {
            showToast("Dekati pesawat terlebih dahulu!");
        }
    } else {
        playerState.mode = 'walk';
        playerState.activeVehicle = null;
        if (badge) badge.innerHTML = '<i class="bi bi-person-walking text-success"></i> Jalan Kaki';
        showToast("Turun dari kendaraan.");
    }
}

function shootBullet() {
    if (playerState.isPaused || playerState.isGameOver || playerState.isVictory) return;
    let forward = new THREE.Vector3(0, 0, 1).applyAxisAngle(new THREE.Vector3(0, 1, 0), playerGroup.rotation.y);
    let startPos = playerGroup.position.clone().add(new THREE.Vector3(0, 1.2, 0));

    if (playerState.weaponType === 'bomb') {
        playSound('bomb');
        const bombMesh = new THREE.Mesh(new THREE.SphereGeometry(0.45, 12, 12), new THREE.MeshStandardMaterial({ color: 0x111827 }));
        bombMesh.position.copy(startPos);
        bombMesh.userData = { dir: forward, velocityY: 0.25, life: 90, damage: playerState.weaponDmg };
        scene.add(bombMesh); bombs.push(bombMesh);
    } else if (playerState.weaponType === 'shotgun') {
        playSound('shoot');
        for (let i = -1; i <= 1; i++) {
            let spreadDir = forward.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), i * 0.15);
            const bullet = new THREE.Mesh(new THREE.SphereGeometry(0.25, 8, 8), new THREE.MeshBasicMaterial({ color: 0xf59e0b }));
            bullet.position.copy(startPos);
            bullet.userData = { dir: spreadDir, life: 40, damage: playerState.weaponDmg };
            scene.add(bullet); bullets.push(bullet);
        }
    } else {
        playSound('shoot');
        const bullet = new THREE.Mesh(new THREE.SphereGeometry(0.3, 8, 8), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
        bullet.position.copy(startPos);
        bullet.userData = { dir: forward, life: 60, damage: playerState.weaponDmg };
        scene.add(bullet); bullets.push(bullet);
    }
}

// 7. RESIZE & KONTROL VIRTUAL JOYSTICK
function syncViewportSize() {
    if (!container || !renderer || !camera) return;
    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 320);

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);

    if (minimapCanvas && minimapCanvas.parentElement) {
        const size = Math.max(minimapCanvas.parentElement.clientWidth, 72);
        minimapCanvas.width = Math.round(size * dpr);
        minimapCanvas.height = Math.round(size * dpr);
        if (ctxMap) ctxMap.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
}

window.addEventListener('resize', syncViewportSize);
window.addEventListener('orientationchange', () => setTimeout(syncViewportSize, 150));
syncViewportSize();

const joystickZone = document.getElementById('joystickZone');
const joystickStick = document.getElementById('joystickStick');

function resetJoystick() {
    mobileInput.x = 0;
    mobileInput.y = 0;
    mobileInput.active = false;
    mobileInput.pointerId = null;
    if (joystickStick) {
        joystickStick.style.transform = 'translate(-50%, -50%)';
    }
}

function updateJoystickFromClient(clientX, clientY) {
    if (!joystickZone || !joystickStick) return;
    const rect = joystickZone.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxRadius = rect.width * 0.34;

    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);

    if (dist > maxRadius && dist > 0) {
        dx = (dx / dist) * maxRadius;
        dy = (dy / dist) * maxRadius;
    }

    mobileInput.x = maxRadius > 0 ? dx / maxRadius : 0;
    mobileInput.y = maxRadius > 0 ? dy / maxRadius : 0;
    joystickStick.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
}

if (joystickZone) {
    joystickZone.addEventListener('pointerdown', (e) => {
        if (playerState.isPaused || playerState.isGameOver) return;
        e.preventDefault();
        joystickZone.setPointerCapture(e.pointerId);
        mobileInput.active = true;
        mobileInput.pointerId = e.pointerId;
        updateJoystickFromClient(e.clientX, e.clientY);
    });

    joystickZone.addEventListener('pointermove', (e) => {
        if (!mobileInput.active || e.pointerId !== mobileInput.pointerId) return;
        e.preventDefault();
        updateJoystickFromClient(e.clientX, e.clientY);
    });

    const endJoystick = (e) => {
        if (e.pointerId === mobileInput.pointerId) resetJoystick();
    };
    joystickZone.addEventListener('pointerup', endJoystick);
    joystickZone.addEventListener('pointercancel', endJoystick);
}

function bindHoldButton(id, keyName) {
    const btn = document.getElementById(id);
    if (!btn) return;
    const press = (e) => {
        if (playerState.isPaused || playerState.isGameOver) return;
        e.preventDefault();
        keys[keyName] = true;
    };
    const release = (e) => {
        e.preventDefault();
        keys[keyName] = false;
    };
    btn.addEventListener('pointerdown', press);
    btn.addEventListener('pointerup', release);
    btn.addEventListener('pointercancel', release);
    btn.addEventListener('pointerleave', release);
}

bindHoldButton('btnAscend', 'space');
bindHoldButton('btnDescend', 'shift');

const btnVehicle = document.getElementById('btnVehicle');
if (btnVehicle) {
    btnVehicle.addEventListener('pointerdown', (e) => {
        if (playerState.isPaused || playerState.isGameOver) return;
        e.preventDefault();
        interactVehicle();
    });
}

const btnFire = document.getElementById('btnFire');
if (btnFire) {
    btnFire.addEventListener('pointerdown', (e) => {
        if (playerState.isPaused || playerState.isGameOver) return;
        e.preventDefault();
        shootBullet();
    });
}

// 8. GAME LOOP UTAMA
function animate() {
    requestAnimationFrame(animate);

    for (let i = activeParticles.length - 1; i >= 0; i--) {
        const p = activeParticles[i];
        p.mesh.position.add(p.vel);
        p.vel.y -= 0.03;
        p.life -= 1;
        if (p.life <= 0) {
            scene.remove(p.mesh);
            activeParticles.splice(i, 1);
        }
    }

    if (playerState.isPaused || playerState.isGameOver) {
        renderer.render(scene, camera);
        return;
    }

    let speed = (playerState.mode === 'plane' ? 0.95 : 0.38) * currentLevelData.speedMultiplier;
    const inputX = Math.max(-1, Math.min(1, (keys.d ? 1 : 0) - (keys.a ? 1 : 0) + mobileInput.x));
    const inputZ = Math.max(-1, Math.min(1, (keys.s ? 1 : 0) - (keys.w ? 1 : 0) + mobileInput.y));
    const deadzone = 0.14;
    const moveX = Math.abs(inputX) > deadzone ? inputX * speed : 0;
    const moveZ = Math.abs(inputZ) > deadzone ? inputZ * speed : 0;

    if (moveX !== 0 || moveZ !== 0) {
        playerGroup.position.x += moveX;
        playerGroup.position.z += moveZ;
        playerGroup.rotation.y = Math.atan2(moveX, moveZ);

        if (playerState.mode === 'walk') {
            playerGroup.position.y = getTerrainHeight(playerGroup.position.x, playerGroup.position.z);

            walkCycle += 0.35;
            let lLeg = playerGroup.getObjectByName("leftLegGroup");
            let rLeg = playerGroup.getObjectByName("rightLegGroup");
            let lArm = playerGroup.getObjectByName("leftArmGroup");
            let rArm = playerGroup.getObjectByName("rightArmGroup");

            if (lLeg && rLeg) {
                lLeg.rotation.x = Math.sin(walkCycle) * 0.6;
                rLeg.rotation.x = -Math.sin(walkCycle) * 0.6;
            }
            if (lArm && rArm) {
                lArm.rotation.x = -Math.sin(walkCycle) * 0.5;
                rArm.rotation.x = Math.sin(walkCycle) * 0.5;
            }
        } else if (playerState.mode === 'plane' && playerState.activeVehicle) {
            playerState.activeVehicle.position.copy(playerGroup.position);
            playerState.activeVehicle.rotation.y = playerGroup.rotation.y;
            let prop = playerState.activeVehicle.getObjectByName("propeller");
            if (prop) prop.rotation.z += 0.5;
        }
    } else if (playerState.mode === 'walk') {
        playerGroup.position.y = getTerrainHeight(playerGroup.position.x, playerGroup.position.z);
        let lLeg = playerGroup.getObjectByName("leftLegGroup");
        let rLeg = playerGroup.getObjectByName("rightLegGroup");
        let lArm = playerGroup.getObjectByName("leftArmGroup");
        let rArm = playerGroup.getObjectByName("rightArmGroup");
        if (lLeg) lLeg.rotation.x = 0;
        if (rLeg) rLeg.rotation.x = 0;
        if (lArm) lArm.rotation.x = 0;
        if (rArm) rArm.rotation.x = 0;
    }

    if (playerState.mode === 'plane') {
        if (keys.space) playerGroup.position.y += 0.4;
        if (keys.shift && playerGroup.position.y > getTerrainHeight(playerGroup.position.x, playerGroup.position.z)) {
            playerGroup.position.y -= 0.4;
        }
    }

    enemies.forEach((enemy) => {
        let dx = playerGroup.position.x - enemy.position.x;
        let dz = playerGroup.position.z - enemy.position.z;
        let dist = Math.sqrt(dx * dx + dz * dz);
        if (dist < 55) {
            if (dist > 6) {
                enemy.position.x += (dx / dist) * (0.045 * currentLevelData.speedMultiplier);
                enemy.position.z += (dz / dist) * (0.045 * currentLevelData.speedMultiplier);
                enemy.position.y = getTerrainHeight(enemy.position.x, enemy.position.z);
            }
            enemy.rotation.y = Math.atan2(dx, dz);

            enemy.userData.shootCooldown--;
            if (enemy.userData.shootCooldown <= 0) {
                enemyShoot(enemy);
                enemy.userData.shootCooldown = Math.max(30, 90 - (currentLevelData.level * 6));
            }
        }
    });

    for (let bIdx = bombs.length - 1; bIdx >= 0; bIdx--) {
        const bomb = bombs[bIdx];
        bomb.position.addScaledVector(bomb.userData.dir, 0.45);
        bomb.position.y += bomb.userData.velocityY;
        bomb.userData.velocityY -= 0.015;
        bomb.userData.life--;

        let targetGroundY = getTerrainHeight(bomb.position.x, bomb.position.z);
        if (bomb.position.y <= targetGroundY + 0.2 || bomb.userData.life <= 0) {
            playSound('explosion');
            spawnExplosionEffect(bomb.position, 0xef4444, 18);

            for (let eIdx = enemies.length - 1; eIdx >= 0; eIdx--) {
                const enemy = enemies[eIdx];
                if (bomb.position.distanceTo(enemy.position) < 6.0) {
                    enemy.userData.hp -= bomb.userData.damage;
                    if (enemy.userData.hp <= 0) {
                        spawnExplosionEffect(enemy.position, 0xf97316, 10);
                        scene.remove(enemy); enemies.splice(eIdx, 1);
                        playerState.gold += 35; updateHUD();
                    }
                }
            }
            scene.remove(bomb); bombs.splice(bIdx, 1);
            checkLevelVictory();
        }
    }

    for (let ebIdx = enemyBullets.length - 1; ebIdx >= 0; ebIdx--) {
        const eb = enemyBullets[ebIdx];
        eb.position.addScaledVector(eb.userData.dir, 0.6);
        eb.userData.life--;
        if (eb.position.distanceTo(playerGroup.position) < 1.6) {
            scene.remove(eb); enemyBullets.splice(ebIdx, 1);
            reducePlayerHp(12 + (currentLevelData.level * 2));
        } else if (eb.userData.life <= 0) {
            scene.remove(eb); enemyBullets.splice(ebIdx, 1);
        }
    }

    for (let bIdx = bullets.length - 1; bIdx >= 0; bIdx--) {
        const b = bullets[bIdx];
        b.position.addScaledVector(b.userData.dir, 1.0);
        b.userData.life--;
        let hitEnemy = false;

        for (let eIdx = enemies.length - 1; eIdx >= 0; eIdx--) {
            const enemy = enemies[eIdx];
            if (b.position.distanceTo(enemy.position) < 1.6) {
                scene.remove(b); bullets.splice(bIdx, 1);
                hitEnemy = true;
                enemy.userData.hp -= b.userData.damage;
                if (enemy.userData.hp <= 0) {
                    spawnExplosionEffect(enemy.position, 0xf97316, 10);
                    scene.remove(enemy); enemies.splice(eIdx, 1);
                    playerState.gold += 30; updateHUD();
                    showToast("Musuh dikalahkan! (+30 Gold)");
                    checkLevelVictory();
                }
                break;
            }
        }
        if (!hitEnemy && b.userData.life <= 0) { scene.remove(b); bullets.splice(bIdx, 1); }
    }

    for (let cIdx = coins.length - 1; cIdx >= 0; cIdx--) {
        const coin = coins[cIdx];
        coin.rotation.z += 0.05;
        if (playerGroup.position.distanceTo(coin.position) < 1.5) {
            scene.remove(coin); coins.splice(cIdx, 1);
            playerState.gold += 25; playSound('coin'); updateHUD();
            showToast("Mendapat +25 Gold!");
        }
    }

    for (let cIdx = lifeCrystals.length - 1; cIdx >= 0; cIdx--) {
        const crystal = lifeCrystals[cIdx];
        crystal.rotation.y += 0.05;
        if (playerGroup.position.distanceTo(crystal.position) < 1.6) {
            scene.remove(crystal); lifeCrystals.splice(cIdx, 1);
            playerState.hp = Math.min(playerState.maxHp, playerState.hp + 35);
            playSound('heal'); updateHUD();
            showToast("Kristal Merah Ditambahkan (+35 HP)!");
        }
    }

    dirLight.position.set(playerGroup.position.x + 120, playerGroup.position.y + 180, playerGroup.position.z + 90);
    dirLight.target.position.copy(playerGroup.position);

    camera.position.x += (playerGroup.position.x - camera.position.x) * 0.1;
    camera.position.y += (playerGroup.position.y + 12 - camera.position.y) * 0.1;
    camera.position.z += (playerGroup.position.z + 18 - camera.position.z) * 0.1;
    camera.lookAt(playerGroup.position.x, playerGroup.position.y + 1, playerGroup.position.z);

    renderMinimap();

    document.getElementById('posX').innerText = Math.round(playerGroup.position.x);
    document.getElementById('posZ').innerText = Math.round(playerGroup.position.z);

    renderer.render(scene, camera);
}

animate();

// 9. AKSI UI (PEMILIHAN KARAKTER, HUD, TOAST, RESPAWN)
function selectGender(gender) {
    playerState.gender = gender;
    scene.remove(playerGroup);
    playerGroup = createCharacterMesh(gender, 'player');
    playerGroup.position.set(0, getTerrainHeight(0, 0), 0);
    scene.add(playerGroup);

    document.getElementById('genderModal').style.display = 'none';
    playerState.isPaused = false; // Langsung bisa dimainkan di Level 1
    showToast("Karakter siap! Gunakan WASD atau Analog Kiri untuk bergerak.");
}

function updateHUD() {
    document.getElementById('hudHp').innerText = playerState.hp + "/" + playerState.maxHp;
    document.getElementById('hudGold').innerText = playerState.gold;
    const enemyEl = document.getElementById('hudEnemies');
    if (enemyEl) enemyEl.innerText = enemies.length;
}

function showToast(text) {
    let toast = document.getElementById('toastMsg');
    document.getElementById('toastText').innerText = text;
    toast.style.display = 'block';
    setTimeout(() => toast.style.display = 'none', 2600);
}

function restartGame() {
    clearInterval(victoryCountdownInterval);
    clearTimeout(victoryAutoTimer);
    playerState.hp = 100;
    playerState.isGameOver = false;
    playerState.isVictory = false;
    playerState.isPaused = false;
    resetJoystick();
    playerGroup.position.set(0, getTerrainHeight(0, 0), 0);
    document.getElementById('gameOverScreen').style.display = 'none';
    document.getElementById('victoryScreen').style.display = 'none';
    spawnEnemiesForLevel(currentLevelData.enemies);
    updateHUD();
}