#!/usr/bin/env python3
"""Build the English peer-review report DOCX with a journal-style layout."""
from __future__ import annotations

import re
from pathlib import Path

from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Cm, Pt, RGBColor

import build_report_docx as base

ROOT = Path(__file__).resolve().parent
SRC = ROOT / "FI-D-26-04083_Peer_Review_Report_EN.md"
OUT = ROOT / "FI-D-26-04083_Peer_Review_Report_EN.docx"

NAVY = "17365D"
BLUE = "1F4E79"
DARK = RGBColor(31, 31, 31)
GRAY = RGBColor(89, 89, 89)
PALE_BLUE = RGBColor(91, 127, 166)


def configure_styles(doc: Document) -> None:
    normal = doc.styles["Normal"]
    normal.font.name = "Times New Roman"
    normal.font.size = Pt(10.4)
    normal.font.color.rgb = DARK
    normal.element.rPr.rFonts.set(qn("w:eastAsia"), "宋体")
    pf = normal.paragraph_format
    pf.line_spacing = 1.32
    pf.space_after = Pt(4.5)
    pf.space_before = Pt(0)

    for name, size, color in (("Heading 1", 15.5, NAVY), ("Heading 2", 12.4, BLUE), ("Heading 3", 11.4, BLUE)):
        st = doc.styles[name]
        st.font.name = "Arial"
        st.font.size = Pt(size)
        st.font.bold = True
        st.font.color.rgb = RGBColor.from_string(color)
        st.element.rPr.rFonts.set(qn("w:eastAsia"), "Arial")
        st.paragraph_format.space_before = Pt(13 if name == "Heading 1" else 9)
        st.paragraph_format.space_after = Pt(5)
        st.paragraph_format.keep_with_next = True


def add_header_footer(section) -> None:
    section.different_first_page_header_footer = True
    header = section.header
    p = header.paragraphs[0]
    p.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    r = p.add_run("FI-D-26-04083  |  Peer Review Report")
    base.set_run_font(r, size=8.3, color=GRAY)
    base.add_bottom_border(p, color="B4C6E7", sz="4")

    footer = section.footer
    fp = footer.paragraphs[0]
    fp.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r = fp.add_run("Journal of the Franklin Institute · Peer Review Report · Page ")
    base.set_run_font(r, size=8.3, color=GRAY)
    base.add_field(fp, " PAGE ")
    r = fp.add_run(" of ")
    base.set_run_font(r, size=8.3, color=GRAY)
    base.add_field(fp, " NUMPAGES ")


