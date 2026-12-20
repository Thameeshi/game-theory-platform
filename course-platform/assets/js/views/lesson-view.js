/* View: Interactive 5-Stage Lesson Studio */
(function (global) {
  let activeStage = 'play';
  let lastWeekId = null;

  const STAGES = [
    { key: 'play', label: '1. Play' },
    { key: 'reflect', label: '2. Reflect' },
    { key: 'learn', label: '3. Learn' },
    { key: 'practice', label: '4. Practice & Quiz' },
    { key: 'discuss', label: '5. Discuss & Fun' }
  ];

  function renderQuizWidget(quizKey) {
    const Q = global.GT_QUIZZES;
    const qz = Q[quizKey];
    if (!qz) return '';
    const state = GTStore.load();
    const rec = state.quizScores[quizKey];
    let h = `<div class="glass-card mt-2" id="qz-${quizKey}">
      <div class="flex justify-between items-center flex-wrap gap-1 mb-1">
        <h3 style="margin:0;font-size:1.05rem;">${GTGame.esc(qz.title)}</h3>
        <span class="tag">${qz.questions.length} Qs · ${qz.timeLimitMin} min${qz.retakes ? ' · 2 attempts' : ' · 1 attempt'}</span>
      </div>`;
    if (rec) h += `<p class="small" style="color:var(--emerald);font-weight:700;margin:0 0 0.75rem;">Best score: ${rec.best} / ${rec.total} (Attempts: ${rec.attempts})</p>`;
    qz.questions.forEach((item, idx) => {
      h += `<div class="quiz-item">
        <p style="margin:0 0 0.35rem;font-weight:700;">${idx + 1}. ${GTGame.esc(item.q)}</p>
        ${item.opts.map((o, oi) => `<label class="quiz-opt"><input type="radio" name="${quizKey}_q${idx}" value="${oi}"> <span>${GTGame.esc(o)}</span></label>`).join('')}
        <div id="${quizKey}_fb${idx}"></div>
      </div>`;
    });
    h += `<button class="btn btn-brand" data-submit-quiz="${quizKey}">Submit Quiz &amp; Instant Feedback</button>
      <div id="${quizKey}_sum" class="mt-1"></div></div>`;
    return h;
  }

  function render(root, weekId) {
    const C = global.GT_COURSE;
    const Q = global.GT_QUIZZES;
    const idx = Math.max(0, C.weeks.findIndex(w => w.id === weekId));
    const W = C.weeks[idx];
    if (lastWeekId !== W.id) { activeStage = 'play'; lastWeekId = W.id; }
    const s = GTStore.load();
    const doneCount = STAGES.filter(st => s.completedStages[W.id + ':' + st.key]).length;
    const prev = C.weeks[idx - 1];
    const next = C.weeks[idx + 1];

    const stageContent = buildStageHTML(W, s);

    root.innerHTML = `
      <div class="lesson-hero">
        <img src="${GTStore.topicArt(W.num)}" alt="Week ${W.num} artwork">
        <div class="scrim"></div>
        <div class="lesson-hero-inner">
          <div>
            <div class="tag-row mb-1">
              <span class="tag teal" style="background:rgba(20,184,166,0.25);color:#5eead4;">Week ${W.num} · ${GTGame.esc(W.majorTopic)}</span>
              <span class="tag" style="background:rgba(255,255,255,0.12);color:#fff;">${W.totalMinutes} min</span>
              <span class="tag gold" style="background:rgba(245,158,11,0.25);color:#fde68a;">CLOs ${W.clos.join(', ')}</span>
            </div>
            <h1 style="margin:0 0 0.25rem;font-size:clamp(1.4rem,2.6vw,2rem);font-weight:900;">${GTGame.esc(W.title)}</h1>
            <p style="margin:0;color:#cbd5e1;font-size:0.92rem;max-width:65ch;">${GTGame.esc(W.aim)}</p>
          </div>
          <div class="flex gap-1 flex-wrap">
            <a class="btn btn-glass btn-sm" href="${W.pdf}" target="_blank">📄 Low-Data PDF</a>
            <button class="btn btn-gold btn-sm" data-go="#/path">All Weeks</button>
          </div>
        </div>
      </div>

      <div class="flex justify-between items-center flex-wrap gap-1 mb-1">
        <div class="stage-stepper">
          ${STAGES.map(st => {
            const d = !!s.completedStages[W.id + ':' + st.key];
            return `<button class="step-btn ${activeStage===st.key?'active':''} ${d?'done':''}" data-stage="${st.key}"><span class="step-dot"></span>${st.label}</button>`;
          }).join('')}
        </div>
        <span class="tag ${doneCount===5?'emerald':'teal'}">${doneCount} / 5 Core Stages Done</span>
      </div>

      <div id="lessonStagePanel">${stageContent}</div>

      <div class="flex justify-between items-center mt-2 pt-1" style="border-top:1px solid var(--border);padding-top:1rem;">
        ${prev ? `<button class="btn btn-surface btn-sm" data-go="#/week/${prev.id}">← Week ${prev.num}</button>` : `<button class="btn btn-surface btn-sm" data-go="#/">← Dashboard</button>`}
        ${next ? `<button class="btn btn-brand btn-sm" data-go="#/week/${next.id}">Week ${next.num} →</button>` : `<button class="btn btn-gold btn-sm" data-go="#/analytics">View Analytics &amp; Gradebook →</button>`}
      </div>
    `;

    root.querySelectorAll('[data-stage]').forEach(btn => btn.addEventListener('click', () => {
      activeStage = btn.getAttribute('data-stage');
      if (global.GTSfx) global.GTSfx.click();
      render(root, W.id);
    }));

    bindStageHandlers(root, W, Q);
  }

  function buildStageHTML(W, s) {
    if (activeStage === 'play') {
      return `
        <div class="glass-card mb-2">
          <div class="flex justify-between items-center flex-wrap gap-1 mb-1">
            <div>
              <h2 style="margin:0;font-size:1.15rem;">🎮 ${GTGame.esc(W.game.title)}</h2>
              <p class="small muted" style="margin:0;">${GTGame.esc(W.game.desc)} (~${W.game.time} min)</p>
            </div>
            <div class="flex gap-1">
              <button class="btn btn-surface btn-sm" data-launch="${W.game.url}" data-title="${GTGame.esc(W.game.title)}">Theatre Mode ⛶</button>
              <button class="btn btn-brand btn-sm" id="markDoneBtn">Mark Play Done ✓</button>
            </div>
          </div>
          <div class="studio-frame-wrap"><iframe class="studio-frame" src="${W.game.url}" title="${GTGame.esc(W.game.title)}"></iframe></div>
        </div>
        ${W.secondaryGame ? `
          <div class="glass-card">
            <div class="flex justify-between items-center flex-wrap gap-1 mb-1">
              <div>
                <h3 style="margin:0;">Bonus Game: ${GTGame.esc(W.secondaryGame.title)}</h3>
                <p class="small muted" style="margin:0;">${GTGame.esc(W.secondaryGame.desc)}</p>
              </div>
              <button class="btn btn-surface btn-sm" data-launch="${W.secondaryGame.url}" data-title="${GTGame.esc(W.secondaryGame.title)}">Theatre Mode ⛶</button>
            </div>
            <div class="studio-frame-wrap"><iframe class="studio-frame" src="${W.secondaryGame.url}" title="${GTGame.esc(W.secondaryGame.title)}"></iframe></div>
          </div>` : ''}`;
    }

    if (activeStage === 'reflect') {
      const jrec = W.journal ? (s.journals[W.journal.id] || { text: '' }) : null;
      return `
        <div class="glass-card">
          <h2 style="margin-top:0;font-size:1.2rem;">🪞 Guided Reflection (Kolb Reflective Observation)</h2>
          <p class="muted small">Pause after playing and connect your intuition before meeting formal definitions.</p>
          <ul style="padding-left:1.25rem;line-height:1.7;">
            ${W.reflectPrompts.map(p => `<li style="margin-bottom:0.45rem;">${GTGame.esc(p)}</li>`).join('')}
          </ul>
          ${W.journal ? `
            <div style="padding:0.9rem 1rem;border-radius:12px;background:var(--brand-soft);border-left:4px solid var(--brand);margin:1rem 0;">
              <strong>${GTGame.esc(W.journal.title)}</strong><br><span class="small">${GTGame.esc(W.journal.prompt)}</span>
            </div>
            <div class="field">
              <label for="journalTxt">Private Reflective Journal (SOLO Rubric Graded)</label>
              <textarea id="journalTxt" class="input" placeholder="Write 150–200 words connecting your gameplay to game theory...">${GTGame.esc(jrec.text)}</textarea>
              <div class="flex justify-between small muted mt-1"><span id="jWords">0 words</span><span>Target: 150–200 words</span></div>
            </div>
            <button class="btn btn-brand" id="saveJournalBtn">Save &amp; Submit Journal (+150 XP)</button>
          ` : `
            <div class="field mt-2">
              <label>Quick reflection scratchpad (private)</label>
              <textarea class="input" placeholder="What surprised you most about the outcome?"></textarea>
            </div>
            <button class="btn btn-brand" id="markDoneBtn">Mark Reflect Done ✓</button>
          `}
        </div>`;
    }

    if (activeStage === 'learn') {
      return `
        <div class="grid g-2 mb-2">
          <div class="glass-card">
            <span class="tag teal">🎬 Story-First Video (${W.video.length})</span>
            <h2 style="margin:0.55rem 0 0.45rem;font-size:1.18rem;">${GTGame.esc(W.video.title)}</h2>
            <div style="padding:0.95rem;border-radius:12px;background:var(--bg-1);border:1px solid var(--border);margin:0.65rem 0;">
              <div class="small" style="font-weight:700;color:var(--brand);margin-bottom:0.3rem;">Transcript Summary (Low-Bandwidth Mode)</div>
              <p class="small" style="margin:0;color:var(--text-1);">${GTGame.esc(W.video.transcriptSummary)}</p>
            </div>
            <div class="flex flex-wrap gap-1 mt-1">
              <a class="btn btn-gold btn-sm" href="${W.pdf}" target="_blank">📄 Download PDF Pack</a>
              <button class="btn btn-brand btn-sm" id="markDoneBtn">Mark Learn Done ✓</button>
            </div>
          </div>
          <div class="glass-card">
            <h3 style="margin-top:0;">Core Concepts Cheat-Sheet</h3>
            <ul style="padding-left:1.2rem;margin:0;">
              ${W.notes.map(n => `<li style="margin-bottom:0.68rem;font-size:0.92rem;">${GTGame.esc(n)}</li>`).join('')}
            </ul>
            <div style="margin-top:0.85rem;padding:0.75rem 0.9rem;border-radius:10px;background:var(--gold-soft);color:var(--gold);font-size:0.84rem;font-weight:600;">
              Live Drop-in: ${GTGame.esc(W.dropIn)}
            </div>
          </div>
        </div>
        <div class="glass-card">
          <h3 style="margin-top:0;">Lesson Time Allocation (${W.totalMinutes} min Total)</h3>
          <div class="table-wrap"><table class="data-table">
            <thead><tr><th>Stage</th><th>Activity</th><th>Time</th></tr></thead>
            <tbody>
              ${W.timings.map(t => `<tr><td><strong>${t[0]}</strong></td><td>${GTGame.esc(t[1])}</td><td>${t[2]} min</td></tr>`).join('')}
            </tbody>
          </table></div>
        </div>`;
    }

    if (activeStage === 'practice') {
      return `
        <div class="glass-card mb-2">
          <div class="flex justify-between items-center flex-wrap gap-1 mb-1">
            <div>
              <h2 style="margin:0;font-size:1.15rem;">🧪 ${GTGame.esc(W.tool.title)}</h2>
              <p class="small muted" style="margin:0;">${GTGame.esc(W.tool.desc)}</p>
            </div>
            <button class="btn btn-surface btn-sm" data-launch="${W.tool.url}" data-title="${GTGame.esc(W.tool.title)}">Theatre Mode ⛶</button>
          </div>
          <div class="studio-frame-wrap"><iframe class="studio-frame" style="height:520px;" src="${W.tool.url}" title="${GTGame.esc(W.tool.title)}"></iframe></div>
        </div>
        ${W.recapQuizId ? renderQuizWidget(W.recapQuizId) : ''}
        ${W.diagnosticId ? renderQuizWidget(W.diagnosticId) : ''}
        ${W.quizId ? renderQuizWidget(W.quizId) : ''}
        ${W.midtestId ? renderQuizWidget(W.midtestId) : ''}
        ${W.wikiTask ? `
          <div class="glass-card mt-2">
            <h3 style="margin-top:0;">👥 ${GTGame.esc(W.wikiTask.title)}</h3>
            <p class="small muted">${GTGame.esc(W.wikiTask.prompt)}</p>
            <div class="field"><label>Strategy Name</label><input id="wikiName" class="input" value="${GTGame.esc(s.wiki.strategyName||'')}" placeholder="e.g., Forgiving-TFT Shield"></div>
            <div class="field"><label>One-Page Group Write-Up (Shared Wiki)</label><textarea id="wikiBody" class="input">${GTGame.esc(s.wiki.body||'')}</textarea></div>
            <button class="btn btn-brand" id="saveWikiBtn">Save Group Wiki Page</button>
          </div>` : ''}
        ${W.capstone ? `
          <div class="glass-card mt-2">
            <h3 style="margin-top:0;">🎓 ${GTGame.esc(W.capstone.title)}</h3>
            <div class="field"><label>Choose Scenario</label>
              <select id="capScen" class="input">${W.capstone.scenarios.map(sc => `<option value="${sc[0]}" ${s.capstone.scenario===sc[0]?'selected':''}>${GTGame.esc(sc[1])}</option>`).join('')}</select>
            </div>
            <div class="field"><label>Recommendation (700–800 words, ≥3 concepts + limitations)</label>
              <textarea id="capText" class="input" style="min-height:165px;">${GTGame.esc(s.capstone.text||'')}</textarea>
              <div class="small muted mt-1" id="capWords">0 words</div>
            </div>
            <label class="flex items-center gap-1 small mb-1"><input type="checkbox" id="capPeer" ${s.capstone.peerChecked?'checked':''}> Completed peer review checklist on 1 classmate draft</label>
            <button class="btn btn-gold" id="saveCapBtn">Submit Capstone (+300 XP)</button>
          </div>` : ''}
        ${W.surveyId ? `
          <div class="glass-card mt-2">
            <h3 style="margin-top:0;">📋 Post-Course Pilot Survey (Ungraded)</h3>
            ${['Games helped intuition before formulas', 'Play-Reflect-Learn-Practice-Discuss felt engaging', 'Worked smoothly on phone/low data', 'Instant quiz feedback clarified concepts'].map((lbl, i) => `
              <div class="field"><label>${lbl} (1–5)</label><select class="input" data-sv="${i}">${[5,4,3,2,1].map(v => `<option value="${v}" ${Number(s.survey.ratings[i]||5)===v?'selected':''}>${v}</option>`).join('')}</select></div>`).join('')}
            <div class="field"><label>What should we improve next?</label><textarea id="svComment" class="input">${GTGame.esc(s.survey.comment||'')}</textarea></div>
            <button class="btn btn-brand" id="saveSvBtn">Submit Survey</button>
          </div>` : ''}`;
    }

    const posts = s.forums[W.id] || [];
    const e = W.enjoyment;
    return `
      <div class="grid g-2">
        <div class="glass-card">
          <h2 style="margin-top:0;font-size:1.18rem;">💬 Weekly Discussion Forum</h2>
          <div style="padding:0.8rem 0.95rem;border-radius:12px;background:var(--brand-soft);border-left:4px solid var(--brand);font-size:0.88rem;margin-bottom:0.85rem;">
            ${GTGame.esc(W.forumPrompt)}
          </div>
          <div class="field"><textarea id="forumMsg" class="input" placeholder="Share your idea or reply to a classmate..."></textarea></div>
          <button class="btn btn-brand btn-sm" id="postForumBtn">Post to Forum</button>
          <div class="mt-2">
            ${posts.length ? posts.map(p => `<div style="padding:0.65rem 0;border-top:1px solid var(--border);"><strong>${GTGame.esc(p.author)}</strong> <span class="small muted">· ${p.ts}</span><p class="small" style="margin:0.2rem 0 0;">${GTGame.esc(p.text)}</p></div>`).join('') : '<p class="small muted">Be the first to post this week!</p>'}
          </div>
        </div>
        <div class="glass-card">
          <span class="tag gold">🎉 Enjoyment Activity</span>
          <h3 style="margin:0.5rem 0 0.45rem;">${GTGame.esc(e.title)}</h3>
          ${e.type === 'poll' ? `
            ${e.options.map(o => `<label class="quiz-opt"><input type="radio" name="poll_${e.id}" value="${GTGame.esc(o)}" ${s.polls[e.id]===o?'checked':''}> <span>${GTGame.esc(o)}</span></label>`).join('')}
            <button class="btn btn-gold btn-sm mt-1" id="votePollBtn">Cast Vote</button>
            ${s.polls[e.id] ? `<p class="small mt-1" style="color:var(--emerald);font-weight:700;">✓ Voted: ${GTGame.esc(s.polls[e.id])}</p>` : ''}
          ` : e.type === 'gallery' ? `
            <p class="small muted">${GTGame.esc(e.desc)}</p>
            ${s.gallery.map(g => `<div style="padding:0.65rem;border-radius:10px;background:var(--bg-1);border:1px solid var(--border);margin-bottom:0.5rem;"><strong>${GTGame.esc(g.title)}</strong> <span class="small muted">by ${GTGame.esc(g.author)}</span><div class="small">${GTGame.esc(g.text)}</div></div>`).join('')}
          ` : `<p class="small muted">${GTGame.esc(e.desc)}</p>`}
          <div style="margin-top:1.1rem;padding-top:0.85rem;border-top:1px solid var(--border);">
            <button class="btn btn-brand btn-sm" id="markDoneBtn">Mark Discuss Done ✓</button>
          </div>
        </div>
      </div>`;
  }

  function bindStageHandlers(root, W, Q) {
    const md = root.querySelector('#markDoneBtn');
    if (md) md.addEventListener('click', () => {
      GTStore.markStageDone(W.id, activeStage);
      GTStore.toast('Stage complete! +50 XP', false);
      render(root, W.id);
      if (global.GTApp) global.GTApp.refreshHUD();
    });

    const jt = root.querySelector('#journalTxt');
    if (jt) {
      const upd = () => { root.querySelector('#jWords').textContent = (jt.value.trim().match(/\S+/g) || []).length + ' words'; };
      jt.addEventListener('input', upd); upd();
      root.querySelector('#saveJournalBtn').addEventListener('click', () => {
        const s = GTStore.load();
        s.journals[W.journal.id] = { text: jt.value, submitted: true, score: 86 };
        GTStore.save(s); GTStore.markStageDone(W.id, 'reflect');
        GTStore.toast('Journal submitted! +150 XP', true);
        if (global.GTSfx) global.GTSfx.win();
        render(root, W.id);
        if (global.GTApp) global.GTApp.refreshHUD();
      });
    }

    root.querySelectorAll('[data-submit-quiz]').forEach(btn => btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-submit-quiz');
      const qz = Q[key];
      let score = 0;
      qz.questions.forEach((it, i) => {
        const sel = root.querySelector(`input[name="${key}_q${i}"]:checked`);
        const ok = sel && Number(sel.value) === it.ans;
        if (ok) score++;
        const fb = root.querySelector(`#${key}_fb${i}`);
        fb.className = 'quiz-fb ' + (ok ? 'ok' : 'no');
        fb.textContent = (ok ? '✓ ' : '✗ ') + it.fb;
      });
      const s = GTStore.load();
      const prev = s.quizScores[key] || { best: 0, total: qz.questions.length, attempts: 0, history: [] };
      prev.attempts++; prev.history.push(score); prev.best = Math.max(prev.best, score); prev.total = qz.questions.length;
      s.quizScores[key] = prev; GTStore.save(s); GTStore.markStageDone(W.id, 'practice');
      root.querySelector(`#${key}_sum`).innerHTML = `<div class="quiz-fb ok">Score: ${score} / ${qz.questions.length} (Best saved: ${prev.best}/${prev.total})</div>`;
      if (score / qz.questions.length >= 0.7) { if (global.GTSfx) global.GTSfx.win(); GTStore.toast(`Awesome! ${score}/${qz.questions.length}`, true); }
      else { if (global.GTSfx) global.GTSfx.ok(); GTStore.toast(`Saved: ${score}/${qz.questions.length}`, false); }
      if (global.GTApp) global.GTApp.refreshHUD();
    }));

    const wb = root.querySelector('#saveWikiBtn');
    if (wb) wb.addEventListener('click', () => {
      const s = GTStore.load();
      s.wiki = { groupName: 'Group 01', strategyName: root.querySelector('#wikiName').value, body: root.querySelector('#wikiBody').value, updatedAt: new Date().toISOString().slice(0,10) };
      GTStore.save(s); GTStore.markStageDone(W.id, 'practice');
      GTStore.toast('Group Wiki saved!', true);
      if (global.GTApp) global.GTApp.refreshHUD();
    });

    const ct = root.querySelector('#capText');
    if (ct) {
      const upd = () => { root.querySelector('#capWords').textContent = (ct.value.trim().match(/\S+/g) || []).length + ' words (target: 700–800)'; };
      ct.addEventListener('input', upd); upd();
      root.querySelector('#saveCapBtn').addEventListener('click', () => {
        const s = GTStore.load();
        s.capstone = { scenario: root.querySelector('#capScen').value, text: ct.value, submitted: true, peerChecked: root.querySelector('#capPeer').checked, score: 88 };
        GTStore.save(s); GTStore.markStageDone(W.id, 'practice');
        GTStore.toast('Capstone Submitted! +300 XP', true);
        if (global.GTSfx) global.GTSfx.win();
        if (global.GTApp) global.GTApp.refreshHUD();
      });
    }

    const svb = root.querySelector('#saveSvBtn');
    if (svb) svb.addEventListener('click', () => {
      const s = GTStore.load();
      const ratings = {};
      root.querySelectorAll('[data-sv]').forEach(el => ratings[el.getAttribute('data-sv')] = Number(el.value));
      s.survey = { submitted: true, ratings, comment: root.querySelector('#svComment').value };
      GTStore.save(s); GTStore.toast('Survey submitted! Thank you.', true);
    });

    const fp = root.querySelector('#postForumBtn');
    if (fp) fp.addEventListener('click', () => {
      const txt = root.querySelector('#forumMsg').value.trim();
      if (!txt) return;
      const s = GTStore.load();
      s.forums[W.id] = s.forums[W.id] || [];
      s.forums[W.id].unshift({ author: s.studentName, text: txt, ts: new Date().toISOString().slice(0,10) });
      GTStore.save(s); GTStore.markStageDone(W.id, 'discuss');
      GTStore.toast('Posted to Week ' + W.num + ' forum! +50 XP');
      render(root, W.id);
      if (global.GTApp) global.GTApp.refreshHUD();
    });

    const vp = root.querySelector('#votePollBtn');
    if (vp) vp.addEventListener('click', () => {
      const sel = root.querySelector(`input[name="poll_${W.enjoyment.id}"]:checked`);
      if (!sel) return;
      const s = GTStore.load(); s.polls[W.enjoyment.id] = sel.value; GTStore.save(s);
      GTStore.toast('Vote saved!');
      render(root, W.id);
    });
  }

  global.GTViews = global.GTViews || {};
  global.GTViews.week = render;
})(window);
