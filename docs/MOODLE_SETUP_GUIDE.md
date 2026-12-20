# Moodle Setup & Import Guide

You can run this course in **MoodleCloud** (free trial) or **locally offline via Docker**.

## Option A — Local Offline Moodle (Recommended Backup for Live Demo)
```bash
docker compose -f moodle-import/docker-compose.moodle.yml up -d
```
- Open `http://localhost:8080`
- Admin login: `admin` / `ChangeMe123!`

## Option B — MoodleCloud Free Trial
1. Create a free MoodleCloud site and log in as Administrator.
2. **Create Course:** Site administration → Courses → Add a new course
   - Full name: *Playing to Learn: Strategic Thinking and Game Theory for IT and Management Students*
   - Short name: `IS4000-GT-2026`
   - Course format: **Weekly format**, 8 sections
   - Completion tracking: **Yes**

## Import the 74-Question Bank (Exact Categories)
1. Open the course → **More → Question bank → Import**.
2. File format: **Moodle XML format** (recommended) or **GIFT format**.
3. Upload `moodle-import/game-theory-all-questions.xml` (or `.gift`).
4. Verify categories created: `01_Diagnostic_PreTest` (10Q), `02_Week1_Quiz1` (5Q), `03_Week2_Recap` (5Q), `04_Week2_Quiz2` (6Q), `05_Week3_Quiz3` (5Q), `06_Week4_MidCourseTest` (15Q), `07_Week5_Quiz4` (6Q), `08_Week6_Quiz5` (6Q), `09_Week7_Quiz6` (6Q), `10_Diagnostic_PostTest` (10Q).

## Configure Gradebook (Exact 100%)
Follow `moodle-import/course-manifest.json`:
- Weekly Quizzes 1–6 → **20%** (2 attempts allowed, highest grade counts)
- Reflective Journals 1 & 2 (W3, W6) → **15%** (7.5% each, SOLO rubric from `solo-rubrics.json`)
- Forum Participation (W1–W8) → **10%** (2-reply rule)
- Mid-Course Test (W4) → **10%** (15Q, 45 min, 1 attempt)
- Group Strategy Report Wiki (W5) → **15%** (groups of 3–4)
- Final Capstone Case Study (W8) → **30%** (700–800w + peer review)
- Diagnostic Pre/Post-Tests → **0%** (ungraded)

## Embed the 10 HTML5 Games & 8 Practice Tools
Host `course-platform/` on GitHub Pages, Netlify, or Moodle File resource, then add each week's activity via **Add activity → Page (or Label)** with:
```html
<iframe src="https://YOUR-HOST/games/w5-tit-for-tat-tournament.html"
        width="100%" height="620" style="border:1px solid #d5dfec;border-radius:10px;"
        loading="lazy" title="Tit-for-Tat Tournament"></iframe>
```
Upload the corresponding PDF from `course-platform/resources/` as a **File** resource under each week's **Learn** section, and configure badges using `moodle-import/badges-spec.json`.
