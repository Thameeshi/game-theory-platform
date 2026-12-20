/* View: Clean Student Notes (PDFs) — No academic jargon clutter */
(function (global) {
  const PDFS = [
    ['Course Syllabus', 'resources/Course_Syllabus_and_Assessment_Plan.pdf'],
    ['Week 1 · Foundations', 'resources/W1_Foundations_Summary_and_Transcript.pdf'],
    ['Week 2 · Nash Equilibrium', 'resources/W2_Dominance_Nash_Worked_Examples.pdf'],
    ['Week 3 · Mixed Strategies', 'resources/W3_Mixed_Strategies_Visual_Guide.pdf'],
    ['Week 4 · Prisoner’s Dilemma', 'resources/W4_Prisoners_Dilemma_Cases.pdf'],
    ['Week 5 · Repeated Games', 'resources/W5_Repeated_Games_and_Report_Brief.pdf'],
    ['Week 6 · Sequential Games', 'resources/W6_Sequential_Games_Backward_Induction.pdf'],
    ['Week 7 · Pricing & Auctions', 'resources/W7_Negotiation_Briefs_Vendor_and_Buyer.pdf'],
    ['Week 8 · Security & Capstone', 'resources/W8_Standards_Capstone_Brief_and_Checklist.pdf'],
    ['Marking Rubrics', 'resources/SOLO_Marking_Rubrics_and_Survey.pdf']
  ];

  function renderResources(root) {
    const prefix = GTRouter.isHTTP ? '/' : '';
    root.innerHTML = `
      <div class="section-head" style="margin-top:0;">
        <div><h2 style="font-size:1.55rem;">Downloadable Notes</h2><p>Short, printable PDF guides for every week.</p></div>
        <span class="chip chip-blue">10 PDFs</span>
      </div>
      <div class="grid g-2">
        ${PDFS.map(([title, url]) => `
          <a class="card card-link flex justify-between items-center gap-1" href="${prefix}${url}" target="_blank" style="color:inherit;border-left:4px solid #2563eb;">
            <strong>📄 ${GTGame.esc(title)}</strong>
            <span class="chip chip-blue">Open</span>
          </a>`).join('')}
      </div>
    `;
  }

  global.GTViews = global.GTViews || {};
  global.GTViews.resources = renderResources;
})(window);
