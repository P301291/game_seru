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
        }
    } catch (e) {}
}

window.addEventListener('pointerdown', ensureAudioContext, { passive: true });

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
    gender: 'male', level: 1, hp: 100, maxHp: 100, gold: 350,
    currentWeapon: 'Pistol Standard', weaponType: 'bullet', weaponDmg: 30,
    mode: 'walk', activeVehicle: null, isGameOver: false, isVictory: false, isPaused: true
};

const collisionBoxes = [];
let terrainMesh;
const dynamicEnvironment = [];
const activeParticles = [];
let activeCatalogTab = 'weapon';
let bonusMoveSpeed = 0;
let lastShotAt = 0;
let currentBoss = null;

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
        ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.09)' : 'rgba(20,83,45,0.12)';
        ctx.fillRect(Math.random() * 256, Math.random() * 256, 2, 4 + Math.random() * 4);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(32, 32);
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
    tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(4, 24);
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

function buildParkProps() {
    const pathMat = new THREE.MeshStandardMaterial({ map: createDirtPathTexture(), roughness: 0.92 });
    const roadNS = new THREE.Mesh(new THREE.BoxGeometry(10, 0.08, 180), pathMat); roadNS.position.set(0, 0.04, 0); roadNS.receiveShadow = true; scene.add(roadNS); dynamicEnvironment.push(roadNS);
    const roadEW = new THREE.Mesh(new THREE.BoxGeometry(180, 0.08, 10), pathMat); roadEW.position.set(0, 0.04, 0); roadEW.receiveShadow = true; scene.add(roadEW); dynamicEnvironment.push(roadEW);
    for (let i = 0; i < 3; i++) {
        const arrow = new THREE.Mesh(new THREE.ConeGeometry(0.95, 1.8, 3), new THREE.MeshBasicMaterial({ color: 0xfde047 }));
        arrow.rotation.x = -Math.PI / 2; arrow.position.set(0, 0.14, -5 - i * 4.5); scene.add(arrow); dynamicEnvironment.push(arrow);
    }
    const fountain = new THREE.Group();
    const base = new THREE.Mesh(new THREE.CylinderGeometry(5.5, 6, 1.1, 20), new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.5 })); base.position.y = 0.55; base.castShadow = true; fountain.add(base);
    const water = new THREE.Mesh(new THREE.CylinderGeometry(4.8, 4.8, 0.9, 20), new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.1 })); water.position.y = 0.72; fountain.add(water);
    fountain.position.set(0, 0, -40); scene.add(fountain); dynamicEnvironment.push(fountain);
}

function createVariedFlora(x, z, lvl) {
    const floraGroup = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.6, 3.6, 7), new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.9 })); trunk.position.y = 1.8; floraGroup.add(trunk);
    const leafColor = lvl === 3 ? 0xf8fafc : (lvl === 6 ? 0xea580c : 0x16a34a);
    const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(2.6), new THREE.MeshStandardMaterial({ color: leafColor, roughness: 0.75 })); crown.position.y = 4.2; crown.castShadow = true; floraGroup.add(crown);
    floraGroup.position.set(x, getTerrainHeight(x, z), z);
    return floraGroup;
}

function buildEnvironmentForLevel(levelObj) {
    dynamicEnvironment.forEach(obj => scene.remove(obj)); dynamicEnvironment.length = 0; collisionBoxes.length = 0;
    scene.background.setHex(levelObj.fogColor); scene.fog.color.setHex(levelObj.fogColor);
    if (terrainMesh) scene.remove(terrainMesh);
    const terrainGeo = new THREE.PlaneGeometry(460, 460, 64, 64); terrainGeo.rotateX(-Math.PI / 2);
    const posAttr = terrainGeo.attributes.position;
    for (let i = 0; i < posAttr.count; i++) posAttr.setY(i, getTerrainHeight(posAttr.getX(i), posAttr.getZ(i)));
    terrainGeo.computeVertexNormals();
    terrainMesh = new THREE.Mesh(terrainGeo, new THREE.MeshStandardMaterial({ map: createProceduralGrassTexture(levelObj), roughness: 0.88 }));
    terrainMesh.receiveShadow = true; scene.add(terrainMesh); dynamicEnvironment.push(terrainMesh);
    buildParkProps();
    for (let t = 0; t < 55; t++) {
        const rx = (Math.random() - 0.5) * 320, rz = (Math.random() - 0.5) * 320;
        if (Math.abs(rx) > 16 && Math.abs(rz) > 16) { const tree = createVariedFlora(rx, rz, levelObj.level); scene.add(tree); dynamicEnvironment.push(tree); }
    }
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

    // Leher
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.24, 8), skinMat);
    neck.position.y = 2.15;
    charGroup.add(neck);

    // Kepala
    const head = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.1, 1.1), skinMat);
    head.position.y = 2.68;
    head.castShadow = true;
    charGroup.add(head);

    // Rambut & aksesori kepala
    const hairTop = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.34, 1.18), hairMat);
    hairTop.position.set(0, 3.24, -0.02);
    charGroup.add(hairTop);
    const hairBack = new THREE.Mesh(new THREE.BoxGeometry(1.2, gender === 'female' ? 0.95 : 0.55, 0.26), hairMat);
    hairBack.position.set(0, gender === 'female' ? 2.62 : 2.86, -0.56);
    charGroup.add(hairBack);
    if (!isEnemy && gender === 'female') {
        const ribbonMat = new THREE.MeshStandardMaterial({ color: 0xef4444 });
        const ribbon = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.24, 0.22), ribbonMat);
        ribbon.position.set(0, 3.36, -0.45);
        charGroup.add(ribbon);
    }

    // Telinga kiri & kanan
    const earGeo = new THREE.BoxGeometry(0.14, 0.32, 0.24);
    const earL = new THREE.Mesh(earGeo, skinMat); earL.position.set(0.62, 2.68, 0); charGroup.add(earL);
    const earR = new THREE.Mesh(earGeo, skinMat); earR.position.set(-0.62, 2.68, 0); charGroup.add(earR);

    // Mata (putih + pupil) & alis
    const eyeWhiteGeo = new THREE.BoxGeometry(0.24, 0.22, 0.08);
    const pupilGeo = new THREE.BoxGeometry(0.12, 0.16, 0.1);
    const browGeo = new THREE.BoxGeometry(0.26, 0.07, 0.09);
    const eyeL = new THREE.Mesh(eyeWhiteGeo, eyeWhiteMat); eyeL.position.set(0.26, 2.74, 0.56);
    const eyeR = new THREE.Mesh(eyeWhiteGeo, eyeWhiteMat); eyeR.position.set(-0.26, 2.74, 0.56);
    const pupilL = new THREE.Mesh(pupilGeo, pupilMat); pupilL.position.set(0.26, 2.73, 0.59);
    const pupilR = new THREE.Mesh(pupilGeo, pupilMat); pupilR.position.set(-0.26, 2.73, 0.59);
    const browL = new THREE.Mesh(browGeo, hairMat); browL.position.set(0.26, 2.91, 0.57); browL.rotation.z = isEnemy ? -0.22 : 0;
    const browR = new THREE.Mesh(browGeo, hairMat); browR.position.set(-0.26, 2.91, 0.57); browR.rotation.z = isEnemy ? 0.22 : 0;
    charGroup.add(eyeL, eyeR, pupilL, pupilR, browL, browR);

    // Hidung
    const nose = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.2, 0.22), skinMat);
    nose.position.set(0, 2.6, 0.62);
    charGroup.add(nose);

    // Mulut
    const mouth = new THREE.Mesh(new THREE.BoxGeometry(isEnemy ? 0.42 : 0.32, 0.1, 0.08), mouthMat);
    mouth.position.set(0, 2.36, 0.56);
    charGroup.add(mouth);

    // Badan / Torso
    const torso = new THREE.Mesh(new THREE.BoxGeometry(1.45, 1.45, 0.8), jacketMat);
    torso.position.y = 1.45;
    torso.castShadow = true;
    charGroup.add(torso);

    // Anggota tubuh bawah: Kaki, lutut/celana, sepatu
    const leftLegGroup = new THREE.Group(); leftLegGroup.position.set(0.36, 0.8, 0); leftLegGroup.name = "leftLegGroup";
    const lLeg = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.72, 0.65), pantsMat); lLeg.position.y = -0.35; leftLegGroup.add(lLeg);
    const lShoe = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.24, 0.82), shoeMat); lShoe.position.set(0, -0.75, 0.1); leftLegGroup.add(lShoe);
    charGroup.add(leftLegGroup);

    const rightLegGroup = new THREE.Group(); rightLegGroup.position.set(-0.36, 0.8, 0); rightLegGroup.name = "rightLegGroup";
    const rLeg = lLeg.clone(); rightLegGroup.add(rLeg);
    const rShoe = lShoe.clone(); rightLegGroup.add(rShoe);
    charGroup.add(rightLegGroup);

    // Anggota tubuh atas: Lengan, telapak tangan, senjata
    const leftArmGroup = new THREE.Group(); leftArmGroup.position.set(1.02, 2.0, 0); leftArmGroup.name = "leftArmGroup";
    const lArm = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.92, 0.58), jacketMat); lArm.position.y = -0.36; leftArmGroup.add(lArm);
    const lHand = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.28, 0.48), skinMat); lHand.position.y = -0.92; leftArmGroup.add(lHand);
    charGroup.add(leftArmGroup);

    const rightArmGroup = new THREE.Group(); rightArmGroup.position.set(-1.02, 2.0, 0); rightArmGroup.name = "rightArmGroup";
    const rArm = lArm.clone(); rightArmGroup.add(rArm);
    const rHand = lHand.clone(); rightArmGroup.add(rHand);
    const gun = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.26, 0.9), new THREE.MeshStandardMaterial({ color: isEnemy ? 0xef4444 : 0x334155 }));
    gun.position.set(0, -1.0, 0.45);
    rightArmGroup.add(gun);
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

    // Badan & ekor
    const body = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.4, 5.2), bodyMat); body.position.y = 2.4; body.castShadow = true; g.add(body);
    const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.35, 3.4, 6), bodyMat);
    tail.rotation.x = -Math.PI / 3; tail.position.set(0, 2.7, -3.5); g.add(tail);

    // Kepala, telinga, mata, hidung, mulut & taring
    const head = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.0, 2.4), bodyMat); head.position.set(0, 3.2, 3.1); head.castShadow = true; g.add(head);
    const earL = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.95, 4), bodyMat); earL.position.set(0.85, 4.45, 2.9); g.add(earL);
    const earR = earL.clone(); earR.position.x = -0.85; g.add(earR);

    const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.32, 0.14), eyeGlowMat); eyeL.position.set(0.68, 3.55, 4.28);
    const eyeR = eyeL.clone(); eyeR.position.x = -0.68;
    g.add(eyeL, eyeR);

    const snout = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.05, 1.5), accentMat); snout.position.set(0, 2.85, 4.45); g.add(snout);
    const nose = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.38, 0.25), new THREE.MeshBasicMaterial({ color: 0x0f172a })); nose.position.set(0, 3.18, 5.18); g.add(nose);
    const mouth = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.24, 0.2), mouthMat); mouth.position.set(0, 2.45, 5.12); g.add(mouth);

    const fangL = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.55, 4), fangMat); fangL.rotation.x = Math.PI; fangL.position.set(0.42, 2.38, 5.05);
    const fangR = fangL.clone(); fangR.position.x = -0.42;
    g.add(fangL, fangR);

    // Mahkota Raja
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.15, 0.85, 6), new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xca8a04, emissiveIntensity: 0.35 }));
    crown.position.set(0, 4.75, 3.0); g.add(crown);

    // Ciri khas per hewan raja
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

    // 4 kaki + cakar
    const legGeo = new THREE.BoxGeometry(0.9, 1.8, 0.9);
    const clawMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
    [[-1.2, -1.8], [1.2, -1.8], [-1.2, 1.8], [1.2, 1.8]].forEach(([lx, lz]) => {
        const leg = new THREE.Mesh(legGeo, bodyMat); leg.position.set(lx, 0.9, lz); leg.castShadow = true; g.add(leg);
        const paw = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.35, 1.05), accentMat); paw.position.set(lx, 0.18, lz + 0.12); g.add(paw);
        const claw = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.5, 4), clawMat); claw.rotation.x = Math.PI / 2; claw.position.set(lx, 0.16, lz + 0.72); g.add(claw);
    });
    return g;
}

