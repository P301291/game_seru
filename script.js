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
            gain.gain.setValueAtTime(0.25, audioCtx.currentTime);
            gain.gain.linearRampToValueAtTime(0.01, audioCtx.currentTime + 0.1);
            osc.start(); osc.stop(audioCtx.currentTime + 0.1);
        } else if (type === 'bomb' || type === 'explosion') {
            osc.type = 'square';
            osc.frequency.setValueAtTime(120, audioCtx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(20, audioCtx.currentTime + 0.5);
            gain.gain.setValueAtTime(0.5, audioCtx.currentTime);
            gain.gain.linearRampToValueAtTime(0.01, audioCtx.currentTime + 0.5);
            osc.start(); osc.stop(audioCtx.currentTime + 0.5);
        } else if (type === 'heal' || type === 'win') {
            osc.type = 'sine';
            osc.frequency.setValueAtTime(380, audioCtx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(980, audioCtx.currentTime + 0.35);
            gain.gain.setValueAtTime(0.3, audioCtx.currentTime);
            gain.gain.linearRampToValueAtTime(0.01, audioCtx.currentTime + 0.35);
            osc.start(); osc.stop(audioCtx.currentTime + 0.35);
        } else if (type === 'hit') {
            osc.type = 'square';
            osc.frequency.setValueAtTime(150, audioCtx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(30, audioCtx.currentTime + 0.2);
            gain.gain.setValueAtTime(0.35, audioCtx.currentTime);
            gain.gain.linearRampToValueAtTime(0.01, audioCtx.currentTime + 0.2);
            osc.start(); osc.stop(audioCtx.currentTime + 0.2);
        } else if (type === 'coin') {
            osc.frequency.setValueAtTime(920, audioCtx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(1520, audioCtx.currentTime + 0.12);
            gain.gain.setValueAtTime(0.28, audioCtx.currentTime);
            gain.gain.linearRampToValueAtTime(0.01, audioCtx.currentTime + 0.12);
            osc.start(); osc.stop(audioCtx.currentTime + 0.12);
        }
    } catch (e) {}
}

// 2. DATA 8 LEVEL & LOKASI ARENA
const gameLevels = [
    { level: 1, name: "PARK 1", fullName: "Taman Kota Cerah", difficulty: "Sangat Mudah", color: 0x4ade80, fogColor: 0xbae6fd, enemies: 6, speedMultiplier: 1.0 },
    { level: 2, name: "PARK 2", fullName: "Padang Rumput Luas", difficulty: "Mudah", color: 0x34d399, fogColor: 0x7dd3fc, enemies: 9, speedMultiplier: 1.1 },
    { level: 3, name: "SNOW 3", fullName: "Pegunungan Salju Es", difficulty: "Sedang", color: 0xe2e8f0, fogColor: 0xcbd5e1, enemies: 13, speedMultiplier: 1.2 },
    { level: 4, name: "DESERT 4", fullName: "Gurun Pasir Tandus", difficulty: "Menengah", color: 0xfbbf24, fogColor: 0xfde68a, enemies: 16, speedMultiplier: 1.3 },
    { level: 5, name: "SWAMP 5", fullName: "Rawa Berkabut", difficulty: "Sulit", color: 0x475569, fogColor: 0x64748b, enemies: 20, speedMultiplier: 1.4 },
    { level: 6, name: "VOLCANO 6", fullName: "Pulau Vulkanik Lava", difficulty: "Sangat Sulit", color: 0x991b1b, fogColor: 0xf87171, enemies: 24, speedMultiplier: 1.5 },
    { level: 7, name: "CYBER 7", fullName: "Kota Cyber Masa Depan", difficulty: "Ekstrem", color: 0x1e1b4b, fogColor: 0x818cf8, enemies: 28, speedMultiplier: 1.6 },
    { level: 8, name: "BOSS 8", fullName: "Dimensi Akhir", difficulty: "Master / Boss", color: 0x581c87, fogColor: 0xc084fc, enemies: 36, speedMultiplier: 1.8 }
];

let currentLevelData = gameLevels[0];

// 3. THREE.JS ENGINE SETUP
const container = document.getElementById('canvasContainer');
const canvas = document.getElementById('threeCanvas');

const scene = new THREE.Scene();
scene.background = new THREE.Color(currentLevelData.fogColor);
scene.fog = new THREE.FogExp2(currentLevelData.fogColor, 0.0022);

const camera = new THREE.PerspectiveCamera(
    55,
    Math.max(container.clientWidth, 320) / Math.max(container.clientHeight, 320),
    0.1,
    2000
);

const renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true });
renderer.setSize(Math.max(container.clientWidth, 320), Math.max(container.clientHeight, 320), false);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;

const hemiLight = new THREE.HemisphereLight(0xf0f9ff, 0x365314, 0.85);
scene.add(hemiLight);

const dirLight = new THREE.DirectionalLight(0xfffbeb, 1.3);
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
    isPaused: true
};

const collisionBoxes = [];
let terrainMesh;
const dynamicEnvironment = [];
const activeParticles = [];
let victoryAutoTimer = null;
let victoryCountdownInterval = null;

function getTerrainHeight(x, z) {
    if (Math.abs(x) < 18 || Math.abs(z) < 18) return 0;
    return Math.sin(x * 0.035) * Math.cos(z * 0.035) * (currentLevelData.level * 1.1);
}

