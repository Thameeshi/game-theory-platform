/* Stratego Lab API Client — uses live Node REST API when served on http://,
 * falls back gracefully to localStorage when opened offline via file://
 */
(function (global) {
  const isHTTP = location.protocol === 'http:' || location.protocol === 'https:';
  let apiOnline = false;

  async function req(method, url, body) {
    if (!isHTTP) throw new Error('offline');
    const res = await fetch(url, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined
    });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    return res.json();
  }

  async function checkHealth() {
    try {
      const h = await req('GET', '/api/health');
      apiOnline = h && h.status === 'ok';
    } catch {
      apiOnline = false;
    }
    return apiOnline;
  }

  global.GTAPI = {
    isOnline: () => apiOnline,
    checkHealth,
    getDocs: () => req('GET', '/api/docs'),
    getProgress: () => req('GET', '/api/progress'),
    completeStage: (weekId, stage) => req('POST', '/api/progress/stage', { weekId, stage }).catch(() => null),
    seedDemo: () => req('POST', '/api/progress/demo').catch(() => null),
    resetProgress: () => req('POST', '/api/progress/reset').catch(() => null),
    submitQuiz: (quizId, answers) => req('POST', '/api/quizzes/' + quizId + '/submit', { answers }).catch(() => null),
    getLeaderboard: (game) => req('GET', '/api/leaderboard' + (game ? '?game=' + encodeURIComponent(game) : '')).catch(() => null),
    postScore: (payload) => req('POST', '/api/leaderboard', payload).catch(() => null),
    postForum: (weekId, author, text) => req('POST', '/api/forums/' + weekId, { author, text }).catch(() => null)
  };
})(window);