function createShibaPet() {
    const dog = new THREE.Group();
    const furMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.6 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.6 });
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
    const noseMat = new THREE.MeshBasicMaterial({ color: 0x111827 });
    const tongueMat = new THREE.MeshBasicMaterial({ color: 0xfb7185 });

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
    [[-0.22, -0.35], [0.22, -0.35], [-0.22, 0.38], [0.22, 0.38]].forEach(([lx, lz]) => {
        const leg = new THREE.Mesh(legGeo, whiteMat); leg.position.set(lx, 0.21, lz); dog.add(leg);
    });
    return dog;
}

buildEnvironmentForLevel(currentLevelData);
let playerGroup = createCharacterMesh('male', 'player'); playerGroup.position.set(0, 0, 0); scene.add(playerGroup);
let shibaPet = createShibaPet(); shibaPet.position.set(2.4, 0, -1.2); scene.add(shibaPet);

function callPet() { shibaPet.position.set(playerGroup.position.x + 2.2, playerGroup.position.y, playerGroup.position.z - 1.0); playSound('coin'); showToast("Guk! Shiba Inu mendekat!"); }

const planes = [];
function createStandardPlane(x, z, colorMain, name) {
    const planeGroup = new THREE.Group();
    const fuselage = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.65, 6.5, 12), new THREE.MeshStandardMaterial({ color: colorMain, metalness: 0.4, roughness: 0.35 })); fuselage.rotation.x = Math.PI / 2; fuselage.position.y = 1.2; fuselage.castShadow = true; planeGroup.add(fuselage);
    const wing = new THREE.Mesh(new THREE.BoxGeometry(9.5, 0.14, 1.9), new THREE.MeshStandardMaterial({ color: 0xf8fafc })); wing.position.set(0, 1.45, 0); wing.castShadow = true; planeGroup.add(wing);
    const prop = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.2, 0.08), new THREE.MeshStandardMaterial({ color: 0x0f172a })); prop.position.set(0, 1.2, 3.3); prop.name = "propeller"; planeGroup.add(prop);
    planeGroup.position.set(x, getTerrainHeight(x, z), z); planeGroup.userData = { name, isPlane: true }; scene.add(planeGroup); planes.push(planeGroup);
}
createStandardPlane(-22, 16, 0xef4444, "Pesawat Merah-Putih");
createStandardPlane(32, -24, 0x3b82f6, "Jet Tempur Alpha");

const bullets = [], enemyBullets = [];
let enemies = [];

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
    if (!currentBoss || currentBoss.userData.hp <= 0) { box.style.display = 'none'; return; }
    box.style.display = 'block';
    const pct = Math.max(0, Math.min(100, (currentBoss.userData.hp / currentBoss.userData.maxHp) * 100));
    document.getElementById('bossNameLabel').innerText = `👑 ${currentBoss.userData.name}`;
    document.getElementById('bossHpText').innerText = `${Math.ceil(currentBoss.userData.hp)}/${currentBoss.userData.maxHp}`;
    document.getElementById('bossHpBar').style.width = `${pct}%`;
}

function spawnEnemiesForLevel(count) {
    enemies.forEach(e => scene.remove(e)); enemies = [];
    for (let i = 0; i < count; i++) {
        const enemy = createCharacterMesh('male', 'enemy');
        let rx = (Math.random() - 0.5) * 180, rz = (Math.random() - 0.5) * 180;
        if (Math.hypot(rx, rz) < 20) rx += 26;
        enemy.position.set(rx, getTerrainHeight(rx, rz), rz);
        enemy.userData = { hp: 50 + (currentLevelData.level * 15), shootCooldown: 50 + Math.random() * 80 };
        scene.add(enemy); enemies.push(enemy);
    }
    spawnBossForLevel(currentLevelData); updateHUD();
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
    ctxMap.fillStyle = '#38bdf8'; ctxMap.beginPath(); ctxMap.arc(center, center, 4, 0, Math.PI * 2); ctxMap.fill();
    ctxMap.fillStyle = '#ef4444';
    enemies.forEach(e => {
        const dx = (e.position.x - playerGroup.position.x) * scale, dz = (e.position.z - playerGroup.position.z) * scale;
        if (Math.hypot(dx, dz) < radius) { ctxMap.beginPath(); ctxMap.arc(center + dx, center + dz, 3, 0, Math.PI * 2); ctxMap.fill(); }
    });
    if (currentBoss && currentBoss.userData.hp > 0) {
        const dx = (currentBoss.position.x - playerGroup.position.x) * scale, dz = (currentBoss.position.z - playerGroup.position.z) * scale;
        ctxMap.fillStyle = '#facc15'; ctxMap.beginPath(); ctxMap.arc(center + dx, center + dz, 5.5, 0, Math.PI * 2); ctxMap.fill();
    }
}

function enemyShoot(enemy, isBoss = false) {
    const bullet = new THREE.Mesh(new THREE.SphereGeometry(isBoss ? 0.55 : 0.28, 8, 8), new THREE.MeshBasicMaterial({ color: isBoss ? 0xfacc15 : 0xef4444 }));
    const dir = new THREE.Vector3().subVectors(playerGroup.position, enemy.position).normalize();
    bullet.position.copy(enemy.position).add(new THREE.Vector3(0, isBoss ? 2.6 : 1.5, 0));
    bullet.userData = { dir, life: 95, dmg: isBoss ? enemy.userData.dmg : 10 };
    scene.add(bullet); enemyBullets.push(bullet);
}

function reducePlayerHp(amount) {
    if (playerState.isGameOver || playerState.isVictory) return;
    playerState.hp -= amount;
    if (playerState.hp <= 0) {
        playerState.hp = 0; playerState.isGameOver = true; resetJoystick();
        document.getElementById('gameOverScreen').style.display = 'flex'; playSound('hit');
    } else { playSound('hit'); showToast(`Terkena Serangan! (-${amount} HP)`); }
    updateHUD();
}