function createProceduralGrassTexture(levelObj) {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#' + levelObj.color.toString(16).padStart(6, '0');
    ctx.fillRect(0, 0, 256, 256);

    for (let i = 0; i < 2400; i++) {
        const x = Math.random() * 256, y = Math.random() * 256;
        ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.09)' : 'rgba(20,83,45,0.12)';
        ctx.fillRect(x, y, 2, 4 + Math.random() * 4);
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
    ctx.fillStyle = '#9a3412';
    ctx.fillRect(0, 0, 256, 256);

    for (let i = 0; i < 2200; i++) {
        const x = Math.random() * 256, y = Math.random() * 256;
        const r = 1 + Math.random() * 3.5;
        ctx.fillStyle = Math.random() > 0.5 ? 'rgba(180,83,9,0.45)' : 'rgba(67,20,7,0.3)';
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(4, 24);
    return tex;
}

function spawnExplosionEffect(pos, color = 0xf97316, count = 14) {
    for (let i = 0; i < count; i++) {
        const p = new THREE.Mesh(
            new THREE.BoxGeometry(0.35, 0.35, 0.35),
            new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xfde047 : color })
        );
        p.position.copy(pos);
        const vel = new THREE.Vector3((Math.random() - 0.5) * 0.85, Math.random() * 0.65 + 0.15, (Math.random() - 0.5) * 0.85);
        scene.add(p);
        activeParticles.push({ mesh: p, vel, life: 28 });
    }
}

function appendGameLog(msg, sql = '') {
    const logEl = document.getElementById('gameLog');
    if (logEl) {
        logEl.innerHTML += `<div>[${currentLevelData.name}] ${msg}</div>`;
        logEl.scrollTop = logEl.scrollHeight;
    }
    const sqlEl = document.getElementById('sqlLog');
    if (sqlEl && sql) sqlEl.innerHTML += `<br>${sql}`;
}

// --- PROPERTI TAMAN (AIR MANCUR, LAMPU, BANGKU, PANAH ARAH) ---
function buildParkProps() {
    const dirtTex = createDirtPathTexture();
    const pathMat = new THREE.MeshStandardMaterial({ map: dirtTex, roughness: 0.92 });

    const roadNS = new THREE.Mesh(new THREE.BoxGeometry(10, 0.08, 180), pathMat);
    roadNS.position.set(0, 0.04, 0); roadNS.receiveShadow = true;
    scene.add(roadNS); dynamicEnvironment.push(roadNS);

    const roadEW = new THREE.Mesh(new THREE.BoxGeometry(180, 0.08, 10), pathMat);
    roadEW.position.set(0, 0.04, 0); roadEW.receiveShadow = true;
    scene.add(roadEW); dynamicEnvironment.push(roadEW);

    for (let i = 0; i < 3; i++) {
        const arrow = new THREE.Mesh(
            new THREE.ConeGeometry(0.95, 1.8, 3),
            new THREE.MeshBasicMaterial({ color: 0xfde047 })
        );
        arrow.rotation.x = -Math.PI / 2;
        arrow.position.set(0, 0.14, -5 - i * 4.5);
        scene.add(arrow); dynamicEnvironment.push(arrow);
    }

    const fountain = new THREE.Group();
    const base = new THREE.Mesh(new THREE.CylinderGeometry(5.5, 6, 1.1, 20), new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.5 }));
    base.position.y = 0.55; base.castShadow = true; base.receiveShadow = true; fountain.add(base);
    const water = new THREE.Mesh(new THREE.CylinderGeometry(4.8, 4.8, 0.9, 20), new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.1, metalness: 0.2 }));
    water.position.y = 0.72; fountain.add(water);
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.5, 3.8, 12), new THREE.MeshStandardMaterial({ color: 0xf1f5f9 }));
    pillar.position.y = 2.0; pillar.castShadow = true; fountain.add(pillar);
    const topBowl = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 1.0, 0.7, 16), new THREE.MeshStandardMaterial({ color: 0xe2e8f0 }));
    topBowl.position.y = 3.7; fountain.add(topBowl);
    fountain.position.set(0, 0, -40);
    scene.add(fountain); dynamicEnvironment.push(fountain);

    const lampPositions = [[-7, -14], [7, -14], [-7, -28], [7, -28], [-16, 7], [16, 7]];
    lampPositions.forEach(([lx, lz]) => {
        const lamp = new THREE.Group();
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.26, 5.2, 8), new THREE.MeshStandardMaterial({ color: 0x334155 }));
        pole.position.y = 2.6; pole.castShadow = true; lamp.add(pole);
        const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.75, 1.0, 0.75), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
        bulb.position.y = 5.4; lamp.add(bulb);
        const cap = new THREE.Mesh(new THREE.ConeGeometry(0.75, 0.6, 4), new THREE.MeshStandardMaterial({ color: 0x1e293b }));
        cap.position.y = 6.15; cap.rotation.y = Math.PI / 4; lamp.add(cap);
        lamp.position.set(lx, 0, lz);
        scene.add(lamp); dynamicEnvironment.push(lamp);
    });

    const bench = new THREE.Group();
    const topWood = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.2, 2.0), new THREE.MeshStandardMaterial({ color: 0xb45309 }));
    topWood.position.y = 1.4; topWood.castShadow = true; bench.add(topWood);
    const leg1 = new THREE.Mesh(new THREE.BoxGeometry(0.25, 1.4, 2.4), new THREE.MeshStandardMaterial({ color: 0x78350f }));
    leg1.position.set(-1.3, 0.7, 0); bench.add(leg1);
    const leg2 = leg1.clone(); leg2.position.x = 1.3; bench.add(leg2);
    bench.position.set(-10, 0, -6);
    scene.add(bench); dynamicEnvironment.push(bench);
}

