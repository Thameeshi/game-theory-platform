#!/usr/bin/env python3
"""Pure-Python OpenXML (.pptx) generator for Part 4 Oral Presentation & Demo.
Zero external dependencies. Produces a valid 16:9 widescreen PowerPoint deck
with styled headers, cards, tables, visual charts, and per-slide speaker notes.
"""
import os
import zipfile
from xml.sax.saxutils import escape

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_PATH = os.path.join(ROOT, "presentation", "Playing_to_Learn_Game_Theory_Part4.pptx")
SUMMARY_PATH = os.path.join(ROOT, "presentation", "slide_content_summary.md")

# 16:9 slide size in EMUs (1 inch = 914400 EMU)
SW = 12192000  # 13.333 in
SH = 6858000   # 7.5 in

NAVY = "1E3A5F"
TEAL = "0D9488"
GOLD = "D97706"
SLATE = "334155"
MUTED = "64748B"
BG = "F4F7FB"
WHITE = "FFFFFF"
SOFT_NAVY = "E6EEF8"
SOFT_TEAL = "E3F6F4"
SOFT_GOLD = "FEF3C7"
BORDER = "CBD5E1"
GREEN = "059669"


def emu(inches):
    return int(round(inches * 914400))


def rect_xml(sp_id, x, y, w, h, fill=None, line=None, radius=False, text_paras=None, anchor="t", pad=(0.14, 0.08, 0.14, 0.08), line_w=12700):
    geom = "roundRect" if radius else "rect"
    av = '<a:avLst><a:gd name="adj" fmla="val 6000"/></a:avLst>' if radius else '<a:avLst/>'
    fill_xml = f'<a:solidFill><a:srgbClr val="{fill}"/></a:solidFill>' if fill else '<a:noFill/>'
    ln_xml = f'<a:ln w="{line_w}"><a:solidFill><a:srgbClr val="{line}"/></a:solidFill></a:ln>' if line else '<a:ln><a:noFill/></a:ln>'
    body_xml = ""
    if text_paras is not None:
        l, t, r, b = [emu(v) for v in pad]
        p_xml = []
        for p in text_paras:
            txt = escape(p.get("text", ""))
            sz = int(p.get("size", 14) * 100)
            color = p.get("color", "142235")
            bold = "1" if p.get("bold") else "0"
            italic = "1" if p.get("italic") else "0"
            align = p.get("align", "l")
            sb = int(p.get("space_before", 0) * 100)
            sa = int(p.get("space_after", 4) * 100)
            bullet = p.get("bullet", False)
            bu_xml = '<a:buClr><a:srgbClr val="0D9488"/></a:buClr><a:buChar char="•"/>' if bullet else '<a:buNone/>'
            mar = ' marL="228600" indent="-171450"' if bullet else ''
            p_xml.append(
                f'<a:p><a:pPr algn="{align}"{mar}>'
                f'<a:spcBef><a:spcPts val="{sb}"/></a:spcBef>'
                f'<a:spcAft><a:spcPts val="{sa}"/></a:spcAft>'
                f'{bu_xml}</a:pPr>'
                f'<a:r><a:rPr lang="en-US" sz="{sz}" b="{bold}" i="{italic}" dirty="0">'
                f'<a:solidFill><a:srgbClr val="{color}"/></a:solidFill>'
                f'<a:latin typeface="Calibri"/></a:rPr><a:t>{txt}</a:t></a:r>'
                f'<a:endParaRPr lang="en-US" sz="{sz}" dirty="0"/></a:p>'
            )
        body_xml = (
            f'<p:txBody><a:bodyPr wrap="square" anchor="{anchor}" lIns="{l}" tIns="{t}" rIns="{r}" bIns="{b}"/>'
            f'<a:lstStyle/>{"".join(p_xml)}</p:txBody>'
        )
    else:
        body_xml = '<p:txBody><a:bodyPr/><a:lstStyle/><a:p/></p:txBody>'
    return (
        f'<p:sp><p:nvSpPr><p:cNvPr id="{sp_id}" name="Shape {sp_id}"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr>'
        f'<p:spPr><a:xfrm><a:off x="{emu(x)}" y="{emu(y)}"/><a:ext cx="{emu(w)}" cy="{emu(h)}"/></a:xfrm>'
        f'<a:prstGeom prst="{geom}">{av}</a:prstGeom>{fill_xml}{ln_xml}</p:spPr>{body_xml}</p:sp>'
    )


def textbox(sp_id, x, y, w, h, paras, anchor="t", pad=(0.04, 0.02, 0.04, 0.02)):
    return rect_xml(sp_id, x, y, w, h, fill=None, line=None, radius=False, text_paras=paras, anchor=anchor, pad=pad)


def table_xml(sp_id, x, y, w, h, headers, rows, col_fracs, font_pt=10.5):
    col_ws = [int(emu(w) * f) for f in col_fracs]
    grid_cols = "".join(f'<a:gridCol w="{cw}"/>' for cw in col_ws)
    all_rows = [headers] + rows
    row_h = int(emu(h) / max(1, len(all_rows)))
    tr_xml = []
    for ri, row in enumerate(all_rows):
        is_hdr = ri == 0
        fill = NAVY if is_hdr else (WHITE if ri % 2 == 1 else "EEF3F8")
        tc_xml = []
        for cell in row:
            txt = escape(str(cell))
            col = WHITE if is_hdr else "142235"
            bold = "1" if is_hdr else "0"
            sz = int((font_pt + (0.3 if is_hdr else 0)) * 100)
            tc_xml.append(
                f'<a:tc><a:txBody><a:bodyPr wrap="square" anchor="ctr" lIns="76200" tIns="38100" rIns="76200" bIns="38100"/>'
                f'<a:lstStyle/><a:p><a:pPr algn="l"/><a:r><a:rPr lang="en-US" sz="{sz}" b="{bold}" dirty="0">'
                f'<a:solidFill><a:srgbClr val="{col}"/></a:solidFill><a:latin typeface="Calibri"/></a:rPr>'
                f'<a:t>{txt}</a:t></a:r><a:endParaRPr lang="en-US" sz="{sz}" dirty="0"/></a:p></a:txBody>'
                f'<a:tcPr marL="76200" marR="76200" marT="38100" marB="38100" anchor="ctr">'
                f'<a:lnL w="6350"><a:solidFill><a:srgbClr val="{BORDER}"/></a:solidFill></a:lnL>'
                f'<a:lnR w="6350"><a:solidFill><a:srgbClr val="{BORDER}"/></a:solidFill></a:lnR>'
                f'<a:lnT w="6350"><a:solidFill><a:srgbClr val="{BORDER}"/></a:solidFill></a:lnT>'
                f'<a:lnB w="6350"><a:solidFill><a:srgbClr val="{BORDER}"/></a:solidFill></a:lnB>'
                f'<a:solidFill><a:srgbClr val="{fill}"/></a:solidFill></a:tcPr></a:tc>'
            )
        tr_xml.append(f'<a:tr h="{row_h}">{"".join(tc_xml)}</a:tr>')
    return (
        f'<p:graphicFrame><p:nvGraphicFramePr><p:cNvPr id="{sp_id}" name="Table {sp_id}"/>'
        f'<p:cNvGraphicFramePr><a:graphicFrameLocks noGrp="1"/></p:cNvGraphicFramePr><p:nvPr/></p:nvGraphicFramePr>'
        f'<p:xfrm><a:off x="{emu(x)}" y="{emu(y)}"/><a:ext cx="{emu(w)}" cy="{emu(h)}"/></p:xfrm>'
        f'<a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/table">'
        f'<a:tbl><a:tblPr firstRow="1" bandRow="1"><a:tableStyleId>{{5C22544A-7EE6-4342-B048-85BDC9FD1C3A}}</a:tableStyleId></a:tblPr>'
        f'<a:tblGrid>{grid_cols}</a:tblGrid>{"".join(tr_xml)}</a:tbl></a:graphicData></a:graphic></p:graphicFrame>'
    )


