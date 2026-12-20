/* Course Hub Controller */
(function(){
  const C = window.GT_COURSE;
  const Q = window.GT_QUIZZES;
  const CORE = ['play', 'reflect', 'learn', 'practice', 'discuss'];

  const PDF_LIST = [
    ['Course Syllabus & Assessment Plan (100%)', 'resources/Course_Syllabus_and_Assessment_Plan.pdf', 'Full overview, CLOs, timing & weights'],
    ['W1: Foundations Summary & Transcript', 'resources/W1_Foundations_Summary_and_Transcript.pdf', '4 building blocks, rationality & 2×2 guide'],
    ['W2: Dominance & Nash Worked Examples', 'resources/W2_Dominance_Nash_Worked_Examples.pdf', 'Plain-language Nash (1950) & focal points'],
    ['W3: Mixed Strategies Visual Guide', 'resources/W3_Mixed_Strategies_Visual_Guide.pdf', 'Simple fractions guide & video transcript'],
    ['W4: Prisoner’s Dilemma Real Cases', 'resources/W4_Prisoners_Dilemma_Cases.pdf', 'Pricing, group projects & hostel bandwidth'],
    ['W5: Repeated Games & Report Brief', 'resources/W5_Repeated_Games_and_Report_Brief.pdf', 'Axelrod traits, horizon notes & wiki brief'],
    ['W6: Sequential Games & Backward Induction', 'resources/W6_Sequential_Games_Backward_Induction.pdf', 'Coin Race tree & telecom market entry'],
    ['W7: Negotiation Briefs (Vendor & Buyer)', 'resources/W7_Negotiation_Briefs_Vendor_and_Buyer.pdf', 'Private briefs, auction rules & BATNA'],
    ['W8: Standards, Capstone Brief & Checklist', 'resources/W8_Standards_Capstone_Brief_and_Checklist.pdf', '3 scenarios, 700–800w brief & peer checklist'],
    ['SOLO Marking Rubrics & Feedback Survey', 'resources/SOLO_Marking_Rubrics_and_Survey.pdf', 'Journals, Forum, Wiki, Capstone & Pilot Survey']
  ];

  function setupTabs() {
    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
        btn.classList.add('active');
        document.getElementById('tab-' + btn.getAttribute('data-tab')).classList.add('active');
      });
    });
  }

  function render() {
    const state = GTStore.load();
    const grade = GTStore.computeGrade(state);

    // Demo toggle button
    const demoBtn = document.getElementById('demoToggleBtn');
    demoBtn.textContent = state.demoMode ? 'Demo Mode: ON' : 'Demo Mode: OFF';
    demoBtn.classList.toggle('demo-on', !!state.demoMode);

    // Progress
    let doneCount = 0;
    C.weeks.forEach(w => CORE.forEach(k => { if (state.completedStages[w.id + ':' + k]) doneCount++; }));
    const pct = Math.round((doneCount / (C.weeks.length * CORE.length)) * 100);
    document.getElementById('heroPct').textContent = pct + '%';
    document.getElementById('progressBar').style.width = pct + '%';
    document.getElementById('progressText').textContent = doneCount + ' / 40 core stages (' + pct + '%)';
    document.getElementById('gradeQuick').textContent = grade.total + '%';
    document.getElementById('learnerLabel').textContent = '· ' + state.studentName;

    // Weeks Grid
    document.getElementById('weeksGrid').innerHTML = C.weeks.map(w => {
      const wDone = CORE.filter(k => state.completedStages[w.id + ':' + k]).length;
      const wpct = Math.round((wDone / 5) * 100);
      return '<div class="card week-card">'
        + '<div>'
        + '<div class="week-meta"><span class="week-num">Week ' + w.num + '</span><span>' + w.totalMinutes + ' min · CLOs ' + w.clos.join(', ') + '</span></div>'
        + '<h3>' + GTGame.esc(w.title) + '</h3>'
        + '<p>' + GTGame.esc(w.aim) + '</p>'
        + '<div class="chip-row">'
        + '<span class="chip chip-accent">Game: ' + GTGame.esc(w.game.title) + '</span>'
        + (w.secondaryGame ? '<span class="chip chip-gold">+ ' + GTGame.esc(w.secondaryGame.title) + '</span>' : '')
        + (wDone === 5 ? '<span class="chip chip-success">✓ Completed</span>' : '<span class="chip">' + wDone + '/5 stages</span>')
        + '</div>'
        + '</div>'
        + '<div>'
        + '<div class="progress-wrap mb-1" style="height:7px;"><div class="progress-fill" style="width:' + wpct + '%;"></div></div>'
        + '<div class="flex gap-1 justify-between items-center">'
        + '<a class="btn btn-primary btn-sm" href="week.html?w=' + w.id + '">Open Lesson →</a>'
        + '<a class="btn btn-outline btn-sm" href="' + w.pdf + '" target="_blank">PDF Pack</a>'
        + '</div>'
        + '</div>'
        + '</div>';
    }).join('');

    // Team
    document.getElementById('teamBody').innerHTML = C.meta.members.map(m =>
      '<tr><td><strong>' + GTGame.esc(m.name) + '</strong><br><span class="muted small">' + GTGame.esc(m.focus) + '</span></td><td>' + m.index + '</td><td>' + m.weeks + '</td></tr>'
    ).join('');

    // Gradebook
    const rows = [
      ['Weekly Quizzes (1–6)', '20%', grade.quizzes + '%'],
      ['Reflective Journals (1 & 2)', '15%', grade.journals + '%'],
      ['Forum Participation (W1–W8)', '10%', grade.forums + '%'],
      ['Mid-Course Test (W4)', '10%', grade.midtest + '%'],
      ['Group Strategy Report Wiki (W5)', '15%', grade.wiki + '%'],
      ['Final Capstone Case Study (W8)', '30%', grade.capstone + '%'],
      ['Diagnostic Pre/Post-Test (Ungraded)', '0%', 'Pilot only']
    ];
    document.getElementById('gradeBody').innerHTML = rows.map(r =>
      '<tr><td>' + r[0] + '</td><td>' + r[1] + '</td><td><strong>' + r[2] + '</strong></td></tr>'
    ).join('') + '<tr style="background:var(--primary-soft);"><td><strong>TOTAL</strong></td><td><strong>100%</strong></td><td><strong>' + grade.total + '%</strong></td></tr>';

    document.getElementById('weightChartBox').innerHTML = GTGame.svgBarChart([
      { label: 'Quizzes', value: 20, color: '#1e3a5f' },
      { label: 'Journals', value: 15, color: '#0d9488' },
      { label: 'Forums', value: 10, color: '#2563eb' },
      { label: 'MidTest', value: 10, color: '#d97706' },
      { label: 'Wiki', value: 15, color: '#0f766e' },
      { label: 'Capstone', value: 30, color: '#059669' }
    ], { width: 520, height: 190 });

    document.getElementById('quizLogBody').innerHTML = Object.keys(Q).map(k => {
      const rec = state.quizScores[k];
      return '<tr><td>' + GTGame.esc(Q[k].title) + '</td><td>' + (rec ? rec.best + ' / ' + rec.total : '—') + '</td><td>' + (rec ? rec.attempts : 0) + '</td><td>' + (rec ? '<span class="chip chip-success">Recorded</span>' : '<span class="chip">Not started</span>') + '</td></tr>';
    }).join('');

    // Badges
    const unlocked = Object.keys(state.badges || {}).length;
    document.getElementById('badgeCountText').textContent = unlocked + ' / ' + C.badges.length + ' unlocked';
    document.getElementById('badgesGrid').innerHTML = C.badges.map(b => {
      const dt = state.badges[b.id];
      return '<div class="badge-card ' + (dt ? '' : 'locked') + '">'
        + '<div class="badge-icon">' + b.icon + '</div>'
        + '<div><strong>' + GTGame.esc(b.title) + '</strong><div class="small muted">' + GTGame.esc(b.criteria) + '</div>'
        + (dt ? '<div class="small" style="color:var(--success);font-weight:600;">Unlocked ' + dt + '</div>' : '<div class="small muted">Locked</div>')
        + '</div></div>';
    }).join('');

    // CLOs & Theory
    document.getElementById('closBody').innerHTML = C.clos.map(c =>
      '<tr><td><strong>CLO ' + c.id + '</strong></td><td>' + GTGame.esc(c.text) + '</td><td><span class="chip chip-accent">' + c.bloom + '</span></td><td>W' + c.weeks.join(', W') + '</td></tr>'
    ).join('');
    document.getElementById('theoryBody').innerHTML = C.theories.map(t =>
      '<tr><td><strong>' + t.stage + '</strong></td><td>' + t.theory + '</td><td>' + t.bloomSolo + '</td><td>' + t.styleTool + '</td></tr>'
    ).join('');

    // Resources
    document.getElementById('resourcesGrid').innerHTML = PDF_LIST.map(p =>
      '<div class="card flex justify-between items-center gap-1">'
      + '<div><strong>' + GTGame.esc(p[0]) + '</strong><div class="small muted">' + GTGame.esc(p[2]) + '</div></div>'
      + '<a class="btn btn-outline btn-sm" href="' + p[1] + '" target="_blank">Open PDF</a>'
      + '</div>'
    ).join('');
  }

  document.getElementById('demoToggleBtn').addEventListener('click', () => {
    const s = GTStore.load();
    if (s.demoMode) { GTStore.reset(); GTStore.toast('Demo mode disabled — progress cleared.'); }
    else { GTStore.seedDemo(); GTStore.toast('Demo mode ON — sample student progress loaded!'); }
    render();
  });
  document.getElementById('heroResetBtn').addEventListener('click', () => {
    if (confirm('Clear all saved local progress, quiz scores, and badges?')) {
      GTStore.reset();
      render();
      GTStore.toast('All progress reset.');
    }
  });

  window.onGTStateChange = render;
  setupTabs();
  render();
})();
