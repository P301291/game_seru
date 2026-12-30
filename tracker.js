(function () {
    const ANALYTICS_KEY = 'megaWorld3D_analytics_v1';
    const VISITOR_KEY = 'megaWorld3D_visitor_id';
    const API_ENDPOINT = ''; // Isi misal '/api/analytics.php' jika pakai PHP/MySQL

    const startedAt = Date.now();
    let sessionSaved = false;

    function todayKey() {
        const d = new Date();
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${y}-${m}-${day}`;
    }

    function defaultData() {
        return {
            totalVisits: 0,
            uniqueVisitorIds: [],
            dailyVisits: {},
            sessions: [],
            feedbacks: []
        };
    }

    function load() {
        try {
            return { ...defaultData(), ...(JSON.parse(localStorage.getItem(ANALYTICS_KEY)) || {}) };
        } catch (e) {
            return defaultData();
        }
    }

    function save(data) {
        try {
            localStorage.setItem(ANALYTICS_KEY, JSON.stringify(data));
        } catch (e) {}
    }

    const data = load();
    let visitorId = localStorage.getItem(VISITOR_KEY);
    if (!visitorId) {
        visitorId = 'v_' + Math.random().toString(36).slice(2, 10);
        localStorage.setItem(VISITOR_KEY, visitorId);
    }

    data.totalVisits += 1;
    if (!data.uniqueVisitorIds.includes(visitorId)) {
        data.uniqueVisitorIds.push(visitorId);
    }
    const key = todayKey();
    data.dailyVisits[key] = (data.dailyVisits[key] || 0) + 1;
    save(data);

    if (API_ENDPOINT) {
        fetch(API_ENDPOINT, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'visit', visitorId, day: key }),
            keepalive: true
        }).catch(() => {});
    }

    function recordSessionOnce() {
        if (sessionSaved) return;
        const durationSec = Math.round((Date.now() - startedAt) / 1000);
        if (durationSec < 2) return;
        sessionSaved = true;

        const latest = load();
        const payload = {
            durationSec,
            level: window.currentLevelData ? window.currentLevelData.level : 1,
            gold: window.playerState ? window.playerState.gold : 0,
            at: new Date().toISOString()
        };
        latest.sessions.push(payload);
        latest.sessions = latest.sessions.slice(-200);
        save(latest);

        if (API_ENDPOINT) {
            fetch(API_ENDPOINT, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'session', visitorId, session: payload }),
                keepalive: true
            }).catch(() => {});
        }
    }

    document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'hidden') recordSessionOnce();
    });
    window.addEventListener('pagehide', recordSessionOnce);
    window.addEventListener('beforeunload', recordSessionOnce);
})();