function checkLevelVictory() {
    if (playerState.isVictory || playerState.isGameOver) return;
    if (enemies.length > 0 || (currentBoss && currentBoss.userData.hp > 0)) return;
    playerState.isVictory = true; playerState.isPaused = true; resetJoystick();
    const bonus = 150 + currentLevelData.level * 75;
    playerState.gold += bonus; updateHUD(); playSound('win');
    document.getElementById('victorySubtitle').innerText = `${currentLevelData.boss.name} & semua musuh berhasil dikalahkan!`;
    document.getElementById('victoryBonus').innerText = `Bonus +${bonus} Gold`;
    document.getElementById('victoryScreen').style.display = 'flex';
    appendGameLog(`MENANG! ${currentLevelData.boss.name} tumbang (+${bonus} Gold).`);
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
        { id: 'house_classic', name: 'Cottage Kayu', tier: 'Common', icon: '🏡', cost: 60, desc: 'Rumah klasik beratap merah.' },
        { id: 'house_modern', name: 'Villa Modern', tier: 'Rare', icon: '🏢', cost: 150, desc: 'Hunian putih minimalis 3D.' },
        { id: 'fort_stone', name: 'Benteng Batu', tier: 'Epic', icon: '🏰', cost: 200, desc: 'Dinding pertahanan arena.' },
        { id: 'cyber_tower', name: 'Cyber Spire', tier: 'Legendary', icon: '🗼', cost: 360, desc: 'Menara neon futuristik.' },
        { id: 'watch_tower', name: 'Menara Pantau', tier: 'Common', icon: '🗼', cost: 90, desc: 'Pos pengawas tinggi.' },
        { id: 'tavern', name: 'Kedai Petualang', tier: 'Common', icon: '🍺', cost: 110, desc: 'Tempat istirahat warga.' },
        { id: 'blacksmith', name: 'Bengkel Besi', tier: 'Rare', icon: '⚒️', cost: 165, desc: 'Bengkel senjata 3D.' },
        { id: 'bunker', name: 'Bunker Baja', tier: 'Epic', icon: '🛡️', cost: 230, desc: 'Perlindungan tebal.' },
        { id: 'dojo', name: 'Dojo Samurai', tier: 'Rare', icon: '⛩️', cost: 185, desc: 'Gerbang dojo klasik.' },
        { id: 'lighthouse', name: 'Mercusuar', tier: 'Epic', icon: '🚨', cost: 260, desc: 'Menara cahaya pantai.' },
        { id: 'pagoda', name: 'Pagoda 3 Lantai', tier: 'Epic', icon: '🏯', cost: 290, desc: 'Bangunan bertingkat.' },
        { id: 'observatory', name: 'Observatorium', tier: 'Legendary', icon: '🔭', cost: 380, desc: 'Kubah riset langit.' },
        { id: 'crystal_hall', name: 'Aula Kristal', tier: 'Legendary', icon: '💎', cost: 420, desc: 'Struktur kristal bersinar.' },
        { id: 'arena_gate', name: 'Gerbang Arena', tier: 'Rare', icon: '🚪', cost: 140, desc: 'Gapura megah.' },
        { id: 'royal_castle', name: 'Istana Mega', tier: 'Legendary', icon: '👑', cost: 550, desc: 'Istana terbesar di arena.' }
    ],
    farm: [
        { id: 'farm_padi', name: 'Sawah Padi', tier: 'Common', icon: '🌾', cost: 30, desc: 'Petak sawah hijau subur.' },
        { id: 'farm_apple', name: 'Kebun Apel', tier: 'Rare', icon: '🍎', cost: 50, desc: 'Pohon buah merah.' },
        { id: 'greenhouse', name: 'Rumah Kaca', tier: 'Epic', icon: '🌿', cost: 130, desc: 'Kubah tanaman eksotis.' },
        { id: 'solar_garden', name: 'Taman Surya', tier: 'Legendary', icon: '☀️', cost: 240, desc: 'Taman kristal bercahaya.' },
        { id: 'corn_field', name: 'Ladang Jagung', tier: 'Common', icon: '🌽', cost: 35, desc: 'Tanaman jagung kuning.' },
        { id: 'carrot_plot', name: 'Kebun Wortel', tier: 'Common', icon: '🥕', cost: 35, desc: 'Petak wortel segar.' },
        { id: 'berry_bush', name: 'Semak Berry', tier: 'Common', icon: '🫐', cost: 45, desc: 'Semak buah biru.' },
        { id: 'pumpkin_patch', name: 'Kebun Labu', tier: 'Rare', icon: '🎃', cost: 65, desc: 'Labu oranye raksasa.' },
        { id: 'bamboo_grove', name: 'Rumpun Bambu', tier: 'Rare', icon: '🎍', cost: 80, desc: 'Bambu hijau tinggi.' },
        { id: 'flower_bed', name: 'Taman Bunga', tier: 'Common', icon: '🌷', cost: 55, desc: 'Hamparan bunga warna-warni.' },
        { id: 'orchid_dome', name: 'Kebun Anggrek', tier: 'Rare', icon: '🌸', cost: 95, desc: 'Tanaman hias ungu.' },
        { id: 'mushroom_ring', name: 'Lingkar Jamur', tier: 'Epic', icon: '🍄', cost: 120, desc: 'Jamur ajaib bercahaya.' },
        { id: 'bonsai_shrine', name: 'Bonsai Suci', tier: 'Epic', icon: '🌳', cost: 160, desc: 'Pohon bonsai kuno.' },
        { id: 'oasis_pond', name: 'Kolam Oasis', tier: 'Epic', icon: '💧', cost: 195, desc: 'Air jernih di kebun.' },
        { id: 'eden_tree', name: 'Pohon Eden', tier: 'Legendary', icon: '✨', cost: 320, desc: 'Pohon emas legendaris.' }
    ]
};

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
    const pos = playerGroup.position.clone().add(forward.multiplyScalar(6.0)); pos.y = getTerrainHeight(pos.x, pos.z);
    const obj = new THREE.Group(); let colliderRadius = 2.2;
    if (type.includes('tower') || type.includes('lighthouse') || type.includes('spire') || type.includes('castle')) {
        const spire = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 2.8, 10, 6), new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.4 })); spire.position.y = 5; spire.castShadow = true; obj.add(spire);
    } else if (type.includes('dome') || type.includes('greenhouse')) {
        const dome = new THREE.Mesh(new THREE.SphereGeometry(3.2, 12, 10), new THREE.MeshStandardMaterial({ color: 0x34d399, transparent: true, opacity: 0.6 })); dome.position.y = 2.2; obj.add(dome);
    } else if (type.includes('pond') || type.includes('oasis')) {
        const water = new THREE.Mesh(new THREE.CylinderGeometry(4.0, 4.0, 0.3, 16), new THREE.MeshStandardMaterial({ color: 0x0ea5e9 })); water.position.y = 0.2; obj.add(water); colliderRadius = 0;
    } else if (activeCatalogTab === 'house') {
        const w = new THREE.Mesh(new THREE.BoxGeometry(4.5, 3.2, 4.5), new THREE.MeshStandardMaterial({ color: 0x92400e })); w.position.y = 1.6; w.castShadow = true; obj.add(w);
        const r = new THREE.Mesh(new THREE.ConeGeometry(4.0, 2.2, 4), new THREE.MeshStandardMaterial({ color: 0xdc2626 })); r.position.y = 4.3; r.rotation.y = Math.PI / 4; obj.add(r);
    } else {
        const s = new THREE.Mesh(new THREE.BoxGeometry(5, 0.35, 5), new THREE.MeshStandardMaterial({ color: 0x22c55e })); s.position.y = 0.18; obj.add(s); colliderRadius = 0;
    }
    obj.position.copy(pos); scene.add(obj); dynamicEnvironment.push(obj);
    if (colliderRadius > 0) collisionBoxes.push({ x: pos.x, z: pos.z, r: colliderRadius });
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
    spawnCoins(45); spawnCrystals(18); playSound('coin'); closeLevelSelect();
    showToast(`${currentLevelData.name} — Lawan ${currentLevelData.boss.name}!`);
}

const keys = { w: false, a: false, s: false, d: false, space: false, shift: false };
const mobileInput = { x: 0, y: 0, active: false, pointerId: null };
let walkCycle = 0;

window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { closeBuildModal(); closeLevelSelect(); const s = document.getElementById('sqlModal'); if (s && s.style.display === 'flex') toggleSqlModal(); return; }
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
        const closest = planes.find(p => playerGroup.position.distanceTo(p.position) < 8.5);
        if (closest) { playerState.mode = 'plane'; playerState.activeVehicle = closest; if (badge) badge.innerHTML = `<i class="bi bi-airplane-fill"></i> ${closest.userData.name}`; playSound('coin'); showToast("Naik " + closest.userData.name + "!"); }
        else showToast("Dekati pesawat terlebih dahulu!");
    } else { playerState.mode = 'walk'; playerState.activeVehicle = null; if (badge) badge.innerHTML = `<i class="bi bi-person-walking"></i> Jalan Kaki`; }
}

