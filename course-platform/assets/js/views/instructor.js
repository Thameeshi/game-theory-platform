/* Views: Instructor Screens (Dashboard, Upload Materials, Students, Gradebook, Announcements) */
(function (g) {
  let gradeFilter = 'pending';

  function instructorHome(root, user) {
    const U = g.GTUI, S = g.GTStore;
    const s = S.load();
    const students = s.users.filter(u => u.role === 'student' && u.active);
    const subs = S.submissions();
    const pending = subs.filter(x => x.score === null);
    const mats = S.allMaterials();
    const avgProg = students.length
      ? Math.round(students.reduce((a, u) => a + S.completion(S.progressOf(u.username)).pct, 0) / students.length)
      : 0;

    root.innerHTML = `
      <div class="hello">
        <h1>Welcome, ${U.esc(user.name)}</h1>
        <p class="lead">Upload study materials, review student submissions and track class progress.</p>
      </div>

      <div class="stat-grid">
        ${U.stat(students.length, 'Active Students', 'users', '#2563eb', '#e8f1ff', '/students')}
        ${U.stat(pending.length, 'Needs Grading', 'check', '#f97316', '#fff2e8', '/gradebook')}
        ${U.stat(mats.length, 'Uploaded Materials', 'upload', '#1d4ed8', '#e8f1ff', '/materials')}
        ${U.stat(avgProg + '%', 'Avg Progress', 'chart', '#ea580c', '#fff2e8', '/students')}
      </div>

      <div class="two-col">
        <div class="card">
          <div class="card-head">
            <h3>Waiting for Grade</h3>
            <button class="link-btn" data-go="/gradebook">Open Gradebook →</button>
          </div>
          ${pending.length ? pending.slice(0, 4).map(sub => `
            <div class="li">
              ${U.avatar(sub.name, '#2563eb', 42)}
              <div class="li-main"><b>${U.esc(sub.name)}</b><span>${U.esc(sub.label)} · ${U.esc(sub.ts)}</span></div>
              <button class="btn btn-orange btn-sm" data-go="/gradebook">Grade</button>
            </div>`).join('') : U.empty('check', 'All caught up', 'No ungraded submissions right now.')}
        </div>

        <div class="card">
          <div class="card-head">
            <h3>Recently Uploaded Materials</h3>
            <button class="link-btn" data-go="/materials">Upload New →</button>
          </div>
          ${mats.length ? mats.slice(0, 4).map(m => `
            <div class="li">
              <div class="note-ic" style="width:44px;height:44px">${U.icon('file', 22)}</div>
              <div class="li-main"><b>${U.esc(m.title)}</b><span>${m.week === 'all' ? 'All Weeks' : 'Week ' + m.week.slice(1)} · ${U.esc(m.kind)}</span></div>
              <span class="chip chip-blue">Live</span>
            </div>`).join('') : U.empty('upload', 'No uploads yet', 'Share slides, PDFs or case studies with students.')}
        </div>
      </div>

      <div class="card mt">
        <div class="card-head"><h3>Quick Announcement</h3></div>
        <div class="quick-ann">
          <input class="input" id="qaTitle" placeholder="Headline">
          <input class="input" id="qaBody" placeholder="Message shown on every student’s Home screen">
          <button class="btn btn-orange" id="qaBtn">Publish</button>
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

  /* NEW: Instructor Material Upload Screen (Appears live on Student side!) */
  function materialsView(root, user) {
    const U = g.GTUI, S = g.GTStore;
    const mats = S.allMaterials();
    let uploadedFile = null;

    root.innerHTML = `
      <div class="page-head">
        <div>
          <h1>Upload Course Materials</h1>
          <p class="lead">Files, links and notes uploaded here appear immediately on every student’s Study Guides &amp; Lesson page.</p>
        </div>
        <span class="chip chip-orange">${mats.length} Published</span>
      </div>

      <form class="card" id="matForm" novalidate>
        <div class="card-head"><h3>Add New Material for Students</h3></div>
        <div class="two-col">
          <div>
            <label class="field-label" for="mTitle">Material Title</label>
            <input class="input" id="mTitle" placeholder="e.g., Week 3 Mixed Strategy Worked Sheet" required>

            <div class="two-col" style="gap:.75rem">
              <div>
                <label class="field-label" for="mWeek">Target Week</label>
                <select class="input" id="mWeek">
                  <option value="all">General (All Weeks)</option>
                  ${g.GT_COURSE.weeks.map(w => `<option value="${w.id}">Week ${w.num}: ${U.esc(w.title)}</option>`).join('')}
                </select>
              </div>
              <div>
                <label class="field-label" for="mKind">Category</label>
                <select class="input" id="mKind">
                  <option>PDF Guide</option>
                  <option>Slide Deck</option>
                  <option>Worksheet</option>
                  <option>Case Study</option>
                  <option>Video Link</option>
                </select>
              </div>
            </div>

            <label class="field-label" for="mDesc">Short Description</label>
            <input class="input" id="mDesc" placeholder="What will students learn from this file?">
          </div>

          <div>
            <label class="field-label">Upload File (PDF, Image, Slides or Text · Max 2 MB)</label>
            <label class="dropzone" for="mFile" id="dropBox" style="display:block">
              <div style="display:flex;justify-content:center;margin-bottom:.4rem">${U.icon('upload', 34)}</div>
              <b id="fileLabel" style="color:var(--blue-dark)">Click to choose a file from your computer</b>
              <div class="muted" style="font-size:.88rem;margin-top:.2rem">PDF, PNG, JPG, TXT, MD supported</div>
              <input type="file" id="mFile" class="hidden" accept=".pdf,.png,.jpg,.jpeg,.txt,.md,.doc,.docx,.ppt,.pptx">
            </label>

            <label class="field-label" for="mLink">Or External Resource URL (optional)</label>
            <input class="input" id="mLink" placeholder="https://…">

            <label class="field-label" for="mNotes">Or Quick Interactive Study Note (optional)</label>
            <textarea class="input" id="mNotes" style="min-height:76px" placeholder="Paste key bullet points or worked example…"></textarea>
          </div>
        </div>

        <div class="form-error hidden" id="mErr"></div>
        <div class="done-row">
          <button type="submit" class="btn btn-orange btn-lg">${U.icon('upload', 20)} Publish to Students</button>
        </div>
      </form>

      <div class="sec-head"><h3>Published Materials (Visible to Students)</h3></div>
      <div class="note-list">
        ${mats.length ? mats.map(m => {
          const canDel = user.role === 'admin' || m.author === user.username;
          const wkLbl = m.week === 'all' ? 'All Weeks' : 'Week ' + m.week.slice(1);
          return `<div class="note-row">
            <div class="note-ic">${U.icon('file', 26)}</div>
            <div style="min-width:0">
              <b>${U.esc(m.title)}</b>
              <span>${wkLbl} · ${U.esc(m.kind)}${m.fileName ? ' · ' + U.esc(m.fileName) : ''}</span>
              ${m.desc ? `<div class="muted" style="font-size:.88rem;margin-top:.15rem">${U.esc(m.desc)}</div>` : ''}
            </div>
            <div class="note-actions">
              ${m.dataUrl ? `<a class="btn btn-sm btn-ghost" href="${m.dataUrl}" download="${U.esc(m.fileName || 'material')}">File</a>` : m.fileUrl ? `<a class="btn btn-sm btn-ghost" href="${U.prefix()}${m.fileUrl}" target="_blank">Open</a>` : m.externalUrl ? `<a class="btn btn-sm btn-ghost" href="${U.esc(m.externalUrl)}" target="_blank">Link</a>` : ''}
              ${canDel ? `<button class="icon-btn" data-del-mat="${m.id}" title="Delete">${U.icon('trash', 18)}</button>` : ''}
            </div>
          </div>`;
        }).join('') : `<div class="card" style="grid-column:1/-1">${U.empty('upload', 'No materials uploaded yet', 'Use the form above to share resources with students.')}</div>`}
      </div>`;

    const fileInp = root.querySelector('#mFile');
    const fileLbl = root.querySelector('#fileLabel');
    fileInp.addEventListener('change', () => {
      const f = fileInp.files && fileInp.files[0];
      if (!f) { uploadedFile = null; return; }
      if (f.size > 2 * 1024 * 1024) {
        S.toast('Please pick a file under 2 MB.');
        fileInp.value = ''; uploadedFile = null; return;
      }
      fileLbl.textContent = 'Selected: ' + f.name + ' (' + Math.round(f.size / 1024) + ' KB)';
      const reader = new FileReader();
      reader.onload = () => {
        uploadedFile = { fileName: f.name, mime: f.type, dataUrl: reader.result };
      };
      reader.readAsDataURL(f);
    });

    root.querySelector('#matForm').addEventListener('submit', e => {
      e.preventDefault();
      const err = root.querySelector('#mErr');
      const res = S.addMaterial({
        title: root.querySelector('#mTitle').value,
        week: root.querySelector('#mWeek').value,
        kind: root.querySelector('#mKind').value,
        desc: root.querySelector('#mDesc').value,
        externalUrl: root.querySelector('#mLink').value,
        notes: root.querySelector('#mNotes').value,
        ...(uploadedFile || {})
      });
      if (!res.ok) {
        err.textContent = res.error;
        err.classList.remove('hidden');
        return;
      }
      S.toast('Material published — now live on every Student account!', true);
      materialsView(root, user);
    });

    root.querySelectorAll('[data-del-mat]').forEach(btn => btn.addEventListener('click', () => {
      S.deleteMaterial(Number(btn.getAttribute('data-del-mat')));
      S.toast('Material removed.');
      materialsView(root, user);
    }));
  }

  function studentsView(root) {
    const U = g.GTUI, S = g.GTStore;
    const students = S.load().users.filter(u => u.role === 'student');
    const weeks = g.GT_COURSE.weeks;

    root.innerHTML = `
      <div class="page-head">
        <div><h1>Students</h1><p class="lead">Live progress, weekly mastery and current grades.</p></div>
        <span class="chip chip-blue">${students.length} Students</span>
      </div>

      <div class="table-card"><div class="tbl-scroll">
        <table class="tbl">
          <thead><tr><th>Student</th><th>Progress</th><th>Weeks 1–8</th><th>Grade</th><th>Badges</th></tr></thead>
          <tbody>
            ${students.map(st => {
              const p = S.progressOf(st.username);
              const c = S.completion(p);
              const gr = S.computeGrade(st.username);
              const bCnt = Object.keys(p.badges || {}).length;
              return `<tr>
                <td><div class="person">${U.avatar(st.name, '#2563eb', 42)}<div><b>${U.esc(st.name)}</b><span>${U.esc(st.studentId || '@' + st.username)}${st.active ? '' : ' · Disabled'}</span></div></div></td>
                <td><div class="mini"><div class="bar"><i style="width:${c.pct}%;background:#2563eb"></i></div><b>${c.pct}%</b></div></td>
                <td><div class="wsq">${weeks.map(w => {
                  const wd = S.weekDone(p, w.id);
                  return `<i class="${wd === 5 ? 'full' : wd > 0 ? 'part' : ''}" title="Week ${w.num}: ${wd}/5"></i>`;
                }).join('')}</div></td>
                <td><span class="chip ${gr.total >= 70 ? 'chip-blue' : gr.total >= 40 ? 'chip-orange' : 'chip-gray'}">${gr.total}%</span></td>
                <td><b>${bCnt}</b></td>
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
        <div><h1>Gradebook</h1><p class="lead">Review student journals, group reports and capstones.</p></div>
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
              ${U.avatar(sub.name, '#2563eb', 44)}
              <div><b>${U.esc(sub.name)}</b><span>${U.esc(sub.label)} · Submitted ${U.esc(sub.ts)}</span></div>
              <span class="chip ${sub.score === null ? 'chip-orange' : 'chip-blue'}" style="margin-left:auto">${sub.score === null ? 'Pending' : sub.score + ' / 100'}</span>
            </div>
            <p class="sub-text">${U.esc(sub.text)}</p>
          </div>
          <div class="grade-box">
            <label class="muted" style="font-weight:700">Score (0 – 100)</label>
            <div class="grade-input">
              <input class="input" type="number" min="0" max="100" id="gr_${i}" value="${sub.score === null ? 85 : sub.score}">
              <button class="btn btn-orange btn-sm" data-save="${i}" data-u="${U.esc(sub.username)}" data-k="${U.esc(sub.key)}">Save</button>
            </div>
          </div>
        </div>`).join('') : `<div class="card">${U.empty('check', 'Nothing here', gradeFilter === 'pending' ? 'All submissions are graded!' : 'No matching submissions yet.')}</div>`}`;

    root.querySelectorAll('[data-gf]').forEach(b => b.addEventListener('click', () => { gradeFilter = b.getAttribute('data-gf'); gradebookView(root, user); }));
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
        <div><h1>Announcements</h1><p class="lead">Messages posted here appear on every student’s Home screen.</p></div>
      </div>

      <div class="card">
        <div class="card-head"><h3>New Announcement</h3></div>
        <label class="field-label" for="anT">Headline</label>
        <input class="input" id="anT" placeholder="e.g., New Week 3 slides uploaded">
        <label class="field-label" for="anB">Message</label>
        <textarea class="input" id="anB" placeholder="Write a short note for the class…"></textarea>
        <div class="done-row"><button class="btn btn-orange" id="anPub">Publish Announcement</button></div>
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
        }).join('') : `<div class="card">${U.empty('megaphone', 'No announcements yet', 'Post your first message above.')}</div>`}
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
  g.GTViews.materials = materialsView;
  g.GTViews.students = studentsView;
  g.GTViews.gradebook = gradebookView;
  g.GTViews.announcements = announcementsView;
})(window);
