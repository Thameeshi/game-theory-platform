/* Dynamic Weekly Lesson Renderer (Weeks 1–8) */
(function(){
  const C = window.GT_COURSE;
  const Q = window.GT_QUIZZES;
  const params = new URLSearchParams(location.search);
  const weekId = params.get('w') || 'w1';
  const weekIdx = Math.max(0, C.weeks.findIndex(w => w.id === weekId));
  const W = C.weeks[weekIdx];
  let activeStage = params.get('stage') || 'play';

  document.title = 'Week ' + W.num + ': ' + W.title + ' | Game Theory';

  // Topbar quick week links
  document.getElementById('weekNavPills').innerHTML = C.weeks.map(w =>
    '<a class="nav-link ' + (w.id === W.id ? 'active' : '') + '" href="week.html?w=' + w.id + '">W' + w.num + '</a>'
  ).join('');

  const stages = [
    { key: 'play', label: '1. Play (Game)' },
    { key: 'reflect', label: '2. Reflect' },
    { key: 'learn', label: '3. Learn' },
    { key: 'practice', label: '4. Practice & Quiz' },
    { key: 'discuss', label: '5. Discuss & Fun' }
  ];

  function renderHeader() {
    const s = GTStore.load();
    const done = ['play','reflect','learn','practice','discuss'].filter(k => s.completedStages[W.id + ':' + k]).length;
    document.getElementById('lessonHeader').innerHTML =
      '<div class="flex justify-between items-center flex-wrap gap-1">'
      + '<div>'
      + '<span class="week-num">Week ' + W.num + ' · ' + GTGame.esc(W.majorTopic) + '</span>'
      + '<h1 style="margin:0.35rem 0 0.25rem;font-size:1.5rem;color:var(--primary);">' + GTGame.esc(W.title) + '</h1>'
      + '<p class="muted" style="margin:0;">' + GTGame.esc(W.aim) + '</p>'
      + '<div class="chip-row">'
      + '<span class="chip chip-accent">Study time: ' + W.totalMinutes + ' min</span>'
      + '<span class="chip">CLOs: ' + W.clos.join(', ') + '</span>'
      + '<span class="chip ' + (done===5?'chip-success':'') + '">' + done + '/5 core stages done</span>'
      + '</div></div>'
      + '<div class="flex flex-wrap gap-1">'
      + '<a class="btn btn-outline btn-sm" href="' + W.pdf + '" target="_blank">Download Low-Data PDF</a>'
      + '</div></div>';
  }

  function renderStageTabs() {
    const s = GTStore.load();
    document.getElementById('stageTabs').innerHTML = stages.map(st =>
      '<button class="stage-btn ' + (activeStage === st.key ? 'active' : '') + ' ' + (s.completedStages[W.id+':'+st.key] ? 'done' : '') + '" data-stage="' + st.key + '">'
      + '<span class="dot"></span>' + st.label + '</button>'
    ).join('');
    document.querySelectorAll('[data-stage]').forEach(btn => btn.addEventListener('click', () => {
      activeStage = btn.getAttribute('data-stage');
      renderStageTabs();
      renderStageBody();
    }));
  }

  function renderQuizWidget(quizKey) {
    const qz = Q[quizKey];
    if (!qz) return '';
    const state = GTStore.load();
    const rec = state.quizScores[quizKey];
    let h = '<div class="card mt-2" id="qz-' + quizKey + '">'
      + '<div class="flex justify-between items-center flex-wrap gap-1">'
      + '<h3 style="margin:0;color:var(--primary);">' + GTGame.esc(qz.title) + '</h3>'
      + '<span class="chip">' + qz.questions.length + ' Qs · ' + qz.timeLimitMin + ' min' + (qz.retakes ? ' · 2 attempts max' : ' · 1 attempt') + '</span>'
      + '</div>';
    if (rec) h += '<p class="small" style="color:var(--success);font-weight:600;">Best recorded score: ' + rec.best + ' / ' + rec.total + ' (Attempts: ' + rec.attempts + ')</p>';
    qz.questions.forEach((item, idx) => {
      h += '<div class="quiz-q"><p style="margin:0 0 0.35rem;font-weight:600;">' + (idx+1) + '. ' + GTGame.esc(item.q) + '</p>'
        + item.opts.map((o, oi) =>
          '<label class="quiz-opt"><input type="radio" name="' + quizKey + '_q' + idx + '" value="' + oi + '"> <span>' + GTGame.esc(o) + '</span></label>'
        ).join('')
        + '<div id="' + quizKey + '_fb' + idx + '"></div></div>';
    });
    h += '<button class="btn btn-primary" data-submit-quiz="' + quizKey + '">Submit Quiz &amp; Get Instant Feedback</button>'
      + '<div id="' + quizKey + '_sum" class="mt-1"></div></div>';
    return h;
  }

  function bindQuizButtons() {
    document.querySelectorAll('[data-submit-quiz]').forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-submit-quiz');
        const qz = Q[key];
        let score = 0;
        qz.questions.forEach((item, idx) => {
          const sel = document.querySelector('input[name="' + key + '_q' + idx + '"]:checked');
          const ok = sel && Number(sel.value) === item.ans;
          if (ok) score++;
          const fb = document.getElementById(key + '_fb' + idx);
          fb.className = 'quiz-feedback ' + (ok ? 'ok' : 'no');
          fb.innerHTML = '<strong>' + (ok ? 'Correct!' : 'Not quite.') + '</strong> ' + GTGame.esc(item.fb);
        });
        const s = GTStore.load();
        const prev = s.quizScores[key] || { best: 0, total: qz.questions.length, attempts: 0, history: [] };
        prev.attempts++;
        prev.history.push(score);
        prev.best = Math.max(prev.best, score);
        prev.total = qz.questions.length;
        s.quizScores[key] = prev;
        GTStore.save(s);
        GTStore.markStageDone(W.id, 'practice');
        document.getElementById(key + '_sum').innerHTML =
          '<div class="callout"><strong>Score: ' + score + ' / ' + qz.questions.length + '</strong> (Best saved: ' + prev.best + '/' + prev.total + ').</div>';
        GTStore.toast('Quiz saved: ' + score + '/' + qz.questions.length);
        renderHeader(); renderStageTabs();
      });
    });
  }

  function renderStageBody() {
    const state = GTStore.load();
    const body = document.getElementById('stageBody');

    if (activeStage === 'play') {
      let h = '<div class="card mb-2">'
        + '<div class="flex justify-between items-center flex-wrap gap-1 mb-1">'
        + '<div><h2 style="margin:0;color:var(--primary);">' + GTGame.esc(W.game.title) + '</h2>'
        + '<p class="muted small" style="margin:0;">' + GTGame.esc(W.game.desc) + ' (~' + W.game.time + ' min)</p></div>'
        + '<div class="flex gap-1">'
        + '<a class="btn btn-outline btn-sm" href="' + W.game.url + '" target="_blank">Open Fullscreen ↗</a>'
        + '<button class="btn btn-accent btn-sm" id="markDoneBtn">Mark Play Done ✓</button>'
        + '</div></div>'
        + '<iframe class="embed-frame" src="' + W.game.url + '" title="' + GTGame.esc(W.game.title) + '"></iframe></div>';

      if (W.secondaryGame) {
        h += '<div class="card mb-2">'
          + '<div class="flex justify-between items-center flex-wrap gap-1 mb-1">'
          + '<div><h3 style="margin:0;color:var(--primary);">Bonus Game: ' + GTGame.esc(W.secondaryGame.title) + '</h3>'
          + '<p class="muted small" style="margin:0;">' + GTGame.esc(W.secondaryGame.desc) + ' (~' + W.secondaryGame.time + ' min)</p></div>'
          + '<a class="btn btn-outline btn-sm" href="' + W.secondaryGame.url + '" target="_blank">Open Fullscreen ↗</a>'
          + '</div>'
          + '<iframe class="embed-frame" src="' + W.secondaryGame.url + '" title="' + GTGame.esc(W.secondaryGame.title) + '"></iframe></div>';
      }
      body.innerHTML = h;
      document.getElementById('markDoneBtn').addEventListener('click', () => {
        GTStore.markStageDone(W.id, 'play'); GTStore.toast('Play stage marked complete!'); renderHeader(); renderStageTabs();
      });
    }

    else if (activeStage === 'reflect') {
      let h = '<div class="card">'
        + '<h2 style="margin-top:0;color:var(--primary);">Guided Reflection (Kolb Reflective Observation)</h2>'
        + '<p class="muted">Pause for 2 minutes after playing and think through these prompts before reading the theory:</p>'
        + '<ol>' + W.reflectPrompts.map(p => '<li style="margin-bottom:0.45rem;">' + GTGame.esc(p) + '</li>').join('') + '</ol>';
      if (W.journal) {
        const jrec = state.journals[W.journal.id] || { text: '', submitted: false };
        h += '<div class="callout callout-primary mt-2"><strong>' + GTGame.esc(W.journal.title) + '</strong><br>' + GTGame.esc(W.journal.prompt) + '</div>'
          + '<div class="field mt-1"><label for="journalTxt">Your Private Reflective Journal (graded on SOLO rubric):</label>'
          + '<textarea id="journalTxt" placeholder="Write 150–200 words connecting your game experience to formal game theory...">' + GTGame.esc(jrec.text) + '</textarea>'
          + '<div class="flex justify-between small muted mt-1"><span id="jWords">0 words</span><span>Target: 150–200 words</span></div></div>'
          + '<button class="btn btn-primary" id="saveJournalBtn">Save &amp; Submit Journal</button>';
      } else {
        h += '<div class="field mt-2"><label for="quickRefl">Quick private note (optional):</label>'
          + '<textarea id="quickRefl" placeholder="Jot down what surprised you in the game..."></textarea></div>'
          + '<button class="btn btn-accent" id="markDoneBtn">Mark Reflection Done ✓</button>';
      }
      h += '</div>';
      body.innerHTML = h;
      if (W.journal) {
        const ta = document.getElementById('journalTxt');
        const upd = () => { const c = (ta.value.trim().match(/\S+/g)||[]).length; document.getElementById('jWords').textContent = c + ' words'; };
        ta.addEventListener('input', upd); upd();
        document.getElementById('saveJournalBtn').addEventListener('click', () => {
          const s = GTStore.load();
          s.journals[W.journal.id] = { text: ta.value, submitted: true, score: 85 };
          GTStore.save(s);
          GTStore.markStageDone(W.id, 'reflect');
          GTStore.toast('Journal saved & submitted!');
          renderHeader(); renderStageTabs();
        });
      } else {
        document.getElementById('markDoneBtn').addEventListener('click', () => {
          GTStore.markStageDone(W.id, 'reflect'); GTStore.toast('Reflect stage completed!'); renderHeader(); renderStageTabs();
        });
      }
    }

    else if (activeStage === 'learn') {
      body.innerHTML = '<div class="grid grid-2">'
        + '<div class="card">'
        + '<span class="chip chip-accent">Story-First Video (' + W.video.length + ')</span>'
        + '<h2 style="margin:0.4rem 0;color:var(--primary);">' + GTGame.esc(W.video.title) + '</h2>'
        + '<div class="callout callout-primary"><strong>Low-Bandwidth Video Placeholder (Moodle Embed Ready)</strong><br>' + GTGame.esc(W.video.transcriptSummary) + '</div>'
        + '<p class="small muted">Full narration script available in <code>docs/VIDEO_SCRIPTS.md</code>; printable summary &amp; transcript in the PDF below.</p>'
        + '<div class="flex flex-wrap gap-1 mt-1">'
        + '<a class="btn btn-primary btn-sm" href="' + W.pdf + '" target="_blank">Download Illustrated PDF + Transcript</a>'
        + '<button class="btn btn-accent btn-sm" id="markDoneBtn">Mark Learn Done ✓</button>'
        + '</div></div>'
        + '<div class="card">'
        + '<h3 style="margin-top:0;color:var(--primary);">Core Concepts Summary</h3>'
        + '<ul style="padding-left:1.2rem;">' + W.notes.map(n => '<li style="margin-bottom:0.65rem;">' + GTGame.esc(n) + '</li>').join('') + '</ul>'
        + '<div class="callout callout-gold small"><strong>Optional Live Drop-in:</strong> ' + GTGame.esc(W.dropIn) + '</div>'
        + '</div></div>'
        + '<div class="card mt-2"><h3 style="margin-top:0;color:var(--primary);">Week ' + W.num + ' Time Allocation (' + W.totalMinutes + ' min total)</h3>'
        + '<div class="table-wrap"><table class="data-table"><thead><tr><th>Stage</th><th>Activity</th><th>Time</th></tr></thead><tbody>'
        + W.timings.map(t => '<tr><td><strong>' + t[0] + '</strong></td><td>' + GTGame.esc(t[1]) + '</td><td>' + t[2] + ' min</td></tr>').join('')
        + '<tr style="background:var(--primary-soft);"><td><strong>Total</strong></td><td>Self-paced asynchronous workload</td><td><strong>' + W.totalMinutes + ' min</strong></td></tr>'
        + '</tbody></table></div></div>';
      document.getElementById('markDoneBtn').addEventListener('click', () => {
        GTStore.markStageDone(W.id, 'learn'); GTStore.toast('Learn stage completed!'); renderHeader(); renderStageTabs();
      });
    }

    else if (activeStage === 'practice') {
      let h = '<div class="card mb-2">'
        + '<div class="flex justify-between items-center flex-wrap gap-1 mb-1">'
        + '<div><h2 style="margin:0;color:var(--primary);">' + GTGame.esc(W.tool.title) + '</h2>'
        + '<p class="muted small" style="margin:0;">' + GTGame.esc(W.tool.desc) + '</p></div>'
        + '<a class="btn btn-outline btn-sm" href="' + W.tool.url + '" target="_blank">Open Fullscreen ↗</a>'
        + '</div>'
        + '<iframe class="embed-frame" style="min-height:480px;" src="' + W.tool.url + '" title="' + GTGame.esc(W.tool.title) + '"></iframe></div>';

      if (W.recapQuizId) h += renderQuizWidget(W.recapQuizId);
      if (W.diagnosticId) h += renderQuizWidget(W.diagnosticId);
      if (W.quizId) h += renderQuizWidget(W.quizId);
      if (W.midtestId) h += renderQuizWidget(W.midtestId);

      if (W.wikiTask) {
        h += '<div class="card mt-2"><h3 style="margin-top:0;color:var(--primary);">' + GTGame.esc(W.wikiTask.title) + '</h3>'
          + '<p class="muted small">' + GTGame.esc(W.wikiTask.prompt) + '</p>'
          + '<div class="field"><label>Strategy Name:</label><input id="wikiName" type="text" value="' + GTGame.esc(state.wiki.strategyName || '') + '" placeholder="e.g., Forgiving-TFT Shield"></div>'
          + '<div class="field"><label>One-Page Group Write-Up (Shared Wiki):</label><textarea id="wikiBody" placeholder="Compare tournament results and explain why your strategy succeeded or failed...">' + GTGame.esc(state.wiki.body || '') + '</textarea></div>'
          + '<button class="btn btn-primary" id="saveWikiBtn">Save Group Wiki Page</button></div>';
      }

      if (W.capstone) {
        const cap = state.capstone || {};
        h += '<div class="card mt-2"><h3 style="margin-top:0;color:var(--primary);">' + GTGame.esc(W.capstone.title) + '</h3>'
          + '<div class="field"><label>Choose Scenario:</label><select id="capScen">'
          + W.capstone.scenarios.map(sc => '<option value="' + sc[0] + '" ' + (cap.scenario===sc[0]?'selected':'') + '>' + GTGame.esc(sc[1]) + '</option>').join('')
          + '</select></div>'
          + '<div class="field"><label>Individual Recommendation (700–800 words, ≥3 course concepts + model limitations):</label>'
          + '<textarea id="capText" style="min-height:170px;" placeholder="1. Game framing · 2. Concepts applied · 3. Justified strategy · 4. What the model leaves out...">' + GTGame.esc(cap.text || '') + '</textarea>'
          + '<div class="small muted mt-1" id="capWords">0 words</div></div>'
          + '<label class="flex items-center gap-1 small mb-1"><input type="checkbox" id="capPeer" ' + (cap.peerChecked?'checked':'') + '> Completed peer review checklist on 1 classmate draft</label>'
          + '<button class="btn btn-primary" id="saveCapBtn">Submit Capstone Case Study</button></div>';
      }

      if (W.surveyId) {
        const sv = state.survey || { submitted: false, ratings: {}, comment: '' };
        h += '<div class="card mt-2"><h3 style="margin-top:0;color:var(--primary);">Post-Course Pilot Feedback Survey (Ungraded)</h3>'
          + '<p class="muted small">Captures engagement, usability, mobile/bandwidth friendliness, and enjoyment (ADDIE Evaluation).</p>'
          + ['Course was engaging & fun', 'HTML5 games helped intuition', 'Worked smoothly on phone/low data', 'Quizzes & feedback clarified concepts'].map((lbl, idx) =>
            '<div class="field"><label>' + lbl + ' (1–5):</label><select data-sv="' + idx + '">'
            + [5,4,3,2,1].map(v => '<option value="' + v + '" ' + (Number(sv.ratings[idx]||5)===v?'selected':'') + '>' + v + '</option>').join('') + '</select></div>'
          ).join('')
          + '<div class="field"><label>What should we improve next?</label><textarea id="svComment">' + GTGame.esc(sv.comment||'') + '</textarea></div>'
          + '<button class="btn btn-accent" id="saveSvBtn">Submit Feedback Survey</button>'
          + (sv.submitted ? '<span class="chip chip-success" style="margin-left:0.5rem;">✓ Submitted</span>' : '')
          + '</div>';
      }

      body.innerHTML = h;
      bindQuizButtons();

      const wb = document.getElementById('saveWikiBtn');
      if (wb) wb.addEventListener('click', () => {
        const s = GTStore.load();
        s.wiki = { groupName: 'Group 01', strategyName: document.getElementById('wikiName').value, body: document.getElementById('wikiBody').value, updatedAt: new Date().toISOString().slice(0,10) };
        GTStore.save(s); GTStore.markStageDone(W.id, 'practice'); GTStore.toast('Group Wiki page saved!'); renderHeader(); renderStageTabs();
      });
      const ct = document.getElementById('capText');
      if (ct) {
        const updC = () => { const c = (ct.value.trim().match(/\S+/g)||[]).length; document.getElementById('capWords').textContent = c + ' words (target: 700–800)'; };
        ct.addEventListener('input', updC); updC();
        document.getElementById('saveCapBtn').addEventListener('click', () => {
          const s = GTStore.load();
          s.capstone = { scenario: document.getElementById('capScen').value, text: ct.value, submitted: true, peerChecked: document.getElementById('capPeer').checked, score: 88 };
          GTStore.save(s); GTStore.markStageDone(W.id, 'practice'); GTStore.toast('Capstone submitted!'); renderHeader(); renderStageTabs();
        });
      }
      const svBtn = document.getElementById('saveSvBtn');
      if (svBtn) svBtn.addEventListener('click', () => {
        const s = GTStore.load();
        const ratings = {};
        document.querySelectorAll('[data-sv]').forEach(el => ratings[el.getAttribute('data-sv')] = Number(el.value));
        s.survey = { submitted: true, ratings, comment: document.getElementById('svComment').value };
        GTStore.save(s); GTStore.toast('Thank you — pilot survey saved!'); renderStageBody();
      });
    }

    else if (activeStage === 'discuss') {
      const posts = (state.forums[W.id] || []);
      let h = '<div class="grid grid-2">'
        + '<div class="card">'
        + '<h2 style="margin-top:0;color:var(--primary);">Weekly Discussion Forum</h2>'
        + '<div class="callout">' + GTGame.esc(W.forumPrompt) + '</div>'
        + '<div class="field mt-1"><label>Your post or peer reply:</label><textarea id="forumMsg" placeholder="Share your example or reply constructively to a classmate..."></textarea></div>'
        + '<button class="btn btn-primary" id="postForumBtn">Post to Week ' + W.num + ' Forum</button>'
        + '<div class="mt-2">' + (posts.length ? posts.map(p =>
          '<div style="border-top:1px solid var(--border);padding:0.65rem 0;"><strong>' + GTGame.esc(p.author) + '</strong> <span class="muted small">· ' + p.ts + '</span><p style="margin:0.25rem 0 0;">' + GTGame.esc(p.text) + '</p></div>'
        ).join('') : '<p class="muted small">No posts yet — start the discussion!</p>') + '</div></div>'
        + '<div class="card">'
        + '<span class="chip chip-gold">Enjoyment (Non-Learning) Activity</span>'
        + '<h3 style="margin:0.4rem 0;color:var(--primary);">' + GTGame.esc(W.enjoyment.title) + '</h3>';

      if (W.enjoyment.type === 'poll') {
        const picked = state.polls[W.enjoyment.id] || '';
        h += W.enjoyment.options.map(o =>
          '<label class="quiz-opt"><input type="radio" name="poll_' + W.enjoyment.id + '" value="' + GTGame.esc(o) + '" ' + (picked===o?'checked':'') + '> <span>' + GTGame.esc(o) + '</span></label>'
        ).join('') + '<button class="btn btn-gold btn-sm mt-1" id="votePollBtn">Cast Vote</button>';
        if (picked) h += '<p class="small mt-1" style="color:var(--success);font-weight:600;">Your vote: ' + GTGame.esc(picked) + '</p>';
      } else if (W.enjoyment.type === 'gallery') {
        h += '<p class="small muted">' + GTGame.esc(W.enjoyment.desc) + '</p>'
          + state.gallery.map(g => '<div style="padding:0.55rem;background:var(--bg);border-radius:8px;margin-bottom:0.45rem;"><strong>' + GTGame.esc(g.title) + '</strong> <span class="muted small">by ' + GTGame.esc(g.author) + '</span><div class="small">' + GTGame.esc(g.text) + '</div></div>').join('');
      } else {
        h += '<p class="small">' + GTGame.esc(W.enjoyment.desc) + '</p>';
      }
      h += '<div class="mt-2 pt-1" style="border-top:1px solid var(--border);">'
        + '<button class="btn btn-accent btn-sm" id="markDoneBtn">Mark Discuss Done ✓</button></div>'
        + '</div></div>';

      body.innerHTML = h;
      document.getElementById('postForumBtn').addEventListener('click', () => {
        const txt = document.getElementById('forumMsg').value.trim();
        if (!txt) return;
        const s = GTStore.load();
        s.forums[W.id] = s.forums[W.id] || [];
        s.forums[W.id].unshift({ author: s.studentName, role: 'Student', text: txt, ts: new Date().toISOString().slice(0,10) });
        GTStore.save(s); GTStore.markStageDone(W.id, 'discuss'); GTStore.toast('Forum post published!');
        renderHeader(); renderStageTabs(); renderStageBody();
      });
      const vb = document.getElementById('votePollBtn');
      if (vb) vb.addEventListener('click', () => {
        const sel = document.querySelector('input[name="poll_' + W.enjoyment.id + '"]:checked');
        if (!sel) return;
        const s = GTStore.load(); s.polls[W.enjoyment.id] = sel.value; GTStore.save(s);
        GTStore.toast('Vote recorded: ' + sel.value); renderStageBody();
      });
      document.getElementById('markDoneBtn').addEventListener('click', () => {
        GTStore.markStageDone(W.id, 'discuss'); GTStore.toast('Week ' + W.num + ' discussion completed!'); renderHeader(); renderStageTabs();
      });
    }
  }

  function renderPrevNext() {
    const prev = C.weeks[weekIdx - 1];
    const next = C.weeks[weekIdx + 1];
    document.getElementById('prevNextBar').innerHTML =
      (prev ? '<a class="btn btn-outline" href="week.html?w=' + prev.id + '">← Week ' + prev.num + '</a>' : '<a class="btn btn-outline" href="index.html">← Course Hub</a>')
      + (next ? '<a class="btn btn-primary" href="week.html?w=' + next.id + '">Week ' + next.num + ' →</a>' : '<a class="btn btn-gold" href="index.html">Finish &amp; View Gradebook →</a>');
  }

  window.onGTStateChange = () => { renderHeader(); renderStageTabs(); };
  renderHeader(); renderStageTabs(); renderStageBody(); renderPrevNext();
})();
