/* View: Resources & Live REST API Explorer (/resources & /api-explorer) */
(function (global) {
  const PDFS = [
    ['Course Syllabus & Assessment Plan', 'resources/Course_Syllabus_and_Assessment_Plan.pdf'],
    ['W1: Foundations Summary & Transcript', 'resources/W1_Foundations_Summary_and_Transcript.pdf'],
    ['W2: Dominance & Nash Worked Examples', 'resources/W2_Dominance_Nash_Worked_Examples.pdf'],
    ['W3: Mixed Strategies Visual Guide', 'resources/W3_Mixed_Strategies_Visual_Guide.pdf'],
    ['W4: Prisoner’s Dilemma Real Cases', 'resources/W4_Prisoners_Dilemma_Cases.pdf'],
    ['W5: Repeated Games & Report Brief', 'resources/W5_Repeated_Games_and_Report_Brief.pdf'],
    ['W6: Sequential Games & Backward Induction', 'resources/W6_Sequential_Games_Backward_Induction.pdf'],
    ['W7: Negotiation Briefs (Vendor & Buyer)', 'resources/W7_Negotiation_Briefs_Vendor_and_Buyer.pdf'],
    ['W8: Standards, Capstone Brief & Checklist', 'resources/W8_Standards_Capstone_Brief_and_Checklist.pdf'],
    ['SOLO Marking Rubrics & Pilot Survey', 'resources/SOLO_Marking_Rubrics_and_Survey.pdf']
  ];

  function renderResources(root) {
    const prefix = GTRouter.isHTTP ? '/' : '';
    const C = global.GT_COURSE;
    root.innerHTML = `
      <div class="breadcrumb"><button data-go="/">Home</button><span class="sep">/</span><span>Resources</span></div>
      <div class="section-head" style="margin-top:0;">
        <div><h2 style="font-size:1.65rem;">Offline PDF Packs &amp; Course Info</h2><p>Lightweight PDFs (~7 KB each) ready for mobile download and Moodle upload.</p></div>
        <button class="btn btn-outline btn-sm" data-go="/api-explorer">REST API Paths →</button>
      </div>
      <div class="grid g-2 mb-2">
        ${PDFS.map(p => `<a class="card card-link flex justify-between items-center gap-1" href="${prefix}${p[1]}" target="_blank" style="color:inherit;">
          <strong>📄 ${GTGame.esc(p[0])}</strong><span class="chip chip-teal">Download PDF</span>
        </a>`).join('')}
      </div>
      <div class="card">
        <h3 style="margin-top:0;color:var(--navy);">Group 01 Teaching Team</h3>
        <div class="grid g-2">${C.meta.members.map(m => `<div style="padding:0.75rem;border:1px solid var(--border);border-radius:10px;"><strong>${m.name}</strong> <span class="chip">${m.index}</span><div class="small muted">${m.weeks} · ${m.focus}</div></div>`).join('')}</div>
      </div>
    `;
  }

  function renderAPI(root) {
    const routes = [
      ['GET', '/api/health', 'Server status & version'],
      ['GET', '/api/course', 'Course metadata, CLOs, assessments, badges'],
      ['GET', '/api/lessons', 'All 8 weekly lessons'],
      ['GET', '/api/lessons/1', 'Single lesson detail (supports w1..w8 or 1..8)'],
      ['GET', '/api/games', 'Catalog of all 10 games with clean URLs'],
      ['GET', '/api/labs', 'Catalog of all 8 interactive labs'],
      ['GET', '/api/resources', 'List of all 10 downloadable PDFs'],
      ['GET', '/api/quizzes/q1', 'Fetch quiz questions (answers hidden)'],
      ['POST', '/api/quizzes/q1/submit', 'Grade quiz & persist best score'],
      ['GET', '/api/progress', 'Learner progress, grades & summary'],
      ['POST', '/api/progress/stage', 'Mark a lesson stage complete'],
      ['POST', '/api/progress/demo', 'Seed demo learner profile'],
      ['GET', '/api/leaderboard?game=penalty', 'Game high scores leaderboard'],
      ['POST', '/api/leaderboard', 'Save new score entry'],
      ['GET', '/api/forums/w1', 'Fetch forum posts for a week'],
      ['POST', '/api/forums/w1', 'Publish a forum reply']
    ];
    root.innerHTML = `
      <div class="breadcrumb"><button data-go="/">Home</button><span class="sep">/</span><span>REST API &amp; Clean URLs</span></div>
      <div class="section-head" style="margin-top:0;">
        <div><h2 style="font-size:1.65rem;">Clean URLs &amp; REST API Paths</h2><p>Start the server with <code>node server/server.js</code> → <code>http://localhost:3000</code></p></div>
        <span class="chip ${GTAPI.isOnline()?'chip-green':'chip-amber'}">${GTAPI.isOnline() ? 'API Online' : 'Offline Fallback Active'}</span>
      </div>

      <div class="card mb-2">
        <h3 style="margin-top:0;color:var(--navy);">Clean Page URLs</h3>
        <div class="flex flex-wrap gap-1">
          <span class="chip mono">/</span>
          <span class="chip mono">/curriculum</span>
          <span class="chip mono">/lessons/1 … /lessons/8</span>
          <span class="chip mono">/arcade</span>
          <span class="chip mono">/games/:slug</span>
          <span class="chip mono">/labs/:slug</span>
          <span class="chip mono">/progress</span>
          <span class="chip mono">/resources</span>
        </div>
      </div>

      <div class="card">
        <h3 style="margin-top:0;color:var(--navy);">REST API Endpoints (Zero Dependencies · JSON DB)</h3>
        <div class="table-wrap"><table class="data-table">
          <thead><tr><th>Method</th><th>Endpoint Path</th><th>Purpose</th><th>Try</th></tr></thead>
          <tbody>
            ${routes.map(([m, p, d]) => `<tr>
              <td><span class="chip ${m==='GET'?'chip-blue':'chip-amber'} mono">${m}</span></td>
              <td class="mono"><strong>${p}</strong></td>
              <td class="small muted">${d}</td>
              <td>${m==='GET' && GTRouter.isHTTP ? `<a class="btn btn-outline btn-sm" href="${p}" target="_blank">Test ↗</a>` : '—'}</td>
            </tr>`).join('')}
          </tbody>
        </table></div>
      </div>
    `;
  }

  global.GTViews = global.GTViews || {};
  global.GTViews.resources = renderResources;
  global.GTViews.api = renderAPI;
})(window);
