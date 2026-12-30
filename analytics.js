const ANALYTICS_KEY = 'megaWorld3D_analytics_v1';
let activeFilter = 'all';

function getTodayKey(offsetDays = 0) {
    const d = new Date();
    d.setDate(d.getDate() - offsetDays);
    return d.toISOString().slice(0, 10);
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
        const parsed = JSON.parse(raw);
        return { ...defaultAnalyticsData(), ...parsed };
    } catch (e) {
        return defaultAnalyticsData();
    }
}

function saveAnalytics(data) {
    localStorage.setItem(ANALYTICS_KEY, JSON.stringify(data));
}

function formatDuration(seconds) {
    const s = Math.max(0, Math.round(seconds || 0));
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return `${m}m ${rem}s`;
}

function escapeHTML(str) {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

function submitFeedback(event) {
    event.preventDefault();
    const name = document.getElementById('fbName').value.trim();
    const level = Number(document.getElementById('fbLevel').value);
    const rating = Number(document.getElementById('fbRating').value);
    const comment = document.getElementById('fbComment').value.trim();
    if (!name || !comment) return;

    const data = loadAnalytics();
    data.feedbacks.unshift({
        id: 'fb_' + Date.now(),
        name,
        level,
        rating,
        comment,
        createdAt: new Date().toLocaleString('id-ID')
    });
    saveAnalytics(data);

    event.target.reset();
    renderAll();
}

function deleteFeedback(id) {
    const data = loadAnalytics();
    data.feedbacks = data.feedbacks.filter(item => item.id !== id);
    saveAnalytics(data);
    renderAll();
}

function setRatingFilter(filter) {
    activeFilter = filter;
    document.querySelectorAll('#ratingFilters button').forEach(btn => {
        const isActive = btn.dataset.filter === filter;
        btn.className = isActive ? 'btn btn-sm btn-info fw-bold text-dark' : 'btn btn-sm btn-outline-secondary';
    });
    renderFeedbacks(loadAnalytics().feedbacks);
}

function renderKPIs(data) {
    const todayKey = getTodayKey(0);
    const todayVisits = data.dailyVisits[todayKey] || 0;
    const feedbacks = data.feedbacks || [];
    const avgRating = feedbacks.length
        ? (feedbacks.reduce((sum, f) => sum + Number(f.rating || 0), 0) / feedbacks.length).toFixed(1)
        : '0.0';

    const sessions = data.sessions || [];
    const avgDur = sessions.length
        ? sessions.reduce((sum, s) => sum + Number(s.durationSec || 0), 0) / sessions.length
        : 0;

    document.getElementById('kpiVisits').textContent = data.totalVisits;
    document.getElementById('kpiUnique').textContent = (data.uniqueVisitorIds || []).length;
    document.getElementById('kpiRating').textContent = `${avgRating} ★`;
    document.getElementById('kpiFeedbackCount').textContent = feedbacks.length;
    document.getElementById('kpiAvgDuration').textContent = formatDuration(avgDur);
    document.getElementById('kpiSessions').textContent = sessions.length;
    document.getElementById('todayVisitBadge').textContent = `Hari ini: ${todayVisits}`;
}

function drawVisitsChart(dailyVisits) {
    const canvas = document.getElementById('visitsChart');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(rect.width, 280);
    const h = 220;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const days = [];
    for (let i = 6; i >= 0; i--) {
        const key = getTodayKey(i);
        days.push({ label: key.slice(5), value: dailyVisits[key] || 0 });
    }

    const maxVal = Math.max(5, ...days.map(d => d.value));
    const padL = 36, padR = 16, padT = 18, padB = 34;
    const chartW = w - padL - padR;
    const chartH = h - padT - padB;
    const slotW = chartW / days.length;

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.2)';
    ctx.lineWidth = 1;
    for (let g = 0; g <= 4; g++) {
        const y = padT + (chartH / 4) * g;
        ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(w - padR, y); ctx.stroke();
    }

    days.forEach((d, idx) => {
        const barW = Math.min(42, slotW * 0.56);
        const barH = (d.value / maxVal) * chartH;
        const x = padL + idx * slotW + (slotW - barW) / 2;
        const y = padT + chartH - barH;

        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.roundRect ? ctx.roundRect(x, y, barW, barH, [6, 6, 0, 0]) : ctx.rect(x, y, barW, barH);
        ctx.fill();

        ctx.fillStyle = '#e2e8f0';
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(String(d.value), x + barW / 2, y - 5);

        ctx.fillStyle = '#94a3b8';
        ctx.fillText(d.label, x + barW / 2, h - 12);
    });
}