class SlideBuilder:
    def __init__(self, section_tag, title, notes="", dark=False):
        self.section_tag = section_tag
        self.title = title
        self.notes = notes
        self.dark = dark
        self.shapes = []
        self._id = 2

        if dark:
            self.shapes.append(rect_xml(self.nid(), 0, 0, 13.333, 7.5, fill=NAVY))
            self.shapes.append(rect_xml(self.nid(), 0, 7.22, 13.333, 0.28, fill=GOLD))
        else:
            self.shapes.append(rect_xml(self.nid(), 0, 0, 13.333, 7.5, fill=BG))
            # Top bar
            self.shapes.append(rect_xml(self.nid(), 0, 0, 13.333, 0.12, fill=NAVY))
            self.shapes.append(rect_xml(self.nid(), 0, 0.12, 13.333, 0.05, fill=GOLD))
            if section_tag:
                self.shapes.append(rect_xml(self.nid(), 0.55, 0.34, 2.9, 0.32, fill=SOFT_TEAL, radius=True,
                    text_paras=[{"text": section_tag.upper(), "size": 9, "bold": True, "color": "0F766E", "align": "ctr", "space_after": 0}],
                    anchor="ctr", pad=(0.06, 0.02, 0.06, 0.02)))
            self.shapes.append(textbox(self.nid(), 0.55, 0.72, 12.2, 0.62,
                [{"text": title, "size": 24, "bold": True, "color": NAVY, "space_after": 0}]))
            # Divider
            self.shapes.append(rect_xml(self.nid(), 0.55, 1.32, 12.23, 0.025, fill=BORDER))

    def nid(self):
        self._id += 1
        return self._id

    def add_footer(self, num, total):
        if self.dark:
            return
        self.shapes.append(rect_xml(self.nid(), 0, 7.08, 13.333, 0.42, fill=NAVY))
        self.shapes.append(textbox(self.nid(), 0.55, 7.13, 9.5, 0.3,
            [{"text": "IS 4000 Educational Technology  |  Group 01  |  Playing to Learn: Game Theory", "size": 9.5, "color": "DCE6F2", "space_after": 0}], anchor="ctr"))
        self.shapes.append(textbox(self.nid(), 11.4, 7.13, 1.38, 0.3,
            [{"text": f"{num} / {total}", "size": 9.5, "bold": True, "color": "FDE68A", "align": "r", "space_after": 0}], anchor="ctr"))

    def card(self, x, y, w, h, heading, bullets=None, body=None, fill=WHITE, accent=TEAL, h_size=14, b_size=11.5):
        self.shapes.append(rect_xml(self.nid(), x, y, w, h, fill=fill, line=BORDER, radius=True))
        self.shapes.append(rect_xml(self.nid(), x, y + 0.04, 0.075, h - 0.08, fill=accent))
        paras = [{"text": heading, "size": h_size, "bold": True, "color": NAVY, "space_after": 6}]
        if body:
            paras.append({"text": body, "size": b_size, "color": SLATE, "space_after": 5})
        if bullets:
            for b in bullets:
                paras.append({"text": b, "size": b_size, "color": SLATE, "bullet": True, "space_after": 4.5})
        self.shapes.append(textbox(self.nid(), x + 0.18, y + 0.14, w - 0.3, h - 0.24, paras))

    def table(self, x, y, w, h, headers, rows, col_fracs, font_pt=10):
        self.shapes.append(table_xml(self.nid(), x, y, w, h, headers, rows, col_fracs, font_pt=font_pt))

    def to_slide_xml(self):
        return (
            '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            '<p:sld xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" '
            'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" '
            'xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">'
            '<p:cSld><p:spTree>'
            '<p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>'
            '<p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/>'
            '<a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>'
            + "".join(self.shapes) +
            '</p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sld>'
        )

    def to_notes_xml(self):
        nt = escape(self.notes or "")
        return (
            '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            '<p:notes xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" '
            'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" '
            'xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">'
            '<p:cSld><p:spTree>'
            '<p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>'
            '<p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>'
            '<p:sp><p:nvSpPr><p:cNvPr id="2" name="Notes"/><p:cNvSpPr><a:spLocks noGrp="1"/></p:cNvSpPr>'
            '<p:nvPr><p:ph type="body" idx="1"/></p:nvPr></p:nvSpPr><p:spPr/>'
            '<p:txBody><a:bodyPr/><a:lstStyle/><a:p><a:r><a:rPr lang="en-US" sz="1200" dirty="0"/>'
            f'<a:t>{nt}</a:t></a:r></a:p></p:txBody></p:sp>'
            '</p:spTree></p:cSld></p:notes>'
        )