function createVariedFlora(x, z, lvl) {
    const floraGroup = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.6, 3.6, 7), new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.9 }));
    trunk.position.y = 1.8; trunk.castShadow = true; floraGroup.add(trunk);

    const leafColor = lvl === 3 ? 0xf8fafc : (lvl === 6 ? 0xea580c : 0x16a34a);
    const crown1 = new THREE.Mesh(new THREE.DodecahedronGeometry(2.6), new THREE.MeshStandardMaterial({ color: leafColor, roughness: 0.75 }));
    crown1.position.y = 4.2; crown1.castShadow = true; floraGroup.add(crown1);
    const crown2 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.8), new THREE.MeshStandardMaterial({ color: lvl === 3 ? 0xe2e8f0 : 0x22c55e, roughness: 0.75 }));
    crown2.position.set(1.2, 3.6, 0.6); crown2.castShadow = true; floraGroup.add(crown2);

    floraGroup.position.set(x, getTerrainHeight(x, z), z);
    return floraGroup;
}

function buildEnvironmentForLevel(levelObj) {
    dynamicEnvironment.forEach(obj => scene.remove(obj));
    dynamicEnvironment.length = 0;
    collisionBoxes.length = 0;

    scene.background.setHex(levelObj.fogColor);
    scene.fog.color.setHex(levelObj.fogColor);

    if (terrainMesh) scene.remove(terrainMesh);
    const terrainGeo = new THREE.PlaneGeometry(460, 460, 64, 64);
    terrainGeo.rotateX(-Math.PI / 2);

    const posAttr = terrainGeo.attributes.position;
    for (let i = 0; i < posAttr.count; i++) {
        posAttr.setY(i, getTerrainHeight(posAttr.getX(i), posAttr.getZ(i)));
    }
    terrainGeo.computeVertexNormals();

    terrainMesh = new THREE.Mesh(terrainGeo, new THREE.MeshStandardMaterial({
        map: createProceduralGrassTexture(levelObj),
        roughness: 0.88
    }));
    terrainMesh.receiveShadow = true;
    scene.add(terrainMesh);
    dynamicEnvironment.push(terrainMesh);

    buildParkProps();

    for (let t = 0; t < 55; t++) {
        let rx = (Math.random() - 0.5) * 320;
        let rz = (Math.random() - 0.5) * 320;
        if (Math.abs(rx) > 16 && Math.abs(rz) > 16) {
            let tree = createVariedFlora(rx, rz, levelObj.level);
            scene.add(tree);
            dynamicEnvironment.push(tree);
        }
    }
}

// 4. MODEL KARAKTER 3D GAYA ROBLOX/KARTUN + PET SHIBA INU
function createCharacterMesh(gender = 'male', type = 'player') {
    const charGroup = new THREE.Group();
    const isEnemy = (type === 'enemy');

    const skinMat = new THREE.MeshStandardMaterial({ color: isEnemy ? 0xc2410c : 0xffedd5, roughness: 0.5 });
    const jacketColor = isEnemy ? 0x991b1b : (gender === 'male' ? 0x1e293b : 0xdb2777);
    const jacketMat = new THREE.MeshStandardMaterial({ color: jacketColor, roughness: 0.45 });
    const pantsMat = new THREE.MeshStandardMaterial({ color: isEnemy ? 0x450a0a : 0x0f172a, roughness: 0.6 });
    const shoeMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 });

    const head = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.1, 1.1), skinMat);
    head.position.y = 2.65; head.castShadow = true; charGroup.add(head);

    if (!isEnemy) {
        const hairMat = new THREE.MeshStandardMaterial({ color: gender === 'male' ? 0x92400e : 0x451a03, roughness: 0.6 });
        const hairTop = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.45, 1.25), hairMat);
        hairTop.position.set(0, 3.22, -0.04); hairTop.castShadow = true; charGroup.add(hairTop);
        const hairBack = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.72, 0.35), hairMat);
        hairBack.position.set(0, 2.75, -0.52); charGroup.add(hairBack);
        if (gender === 'female') {
            const bow = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.35, 0.25), new THREE.MeshStandardMaterial({ color: 0xf43f5e }));
            bow.position.set(0, 3.55, 0.25); charGroup.add(bow);
        }
    } else {
        const hat = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.35, 1.3), new THREE.MeshStandardMaterial({ color: 0x0f172a }));
        hat.position.y = 3.25; charGroup.add(hat);
    }

    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
    const lEye = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.2, 0.08), eyeMat);
    lEye.position.set(0.24, 2.68, 0.54); charGroup.add(lEye);
    const rEye = lEye.clone(); rEye.position.x = -0.24; charGroup.add(rEye);

    const torso = new THREE.Mesh(new THREE.BoxGeometry(1.45, 1.45, 0.8), jacketMat);
    torso.position.y = 1.45; torso.castShadow = true; charGroup.add(torso);

    if (!isEnemy) {
        const bag = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.95, 0.42), new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.5 }));
        bag.position.set(0, 1.5, -0.55); bag.castShadow = true; charGroup.add(bag);
    }

    const leftLegGroup = new THREE.Group();
    leftLegGroup.position.set(0.36, 0.8, 0); leftLegGroup.name = "leftLegGroup";
    const lLeg = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.72, 0.65), pantsMat);
    lLeg.position.y = -0.35; lLeg.castShadow = true; leftLegGroup.add(lLeg);
    const lShoe = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.22, 0.74), shoeMat);
    lShoe.position.set(0, -0.75, 0.05); leftLegGroup.add(lShoe);
    charGroup.add(leftLegGroup);

    const rightLegGroup = new THREE.Group();
    rightLegGroup.position.set(-0.36, 0.8, 0); rightLegGroup.name = "rightLegGroup";
    const rLeg = lLeg.clone(); rightLegGroup.add(rLeg);
    const rShoe = lShoe.clone(); rightLegGroup.add(rShoe);
    charGroup.add(rightLegGroup);

    const leftArmGroup = new THREE.Group();
    leftArmGroup.position.set(1.02, 2.0, 0); leftArmGroup.name = "leftArmGroup";
    const lArm = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.1, 0.58), jacketMat);
    lArm.position.y = -0.45; lArm.castShadow = true; leftArmGroup.add(lArm);
    const lHand = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.35, 0.5), skinMat);
    lHand.position.y = -1.1; leftArmGroup.add(lHand);
    charGroup.add(leftArmGroup);

    const rightArmGroup = new THREE.Group();
    rightArmGroup.position.set(-1.02, 2.0, 0); rightArmGroup.name = "rightArmGroup";
    const rArm = lArm.clone(); rightArmGroup.add(rArm);
    const rHand = lHand.clone(); rightArmGroup.add(rHand);
    const gun = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.26, 0.9), new THREE.MeshStandardMaterial({ color: isEnemy ? 0xef4444 : 0x334155 }));
    gun.position.set(0, -1.0, 0.45); rightArmGroup.add(gun);
    charGroup.add(rightArmGroup);

    return charGroup;
}

