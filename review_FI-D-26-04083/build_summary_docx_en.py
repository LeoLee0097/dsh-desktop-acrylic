#!/usr/bin/env python3
"""Build the concise peer-review summary in academic English."""
from __future__ import annotations

from pathlib import Path

from docx import Document
from docx.enum.table import WD_CELL_VERTICAL_ALIGNMENT, WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Cm, Pt, RGBColor

import build_summary_docx as u

ROOT = Path(__file__).resolve().parent
OUT = ROOT / "FI-D-26-04083_Peer_Review_Summary_EN.docx"

NAVY = "17365D"
BLUE = "1F4E79"
RULE = "B4C6E7"
DARK = RGBColor(30, 30, 30)
GRAY = RGBColor(90, 90, 90)
WHITE = RGBColor(255, 255, 255)
PALE_TEXT = RGBColor(91, 127, 166)


def para(doc, parts, size=10.7, after=4, before=0, indent=0.0, first_line=None, align=WD_ALIGN_PARAGRAPH.JUSTIFY):
    p = doc.add_paragraph()
    p.alignment = align
    p.paragraph_format.space_before = Pt(before)
    p.paragraph_format.space_after = Pt(after)
    p.paragraph_format.line_spacing = 1.4
    if indent:
        p.paragraph_format.left_indent = Cm(indent)
    if first_line is not None:
        p.paragraph_format.first_line_indent = Cm(first_line)
    for text, kind in parts:
        if kind == "link":
            u.add_hyperlink(p, text, "https://muthuni-ojs.org/index.php/mjet/article/view/1265", size=size)
        else:
            r = p.add_run(text)
            u.set_run_font(
                r,
                east="Times New Roman",
                latin="Times New Roman",
                size=size,
                bold=(kind in ("b", "bi")),
                italic=(kind in ("i", "bi")),
                color=DARK,
            )
    return p


def section_heading(doc, num: str, title: str):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(12)
    p.paragraph_format.space_after = Pt(5)
    p.paragraph_format.keep_with_next = True
    r = p.add_run(f"{num}. {title}")
    u.set_run_font(r, east="Arial", latin="Arial", size=13.0, bold=True, color=RGBColor.from_string(NAVY))
    u.add_bottom_border(p, color="D9E2F3", sz="6", space="3")
    return p


def weakness(doc, code: str, title: str, location: str, detail, implication):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(10)
    p.paragraph_format.space_after = Pt(2)
    p.paragraph_format.keep_with_next = True
    r = p.add_run(f"{code}. {title}")
    u.set_run_font(r, east="Arial", latin="Arial", size=11.1, bold=True, color=RGBColor.from_string(BLUE))

    loc = doc.add_paragraph()
    loc.paragraph_format.left_indent = Cm(0.38)
    loc.paragraph_format.space_before = Pt(0)
    loc.paragraph_format.space_after = Pt(2.5)
    loc.paragraph_format.line_spacing = 1.22
    loc.paragraph_format.keep_with_next = True
    r = loc.add_run("Location | ")
    u.set_run_font(r, east="Arial", latin="Arial", size=8.9, bold=True, color=GRAY)
    r = loc.add_run(location)
    u.set_run_font(r, east="Times New Roman", latin="Times New Roman", size=8.9, color=GRAY)

    dp = para(doc, detail, size=10.5, after=2.5, indent=0.38, align=WD_ALIGN_PARAGRAPH.JUSTIFY)
    dp.paragraph_format.keep_with_next = True
    ip = para(doc, [("Implication | ", "b")] + implication, size=10.5, after=3.5, indent=0.38, align=WD_ALIGN_PARAGRAPH.JUSTIFY)
    return ip


