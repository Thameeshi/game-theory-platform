/* View: Analytics, Weighted Gradebook (100%) & Trophy Room */
(function (global) {
  function render(root) {
    const C = global.GT_COURSE;
    const Q = global.GT_QUIZZES;
    const s = GTStore.load();
    const g = GTStore.computeGrade(s);
    const xp = GTStore.computeXP(s);
    const unlocked = Object.keys(s.badges || {}).length;

    const bars = [
      { label: 'Quizzes', val: 20, earned: g.quizzes, col: '#14b8a6' },
      { label: 'Journals', val: 15, earned: g.journals, col: '#06b6d4' },
      { label: 'Forums', val: 10, earned: g.forums, col: '#6366f1' },
      { label: 'Mid-Test', val: 10, earned: g.midtest, col: '#f59e0b' },
      { label: 'Wiki', val: 15, earned: g.wiki, col: '#10b981' },
      { label: 'Capstone', val: 30, earned: g.capstone, col: '#f43f5e' }
    ];

    root.innerHTML = `
      <div class="section-hdr" style="margin-top:0.2rem;">
        <div>
          <h2 style="font-size:1.65rem;">Analytics, Gradebook &amp; Trophy Room</h2>
          <p>Real-time weighted grade tracking (85% individual · 15% collaborative wiki) and earned badges.</p>
        </div>
        <span class="tag teal">Level ${xp.level} · ${xp.total.toLocaleString()} XP</span>
      </div>

      <div class="grid g-2 mb-2">
        <div class="glass-card flex items-center gap-2" style="flex-wrap:wrap;">
          ${GTFx.progressRingSVG(Math.round(g.total), 148, 13, g.total + '%')}
          <div style="flex:1;min-width:190px;">
            <h3 style="margin:0 0 0.3rem;font-size:1.2rem;">Overall Weighted Grade</h3>
            <p class="small muted" style="margin:0 0 0.7rem;">Toggle <strong>Demo Mode</strong> in the top bar to preview a populated mid-course learner profile.</p>
            <div class="tag-row">
              <span class="tag emerald">85% Individual</span>
              <span class="tag gold">15% Group Wiki</span>
            </div>
          </div>
        </div>

        <div class="glass-card">
          <h3 style="margin:0 0 0.75rem;">Assessment Breakdown (Max 100%)</h3>
          ${bars.map(b => `
            <div style="margin-bottom:0.55rem;">
              <div class="flex justify-between small" style="font-weight:700;margin-bottom:0.2rem;">
                <span>${b.label}</span><span>${b.earned}% / ${b.val}%</span>
              </div>
              <div class="mini-progress" style="height:8px;"><i style="width:${Math.min(100, Math.round((b.earned / b.val) * 100))}%;background:${b.col};"></i></div>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="glass-card mb-2">
        <h3 style="margin:0 0 0.65rem;">Quiz &amp; Test Attempt Log</h3>
        <div class="table-wrap"><table class="data-table">
          <thead><tr><th>Assessment</th><th>Best Score</th><th>Attempts</th><th>Status</th></tr></thead>
          <tbody>
            ${Object.keys(Q).map(k => {
              const r = s.quizScores[k];
              return `<tr><td>${GTGame.esc(Q[k].title)}</td><td><strong>${r ? r.best + ' / ' + r.total : '—'}</strong></td><td>${r ? r.attempts : 0}</td><td>${r ? '<span class="tag emerald">Recorded</span>' : '<span class="tag">Pending</span>'}</td></tr>`;
            }).join('')}
          </tbody>
        </table></div>
      </div>

      <div class="section-hdr">
        <div><h2>Trophy Room &amp; Badges</h2><p>${unlocked} of ${C.badges.length} badges unlocked</p></div>
      </div>
      <div class="grid g-3">
        ${C.badges.map(b => {
          const dt = s.badges[b.id];
          return `
            <div class="glass-card trophy-card ${dt?'':'locked'}">
              <div class="trophy-orb">${b.icon}</div>
              <div>
                <strong style="display:block;font-size:0.95rem;">${GTGame.esc(b.title)}</strong>
                <span class="small muted">${GTGame.esc(b.criteria)}</span>
                ${dt ? `<div class="small" style="color:var(--emerald);font-weight:700;margin-top:0.2rem;">Unlocked ${dt}</div>` : ''}
              </div>
            </div>`;
        }).join('')}
      </div>
    `;
  }

  global.GTViews = global.GTViews || {};
  global.GTViews.analytics = render;
})(window);
