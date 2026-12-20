#!/usr/bin/env python3
"""Pure-Python PDF 1.4 generator for all 10 low-data downloadable course PDFs.
Zero external dependencies. Reads single source of truth from course-data.js.
"""
import json
import os
import re
import textwrap

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(ROOT, "course-platform", "resources")


def load_js_object(path):
    with open(path, "r", encoding="utf-8") as f:
        text = f.read().strip()
    start = text.index("{")
    end = text.rindex("}") + 1
    return json.loads(text[start:end])


def pdf_escape(s):
    # Replace unicode typography with ASCII-safe equivalents for built-in Helvetica
    repl = {
        "\u2014": "-", "\u2013": "-", "\u2018": "'", "\u2019": "'",
        "\u201c": '"', "\u201d": '"', "\u2022": "-", "\u00d7": "x",
        "\u2192": "->", "\u2190": "<-", "\u2265": ">=", "\u2264": "<=",
        "\u00a0": " ", "\u2026": "...", "\u2605": "*", "\u2713": "OK",
        "\u2212": "-", "\u00b7": "|",
    }
    for k, v in repl.items():
        s = s.replace(k, v)
    s = s.encode("latin-1", "replace").decode("latin-1")
    return s.replace("\\", "\\\\").replace("(", "\\(").replace(")", "\\)")