def main():
    doc = Document()
    sec = doc.sections[0]
    sec.page_width = Cm(21.0)
    sec.page_height = Cm(29.7)
    sec.top_margin = Cm(2.0)
    sec.bottom_margin = Cm(1.9)
    sec.left_margin = Cm(2.35)
    sec.right_margin = Cm(2.35)
    sec.header_distance = Cm(1.0)
    sec.footer_distance = Cm(0.9)
    sec.different_first_page_header_footer = True

    normal = doc.styles["Normal"]
    normal.font.name = "Times New Roman"
    normal.font.size = Pt(10.7)
    normal.font.color.rgb = DARK
    normal.element.rPr.rFonts.set(qn("w:eastAsia"), "Times New Roman")
    normal.paragraph_format.line_spacing = 1.4
    normal.paragraph_format.space_after = Pt(4.5)

    hp = sec.header.paragraphs[0]
    hp.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    hr = hp.add_run("Journal of the Franklin Institute  ·  Peer Review Summary")
    u.set_run_font(hr, east="Times New Roman", latin="Times New Roman", size=8.4, color=GRAY)
    u.add_bottom_border(hp, color=RULE, sz="4", space="2")

    fp = sec.footer.paragraphs[0]
    fp.alignment = WD_ALIGN_PARAGRAPH.CENTER
    fr = fp.add_run("FI-D-26-04083  ·  Peer Review Summary  ·  ")
    u.set_run_font(fr, east="Times New Roman", latin="Times New Roman", size=8.4, color=GRAY)
    u.add_field(fp, " PAGE")
    fr = fp.add_run(" / ")
    u.set_run_font(fr, east="Times New Roman", latin="Times New Roman", size=8.4, color=GRAY)
    u.add_field(fp, " NUMPAGES")

    # Title block
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(2)
    p.paragraph_format.space_after = Pt(1)
    r = p.add_run("Peer Review Summary")
    u.set_run_font(r, east="Arial", latin="Arial", size=23, bold=True, color=RGBColor.from_string(NAVY))

    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(0)
    p.paragraph_format.space_after = Pt(4)
    r = p.add_run("MANUSCRIPT FI-D-26-04083  ·  JOURNAL OF THE FRANKLIN INSTITUTE")
    u.set_run_font(r, east="Arial", latin="Arial", size=8.8, bold=True, color=PALE_TEXT)
    u.add_bottom_border(p, color=NAVY, sz="12", space="4")

    meta = [
        ("Manuscript title", "A Closed-Form Family of Reservoir and Attention Models for Wi-Fi Indoor Positioning: Physics-Informed and Conformally Certified"),
        ("Journal / track", "Journal of the Franklin Institute  /  Original Research – Data Science & Signal Processing"),
        ("Review basis", "PeerReviewGuidance.pdf (Elsevier Structured Peer Review Guidance for Original Research Article Type, April 2026)"),
        ("Recommendation", "Major Revision; rejection is warranted if the Dataset B provenance discrepancy remains unresolved"),
    ]
    table = doc.add_table(rows=len(meta), cols=2)
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    table.autofit = False
    u.set_table_borders(table)
    for i, (label, value) in enumerate(meta):
        row = table.rows[i]
        for j, txt in enumerate((label, value)):
            cell = row.cells[j]
            cell.width = Cm(3.4) if j == 0 else Cm(12.8)
            cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
            u.set_cell_margins(cell, top=80, bottom=80)
            u.set_cell_shading(cell, "E9EFF7" if j == 0 else "FFFFFF")
            cp = cell.paragraphs[0]
            cp.paragraph_format.space_after = Pt(0)
            cp.paragraph_format.line_spacing = 1.22
            run = cp.add_run(txt)
            if j == 0:
                u.set_run_font(run, east="Arial", latin="Arial", size=9.0, bold=True, color=RGBColor.from_string(NAVY))
            elif i == 0:
                u.set_run_font(run, east="Times New Roman", latin="Times New Roman", size=9.5, italic=True, color=DARK)
            elif i == 3:
                u.set_run_font(run, east="Times New Roman", latin="Times New Roman", size=9.5, bold=True, color=DARK)
            else:
                u.set_run_font(run, east="Times New Roman", latin="Times New Roman", size=9.5, color=DARK)
    sp = doc.add_paragraph()
    sp.paragraph_format.space_after = Pt(0)
    sp.paragraph_format.line_spacing = 0.6

    # Overall judgment callout
    p = para(
        doc,
        [
            ("Overall assessment | ", "b"),
            ("The manuscript addresses a timely problem and makes a useful methodological contribution through its multi-protocol evaluation, but five blocking issues concerning data provenance, calibration validity, comparability, statistical inference, and online feasibility must be resolved before its central claims can be supported.", ""),
        ],
        size=10.6,
        before=4,
        after=2,
        indent=0.25,
    )
    p.paragraph_format.right_indent = Cm(0.15)
    p.paragraph_format.line_spacing = 1.34
    u.add_left_border_and_shading(p)

    section_heading(doc, "1", "Manuscript Overview")
    para(
        doc,
        [
            ("This manuscript addresses Wi-Fi fingerprint indoor positioning with a family of estimators that requires no gradient descent. Per-AP log-distance features and a W3KNN coarse fix serve as residual-learning inputs; synthetic random walks generated from static survey measurements train four ridge-readout-only models—MM-ESN, PI-NGRC, ARC-Pos, and GeoFormer-CF—which are integrated with reliability gating or consensus arbitration and split conformal prediction to produce a position and radius. The authors evaluate the family on Dataset A, UJIIndoorLoc, and a same-floor Dataset B under repeated-scan splits, coordinate-level hold-out, five-fold cross-validation, and survey thinning. They report approximately 0.47 ± 0.03 m mean error for ARC-Pos across repeated splits, 1.76–1.90 m for most models under coordinate-level hold-out (excluding the particle filter), and coverage falling to 52.4% under the UJI device and temporal shift.", ""),
        ],
        size=10.7,
        after=4,
        first_line=0.7,
    )

    section_heading(doc, "2", "Principal Strengths")
    strengths = [
        ("Pragmatic, computationally lightweight design.", "All four branches train only a linear ridge readout and integrate physics-based features, the W3KNN residual seed, reliability gating, and random-walk augmentation into a single CPU pipeline. The ablation in Table 1 identifies the respective contributions of the seed channel, gating, and augmentation with reasonable clarity."),
        ("Methodological value of the evaluation design and candid reporting of negative results.", "The manuscript reports repeated-scan splits, coordinate-level hold-out, survey thinning, UJIIndoorLoc, and a second same-floor campaign. It also openly documents particle-filter failure, the small magnetometer contribution, conformal coverage collapse on UJIIndoorLoc, and the single-configuration gradient-trained comparison, thereby exposing the interpolation optimism induced by repeated-scan evaluation."),
    ]
    for idx, (lead, body) in enumerate(strengths, start=1):
        p = para(
            doc,
            [(f"S{idx}.  ", "b"), (lead + " ", "b"), (body, "")],
            size=10.6,
            after=3.5,
            indent=0.55,
        )
        p.paragraph_format.first_line_indent = Cm(-0.55)

    section_heading(doc, "3", "Five Critical Weaknesses")

    weakness(
        doc,
        "W1",
        "Dataset B cannot be reconciled with the cited source",
        "PDF p. 24, §5.2, first paragraph (\"To test single-site generalization…\"); citation [48] on p. 32.",
        [
            ("The paragraph reports 651 reference points (RPs), 6,510 records, and a 1,191 m² deployment area. The ", ""),
            ("publisher's public page", "link"),
            (" for [48] gives 2026 as the publication year (not 2025 as cited), and its abstract specifies 517 RPs, 2,632 m², and 12 APs—a difference of 134 RPs.", ""),
        ],
        [
            ("Unless the discrepancy can be explained by data version, inclusion criteria, or the cited object, the external validation in Table 7, Figure 7, and the claim of \"three environments\" cannot be verified. The authors should provide a data dictionary and a point-by-point reconciliation, or withdraw the Dataset B results and correct the bibliographic record.", ""),
        ],
    )

    weakness(
        doc,
        "W2",
        "Conformal calibration reuses training data and also serves hyperparameter selection",
        "PDF p. 11, §3.1, \"Random-walk augmentation\" paragraph; PDF p. 13, §3.6, paragraph containing Eq. (10) (\"arbitrates between…\").",
        [
            ("The first 350 walks (35,000 states) train the ridge readout, and the remaining 50 walks (5,000 states) are treated as held-out validation walks for gate-temperature tuning and conformal calibration. All walks, however, sample from the same 2,752 training fingerprints (344 × 8), so one raw fingerprint can occur in both training and calibration. The same paragraph uses these calibration states to select the gate temperature and to compute the constant radius in Eq. (10).", ""),
        ],
        [
            ("This undermines the split-conformal requirements of independent calibration and exchangeability with test data. The reported 88.1–88.4% coverage is therefore empirical coverage for this particular construction and does not support the title's claim of conformal certification. An independent calibration set excluded from training and tuning is required, together with per-model, per-dataset coverage and confidence intervals.", ""),
        ],
    )

    weakness(
        doc,
        "W3",
        "Proposed models and baselines use different scoring units, and the aggregation of two test repetitions is undefined",
        "PDF p. 17, §5, first paragraph (\"Additionally, Table 2 reports…\") and Table 2 on the same page; Table 5 caption, p. 21; Table 7 caption, p. 27.",
        [
            ("In Table 2, static W3KNN has n = 688, whereas trajectory W3KNN and all proposed models have n = 344. The captions of Tables 5 and 7 state that reservoir/attention models are scored with one estimate per coordinate while kNN and RF use every test scan at those coordinates. The text does not specify how two test repetitions are combined into one estimate, and the headline mean shifts among 0.49, 0.47, 0.59, and 0.64 m across different comparisons.", ""),
        ],
        [
            ("Different scoring units make means, medians, P90, maxima, and significance tests non-comparable. All primary tables should be recomputed on the same test observations and with the same aggregation rule, with n and uncertainty stated explicitly and one primary baseline fixed in advance.", ""),
        ],
    )

    weakness(
        doc,
        "W4",
        "The evaluation protocol and statistical inference are misaligned: random repeated-scan splits are called “seeds,” and non-significance is treated as no difference",
        "PDF pp. 15–16, §4, paragraph beginning \"Regime A is…\"; Table 4, p. 20; Figure 5, p. 22.",
        [
            ("That paragraph describes regime C as repeating the official split under 10 seeds, yet deterministic W3KNN varies as 0.56 ± 0.02 m in Table 5 and Figure 5. The actual random variable is therefore the random 8/2 repetition split, not a model seed. These splits reuse the same 344 coordinates × 10 scans and are not independent observations, so a paired Wilcoxon p-value cannot be interpreted as if the pairs were independent. The same paragraph also describes random coordinate hold-out as satisfying the “spatial-blocking condition” of [45], [46].", ""),
        ],
        [
            ("The exact two-sided p-value floor for the five-fold spatial test is 0.0625; after Holm correction, significance is structurally impossible. Consequently, “no pairwise difference survives correction” cannot be interpreted as equivalence or absence of difference. The protocol labels should be corrected, a dependence-aware resampling procedure used, and either genuine spatial blocks or a formal equivalence test added.", ""),
        ],
    )

    weakness(
        doc,
        "W5",
        "MM-ESN uses future scans and cannot support real-time online positioning or deployment claims",
        "PDF p. 11, §3.2, first paragraph (\"A leaky-integrator reservoir…\"); PDF p. 19, §5, paragraph \"Regarding the computational cost…\"; see also §6.",
        [
            ("Section 3.2 explicitly specifies forward and backward reservoirs; the backward pass is re-aligned so that each step sees both past and future, described as an “offline smoothing analogue.” Nevertheless, p. 19 reports 0.28 ms/fix for MM-ESN and states that every member runs in real time and can deliver thousands of fixes per second on one core. An online system cannot access future scans.", ""),
        ],
        [
            ("MM-ESN is not a causal online estimator, so its latency and real-time claims are invalid. A causal MM-ESN variant using only current and past scans should be evaluated, or the model should be explicitly classified as an offline smoother and excluded from real-time and deployment claims.", ""),
        ],
    )

    section_heading(doc, "4", "Overall Conclusion")
    para(
        doc,
        [
            ("This manuscript addresses an important problem, offers an appealing engineering implementation, and makes a useful methodological contribution through its evaluation design. The five deficiencies above concern the credibility of external validation, the core uncertainty guarantee, comparability of primary results, validity of statistical conclusions, and online feasibility—all central claims of the paper. Major revision is recommended. If the source and sample discrepancy for Dataset B cannot be explained satisfactorily, or if the authors cannot provide reproducible code, splits, and prediction outputs, rejection is recommended.", ""),
        ],
        size=10.7,
        after=5,
        first_line=0.7,
    )

    p = para(
        doc,
        [
            ("Note | ", "b"),
            ("Page numbers refer to the submitted PDF; paragraph anchors are identified by their opening words. External verification relied only on the publisher's public abstract and bibliographic metadata. Neither raw Dataset B data nor author code was available, and no model was independently rerun. The assessments of calibration overlap, statistical dependence, and causality are methodological inferences from the protocol described in the manuscript.", ""),
        ],
        size=8.8,
        before=6,
        after=0,
        indent=0.25,
    )
    p.paragraph_format.right_indent = Cm(0.15)
    p.paragraph_format.line_spacing = 1.28
    u.add_left_border_and_shading(p, color="9DB4D6", fill="F7F9FC")
    for run in p.runs:
        run.font.color.rgb = GRAY

    doc.core_properties.title = "FI-D-26-04083 Peer Review Summary"
    doc.core_properties.subject = "Concise peer-review summary in academic English"
    doc.core_properties.author = "Academic review assistant"
    doc.core_properties.keywords = "peer review; Wi-Fi indoor positioning; conformal prediction; reproducibility"
    doc.save(OUT)
    print(f"Saved {OUT} ({OUT.stat().st_size} bytes)")


if __name__ == "__main__":
    main()