function shootBullet() {
    if (playerState.isPaused || playerState.isGameOver || playerState.isVictory) return;
    const now = performance.now(), cooldown = playerState.weaponType === 'bomb' ? 360 : 140;
    if (now - lastShotAt < cooldown) return; lastShotAt = now;
    const forward = new THREE.Vector3(0, 0, 1).applyAxisAngle(new THREE.Vector3(0, 1, 0), playerGroup.rotation.y);
    const startPos = playerGroup.position.clone().add(new THREE.Vector3(0, 1.5, 0));
    playSound(playerState.weaponType === 'bomb' ? 'bomb' : 'shoot');
    (playerState.weaponType === 'shotgun' ? [-0.18, 0, 0.18] : [0]).forEach(ang => {
        const dir = forward.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), ang);
        const b = new THREE.Mesh(new THREE.SphereGeometry(playerState.weaponType === 'bomb' ? 0.55 : 0.32, 8, 8), new THREE.MeshBasicMaterial({ color: playerState.weaponType === 'bomb' ? 0xf97316 : 0xfde047 }));
        b.position.copy(startPos); b.userData = { dir, life: 60, damage: playerState.weaponDmg, isBomb: playerState.weaponType === 'bomb' };
        scene.add(b); bullets.push(b);
    });
}

function syncViewportSize() {
    const w = Math.max(container.clientWidth, 320), h = Math.max(container.clientHeight, 320), dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr); camera.aspect = w / h; camera.updateProjectionMatrix(); renderer.setSize(w, h, false);
    if (minimapCanvas && ctxMap) { minimapCanvas.width = 82 * dpr; minimapCanvas.height = 82 * dpr; ctxMap.setTransform(dpr, 0, 0, dpr, 0, 0); }
}
window.addEventListener('resize', syncViewportSize);
window.addEventListener('orientationchange', () => setTimeout(syncViewportSize, 150));
syncViewportSize();

function animate() {
    requestAnimationFrame(animate);
    for (let i = activeParticles.length - 1; i >= 0; i--) { const p = activeParticles[i]; p.mesh.position.add(p.vel); p.vel.y -= 0.03; p.life--; if (p.life <= 0) { scene.remove(p.mesh); activeParticles.splice(i, 1); } }
    if (playerState.isPaused || playerState.isGameOver) { renderer.render(scene, camera); return; }

    const speed = ((playerState.mode === 'plane' ? 0.9 : 0.35) + (playerState.mode === 'walk' ? bonusMoveSpeed : 0)) * currentLevelData.speedMultiplier;
    const moveX = ((keys.d ? 1 : 0) - (keys.a ? 1 : 0) + mobileInput.x) * speed, moveZ = ((keys.s ? 1 : 0) - (keys.w ? 1 : 0) + mobileInput.y) * speed;
    if (Math.abs(moveX) > 0.02 || Math.abs(moveZ) > 0.02) {
        const nextX = playerGroup.position.x + moveX, nextZ = playerGroup.position.z + moveZ;
        if (!(playerState.mode === 'walk' && collisionBoxes.some(box => Math.hypot(nextX - box.x, nextZ - box.z) < box.r))) { playerGroup.position.x = nextX; playerGroup.position.z = nextZ; }
        playerGroup.rotation.y = Math.atan2(moveX, moveZ);
        if (playerState.mode === 'walk') {
            playerGroup.position.y = getTerrainHeight(playerGroup.position.x, playerGroup.position.z); walkCycle += 0.3;
            playerGroup.getObjectByName("leftLegGroup").rotation.x = Math.sin(walkCycle) * 0.6;
            playerGroup.getObjectByName("rightLegGroup").rotation.x = -Math.sin(walkCycle) * 0.6;
            playerGroup.getObjectByName("leftArmGroup").rotation.x = -Math.sin(walkCycle) * 0.5;
            playerGroup.getObjectByName("rightArmGroup").rotation.x = Math.sin(walkCycle) * 0.5;
        } else if (playerState.activeVehicle) { playerState.activeVehicle.position.copy(playerGroup.position); playerState.activeVehicle.rotation.y = playerGroup.rotation.y; playerState.activeVehicle.getObjectByName("propeller").rotation.z += 0.5; }
    }
    if (playerState.mode === 'plane' && playerState.activeVehicle) {
        if (keys.space) playerGroup.position.y += 0.35;
        if (keys.shift) playerGroup.position.y = Math.max(getTerrainHeight(playerGroup.position.x, playerGroup.position.z), playerGroup.position.y - 0.35);
        playerState.activeVehicle.position.copy(playerGroup.position); playerState.activeVehicle.rotation.y = playerGroup.rotation.y; playerState.activeVehicle.getObjectByName("propeller").rotation.z += 0.35;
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

    for (let i = bullets.length - 1; i >= 0; i--) {
        const b = bullets[i]; b.position.addScaledVector(b.userData.dir, 1.0); b.userData.life--; let hit = false;
        if (currentBoss && currentBoss.userData.hp > 0 && b.position.distanceTo(currentBoss.position.clone().add(new THREE.Vector3(0, 2.2, 0))) < 4.5) {
            currentBoss.userData.hp -= b.userData.damage; spawnExplosionEffect(b.position, 0xfacc15, b.userData.isBomb ? 20 : 6);
            if (b.userData.isBomb) playSound('explosion');
            if (currentBoss.userData.hp <= 0) { currentBoss.userData.hp = 0; spawnExplosionEffect(currentBoss.position, 0xf59e0b, 32); playSound('explosion'); scene.remove(currentBoss); currentBoss = null; playerState.gold += 150; showToast(`${currentLevelData.boss.name} Kalah! (+150 Gold)`); }
            updateBossHUD(); updateHUD(); checkLevelVictory(); scene.remove(b); bullets.splice(i, 1); hit = true;
        }
        if (!hit) {
            for (let j = enemies.length - 1; j >= 0; j--) {
                if (b.position.distanceTo(enemies[j].position) < 1.8) {
                    if (b.userData.isBomb) {
                        spawnExplosionEffect(b.position, 0xf97316, 22); playSound('explosion');
                        for (let k = enemies.length - 1; k >= 0; k--) if (enemies[k].position.distanceTo(b.position) < 11) { enemies[k].userData.hp -= b.userData.damage; if (enemies[k].userData.hp <= 0) { scene.remove(enemies[k]); enemies.splice(k, 1); playerState.gold += 30; } }
                        updateHUD(); checkLevelVictory();
                    } else {
                        enemies[j].userData.hp -= b.userData.damage;
                        if (enemies[j].userData.hp <= 0) { spawnExplosionEffect(enemies[j].position, 0xf97316, 12); scene.remove(enemies[j]); enemies.splice(j, 1); playerState.gold += 30; updateHUD(); checkLevelVictory(); }
                    }
                    scene.remove(b); bullets.splice(i, 1); hit = true; break;
                }
            }
        }
        if (!hit && b.userData.life <= 0) { scene.remove(b); bullets.splice(i, 1); }
    }

    for (let i = enemyBullets.length - 1; i >= 0; i--) { const eb = enemyBullets[i]; eb.position.addScaledVector(eb.userData.dir, 0.55); eb.userData.life--; if (eb.position.distanceTo(playerGroup.position) < 1.8) { scene.remove(eb); enemyBullets.splice(i, 1); reducePlayerHp(eb.userData.dmg || 10); } else if (eb.userData.life <= 0) { scene.remove(eb); enemyBullets.splice(i, 1); } }
    coins.forEach((c, i) => { c.rotation.z += 0.05; if (playerGroup.position.distanceTo(c.position) < 1.8) { scene.remove(c); coins.splice(i, 1); playerState.gold += 25; playSound('coin'); updateHUD(); } });
    lifeCrystals.forEach((c, i) => { c.rotation.y += 0.05; if (playerGroup.position.distanceTo(c.position) < 1.8) { scene.remove(c); lifeCrystals.splice(i, 1); playerState.hp = Math.min(playerState.maxHp, playerState.hp + 35); playSound('heal'); updateHUD(); } });

    dirLight.position.set(playerGroup.position.x + 80, playerGroup.position.y + 130, playerGroup.position.z + 70); dirLight.target.position.copy(playerGroup.position);
    camera.position.x += (playerGroup.position.x - camera.position.x) * 0.1; camera.position.y += (playerGroup.position.y + 7.5 - camera.position.y) * 0.1; camera.position.z += (playerGroup.position.z + 13 - camera.position.z) * 0.1;
    camera.lookAt(playerGroup.position.x, playerGroup.position.y + 2.0, playerGroup.position.z);
    renderMinimap();
    document.getElementById('posX').innerText = Math.round(playerGroup.position.x); document.getElementById('posZ').innerText = Math.round(playerGroup.position.z);
    renderer.render(scene, camera);
}
animate();

function selectGender(gender) { playerState.gender = gender; scene.remove(playerGroup); playerGroup = createCharacterMesh(gender, 'player'); playerGroup.position.set(0, 0, 0); scene.add(playerGroup); document.getElementById('genderModal').style.display = 'none'; playerState.isPaused = false; playSound('coin'); showToast(`Selamat bermain! Lawan ${currentLevelData.boss.name}!`); }
function updateHUD() { document.getElementById('hudHp').innerText = playerState.hp + "/" + playerState.maxHp; document.getElementById('hudGold').innerText = playerState.gold; document.getElementById('hudEnemies').innerText = enemies.length + (currentBoss && currentBoss.userData.hp > 0 ? 1 : 0); }
function showToast(text) { const toast = document.getElementById('toastMsg'); document.getElementById('toastText').innerText = text; toast.style.display = 'block'; setTimeout(() => toast.style.display = 'none', 2500); }
function restartGame() { reseconst AudioCtx = window.AudioContext || window.webkitAudioContext;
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
        }
    } catch (e) {}
}