class SimplePDF:
    """Minimal reliable multi-page PDF 1.4 builder with Helvetica & brand styling."""
    W, H = 595, 842  # A4
    MARGIN = 46

    def __init__(self, title, subtitle):
        self.title = title
        self.subtitle = subtitle
        self.pages = []
        self.cur = []
        self.y = self.H - 96
        self._start_page(first=True)

    def _start_page(self, first=False):
        cmds = []
        if first:
            # Header banner (Royal Navy-Blue + Orange accent strip)
            cmds.append("0.043 0.110 0.251 rg")
            cmds.append(f"0 {self.H - 78} {self.W} 78 re f")
            # Vibrant Orange accent strip
            cmds.append("0.976 0.451 0.086 rg")
            cmds.append(f"0 {self.H - 83} {self.W} 5 re f")
            # Header text
            cmds.append("1 1 1 rg")
            cmds.append(f"BT /F2 15 Tf {self.MARGIN} {self.H - 36} Td ({pdf_escape(self.title[:68])}) Tj ET")
            cmds.append("0.92 0.95 1 rg")
            cmds.append(f"BT /F1 9.5 Tf {self.MARGIN} {self.H - 56} Td ({pdf_escape(self.subtitle[:96])}) Tj ET")
            self.y = self.H - 108
        else:
            cmds.append("0.118 0.227 0.373 rg")
            cmds.append(f"0 {self.H - 32} {self.W} 32 re f")
            cmds.append("1 1 1 rg")
            cmds.append(f"BT /F2 9.5 Tf {self.MARGIN} {self.H - 20} Td ({pdf_escape(self.title[:80])}) Tj ET")
            self.y = self.H - 56
        self.cur = cmds

    def _ensure(self, needed):
        if self.y - needed < 52:
            self.pages.append(self.cur)
            self._start_page(first=False)

    def heading(self, text):
        self._ensure(28)
        self.y -= 6
        self.cur.append("0.976 0.451 0.086 rg")
        self.cur.append(f"{self.MARGIN} {self.y - 4} 5 15 re f")
        self.cur.append("0.114 0.306 0.847 rg")
        self.cur.append(f"BT /F2 12 Tf {self.MARGIN + 11} {self.y} Td ({pdf_escape(text)}) Tj ET")
        self.y -= 20

    def paragraph(self, text, size=9.8, indent=0, bold=False, color="0.08 0.13 0.21"):
        font = "/F2" if bold else "/F1"
        max_chars = max(35, int((self.W - 2 * self.MARGIN - indent) / (size * 0.51)))
        lines = textwrap.wrap(text, width=max_chars) or [""]
        self._ensure(len(lines) * (size + 4) + 6)
        self.cur.append(f"{color} rg")
        for ln in lines:
            self.cur.append(f"BT {font} {size} Tf {self.MARGIN + indent} {self.y} Td ({pdf_escape(ln)}) Tj ET")
            self.y -= (size + 4.2)
        self.y -= 4

    def bullet(self, text, size=9.6):
        self._ensure(20)
        self.cur.append("0.051 0.580 0.533 rg")
        self.cur.append(f"BT /F2 {size} Tf {self.MARGIN + 4} {self.y} Td (-) Tj ET")
        self.paragraph(text, size=size, indent=16)

    def callout(self, title, body):
        max_chars = 78
        lines = textwrap.wrap(body, width=max_chars)
        h = 26 + len(lines) * 13
        self._ensure(h + 10)
        self.cur.append("1.0 0.949 0.910 rg")
        self.cur.append(f"{self.MARGIN} {self.y - h + 8} {self.W - 2*self.MARGIN} {h} re f")
        self.cur.append("0.976 0.451 0.086 rg")
        self.cur.append(f"{self.MARGIN} {self.y - h + 8} 5 {h} re f")
        self.y -= 4
        self.cur.append("0.043 0.110 0.251 rg")
        self.cur.append(f"BT /F2 9.8 Tf {self.MARGIN + 13} {self.y} Td ({pdf_escape(title)}) Tj ET")
        self.y -= 14
        self.cur.append("0.15 0.22 0.32 rg")
        for ln in lines:
            self.cur.append(f"BT /F1 9.2 Tf {self.MARGIN + 13} {self.y} Td ({pdf_escape(ln)}) Tj ET")
            self.y -= 13
        self.y -= 10

    def table(self, headers, rows, widths):
        row_h = 18
        total_w = sum(widths)
        self._ensure(row_h * 2 + 12)
        # Header
        x = self.MARGIN
        self.cur.append("0.118 0.227 0.373 rg")
        self.cur.append(f"{self.MARGIN} {self.y - 14} {total_w} {row_h} re f")
        self.cur.append("1 1 1 rg")
        for h, w in zip(headers, widths):
            self.cur.append(f"BT /F2 8.6 Tf {x + 5} {self.y - 8} Td ({pdf_escape(str(h)[:int(w/4.8)])}) Tj ET")
            x += w
        self.y -= row_h
        for ri, row in enumerate(rows):
            # Wrap each cell
            wrapped = [textwrap.wrap(str(c), width=max(8, int(w / 4.7))) or [""] for c, w in zip(row, widths)]
            nlines = max(len(wl) for wl in wrapped)
            rh = max(16, nlines * 11.5 + 5)
            self._ensure(rh + 8)
            if ri % 2 == 1:
                self.cur.append("0.95 0.97 0.99 rg")
                self.cur.append(f"{self.MARGIN} {self.y - rh + 4} {total_w} {rh} re f")
            self.cur.append("0.83 0.87 0.92 RG 0.5 w")
            self.cur.append(f"{self.MARGIN} {self.y - rh + 4} {total_w} {rh} re S")
            x = self.MARGIN
            self.cur.append("0.08 0.13 0.21 rg")
            for wl, w in zip(wrapped, widths):
                ly = self.y - 7
                for ln in wl:
                    self.cur.append(f"BT /F1 8.4 Tf {x + 5} {ly} Td ({pdf_escape(ln)}) Tj ET")
                    ly -= 11
                x += w
            self.y -= rh
        self.y -= 10

    def save(self, path):
        self.pages.append(self.cur)
        total = len(self.pages)
        # Add footers
        for idx, p in enumerate(self.pages, 1):
            p.append("0.80 0.85 0.90 RG 0.5 w")
            p.append(f"{self.MARGIN} 36 m {self.W - self.MARGIN} 36 l S")
            p.append("0.35 0.42 0.50 rg")
            p.append(f"BT /F1 8 Tf {self.MARGIN} 23 Td (IS 4000 Educational Technology | Group 01 | Low-Bandwidth Course Resource) Tj ET")
            p.append(f"BT /F1 8 Tf {self.W - self.MARGIN - 54} 23 Td (Page {idx} of {total}) Tj ET")

        # Assemble PDF objects
        objs = []
        def add_obj(body):
            objs.append(body)
            return len(objs)

        catalog_id = add_obj("")
        pages_id = add_obj("")
        f1_id = add_obj("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>")
        f2_id = add_obj("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>")

        page_ids = []
        for p in self.pages:
            stream = "\n".join(p).encode("latin-1", "replace")
            c_id = add_obj(f"<< /Length {len(stream)} >>\nstream\n".encode("latin-1") + stream + b"\nendstream")
            p_id = add_obj(
                f"<< /Type /Page /Parent {pages_id} 0 R /MediaBox [0 0 {self.W} {self.H}] "
                f"/Resources << /Font << /F1 {f1_id} 0 R /F2 {f2_id} 0 R >> >> /Contents {c_id} 0 R >>"
            )
            page_ids.append(p_id)

        kids = " ".join(f"{pid} 0 R" for pid in page_ids)
        objs[catalog_id - 1] = f"<< /Type /Catalog /Pages {pages_id} 0 R >>"
        objs[pages_id - 1] = f"<< /Type /Pages /Kids [{kids}] /Count {len(page_ids)} >>"

        buf = bytearray(b"%PDF-1.4\n%\xe2\xe3\xcf\xd3\n")
        offsets = [0]
        for i, body in enumerate(objs, 1):
            offsets.append(len(buf))
            raw = body if isinstance(body, bytes) else body.encode("latin-1")
            buf.extend(f"{i} 0 obj\n".encode("latin-1"))
            buf.extend(raw)
            buf.extend(b"\nendobj\n")

        xref_pos = len(buf)
        buf.extend(f"xref\n0 {len(objs) + 1}\n0000000000 65535 f \n".encode("latin-1"))
        for off in offsets[1:]:
            buf.extend(f"{off:010d} 00000 n \n".encode("latin-1"))
        buf.extend(
            f"trailer\n<< /Size {len(objs) + 1} /Root {catalog_id} 0 R >>\nstartxref\n{xref_pos}\n%%EOF\n".encode("latin-1")
        )
        os.makedirs(os.path.dirname(path), exist_ok=True)
        with open(path, "wb") as f:
            f.write(buf)


