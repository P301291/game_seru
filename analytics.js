const ANALYTICS_KEY = 'megaWorld3D_analytics_v1';
const API_ENDPOINT = ''; // Isi misal '/api/analytics.php' jika pakai PHP/MySQL
let activeFilter = 'all';

function getTodayKey(offsetDays = 0) {
    const d = new Date();
    d.setDate(d.getDate() - offsetDays);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
}

function defaultAnalyticsData() {
    return {
        totalVisits: 0,
        uniqueVisitorIds: [],
        dailyVisits: {},
        sessions: [],
        feedbacks: []
    };
}

function loadAnalytics() {
    try {
        const raw = localStorage.getItem(ANALYTICS_KEY);
        if (!raw) return defaultAnalyticsData();
        return { ...defaultAnalyticsData(), ...JSON.parse(raw) };
    } catch (e) {
        return defaultAnalyticsData();
    }
}

function saveAnalytics(data) {
    localStorage.setItem(ANALYTICS_KEY, JSON.stringify(data));
}

function showStatus(msg) {
    const badge = document.getElementById('todayVisitBadge');
    if (!badge) return;
    const prev = badge.textContent;
    badge.textContent = msg;
    setTimeout(() => { renderKPIs(loadAnalytics()); }, 2000);
    if (!prev) badge.textContent = msg;
}

function drawRoundedBar(ctx, x, y, w, h, r) {
    if (h <= 0) return;
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + w - radius, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
    ctx.lineTo(x + w, y + h);
    ctx.lineTo(x, y + h);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
    ctx.fill();
}

function submitFeedback(event) {
    event.preventDefault();
    const name = document.getElementById('fbName').value.trim();
    const level = Number(document.getElementById('fbLevel').value);
    const rating = Number(document.getElementById('fbRating').value);
    const comment = document.getElementById('fbComment').value.trim();
    if (!name || !comment) return;

    const item = {
        id: 'fb_' + Date.now(),
        name,
        level,
        rating,
        comment,
        createdAt: new Date().toLocaleString('id-ID')
    };

    const data = loadAnalytics();
    data.feedbacks.unshift(item);
    saveAnalytics(data);

    if (API_ENDPOINT) {
        fetch(API_ENDPOINT, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'feedback', feedback: item })
        }).catch(() => {});
    }

    event.target.reset();
    renderAll();
    showStatus('Respon tersimpan!');
}