window.addEventListener('pointerdown', ensureAudioContext, { passive: true });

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
    gender: 'male', level: 1, hp: 100, maxHp: 100, gold: 350,
    currentWeapon: 'Pistol Standard', weaponType: 'bullet', weaponDmg: 30,
    mode: 'walk', activeVehicle: null, isGameOver: false, isVictory: false, isPaused: true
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
        ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.09)' : 'rgba(20,83,45,0.12)';
        ctx.fillRect(Math.random() * 256, Math.random() * 256, 2, 4 + Math.random() * 4);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(32, 32);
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
    tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(4, 24);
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

function buildParkProps() {
    const pathMat = new THREE.MeshStandardMaterial({ map: createDirtPathTexture(), roughness: 0.92 });
    const roadNS = new THREE.Mesh(new THREE.BoxGeometry(10, 0.08, 180), pathMat); roadNS.position.set(0, 0.04, 0); roadNS.receiveShadow = true; scene.add(roadNS); dynamicEnvironment.push(roadNS);
    const roadEW = new THREE.Mesh(new THREE.BoxGeometry(180, 0.08, 10), pathMat); roadEW.position.set(0, 0.04, 0); roadEW.receiveShadow = true; scene.add(roadEW); dynamicEnvironment.push(roadEW);
    for (let i = 0; i < 3; i++) {
        const arrow = new THREE.Mesh(new THREE.ConeGeometry(0.95, 1.8, 3), new THREE.MeshBasicMaterial({ color: 0xfde047 }));
        arrow.rotation.x = -Math.PI / 2; arrow.position.set(0, 0.14, -5 - i * 4.5); scene.add(arrow); dynamicEnvironment.push(arrow);
    }
    const fountain = new THREE.Group();
    const base = new THREE.Mesh(new THREE.CylinderGeometry(5.5, 6, 1.1, 20), new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.5 })); base.position.y = 0.55; base.castShadow = true; fountain.add(base);
    const water = new THREE.Mesh(new THREE.CylinderGeometry(4.8, 4.8, 0.9, 20), new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.1 })); water.position.y = 0.72; fountain.add(water);
    fountain.position.set(0, 0, -40); scene.add(fountain); dynamicEnvironment.push(fountain);
}

function createVariedFlora(x, z, lvl) {
    const floraGroup = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.6, 3.6, 7), new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.9 })); trunk.position.y = 1.8; floraGroup.add(trunk);
    const leafColor = lvl === 3 ? 0xf8fafc : (lvl === 6 ? 0xea580c : 0x16a34a);
    const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(2.6), new THREE.MeshStandardMaterial({ color: leafColor, roughness: 0.75 })); crown.position.y = 4.2; crown.castShadow = true; floraGroup.add(crown);
    floraGroup.position.set(x, getTerrainHeight(x, z), z);
    return floraGroup;
}

function buildEnvironmentForLevel(levelObj) {
    dynamicEnvironment.forEach(obj => scene.remove(obj)); dynamicEnvironment.length = 0; animatedProps.length = 0; collisionBoxes.length = 0;
    scene.background.setHex(levelObj.fogColor); scene.fog.color.setHex(levelObj.fogColor);
    if (terrainMesh) scene.remove(terrainMesh);
    const terrainGeo = new THREE.PlaneGeometry(460, 460, 64, 64); terrainGeo.rotateX(-Math.PI / 2);
    const posAttr = terrainGeo.attributes.position;
    for (let i = 0; i < posAttr.count; i++) posAttr.setY(i, getTerrainHeight(posAttr.getX(i), posAttr.getZ(i)));
    terrainGeo.computeVertexNormals();
    terrainMesh = new THREE.Mesh(terrainGeo, new THREE.MeshStandardMaterial({ map: createProceduralGrassTexture(levelObj), roughness: 0.88 }));
    terrainMesh.receiveShadow = true; scene.add(terrainMesh); dynamicEnvironment.push(terrainMesh);
    buildParkProps();
    for (let t = 0; t < 55; t++) {
        const rx = (Math.random() - 0.5) * 320, rz = (Math.random() - 0.5) * 320;
        if (Math.abs(rx) > 16 && Math.abs(rz) > 16) { const tree = createVariedFlora(rx, rz, levelObj.level); scene.add(tree); dynamicEnvironment.push(tree); }
    }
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
    const mouth = new THREE.Mesh(new THREE.BoxGeometry(isEnemy ? 0.42 : 0.32, 0.1, 0.08), mouthMat); mouth.position.set(0, 2.36, 0.56); charGroup.add(mouth);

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

buildEnvironmentForLevel(currentLevelData);
let playerGroup = createCharacterMesh('male', 'player'); playerGroup.position.set(0, 0, 0); scene.add(playerGroup);
let shibaPet = createShibaPet(); shibaPet.position.set(2.4, 0, -1.2); scene.add(shibaPet);

function callPet() { shibaPet.position.set(playerGroup.position.x + 2.2, playerGroup.position.y, playerGroup.position.z - 1.0); playSound('coin'); showToast("Guk! Shiba Inu mendekat!"); }

const planes = [];
function createStandardPlane(x, z, colorMain, name) {
    const planeGroup = new THREE.Group();
    const fuselage = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.65, 6.5, 12), new THREE.MeshStandardMaterial({ color: colorMain, metalness: 0.4, roughness: 0.35 })); fuselage.rotation.x = Math.PI / 2; fuselage.position.y = 1.2; fuselage.castShadow = true; planeGroup.add(fuselage);
    const wing = new THREE.Mesh(new THREE.BoxGeometry(9.5, 0.14, 1.9), new THREE.MeshStandardMaterial({ color: 0xf8fafc })); wing.position.set(0, 1.45, 0); wing.castShadow = true; planeGroup.add(wing);
    const prop = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.2, 0.08), new THREE.MeshStandardMaterial({ color: 0x0f172a })); prop.position.set(0, 1.2, 3.3); prop.name = "propeller"; planeGroup.add(prop);
    planeGroup.position.set(x, getTerrainHeight(x, z), z); planeGroup.userData = { name, isPlane: true }; scene.add(planeGroup); planes.push(planeGroup);
}
createStandardPlane(-22, 16, 0xef4444, "Pesawat Merah-Putih");
createStandardPlane(32, -24, 0x3b82f6, "Jet Tempur Alpha");

const bullets = [], enemyBullets = [];
let enemies = [];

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
    if (!currentBoss || currentBoss.userData.hp <= 0) { box.style.display = 'none'; return; }
    box.style.display = 'block';
    const pct = Math.max(0, Math.min(100, (currentBoss.userData.hp / currentBoss.userData.maxHp) * 100));
    document.getElementById('bossNameLabel').innerText = `👑 ${currentBoss.userData.name}`;
    document.getElementById('bossHpText').innerText = `${Math.ceil(currentBoss.userData.hp)}/${currentBoss.userData.maxHp}`;
    document.getElementById('bossHpBar').style.width = `${pct}%`;
}

function spawnEnemiesForLevel(count) {
    enemies.forEach(e => scene.remove(e)); enemies = [];
    for (let i = 0; i < count; i++) {
        const enemy = createCharacterMesh('male', 'enemy');
        let rx = (Math.random() - 0.5) * 180, rz = (Math.random() - 0.5) * 180;
        if (Math.hypot(rx, rz) < 20) rx += 26;
        enemy.position.set(rx, getTerrainHeight(rx, rz), rz);
        enemy.userData = { hp: 50 + (currentLevelData.level * 15), shootCooldown: 50 + Math.random() * 80 };
        scene.add(enemy); enemies.push(enemy);
    }
    spawnBossForLevel(currentLevelData); updateHUD();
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
    ctxMap.fillStyle = '#38bdf8'; ctxMap.beginPath(); ctxMap.arc(center, center, 4, 0, Math.PI * 2); ctxMap.fill();
    ctxMap.fillStyle = '#ef4444';
    enemies.forEach(e => {
        const dx = (e.position.x - playerGroup.position.x) * scale, dz = (e.position.z - playerGroup.position.z) * scale;
        if (Math.hypot(dx, dz) < radius) { ctxMap.beginPath(); ctxMap.arc(center + dx, center + dz, 3, 0, Math.PI * 2); ctxMap.fill(); }
    });
    if (currentBoss && currentBoss.userData.hp > 0) {
        const dx = (currentBoss.position.x - playerGroup.position.x) * scale, dz = (currentBoss.position.z - playerGroup.position.z) * scale;
        ctxMap.fillStyle = '#facc15'; ctxMap.beginPath(); ctxMap.arc(center + dx, center + dz, 5.5, 0, Math.PI * 2); ctxMap.fill();
    }
}