function drawRatingsChart(feedbacks) {
    const canvas = document.getElementById('ratingsChart');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(rect.width, 240);
    const h = 220;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const counts = [5, 4, 3, 2, 1].map(star => ({
        star,
        count: feedbacks.filter(f => Number(f.rating) === star).length
    }));
    const maxVal = Math.max(1, ...counts.map(c => c.count));

    counts.forEach((item, idx) => {
        const y = 20 + idx * 38;
        const barMaxW = w - 105;
        const barW = (item.count / maxVal) * barMaxW;

        ctx.fillStyle = '#f8fafc';
        ctx.font = 'bold 12px sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(`${item.star} ★`, 8, y + 15);

        ctx.fillStyle = 'rgba(30, 41, 59, 0.9)';
        ctx.fillRect(54, y, barMaxW, 22);

        ctx.fillStyle = item.star >= 4 ? '#fbbf24' : (item.star === 3 ? '#38bdf8' : '#f87171');
        ctx.fillRect(54, y, barW, 22);

        ctx.fillStyle = '#cbd5e1';
        ctx.fillText(String(item.count), 54 + barMaxW + 8, y + 15);
    });
}

function renderFeedbacks(feedbacks) {
    const list = document.getElementById('feedbackList');
    const filtered = (feedbacks || []).filter(item => {
        if (activeFilter === 'all') return true;
        if (activeFilter === 'low') return Number(item.rating) <= 2;
        return Number(item.rating) === Number(activeFilter);
    });

    if (!filtered.length) {
        list.innerHTML = `<div class="text-center text-secondary py-5">Belum ada respon pemain untuk filter ini.</div>`;
        return;
    }

    list.innerHTML = filtered.map(item => {
        const stars = '★'.repeat(Number(item.rating) || 0) + '☆'.repeat(Math.max(0, 5 - (Number(item.rating) || 0)));
        return `
            <div class="feedback-item">
                <div class="d-flex justify-content-between align-items-start gap-2">
                    <div>
                        <strong class="text-info">${escapeHTML(item.name)}</strong>
                        <span class="badge bg-dark border border-secondary ms-2">Level ${item.level}</span>
                        <span class="text-warning ms-2">${stars}</span>
                    </div>
                    <button class="btn btn-sm btn-link text-danger p-0" title="Hapus" onclick="deleteFeedback('${item.id}')">
                        <i class="bi bi-x-circle"></i>
                    </button>
                </div>
                <p class="mt-2 mb-1 text-light">${escapeHTML(item.comment)}</p>
                <div class="feedback-meta">${escapeHTML(item.createdAt || '')}</div>
            </div>
        `;
    }).join('');
}

function seedSampleAnalytics() {
    const dailyVisits = {};
    const sampleCounts = [14, 21, 18, 29, 34, 42, 27];
    for (let i = 6; i >= 0; i--) {
        dailyVisits[getTodayKey(i)] = sampleCounts[6 - i];
    }

    const seeded = {
        totalVisits: 194,
        uniqueVisitorIds: Array.from({ length: 128 }, (_, i) => 'visitor_' + i),
        dailyVisits,
        sessions: [
            { durationSec: 210, maxLevel: 3, goldEarned: 480 },
            { durationSec: 390, maxLevel: 5, goldEarned: 920 },
            { durationSec: 145, maxLevel: 2, goldEarned: 260 }
        ],
        feedbacks: [
            { id: 's1', name: 'Dimas', level: 4, rating: 5, comment: 'Efek ledakan dan pergantian levelnya makin kerasa, mantap!', createdAt: 'Hari ini, 19:10' },
            { id: 's2', name: 'Ayu', level: 2, rating: 4, comment: 'Kontrol analog di HP nyaman, radar minimap juga jelas.', createdAt: 'Kemarin, 21:05' },
            { id: 's3', name: 'Budi', level: 1, rating: 3, comment: 'Seru, tinggal tambah variasi suara tembakan tiap senjata.', createdAt: '2 hari lalu' }
        ]
    };
    saveAnalytics(seeded);
    renderAll();
}

function exportAnalyticsJSON() {
    const data = loadAnalytics();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `analisis-game-${getTodayKey(0)}.json`;
    a.click();
    URL.revokeObjectURL(url);
}

function resetAnalyticsData() {
    if (!confirm('Hapus semua data kunjungan dan respon pemain?')) return;
    localStorage.removeItem(ANALYTICS_KEY);
    renderAll();
}

function renderAll() {
    const data = loadAnalytics();
    renderKPIs(data);
    drawVisitsChart(data.dailyVisits || {});
    drawRatingsChart(data.feedbacks || []);
    renderFeedbacks(data.feedbacks || []);
}

window.addEventListener('resize', () => {
    const data = loadAnalytics();
    drawVisitsChart(data.dailyVisits || {});
    drawRatingsChart(data.feedbacks || []);
});

renderAll();