def make_slides():
    slides = []

    # 1. Title Slide
    s = SlideBuilder("", "", notes="Speaker: Group Leader (~30s). Welcome Prof. Sandanayake and classmates. Introduce Group 01 and our theme: Game Theory.", dark=True)
    s.shapes.append(rect_xml(s.nid(), 0.75, 0.9, 4.0, 0.42, fill=TEAL, radius=True,
        text_paras=[{"text": "IS 4000  |  ASSESSMENT PART 4  |  GROUP 01", "size": 10.5, "bold": True, "color": WHITE, "align": "ctr", "space_after": 0}], anchor="ctr"))
    s.shapes.append(textbox(s.nid(), 0.75, 1.55, 11.8, 1.85, [
        {"text": "Playing to Learn: Strategic Thinking", "size": 40, "bold": True, "color": WHITE, "space_after": 4},
        {"text": "and Game Theory", "size": 40, "bold": True, "color": "FDE68A", "space_after": 12},
        {"text": "An Interactive, Low-Bandwidth Online Course for Second-Year B.Sc. (Hons) IT & Management Undergraduates", "size": 18, "color": "DCE6F2", "space_after": 0},
    ]))
    s.shapes.append(rect_xml(s.nid(), 0.75, 3.85, 11.8, 1.75, fill="162D4A", line="355681", radius=True))
    s.table(1.0, 4.08, 11.3, 1.32,
        ["Student Name", "Index Number", "Assigned Course Slice", "Demo Segment"],
        [
            ["Senadheera S.T.S", "225101X", "Weeks 1-2  |  Course Hub & Matrix Tool", "Demo 1: Hub & W2 Matrix"],
            ["Perera K.H.M", "225119J", "Weeks 3-4  |  Theories, Mixed & PD", "Demo 2: Penalty & Share/Steal"],
            ["Demindi K A C", "225118F", "Weeks 5-6  |  Repeated & Sequential", "Demo 3: Tit-for-Tat & Coin Race"],
            ["Mewanmith M.P.S", "225071D", "Weeks 7-8  |  Apps, Eval & Capstone", "Demo 4: Servers & Gradebook"],
        ],
        [0.24, 0.14, 0.36, 0.26], font_pt=10)
    s.shapes.append(textbox(s.nid(), 0.75, 6.05, 11.8, 0.6, [
        {"text": "Module Examiner: Prof. Thanuja Sandanayake   |   B.Sc. (Hons) IT & Management   |   December 2026", "size": 13, "color": "CBD5E1", "space_after": 0}
    ]))
    slides.append(s)

    # 2. Agenda
    s = SlideBuilder("Overview", "Presentation Agenda (7 Required Assessment Components)",
        notes="Quick roadmap showing all 7 required Part 4 sections aligned with the rubric.")
    items = [
        ("1. Introduction", "Topic relevance, problem & target learners", NAVY),
        ("2. Course Plan", "6 CLOs, 5 topics -> 8 weeks & 100% assessment", TEAL),
        ("3. Methodology", "Constructivism, Bloom's, Kolb, SOLO, ADDIE & ASSURE", "2563EB"),
        ("4. Course Design", "Moodle + H5P/HTML5 architecture & UX live demo", GOLD),
        ("5. Activities", "Showcase 10 HTML5 games, 8 tools & social layer", GREEN),
        ("6. Discussion", "Strengths, challenges, honest pilot status & conclusion", NAVY),
        ("7. Reflection", "Lessons learned & next-iteration roadmap", TEAL),
    ]
    for i, (t, d, col) in enumerate(items):
        row, col_i = i // 4, i % 4
        x = 0.55 + col_i * 3.1
        y = 1.75 + row * 2.25
        w = 2.9 if i < 6 else 6.0
        s.card(x, y, w, 1.85, t, body=d, accent=col, h_size=15, b_size=12.5)
    s.shapes.append(textbox(s.nid(), 0.55, 6.25, 12.2, 0.45,
        [{"text": "Format: PowerPoint walkthrough + live offline-safe course demonstration  |  Target timing: 10 min presentation + 5 min Q&A per student", "size": 11.5, "italic": True, "color": MUTED}]))
    slides.append(s)

    # 3. Introduction - Problem & Opportunity
    s = SlideBuilder("1. Introduction", "Why Game Theory Needs Interactive Online Design",
        notes="Highlight Dixit (2005), McMahon (2011), and Sri Lankan university context (Hayashi et al., 2020, 2022).")
    s.card(0.55, 1.7, 3.85, 4.75, "The Problem", accent=GOLD, bullets=[
        "Introductory game theory is often taught via abstract payoff matrices first.",
        "Students lose intuition and natural motivation (Dixit, 2005).",
        "Large cohorts make frequent live classroom experiments hard.",
        "Sri Lankan learners face unequal devices, limited data & power cuts (Hayashi et al., 2020, 2022)."
    ], b_size=12.5)
    s.card(4.74, 1.7, 3.85, 4.75, "Our Unique Advantage", accent=TEAL, bullets=[
        "In most subjects, games are added ON TOP of content.",
        "In Game Theory, THE GAMES ARE THE CONTENT.",
        "Every weekly concept starts with a short playable HTML5 game.",
        "Paired with clear video + PDF explanations to address McMahon's (2011) warning on factual learning."
    ], b_size=12.5)
    s.card(8.93, 1.7, 3.85, 4.75, "Research Questions", accent=NAVY, bullets=[
        "RQ1: Learning needs, difficulties & tech preferences of IT & Mgmt students.",
        "RQ2: Structuring interactive game-based activities online for core subtopics.",
        "RQ3: Extent to which the designed course improves understanding & engagement."
    ], b_size=12.5)
    slides.append(s)

    # 4. Target Learner Group
    s = SlideBuilder("1. Introduction", "Target Learner Group & Three-Part Justification",
        notes="Explain who our learners are and why they fit both subject relevance and online feasibility.")
    s.shapes.append(rect_xml(s.nid(), 0.55, 1.65, 12.23, 0.9, fill=SOFT_NAVY, line=NAVY, radius=True,
        text_paras=[{"text": "Second-year B.Sc. (Hons) in IT & Management Undergraduates  |  Sri Lankan State University  |  Aged 21-24  |  LMS-familiar, No prior game theory needed", "size": 14, "bold": True, "color": NAVY, "align": "ctr", "space_after": 0}], anchor="ctr"))
    s.card(0.55, 2.85, 3.85, 3.65, "Educational Needs", accent=NAVY, bullets=[
        "Future roles involve pricing, vendor negotiation, IT procurement & security.",
        "Builds strategic decision skills early for Year 3-4 strategy & security modules.",
        "Grounded in Osborne (2004) for content accuracy."
    ], b_size=12.5)
    s.card(4.74, 2.85, 3.85, 3.65, "Learning Challenges", accent=GOLD, bullets=[
        "Limited economics background; formal notation acts as an early barrier.",
        "Large class sizes restrict hands-on games.",
        "Bandwidth, shared devices & unstable power require asynchronous access."
    ], b_size=12.5)
    s.card(8.93, 2.85, 3.85, 3.65, "How Our Platform Helps", accent=TEAL, bullets=[
        "Play short games at own pace inside 48-hour windows.",
        "Instant feedback links play directly to formal matrices & trees.",
        "Mobile-first, <100 KB games + downloadable low-data PDFs."
    ], b_size=12.5)
    slides.append(s)

    # 5. Course Plan - 6 CLOs
    s = SlideBuilder("2. Course Plan", "Six Course Learning Outcomes (Revised Bloom's Taxonomy)",
        notes="Walk through how CLOs progress from Remember/Understand in Week 1 to Evaluate/Create in Week 8.")
    s.table(0.55, 1.7, 12.23, 4.35,
        ["CLO", "By the end of 8 weeks, learners will be able to...", "Bloom's Level", "Weeks"],
        [
            ["CLO 1", "Describe a real strategic situation as a game (players, strategies, payoffs, information).", "Remember, Understand", "W1, W8"],
            ["CLO 2", "Construct and read payoff matrices and game trees for simple two-player situations.", "Apply", "W1, W2, W6"],
            ["CLO 3", "Identify dominant strategies and pure Nash equilibria; explain mixed strategies plainly.", "Apply, Analyse", "W2, W3, W4, W8"],
            ["CLO 4", "Explain Prisoner's Dilemma failure and how repetition/reputation sustain cooperation.", "Understand, Analyse", "W4, W5, W7"],
            ["CLO 5", "Solve sequential games by backward induction and evaluate threat credibility.", "Apply, Evaluate", "W6, W8"],
            ["CLO 6", "Apply game theory to pricing, auctions, negotiation, standards & security; justify strategy.", "Analyse, Evaluate, Create", "W7, W8"],
        ],
        [0.08, 0.58, 0.22, 0.12], font_pt=11)
    s.shapes.append(rect_xml(s.nid(), 0.55, 6.22, 12.23, 0.55, fill=SOFT_TEAL, radius=True,
        text_paras=[{"text": "Progressive scaffolding:  Anderson & Krathwohl (2001) Revised Bloom's Taxonomy  +  SOLO Taxonomy rubrics for higher-order written work.", "size": 12, "bold": True, "color": "0F766E", "align": "ctr", "space_after": 0}], anchor="ctr"))
    slides.append(s)

    # 6. Course Plan - 8 Week Roadmap
    s = SlideBuilder("2. Course Plan", "Eight-Week Course Structure (5 Major Topics -> 8 Lessons)",
        notes="Show exact workload totals: 180 min Weeks 1-6, 190 min Week 7, 210 min Week 8.")
    s.table(0.55, 1.68, 12.23, 4.9,
        ["Wk", "Lesson Title", "Major Topic", "Signature HTML5 Game(s)", "Main Assessment", "Time"],
        [
            ["1", "What makes it a game?", "1. Foundations", "Guess 2/3 of the Average", "Pre-test (0%), Quiz 1", "180m"],
            ["2", "Reading the matrix", "2. Dominance & Nash", "The Canteen Meet-up", "Recap, Quiz 2", "180m"],
            ["3", "Keeping them guessing", "2. Dominance & Nash", "Penalty Shootout (12 rnds)", "Quiz 3, Journal 1", "180m"],
            ["4", "The Prisoner's Dilemma", "3. PD & Repeated", "Share or Steal (5/5, 1/1, 8/0)", "Mid-Course Test (10%)", "180m"],
            ["5", "Cooperation over time", "3. PD & Repeated", "Tit-for-Tat Tournament", "Quiz 4, Group Wiki (15%)", "180m"],
            ["6", "Thinking backwards", "4. Sequential Games", "Coin Race + Ultimatum", "Quiz 5, Journal 2", "180m"],
            ["7", "Game theory in marketplace", "5. Business & IT", "Price War + Sealed-Bid Auction", "Quiz 6, Role-Play", "190m"],
            ["8", "Security, standards & review", "5. Business & IT", "Guard the Servers (Role Swap)", "Capstone (30%), Post-test", "210m"],
        ],
        [0.05, 0.22, 0.17, 0.26, 0.22, 0.08], font_pt=9.8)
    slides.append(s)

    # 7. Course Plan - Weekly Rhythm
    s = SlideBuilder("2. Course Plan", "Consistent Weekly Learning Rhythm",
        notes="Explain how predictability lowers cognitive load and supports self-regulated asynchronous study.")
    steps = [
        ("1. PLAY", "10-35 min", "Short HTML5 game before theory", NAVY),
        ("2. REFLECT", "10-20 min", "Guided prompts & Journals (W3/W6)", TEAL),
        ("3. LEARN", "35-50 min", "5-8 min video + low-data PDF notes", "2563EB"),
        ("4. PRACTICE", "20-45 min", "Interactive tool + auto-graded quiz", GOLD),
        ("5. DISCUSS", "20-45 min", "Forum (2 replies) + fun activity", GREEN),
    ]
    for i, (st, tm, desc, col) in enumerate(steps):
        x = 0.55 + i * 2.48
        s.shapes.append(rect_xml(s.nid(), x, 2.1, 2.28, 2.5, fill=WHITE, line=col, radius=True, line_w=25400))
        s.shapes.append(rect_xml(s.nid(), x, 2.1, 2.28, 0.58, fill=col,
            text_paras=[{"text": st, "size": 14, "bold": True, "color": WHITE, "align": "ctr", "space_after": 0}], anchor="ctr"))
        s.shapes.append(textbox(s.nid(), x + 0.12, 2.85, 2.04, 1.55, [
            {"text": tm, "size": 13, "bold": True, "color": col, "align": "ctr", "space_after": 10},
            {"text": desc, "size": 12, "color": SLATE, "align": "ctr", "space_after": 0}
        ], anchor="ctr"))
        if i < 4:
            s.shapes.append(textbox(s.nid(), x + 2.28, 3.05, 0.2, 0.5, [{"text": "▶", "size": 14, "bold": True, "color": MUTED, "align": "ctr"}]))
    s.card(0.55, 5.05, 5.95, 1.45, "Asynchronous Accessibility", accent=TEAL,
        body="All games run inside 48-hour windows with bot/simulated fallbacks, so no student is penalised by power cuts or slow internet.", b_size=12)
    s.card(6.83, 5.05, 5.95, 1.45, "Enjoyment & Social Layer", accent=GOLD,
        body="Weekly playful polls, Equilibrium Gallery, nickname-only leaderboards, funny animated clip, secret badges & end-of-course awards.", b_size=12)
    slides.append(s)

    # 8. Assessment Breakdown (with native bar chart made of rectangles)
    s = SlideBuilder("2. Course Plan", "Balanced Assessment Strategy — Exact 100% Weighting",
        notes="Key Q&A point: 85% individual vs 15% group prevents free-riding while still teaching teamwork.")
    bars = [
        ("Quizzes 1-6", 20, NAVY),
        ("Journals 1-2", 15, TEAL),
        ("Forums W1-8", 10, "2563EB"),
        ("Mid-Test W4", 10, GOLD),
        ("Group Wiki W5", 15, "0F766E"),
        ("Capstone W8", 30, GREEN),
    ]
    s.card(0.55, 1.7, 6.2, 4.9, "Assessment Weight Distribution (%)", body="", accent=NAVY)
    for i, (lbl, val, col) in enumerate(bars):
        bx = 0.9 + i * 0.93
        bh = (val / 30.0) * 3.1
        by = 5.6 - bh
        s.shapes.append(rect_xml(s.nid(), bx, by, 0.68, bh, fill=col))
        s.shapes.append(textbox(s.nid(), bx - 0.05, by - 0.34, 0.78, 0.3,
            [{"text": f"{val}%", "size": 11, "bold": True, "color": col, "align": "ctr", "space_after": 0}]))
        s.shapes.append(textbox(s.nid(), bx - 0.12, 5.68, 0.92, 0.55,
            [{"text": lbl, "size": 8.5, "bold": True, "color": SLATE, "align": "ctr", "space_after": 0}]))

    s.card(7.05, 1.7, 5.73, 2.35, "Individual vs. Group Safeguard", accent=GREEN, bullets=[
        "85% Individual: Quizzes (20%), Journals (15%), Forums (10%), Mid-Test (10%), Capstone (30%).",
        "15% Group: Week 5 Strategy Report Wiki with peer feedback.",
        "Weekly quizzes allow 1 retake (highest counts) to promote mastery."
    ], b_size=11.5)
    s.card(7.05, 4.25, 5.73, 2.35, "Diagnostic Pilot Instruments (0%)", accent=GOLD, bullets=[
        "Week 1 Ungraded Pre-Test (10 parallel MCQs).",
        "Week 8 Ungraded Post-Test (10 parallel MCQs).",
        "Post-Course Likert Feedback Survey (engagement, usability, mobile).",
        "Supports paired-samples evaluation in the ADDIE Evaluation phase."
    ], b_size=11.5)
    slides.append(s)

    # 9. Methodology - Learning Approach
    s = SlideBuilder("3. Methodology", "Theoretical Foundation: Blended Learning Theories",
        notes="Explain why Social Constructivism is primary and how Cognitivism + Behaviourism fill its known gaps.")
    s.card(0.55, 1.7, 4.0, 4.85, "Social Constructivism (Primary)", accent=NAVY, bullets=[
        "Piaget (1972) & Vygotsky (1978).",
        "Top-down processing: game before formula.",
        "Discovery learning: uncover equilibria via play.",
        "Cooperative learning: forums, Wiki, role-play.",
        "Self-regulated: 48h asynchronous windows.",
        "Scaffolding: worked examples & 48h tutor SLA."
    ], b_size=11.5)
    s.card(4.8, 1.7, 3.85, 4.85, "Cognitivism (Support)", accent=TEAL, bullets=[
        "Bruner (1966) & Gagne (1985).",
        "Manages cognitive load for non-economics novices.",
        "Short 5-8 min story-first videos.",
        "Illustrated payoff matrices & game trees.",
        "Familiar Sri Lankan IT & campus scenarios."
    ], b_size=11.5)
    s.card(8.9, 1.7, 3.88, 4.85, "Behaviourism (Support)", accent=GOLD, bullets=[
        "Skinner (1953) positive reinforcement.",
        "Auto-graded quizzes with instant feedback.",
        "1 allowed retake (highest mark kept).",
        "11 engagement badges & secret Coin Race badge.",
        "Friendly nickname-only leaderboards."
    ], b_size=11.5)
    slides.append(s)

    # 10. Methodology - Taxonomies & ID Models
    s = SlideBuilder("3. Methodology", "Objectives Taxonomies & Instructional Design Models",
        notes="Highlight ADDIE across the whole course and ASSURE at weekly media-selection level.")
    s.card(0.55, 1.7, 5.95, 2.35, "Bloom's + Kolb's Cycle + SOLO", accent=NAVY, bullets=[
        "Revised Bloom's (2001): sequences CLOs 1-6 from Remember to Create.",
        "Kolb (1984): Play (CE) -> Reflect (RO) -> Learn (AC) -> Practice (AE).",
        "SOLO (1982): Journal & Capstone rubrics grade depth up to Extended Abstract."
    ], b_size=11.5)
    s.card(6.83, 1.7, 5.95, 2.35, "VAK Learning Styles Coverage", accent=TEAL, bullets=[
        "Visual: illustrated PDFs, SVG course map, matrix/tree tools.",
        "Auditory: narrated 5-8 min videos & recorded drop-ins.",
        "Kinesthetic: 10 playable HTML5 simulations & 8 interactive tools."
    ], b_size=11.5)
    s.card(0.55, 4.28, 12.23, 2.28, "ADDIE (Branch, 2009) + ASSURE (Heinich et al., 1999)", accent=GOLD,
        body="Analysis (desk review + proposed 80-100 student survey)  ->  Design (6 CLOs, 8 weeks, 100% assessment)  ->  Development (Moodle + 10 HTML5 games + 8 tools + 10 PDFs)  ->  Implementation (async 48h windows + recorded drop-ins)  ->  Evaluation (pre/post-tests + feedback survey).   ASSURE guides low-bandwidth media choices at every lesson.", b_size=12.5)
    slides.append(s)

    # 11. Methodology - Alignment Table (Part 3 Table 1)
    s = SlideBuilder("3. Methodology", "Constructive Alignment Matrix (Part 3 Table 1)",
        notes="Directly maps every lesson stage to its learning theory, taxonomy, learning style, and Moodle/HTML5 tool.")
    s.table(0.55, 1.85, 12.23, 4.35,
        ["Lesson Stage", "Theory / Model", "Bloom's / SOLO Level", "Learning Style & Platform Tool"],
        [
            ["Play", "Constructivism (top-down); Kolb (CE)", "Remember, Understand / Unistructural", "Kinesthetic | Embedded HTML5/H5P game"],
            ["Reflect", "Kolb (RO); Metacognition", "Understand, Analyse / Multistructural", "Solitary & Social | Moodle Forum / Journal"],
            ["Learn", "Cognitivism; Kolb (AC); Scaffolding", "Understand, Apply / Multistructural", "Visual & Auditory | Short video, low-data PDFs"],
            ["Practice", "Kolb (AE); Behaviourism; ASSURE", "Apply, Analyse / Relational", "Visual & Kinesthetic | Moodle Quiz, Matrix/Tree tool"],
            ["Discuss / Capstone", "Social Constructivism; ADDIE Eval.", "Evaluate, Create / Extended Abstract", "Social & Verbal | Forum, Wiki, Peer Review"],
        ],
        [0.18, 0.28, 0.26, 0.28], font_pt=11)
    slides.append(s)

    # 12. Course Design & Development - Platform Choice
    s = SlideBuilder("4. Design & Dev", "Why Moodle LMS + H5P + Lightweight HTML5 Games?",
        notes="Answer the classic question: why Moodle instead of building a custom backend from scratch?")
    s.card(0.55, 1.7, 5.95, 2.3, "1. Cost & Familiarity", accent=NAVY,
        body="Free open-source (GNU GPL) with zero licensing fees and already used across Sri Lankan state universities — students focus on Game Theory, not a new LMS.", b_size=12)
    s.card(6.83, 1.7, 5.95, 2.3, "2. Mobile & Low-Bandwidth", accent=TEAL,
        body="Responsive layout, Moodle Mobile app offline PDF/transcript access, zero external fonts, and <35 KB single-file HTML5 games.", b_size=12)
    s.card(0.55, 4.25, 5.95, 2.3, "3. Native Pedagogical Tools", accent=GOLD,
        body="Quizzes (auto-graded + retakes), Forums (2-reply rule), Wikis (W5), Journals (SOLO rubric), Badges, Gradebook analytics & Moodle XML/GIFT imports.", b_size=12)
    s.card(6.83, 4.25, 5.95, 2.3, "4. Custom IT Engineering", accent=GREEN,
        body="10 bespoke HTML5 simulations + 8 interactive practice tools run standalone OR inside Moodle iframes — showcasing our IT & Management strengths.", b_size=12)
    slides.append(s)

    # 13. Course Design - System Architecture
    s = SlideBuilder("4. Design & Dev", "Technical Architecture & Single Source of Truth",
        notes="Walk through clean modular architecture, Git version control, and automated verification.")
    layers = [
        ("Single Source of Truth", "course-data.js  +  quiz-data.js (74 MCQs, 6 CLOs, 8 weeks)", NAVY),
        ("Course Companion Platform", "index.html (Hub, Gradebook, Badges) + week.html (5-stage Lesson UI)", TEAL),
        ("Interactive Content Layer", "10 HTML5 Games (<35 KB each) + 8 H5P-style Practice Tools", "2563EB"),
        ("Moodle Import & Assets", "XML & GIFT Question Banks, Rubrics, Badges, Docker Compose, 10 Low-Data PDFs", GOLD),
        ("Quality & Version Control", "Git phased commits + verify_all.py automated QA suite", GREEN),
    ]
    for i, (t, d, col) in enumerate(layers):
        y = 1.68 + i * 1.02
        s.shapes.append(rect_xml(s.nid(), 0.75, y, 3.25, 0.78, fill=col, radius=True,
            text_paras=[{"text": t, "size": 12.5, "bold": True, "color": WHITE, "align": "ctr", "space_after": 0}], anchor="ctr"))
        s.shapes.append(rect_xml(s.nid(), 4.2, y, 8.38, 0.78, fill=WHITE, line=BORDER, radius=True,
            text_paras=[{"text": d, "size": 12, "color": SLATE, "space_after": 0}], anchor="ctr", pad=(0.2, 0.05, 0.15, 0.05)))
    slides.append(s)

    # 14. LIVE DEMO CUE 1
    s = SlideBuilder("4. Live Demo 1", "Live Walkthrough: Course Hub, Navigation & UX",
        notes="LIVE DEMO 1 (~2 min): Switch to Chrome → course-platform/index.html. Toggle Demo Mode ON! Show 8-week cards, Course Map SVG, Gradebook 100%, Badges, Low-Data PDFs, and mobile responsive width (DevTools 390px).", dark=True)
    s.shapes.append(textbox(s.nid(), 0.8, 1.3, 11.7, 1.1, [
        {"text": "LIVE DEMONSTRATION — PART 1", "size": 14, "bold": True, "color": "FDE68A", "space_after": 8},
        {"text": "Course Hub, Mobile UX, Gradebook & Badges", "size": 34, "bold": True, "color": WHITE, "space_after": 0},
    ]))
    s.shapes.append(rect_xml(s.nid(), 0.8, 2.8, 11.7, 3.3, fill="162D4A", line=GOLD, radius=True))
    s.shapes.append(textbox(s.nid(), 1.0, 2.95, 11.2, 2.95, [
        {"text": "Demo Checklist (Switch to Browser Tab)", "size": 17, "bold": True, "color": "FDE68A", "space_after": 10},
        {"text": "Open course-platform/index.html (zero server required — offline safe).", "size": 14, "color": WHITE, "bullet": True, "space_after": 8},
        {"text": "Click 'Demo Mode: ON' to load sample student progress, scores & badges.", "size": 14, "color": WHITE, "bullet": True, "space_after": 8},
        {"text": "Tour Tabs: 8-Week Modules | Course Map SVG | 100% Gradebook | Badges | PDFs.", "size": 14, "color": WHITE, "bullet": True, "space_after": 8},
        {"text": "Resize to mobile width (390 px) to confirm clean smartphone layout.", "size": 14, "color": WHITE, "bullet": True, "space_after": 4},
    ]))
    slides.append(s)

    # 15. Interactive Games Showcase (All 10 Games)
    s = SlideBuilder("5. Activities", "All 10 Custom Lightweight HTML5 Simulation Games",
        notes="Show breadth & depth: every single Week 1-8 simulation planned in Part 2 is fully built and playable.")
    s.table(0.55, 1.65, 12.23, 5.05,
        ["Wk", "Game Module", "Game Theory Concept", "Key Interactive Mechanic"],
        [
            ["W1", "Guess 2/3 of the Average", "Iterated reasoning & beliefs", "Live SVG class histogram + 2/3 target feedback"],
            ["W2", "The Canteen Meet-up", "Coordination & focal points", "4 campus spots + toggleable 4x4 matrix reveal"],
            ["W3", "Penalty Shootout", "Mixed strategies & randomness", "12 rounds vs adaptive AI + predictability meter"],
            ["W4", "Share or Steal", "One-shot Prisoner's Dilemma", "Anonymous (5/5, 1/1, 8/0) payoff matrix highlight"],
            ["W5", "Tit-for-Tat Tournament", "Repeated games & reputation", "Hidden partner guesser + rule-builder round-robin"],
            ["W6", "The Coin Race", "Backward induction (winning)", "9 coins vs optimal AI + secret badge unlock"],
            ["W6", "The Ultimatum Game", "Fairness vs strict theory", "Proposer & Responder roles (split 10 marks)"],
            ["W7", "Price War", "Bertrand / PD pricing trap", "2 telecom providers, Low/Med/High rounds"],
            ["W7", "Sealed-Bid Auction", "1st-price vs Vickrey rules", "Bid shading vs truthful dominant strategy"],
            ["W8", "Guard the Servers", "Cybersecurity mixed defence", "3 valued servers, adaptive AI + role swap"],
        ],
        [0.05, 0.25, 0.28, 0.42], font_pt=9.6)
    slides.append(s)

    # 16. Interactive Practice Tools & Moodle Elements
    s = SlideBuilder("5. Activities", "8 H5P-Style Practice Tools & Collaborative Activities",
        notes="Point out that games teach intuition while tools + quizzes lock down formal accuracy.")
    s.card(0.55, 1.7, 5.95, 4.85, "Interactive Practice Tools (W1-W8)", accent=TEAL, bullets=[
        "W1: Building Blocks Matcher + 2x2 Matrix Builder.",
        "W2: Best-Response Matrix Tool (3 levelled puzzles).",
        "W3: Spot the Pattern sequence bias detector.",
        "W4: Find the Dilemma (8-scenario PD sorter).",
        "W5: Vendor-Client Trust Horizon Lab (1-6 yrs).",
        "W6: SVG Game Tree Builder (backward folding).",
        "W7: University IT Procurement Case.",
        "W8: Name That Game course recap (+ sequential)."
    ], b_size=11.5)
    s.card(6.83, 1.7, 5.95, 4.85, "Collaborative, Assessment & Fun Tools", accent=GOLD, bullets=[
        "74 Auto-Graded MCQs exported as Moodle XML & GIFT.",
        "Weekly Forums with 2-reply rule & 48h tutor SLA.",
        "W5 Shared Group Strategy Wiki (groups of 3-4).",
        "W3 & W6 Reflective Journals (SOLO rubric).",
        "W7 Paired Software Vendor vs Buyer role-play briefs.",
        "W8 Capstone Case Study (3 choices, 700-800w) + peer checklist.",
        "10 Downloadable low-data PDFs + transcripts."
    ], b_size=11.5)
    slides.append(s)

    # 17. LIVE DEMO CUE 2
    s = SlideBuilder("5. Live Demo 2", "Live Showcase: Signature Games & Tools",
        notes="LIVE DEMO 2 (~4 min): Demo 1) W2 Best-Response Matrix Tool, 2) W5 Tit-for-Tat Tournament rule-builder, 3) W6 Coin Race / Game Tree Builder, 4) W8 Guard the Servers + Quiz instant feedback.", dark=True)
    s.shapes.append(textbox(s.nid(), 0.8, 1.3, 11.7, 1.1, [
        {"text": "LIVE DEMONSTRATION — PART 2", "size": 14, "bold": True, "color": "FDE68A", "space_after": 8},
        {"text": "Interactive Games, Practice Tools & Instant Feedback", "size": 34, "bold": True, "color": WHITE, "space_after": 0},
    ]))
    s.shapes.append(rect_xml(s.nid(), 0.8, 2.8, 11.7, 3.3, fill="162D4A", line=TEAL, radius=True))
    s.shapes.append(textbox(s.nid(), 1.0, 2.95, 11.2, 2.95, [
        {"text": "Suggested 4-Stop Live Demo Sequence", "size": 17, "bold": True, "color": "FDE68A", "space_after": 10},
        {"text": "Stop 1 — W2 Best-Response Matrix Tool: Click best responses -> Nash cell lights up blue.", "size": 14, "color": WHITE, "bullet": True, "space_after": 8},
        {"text": "Stop 2 — W5 Tit-for-Tat Tournament: Build a strategy -> run round-robin -> SVG chart.", "size": 14, "color": WHITE, "bullet": True, "space_after": 8},
        {"text": "Stop 3 — W6 Tree Builder & Coin Race: Prune non-credible price war -> unlock badge.", "size": 14, "color": WHITE, "bullet": True, "space_after": 8},
        {"text": "Stop 4 — W8 Guard the Servers & Quiz Feedback: Adaptive AI role swap + instant rationale.", "size": 14, "color": WHITE, "bullet": True, "space_after": 4},
    ]))
    slides.append(s)

    # 18. Low-Data & Accessibility Engineering
    s = SlideBuilder("5. Activities", "Designing for Sri Lankan Bandwidth & Accessibility",
        notes="Connect implementation choices directly back to Hayashi et al. (2020, 2022) and ASSURE.")
    metrics = [
        ("< 35 KB", "Average size per HTML5 game", NAVY),
        ("0 CDN", "External font/JS dependencies", TEAL),
        ("48 hrs", "Asynchronous game window", GOLD),
        ("10 PDFs", "Printable offline study packs", GREEN),
    ]
    for i, (big, sub, col) in enumerate(metrics):
        x = 0.55 + i * 3.12
        s.shapes.append(rect_xml(s.nid(), x, 1.85, 2.9, 1.65, fill=WHITE, line=col, radius=True, line_w=25400))
        s.shapes.append(textbox(s.nid(), x + 0.1, 2.08, 2.7, 1.2, [
            {"text": big, "size": 30, "bold": True, "color": col, "align": "ctr", "space_after": 4},
            {"text": sub, "size": 11.5, "color": SLATE, "align": "ctr", "space_after": 0}
        ], anchor="ctr"))
    s.card(0.55, 3.9, 12.23, 2.5, "Inclusive UX Features Built Into Every Lesson", accent=NAVY, bullets=[
        "Mobile-first CSS grid with >=44 px tap targets for comfortable smartphone play.",
        "System font stack + lightweight inline SVGs instead of heavy raster images.",
        "Every short video (5-8 min) paired with a full script & downloadable summary PDF.",
        "Optional live drop-ins recorded and summarised within 24 hours for absent learners."
    ], b_size=12.5)
    slides.append(s)

    # 19. Automated QA & Moodle Integration Readiness
    s = SlideBuilder("5. Activities", "Verification, Moodle Import Package & Version Control",
        notes="Emphasise engineering rigour: reproducible scripts, Git history, automated verification.")
    s.card(0.55, 1.75, 5.95, 4.65, "Moodle-Ready Export Bundle", accent=NAVY, bullets=[
        "game-theory-all-questions.xml (74 categorised MCQs + feedback).",
        "game-theory-all-questions.gift (standard Moodle backup import).",
        "course-manifest.json, badges-spec.json & solo-rubrics.json.",
        "feedback-survey-questions.json (Likert + open-ended).",
        "docker-compose.moodle.yml for 1-command local offline Moodle."
    ], b_size=12)
    s.card(6.83, 1.75, 5.95, 4.65, "Engineering Quality Controls", accent=GREEN, bullets=[
        "Git repository tracking Parts 1-3 baseline + phased feature commits.",
        "Automated verify_all.py checks 100% weights, exact weekly minutes (180-210m), valid XML/PDF/PPTX, and zero broken links.",
        "Single source of truth prevents drift between Web App, PDFs, Moodle XML & Slides."
    ], b_size=12)
    slides.append(s)

    # 20. Discussion — Strengths & Challenges
    s = SlideBuilder("6. Discussion", "Key Design Strengths & Implementation Challenges",
        notes="Be candid about trade-offs and transparently state pilot evaluation status during Q&A.")
    s.card(0.55, 1.7, 5.95, 4.75, "Strengths of Our Design", accent=GREEN, bullets=[
        "Authentic alignment: games ARE the subject content, not bolted-on badges.",
        "Strong theoretical blend avoids pure-constructivism & pure-game weaknesses.",
        "85% individual / 15% group weighting protects accountability.",
        "Full offline-capable demo with Moodle XML/GIFT portability.",
        "Tailored genuinely for Sri Lankan mobile & low-data realities."
    ], b_size=12)
    s.card(6.83, 1.7, 5.95, 4.75, "Challenges Faced & Mitigations", accent=GOLD, bullets=[
        "Async paired play -> solved with 48h windows + realistic bot fallback.",
        "Video size vs data caps -> 5-8 min story scripts + low-data PDF transcripts.",
        "Preventing 'fun without learning' -> paired tools, worked examples & feedback quizzes.",
        "Pilot status honesty: prototype & automated QA complete; formal 20-30 student pre/post-test pilot is scheduled as next phase."
    ], b_size=12)
    slides.append(s)

    # 21. Conclusion
    s = SlideBuilder("6. Discussion", "Conclusion",
        notes="Bring together Parts 1, 2, 3, and 4 into one crisp closing statement.")
    s.shapes.append(rect_xml(s.nid(), 0.55, 1.95, 12.23, 1.65, fill=NAVY, radius=True,
        text_paras=[
            {"text": "Bridging Theory and Practice", "size": 14, "bold": True, "color": "FDE68A", "align": "ctr", "space_after": 8},
            {"text": "We transformed an abstract, matrix-heavy topic into an engaging, theory-grounded, low-bandwidth online course where students play first, reflect together, and then master formal game theory.", "size": 19, "bold": True, "color": WHITE, "align": "ctr", "space_after": 0}
        ], anchor="ctr", pad=(0.45, 0.25, 0.45, 0.25)))
    s.card(0.55, 4.0, 3.85, 2.3, "Part 1 -> Concept", accent=TEAL,
        body="Literature review, 5 subtopics, learner profile & 4-phase mixed-methods study.", b_size=12.5)
    s.card(4.74, 4.0, 3.85, 2.3, "Parts 2-3 -> Design", accent=GOLD,
        body="8-week plan, 6 CLOs, 100% assessment, Social Constructivism, Bloom/Kolb/SOLO, ADDIE & Moodle.", b_size=12.5)
    s.card(8.93, 4.0, 3.85, 2.3, "Part 4 -> Working Build", accent=GREEN,
        body="10 HTML5 games, 8 tools, 10 PDFs, 74-Q Moodle XML/GIFT, Course Hub & live demo.", b_size=12.5)
    slides.append(s)

    # 22. Reflection — Team Lessons Learned
    s = SlideBuilder("7. Reflection", "Reflection: Lessons Learned & Future Improvements",
        notes="Each student can add 1 minute of personal insight from their assigned weeks during individual Q&A.")
    s.card(0.55, 1.7, 5.95, 4.75, "Lessons Learned (Parts 1-4)", accent=NAVY, bullets=[
        "Pedagogy must drive technology — starting with CLOs & Kolb's cycle shaped every game.",
        "Building interactive tools revealed subtle edge cases in payoff ordering & AI adaptation.",
        "Designing for constrained bandwidth produces cleaner, faster UX for ALL learners.",
        "Single-source-of-truth engineering saved hours keeping PDFs, quizzes & UI consistent."
    ], b_size=12)
    s.card(6.83, 1.7, 5.95, 4.75, "Next-Iteration Roadmap", accent=TEAL, bullets=[
        "Run the planned 20-30 student pre/post-test pilot and analyse paired gains.",
        "Add live WebSocket multiplayer matching for real-time tournaments.",
        "Provide Sinhala & Tamil captions/transcripts to widen accessibility.",
        "Produce full 480p animated video clips from the completed scripts."
    ], b_size=12)
    slides.append(s)

    # 23. References
    s = SlideBuilder("References", "Key Academic References",
        notes="Aligned across Parts 1, 2, and 3.")
    refs = [
        "[1] Anderson, L. W., & Krathwohl, D. R. (Eds.). (2001). A taxonomy for learning, teaching, and assessing. Longman.",
        "[2] Axelrod, R. (1984). The evolution of cooperation. Basic Books.",
        "[3] Biggs, J., & Collis, K. (1982). Evaluating the quality of learning: The SOLO taxonomy. Academic Press.",
        "[4] Branch, R. M. (2009). Instructional design: The ADDIE approach. Springer.",
        "[5] Dixit, A. (2005). Restoring fun to game theory. Journal of Economic Education, 36(3), 205-219.",
        "[6] Hayashi, R., et al. (2020; 2022). Online learning in Sri Lanka's higher education institutions (ADB Briefs 151 & 213).",
        "[7] Heinich, R., et al. (1999). Instructional media and technologies for learning (ASSURE). Prentice-Hall.",
        "[8] Holt, C. A., & Capra, M. (2000). Classroom games: A prisoner's dilemma. Journal of Economic Education, 31(3).",
        "[9] Kolb, D. A. (1984). Experiential learning. Prentice-Hall.",
        "[10] Lange, C., & Baylor, A. L. (2007). Teaching the repeated prisoner's dilemma. Journal of Economic Education, 38(4).",
        "[11] McMahon, M. (2011). Classroom games in economics: Quantitative assessment. Warwick Economics Paper 964.",
        "[12] Nash, J. F. (1950). Equilibrium points in n-person games. PNAS, 36(1), 48-49.  |  Osborne, M. J. (2004). OUP.",
    ]
    s.shapes.append(textbox(s.nid(), 0.6, 1.68, 12.1, 5.1,
        [{"text": r, "size": 11.2, "color": SLATE, "space_after": 6.5} for r in refs]))
    slides.append(s)

    # 24. Q&A Slide
    s = SlideBuilder("", "", notes="Thank the examiner and invite questions. Keep demo browser tabs open for Q&A probes.", dark=True)
    s.shapes.append(textbox(s.nid(), 1.0, 2.1, 11.3, 2.2, [
        {"text": "THANK YOU!", "size": 48, "bold": True, "color": "FDE68A", "align": "ctr", "space_after": 12},
        {"text": "Questions & Live Course Exploration", "size": 26, "bold": True, "color": WHITE, "align": "ctr", "space_after": 10},
        {"text": "Group 01  |  IS 4000 Educational Technology  |  Game Theory", "size": 15, "color": "CBD5E1", "align": "ctr", "space_after": 0}
    ]))
    s.shapes.append(rect_xml(s.nid(), 2.4, 4.75, 8.5, 1.15, fill="162D4A", line=TEAL, radius=True,
        text_paras=[
            {"text": "Senadheera S.T.S (225101X)  ·  Perera K.H.M (225119J)  ·  Demindi K A C (225118F)  ·  Mewanmith M.P.S (225071D)", "size": 11.5, "bold": True, "color": WHITE, "align": "ctr", "space_after": 5},
            {"text": "Ready to demonstrate any Week 1-8 game, Moodle XML bank, PDF pack, or SOLO rubric on request.", "size": 11, "color": "DCE6F2", "align": "ctr", "space_after": 0}
        ], anchor="ctr"))
    slides.append(s)

    total = len(slides)
    for i, sl in enumerate(slides, 1):
        sl.add_footer(i, total)
    return slides