function enemyShoot(enemy, isBoss = false) {
    const bullet = new THREE.Mesh(new THREE.SphereGeometry(isBoss ? 0.55 : 0.28, 8, 8), new THREE.MeshBasicMaterial({ color: isBoss ? 0xfacc15 : 0xef4444 }));
    const dir = new THREE.Vector3().subVectors(playerGroup.position, enemy.position).normalize();
    bullet.position.copy(enemy.position).add(new THREE.Vector3(0, isBoss ? 2.6 : 1.5, 0));
    bullet.userData = { dir, life: 95, dmg: isBoss ? enemy.userData.dmg : 10 };
    scene.add(bullet); enemyBullets.push(bullet);
}

function reducePlayerHp(amount) {
    if (playerState.isGameOver || playerState.isVictory) return;
    playerState.hp -= amount;
    if (playerState.hp <= 0) {
        playerState.hp = 0; playerState.isGameOver = true; resetJoystick();
        document.getElementById('gameOverScreen').style.display = 'flex'; playSound('hit');
    } else { playSound('hit'); showToast(`Terkena Serangan! (-${amount} HP)`); }
    updateHUD();
}

function checkLevelVictory() {
    if (playerState.isVictory || playerState.isGameOver) return;
    if (enemies.length > 0 || (currentBoss && currentBoss.userData.hp > 0)) return;
    playerState.isVictory = true; playerState.isPaused = true; resetJoystick();
    const bonus = 150 + currentLevelData.level * 75;
    playerState.gold += bonus; updateHUD(); playSound('win');
    document.getElementById('victorySubtitle').innerText = `${currentLevelData.boss.name} & semua musuh berhasil dikalahkan!`;
    document.getElementById('victoryBonus').innerText = `Bonus +${bonus} Gold`;
    document.getElementById('victoryScreen').style.display = 'flex';
    appendGameLog(`MENANG! ${currentLevelData.boss.name} tumbang (+${bonus} Gold).`);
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

function addFencePerimeter(group, halfX, halfZ, color = 0x92400e) {
    const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.85 });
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

function addHarvestBasket(group, x, z) {
    const basket = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.45, 0.65, 10), new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.9 }));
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

    if (type === 'house_classic') {
        const wall = new THREE.Mesh(new THREE.BoxGeometry(5.2, 3.2, 4.6), new THREE.MeshStandardMaterial({ color: 0xfef3c7 })); wall.position.y = 1.6; wall.castShadow = true; obj.add(wall);
        const roof = new THREE.Mesh(new THREE.ConeGeometry(4.4, 2.5, 4), new THREE.MeshStandardMaterial({ color: 0xdc2626 })); roof.position.y = 4.45; roof.rotation.y = Math.PI / 4; obj.add(roof);
        const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.8, 2.2, 0.8), new THREE.MeshStandardMaterial({ color: 0x7f1d1d })); chimney.position.set(1.6, 4.8, -1.0); obj.add(chimney);
        const door = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.0, 0.2), new THREE.MeshStandardMaterial({ color: 0x78350f })); door.position.set(0, 1.0, 2.32); obj.add(door);
    } else if (type === 'house_modern') {
        const base = new THREE.Mesh(new THREE.BoxGeometry(6.8, 2.8, 5.2), new THREE.MeshStandardMaterial({ color: 0xf8fafc })); base.position.y = 1.4; base.castShadow = true; obj.add(base);
        const top = new THREE.Mesh(new THREE.BoxGeometry(4.6, 2.4, 4.0), new THREE.MeshStandardMaterial({ color: 0x334155 })); top.position.set(-0.9, 4.0, -0.3); obj.add(top);
        const glass = new THREE.Mesh(new THREE.BoxGeometry(4.8, 1.2, 0.2), new THREE.MeshStandardMaterial({ color: 0x38bdf8, metalness: 0.7, roughness: 0.1 })); glass.position.set(0.8, 1.8, 2.58); obj.add(glass);
    } else if (type === 'fort_stone') {
        const wall = new THREE.Mesh(new THREE.BoxGeometry(8.5, 3.6, 7.5), new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.9 })); wall.position.y = 1.8; wall.castShadow = true; obj.add(wall);
        [[-4.2, -3.7], [4.2, -3.7], [-4.2, 3.7], [4.2, 3.7]].forEach(([tx, tz]) => {
            const tower = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.4, 6.2, 8), new THREE.MeshStandardMaterial({ color: 0x64748b })); tower.position.set(tx, 3.1, tz); obj.add(tower);
        });
        colliderRadius = 4.6;
    } else if (type === 'cyber_tower') {
        const s1 = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 3.0, 6.5, 6), new THREE.MeshStandardMaterial({ color: 0x1e1b4b, metalness: 0.6 })); s1.position.y = 3.25; obj.add(s1);
        const ring = new THREE.Mesh(new THREE.TorusGeometry(2.9, 0.22, 8, 20), new THREE.MeshBasicMaterial({ color: 0x22d3ee })); ring.rotation.x = Math.PI / 2; ring.position.y = 6.6; obj.add(ring);
        const s2 = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 1.5, 6.0, 6), new THREE.MeshStandardMaterial({ color: 0x818cf8 })); s2.position.y = 9.5; obj.add(s2);
        colliderRadius = 3.6;
    } else if (type === 'watch_tower') {
        const legGeo = new THREE.BoxGeometry(0.45, 6.5, 0.45), mat = new THREE.MeshStandardMaterial({ color: 0x78350f });
        [[-1.6, -1.6], [1.6, -1.6], [-1.6, 1.6], [1.6, 1.6]].forEach(([lx, lz]) => { const l = new THREE.Mesh(legGeo, mat); l.position.set(lx, 3.25, lz); obj.add(l); });
        const cabin = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.2, 4.4), new THREE.MeshStandardMaterial({ color: 0xd97706 })); cabin.position.y = 7.4; obj.add(cabin);
        const roof = new THREE.Mesh(new THREE.ConeGeometry(3.6, 2.0, 4), new THREE.MeshStandardMaterial({ color: 0x991b1b })); roof.position.y = 9.4; roof.rotation.y = Math.PI / 4; obj.add(roof);
    } else if (type === 'tavern') {
        const hall = new THREE.Mesh(new THREE.BoxGeometry(6.6, 3.4, 5.4), new THREE.MeshStandardMaterial({ color: 0x92400e })); hall.position.y = 1.7; obj.add(hall);
        const roof = new THREE.Mesh(new THREE.CylinderGeometry(3.3, 3.3, 6.8, 3), new THREE.MeshStandardMaterial({ color: 0x451a03 })); roof.rotation.z = Math.PI / 2; roof.rotation.y = Math.PI / 2; roof.position.y = 4.5; obj.add(roof);
        const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 1.1, 8), new THREE.MeshStandardMaterial({ color: 0xfbbf24 })); mug.position.set(0, 4.5, 3.1); obj.add(mug);
    } else if (type === 'blacksmith') {
        const shop = new THREE.Mesh(new THREE.BoxGeometry(5.6, 3.0, 4.8), new THREE.MeshStandardMaterial({ color: 0x475569 })); shop.position.y = 1.5; obj.add(shop);
        const anvil = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.7, 0.7), new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.8 })); anvil.position.set(0, 0.5, 3.3); obj.add(anvil);
        const glow = new THREE.Mesh(new THREE.SphereGeometry(0.65, 8, 8), new THREE.MeshBasicMaterial({ color: 0xf97316 })); glow.position.set(2.2, 2.2, 2.5); obj.add(glow);
    } else if (type === 'bunker') {
        const dome = new THREE.Mesh(new THREE.SphereGeometry(4.0, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x3f6212, metalness: 0.4 })); obj.add(dome);
        const slit = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.6, 0.5), new THREE.MeshBasicMaterial({ color: 0xef4444 })); slit.position.set(0, 1.3, 3.8); obj.add(slit);
    } else if (type === 'dojo') {
        const plat = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.6, 6.2), new THREE.MeshStandardMaterial({ color: 0xf8fafc })); plat.position.y = 0.3; obj.add(plat);
        const roof = new THREE.Mesh(new THREE.ConeGeometry(5.8, 2.8, 4), new THREE.MeshStandardMaterial({ color: 0x1e293b })); roof.position.y = 4.6; roof.rotation.y = Math.PI / 4; obj.add(roof);
        const gate = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.45, 0.5), new THREE.MeshStandardMaterial({ color: 0xdc2626 })); gate.position.set(0, 4.1, 3.4); obj.add(gate);
    } else if (type === 'lighthouse') {
        const base = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 2.6, 11, 12), new THREE.MeshStandardMaterial({ color: 0xf8fafc })); base.position.y = 5.5; obj.add(base);
        const stripe = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 2.05, 2.4, 12), new THREE.MeshStandardMaterial({ color: 0xef4444 })); stripe.position.y = 6.2; obj.add(stripe);
        const lamp = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 1.6, 8), new THREE.MeshBasicMaterial({ color: 0xfef08a })); lamp.position.y = 11.6; obj.add(lamp);
    } else if (type === 'pagoda') {
        [0, 2.6, 5.2].forEach((y, idx) => {
            const w = 6.2 - idx * 1.4;
            const tier = new THREE.Mesh(new THREE.BoxGeometry(w, 1.5, w), new THREE.MeshStandardMaterial({ color: 0xfef3c7 })); tier.position.y = y + 0.75; obj.add(tier);
            const roof = new THREE.Mesh(new THREE.ConeGeometry(w * 0.78, 1.4, 4), new THREE.MeshStandardMaterial({ color: 0xb91c1c })); roof.position.y = y + 2.1; roof.rotation.y = Math.PI / 4; obj.add(roof);
        });
    } else if (type === 'observatory') {
        const cyl = new THREE.Mesh(new THREE.CylinderGeometry(3.5, 3.8, 4.2, 16), new THREE.MeshStandardMaterial({ color: 0xe2e8f0 })); cyl.position.y = 2.1; obj.add(cyl);
        const dome = new THREE.Mesh(new THREE.SphereGeometry(3.55, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x0284c7 })); dome.position.y = 4.2; obj.add(dome);
        const scope = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 4.2, 8), new THREE.MeshStandardMaterial({ color: 0x475569 })); scope.rotation.x = Math.PI / 3; scope.position.set(0, 7.2, 1.6); obj.add(scope);
    } else if (type === 'crystal_hall') {
        const floor = new THREE.Mesh(new THREE.CylinderGeometry(4.8, 5.2, 0.6, 6), new THREE.MeshStandardMaterial({ color: 0x334155 })); floor.position.y = 0.3; obj.add(floor);
        for (let i = 0; i < 6; i++) {
            const a = (i / 6) * Math.PI * 2;
            const shard = new THREE.Mesh(new THREE.ConeGeometry(0.75, 5.8, 5), new THREE.MeshStandardMaterial({ color: 0xe879f9, emissive: 0x701a75, emissiveIntensity: 0.45 }));
            shard.position.set(Math.cos(a) * 3.5, 3.2, Math.sin(a) * 3.5); obj.add(shard);
        }
    } else if (type === 'arena_gate') {
        const pL = new THREE.Mesh(new THREE.BoxGeometry(1.5, 6.2, 1.6), new THREE.MeshStandardMaterial({ color: 0x64748b })); pL.position.set(-3.4, 3.1, 0);
        const pR = pL.clone(); pR.position.x = 3.4;
        const arch = new THREE.Mesh(new THREE.BoxGeometry(8.8, 1.4, 1.8), new THREE.MeshStandardMaterial({ color: 0xd97706 })); arch.position.y = 6.6;
        obj.add(pL, pR, arch);
    } else {
        const keep = new THREE.Mesh(new THREE.BoxGeometry(7.2, 5.6, 6.4), new THREE.MeshStandardMaterial({ color: 0xf1f5f9 })); keep.position.y = 2.8; obj.add(keep);
        [[-4.2, -3.6], [4.2, -3.6], [-4.2, 3.6], [4.2, 3.6]].forEach(([tx, tz]) => {
            const t = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.5, 9.2, 10), new THREE.MeshStandardMaterial({ color: 0xe2e8f0 })); t.position.set(tx, 4.6, tz); obj.add(t);
            const cap = new THREE.Mesh(new THREE.ConeGeometry(1.7, 2.8, 10), new THREE.MeshStandardMaterial({ color: 0x2563eb })); cap.position.set(tx, 10.6, tz); obj.add(cap);
        });
        colliderRadius = 5.2;
    }

    return { obj, colliderRadius };
}

