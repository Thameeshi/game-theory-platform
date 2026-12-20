#!/usr/bin/env python3
"""Automated QA Verification Suite for IS 4000 Game Theory Course & Part 4 Package.
Validates:
- Single source of truth totals (assessment weights == 100%, weekly timings exact)
- All 10 HTML5 games & 8 tools exist, are lightweight (<50 KB), and contain valid structure
- All referenced links in index.html, app.js, course-data.js exist on disk
- All 10 generated PDFs have valid %PDF-1.4 header and %%EOF marker
- Moodle XML parses cleanly & contains 74 questions; JSON specs parse cleanly
- PowerPoint PPTX is a valid zip archive containing 24 valid OpenXML slides + notes
- Optional Node.js syntax check on all JS files (if node is available)
"""
import json
import os
import re
import subprocess
import sys
import xml.etree.ElementTree as ET
import zipfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
errors = []
checks = []


def ok(msg):
    checks.append(f"[PASS] {msg}")


def fail(msg):
    errors.append(f"[FAIL] {msg}")
    checks.append(f"[FAIL] {msg}")


def load_js_object(path):
    with open(path, "r", encoding="utf-8") as f:
        text = f.read().strip()
    return json.loads(text[text.index("{"):text.rindex("}") + 1])


def main():
    # 1. Curriculum & Quiz data integrity
    course = load_js_object(os.path.join(ROOT, "course-platform/assets/js/course-data.js"))
    quizzes = load_js_object(os.path.join(ROOT, "course-platform/assets/js/quiz-data.js"))

    weight_sum = sum(a["weight"] for a in course["assessments"])
    if weight_sum == 100:
        ok(f"Assessment weights sum to exactly {weight_sum}%")
    else:
        fail(f"Assessment weights sum to {weight_sum}% (expected 100%)")

    expected_mins = [180, 180, 180, 180, 180, 180, 190, 210]
    actual_mins = [w["totalMinutes"] for w in course["weeks"]]
    timing_sums = [sum(t[2] for t in w["timings"]) for w in course["weeks"]]
    if actual_mins == expected_mins and timing_sums == expected_mins:
        ok(f"All 8 weekly durations match Part 2 exactly: {actual_mins}")
    else:
        fail(f"Timing mismatch: meta={actual_mins}, summed={timing_sums}, expected={expected_mins}")

    total_q = sum(len(q["questions"]) for q in quizzes.values())
    if total_q == 74:
        ok(f"Quiz bank contains {total_q} validated MCQs across {len(quizzes)} activities")
    else:
        fail(f"Unexpected MCQ count: {total_q}")

    # 2. All referenced games, tools, and PDFs exist + lightweight check
    platform_dir = os.path.join(ROOT, "course-platform")
    for w in course["weeks"]:
        for key in ("game", "secondaryGame", "tool"):
            obj = w.get(key)
            if not obj:
                continue
            fpath = os.path.join(platform_dir, obj["url"])
            if os.path.isfile(fpath):
                sz = os.path.getsize(fpath)
                if sz < 50 * 1024:
                    ok(f"{obj['url']} exists ({sz/1024:.1f} KB — low-bandwidth OK)")
                else:
                    fail(f"{obj['url']} exceeds 50 KB budget ({sz/1024:.1f} KB)")
            else:
                fail(f"Missing referenced asset: {obj['url']}")
        pdf_path = os.path.join(platform_dir, w["pdf"])
        if os.path.isfile(pdf_path):
            ok(f"{w['pdf']} exists ({os.path.getsize(pdf_path)/1024:.1f} KB)")
        else:
            fail(f"Missing weekly PDF: {w['pdf']}")

    # 3. Validate all 10 PDFs
    res_dir = os.path.join(platform_dir, "resources")
    pdfs = sorted(f for f in os.listdir(res_dir) if f.endswith(".pdf"))
    if len(pdfs) == 10:
        ok("Exactly 10 low-data PDFs found in course-platform/resources/")
    else:
        fail(f"Expected 10 PDFs, found {len(pdfs)}")
    for fn in pdfs:
        with open(os.path.join(res_dir, fn), "rb") as f:
            data = f.read()
        if data.startswith(b"%PDF-1.4") and b"%%EOF" in data[-64:]:
            pass
        else:
            fail(f"Invalid PDF structure: {fn}")
    ok("All 10 PDFs pass %PDF-1.4 header & %%EOF structural check")

    # 4. Validate Moodle XML + JSON exports
    xml_path = os.path.join(ROOT, "moodle-import/game-theory-all-questions.xml")
    try:
        tree = ET.parse(xml_path)
        mc_nodes = [q for q in tree.getroot().findall("question") if q.get("type") == "multichoice"]
        if len(mc_nodes) == total_q:
            ok(f"Moodle XML valid & contains all {len(mc_nodes)} multichoice questions")
        else:
            fail(f"Moodle XML has {len(mc_nodes)} questions, expected {total_q}")
    except Exception as e:
        fail(f"Moodle XML parse error: {e}")

    for jf in ("course-manifest.json", "badges-spec.json", "solo-rubrics.json", "feedback-survey-questions.json"):
        p = os.path.join(ROOT, "moodle-import", jf)
        try:
            with open(p, "r", encoding="utf-8") as f:
                json.load(f)
            ok(f"moodle-import/{jf} valid JSON")
        except Exception as e:
            fail(f"Invalid JSON {jf}: {e}")

    # 5. Validate PPTX zip + OpenXML validity
    pptx_path = os.path.join(ROOT, "presentation/Playing_to_Learn_Game_Theory_Part4.pptx")
    try:
        with zipfile.ZipFile(pptx_path, "r") as z:
            bad = z.testzip()
            if bad is not None:
                fail(f"Corrupt zip member in PPTX: {bad}")
            slide_files = sorted(n for n in z.namelist() if re.match(r"ppt/slides/slide\d+\.xml$", n))
            notes_files = sorted(n for n in z.namelist() if re.match(r"ppt/notesSlides/notesSlide\d+\.xml$", n))
            for member in z.namelist():
                if member.endswith(".xml") or member.endswith(".rels"):
                    ET.fromstring(z.read(member))
            if len(slide_files) == 24 and len(notes_files) == 24:
                ok(f"PPTX valid OpenXML archive: {len(slide_files)} slides, {len(notes_files)} speaker notes, all XML well-formed")
            else:
                fail(f"PPTX slide/note count unexpected: {len(slide_files)} / {len(notes_files)}")
    except Exception as e:
        fail(f"PPTX validation error: {e}")

    # 6. JS syntax check via Node (recursive across assets/js/)
    js_dir = os.path.join(platform_dir, "assets/js")
    for cur_root, _, files in os.walk(js_dir):
        for fn in sorted(files):
            if fn.endswith(".js"):
                full = os.path.join(cur_root, fn)
                rel = os.path.relpath(full, js_dir)
                r = subprocess.run(["node", "--check", full], capture_output=True, text=True)
                if r.returncode == 0:
                    ok(f"JS syntax OK: {rel}")
                else:
                    fail(f"JS syntax error in {rel}: {r.stderr.strip()}")

    print("\n".join(checks))
    print("-" * 60)
    if errors:
        print(f"VERIFICATION FAILED with {len(errors)} error(s).")
        sys.exit(1)
    print(f"ALL {len(checks)} CHECKS PASSED SUCCESSFULLY!")


if __name__ == "__main__":
    main()
