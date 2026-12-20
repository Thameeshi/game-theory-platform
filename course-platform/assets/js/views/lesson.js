/* View: Colour-Coded 5-Step Lesson Studio (/lessons/1 .. /lessons/8) */
(function (g) {
  let activeStep = 'play';
  let lastWeekId = null;
  let activeQuizKey = null;
  const quizPicks = {};
  const quizGraded = {};

  function renderLesson(root, user, weekArg) {
    const U = g.GTUI, S = g.GTStore, C = g.GT_COURSE;
    const idx = Math.max(0, C.weeks.findIndex(w => w.id === weekArg || String(w.num) === String(weekArg)));
    const W = C.weeks[idx];
    const pub = S.load().publishedWeeks[W.id] !== false;

    if (!pub && user.role === 'student') {
      root.innerHTML = `<div class="card" style="text-align:center;padding:3rem 1.5rem">
        ${U.empty('🔒', 'Week ' + W.num + ' is locked', 'Your instructor hasn’t published this week yet.')}
        <button class="btn mt" data-go="/weeks">← Back to Weeks</button>
      </div>`;
      return;
    }

    if (lastWeekId !== W.id) { activeStep = 'play'; activeQuizKey = null; lastWeekId = W.id; }
    const p = S.progressOf(user.username);
    const isStudent = user.role === 'student';
    const stepMeta = U.STEPS.find(s => s.key === activeStep) || U.STEPS[0];
    const visible = S.visibleWeeks(user);
    const vIdx = visible.findIndex(x => x.id === W.id);
    const prevW = visible[vIdx - 1];
    const nextW = visible[vIdx + 1];

    root.innerHTML = `
      <section class="lesson-banner">
        <img src="${U.prefix()}${S.topicArt(W.num)}" alt="Week ${W.num}">
        <div class="lb-inner">
          <button class="back-btn" data-go="/weeks">← Back to Weeks</button><br>
          <span class="eyebrow light">Week ${W.num} of 8 · ${W.totalMinutes} min</span>
          <h1>${U.esc(W.title)}</h1>
          <p>${U.esc(W.aim)}</p>
        </div>
      </section>

      ${!isStudent ? `<div class="preview-bar">${U.icon('shield', 20)} Preview mode (${g.GTAuth.ROLES[user.role].label}) — changes here won’t count as student progress.</div>` : ''}

      <div class="step-tabs">
        ${U.STEPS.map((st, i) => {
          const done = isStudent && !!p.completedStages[W.id + ':' + st.key];
          return `<button class="step-tab ${activeStep === st.key ? 'active' : ''} ${done ? 'done' : ''}" data-step="${st.key}" style="--sc:${st.color};--ss:${st.soft}">
            <span class="st-icon">${done ? '✓' : st.emoji}</span>
            <span class="st-text"><small>Step ${i + 1}</small><b>${st.label}</b></span>
          </button>`;
        }).join('')}
      </div>

      <div class="step-panel" id="stepPanel" style="--sc:${stepMeta.color};--ss:${stepMeta.soft}">
        ${buildStep(W, user, p, isStudent)}
      </div>

      <div class="lesson-nav">
        ${prevW ? `<button class="btn btn-ghost" data-go="/lessons/${prevW.num}">← Week ${prevW.num}</button>` : `<button class="btn btn-ghost" data-go="/weeks">← All Weeks</button>`}
        ${nextW ? `<button class="btn" data-go="/lessons/${nextW.num}">Next: Week ${nextW.num} →</button>` : isStudent ? `<button class="btn" data-go="/progress">View My Progress →</button>` : '<span></span>'}
      </div>`;

    root.querySelectorAll('[data-step]').forEach(btn => {
      btn.addEventListener('click', () => {
        activeStep = btn.getAttribute('data-step');
        if (g.GTSfx) g.GTSfx.click();
        renderLesson(root, user, W.num);
      });
    });

    bindStep(root, W, user, isStudent);
  }

  function doneFooter(W, p, isStudent, stepKey, nextLabel) {
    if (!isStudent) return '';
    const done = !!p.completedStages[W.id + ':' + stepKey];
    return `<div class="done-row">
      ${done
        ? `<span class="done-chip">✓ Step Complete</span>`
        : `<button class="btn btn-step" id="completeStepBtn">Mark Step Complete ${nextLabel ? '→ ' + nextLabel : '✓'}</button>`}
    </div>`;
  }

  function buildWorkBox(key, title, prompt, p, isStudent, placeholder, extraHTML) {
    const it = g.GTStore.workItem(p, key);
    const chip = !it || !it.submitted
      ? '<span class="chip chip-gray">Not submitted</span>'
      : typeof it.score === 'number'
        ? `<span class="chip chip-green">Graded: ${it.score}/100</span>`
        : '<span class="chip chip-amber">Submitted · Waiting for grade</span>';
    return `<div class="write-box">
      <div class="wb-head"><b>${g.GTUI.esc(title)}</b>${chip}</div>
      <p class="muted" style="margin:0 0 1rem">${g.GTUI.esc(prompt)}</p>
      ${extraHTML || ''}
      <textarea class="input" id="workTxt" placeholder="${g.GTUI.esc(placeholder)}" ${isStudent ? '' : 'disabled'}>${g.GTUI.esc(it ? it.text : '')}</textarea>
      <div class="wb-foot">
        <span class="muted" id="workCount">0 words</span>
        ${isStudent ? `<button class="btn btn-step" id="saveWorkBtn" data-wk="${key}">${it && it.submitted ? 'Update Submission' : 'Submit Work'}</button>` : '<span class="muted">Student submission area</span>'}
      </div>
    </div>`;
  }

  function buildQuizBox(W, p, isStudent) {
    const U = g.GTUI, Q = g.GT_QUIZZES;
    const keys = [W.recapQuizId, W.diagnosticId, W.quizId, W.midtestId].filter(k => k && Q[k]);
    if (!keys.length) return '';
    if (!activeQuizKey || !keys.includes(activeQuizKey)) activeQuizKey = keys[0];
    const qz = Q[activeQuizKey];
    const picks = quizPicks[activeQuizKey] || {};
    const graded = !!quizGraded[activeQuizKey];
    const rec = (p.quizScores || {})[activeQuizKey];
    let score = 0;
    if (graded) qz.questions.forEach((it, i) => { if (picks[i] === it.ans) score++; });

    return `<div class="quiz-box">
      <div class="qb-head">
        <div>
          <h3>${U.esc(qz.title)}</h3>
          ${rec ? `<span class="chip chip-green" style="margin-top:.35rem">Best score: ${rec.best}/${rec.total}</span>` : ''}
        </div>
        ${keys.length > 1 ? `<div class="seg">${keys.map(k => `<button class="seg-btn ${k === activeQuizKey ? 'on' : ''}" data-qtab="${k}">${U.esc(Q[k].title.split(':')[0].split('(')[0].trim())}</button>`).join('')}</div>` : ''}
      </div>

      ${qz.questions.map((it, i) => {
        const chosen = picks[i];
        return `<div class="q">
          <div class="q-text"><span>${i + 1}.</span><div>${U.esc(it.q)}</div></div>
          <div class="opts">
            ${it.opts.map((o, oi) => {
              let cls = 'opt';
              if (graded) {
                if (oi === it.ans) cls += ' right';
                else if (chosen === oi) cls += ' wrong';
              } else if (chosen === oi) cls += ' sel';
              return `<button type="button" class="${cls}" data-qi="${i}" data-oi="${oi}" ${graded ? 'disabled' : ''}>${U.esc(o)}</button>`;
            }).join('')}
          </div>
          ${graded ? `<div class="q-fb ${chosen === it.ans ? 'ok' : 'no'}">${chosen === it.ans ? '✓ ' : '✗ '}${U.esc(it.fb)}</div>` : ''}
        </div>`;
      }).join('')}

      <div class="qb-foot">
        ${graded
          ? `<div class="score-big" style="color:${score / qz.questions.length >= 0.6 ? '#16a34a' : '#d97706'}">Score: ${score} / ${qz.questions.length}</div>
             <button class="btn btn-ghost" id="retryQuizBtn">Try Again</button>`
          : `<span class="muted">${Object.keys(picks).length} of ${qz.questions.length} answered</span>
             <button class="btn btn-step" id="submitQuizBtn">Check Answers</button>`}
      </div>
    </div>`;
  }

  function buildStep(W, user, p, isStudent) {
    const U = g.GTUI;
    if (activeStep === 'play') {
      return `
        <div class="panel-head">
          <div><h2>🎮 ${U.esc(W.game.title)}</h2><p>${U.esc(W.game.desc)}</p></div>
          <a class="btn btn-ghost btn-sm" href="${U.gameHref(W.game.url)}">${U.icon('external', 16)} Fullscreen</a>
        </div>
        <div class="frame"><iframe src="${U.prefix()}${W.game.url}" title="${U.esc(W.game.title)}"></iframe></div>
        ${W.secondaryGame ? `
          <div class="panel-head mt">
            <div><h3>Bonus: ${U.esc(W.secondaryGame.title)}</h3><p>${U.esc(W.secondaryGame.desc)}</p></div>
            <a class="btn btn-ghost btn-sm" href="${U.gameHref(W.secondaryGame.url)}">${U.icon('external', 16)} Fullscreen</a>
          </div>
          <div class="frame"><iframe src="${U.prefix()}${W.secondaryGame.url}" title="${U.esc(W.secondaryGame.title)}"></iframe></div>` : ''}
        ${doneFooter(W, p, isStudent, 'play', 'Reflect')}`;
    }

    if (activeStep === 'reflect') {
      return `
        <div class="panel-head">
          <div><h2>💭 Think About What Happened</h2><p>Pause for a minute and connect your play to the big idea.</p></div>
        </div>
        <div class="tile-list">
          ${W.reflectPrompts.map((pr, i) => `<div class="tile"><span>${i + 1}</span><p>${U.esc(pr)}</p></div>`).join('')}
        </div>
        ${W.journal ? buildWorkBox(W.journal.id, 'Graded Journal (150–200 words)', W.journal.prompt, p, isStudent, 'Write your reflection here…') : ''}
        ${doneFooter(W, p, isStudent, 'reflect', 'Learn')}`;
    }

    if (activeStep === 'learn') {
      return `
        <div class="panel-head">
          <div><h2>📘 ${U.esc(W.video.title)}</h2><p>Read the short summary or open the printable PDF.</p></div>
          <a class="btn btn-step btn-sm" href="${U.prefix()}${W.pdf}" target="_blank">${U.icon('download', 16)} Download PDF</a>
        </div>
        <div class="summary">${U.esc(W.video.transcriptSummary)}</div>
        <div class="tile-list">
          ${W.notes.map((n, i) => `<div class="tile"><span>${i + 1}</span><p>${U.esc(n)}</p></div>`).join('')}
        </div>
        ${doneFooter(W, p, isStudent, 'learn', 'Practice')}`;
    }

    if (activeStep === 'practice') {
      const capSelect = W.capstone ? `<select class="input" id="capScen" style="margin-bottom:.85rem" ${isStudent ? '' : 'disabled'}>${W.capstone.scenarios.map(([k, lbl]) => `<option value="${k}" ${(p.capstone && p.capstone.scenario === k) ? 'selected' : ''}>${U.esc(lbl)}</option>`).join('')}</select>` : '';
      return `
        <div class="panel-head">
          <div><h2>🧪 ${U.esc(W.tool.title)}</h2><p>${U.esc(W.tool.desc)}</p></div>
          <a class="btn btn-ghost btn-sm" href="${U.labHref(W.tool.url)}">${U.icon('external', 16)} Fullscreen</a>
        </div>
        <div class="frame frame-sm"><iframe src="${U.prefix()}${W.tool.url}" title="${U.esc(W.tool.title)}"></iframe></div>
        ${buildQuizBox(W, p, isStudent)}
        ${W.wikiTask ? buildWorkBox('wiki', 'Group Strategy Report', W.wikiTask.prompt, p, isStudent, 'Explain your group’s strategy and tournament results…') : ''}
        ${W.capstone ? buildWorkBox('capstone', 'Final Capstone (700–800 words)', 'Pick a scenario and write a clear recommendation using at least 3 concepts.', p, isStudent, '1. Game setup  2. Concepts used  3. Recommendation  4. Limitations…', capSelect) : ''}
        ${doneFooter(W, p, isStudent, 'practice', 'Discuss')}`;
    }

    const posts = (g.GTStore.load().forums[W.id] || []);
    return `
      <div class="panel-head">
        <div><h2>💬 Class Discussion</h2><p>Share your take and reply to classmates.</p></div>
      </div>
      <div class="big-prompt">${U.esc(W.forumPrompt)}</div>
      <div class="composer">
        ${U.avatar(user.name, U.roleColor(user.role), 46)}
        <textarea class="input" id="forumTxt" placeholder="Write a short reply…"></textarea>
        <button class="btn btn-step" id="postBtn">Post</button>
      </div>
      <div class="posts">
        ${posts.length ? posts.map(po => `
          <div class="post">
            ${U.avatar(po.name || po.author, U.roleColor(po.role), 42)}
            <div>
              <div class="post-head">
                <b>${U.esc(po.name || po.author)}</b>
                ${po.role && po.role !== 'student' ? `<span class="rchip" style="background:${U.roleColor(po.role)}">${g.GTAuth.ROLES[po.role].label}</span>` : ''}
                <span class="muted">${U.esc(po.ts)}</span>
              </div>
              <p>${U.esc(po.text)}</p>
            </div>
          </div>`).join('') : U.empty('💬', 'No replies yet', 'Be the first to share an idea!')}
      </div>
      ${W.enjoyment ? `<div class="fun-line">🎉 Weekly Fun: ${U.esc(W.enjoyment.title)}</div>` : ''}
      ${doneFooter(W, p, isStudent, 'discuss')}`;
  }

  function bindStep(root, W, user, isStudent) {
    const S = g.GTStore;
    const compBtn = root.querySelector('#completeStepBtn');
    if (compBtn) {
      compBtn.addEventListener('click', () => {
        S.markStage(W.id, activeStep);
        const order = ['play', 'reflect', 'learn', 'practice', 'discuss'];
        const next = order[order.indexOf(activeStep) + 1];
        S.toast('Step complete! ✓');
        if (next) activeStep = next;
        renderLesson(root, user, W.num);
        if (g.GTAppRefresh) g.GTAppRefresh();
      });
    }

    const wt = root.querySelector('#workTxt');
    if (wt) {
      const upd = () => {
        const n = (wt.value.trim().match(/\S+/g) || []).length;
        const el = root.querySelector('#workCount');
        if (el) el.textContent = n + ' words';
      };
      wt.addEventListener('input', upd); upd();
      const sb = root.querySelector('#saveWorkBtn');
      if (sb) sb.addEventListener('click', () => {
        const txt = wt.value.trim();
        if (!txt) { S.toast('Please write something before submitting.'); return; }
        const key = sb.getAttribute('data-wk');
        const scen = root.querySelector('#capScen');
        S.saveWork(key, txt, scen ? { scenario: scen.value } : {});
        S.markStage(W.id, activeStep);
        S.toast('Submitted! Your instructor can now grade it.', true);
        renderLesson(root, user, W.num);
        if (g.GTAppRefresh) g.GTAppRefresh();
      });
    }

    root.querySelectorAll('[data-qtab]').forEach(b => b.addEventListener('click', () => {
      activeQuizKey = b.getAttribute('data-qtab');
      renderLesson(root, user, W.num);
    }));
    root.querySelectorAll('[data-qi]').forEach(b => b.addEventListener('click', () => {
      const qi = Number(b.getAttribute('data-qi'));
      const oi = Number(b.getAttribute('data-oi'));
      quizPicks[activeQuizKey] = quizPicks[activeQuizKey] || {};
      quizPicks[activeQuizKey][qi] = oi;
      renderLesson(root, user, W.num);
    }));
    const subQ = root.querySelector('#submitQuizBtn');
    if (subQ) subQ.addEventListener('click', () => {
      const qz = g.GT_QUIZZES[activeQuizKey];
      const picks = quizPicks[activeQuizKey] || {};
      let score = 0;
      qz.questions.forEach((it, i) => { if (picks[i] === it.ans) score++; });
      quizGraded[activeQuizKey] = true;
      if (isStudent) {
        S.saveQuiz(activeQuizKey, score, qz.questions.length);
        S.markStage(W.id, 'practice');
      }
      const good = score / qz.questions.length >= 0.7;
      if (g.GTSfx) good ? g.GTSfx.win() : g.GTSfx.ok();
      S.toast(`Quiz score: ${score} / ${qz.questions.length}`, good);
      renderLesson(root, user, W.num);
      if (g.GTAppRefresh) g.GTAppRefresh();
    });
    const retryQ = root.querySelector('#retryQuizBtn');
    if (retryQ) retryQ.addEventListener('click', () => {
      quizPicks[activeQuizKey] = {};
      quizGraded[activeQuizKey] = false;
      renderLesson(root, user, W.num);
    });

    const postBtn = root.querySelector('#postBtn');
    if (postBtn) postBtn.addEventListener('click', () => {
      const ta = root.querySelector('#forumTxt');
      const txt = ta.value.trim();
      if (!txt) return;
      S.addPost(W.id, txt);
      S.toast('Posted!');
      renderLesson(root, user, W.num);
      if (g.GTAppRefresh) g.GTAppRefresh();
    });
  }

  g.GTViews = g.GTViews || {};
  g.GTViews.lesson = renderLesson;
})(window);