def main() -> None:
    doc = Document()
    configure_styles(doc)
    section = doc.sections[0]
    section.page_width = Cm(21.0)
    section.page_height = Cm(29.7)
    section.top_margin = Cm(2.0)
    section.bottom_margin = Cm(1.8)
    section.left_margin = Cm(2.2)
    section.right_margin = Cm(2.2)
    add_header_footer(section)

    lines = SRC.read_text(encoding="utf-8").splitlines()
    i = 0
    while i < len(lines):
        line = lines[i].rstrip()
        stripped = line.strip()
        if not stripped:
            i += 1
            continue

        if stripped.startswith("|") and i + 1 < len(lines) and re.match(r"^\s*\|?[\s:|-]+\|?\s*$", lines[i + 1]):
            raw = [base.split_table_row(stripped)]
            i += 2
            while i < len(lines) and lines[i].strip().startswith("|"):
                raw.append(base.split_table_row(lines[i]))
                i += 1
            base.add_table(doc, raw)
            continue

        if stripped.startswith("# "):
            p = doc.add_paragraph()
            p.paragraph_format.space_before = Pt(2)
            p.paragraph_format.space_after = Pt(2)
            r = p.add_run(stripped[2:].strip())
            base.set_run_font(r, name_cn="Arial", name_latin="Arial", size=22, bold=True, color=RGBColor.from_string(NAVY))
            p2 = doc.add_paragraph()
            p2.paragraph_format.space_before = Pt(0)
            p2.paragraph_format.space_after = Pt(9)
            r = p2.add_run("Journal of the Franklin Institute  ·  Manuscript FI-D-26-04083")
            base.set_run_font(r, name_cn="Arial", name_latin="Arial", size=9.5, color=PALE_BLUE)
            base.add_bottom_border(p2, color=NAVY, sz="12")
            i += 1
            continue

        if stripped.startswith("## "):
            p = doc.add_paragraph(style="Heading 1")
            r = p.add_run(stripped[3:].strip())
            base.set_run_font(r, name_cn="Arial", name_latin="Arial", size=15.2, bold=True, color=RGBColor.from_string(NAVY))
            i += 1
            continue

        if stripped.startswith("### "):
            p = doc.add_paragraph(style="Heading 2")
            r = p.add_run(stripped[4:].strip())
            base.set_run_font(r, name_cn="Arial", name_latin="Arial", size=12.2, bold=True, color=RGBColor.from_string(BLUE))
            i += 1
            continue

        if stripped == "---":
            p = doc.add_paragraph()
            p.paragraph_format.space_before = Pt(1)
            p.paragraph_format.space_after = Pt(5)
            base.add_bottom_border(p, color="B4C6E7", sz="4")
            i += 1
            continue

        if stripped.startswith(">"):
            quote_lines = []
            while i < len(lines) and lines[i].strip().startswith(">"):
                quote_lines.append(lines[i].strip()[1:].strip())
                i += 1
            p = doc.add_paragraph()
            p.paragraph_format.left_indent = Cm(0.55)
            p.paragraph_format.right_indent = Cm(0.25)
            p.paragraph_format.space_before = Pt(3)
            p.paragraph_format.space_after = Pt(7)
            pPr = p._p.get_or_add_pPr()
            pBdr = OxmlElement("w:pBdr")
            left = OxmlElement("w:left")
            left.set(qn("w:val"), "single")
            left.set(qn("w:sz"), "18")
            left.set(qn("w:space"), "8")
            left.set(qn("w:color"), BLUE)
            pBdr.append(left)
            pPr.append(pBdr)
            base.add_inline(p, " ".join(quote_lines), size=9.4, color=RGBColor(64, 64, 64))
            continue

        if stripped.startswith("- "):
            p = doc.add_paragraph()
            p.paragraph_format.left_indent = Cm(0.72)
            p.paragraph_format.first_line_indent = Cm(-0.36)
            p.paragraph_format.space_after = Pt(2.8)
            r = p.add_run("•  ")
            base.set_run_font(r, size=10.4, bold=True, color=RGBColor.from_string(BLUE))
            base.add_inline(p, stripped[2:].strip(), size=10.4)
            i += 1
            continue

        m = re.match(r"^(\d+)\.\s+(.*)$", stripped)
        if m:
            p = doc.add_paragraph()
            p.paragraph_format.left_indent = Cm(0.8)
            p.paragraph_format.first_line_indent = Cm(-0.5)
            p.paragraph_format.space_after = Pt(2.8)
            r = p.add_run(f"{m.group(1)}.  ")
            base.set_run_font(r, size=10.4, bold=True, color=RGBColor.from_string(BLUE))
            base.add_inline(p, m.group(2).strip(), size=10.4)
            i += 1
            continue

        para = [stripped]
        i += 1
        while i < len(lines):
            nxt = lines[i].strip()
            if not nxt or nxt.startswith(("#", "|", ">", "- ", "---")) or re.match(r"^\d+\.\s+", nxt):
                break
            para.append(nxt)
            i += 1
        p = doc.add_paragraph()
        p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
        base.add_inline(p, " ".join(para), size=10.4)

    doc.core_properties.title = "FI-D-26-04083 Peer Review Report"
    doc.core_properties.subject = "Journal of the Franklin Institute peer review report"
    doc.core_properties.author = "Academic review assistant"
    doc.core_properties.keywords = "peer review; Wi-Fi indoor positioning; conformal prediction; reproducibility"
    doc.save(OUT)
    print(f"Saved {OUT} ({OUT.stat().st_size} bytes)")


if __name__ == "__main__":
    main()