function createShibaPet() {
    const dog = new THREE.Group();
    const furMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.6 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.6 });

    const body = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.68, 1.25), furMat);
    body.position.y = 0.65; body.castShadow = true; dog.add(body);

    const head = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.7, 0.72), furMat);
    head.position.set(0, 1.15, 0.6); head.castShadow = true; dog.add(head);

    const snout = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.3, 0.28), whiteMat);
    snout.position.set(0, 1.02, 1.0); dog.add(snout);

    const earL = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.35, 4), furMat);
    earL.position.set(0.24, 1.62, 0.55); dog.add(earL);
    const earR = earL.clone(); earR.position.x = -0.24; dog.add(earR);

    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.48, 0.22), whiteMat);
    tail.position.set(0, 1.05, -0.68); tail.rotation.x = 0.5; dog.add(tail);

    const legGeo = new THREE.BoxGeometry(0.2, 0.42, 0.2);
    [[-0.22, -0.35], [0.22, -0.35], [-0.22, 0.38], [0.22, 0.38]].forEach(([lx, lz]) => {
        const leg = new THREE.Mesh(legGeo, whiteMat);
        leg.position.set(lx, 0.21, lz); dog.add(leg);
    });
    return dog;
}

buildEnvironmentForLevel(currentLevelData);

let playerGroup = createCharacterMesh('male', 'player');
playerGroup.position.set(0, 0, 0);
scene.add(playerGroup);

let shibaPet = createShibaPet();
shibaPet.position.set(2.4, 0, -1.2);
scene.add(shibaPet);

function callPet() {
    shibaPet.position.set(playerGroup.position.x + 2.2, playerGroup.position.y, playerGroup.position.z - 1.0);
    playSound('coin');
    showToast("Guk! Shiba Inu mendekat!");
}

// KENDARAAN
const planes = [];
function createStandardPlane(x, z, colorMain, name) {
    const planeGroup = new THREE.Group();
    const fuselage = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.65, 6.5, 12), new THREE.MeshStandardMaterial({ color: colorMain, metalness: 0.4, roughness: 0.35 }));
    fuselage.rotation.x = Math.PI / 2; fuselage.position.y = 1.2; fuselage.castShadow = true; planeGroup.add(fuselage);
    const wing = new THREE.Mesh(new THREE.BoxGeometry(9.5, 0.14, 1.9), new THREE.MeshStandardMaterial({ color: 0xf8fafc }));
    wing.position.set(0, 1.45, 0); wing.castShadow = true; planeGroup.add(wing);
    const prop = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.2, 0.08), new THREE.MeshStandardMaterial({ color: 0x0f172a }));
    prop.position.set(0, 1.2, 3.3); prop.name = "propeller"; planeGroup.add(prop);

    planeGroup.position.set(x, getTerrainHeight(x, z), z);
    planeGroup.userData = { name, isPlane: true };
    scene.add(planeGroup); planes.push(planeGroup);
}
createStandardPlane(-22, 16, 0xef4444, "Pesawat Merah-Putih");
createStandardPlane(32, -24, 0x3b82f6, "Jet Tempur Alpha");

const bullets = [], bombs = [], enemyBullets = [];
let enemies = [];

function spawnEnemiesForLevel(count) {
    enemies.forEach(e => scene.remove(e));
    enemies = [];
    for (let i = 0; i < count; i++) {
        let enemy = createCharacterMesh('male', 'enemy');
        let rx = (Math.random() - 0.5) * 180;
        let rz = (Math.random() - 0.5) * 180;
        if (Math.hypot(rx, rz) < 20) rx += 26;
        enemy.position.set(rx, getTerrainHeight(rx, rz), rz);
        enemy.userData = { hp: 50 + (currentLevelData.level * 15), shootCooldown: 50 + Math.random() * 80 };
        scene.add(enemy); enemies.push(enemy);
    }
    updateHUD();
}
spawnEnemiesForLevel(currentLevelData.enemies);

// KOIN & KRISTAL HP
const coins = [];
function spawnCoins(amount = 45) {
    coins.forEach(c => scene.remove(c)); coins.length = 0;
    const coinGeo = new THREE.CylinderGeometry(0.55, 0.55, 0.14, 14);
    const coinMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.75, roughness: 0.2 });
    for (let i = 0; i < amount; i++) {
        const coin = new THREE.Mesh(coinGeo, coinMat);
        let rx = (Math.random() - 0.5) * 180, rz = (Math.random() - 0.5) * 180;
        coin.position.set(rx, getTerrainHeight(rx, rz) + 0.8, rz);
        coin.rotation.x = Math.PI / 2;
        scene.add(coin); coins.push(coin);
    }
}
spawnCoins(45);

