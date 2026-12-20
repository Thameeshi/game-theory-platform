# System Architecture & Pedagogical Mapping

## 1. Design Goals
- **Pedagogy first:** Every weekly lesson enforces **Play → Reflect → Learn → Practice → Discuss** (Kolb CE → RO → AC → AE + Social Constructivism + Cognitivism + Behaviourism).
- **Sri Lankan low-bandwidth reality (Hayashi et al., 2020, 2022):** Zero external CDN calls, system font stack, inline SVGs, printable low-data PDFs for every week, and `<35 KB` single-file HTML5 simulations.
- **Dual-mode portability:** Every game and tool runs cleanly **standalone** (offline laptop/phone) AND inside a **Moodle `<iframe>`** using a lightweight `window.postMessage` completion bridge (`gt-game-event`).
- **Single source of truth:** `course-platform/assets/js/course-data.js` and `quiz-data.js` feed the Web Platform, PDF generator, Moodle XML/GIFT exporter, and verification suite so numbers never drift.

## 2. Layered Architecture
```
[Single Source of Truth]  course-data.js + quiz-data.js (6 CLOs, 8 weeks, 74 MCQs)
           │
           ├──▶ [Course Companion Web App]  index.html + week.html + store.js (localStorage + Demo Mode)
           │        ├── 10 standalone HTML5 games (course-platform/games/)
           │        └── 8 standalone practice tools (course-platform/tools/)
           │
           ├──▶ [Low-Data Print Layer]  scripts/build_pdfs.py → 10 PDF 1.4 study packs
           │
           ├──▶ [Moodle Export Layer]   scripts/build_moodle_exports.py → XML, GIFT, JSON specs, Docker Compose
           │
           └──▶ [Presentation Layer]    scripts/build_pptx.py → 24-slide 16:9 OpenXML PPTX + notes
```

## 3. Data Persistence & Moodle Bridge
- Local demo state uses `localStorage` under `gt_course_state_v1`.
- Embedded HTML5 games emit `window.parent.postMessage({ type: 'gt-game-event', weekId, completeStage, badgeId, statKey, statVal }, '*')` on completion — unlocking badges and marking stages complete automatically in the parent Lesson Viewer.
- When embedded inside Moodle, instructors track official grading through Moodle's native Gradebook using the imported XML/GIFT quizzes, Journals, Wiki, Forums, and Capstone Assignment.
