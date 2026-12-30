// --- 3A. RESIZE HANDLER (THREE.JS + MINIMAP) ---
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

// --- 3B. RENDER MINIMAP DISESUAIKAN DENGAN UKURAN DINAMIS ---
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

// --- 3C. VIRTUAL JOYSTICK & TOMBOL SENTUH (ANDROID & iOS) ---
const mobileInput = { x: 0, y: 0, active: false, pointerId: null };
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

// --- 3D. GABUNGKAN KEYBOARD + JOYSTICK DI DALAM animate() ---
// Ganti bagian perhitungan moveX / moveZ di animate() menjadi:
const inputX = Math.max(-1, Math.min(1, (keys.d ? 1 : 0) - (keys.a ? 1 : 0) + mobileInput.x));
const inputZ = Math.max(-1, Math.min(1, (keys.s ? 1 : 0) - (keys.w ? 1 : 0) + mobileInput.y));
const deadzone = 0.14;
const moveX = Math.abs(inputX) > deadzone ? inputX * speed : 0;
const moveZ = Math.abs(inputZ) > deadzone ? inputZ * speed : 0;