const lifeCrystals = [];
function spawnCrystals(amount = 18) {
    lifeCrystals.forEach(c => scene.remove(c)); lifeCrystals.length = 0;
    const geo = new THREE.OctahedronGeometry(0.7);
    const mat = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0x991b1b, roughness: 0.2 });
    for (let i = 0; i < amount; i++) {
        const crystal = new THREE.Mesh(geo, mat);
        let rx = (Math.random() - 0.5) * 180, rz = (Math.random() - 0.5) * 180;
        crystal.position.set(rx, getTerrainHeight(rx, rz) + 1.0, rz);
        scene.add(crystal); lifeCrystals.push(crystal);
    }
}
spawnCrystals(18);

// MINIMAP
const minimapCanvas = document.getElementById('minimapCanvas');
const ctxMap = minimapCanvas ? minimapCanvas.getContext('2d') : null;
function renderMinimap() {
    if (!ctxMap || !minimapCanvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const size = minimapCanvas.width / dpr, center = size / 2, radius = center - 4, scale = size / 260;
    ctxMap.clearRect(0, 0, size, size);
    ctxMap.fillStyle = '#38bdf8';
    ctxMap.beginPath(); ctxMap.arc(center, center, 4, 0, Math.PI * 2); ctxMap.fill();
    ctxMap.fillStyle = '#ef4444';
    enemies.forEach(e => {
        const dx = (e.position.x - playerGroup.position.x) * scale;
        const dz = (e.position.z - playerGroup.position.z) * scale;
        if (Math.hypot(dx, dz) < radius) { ctxMap.beginPath(); ctxMap.arc(center + dx, center + dz, 3, 0, Math.PI * 2); ctxMap.fill(); }
    });
}

function enemyShoot(enemy) {
    const bullet = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 8), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
    let dir = new THREE.Vector3().subVectors(playerGroup.position, enemy.position).normalize();
    bullet.position.copy(enemy.position).add(new THREE.Vector3(0, 1.5, 0));
    bullet.userData = { dir, life: 80 };
    scene.add(bullet); enemyBullets.push(bullet);
}

function reducePlayerHp(amount) {
    if (playerState.isGameOver || playerState.isVictory) return;
    playerState.hp -= amount;
    if (playerState.hp <= 0) {
        playerState.hp = 0; playerState.isGameOver = true;
        resetJoystick();
        document.getElementById('gameOverScreen').style.display = 'flex';
        playSound('hit');
    } else {
        playSound('hit'); showToast(`Terkena Serangan! (-${amount} HP)`);
    }
    updateHUD();
}

function checkLevelVictory() {
    if (playerState.isVictory || playerState.isGameOver || enemies.length > 0) return;
    playerState.isVictory = true; playerState.isPaused = true;
    resetJoystick();
    const bonus = 100 + currentLevelData.level * 50;
    playerState.gold += bonus; updateHUD(); playSound('win');
    document.getElementById('victoryBonus').innerText = `Bonus +${bonus} Gold`;
    document.getElementById('victoryScreen').style.display = 'flex';
    appendGameLog(`MENANG! Bonus +${bonus} Gold.`, `UPDATE player_progress SET gold = ${playerState.gold};`);
}

function advanceToNextLevel() {
    document.getElementById('victoryScreen').style.display = 'none';
    const nextLevel = currentLevelData.level < gameLevels.length ? currentLevelData.level + 1 : 1;
    playerState.isVictory = false;
    playerGroup.position.set(0, 0, 0);
    selectLevel(nextLevel);
}

// 5. TOKO & PEMBANGUNAN
function openBuildMenu(category) {
    resetJoystick();
    playerState.isPaused = true;
    const modal = document.getElementById('buildModal');
    const title = document.getElementById('modalTitle');
    const box = document.getElementById('buildOptionsContainer');
    box.innerHTML = '';

    if (category === 'house') {
        title.innerText = "Bangun Rumah & Benteng";
        [
            { name: "Cottage Kayu", cost: 60, type: "house_classic" },
            { name: "Villa Modern", cost: 150, type: "house_modern" },
            { name: "Benteng Batu", cost: 200, type: "fort_stone" }
        ].forEach(o => {
            box.innerHTML += `<button class="btn btn-outline-info p-3 text-white border-2 m-1" style="width:200px" onclick="buildSelectedObject('${o.type}', ${o.cost})">
                <div class="fw-bold">${o.name}</div><small class="text-warning">${o.cost} Gold</small></button>`;
        });
    } else if (category === 'farm') {
        title.innerText = "Bangun Kebun & Taman";
        [
            { name: "Sawah Padi", cost: 30, type: "farm_padi" },
            { name: "Kebun Apel", cost: 50, type: "farm_apple" }
        ].forEach(o => {
            box.innerHTML += `<button class="btn btn-outline-success p-3 text-white border-2 m-1" style="width:200px" onclick="buildSelectedObject('${o.type}', ${o.cost})">
                <div class="fw-bold">${o.name}</div><small class="text-warning">${o.cost} Gold</small></button>`;
        });
    } else {
        title.innerText = "Toko Senjata";
        [
            { name: "Pistol Standard", cost: 0, dmg: 30, type: "bullet" },
            { name: "Shotgun Sebar", cost: 140, dmg: 70, type: "shotgun" },
            { name: "Bom Granat", cost: 300, dmg: 180, type: "bomb" }
        ].forEach(item => {
            box.innerHTML += `<button class="btn btn-outline-warning p-3 text-white border-2 m-1" style="width:200px" onclick="buyWeapon('${item.name}', ${item.cost}, ${item.dmg}, '${item.type}')">
                <div class="fw-bold">${item.name}</div><small class="text-danger">DMG ${item.dmg}</small> | <small class="text-warning">${item.cost} Gold</small></button>`;
        });
    }
    modal.style.display = 'flex';
}
function closeBuildModal() { document.getElementById('buildModal').style.display = 'none'; playerState.isPaused = false; }
function toggleSqlModal() {
    resetJoystick();
    const m = document.getElementById('sqlModal');
    const isHidden = m.style.display === 'none' || !m.style.display;
    m.style.display = isHidden ? 'flex' : 'none';
    playerState.isPaused = isHidden;
}

