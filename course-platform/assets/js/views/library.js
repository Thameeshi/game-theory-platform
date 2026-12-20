/* View: Offline PDF Resources & Teaching Team (API section removed per request) */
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
      <div class="breadcrumb"><button data-go="/">Home</button><span class="sep">/</span><span>PDF Library</span></div>
      <div class="section-head" style="margin-top:0;">
        <div><h2 style="font-size:1.6rem;">Offline PDF Packs &amp; Study Guides</h2><p>Lightweight downloadable PDFs (~7 KB each) for mobile reading &amp; Moodle upload.</p></div>
        <span class="chip chip-teal">10 PDF Packs</span>
      </div>
      <div class="grid g-2 mb-2">
        ${PDFS.map(p => `<a class="card card-link flex justify-between items-center gap-1" href="${prefix}${p[1]}" target="_blank" style="color:inherit;">
          <strong>📄 ${GTGame.esc(p[0])}</strong><span class="chip chip-teal">Download PDF</span>
        </a>`).join('')}
      </div>
      <div class="card mb-2">
        <h3 style="margin-top:0;color:var(--navy);">Constructive Alignment Matrix</h3>
        <div class="table-wrap"><table class="data-table">
          <thead><tr><th>Stage</th><th>Theory / Model</th><th>Bloom's / SOLO</th><th>VAK &amp; Tool</th></tr></thead>
          <tbody>
            ${C.theories.map(t => `<tr><td><strong>${t.stage}</strong></td><td>${t.theory}</td><td>${t.bloomSolo}</td><td>${t.styleTool}</td></tr>`).join('')}
          </tbody>
        </table></div>
      </div>
      <div class="card">
        <h3 style="margin-top:0;color:var(--navy);">Teaching Team — Group 01</h3>
        <div class="grid g-2">${C.meta.members.map(m => `<div style="padding:0.75rem;border:1px solid var(--border);border-radius:10px;"><strong>${m.name}</strong> <span class="chip">${m.index}</span><div class="small muted">${m.weeks} · ${m.focus}</div></div>`).join('')}</div>
      </div>
    `;
  }

  global.GTViews = global.GTViews || {};
  global.GTViews.resources = renderResources;
})(window);
