/* View: My Progress, Gradebook (100%) & Badges (/progress) */
(function (global) {
  function render(root) {
    const C = global.GT_COURSE;
    const Q = global.GT_QUIZZES;
    const s = GTStore.load();
    const g = GTStore.computeGrade(s);
    const items = [
      ['Weekly Quizzes (1–6)', g.quizzes, 20],
      ['Reflective Journals (1–2)', g.journals, 15],
      ['Forum Participation', g.forums, 10],
      ['Mid-Course Test (W4)', g.midtest, 10],
      ['Group Strategy Wiki (W5)', g.wiki, 15],
      ['Final Capstone (W8)', g.capstone, 30]
    ];

    root.innerHTML = `
      <div class="breadcrumb"><button data-go="/">Home</button><span class="sep">/</span><span>My Progress</span></div>
      <div class="section-head" style="margin-top:0;">
        <div><h2 style="font-size:1.65rem;">My Progress &amp; Gradebook</h2><p>Exact 100% assessment weighting — 85% individual mastery, 15% collaborative wiki.</p></div>
        <span class="chip chip-teal">Total: ${g.total}% / 100%</span>
      </div>

      <div class="grid g-2 mb-2">
        <div class="card">
          <h3 style="margin-top:0;color:var(--navy);">Assessment Weights Breakdown</h3>
          ${items.map(([n, got, max]) => `
            <div style="margin-bottom:0.75rem;">
              <div class="flex justify-between small" style="font-weight:700;margin-bottom:0.25rem;"><span>${n}</span><span>${got}% / ${max}%</span></div>
              <div class="pbar"><i style="width:${Math.min(100, Math.round((got / max) * 100))}%"></i></div>
            </div>`).join('')}
        </div>
        <div class="card">
          <h3 style="margin-top:0;color:var(--navy);">Quiz &amp; Test Log</h3>
          <div class="table-wrap"><table class="data-table">
            <thead><tr><th>Quiz</th><th>Best</th><th>Attempts</th></tr></thead>
            <tbody>
              ${Object.keys(Q).map(k => {
                const r = s.quizScores[k];
                return `<tr><td>${GTGame.esc(Q[k].title)}</td><td><strong>${r ? r.best + '/' + r.total : '—'}</strong></td><td>${r ? r.attempts : 0}</td></tr>`;
              }).join('')}
            </tbody>
          </table></div>
        </div>
      </div>

      <h2 style="color:var(--navy);font-size:1.25rem;margin-bottom:0.75rem;">Earned Badges (${Object.keys(s.badges||{}).length}/${C.badges.length})</h2>
      <div class="grid g-3">
        ${C.badges.map(b => {
          const on = !!s.badges[b.id];
          return `<div class="card" style="opacity:${on?1:0.52};display:flex;gap:0.75rem;align-items:center;">
            <div style="width:44px;height:44px;border-radius:12px;background:${on?'var(--amber-soft)':'var(--surface-2)'};color:${on?'var(--amber)':'var(--text-3)'};display:grid;place-items:center;font-weight:900;flex-shrink:0;">${b.icon}</div>
            <div><strong style="display:block;color:var(--navy);">${GTGame.esc(b.title)}</strong><span class="small muted">${GTGame.esc(b.criteria)}</span></div>
          </div>`;
        }).join('')}
      </div>
    `;
  }

  global.GTViews = global.GTViews || {};
  global.GTViews.progress = render;
})(window);
