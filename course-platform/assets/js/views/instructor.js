/* Views: Instructor Screens (Dashboard, Students, Gradebook, Announcements) */
(function (g) {
  let gradeFilter = 'pending';

  function instructorHome(root, user) {
    const U = g.GTUI, S = g.GTStore;
    const s = S.load();
    const students = s.users.filter(u => u.role === 'student' && u.active);
    const subs = S.submissions();
    const pending = subs.filter(x => x.score === null);
    const avgProg = students.length
      ? Math.round(students.reduce((a, u) => a + S.completion(S.progressOf(u.username)).pct, 0) / students.length)
      : 0;

    root.innerHTML = `
      <div class="hello">
        <h1>Hi ${U.esc(user.name)} 👋</h1>
        <p class="lead">Here is what’s happening in your class today.</p>
      </div>

      <div class="stat-grid">
        ${U.stat(students.length, 'Active Students', 'users', '#4f46e5', '#eef2ff', '/students')}
        ${U.stat(pending.length, 'Needs Grading', 'check', '#f59e0b', '#fef3c7', '/gradebook')}
        ${U.stat(avgProg + '%', 'Avg Progress', 'chart', '#059669', '#ecfdf5', '/students')}
        ${U.stat(s.announcements.length, 'Announcements', 'megaphone', '#3b82f6', '#eff6ff', '/announcements')}
      </div>

      <div class="two-col">
        <div class="card">
          <div class="card-head">
            <h3>Waiting for Grade</h3>
            <button class="link-btn" data-go="/gradebook">Open Gradebook →</button>
          </div>
          ${pending.length ? pending.slice(0, 4).map(sub => `
            <div class="li">
              ${U.avatar(sub.name, '#4f46e5', 42)}
              <div class="li-main"><b>${U.esc(sub.name)}</b><span>${U.esc(sub.label)} · ${U.esc(sub.ts)}</span></div>
              <button class="btn btn-sm" data-go="/gradebook">Grade</button>
            </div>`).join('') : U.empty('🎉', 'All caught up!', 'No ungraded submissions right now.')}
        </div>

        <div class="card">
          <div class="card-head">
            <h3>Student Snapshot</h3>
            <button class="link-btn" data-go="/students">All Students →</button>
          </div>
          ${students.slice(0, 4).map(st => {
            const c = S.completion(S.progressOf(st.username));
            return `<div class="li">
              ${U.avatar(st.name, '#4f46e5', 40)}
              <div class="li-main"><b>${U.esc(st.name)}</b><span>${c.done} / 40 steps</span></div>
              <div class="mini"><div class="bar"><i style="width:${c.pct}%;background:#059669"></i></div><b>${c.pct}%</b></div>
            </div>`;
          }).join('')}
        </div>
      </div>

      <div class="card mt">
        <div class="card-head"><h3>Post Quick Announcement</h3></div>
        <div class="quick-ann">
          <input class="input" id="qaTitle" placeholder="Headline">
          <input class="input" id="qaBody" placeholder="Short message shown on every student’s Home screen">
          <button class="btn" id="qaBtn">Publish</button>
        </div>
      </div>`;

    root.querySelector('#qaBtn').addEventListener('click', () => {
      const t = root.querySelector('#qaTitle').value.trim();
      const b = root.querySelector('#qaBody').value.trim();
      if (!t || !b) { S.toast('Please fill in both fields.'); return; }
      S.addAnnouncement(t, b);
      S.toast('Announcement published!');
      instructorHome(root, user);
    });
  }

  function studentsView(root) {
    const U = g.GTUI, S = g.GTStore;
    const students = S.load().users.filter(u => u.role === 'student');
    const weeks = g.GT_COURSE.weeks;

    root.innerHTML = `
      <div class="page-head">
        <div>
          <h1>Students</h1>
          <p class="lead">Live progress, weekly completion and current grades.</p>
        </div>
        <span class="chip chip-blue">${students.length} Students</span>
      </div>

      <div class="table-card"><div class="tbl-scroll">
        <table class="tbl">
          <thead>
            <tr><th>Student</th><th>Progress</th><th>Weeks 1–8</th><th>Grade</th><th>Badges</th></tr>
          </thead>
          <tbody>
            ${students.map(st => {
              const p = S.progressOf(st.username);
              const c = S.completion(p);
              const gr = S.computeGrade(st.username);
              const bCnt = Object.keys(p.badges || {}).length;
              return `<tr>
                <td><div class="person">${U.avatar(st.name, '#4f46e5', 42)}<div><b>${U.esc(st.name)}</b><span>${U.esc(st.studentId || '@' + st.username)}${st.active ? '' : ' · Disabled'}</span></div></div></td>
                <td><div class="mini"><div class="bar"><i style="width:${c.pct}%;background:#4f46e5"></i></div><b>${c.pct}%</b></div></td>
                <td><div class="wsq">${weeks.map(w => {
                  const wd = S.weekDone(p, w.id);
                  return `<i class="${wd === 5 ? 'full' : wd > 0 ? 'part' : ''}" title="Week ${w.num}: ${wd}/5"></i>`;
                }).join('')}</div></td>
                <td><span class="chip ${gr.total >= 70 ? 'chip-green' : gr.total >= 40 ? 'chip-amber' : 'chip-gray'}">${gr.total}%</span></td>
                <td><b>🏆 ${bCnt}</b></td>
              </tr>`;
            }).join('')}
          </tbody>
        </table>
      </div></div>`;
  }

  function gradebookView(root, user) {
    const U = g.GTUI, S = g.GTStore;
    const all = S.submissions();
    const pendingCnt = all.filter(x => x.score === null).length;
    const gradedCnt = all.length - pendingCnt;
    const shown = all.filter(x => gradeFilter === 'all' ? true : gradeFilter === 'pending' ? x.score === null : x.score !== null);

    root.innerHTML = `
      <div class="page-head">
        <div>
          <h1>Gradebook</h1>
          <p class="lead">Review student journals, group reports and capstones.</p>
        </div>
        <div class="seg">
          <button class="seg-btn ${gradeFilter === 'pending' ? 'on' : ''}" data-gf="pending">Pending (${pendingCnt})</button>
          <button class="seg-btn ${gradeFilter === 'graded' ? 'on' : ''}" data-gf="graded">Graded (${gradedCnt})</button>
          <button class="seg-btn ${gradeFilter === 'all' ? 'on' : ''}" data-gf="all">All (${all.length})</button>
        </div>
      </div>

      ${shown.length ? shown.map((sub, i) => `
        <div class="sub">
          <div>
            <div class="person">
              ${U.avatar(sub.name, '#4f46e5', 44)}
              <div>
                <b>${U.esc(sub.name)}</b>
                <span>${U.esc(sub.label)} · Submitted ${U.esc(sub.ts)}</span>
              </div>
              <span class="chip ${sub.score === null ? 'chip-amber' : 'chip-green'}" style="margin-left:auto">${sub.score === null ? 'Pending' : sub.score + ' / 100'}</span>
            </div>
            <p class="sub-text">${U.esc(sub.text)}</p>
          </div>
          <div class="grade-box">
            <label class="muted" style="font-weight:700">Score (0 – 100)</label>
            <div class="grade-input">
              <input class="input" type="number" min="0" max="100" id="gr_${i}" value="${sub.score === null ? 85 : sub.score}">
              <button class="btn btn-sm" data-save="${i}" data-u="${U.esc(sub.username)}" data-k="${U.esc(sub.key)}">Save</button>
            </div>
          </div>
        </div>`).join('') : `<div class="card">${U.empty('✨', 'Nothing here', gradeFilter === 'pending' ? 'All submissions are graded!' : 'No matching submissions yet.')}</div>`}`;

    root.querySelectorAll('[data-gf]').forEach(b => b.addEventListener('click', () => {
      gradeFilter = b.getAttribute('data-gf');
      gradebookView(root, user);
    }));
    root.querySelectorAll('[data-save]').forEach(b => b.addEventListener('click', () => {
      const i = b.getAttribute('data-save');
      const val = Math.max(0, Math.min(100, Number(root.querySelector('#gr_' + i).value)));
      if (isNaN(val)) return;
      S.gradeSubmission(b.getAttribute('data-u'), b.getAttribute('data-k'), val);
      S.toast('Grade saved: ' + val + '/100');
      gradebookView(root, user);
      if (g.GTAppRefresh) g.GTAppRefresh();
    }));
  }

  function announcementsView(root, user) {
    const U = g.GTUI, S = g.GTStore;
    const list = S.load().announcements || [];

    root.innerHTML = `
      <div class="page-head">
        <div>
          <h1>Announcements</h1>
          <p class="lead">Messages posted here appear on every student’s Home screen.</p>
        </div>
      </div>

      <div class="card mb">
        <div class="card-head"><h3>New Announcement</h3></div>
        <label class="field-label" for="anT">Headline</label>
        <input class="input" id="anT" placeholder="e.g., Week 4 Mid-Course Test opens tomorrow">
        <label class="field-label" for="anB">Message</label>
        <textarea class="input" id="anB" placeholder="Write a short, helpful note for the class…"></textarea>
        <div class="done-row"><button class="btn" id="anPub">Publish Announcement</button></div>
      </div>

      <div class="mt" style="display:flex;flex-direction:column;gap:1rem">
        ${list.length ? list.map(a => {
          const canDel = user.role === 'admin' || a.author === user.username;
          return `<div class="card ann">
            <div class="ann-ic">${U.icon('megaphone', 24)}</div>
            <div style="flex:1">
              <b>${U.esc(a.title)}</b>
              <p>${U.esc(a.body)}</p>
              <span class="muted">${U.esc(a.authorName || a.author)} · ${U.esc(a.ts)}</span>
            </div>
            ${canDel ? `<button class="icon-btn" data-del="${a.id}" title="Delete">${U.icon('trash', 18)}</button>` : ''}
          </div>`;
        }).join('') : `<div class="card">${U.empty('📢', 'No announcements yet', 'Post your first message above.')}</div>`}
      </div>`;

    root.querySelector('#anPub').addEventListener('click', () => {
      const t = root.querySelector('#anT').value.trim();
      const b = root.querySelector('#anB').value.trim();
      if (!t || !b) { S.toast('Please enter a headline and message.'); return; }
      S.addAnnouncement(t, b);
      S.toast('Announcement published!');
      announcementsView(root, user);
    });
    root.querySelectorAll('[data-del]').forEach(btn => btn.addEventListener('click', () => {
      S.deleteAnnouncement(Number(btn.getAttribute('data-del')));
      S.toast('Announcement removed.');
      announcementsView(root, user);
    }));
  }

  g.GTViews = g.GTViews || {};
  g.GTViews.instructorHome = instructorHome;
  g.GTViews.students = studentsView;
  g.GTViews.gradebook = gradebookView;
  g.GTViews.announcements = announcementsView;
})(window);
