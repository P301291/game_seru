(function () {
    const ANALYTICS_KEY = 'megaWorld3D_analytics_v1';
    const VISITOR_KEY = 'megaWorld3D_visitor_id';
    const startedAt = Date.now();

    function todayKey() {
        return new Date().toISOString().slice(0, 10);
    }

    function load() {
        try {
            return JSON.parse(localStorage.getItem(ANALYTICS_KEY)) || {};
        } catch (e) {
            return {};
        }
    }

    const data = {
        totalVisits: 0,
        uniqueVisitorIds: [],
        dailyVisits: {},
        sessions: [],
        feedbacks: [],
        ...load()
    };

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
    localStorage.setItem(ANALYTICS_KEY, JSON.stringify(data));

    window.addEventListener('beforeunload', () => {
        const durationSec = Math.round((Date.now() - startedAt) / 1000);
        if (durationSec < 2) return;
        const latest = {
            totalVisits: 0,
            uniqueVisitorIds: [],
            dailyVisits: {},
            sessions: [],
            feedbacks: [],
            ...load()
        };
        latest.sessions.push({
            durationSec,
            level: window.currentLevelData ? window.currentLevelData.level : 1,
            gold: window.playerState ? window.playerState.gold : 0,
            at: new Date().toISOString()
        });
        latest.sessions = latest.sessions.slice(-200);
        localStorage.setItem(ANALYTICS_KEY, JSON.stringify(latest));
    });
})();