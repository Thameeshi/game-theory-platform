/* View: Clean 5-Step Lesson Page (/lessons/1 .. /lessons/8) */
(function (global) {
  let activeStage = 'play';
  let lastWeekId = null;
  const STAGES = [
    ['play', '1. Play'], ['reflect', '2. Reflect'], ['learn', '3. Learn'], ['practice', '4. Practice & Quiz'], ['discuss', '5. Discuss']
  ];

  function renderQuiz(quizKey) {
    const qz = global.GT_QUIZZES[quizKey];
    if (!qz) return '';
    const rec = GTStore.load().quizScores[quizKey];
    return `<div class="card mt-2">
      <div class="flex justify-between items-center flex-wrap gap-1 mb-1">
        <h3 style="margin:0;color:var(--navy);">${GTGame.esc(qz.title)}</h3>
        <span class="chip">${qz.questions.length} Qs · ${qz.timeLimitMin} min</span>
      </div>
      ${rec ? `<p class="small" style="color:var(--green);font-weight:700;margin:0 0 0.7rem;">Best Score: ${rec.best}/${rec.total} (${rec.attempts} attempt${rec.attempts===1?'':'s'})</p>` : ''}
      ${qz.questions.map((it, i) => `
        <div class="quiz-card">
          <div style="font-weight:700;">${i + 1}. ${GTGame.esc(it.q)}</div>
          ${it.opts.map((o, oi) => `<label class="quiz-opt"><input type="radio" name="${quizKey}_${i}" value="${oi}"> <span>${GTGame.esc(o)}</span></label>`).join('')}
          <div id="${quizKey}_fb_${i}"></div>
        </div>`).join('')}
      <button class="btn btn-primary" data-quiz="${quizKey}">Submit Answers &amp; Check</button>
      <div id="${quizKey}_sum" class="mt-1"></div>
    </div>`;
  }

  function render(root, weekNumOrId) {
    const C = global.GT_COURSE;
    const idx = Math.max(0, C.weeks.findIndex(w => w.id === weekNumOrId || String(w.num) === String(weekNumOrId)));
    const W = C.weeks[idx];
    if (lastWeekId !== W.id) { activeStage = 'play'; lastWeekId = W.id; }
    const s = GTStore.load();
    const prefix = GTRouter.isHTTP ? '/' : '';
    const gameHref = GTRouter.isHTTP ? '/games/' + W.game.url.split('/').pop().replace('.html','') : W.game.url;
    const toolHref = GTRouter.isHTTP ? '/labs/' + W.tool.url.split('/').pop().replace('.html','') : W.tool.url;
    const prev = C.weeks[idx - 1], next = C.weeks[idx + 1];

    let bodyHTML = '';
    if (activeStage === 'play') {
      bodyHTML = `
        <div class="card mb-2">
          <div class="flex justify-between items-center flex-wrap gap-1 mb-1">
            <div><h2 style="margin:0;color:var(--navy);font-size:1.2rem;">${GTGame.esc(W.game.title)}</h2><p class="small muted" style="margin:0;">${GTGame.esc(W.game.desc)}</p></div>
            <div class="flex gap-1">
              <a class="btn btn-outline btn-sm" href="${gameHref}">Open Fullscreen ↗</a>
              <button class="btn btn-teal btn-sm" id="markDone">Mark Complete ✓</button>
            </div>
          </div>
          <div class="embed-box"><iframe src="${prefix}${W.game.url}" title="${GTGame.esc(W.game.title)}"></iframe></div>
        </div>
        ${W.secondaryGame ? `<div class="card"><div class="flex justify-between items-center flex-wrap gap-1 mb-1"><div><h3 style="margin:0;color:var(--navy);">Bonus: ${GTGame.esc(W.secondaryGame.title)}</h3></div><a class="btn btn-outline btn-sm" href="${GTRouter.isHTTP ? '/games/' + W.secondaryGame.url.split('/').pop().replace('.html','') : W.secondaryGame.url}">Open Fullscreen ↗</a></div><div class="embed-box"><iframe src="${prefix}${W.secondaryGame.url}" title="${GTGame.esc(W.secondaryGame.title)}"></iframe></div></div>` : ''}`;
    } else if (activeStage === 'reflect') {
      const jr = W.journal ? (s.journals[W.journal.id] || { text: '' }) : null;
      bodyHTML = `<div class="card">
        <h2 style="margin-top:0;color:var(--navy);">Reflection Questions</h2>
        <ul style="padding-left:1.2rem;line-height:1.7;">${W.reflectPrompts.map(p => `<li>${GTGame.esc(p)}</li>`).join('')}</ul>
        ${W.journal ? `
          <div class="field mt-2"><label>${GTGame.esc(W.journal.title)}</label><p class="small muted">${GTGame.esc(W.journal.prompt)}</p><textarea id="journalTxt" class="input" placeholder="150–200 words…">${GTGame.esc(jr.text)}</textarea></div>
          <button class="btn btn-primary" id="saveJournal">Submit Journal</button>
        ` : `<button class="btn btn-teal mt-1" id="markDone">Mark Reflection Done ✓</button>`}
      </div>`;
    } else if (activeStage === 'learn') {
      bodyHTML = `<div class="grid g-2">
        <div class="card">
          <span class="chip chip-teal">Video Summary (${W.video.length})</span>
          <h2 style="margin:0.5rem 0;color:var(--navy);font-size:1.18rem;">${GTGame.esc(W.video.title)}</h2>
          <p class="small">${GTGame.esc(W.video.transcriptSummary)}</p>
          <div class="flex gap-1 flex-wrap mt-2">
            <a class="btn btn-primary btn-sm" href="${prefix}${W.pdf}" target="_blank">Download Low-Data PDF</a>
            <button class="btn btn-teal btn-sm" id="markDone">Mark Complete ✓</button>
          </div>
        </div>
        <div class="card">
          <h3 style="margin-top:0;color:var(--navy);">Key Takeaways</h3>
          <ul style="padding-left:1.2rem;margin:0;">${W.notes.map(n => `<li style="margin-bottom:0.55rem;font-size:0.92rem;">${GTGame.esc(n)}</li>`).join('')}</ul>
        </div>
      </div>`;
    } else if (activeStage === 'practice') {
      bodyHTML = `<div class="card mb-2">
        <div class="flex justify-between items-center flex-wrap gap-1 mb-1">
          <div><h2 style="margin:0;color:var(--navy);font-size:1.2rem;">${GTGame.esc(W.tool.title)}</h2><p class="small muted" style="margin:0;">${GTGame.esc(W.tool.desc)}</p></div>
          <a class="btn btn-outline btn-sm" href="${toolHref}">Open Fullscreen ↗</a>
        </div>
        <div class="embed-box"><iframe src="${prefix}${W.tool.url}" title="${GTGame.esc(W.tool.title)}" style="height:520px;"></iframe></div>
      </div>
      ${W.recapQuizId ? renderQuiz(W.recapQuizId) : ''}
      ${W.diagnosticId ? renderQuiz(W.diagnosticId) : ''}
      ${W.quizId ? renderQuiz(W.quizId) : ''}
      ${W.midtestId ? renderQuiz(W.midtestId) : ''}`;
    } else {
      const posts = s.forums[W.id] || [];
      bodyHTML = `<div class="grid g-2">
        <div class="card">
          <h2 style="margin-top:0;color:var(--navy);font-size:1.18rem;">Discussion Forum</h2>
          <p class="small" style="background:var(--teal-soft);padding:0.75rem;border-radius:10px;margin:0 0 0.85rem;">${GTGame.esc(W.forumPrompt)}</p>
          <div class="field"><textarea id="forumMsg" class="input" placeholder="Write your post or peer reply…"></textarea></div>
          <button class="btn btn-primary btn-sm" id="postForum">Post Message</button>
          <div class="mt-2">${posts.map(p => `<div style="padding:0.65rem 0;border-top:1px solid var(--border);"><strong>${GTGame.esc(p.author)}</strong> <span class="small muted">· ${p.ts}</span><p class="small" style="margin:0.2rem 0 0;">${GTGame.esc(p.text)}</p></div>`).join('') || '<p class="small muted">No posts yet.</p>'}</div>
        </div>
        <div class="card">
          <span class="chip chip-amber">Enjoyment Activity</span>
          <h3 style="color:var(--navy);margin:0.5rem 0 0.4rem;">${GTGame.esc(W.enjoyment.title)}</h3>
          <p class="small muted">${GTGame.esc(W.enjoyment.desc || 'Light-hearted weekly activity to keep learning fun!')}</p>
          <button class="btn btn-teal btn-sm mt-2" id="markDone">Mark Week ${W.num} Discuss Done ✓</button>
        </div>
      </div>`;
    }

    root.innerHTML = `
      <div class="breadcrumb">
        <button data-go="/">Home</button><span class="sep">/</span>
        <button data-go="/curriculum">Curriculum</button><span class="sep">/</span>
        <span>Week ${W.num}: ${GTGame.esc(W.title)}</span>
      </div>
      <div class="card mb-2" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:1rem;">
        <div>
          <div class="flex gap-1 flex-wrap mb-1"><span class="chip chip-teal">Week ${W.num}</span><span class="chip">${W.totalMinutes} min</span><span class="chip">CLOs ${W.clos.join(', ')}</span></div>
          <h1 style="margin:0;font-size:1.55rem;color:var(--navy);">${GTGame.esc(W.title)}</h1>
          <p class="small muted" style="margin:0.2rem 0 0;">${GTGame.esc(W.aim)}</p>
        </div>
        <a class="btn btn-outline btn-sm" href="${prefix}${W.pdf}" target="_blank">Download PDF Notes</a>
      </div>

      <div class="stage-bar">
        ${STAGES.map(([k, lbl]) => `<button class="stage-btn ${activeStage===k?'active':''} ${s.completedStages[W.id+':'+k]?'done':''}" data-st="${k}">${lbl}${s.completedStages[W.id+':'+k]?' ✓':''}</button>`).join('')}
      </div>

      ${bodyHTML}

      <div class="flex justify-between items-center mt-2" style="padding-top:1rem;border-top:1px solid var(--border);">
        ${prev ? `<button class="btn btn-outline btn-sm" data-go="/lessons/${prev.num}">← Week ${prev.num}</button>` : `<button class="btn btn-outline btn-sm" data-go="/curriculum">← Curriculum</button>`}
        ${next ? `<button class="btn btn-primary btn-sm" data-go="/lessons/${next.num}">Next: Week ${next.num} →</button>` : `<button class="btn btn-teal btn-sm" data-go="/progress">View My Progress →</button>`}
      </div>
    `;

    root.querySelectorAll('[data-st]').forEach(b => b.addEventListener('click', () => { activeStage = b.getAttribute('data-st'); render(root, W.num); }));
    const md = root.querySelector('#markDone');
    if (md) md.addEventListener('click', () => {
      GTStore.markStageDone(W.id, activeStage);
      if (GTAPI.isOnline()) GTAPI.completeStage(W.id, activeStage);
      GTStore.toast('Step marked complete!');
      render(root, W.num);
    });
    const sj = root.querySelector('#saveJournal');
    if (sj) sj.addEventListener('click', () => {
      const st = GTStore.load();
      st.journals[W.journal.id] = { text: root.querySelector('#journalTxt').value, submitted: true, score: 86 };
      GTStore.save(st); GTStore.markStageDone(W.id, 'reflect');
      GTStore.toast('Journal saved!', true);
      render(root, W.num);
    });
    const pf = root.querySelector('#postForum');
    if (pf) pf.addEventListener('click', async () => {
      const txt = root.querySelector('#forumMsg').value.trim();
      if (!txt) return;
      const st = GTStore.load();
      st.forums[W.id] = st.forums[W.id] || [];
      st.forums[W.id].unshift({ author: st.studentName, text: txt, ts: new Date().toISOString().slice(0,10) });
      GTStore.save(st); GTStore.markStageDone(W.id, 'discuss');
      if (GTAPI.isOnline()) await GTAPI.postForum(W.id, st.studentName, txt);
      GTStore.toast('Posted to forum!');
      render(root, W.num);
    });
    root.querySelectorAll('[data-quiz]').forEach(btn => btn.addEventListener('click', async () => {
      const key = btn.getAttribute('data-quiz');
      const qz = global.GT_QUIZZES[key];
      const answers = qz.questions.map((_, i) => {
        const el = root.querySelector(`input[name="${key}_${i}"]:checked`);
        return el ? Number(el.value) : -1;
      });
      let score = 0;
      qz.questions.forEach((it, i) => {
        const ok = answers[i] === it.ans;
        if (ok) score++;
        const fb = root.querySelector(`#${key}_fb_${i}`);
        fb.className = 'fb ' + (ok ? 'ok' : 'no');
        fb.textContent = (ok ? '✓ ' : '✗ ') + it.fb;
      });
      const st = GTStore.load();
      const prevR = st.quizScores[key] || { best: 0, total: qz.questions.length, attempts: 0 };
      prevR.attempts++; prevR.best = Math.max(prevR.best, score); prevR.total = qz.questions.length;
      st.quizScores[key] = prevR; GTStore.save(st); GTStore.markStageDone(W.id, 'practice');
      if (GTAPI.isOnline()) await GTAPI.submitQuiz(key, answers);
      root.querySelector(`#${key}_sum`).innerHTML = `<div class="fb ok">Score: ${score}/${qz.questions.length} (Best: ${prevR.best}/${prevR.total})</div>`;
      GTStore.toast('Quiz graded: ' + score + '/' + qz.questions.length, score / qz.questions.length >= 0.7);
    }));
  }

  global.GTViews = global.GTViews || {};
  global.GTViews.lesson = render;
})(window);
