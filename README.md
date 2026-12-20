# Playing to Learn: Strategic Thinking & Game Theory (IS 4000 — Group 01)

Complete, offline-first, Moodle-ready online course implementation and Part 4 presentation package for **IS 4000 – Educational Technology** (B.Sc. (Hons) in Information Technology & Management).

> **Module Code Note:** The assessment brief PDF filename reads `IS 4510`, while the PDF header and submitted reports (Parts 1–3) use `IS 4000`. All generated materials consistently use `IS 4000`; confirm with the module examiner if needed before presenting.

## Group 01 Members
| Student Name | Index Number | Course Slice | Live Demo Segment |
| --- | --- | --- | --- |
| Senadheera S.T.S | `225101X` | Weeks 1–2 | Course Hub, Demo Mode, W2 Best-Response Matrix |
| Perera K.H.M | `225119J` | Weeks 3–4 | Theories, Penalty Shootout, Share or Steal |
| Demindi K A C | `225118F` | Weeks 5–6 | Tit-for-Tat Tournament, Coin Race, Tree Builder |
| Mewanmith M.P.S | `225071D` | Weeks 7–8 | Guard the Servers, Capstone, Gradebook & Pilot Plan |

## Quick Start (Zero Installation Required)
1. **Launch the interactive course immediately (works offline):**
   - Double-click `course-platform/index.html` in Chrome, Safari, Edge, or Firefox.
   - Click **Demo Mode: ON** in the top navigation bar to populate realistic sample progress, quiz scores, SOLO-graded journals, wiki content, forum posts, and badges.
2. **Open the Part 4 PowerPoint presentation:**
   - Open `presentation/Playing_to_Learn_Game_Theory_Part4.pptx` (24 widescreen 16:9 slides with speaker notes).
3. **Import into Moodle LMS (MoodleCloud or Local Docker):**
   - Follow [`docs/MOODLE_SETUP_GUIDE.md`](docs/MOODLE_SETUP_GUIDE.md).
   - Ready-to-import files live in `moodle-import/` (`game-theory-all-questions.xml`, `.gift`, `badges-spec.json`, `solo-rubrics.json`, `docker-compose.moodle.yml`).

## Repository Structure
- `course-platform/` — Zero-dependency, mobile-first LMS companion platform
  - `index.html` / `week.html` — Course Hub & dynamic 5-stage Lesson Viewer
  - `games/` — All **10 standalone HTML5 games** (Moodle iframe-ready, <35 KB each)
  - `tools/` — All **8 H5P-style interactive practice tools**
  - `resources/` — **10 downloadable low-data PDFs** (syllabus, W1–W8 notes/briefs, SOLO rubrics & survey)
  - `assets/` — Design tokens, responsive CSS, SVG course map, state store, curriculum & 74-MCQ bank
- `moodle-import/` — Moodle XML & GIFT question banks, manifests, SOLO rubrics, survey & optional Docker Compose
- `presentation/` — `Playing_to_Learn_Game_Theory_Part4.pptx` + `slide_content_summary.md`
- `docs/` — Architecture, Moodle setup guide, Presenter scripts (4× 10 min + Q&A), and Video scripts
- `scripts/` — Reproducible pure-Python builders (`build_pdfs.py`, `build_moodle_exports.py`, `build_pptx.py`, `verify_all.py`)

## Regenerate & Verify Everything
```bash
python3 scripts/build_pdfs.py
python3 scripts/build_moodle_exports.py
python3 scripts/build_pptx.py
python3 scripts/verify_all.py
```