function buyWeapon(name, cost, dmg, type) {
    if (playerState.gold < cost) { showToast("Gold tidak cukup!"); closeBuildModal(); return; }
    playerState.gold -= cost; playerState.currentWeapon = name; playerState.weaponDmg = dmg; playerState.weaponType = type;
    document.getElementById('hudWeapon').innerText = name.split(' ')[0];
    updateHUD(); closeBuildModal(); showToast("Berhasil membeli " + name + "!");
}

function buildSelectedObject(type, cost) {
    if (playerState.gold < cost) { showToast("Gold tidak cukup!"); closeBuildModal(); return; }
    playerState.gold -= cost; updateHUD(); closeBuildModal();
    let forward = new THREE.Vector3(0, 0, 1).applyAxisAngle(new THREE.Vector3(0, 1, 0), playerGroup.rotation.y);
    let pos = playerGroup.position.clone().add(forward.multiplyScalar(6.0));
    pos.y = getTerrainHeight(pos.x, pos.z);
    let obj = new THREE.Group();
    if (type === 'house_classic') {
        const w = new THREE.Mesh(new THREE.BoxGeometry(4, 2.8, 4), new THREE.MeshStandardMaterial({ color: 0x92400e }));
        w.position.y = 1.4; w.castShadow = true; obj.add(w);
        const r = new THREE.Mesh(new THREE.ConeGeometry(3.6, 2.2, 4), new THREE.MeshStandardMaterial({ color: 0xdc2626 }));
        r.position.y = 3.9; r.rotation.y = Math.PI / 4; r.castShadow = true; obj.add(r);
    } else if (type === 'house_modern') {
        const w = new THREE.Mesh(new THREE.BoxGeometry(5, 3.5, 5), new THREE.MeshStandardMaterial({ color: 0xf8fafc }));
        w.position.y = 1.75; w.castShadow = true; obj.add(w);
    } else {
        const s = new THREE.Mesh(new THREE.BoxGeometry(5, 0.3, 5), new THREE.MeshStandardMaterial({ color: 0x16a34a }));
        s.position.y = 0.15; obj.add(s);
    }
    obj.position.copy(pos); scene.add(obj); dynamicEnvironment.push(obj);
    playSound('coin'); showToast("Berhasil membangun " + type + "!");
}

function openLevelSelect() {
    resetJoystick();
    playerState.isPaused = true;
    const containerEl = document.getElementById('levelContainer');
    containerEl.innerHTML = '';
    gameLevels.forEach(lvl => {
        containerEl.innerHTML += `<div class="card bg-dark text-white p-3 m-1" style="width:200px; cursor:pointer; border:3px solid #${lvl.color.toString(16).padStart(6,'0')}" onclick="selectLevel(${lvl.level})">
            <h5 class="text-warning mb-1">${lvl.name}</h5>
            <div class="small">${lvl.fullName}</div>
            <div class="small text-info mt-1">Musuh: ${lvl.enemies}</div>
        </div>`;
    });
    document.getElementById('levelSelectModal').style.display = 'flex';
}
function closeLevelSelect() { document.getElementById('levelSelectModal').style.display = 'none'; playerState.isPaused = false; }

function selectLevel(lvlNum) {
    currentLevelData = gameLevels.find(l => l.level === lvlNum);
    document.getElementById('hudLocationName').innerText = currentLevelData.name;
    buildEnvironmentForLevel(currentLevelData);
    spawnEnemiesForLevel(currentLevelData.enemies);
    spawnCoins(45); spawnCrystals(18);
    closeLevelSelect();
    showToast(`${currentLevelData.name} siap dimainkan!`);
}

// 6. KONTROL KEYBOARD & MOBILE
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

const joystickZone = document.getElementById('joystickZone');
const joystickStick = document.getElementById('joystickStick');

function resetJoystick() {
    mobileInput.x = 0;
    mobileInput.y = 0;
    mobileInput.active = false;
    mobileInput.pointerId = null;
    keys.space = false;
    keys.shift = false;
    if (joystickStick) {
        joystickStick.style.transform = 'translate(-50%, -50%)';
    }
}

function updateJoystickFromClient(clientX, clientY) {
    if (!joystickZone || !joystickStick) return;
    const rect = joystickZone.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxRadius = rect.width * 0.35;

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
        if (playerState.isPaused || playerState.isGameOver || playerState.isVictory) return;
        e.preventDefault();
        try { joystickZone.setPointerCapture(e.pointerId); } catch (_) {}
        mobileInput.active = true;
        mobileInput.pointerId = e.pointerId;
        updateJoystickFromClient(e.clientX, e.clientY);
    }, { passive: false });

    joystickZone.addEventListener('pointermove', (e) => {
        if (!mobileInput.active || e.pointerId !== mobileInput.pointerId) return;
        e.preventDefault();
        updateJoystickFromClient(e.clientX, e.clientY);
    }, { passive: false });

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
        if (playerState.isPaused || playerState.isGameOver || playerState.isVictory) return;
        e.preventDefault();
        keys[keyName] = true;
    };
    const release = (e) => {
        e.preventDefault();
        keys[keyName] = false;
    };
    btn.addEventListener('pointerdown', press, { passive: false });
    btn.addEventListener('pointerup', release);
    btn.addEventListener('pointercancel', release);
    btn.addEventListener('pointerleave', release);
}