def build_all():
    course = load_js_object(os.path.join(ROOT, "course-platform", "assets", "js", "course-data.js"))
    os.makedirs(OUT_DIR, exist_ok=True)

    # 1. Syllabus & Assessment Plan
    pdf = SimplePDF(
        "Course Syllabus & Assessment Plan",
        "Playing to Learn: Strategic Thinking & Game Theory | IS 4000 | Group 01",
    )
    pdf.heading("Course Overview")
    pdf.paragraph(
        f"Title: {course['meta']['courseTitle']}. Designed for second-year B.Sc. (Hons) IT & Management "
        "undergraduates in Sri Lanka. Delivery is fully online and asynchronous with 48-hour game windows, "
        "mobile-first lightweight HTML5 games, and one optional 60-minute recorded live drop-in per week."
    )
    pdf.callout("Weekly Pedagogical Pattern", "Every week follows: PLAY (Kolb CE) -> REFLECT (Kolb RO) -> LEARN (Kolb AC) -> PRACTICE (Kolb AE) -> DISCUSS (Social Constructivism).")
    pdf.heading("Course Learning Outcomes (Revised Bloom's Taxonomy)")
    pdf.table(
        ["CLO", "Outcome Statement", "Bloom Level", "Weeks"],
        [[f"CLO {c['id']}", c["text"], c["bloom"], ", ".join(f"W{w}" for w in c["weeks"])] for c in course["clos"]],
        [42, 286, 105, 70],
    )
    pdf.heading("Assessment Breakdown (Total = 100%)")
    pdf.table(
        ["Assessment", "Type & Safeguards", "When", "Weight"],
        [[a["name"], a["type"], a["when"], f"{a['weight']}%"] for a in course["assessments"]],
        [145, 225, 85, 48],
    )
    pdf.heading("Teaching Team (Group 01)")
    pdf.table(
        ["Name", "Index No.", "Weeks Owned", "Focus Area"],
        [[m["name"], m["index"], m["weeks"], m["focus"]] for m in course["meta"]["members"]],
        [120, 75, 78, 230],
    )
    pdf.save(os.path.join(OUT_DIR, "Course_Syllabus_and_Assessment_Plan.pdf"))

    # 2–9. Weekly PDF Packs
    extra_sections = {
        "w1": ("Video Transcript Summary & Worked 2x2 Example", "Example: Two rival Colombo laptop shops set prices (High or Cut). Both High = (60, 60). Both Cut = (20, 20). One cuts while other holds High = (80, 10). Notice Row payoff always appears first."),
        "w2": ("Plain-Language Nash (1950) & Focal Points", "John Nash showed that strategic games settle at combinations where no player wants to switch alone. In coordination games like the Canteen Meet-up, shared habits create focal points (Schelling points)."),
        "w3": ("Simple Fractions Guide (No Calculus)", "In a symmetric matching game (Penalty Shootout), mixing 1/2 Left and 1/2 Right makes the keeper indifferent. Avoid neat human patterns like L-R-L-R or LL-RR."),
        "w4": ("Three Classic Real-Life Prisoner's Dilemmas", "1) Price wars between competing shops; 2) Free-riding in university group assignments; 3) Peak-hour shared hostel Wi-Fi congestion. Changing payoffs via contracts or peer checks restores cooperation."),
        "w5": ("Week 5 Group Strategy Report Brief (15%)", "In groups of 3 or 4, submit a 1-page wiki page comparing your Tit-for-Tat Tournament scores, explaining why your winning strategy thrived (nice, retaliatory, forgiving, clear) or failed against rivals."),
        "w6": ("Market-Entry Backward Induction Worked Example", "An entrant chooses Stay Out (0, 10) or Enter. If Enter, incumbent chooses Accommodate (4, 5) or Price War (-2, -1). Fold from the end: incumbent prefers 5 > -1, so Price War is non-credible; entrant enters!"),
        "w7": ("Private Negotiation Role-Play Briefs", "VENDOR BRIEF: Minimum acceptable price Rs. 8.5M/yr; prefers 3-yr SLA lock-in. BUYER BRIEF (University IT): Max approved budget Rs. 11.0M/yr; alternative vendor quoted Rs. 10.2M (your BATNA). Agree on price & support in 48h forum chat."),
        "w8": ("Final Capstone Case Study Brief (30%, 700-800 words)", "Pick ONE: (A) Pricing duel between two online shops; (B) Network security patching decision; (C) Developer platform competing against a rival. Apply >=3 course concepts, justify a strategy, and note 1 model limitation."),
    }
    pdf_names = {
        "w1": "W1_Foundations_Summary_and_Transcript.pdf",
        "w2": "W2_Dominance_Nash_Worked_Examples.pdf",
        "w3": "W3_Mixed_Strategies_Visual_Guide.pdf",
        "w4": "W4_Prisoners_Dilemma_Cases.pdf",
        "w5": "W5_Repeated_Games_and_Report_Brief.pdf",
        "w6": "W6_Sequential_Games_Backward_Induction.pdf",
        "w7": "W7_Negotiation_Briefs_Vendor_and_Buyer.pdf",
        "w8": "W8_Standards_Capstone_Brief_and_Checklist.pdf",
    }

    for w in course["weeks"]:
        p = SimplePDF(
            f"Week {w['num']}: {w['title']}",
            f"Major Topic: {w['majorTopic']} | Duration: {w['totalMinutes']} min | CLOs: {', '.join(map(str, w['clos']))}",
        )
        p.heading("Lesson Aim & Weekly Rhythm")
        p.paragraph(w["aim"])
        p.table(
            ["Stage", "Activity Description", "Minutes"],
            [[t[0], t[1], f"{t[2]} min"] for t in w["timings"]] + [["TOTAL", "Asynchronous self-paced workload", f"{w['totalMinutes']} min"]],
            [95, 345, 63],
        )
        p.heading("Core Theory Summary (Low-Data Study Notes)")
        for n in w["notes"]:
            p.bullet(n)
        ex_t, ex_b = extra_sections[w["id"]]
        p.callout(ex_t, ex_b)
        p.heading(f"Video Companion & Transcript Summary ({w['video']['length']})")
        p.paragraph(f"Title: {w['video']['title']}", bold=True)
        p.paragraph(w["video"]["transcriptSummary"])
        p.heading("Interactive Self-Check & Discussion")
        p.callout("Quick Self-Check (Tick after playing)", f"[ ] Played {w['game']['title']}   [ ] Completed {w['tool']['title']}   [ ] Flipped interactive study cards inside Stratego Lab")
        for rp in w["reflectPrompts"]:
            p.bullet(rp)
        p.paragraph(f"Forum Task (2-reply rule): {w['forumPrompt']}", bold=True)
        p.paragraph(f"Optional Live Drop-in: {w['dropIn']}", color="0.32 0.40 0.49")
        p.save(os.path.join(OUT_DIR, pdf_names[w["id"]]))

    # 10. SOLO Marking Rubrics & Feedback Survey
    rub = SimplePDF(
        "SOLO Marking Rubrics & Pilot Feedback Survey",
        "Constructive Alignment Instruments | Journals 1 & 2, Forum, Wiki, Capstone & Survey",
    )
    rub.heading("SOLO Taxonomy Rubric — Reflective Journals 1 & 2 (7.5% each)")
    rub.table(
        ["SOLO Level", "Marks", "Descriptor"],
        [
            ["Prestructural", "0-29%", "Off-topic or no reference to game experience."],
            ["Unistructural", "30-49%", "Describes one game event with minimal theory link."],
            ["Multistructural", "50-64%", "Lists several concepts accurately without connecting them."],
            ["Relational", "65-79%", "Connects personal play choices clearly to theory & IT/business context."],
            ["Extended Abstract", "80-100%", "Transfers insight to a novel decision and evaluates assumptions/limits."],
        ],
        [105, 60, 338],
    )
    rub.heading("Capstone Case Study Rubric (30% — 700 to 800 words)")
    rub.table(
        ["Criterion", "Weight", "Extended-Abstract Standard"],
        [
            ["Game Description & Framing", "20%", "Clearly names players, strategies, payoffs, information & form."],
            ["Correct Use of >=3 Concepts", "35%", "Accurately applies dominance, Nash, PD, repetition, trees or auctions."],
            ["Justified Recommendation", "25%", "Clear, actionable IT/management strategy backed by logical payoffs."],
            ["Model Limitations & Peer Check", "20%", "Honest critique of what the simplified model leaves out + peer checklist."],
        ],
        [145, 55, 303],
    )
    rub.heading("Forum Participation (10%) & Group Strategy Wiki (15%)")
    rub.bullet("Forum (10%): Original post applies week's concept to a concrete example (60%) + two constructive peer replies (40%).")
    rub.bullet("Group Wiki (15%): Strategy clarity & rule logic (25%), tournament data comparison (25%), game-theoretic explanation (35%), concise 1-page presentation (15%).")
    rub.heading("Post-Course Pilot Feedback Survey (Likert 1-5 + Open-Ended)")
    survey_items = [
        "1. The playable games helped me understand concepts better than lectures alone.",
        "2. Moving from Play -> Reflect -> Learn -> Practice -> Discuss felt logical.",
        "3. Pages, PDFs, and games loaded smoothly on my mobile device / limited data.",
        "4. Auto-graded quiz feedback helped correct my misunderstandings quickly.",
        "5. Enjoyment activities (polls, leaderboards, badges) kept me motivated.",
        "6. Open-ended: Which single week/game was most valuable, and why?",
        "7. Open-ended: What one technical or content improvement should we make next?",
    ]
    for si in survey_items:
        rub.bullet(si)
    rub.save(os.path.join(OUT_DIR, "SOLO_Marking_Rubrics_and_Survey.pdf"))

    print(f"Generated 10 low-data PDFs in {OUT_DIR}")


if __name__ == "__main__":
    build_all()
