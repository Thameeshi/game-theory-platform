/* View: Low-Data PDFs, Pedagogy Matrix & Teaching Team */
(function (global) {
  const PDFS = [
    ['Course Syllabus & Assessment Plan', 'resources/Course_Syllabus_and_Assessment_Plan.pdf', '100% assessment table, CLOs & schedule'],
    ['W1: Foundations Summary & Transcript', 'resources/W1_Foundations_Summary_and_Transcript.pdf', '4 building blocks, rationality & 2×2 matrix'],
    ['W2: Dominance & Nash Worked Examples', 'resources/W2_Dominance_Nash_Worked_Examples.pdf', 'Nash (1950) plain guide & focal points'],
    ['W3: Mixed Strategies Visual Guide', 'resources/W3_Mixed_Strategies_Visual_Guide.pdf', 'Simple fractions guide & video transcript'],
    ['W4: Prisoner’s Dilemma Real Cases', 'resources/W4_Prisoners_Dilemma_Cases.pdf', 'Pricing, group projects & hostel Wi-Fi'],
    ['W5: Repeated Games & Report Brief', 'resources/W5_Repeated_Games_and_Report_Brief.pdf', 'Axelrod traits, horizons & wiki brief'],
    ['W6: Sequential Games & Backward Induction', 'resources/W6_Sequential_Games_Backward_Induction.pdf', 'Coin Race tree & telecom market entry'],
    ['W7: Negotiation Briefs (Vendor & Buyer)', 'resources/W7_Negotiation_Briefs_Vendor_and_Buyer.pdf', 'Private briefs, auctions & BATNA'],
    ['W8: Standards, Capstone Brief & Checklist', 'resources/W8_Standards_Capstone_Brief_and_Checklist.pdf', '3 scenarios, 700–800w brief & checklist'],
    ['SOLO Marking Rubrics & Pilot Survey', 'resources/SOLO_Marking_Rubrics_and_Survey.pdf', 'Journals, Wiki, Capstone & feedback items']
  ];

  function render(root) {
    const C = global.GT_COURSE;
    root.innerHTML = `
      <div class="section-hdr" style="margin-top:0.2rem;">
        <div>
          <h2 style="font-size:1.65rem;">Resource Library, Pedagogy &amp; Team</h2>
          <p>Downloadable low-data PDF packs, constructive alignment matrix, and Group 01 credits.</p>
        </div>
        <span class="tag teal">10 Offline PDF Packs (~7 KB each)</span>
      </div>

      <div class="grid g-2 mb-2">
        ${PDFS.map(p => `
          <a class="glass-card interactive flex justify-between items-center gap-1" href="${p[1]}" target="_blank" style="color:inherit;">
            <div>
              <strong style="display:block;font-size:0.95rem;">📄 ${GTGame.esc(p[0])}</strong>
              <span class="small muted">${GTGame.esc(p[2])}</span>
            </div>
            <span class="tag teal">PDF ↗</span>
          </a>
        `).join('')}
      </div>

      <div class="glass-card mb-2">
        <h3 style="margin:0 0 0.65rem;">Constructive Alignment Matrix (Part 3 Table 1)</h3>
        <div class="table-wrap"><table class="data-table">
          <thead><tr><th>Stage</th><th>Theory / Model</th><th>Bloom's / SOLO</th><th>VAK &amp; Tool</th></tr></thead>
          <tbody>
            ${C.theories.map(t => `<tr><td><strong>${t.stage}</strong></td><td>${t.theory}</td><td>${t.bloomSolo}</td><td>${t.styleTool}</td></tr>`).join('')}
          </tbody>
        </table></div>
      </div>

      <div class="glass-card">
        <h3 style="margin:0 0 0.65rem;">Teaching Team — Group 01 (Examiner: ${GTGame.esc(C.meta.examiner)})</h3>
        <div class="grid g-2">
          ${C.meta.members.map(m => `
            <div style="padding:0.8rem;border-radius:12px;background:var(--bg-1);border:1px solid var(--border);">
              <strong style="display:block;">${GTGame.esc(m.name)} <span class="tag">${m.index}</span></strong>
              <div class="small muted">${m.weeks} · ${GTGame.esc(m.focus)}</div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  global.GTViews = global.GTViews || {};
  global.GTViews.library = render;
})(window);