def write_pptx(slides, out_path):
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    n = len(slides)

    content_types = [
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',
        '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">',
        '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>',
        '<Default Extension="xml" ContentType="application/xml"/>',
        '<Override PartName="/ppt/presentation.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml"/>',
        '<Override PartName="/ppt/presProps.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presProps+xml"/>',
        '<Override PartName="/ppt/viewProps.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.viewProps+xml"/>',
        '<Override PartName="/ppt/tableStyles.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.tableStyles+xml"/>',
        '<Override PartName="/ppt/theme/theme1.xml" ContentType="application/vnd.openxmlformats-officedocument.theme+xml"/>',
        '<Override PartName="/ppt/slideMasters/slideMaster1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideMaster+xml"/>',
        '<Override PartName="/ppt/slideLayouts/slideLayout1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideLayout+xml"/>',
        '<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>',
        '<Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/>',
    ]
    for i in range(1, n + 1):
        content_types.append(f'<Override PartName="/ppt/slides/slide{i}.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>')
        content_types.append(f'<Override PartName="/ppt/notesSlides/notesSlide{i}.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.notesSlide+xml"/>')
    content_types.append('</Types>')

    root_rels = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
        '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="ppt/presentation.xml"/>'
        '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>'
        '<Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/>'
        '</Relationships>'
    )

    sld_ids = "".join(f'<p:sldId id="{255 + i}" r:id="rId{i + 1}"/>' for i in range(1, n + 1))
    presentation_xml = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<p:presentation xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" '
        'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" '
        'xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" saveSubsetFonts="1">'
        '<p:sldMasterIdLst><p:sldMasterId id="2147483648" r:id="rId1"/></p:sldMasterIdLst>'
        f'<p:sldIdLst>{sld_ids}</p:sldIdLst>'
        f'<p:sldSz cx="{SW}" cy="{SH}"/>'
        '<p:notesSz cx="6858000" cy="9144000"/>'
        '</p:presentation>'
    )

    pres_rels = [
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',
        '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">',
        '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideMaster" Target="slideMasters/slideMaster1.xml"/>',
    ]
    for i in range(1, n + 1):
        pres_rels.append(f'<Relationship Id="rId{i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slides/slide{i}.xml"/>')
    pres_rels.append(f'<Relationship Id="rId{n + 2}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/presProps" Target="presProps.xml"/>')
    pres_rels.append(f'<Relationship Id="rId{n + 3}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/viewProps" Target="viewProps.xml"/>')
    pres_rels.append(f'<Relationship Id="rId{n + 4}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/theme" Target="theme/theme1.xml"/>')
    pres_rels.append(f'<Relationship Id="rId{n + 5}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/tableStyles" Target="tableStyles.xml"/>')
    pres_rels.append('</Relationships>')

    theme_xml = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<a:theme xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" name="GameTheoryTheme">'
        '<a:themeElements><a:clrScheme name="GT">'
        '<a:dk1><a:srgbClr val="142235"/></a:dk1><a:lt1><a:srgbClr val="FFFFFF"/></a:lt1>'
        '<a:dk2><a:srgbClr val="1E3A5F"/></a:dk2><a:lt2><a:srgbClr val="F4F7FB"/></a:lt2>'
        '<a:accent1><a:srgbClr val="1E3A5F"/></a:accent1><a:accent2><a:srgbClr val="0D9488"/></a:accent2>'
        '<a:accent3><a:srgbClr val="D97706"/></a:accent3><a:accent4><a:srgbClr val="2563EB"/></a:accent4>'
        '<a:accent5><a:srgbClr val="059669"/></a:accent5><a:accent6><a:srgbClr val="64748B"/></a:accent6>'
        '<a:hlink><a:srgbClr val="0D9488"/></a:hlink><a:folHlink><a:srgbClr val="1E3A5F"/></a:folHlink>'
        '</a:clrScheme>'
        '<a:fontScheme name="GTFont"><a:majorFont><a:latin typeface="Calibri"/></a:majorFont><a:minorFont><a:latin typeface="Calibri"/></a:minorFont></a:fontScheme>'
        '<a:fmtScheme name="GTFmt"><a:fillStyleLst><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:fillStyleLst>'
        '<a:lnStyleLst><a:ln w="9525"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:ln><a:ln w="25400"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:ln><a:ln w="38100"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:ln></a:lnStyleLst>'
        '<a:effectStyleLst><a:effectStyle><a:effectLst/></a:effectStyle><a:effectStyle><a:effectLst/></a:effectStyle><a:effectStyle><a:effectLst/></a:effectStyle></a:effectStyleLst>'
        '<a:bgFillStyleLst><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:bgFillStyleLst></a:fmtScheme>'
        '</a:themeElements><a:objectDefaults/><a:extraClrSchemeLst/></a:theme>'
    )

    master_xml = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<p:sldMaster xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" '
        'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" '
        'xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">'
        '<p:cSld><p:bg><p:bgRef idx="1001"><a:schemeClr val="bg1"/></p:bgRef></p:bg>'
        '<p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>'
        '<p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr></p:spTree></p:cSld>'
        '<p:clrMap bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2" accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"/>'
        '<p:sldLayoutIdLst><p:sldLayoutId id="2147483649" r:id="rId1"/></p:sldLayoutIdLst>'
        '<p:txStyles><p:titleStyle/><p:bodyStyle/><p:otherStyle/></p:txStyles></p:sldMaster>'
    )
    master_rels = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
        '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideLayout" Target="../slideLayouts/slideLayout1.xml"/>'
        '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/theme" Target="../theme/theme1.xml"/>'
        '</Relationships>'
    )
    layout_xml = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<p:sldLayout xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" '
        'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" '
        'xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" type="blank" preserve="1">'
        '<p:cSld name="Blank"><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>'
        '<p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr></p:spTree></p:cSld>'
        '<p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sldLayout>'
    )
    layout_rels = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
        '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideMaster" Target="../slideMasters/slideMaster1.xml"/>'
        '</Relationships>'
    )

    core_xml = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" '
        'xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">'
        '<dc:title>Playing to Learn: Game Theory — Part 4 Presentation</dc:title>'
        '<dc:creator>Group 01 (IS 4000)</dc:creator>'
        '<dcterms:created xsi:type="dcterms:W3CDTF">2026-12-20T15:30:00Z</dcterms:created>'
        '</cp:coreProperties>'
    )
    app_xml = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties">'
        f'<Application>Group01 Builder</Application><Slides>{n}</Slides><Notes>{n}</Notes></Properties>'
    )
    pres_props = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><p:presentationPr xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"/>'
    view_props = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><p:viewPr xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"/>'
    table_styles = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><a:tblStyleLst xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" def="{5C22544A-7EE6-4342-B048-85BDC9FD1C3A}"/>'

    with zipfile.ZipFile(out_path, "w", zipfile.ZIP_DEFLATED) as z:
        z.writestr("[Content_Types].xml", "".join(content_types))
        z.writestr("_rels/.rels", root_rels)
        z.writestr("docProps/core.xml", core_xml)
        z.writestr("docProps/app.xml", app_xml)
        z.writestr("ppt/presentation.xml", presentation_xml)
        z.writestr("ppt/_rels/presentation.xml.rels", "".join(pres_rels))
        z.writestr("ppt/presProps.xml", pres_props)
        z.writestr("ppt/viewProps.xml", view_props)
        z.writestr("ppt/tableStyles.xml", table_styles)
        z.writestr("ppt/theme/theme1.xml", theme_xml)
        z.writestr("ppt/slideMasters/slideMaster1.xml", master_xml)
        z.writestr("ppt/slideMasters/_rels/slideMaster1.xml.rels", master_rels)
        z.writestr("ppt/slideLayouts/slideLayout1.xml", layout_xml)
        z.writestr("ppt/slideLayouts/_rels/slideLayout1.xml.rels", layout_rels)
        for i, sl in enumerate(slides, 1):
            z.writestr(f"ppt/slides/slide{i}.xml", sl.to_slide_xml())
            z.writestr(
                f"ppt/slides/_rels/slide{i}.xml.rels",
                '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
                '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
                '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideLayout" Target="../slideLayouts/slideLayout1.xml"/>'
                f'<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/notesSlide" Target="../notesSlides/notesSlide{i}.xml"/>'
                '</Relationships>',
            )
            z.writestr(f"ppt/notesSlides/notesSlide{i}.xml", sl.to_notes_xml())
            z.writestr(
                f"ppt/notesSlides/_rels/notesSlide{i}.xml.rels",
                '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
                '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
                f'<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="../slides/slide{i}.xml"/>'
                '</Relationships>',
            )

    # Write markdown summary
    md = ["# Part 4 Presentation Slide Summary (24 Slides, 16:9 Widescreen)", "", f"File: `presentation/Playing_to_Learn_Game_Theory_Part4.pptx`", ""]
    for i, sl in enumerate(slides, 1):
        title = sl.title or ("Title Slide" if i == 1 else "Q&A Closing")
        md.append(f"- **Slide {i:02d}** ({sl.section_tag or 'Opening/Closing'}): {title}")
        if sl.notes:
            md.append(f"  - *Notes:* {sl.notes}")
    with open(SUMMARY_PATH, "w", encoding="utf-8") as f:
        f.write("\n".join(md) + "\n")

    print(f"Generated {n}-slide PPTX ({os.path.getsize(out_path)} bytes) -> {out_path}")


if __name__ == "__main__":
    write_pptx(make_slides(), OUT_PATH)
