/* Views: Student Screens (Blue/White/Orange · Custom Emblems · Interactive PDF Reader · Guided Labs Hub) */
(function (g) {
  let labFilter = 'all';
  let gameFilter = 'all';

  function studentHome(root, user) {
    const U = g.GTUI, S = g.GTStore;
    const weeks = S.visibleWeeks(user);
    const p = S.progressOf(user.username);
    const comp = S.completion(p);
    const grade = S.computeGrade(user.username);
    const badgesCount = Object.keys(p.badges || {}).length;
    const totalBadges = (g.GT_COURSE.badges || []).length;
    const nextW = weeks.find(w => S.weekDone(p, w.id) < 5) || weeks[0];
    const nextDone = nextW ? S.weekDone(p, nextW.id) : 0;
    const notice = (S.load().announcements || [])[0];
    const firstName = user.name.split(' ')[0];

    root.innerHTML = `
      <div class="hello">
        <h1>Hi ${U.esc(firstName)}</h1>
        <p class="lead">${comp.done === 0 ? 'Start with Week 1 below — play first, learn second.' : 'Continue where you left off.'}</p>
      </div>

      ${nextW ? `
        <section class="next-card">
          <img src="${U.prefix()}${S.topicArt(nextW.num)}" alt="Week ${nextW.num}">
          <div class="next-body">
            <span class="eyebrow">${nextDone === 0 && comp.done === 0 ? 'Start Here · Week ' + nextW.num : 'Up Next · Week ' + nextW.num}</span>
            <h2>${U.esc(nextW.title)}</h2>
            <div class="step-strip">
              ${U.STEPS.map(st => {
                const on = !!p.completedStages[nextW.id + ':' + st.key];
                return `<span class="step-pill ${on ? 'on' : ''}">${U.icon(st.icon, 16)} ${st.label}${on ? ' ✓' : ''}</span>`;
              }).join('')}
            </div>
            <div style="display:flex;gap:.7rem;flex-wrap:wrap">
              <button class="btn btn-orange btn-lg" data-go="/lessons/${nextW.num}">
                ${U.icon('play', 18)} ${nextDone > 0 ? 'Continue Week ' + nextW.num : 'Start Week ' + nextW.num}
              </button>
              <a class="btn btn-ghost btn-lg" href="${U.gameHref('games/game-strategy-match.html')}">${U.icon('match', 20)} Strategy Match</a>
            </div>
          </div>
        </section>` : U.empty('book', 'No weeks published yet', 'Check back soon!')}

      <div class="kpi-row">
        <div class="kpi kpi-click" data-go="/progress">
          ${U.ring(comp.pct, 74, 8, '#2563eb', comp.pct + '%')}
          <div><b>${comp.done} / 40 steps</b><span>Course progress</span></div>
        </div>
        <div class="kpi kpi-click" data-go="/progress">
          <div class="kpi-icon" style="background:#fff2e8">${U.icon('trophy', 34)}</div>
          <div><b>${badgesCount} / ${totalBadges}</b><span>Badges earned</span></div>
        </div>
        <div class="kpi kpi-click" data-go="/progress">
          <div class="kpi-icon" style="background:#e8f1ff">${U.icon('chart', 34)}</div>
          <div><b>${grade.total}%</b><span>Current grade</span></div>
        </div>
      </div>

      ${notice ? `
        <div class="notice">
          ${U.icon('megaphone', 26)}
          <div><b>${U.esc(notice.title)}</b><span>${U.esc(notice.body)}</span></div>
          <small>${U.esc(notice.ts)}</small>
        </div>` : ''}

      <div class="sec-head">
        <h3>Course Weeks</h3>
        <button class="link-btn" data-go="/weeks">See full list →</button>
      </div>
      <div class="week-tiles">
        ${weeks.map(w => {
          const wd = S.weekDone(p, w.id);
          const isDone = wd === 5;
          const isCur = nextW && w.id === nextW.id && !isDone;
          return `<button class="week-tile ${isDone ? 'done' : isCur ? 'current' : ''}" data-go="/lessons/${w.num}">
            <span class="wt-num">${isDone ? '✓' : w.num}</span>
            <span class="wt-title">${U.esc(w.title)}</span>
            ${U.stepDots(p, w.id)}
          </button>`;
        }).join('')}
      </div>`;
  }

  function weeksView(root, user) {
    const U = g.GTUI, S = g.GTStore;
    const weeks = S.visibleWeeks(user);
    const p = S.progressOf(user.username);
    const isStudent = user.role === 'student';

    root.innerHTML = `
      <div class="page-head">
        <div><h1>Course Weeks</h1><p class="lead">Every week follows the same 5 structured steps.</p></div>
      </div>

      <div class="legend">
        ${U.STEPS.map(st => `<span class="legend-item">${U.icon(st.icon, 18)}${st.label}</span>`).join('')}
      </div>

      <div class="week-list">
        ${weeks.map(w => {
          const wd = S.weekDone(p, w.id);
          const pub = S.load().publishedWeeks[w.id] !== false;
          const uploads = S.materialsForWeek(w.id).length;
          return `<button class="week-row" data-go="/lessons/${w.num}">
            <img src="${U.prefix()}${S.topicArt(w.num)}" alt="Week ${w.num}">
            <div class="wr-main">
              <span class="wr-week">Week ${w.num}${uploads > 0 ? ' · ' + uploads + ' extra material' + (uploads > 1 ? 's' : '') : ''}</span>
              <b>${U.esc(w.title)}</b>
              ${isStudent ? U.stepDots(p, w.id) : `<span class="muted">${U.esc(w.game.title)}</span>`}
            </div>
            ${!pub
              ? '<span class="chip chip-orange">Hidden</span>'
              : isStudent
                ? `<span class="chip ${wd === 5 ? 'chip-blue' : wd > 0 ? 'chip-orange' : 'chip-gray'}">${wd === 5 ? 'Done ✓' : wd + ' / 5'}</span>`
                : `<span class="chip chip-gray">${w.totalMinutes} min</span>`}
            ${U.icon('arrow', 22)}
          </button>`;
        }).join('')}
      </div>`;
  }

  function gamesView(root, user) {
    const U = g.GTUI, S = g.GTStore;
    const weeks = S.visibleWeeks(user);
    const groupOf = n => n <= 3 ? 'strategy' : n <= 6 ? 'dilemma' : 'business';
    const cards = [];
    weeks.forEach(w => {
      cards.push({ week: w.num, grp: groupOf(w.num), title: w.game.title, desc: U.short(w.game.desc, 80), href: U.gameHref(w.game.url), img: S.topicArt(w.num) });
      if (w.secondaryGame) {
        cards.push({ week: w.num, grp: groupOf(w.num), title: w.secondaryGame.title, desc: U.short(w.secondaryGame.desc, 80), href: U.gameHref(w.secondaryGame.url), img: S.topicArt(w.num) });
      }
    });
    const shown = cards.filter(c => gameFilter === 'all' || c.grp === gameFilter);

    root.innerHTML = `
      <div class="page-head">
        <div><h1>Interactive Game Arcade</h1><p class="lead">Play animated strategy simulations and concept-matching challenges.</p></div>
        <span class="chip chip-orange">${cards.length + 1} Games</span>
      </div>

      <!-- Featured New Matching Game Spotlight -->
      <section class="spotlight">
        <div>
          <span class="eyebrow light">NEW · FEATURED MATCHING GAME</span>
          <h2>Strategy Match: Concept Arena</h2>
          <p>Flip 3D cards to pair real-world IT &amp; business scenarios with the exact Game Theory concept. Build combos, beat the timer and earn 3 stars!</p>
          <a class="btn btn-orange btn-lg" href="${U.gameHref('games/game-strategy-match.html')}">${U.icon('play', 18)} Play Strategy Match</a>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:.75rem">
          <div style="background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.22);border-radius:16px;padding:1.1rem;text-align:center">
            <b style="display:block;font-size:1.6rem;color:#fb923c">8 Pairs</b><span style="font-size:.88rem;color:#dbeafe">3D Flip Cards</span>
          </div>
          <div style="background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.22);border-radius:16px;padding:1.1rem;text-align:center">
            <b style="display:block;font-size:1.6rem;color:#fb923c">Combo ×</b><span style="font-size:.88rem;color:#dbeafe">Streak Multiplier</span>
          </div>
        </div>
      </section>

      <div class="filter-bar">
        ${[['all', 'All Games'], ['strategy', 'Foundations & Nash'], ['dilemma', 'Dilemmas & Trees'], ['business', 'Markets & Security']].map(([k, l]) =>
          `<button class="fpill ${gameFilter === k ? 'on' : ''}" data-gf="${k}">${l}</button>`).join('')}
      </div>

      <div class="media-grid">
        ${shown.map(c => `
          <a class="media" href="${c.href}">
            <div class="media-img">
              <img src="${U.prefix()}${c.img}" alt="${U.esc(c.title)}">
              <span class="media-tag orange">Week ${c.week}</span>
            </div>
            <div class="media-body">
              <b>${U.esc(c.title)}</b>
              <span>${U.esc(c.desc)}</span>
              <div class="media-cta">Play Interactive Game ${U.icon('arrow', 16)}</div>
            </div>
          </a>`).join('')}
      </div>`;

    root.querySelectorAll('[data-gf]').forEach(b => b.addEventListener('click', () => {
      gameFilter = b.getAttribute('data-gf');
      gamesView(root, user);
    }));
  }

  /* REDESIGNED: Clean, Guided, User-Friendly Practice Labs Hub */
  function labsView(root, user) {
    const U = g.GTUI, S = g.GTStore;
    const weeks = S.visibleWeeks(user);
    const p = S.progressOf(user.username);
    const meta = {
      1: { diff: 'Beginner',     skills: ['Match Pairs', '2×2 Matrix'] },
      2: { diff: 'Beginner',     skills: ['Best Response', 'Nash Cell'] },
      3: { diff: 'Intermediate', skills: ['Pattern Spotting', 'Randomness'] },
      4: { diff: 'Beginner',     skills: ['Card Classifier', 'PD Logic'] },
      5: { diff: 'Intermediate', skills: ['Horizon Slider', 'Trust Sim'] },
      6: { diff: 'Challenge',    skills: ['Tree Folding', 'Credibility'] },
      7: { diff: 'Intermediate', skills: ['IT Tender', 'BATNA'] },
      8: { diff: 'Challenge',    skills: ['Full Recap', 'Backward Solve'] }
    };
    const shown = weeks.filter(w => labFilter === 'all' || (meta[w.num] && meta[w.num].diff.toLowerCase() === labFilter));

    root.innerHTML = `
      <div class="page-head">
        <div>
          <h1>Guided Practice Labs</h1>
          <p class="lead">Step-by-step interactive exercises — pick a lab by difficulty and get instant visual feedback.</p>
        </div>
        <span class="chip chip-blue">${weeks.length} Hands-On Labs</span>
      </div>

      <div class="filter-bar">
        ${[['all', 'All Labs'], ['beginner', 'Beginner'], ['intermediate', 'Intermediate'], ['challenge', 'Challenge']].map(([k, l]) =>
          `<button class="fpill ${labFilter === k ? 'on' : ''}" data-lf="${k}">${l}</button>`).join('')}
      </div>

      <div class="two-col">
        ${shown.map(w => {
          const m = meta[w.num] || { diff: 'Beginner', skills: ['Practice'] };
          const done = user.role === 'student' && !!p.completedStages[w.id + ':practice'];
          const diffCls = m.diff === 'Challenge' ? 'chip-orange' : 'chip-blue';
          return `<div class="lab-card">
            <div class="lab-top">
              <div class="lab-emblem">${U.icon('flask', 28)}</div>
              <div style="display:flex;gap:.45rem;flex-wrap:wrap">
                <span class="chip ${diffCls}">${m.diff}</span>
                ${done ? '<span class="chip chip-green">Completed ✓</span>' : `<span class="chip chip-gray">Week ${w.num}</span>`}
              </div>
            </div>
            <h3>${U.esc(w.tool.title)}</h3>
            <p>${U.esc(w.tool.desc)}</p>
            <div style="display:flex;gap:.45rem;flex-wrap:wrap">
              ${m.skills.map(sk => `<span class="chip chip-gray">${sk}</span>`).join('')}
            </div>
            <div class="lab-foot">
              <span class="muted">~${w.tool.time} min · Instant check</span>
              <a class="btn ${done ? 'btn-ghost' : 'btn-orange'} btn-sm" href="${U.labHref(w.tool.url)}">
                ${done ? 'Practice Again' : 'Start Lab'} ${U.icon('arrow', 16)}
              </a>
            </div>
          </div>`;
        }).join('')}
      </div>`;

    root.querySelectorAll('[data-lf]').forEach(b => b.addEventListener('click', () => {
      labFilter = b.getAttribute('data-lf');
      labsView(root, user);
    }));
  }

  /* INTERACTIVE STUDY GUIDES & PDF READER MODAL + LIVE INSTRUCTOR UPLOADS */
  function openInteractiveReader(item) {
    const U = g.GTUI;
    let tab = item.cards && item.cards.length ? 'cards' : 'pdf';
    const bg = document.createElement('div');
    bg.className = 'modal-bg';

    function draw() {
      const hasCards = item.cards && item.cards.length;
      const pdfSrc = item.dataUrl || (item.fileUrl ? U.prefix() + item.fileUrl : '');
      const isPDF = pdfSrc && (pdfSrc.endsWith('.pdf') || pdfSrc.startsWith('data:application/pdf'));
      const isImg = pdfSrc && (pdfSrc.startsWith('data:image/') || /\.(png|jpe?g|webp)$/i.test(pdfSrc));

      bg.innerHTML = `<div class="modal-card">
        <div class="modal-head">
          <div>
            <span class="eyebrow light">${U.esc(item.badge || 'Interactive Study Guide')}</span>
            <h3>${U.esc(item.title)}</h3>
          </div>
          <div style="display:flex;gap:.5rem;align-items:center;flex-wrap:wrap">
            ${hasCards ? `<button class="btn btn-sm ${tab === 'cards' ? 'btn-orange' : 'btn-ghost'}" id="mTabCards">Flashcards &amp; Check</button>` : ''}
            ${pdfSrc ? `<button class="btn btn-sm ${tab === 'pdf' ? 'btn-orange' : 'btn-ghost'}" id="mTabPdf">Document Viewer</button>` : ''}
            ${pdfSrc ? `<a class="btn btn-sm btn-ghost" href="${pdfSrc}" ${item.dataUrl ? 'download="' + U.esc(item.fileName || 'study-guide.pdf') + '"' : 'target="_blank"'}>${U.icon('download', 16)} Download</a>` : ''}
            <button class="btn btn-sm btn-ghost" id="mClose">Close ✕</button>
          </div>
        </div>
        <div class="modal-body">
          ${tab === 'cards' && hasCards ? `
            <p class="muted" style="margin:0 0 1rem"><b>Click any card to flip</b> and reveal the formal explanation.</p>
            <div class="flip-grid">
              ${item.cards.map((c, idx) => `
                <div class="flip-card" data-flip="${idx}">
                  <div class="flip-inner">
                    <div class="flip-face flip-front">
                      <span class="chip chip-blue" style="margin-bottom:.5rem">Concept ${idx + 1}</span>
                      <b>${U.esc(c.front)}</b>
                      <small>Tap to reveal →</small>
                    </div>
                    <div class="flip-face flip-back">${U.esc(c.back)}</div>
                  </div>
                </div>`).join('')}
            </div>
            ${item.summary ? `<div class="card"><h3 style="margin-bottom:.4rem">Quick Story Summary</h3><p style="margin:0;color:var(--ink2)">${U.esc(item.summary)}</p></div>` : ''}
          ` : `
            ${item.notes ? `<div class="card" style="margin-bottom:1rem"><h3>Instructor Notes</h3><p style="white-space:pre-line;margin:.5rem 0 0">${U.esc(item.notes)}</p></div>` : ''}
            ${isPDF ? `<iframe class="pdf-viewer" src="${pdfSrc}" title="${U.esc(item.title)}"></iframe>`
              : isImg ? `<img src="${pdfSrc}" style="max-height:62vh;margin:0 auto;border-radius:14px;border:1px solid var(--line)" alt="${U.esc(item.title)}">`
              : item.externalUrl ? `<div class="card" style="text-align:center;padding:2.5rem"><p class="lead">External study link ready to open.</p><a class="btn btn-orange mt" href="${U.esc(item.externalUrl)}" target="_blank">${U.icon('external', 18)} Open Resource</a></div>`
              : `<div class="card">${U.empty('file', 'Preview ready for download', 'Click Download above to open this file.')}</div>`}
          `}
        </div>
      </div>`;

      bg.querySelector('#mClose').addEventListener('click', () => bg.remove());
      const tc = bg.querySelector('#mTabCards');
      if (tc) tc.addEventListener('click', () => { tab = 'cards'; draw(); });
      const tp = bg.querySelector('#mTabPdf');
      if (tp) tp.addEventListener('click', () => { tab = 'pdf'; draw(); });
      bg.querySelectorAll('[data-flip]').forEach(fc => fc.addEventListener('click', () => {
        fc.classList.toggle('flipped');
        if (g.GTSfx) g.GTSfx.click();
      }));
    }

    bg.addEventListener('click', e => { if (e.target === bg) bg.remove(); });
    document.body.appendChild(bg);
    draw();
  }

  function notesView(root, user) {
    const U = g.GTUI, S = g.GTStore;
    const weeks = S.visibleWeeks(user);
    const uploads = S.allMaterials();

    const builtIn = [
      {
        title: 'Course Syllabus & Plan', sub: 'Schedule & 100% grading weights', badge: 'Overview',
        fileUrl: 'resources/Course_Syllabus_and_Assessment_Plan.pdf',
        summary: '8 structured weeks moving from basic game vocabulary to Nash equilibrium, cooperation, backward induction and real-world IT & business strategy.',
        cards: [
          { front: 'Weekly Learning Loop', back: 'Play → Reflect → Learn → Practice → Discuss every week.' },
          { front: 'Grading Breakdown', back: '20% Quizzes · 15% Journals · 10% Forum · 10% Mid-Test · 15% Group Report · 30% Capstone.' },
          { front: 'Low-Data Friendly', back: 'Every week includes lightweight HTML5 games and printable PDF study cards.' }
        ]
      },
      ...weeks.map(w => ({
        title: 'Week ' + w.num + ' · ' + w.title,
        sub: 'Interactive flashcards + PDF guide',
        badge: 'Week ' + w.num,
        fileUrl: w.pdf,
        summary: w.video.transcriptSummary,
        cards: w.notes.map((n, i) => {
          const parts = n.split(':');
          return parts.length > 1 && parts[0].length < 44
            ? { front: parts[0].trim(), back: parts.slice(1).join(':').trim() }
            : { front: 'Key Idea #' + (i + 1) + ' (Week ' + w.num + ')', back: n };
        })
      })),
      {
        title: 'Marking Rubrics', sub: 'How journals, reports & capstone are graded', badge: 'Assessment',
        fileUrl: 'resources/SOLO_Marking_Rubrics_and_Survey.pdf',
        summary: 'Written work rewards clear game framing, connecting at least 3 course concepts, justifying a strategy and honestly stating model limitations.',
        cards: [
          { front: 'Relational Analysis', back: 'Connects your gameplay experience directly to formal game theory concepts.' },
          { front: 'Extended Abstract', back: 'Transfers concepts to a new IT/business problem and evaluates model limitations.' }
        ]
      }
    ];

    root.innerHTML = `
      <div class="page-head">
        <div>
          <h1>Interactive Study Guides &amp; PDFs</h1>
          <p class="lead">Flip interactive concept cards, view PDFs right inside the page, or download for offline reading.</p>
        </div>
        ${g.GTAuth.can(user, 'teach') ? `<button class="btn btn-orange" data-go="/materials">${U.icon('upload', 18)} Upload Material</button>` : `<span class="chip chip-blue">${builtIn.length + uploads.length} Guides</span>`}
      </div>

      ${uploads.length ? `
        <div class="sec-head" style="margin-top:0">
          <h3>Uploaded by Instructor</h3>
          <span class="chip chip-new">LIVE UPLOADS</span>
        </div>
        <div class="note-list" style="margin-bottom:2rem">
          ${uploads.map((m, i) => `
            <div class="note-row" style="border-color:#fed7aa;background:#fffcfa">
              <div class="note-ic" style="background:#fff2e8">${U.icon('upload', 26)}</div>
              <div style="min-width:0">
                <div style="display:flex;gap:.4rem;align-items:center;flex-wrap:wrap;margin-bottom:.15rem">
                  <span class="chip chip-orange" style="padding:.12rem .55rem;font-size:.76rem">${m.week === 'all' ? 'All Weeks' : 'Week ' + m.week.slice(1)}</span>
                  <span class="muted" style="font-size:.8rem">${U.esc(m.kind)} · ${U.esc(m.ts)}</span>
                </div>
                <b>${U.esc(m.title)}</b>
                <span>${U.esc(m.desc || 'Shared by ' + (m.authorName || 'Instructor'))}</span>
              </div>
              <div class="note-actions">
                <button class="btn btn-orange btn-sm" data-open-up="${i}">Open</button>
              </div>
            </div>`).join('')}
        </div>` : ''}

      <div class="sec-head" style="margin-top:0"><h3>Weekly Interactive PDF Packs</h3></div>
      <div class="note-list">
        ${builtIn.map((it, i) => `
          <div class="note-row">
            <div class="note-ic">${U.icon('file', 26)}</div>
            <div style="min-width:0"><b>${U.esc(it.title)}</b><span>${U.esc(it.sub)}</span></div>
            <div class="note-actions">
              <button class="btn btn-sm" data-open-bi="${i}">Interactive</button>
              <a class="btn btn-sm btn-ghost" href="${U.prefix()}${it.fileUrl}" target="_blank" title="Download PDF">${U.icon('download', 16)}</a>
            </div>
          </div>`).join('')}
      </div>`;

    root.querySelectorAll('[data-open-bi]').forEach(btn => btn.addEventListener('click', () => {
      openInteractiveReader(builtIn[Number(btn.getAttribute('data-open-bi'))]);
    }));
    root.querySelectorAll('[data-open-up]').forEach(btn => btn.addEventListener('click', () => {
      const m = uploads[Number(btn.getAttribute('data-open-up'))];
      openInteractiveReader({
        title: m.title,
        badge: 'Uploaded by ' + (m.authorName || 'Instructor'),
        fileUrl: m.fileUrl,
        dataUrl: m.dataUrl,
        fileName: m.fileName,
        externalUrl: m.externalUrl,
        notes: m.notes,
        summary: m.desc
      });
    }));
  }

  function progressView(root, user) {
    const U = g.GTUI, S = g.GTStore;
    const p = S.progressOf(user.username);
    const comp = S.completion(p);
    const grade = S.computeGrade(user.username);
    const badges = g.GT_COURSE.badges || [];
    const earned = Object.keys(p.badges || {}).length;

    root.innerHTML = `
      <div class="page-head">
        <div><h1>My Progress</h1><p class="lead">Your live score, written work and earned badges.</p></div>
      </div>

      <div class="prog-top">
        <div class="card prog-ring">
          ${U.ring(Math.round(grade.total), 162, 14, '#2563eb', grade.total + '%', 'Overall grade')}
          <p class="muted" style="margin:0">${comp.done} of 40 lesson steps completed</p>
        </div>
        <div class="card">
          <div class="card-head"><h3>Grade Breakdown</h3><span class="chip chip-blue">100% Total</span></div>
          ${grade.parts.map((pt, i) => {
            const pct = Math.min(100, Math.round((pt.val / pt.max) * 100));
            const col = i % 2 === 0 ? '#2563eb' : '#f97316';
            return `<div class="bar-row">
              <header><span>${pt.label}</span><span>${pt.val}% / ${pt.max}%</span></header>
              <div class="bar"><i style="width:${pct}%;background:${col}"></i></div>
            </div>`;
          }).join('')}
        </div>
      </div>

      <div class="card mt work-list">
        <div class="card-head"><h3>Written Work</h3></div>
        ${S.WORK.map(([key, label]) => {
          const it = S.workItem(p, key);
          const chip = !it || !it.submitted
            ? '<span class="chip chip-gray">Not submitted</span>'
            : typeof it.score === 'number'
              ? `<span class="chip chip-blue">Graded: ${it.score}/100</span>`
              : '<span class="chip chip-orange">Waiting for grade</span>';
          const wk = key === 'j1' ? 3 : key === 'wiki' ? 5 : key === 'j2' ? 6 : 8;
          return `<div class="li">
            <div class="li-main"><b>${label}</b><span>Week ${wk}</span></div>
            ${chip}
            <button class="btn btn-sm btn-ghost" data-go="/lessons/${wk}">Open</button>
          </div>`;
        }).join('')}
      </div>

      <div class="sec-head"><h3>Badges (${earned} / ${badges.length})</h3></div>
      <div class="badge-grid">
        ${badges.map(b => {
          const dt = (p.badges || {})[b.id];
          return `<div class="badge ${dt ? '' : 'locked'}">
            <div class="badge-ic">${b.id.startsWith('b_w') ? 'W' + b.id.slice(3) : U.icon('trophy', 24)}</div>
            <div><b>${U.esc(b.title)}</b><span>${dt ? 'Earned ' + dt : U.short(b.criteria, 48)}</span></div>
          </div>`;
        }).join('')}
      </div>`;
  }

  g.GTViews = g.GTViews || {};
  g.GTViews.studentHome = studentHome;
  g.GTViews.weeks = weeksView;
  g.GTViews.games = gamesView;
  g.GTViews.labs = labsView;
  g.GTViews.notes = notesView;
  g.GTViews.progress = progressView;
  g.GTViews.openInteractiveReader = openInteractiveReader;
})(window);