function createFarmModel3D(type) {
    const obj = new THREE.Group();
    const soilMat = new THREE.MeshStandardMaterial({ color: 0x5c2d16, roughness: 0.95 });
    const plot = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.25, 7.8), soilMat); plot.position.y = 0.12; obj.add(plot);
    addFencePerimeter(obj, 4.2, 4.2, 0x92400e);

    if (type === 'farm_padi') {
        for (let r = -2.4; r <= 2.4; r += 1.2) {
            const row = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.85, 0.45), new THREE.MeshStandardMaterial({ color: 0x84cc16 })); row.position.set(0, 0.55, r); obj.add(row);
        }
    } else if (type === 'farm_apple') {
        [[-1.8, -1.5], [1.8, 1.5]].forEach(([tx, tz]) => {
            const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.48, 2.6, 7), new THREE.MeshStandardMaterial({ color: 0x78350f })); trunk.position.set(tx, 1.3, tz); obj.add(trunk);
            const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(2.0), new THREE.MeshStandardMaterial({ color: 0x16a34a })); crown.position.set(tx, 3.2, tz); obj.add(crown);
            for (let i = 0; i < 4; i++) {
                const apple = new THREE.Mesh(new THREE.SphereGeometry(0.24, 6, 6), new THREE.MeshStandardMaterial({ color: 0xef4444 }));
                apple.position.set(tx + Math.cos(i * 1.6) * 1.3, 2.7 + (i % 2) * 0.6, tz + Math.sin(i * 1.6) * 1.3); obj.add(apple);
            }
        });
        addHarvestBasket(obj, 2.5, -2.2);
    } else if (type === 'greenhouse') {
        const dome = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.4, 5.6, 12, 1, false, 0, Math.PI), new THREE.MeshStandardMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.45 }));
        dome.rotation.z = Math.PI / 2; dome.rotation.y = Math.PI / 2; dome.position.y = 0.3; obj.add(dome);
        for (let x = -1.8; x <= 1.8; x += 1.8) {
            const plant = new THREE.Mesh(new THREE.ConeGeometry(0.75, 1.6, 6), new THREE.MeshStandardMaterial({ color: 0x22c55e })); plant.position.set(x, 1.0, 0); obj.add(plant);
        }
    } else if (type === 'solar_garden') {
        [-1.8, 1.8].forEach(px => {
            const panel = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.14, 1.8), new THREE.MeshStandardMaterial({ color: 0x1d4ed8, metalness: 0.7 }));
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
        const arch = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.16, 6, 16, Math.PI), new THREE.MeshStandardMaterial({ color: 0x78350f })); arch.position.y = 0.3; obj.add(arch);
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
        const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(1.4), new THREE.MeshStandardMaterial({ color: 0x64748b })); rock.position.y = 0.9; obj.add(rock);
        const crown = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.65, 2.2), new THREE.MeshStandardMaterial({ color: 0x15803d })); crown.position.y = 2.6; obj.add(crown);
        const lantern = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.9, 0.55), new THREE.MeshBasicMaterial({ color: 0xfde047 })); lantern.position.set(2.2, 0.6, 1.8); obj.add(lantern);
    } else if (type === 'oasis_pond') {
        const water = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 2.5, 0.22, 16), new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.1 })); water.position.y = 0.25; obj.add(water);
        const well = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.8, 1.0, 10), new THREE.MeshStandardMaterial({ color: 0x94a3b8 })); well.position.set(2.5, 0.6, -2.0); obj.add(well);
        const palm = new THREE.Mesh(new THREE.ConeGeometry(1.6, 2.8, 5), new THREE.MeshStandardMaterial({ color: 0x16a34a })); palm.position.set(-2.4, 3.4, -1.8); obj.add(palm);
    } else {
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.85, 3.2, 8), new THREE.MeshStandardMaterial({ color: 0xb45309 })); trunk.position.y = 1.6; obj.add(trunk);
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
    spawnCoins(45); spawnCrystals(18); playSound('coin'); closeLevelSelect();
    showToast(`${currentLevelData.name} — Lawan ${currentLevelData.boss.name}!`);
}

const keys = { w: false, a: false, s: false, d: false, space: false, shift: false };
const mobileInput = { x: 0, y: 0, active: false, pointerId: null };
let walkCycle = 0;

window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { closeBuildModal(); closeLevelSelect(); const s = document.getElementById('sqlModal'); if (s && s.style.display === 'flex') toggleSqlModal(); return; }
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
        const closest = planes.find(p => playerGroup.position.distanceTo(p.position) < 8.5);
        if (closest) { playerState.mode = 'plane'; playerState.activeVehicle = closest; if (badge) badge.innerHTML = `<i class="bi bi-airplane-fill"></i> ${closest.userData.name}`; playSound('coin'); showToast("Naik " + closest.userData.name + "!"); }
        else showToast("Dekati pesawat terlebih dahulu!");
    } else { playerState.mode = 'walk'; playerState.activeVehicle = null; if (badge) badge.innerHTML = `<i class="bi bi-person-walking"></i> Jalan Kaki`; }
}

function shootBullet() {
    if (playerState.isPaused || playerState.isGameOver || playerState.isVictory) return;
    const now = performance.now(), cooldown = playerState.weaponType === 'bomb' ? 360 : 140;
    if (now - lastShotAt < cooldown) return; lastShotAt = now;
    const forward = new THREE.Vector3(0, 0, 1).applyAxisAngle(new THREE.Vector3(0, 1, 0), playerGroup.rotation.y);
    const startPos = playerGroup.position.clone().add(new THREE.Vector3(0, 1.5, 0));
    playSound(playerState.weaponType === 'bomb' ? 'bomb' : 'shoot');
    (playerState.weaponType === 'shotgun' ? [-0.18, 0, 0.18] : [0]).forEach(ang => {
        const dir = forward.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), ang);
        const b = new THREE.Mesh(new THREE.SphereGeometry(playerState.weaponType === 'bomb' ? 0.55 : 0.32, 8, 8), new THREE.MeshBasicMaterial({ color: playerState.weaponType === 'bomb' ? 0xf97316 : 0xfde047 }));
        b.position.copy(startPos); b.userData = { dir, life: 60, damage: playerState.weaponDmg, isBomb: playerState.weaponType === 'bomb' };
        scene.add(b); bullets.push(b);
    });
}