bindHoldButton('btnAscend', 'space');
bindHoldButton('btnDescend', 'shift');

const btnVehicle = document.getElementById('btnVehicle');
if (btnVehicle) {
    btnVehicle.addEventListener('pointerdown', (e) => {
        if (playerState.isPaused || playerState.isGameOver || playerState.isVictory) return;
        e.preventDefault();
        interactVehicle();
    }, { passive: false });
}

const btnFire = document.getElementById('btnFire');
if (btnFire) {
    btnFire.addEventListener('pointerdown', (e) => {
        if (playerState.isPaused || playerState.isGameOver || playerState.isVictory) return;
        e.preventDefault();
        shootBullet();
    }, { passive: false });
}

function interactVehicle() {
    const badge = document.getElementById('vehicleStatusBadge');
    if (playerState.mode === 'walk') {
        let closest = planes.find(p => playerGroup.position.distanceTo(p.position) < 8.5);
        if (closest) {
            playerState.mode = 'plane'; playerState.activeVehicle = closest;
            if (badge) badge.innerHTML = `<i class="bi bi-airplane-fill"></i> ${closest.userData.name}`;
            showToast("Naik " + closest.userData.name + "!");
        } else showToast("Dekati pesawat terlebih dahulu!");
    } else {
        playerState.mode = 'walk'; playerState.activeVehicle = null;
        if (badge) badge.innerHTML = `<i class="bi bi-person-walking"></i> Jalan Kaki`;
    }
}

function shootBullet() {
    if (playerState.isPaused || playerState.isGameOver || playerState.isVictory) return;
    let forward = new THREE.Vector3(0, 0, 1).applyAxisAngle(new THREE.Vector3(0, 1, 0), playerGroup.rotation.y);
    let startPos = playerGroup.position.clone().add(new THREE.Vector3(0, 1.5, 0));
    playSound(playerState.weaponType === 'bomb' ? 'bomb' : 'shoot');
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 8), new THREE.MeshBasicMaterial({ color: 0xfde047 }));
    b.position.copy(startPos); b.userData = { dir: forward, life: 60, damage: playerState.weaponDmg };
    scene.add(b); bullets.push(b);
}

// 7. RESIZE & GAME LOOP
function syncViewportSize() {
    const w = Math.max(container.clientWidth, 320), h = Math.max(container.clientHeight, 320);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr); camera.aspect = w / h; camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    if (minimapCanvas && ctxMap) {
        minimapCanvas.width = 82 * dpr; minimapCanvas.height = 82 * dpr;
        ctxMap.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
}
window.addEventListener('resize', syncViewportSize);
window.addEventListener('orientationchange', () => setTimeout(syncViewportSize, 150));
syncViewportSize();

