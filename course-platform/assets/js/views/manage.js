/* View: RBAC Instructor & Admin Management Panels (/instructor & /admin) */
(function (global) {
  function deny(root, needed) {
    root.innerHTML = `
      <div class="card" style="text-align:center;padding:2.5rem 1.5rem;border-top:4px solid var(--red);">
        <div style="font-size:2.4rem;margin-bottom:0.5rem;">🔒</div>
        <h2 style="margin:0 0 0.4rem;color:var(--navy);">Access Restricted</h2>
        <p class="muted" style="margin:0 0 1.25rem;">This page requires the <strong>${needed}</strong> role. Switch your role in the top-right menu to preview it.</p>
        <button class="btn btn-primary" data-go="/">← Back to Home</button>
      </div>`;
  }

  function renderInstructor(root) {
    const s = GTStore.load();
    if (s.role === 'student') return deny(root, 'Instructor or Admin');

    const roster = s.classRoster || [];
    const avgProg = Math.round(roster.reduce((a, r) => a + r.progress, 0) / Math.max(1, roster.length));
    const avgQuiz = Math.round(roster.reduce((a, r) => a + r.quizAvg, 0) / Math.max(1, roster.length));

    root.innerHTML = `
      <div class="section-head" style="margin-top:0;">
        <div><h2 style="font-size:1.55rem;">Class &amp; Grading</h2><p>Instructor view · Manage announcements and student progress.</p></div>
        <span class="chip chip-blue">Role: ${s.role.toUpperCase()}</span>
      </div>

      <div class="grid g-3 mb-2">
        <div class="card" style="border-left:4px solid var(--blue);"><div class="small muted">Students</div><strong style="font-size:1.7rem;color:var(--navy);">${roster.length}</strong></div>
        <div class="card" style="border-left:4px solid var(--teal);"><div class="small muted">Avg Progress</div><strong style="font-size:1.7rem;color:var(--navy);">${avgProg}%</strong></div>
        <div class="card" style="border-left:4px solid var(--green);"><div class="small muted">Avg Quiz Score</div><strong style="font-size:1.7rem;color:var(--navy);">${avgQuiz}%</strong></div>
      </div>

      <div class="card mb-2">
        <h3 style="margin-top:0;color:var(--navy);">Student Progress</h3>
        <div class="table-wrap"><table class="data-table">
          <thead><tr><th>ID</th><th>Student</th><th>Progress</th><th>Quiz Avg</th><th>Status</th></tr></thead>
          <tbody>
            ${roster.map(r => `<tr>
              <td class="mono small">${r.id}</td>
              <td><strong>${GTGame.esc(r.name)}</strong></td>
              <td>${r.progress}%</td>
              <td>${r.quizAvg}%</td>
              <td><span class="chip ${r.status==='Completed'?'chip-green':'chip-amber'}">${GTGame.esc(r.status)}</span></td>
            </tr>`).join('')}
          </tbody>
        </table></div>
      </div>

      <div class="card">
        <h3 style="margin-top:0;color:var(--navy);">Post Announcement</h3>
        <div class="field"><input id="annTitle" class="input" placeholder="Short title"></div>
        <div class="field"><input id="annBody" class="input" placeholder="Short message shown on Home screen"></div>
        <div class="flex gap-1 flex-wrap">
          <button class="btn btn-primary btn-sm" id="postAnnBtn">Publish Notice</button>
          <button class="btn btn-outline btn-sm" id="seedDemoBtn">${s.demoMode ? 'Reset Demo Data' : 'Load Demo Progress'}</button>
        </div>
      </div>
    `;

    root.querySelector('#postAnnBtn').addEventListener('click', () => {
      const t = root.querySelector('#annTitle').value.trim();
      const b = root.querySelector('#annBody').value.trim();
      if (!t || !b) return;
      const st = GTStore.load();
      st.announcements.unshift({ title: t, body: b, ts: new Date().toISOString().slice(0, 10) });
      GTStore.save(st);
      GTStore.toast('Announcement published!');
      root.querySelector('#annTitle').value = '';
      root.querySelector('#annBody').value = '';
    });

    root.querySelector('#seedDemoBtn').addEventListener('click', () => {
      if (GTStore.load().demoMode) { GTStore.reset(); GTStore.setRole(s.role); GTStore.toast('Progress reset.'); }
      else { GTStore.seedDemo(); GTStore.setRole(s.role); GTStore.toast('Demo progress loaded!', true); }
      renderInstructor(root);
      if (global.GTAppRefresh) global.GTAppRefresh();
    });
  }

  function renderAdmin(root) {
    const s = GTStore.load();
    if (s.role !== 'admin') return deny(root, 'Admin');
    const C = global.GT_COURSE;

    root.innerHTML = `
      <div class="section-head" style="margin-top:0;">
        <div><h2 style="font-size:1.55rem;">Admin Roles &amp; Visibility</h2><p>Control RBAC permissions and publish/hide weeks.</p></div>
        <span class="chip chip-purple">Role: ADMIN</span>
      </div>

      <div class="card mb-2">
        <h3 style="margin-top:0;color:var(--navy);">Role Permissions Matrix (RBAC)</h3>
        <div class="table-wrap"><table class="data-table">
          <thead><tr><th>Permission</th><th>Student</th><th>Instructor</th><th>Admin</th></tr></thead>
          <tbody>
            <tr><td>Play games, labs &amp; take quizzes</td><td>✓</td><td>✓</td><td>✓</td></tr>
            <tr><td>Post in forums &amp; track own progress</td><td>✓</td><td>✓</td><td>✓</td></tr>
            <tr><td>View class analytics &amp; post notices</td><td>—</td><td>✓</td><td>✓</td></tr>
            <tr><td>Publish/hide weeks &amp; assign roles</td><td>—</td><td>—</td><td>✓</td></tr>
          </tbody>
        </table></div>
      </div>

      <div class="card">
        <h3 style="margin-top:0;color:var(--navy);">Publish / Hide Weeks (Visible to Students)</h3>
        <div class="grid g-4">
          ${C.weeks.map(w => {
            const on = s.publishedWeeks[w.id] !== false;
            return `<button class="btn ${on?'btn-teal':'btn-outline'} btn-sm" data-pub="${w.id}">
              Week ${w.num}: ${on ? 'Published' : 'Hidden'}
            </button>`;
          }).join('')}
        </div>
      </div>
    `;

    root.querySelectorAll('[data-pub]').forEach(btn => btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-pub');
      const st = GTStore.load();
      st.publishedWeeks[id] = st.publishedWeeks[id] === false;
      GTStore.save(st);
      GTStore.toast(`Week visibility updated`);
      renderAdmin(root);
    }));
  }

  global.GTViews = global.GTViews || {};
  global.GTViews.instructor = renderInstructor;
  global.GTViews.admin = renderAdmin;
})(window);