function syncViewportSize() {
    const w = Math.max(container.clientWidth, 320), h = Math.max(container.clientHeight, 320), dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr); camera.aspect = w / h; camera.updateProjectionMatrix(); renderer.setSize(w, h, false);
    if (minimapCanvas && ctxMap) { minimapCanvas.width = 82 * dpr; minimapCanvas.height = 82 * dpr; ctxMap.setTransform(dpr, 0, 0, dpr, 0, 0); }
}
window.addEventListener('resize', syncViewportSize);
window.addEventListener('orientationchange', () => setTimeout(syncViewportSize, 150));
syncViewportSize();

function animate() {
    requestAnimationFrame(animate);
    for (let i = activeParticles.length - 1; i >= 0; i--) { const p = activeParticles[i]; p.mesh.position.add(p.vel); p.vel.y -= 0.03; p.life--; if (p.life <= 0) { scene.remove(p.mesh); activeParticles.splice(i, 1); } }
    animatedProps.forEach(item => { item.mesh.rotation[item.axis] += item.speed; });
    if (playerState.isPaused || playerState.isGameOver) { renderer.render(scene, camera); return; }

    const speed = ((playerState.mode === 'plane' ? 0.9 : 0.35) + (playerState.mode === 'walk' ? bonusMoveSpeed : 0)) * currentLevelData.speedMultiplier;
    const moveX = ((keys.d ? 1 : 0) - (keys.a ? 1 : 0) + mobileInput.x) * speed, moveZ = ((keys.s ? 1 : 0) - (keys.w ? 1 : 0) + mobileInput.y) * speed;
    if (Math.abs(moveX) > 0.02 || Math.abs(moveZ) > 0.02) {
        const nextX = playerGroup.position.x + moveX, nextZ = playerGroup.position.z + moveZ;
        if (!(playerState.mode === 'walk' && collisionBoxes.some(box => Math.hypot(nextX - box.x, nextZ - box.z) < box.r))) { playerGroup.position.x = nextX; playerGroup.position.z = nextZ; }
        playerGroup.rotation.y = Math.atan2(moveX, moveZ);
        if (playerState.mode === 'walk') {
            playerGroup.position.y = getTerrainHeight(playerGroup.position.x, playerGroup.position.z); walkCycle += 0.3;
            playerGroup.getObjectByName("leftLegGroup").rotation.x = Math.sin(walkCycle) * 0.6;
            playerGroup.getObjectByName("rightLegGroup").rotation.x = -Math.sin(walkCycle) * 0.6;
            playerGroup.getObjectByName("leftArmGroup").rotation.x = -Math.sin(walkCycle) * 0.5;
            playerGroup.getObjectByName("rightArmGroup").rotation.x = Math.sin(walkCycle) * 0.5;
        } else if (playerState.activeVehicle) { playerState.activeVehicle.position.copy(playerGroup.position); playerState.activeVehicle.rotation.y = playerGroup.rotation.y; playerState.activeVehicle.getObjectByName("propeller").rotation.z += 0.5; }
    }
    if (playerState.mode === 'plane' && playerState.activeVehicle) {
        if (keys.space) playerGroup.position.y += 0.35;
        if (keys.shift) playerGroup.position.y = Math.max(getTerrainHeight(playerGroup.position.x, playerGroup.position.z), playerGroup.position.y - 0.35);
        playerState.activeVehicle.position.copy(playerGroup.position); playerState.activeVehicle.rotation.y = playerGroup.rotation.y; playerState.activeVehicle.getObjectByName("propeller").rotation.z += 0.35;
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

    for (let i = bullets.length - 1; i >= 0; i--) {
        const b = bullets[i]; b.position.addScaledVector(b.userData.dir, 1.0); b.userData.life--; let hit = false;
        if (currentBoss && currentBoss.userData.hp > 0 && b.position.distanceTo(currentBoss.position.clone().add(new THREE.Vector3(0, 2.2, 0))) < 4.5) {
            currentBoss.userData.hp -= b.userData.damage; spawnExplosionEffect(b.position, 0xfacc15, b.userData.isBomb ? 20 : 6);
            if (b.userData.isBomb) playSound('explosion');
            if (currentBoss.userData.hp <= 0) { currentBoss.userData.hp = 0; spawnExplosionEffect(currentBoss.position, 0xf59e0b, 32); playSound('explosion'); scene.remove(currentBoss); currentBoss = null; playerState.gold += 150; showToast(`${currentLevelData.boss.name} Kalah! (+150 Gold)`); }
            updateBossHUD(); updateHUD(); checkLevelVictory(); scene.remove(b); bullets.splice(i, 1); hit = true;
        }
        if (!hit) {
            for (let j = enemies.length - 1; j >= 0; j--) {
                if (b.position.distanceTo(enemies[j].position) < 1.8) {
                    if (b.userData.isBomb) {
                        spawnExplosionEffect(b.position, 0xf97316, 22); playSound('explosion');
                        for (let k = enemies.length - 1; k >= 0; k--) if (enemies[k].position.distanceTo(b.position) < 11) { enemies[k].userData.hp -= b.userData.damage; if (enemies[k].userData.hp <= 0) { scene.remove(enemies[k]); enemies.splice(k, 1); playerState.gold += 30; } }
                        updateHUD(); checkLevelVictory();
                    } else {
                        enemies[j].userData.hp -= b.userData.damage;
                        if (enemies[j].userData.hp <= 0) { spawnExplosionEffect(enemies[j].position, 0xf97316, 12); scene.remove(enemies[j]); enemies.splice(j, 1); playerState.gold += 30; updateHUD(); checkLevelVictory(); }
                    }
                    scene.remove(b); bullets.splice(i, 1); hit = true; break;
                }
            }
        }
        if (!hit && b.userData.life <= 0) { scene.remove(b); bullets.splice(i, 1); }
    }

    for (let i = enemyBullets.length - 1; i >= 0; i--) { const eb = enemyBullets[i]; eb.position.addScaledVector(eb.userData.dir, 0.55); eb.userData.life--; if (eb.position.distanceTo(playerGroup.position) < 1.8) { scene.remove(eb); enemyBullets.splice(i, 1); reducePlayerHp(eb.userData.dmg || 10); } else if (eb.userData.life <= 0) { scene.remove(eb); enemyBullets.splice(i, 1); } }
    coins.forEach((c, i) => { c.rotation.z += 0.05; if (playerGroup.position.distanceTo(c.position) < 1.8) { scene.remove(c); coins.splice(i, 1); playerState.gold += 25; playSound('coin'); updateHUD(); } });
    lifeCrystals.forEach((c, i) => { c.rotation.y += 0.05; if (playerGroup.position.distanceTo(c.position) < 1.8) { scene.remove(c); lifeCrystals.splice(i, 1); playerState.hp = Math.min(playerState.maxHp, playerState.hp + 35); playSound('heal'); updateHUD(); } });

    dirLight.position.set(playerGroup.position.x + 80, playerGroup.position.y + 130, playerGroup.position.z + 70); dirLight.target.position.copy(playerGroup.position);
    camera.position.x += (playerGroup.position.x - camera.position.x) * 0.1; camera.position.y += (playerGroup.position.y + 7.5 - camera.position.y) * 0.1; camera.position.z += (playerGroup.position.z + 13 - camera.position.z) * 0.1;
    camera.lookAt(playerGroup.position.x, playerGroup.position.y + 2.0, playerGroup.position.z);
    renderMinimap();
    document.getElementById('posX').innerText = Math.round(playerGroup.position.x); document.getElementById('posZ').innerText = Math.round(playerGroup.position.z);
    renderer.render(scene, camera);
}
animate();

function selectGender(gender) { playerState.gender = gender; scene.remove(playerGroup); playerGroup = createCharacterMesh(gender, 'player'); playerGroup.position.set(0, 0, 0); scene.add(playerGroup); document.getElementById('genderModal').style.display = 'none'; playerState.isPaused = false; playSound('coin'); showToast(`Selamat bermain! Lawan ${currentLevelData.boss.name}!`); }
function updateHUD() { document.getElementById('hudHp').innerText = playerState.hp + "/" + playerState.maxHp; document.getElementById('hudGold').innerText = playerState.gold; document.getElementById('hudEnemies').innerText = enemies.length + (currentBoss && currentBoss.userData.hp > 0 ? 1 : 0); }
function showToast(text) { const toast = document.getElementById('toastMsg'); document.getElementById('toastText').innerText = text; toast.style.display = 'block'; setTimeout(() => toast.style.display = 'none', 2500); }
function restartGame() { resetJoystick(); playerState.hp = playerState.maxHp; playerState.isGameOver = false; playerState.isVictory = false; playerState.isPaused = false; playerGroup.position.set(0, 0, 0); document.getElementById('gameOverScreen').style.display = 'none'; spawnEnemiesForLevel(currentLevelData.enemies); updateHUD(); }tJoystick(); playerState.hp = playerState.maxHp; playerState.isGameOver = false; playerState.isVictory = false; playerState.isPaused = false; playerGroup.position.set(0, 0, 0); document.getElementById('gameOverScreen').style.display = 'none'; spawnEnemiesForLevel(currentLevelData.enemies); updateHUD(); }