function animate() {
    requestAnimationFrame(animate);
    for (let i = activeParticles.length - 1; i >= 0; i--) {
        const p = activeParticles[i];
        p.mesh.position.add(p.vel); p.vel.y -= 0.03; p.life--;
        if (p.life <= 0) { scene.remove(p.mesh); activeParticles.splice(i, 1); }
    }
    if (playerState.isPaused || playerState.isGameOver) { renderer.render(scene, camera); return; }

    let speed = (playerState.mode === 'plane' ? 0.9 : 0.35) * currentLevelData.speedMultiplier;
    const moveX = ((keys.d ? 1 : 0) - (keys.a ? 1 : 0) + mobileInput.x) * speed;
    const moveZ = ((keys.s ? 1 : 0) - (keys.w ? 1 : 0) + mobileInput.y) * speed;

    if (Math.abs(moveX) > 0.02 || Math.abs(moveZ) > 0.02) {
        playerGroup.position.x += moveX; playerGroup.position.z += moveZ;
        playerGroup.rotation.y = Math.atan2(moveX, moveZ);
        if (playerState.mode === 'walk') {
            playerGroup.position.y = getTerrainHeight(playerGroup.position.x, playerGroup.position.z);
            walkCycle += 0.3;
            playerGroup.getObjectByName("leftLegGroup").rotation.x = Math.sin(walkCycle) * 0.6;
            playerGroup.getObjectByName("rightLegGroup").rotation.x = -Math.sin(walkCycle) * 0.6;
            playerGroup.getObjectByName("leftArmGroup").rotation.x = -Math.sin(walkCycle) * 0.5;
            playerGroup.getObjectByName("rightArmGroup").rotation.x = Math.sin(walkCycle) * 0.5;
        } else if (playerState.activeVehicle) {
            playerState.activeVehicle.position.copy(playerGroup.position);
            playerState.activeVehicle.rotation.y = playerGroup.rotation.y;
            playerState.activeVehicle.getObjectByName("propeller").rotation.z += 0.5;
        }
    }

    if (playerState.mode === 'plane' && playerState.activeVehicle) {
        if (keys.space) playerGroup.position.y += 0.35;
        if (keys.shift) {
            const minY = getTerrainHeight(playerGroup.position.x, playerGroup.position.z);
            playerGroup.position.y = Math.max(minY, playerGroup.position.y - 0.35);
        }
        playerState.activeVehicle.position.copy(playerGroup.position);
        playerState.activeVehicle.rotation.y = playerGroup.rotation.y;
        playerState.activeVehicle.getObjectByName("propeller").rotation.z += 0.35;
    }

    const targetPetX = playerGroup.position.x + Math.sin(playerGroup.rotation.y + 1.2) * 2.5;
    const targetPetZ = playerGroup.position.z + Math.cos(playerGroup.rotation.y + 1.2) * 2.5;
    shibaPet.position.x += (targetPetX - shibaPet.position.x) * 0.08;
    shibaPet.position.z += (targetPetZ - shibaPet.position.z) * 0.08;
    shibaPet.position.y = getTerrainHeight(shibaPet.position.x, shibaPet.position.z);
    shibaPet.rotation.y = playerGroup.rotation.y;

    enemies.forEach(enemy => {
        let dx = playerGroup.position.x - enemy.position.x;
        let dz = playerGroup.position.z - enemy.position.z;
        let dist = Math.hypot(dx, dz);
        if (dist < 48) {
            if (dist > 6) {
                enemy.position.x += (dx / dist) * 0.045; enemy.position.z += (dz / dist) * 0.045;
                enemy.position.y = getTerrainHeight(enemy.position.x, enemy.position.z);
            }
            enemy.rotation.y = Math.atan2(dx, dz);
            enemy.userData.shootCooldown--;
            if (enemy.userData.shootCooldown <= 0) { enemyShoot(enemy); enemy.userData.shootCooldown = 95; }
        }
    });

    for (let i = bullets.length - 1; i >= 0; i--) {
        const b = bullets[i]; b.position.addScaledVector(b.userData.dir, 1.0); b.userData.life--;
        let hit = false;
        for (let j = enemies.length - 1; j >= 0; j--) {
            if (b.position.distanceTo(enemies[j].position) < 1.8) {
                enemies[j].userData.hp -= b.userData.damage;
                scene.remove(b); bullets.splice(i, 1); hit = true;
                if (enemies[j].userData.hp <= 0) {
                    spawnExplosionEffect(enemies[j].position, 0xf97316, 12);
                    scene.remove(enemies[j]); enemies.splice(j, 1);
                    playerState.gold += 30; updateHUD(); checkLevelVictory();
                }
                break;
            }
        }
        if (!hit && b.userData.life <= 0) { scene.remove(b); bullets.splice(i, 1); }
    }

    for (let i = enemyBullets.length - 1; i >= 0; i--) {
        const eb = enemyBullets[i]; eb.position.addScaledVector(eb.userData.dir, 0.55); eb.userData.life--;
        if (eb.position.distanceTo(playerGroup.position) < 1.6) {
            scene.remove(eb); enemyBullets.splice(i, 1); reducePlayerHp(10);
        } else if (eb.userData.life <= 0) { scene.remove(eb); enemyBullets.splice(i, 1); }
    }

    coins.forEach((c, i) => {
        c.rotation.z += 0.05;
        if (playerGroup.position.distanceTo(c.position) < 1.8) {
            scene.remove(c); coins.splice(i, 1); playerState.gold += 25; playSound('coin'); updateHUD();
        }
    });

    lifeCrystals.forEach((c, i) => {
        c.rotation.y += 0.05;
        if (playerGroup.position.distanceTo(c.position) < 1.8) {
            scene.remove(c); lifeCrystals.splice(i, 1);
            playerState.hp = Math.min(playerState.maxHp, playerState.hp + 35); playSound('heal'); updateHUD();
        }
    });

    dirLight.position.set(playerGroup.position.x + 80, playerGroup.position.y + 130, playerGroup.position.z + 70);
    dirLight.target.position.copy(playerGroup.position);

    camera.position.x += (playerGroup.position.x - camera.position.x) * 0.1;
    camera.position.y += (playerGroup.position.y + 7.5 - camera.position.y) * 0.1;
    camera.position.z += (playerGroup.position.z + 13 - camera.position.z) * 0.1;
    camera.lookAt(playerGroup.position.x, playerGroup.position.y + 2.0, playerGroup.position.z);

    renderMinimap();
    document.getElementById('posX').innerText = Math.round(playerGroup.position.x);
    document.getElementById('posZ').innerText = Math.round(playerGroup.position.z);
    renderer.render(scene, camera);
}
animate();

// 8. UI ACTIONS
function selectGender(gender) {
    playerState.gender = gender;
    scene.remove(playerGroup);
    playerGroup = createCharacterMesh(gender, 'player');
    playerGroup.position.set(0, 0, 0);
    scene.add(playerGroup);
    document.getElementById('genderModal').style.display = 'none';
    playerState.isPaused = false;
    showToast("Selamat bermain! Shiba Inu ikut bersamamu.");
}

function updateHUD() {
    document.getElementById('hudHp').innerText = playerState.hp + "/" + playerState.maxHp;
    document.getElementById('hudGold').innerText = playerState.gold;
    document.getElementById('hudEnemies').innerText = enemies.length;
}

function showToast(text) {
    const toast = document.getElementById('toastMsg');
    document.getElementById('toastText').innerText = text;
    toast.style.display = 'block';
    setTimeout(() => toast.style.display = 'none', 2500);
}

function restartGame() {
    resetJoystick();
    playerState.hp = 100; playerState.isGameOver = false; playerState.isVictory = false; playerState.isPaused = false;
    playerGroup.position.set(0, 0, 0);
    document.getElementById('gameOverScreen').style.display = 'none';
    spawnEnemiesForLevel(currentLevelData.enemies);
    updateHUD();
}