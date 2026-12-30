#!/usr/bin/env python3
"""Build a concise, journal-style Chinese peer-review summary DOCX."""
from __future__ import annotations

from pathlib import Path

from docx import Document
from docx.enum.table import WD_CELL_VERTICAL_ALIGNMENT, WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Cm, Pt, RGBColor

ROOT = Path(__file__).resolve().parent
OUT = ROOT / "FI-D-26-04083_审稿意见摘要.docx"

NAVY = "17365D"
BLUE = "1F4E79"
PALE_BLUE = "DCE6F1"
VERY_LIGHT = "F4F7FB"
RULE = "B4C6E7"
DARK = RGBColor(30, 30, 30)
GRAY = RGBColor(90, 90, 90)
ACCENT = RGBColor(31, 78, 121)
WHITE = RGBColor(255, 255, 255)


def set_run_font(run, east="宋体", latin="Times New Roman", size=10.8, bold=None, italic=None, color=None):
    run.font.name = latin
    run.font.size = Pt(size)
    rPr = run._element.get_or_add_rPr()
    rFonts = rPr.find(qn("w:rFonts"))
    if rFonts is None:
        rFonts = OxmlElement("w:rFonts")
        rPr.append(rFonts)
    rFonts.set(qn("w:ascii"), latin)
    rFonts.set(qn("w:hAnsi"), latin)
    rFonts.set(qn("w:eastAsia"), east)
    if bold is not None:
        run.bold = bold
    if italic is not None:
        run.italic = italic
    if color is not None:
        run.font.color.rgb = color


def add_bottom_border(paragraph, color=NAVY, sz="8", space="2"):
    pPr = paragraph._p.get_or_add_pPr()
    pBdr = OxmlElement("w:pBdr")
    bottom = OxmlElement("w:bottom")
    bottom.set(qn("w:val"), "single")
    bottom.set(qn("w:sz"), sz)
    bottom.set(qn("w:space"), space)
    bottom.set(qn("w:color"), color)
    pBdr.append(bottom)
    pPr.append(pBdr)


def add_left_border_and_shading(paragraph, color=BLUE, fill="F2F6FB"):
    pPr = paragraph._p.get_or_add_pPr()
    pBdr = OxmlElement("w:pBdr")
    left = OxmlElement("w:left")
    left.set(qn("w:val"), "single")
    left.set(qn("w:sz"), "22")
    left.set(qn("w:space"), "10")
    left.set(qn("w:color"), color)
    pBdr.append(left)
    pPr.append(pBdr)
    shd = OxmlElement("w:shd")
    shd.set(qn("w:val"), "clear")
    shd.set(qn("w:color"), "auto")
    shd.set(qn("w:fill"), fill)
    pPr.append(shd)


def set_cell_shading(cell, fill: str):
    tcPr = cell._tc.get_or_add_tcPr()
    shd = tcPr.find(qn("w:shd"))
    if shd is None:
        shd = OxmlElement("w:shd")
        tcPr.append(shd)
    shd.set(qn("w:fill"), fill)
    shd.set(qn("w:val"), "clear")


def set_cell_margins(cell, top=100, start=120, bottom=100, end=120):
    tcPr = cell._tc.get_or_add_tcPr()
    tcMar = tcPr.first_child_found_in("w:tcMar")
    if tcMar is None:
        tcMar = OxmlElement("w:tcMar")
        tcPr.append(tcMar)
    for name, val in (("top", top), ("start", start), ("bottom", bottom), ("end", end)):
        node = tcMar.find(qn(f"w:{name}"))
        if node is None:
            node = OxmlElement(f"w:{name}")
            tcMar.append(node)
        node.set(qn("w:w"), str(val))
        node.set(qn("w:type"), "dxa")


def set_table_borders(table, color=RULE, sz="4"):
    tblPr = table._tbl.tblPr
    borders = tblPr.first_child_found_in("w:tblBorders")
    if borders is None:
        borders = OxmlElement("w:tblBorders")
        tblPr.append(borders)
    for edge in ("top", "left", "bottom", "right", "insideH", "insideV"):
        el = OxmlElement(f"w:{edge}")
        el.set(qn("w:val"), "single")
        el.set(qn("w:sz"), sz)
        el.set(qn("w:space"), "0")
        el.set(qn("w:color"), color)
        borders.append(el)


def add_field(paragraph, instr: str):
    run = paragraph.add_run()
    begin = OxmlElement("w:fldChar")
    begin.set(qn("w:fldCharType"), "begin")
    it = OxmlElement("w:instrText")
    it.set(qn("xml:space"), "preserve")
    it.text = instr
    sep = OxmlElement("w:fldChar")
    sep.set(qn("w:fldCharType"), "separate")
    txt = OxmlElement("w:t")
    txt.text = "1"
    end = OxmlElement("w:fldChar")
    end.set(qn("w:fldCharType"), "end")
    run._r.extend([begin, it, sep, txt, end])


def add_hyperlink(paragraph, text: str, url: str, size=10.3):
    r_id = paragraph.part.relate_to(
        url,
        "http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink",
        is_external=True,
    )
    hl = OxmlElement("w:hyperlink")
    hl.set(qn("r:id"), r_id)
    r = OxmlElement("w:r")
    rPr = OxmlElement("w:rPr")
    fonts = OxmlElement("w:rFonts")
    fonts.set(qn("w:ascii"), "Times New Roman")
    fonts.set(qn("w:hAnsi"), "Times New Roman")
    fonts.set(qn("w:eastAsia"), "宋体")
    rPr.append(fonts)
    c = OxmlElement("w:color")
    c.set(qn("w:val"), "0563C1")
    rPr.append(c)
    sz = OxmlElement("w:sz")
    sz.set(qn("w:val"), str(int(size * 2)))
    rPr.append(sz)
    u = OxmlElement("w:u")
    u.set(qn("w:val"), "single")
    rPr.append(u)
    r.append(rPr)
    t = OxmlElement("w:t")
    t.text = text
    r.append(t)
    hl.append(r)
    paragraph._p.append(hl)


def add_rich_paragraph(doc, parts, size=10.8, space_after=5, first_line=None, align=WD_ALIGN_PARAGRAPH.JUSTIFY):
    """parts: list of (text, style) where style in {'', 'b', 'i', 'bi', 'link'}."""
    p = doc.add_paragraph()
    p.alignment = align
    p.paragraph_format.space_after = Pt(space_after)
    p.paragraph_format.line_spacing = 1.42
    if first_line is not None:
        p.paragraph_format.first_line_indent = Cm(first_line)
    for text, kind in parts:
        if kind == "link":
            add_hyperlink(p, text, "https://muthuni-ojs.org/index.php/mjet/article/view/1265", size=size)
        else:
            r = p.add_run(text)
            set_run_font(
                r,
                east="宋体",
                latin="Times New Roman",
                size=size,
                bold=(kind in ("b", "bi")),
                italic=(kind in ("i", "bi")),
                color=DARK,
            )
    return p


def add_section_heading(doc, num: str, title: str):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(12)
    p.paragraph_format.space_after = Pt(5)
    p.paragraph_format.keep_with_next = True
    r = p.add_run(f"{num}. {title}")
    set_run_font(r, east="微软雅黑", latin="Arial", size=13.0, bold=True, color=RGBColor.from_string(NAVY))
    add_bottom_border(p, color="D9E2F3", sz="6", space="3")
    return p


def add_flaw(doc, number: int, title: str, location: str, details, significance):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(10)
    p.paragraph_format.space_after = Pt(2)
    p.paragraph_format.keep_with_next = True
    r = p.add_run(f"{number}. {title}")
    set_run_font(r, east="微软雅黑", latin="Arial", size=11.3, bold=True, color=RGBColor.from_string(BLUE))

    loc = doc.add_paragraph()
    loc.paragraph_format.left_indent = Cm(0.38)
    loc.paragraph_format.space_before = Pt(1)
    loc.paragraph_format.space_after = Pt(3)
    loc.paragraph_format.line_spacing = 1.25
    loc.paragraph_format.keep_with_next = True
    r = loc.add_run("定位｜")
    set_run_font(r, east="微软雅黑", latin="Arial", size=9.0, bold=True, color=GRAY)
    r = loc.add_run(location)
    set_run_font(r, east="宋体", latin="Times New Roman", size=9.0, color=GRAY)

    # Detail paragraph; may be a list of rich parts
    detail_p = add_rich_paragraph(doc, details, size=10.7, space_after=3, first_line=0.0)
    detail_p.paragraph_format.left_indent = Cm(0.38)
    detail_p.paragraph_format.keep_with_next = True
    # "Why it matters" paragraph
    sig_parts = [("影响与要求｜", "b")] + significance
    sig_p = add_rich_paragraph(doc, sig_parts, size=10.7, space_after=4, first_line=0.0)
    sig_p.paragraph_format.left_indent = Cm(0.38)
    return sig_p


def main():
    doc = Document()
    # Page setup A4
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

    # Normal style
    normal = doc.styles["Normal"]
    normal.font.name = "Times New Roman"
    normal.font.size = Pt(10.8)
    normal.font.color.rgb = DARK
    normal.element.rPr.rFonts.set(qn("w:eastAsia"), "宋体")
    normal.paragraph_format.line_spacing = 1.42
    normal.paragraph_format.space_after = Pt(5)

    # Running header
    hp = sec.header.paragraphs[0]
    hp.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    hr = hp.add_run("Journal of the Franklin Institute  ·  Peer Review Summary")
    set_run_font(hr, east="宋体", latin="Times New Roman", size=8.5, color=GRAY)
    add_bottom_border(hp, color="B4C6E7", sz="4", space="2")

    # Footer with page number
    fp = sec.footer.paragraphs[0]
    fp.alignment = WD_ALIGN_PARAGRAPH.CENTER
    fr = fp.add_run("FI-D-26-04083  ·  主审审稿意见摘要  ·  ")
    set_run_font(fr, east="宋体", latin="Times New Roman", size=8.5, color=GRAY)
    add_field(fp, " PAGE")
    fr = fp.add_run(" / ")
    set_run_font(fr, east="宋体", latin="Times New Roman", size=8.5, color=GRAY)
    add_field(fp, " NUMPAGES")

    # Title block
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(2)
    p.paragraph_format.space_after = Pt(1)
    r = p.add_run("审稿意见摘要")
    set_run_font(r, east="微软雅黑", latin="Arial", size=23, bold=True, color=RGBColor.from_string(NAVY))

    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(0)
    p.paragraph_format.space_after = Pt(4)
    r = p.add_run("MANUSCRIPT FI-D-26-04083  ·  JOURNAL OF THE FRANKLIN INSTITUTE")
    set_run_font(r, east="微软雅黑", latin="Arial", size=8.8, bold=True, color=RGBColor.from_string("5B7FA6"))
    add_bottom_border(p, color=NAVY, sz="12", space="4")

    # Metadata table
    meta = [
        ("稿件题目", "A Closed-Form Family of Reservoir and Attention Models for Wi-Fi Indoor Positioning: Physics-Informed and Conformally Certified"),
        ("期刊与栏目", "Journal of the Franklin Institute  /  Original Research – Data Science & Signal Processing"),
        ("审稿依据", "PeerReviewGuidance.pdf（Elsevier Structured Peer Review Guidance for Original Research Article Type，2026 年 4 月）"),
        ("审稿结论", "大修（Major Revision）；若 Dataset B 来源与样本差异无法合理解释，建议拒稿（Reject）"),
    ]
    table = doc.add_table(rows=len(meta), cols=2)
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    table.autofit = False
    set_table_borders(table)
    for i, (label, value) in enumerate(meta):
        row = table.rows[i]
        for j, txt in enumerate((label, value)):
            cell = row.cells[j]
            cell.width = Cm(3.2) if j == 0 else Cm(13.0)
            cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
            set_cell_margins(cell, top=80, bottom=80)
            if j == 0:
                set_cell_shading(cell, "E9EFF7")
            else:
                set_cell_shading(cell, "FFFFFF")
            cp = cell.paragraphs[0]
            cp.paragraph_format.space_after = Pt(0)
            cp.paragraph_format.line_spacing = 1.22
            run = cp.add_run(txt)
            if j == 0:
                set_run_font(run, east="微软雅黑", latin="Arial", size=9.3, bold=True, color=RGBColor.from_string(NAVY))
            elif i == 0:
                set_run_font(run, east="宋体", latin="Times New Roman", size=9.6, italic=True, color=DARK)
            elif i == 3:
                set_run_font(run, east="宋体", latin="Times New Roman", size=9.6, bold=True, color=DARK)
            else:
                set_run_font(run, east="宋体", latin="Times New Roman", size=9.6, color=DARK)
    sp = doc.add_paragraph()
    sp.paragraph_format.space_after = Pt(0)
    sp.paragraph_format.line_spacing = 0.6

    # Overall judgment callout
    p = add_rich_paragraph(
        doc,
        [
            ("总体判断｜", "b"),
            ("选题与评测思路具有价值，但当前版本在数据可追溯性、校准有效性、比较公平性、统计推断和在线可行性五个方面存在阻断性问题，需大修后再审。", ""),
        ],
        size=10.8,
        space_after=2,
        first_line=0.0,
    )
    p.paragraph_format.left_indent = Cm(0.25)
    p.paragraph_format.right_indent = Cm(0.15)
    p.paragraph_format.space_before = Pt(4)
    p.paragraph_format.line_spacing = 1.35
    add_left_border_and_shading(p)

    add_section_heading(doc, "一", "稿件内容概述")
    add_rich_paragraph(
        doc,
        [
            (
                "本文面向 Wi-Fi 指纹室内定位，提出一个无需梯度下降的模型族。该方法以各 AP 的对数距离物理特征和 W3KNN 粗定位作为残差种子，利用静态测量合成的随机游走序列训练四种仅含岭回归读出的模型——MM-ESN、PI-NGRC、ARC-Pos 与 GeoFormer-CF——并通过可靠性门控或共识仲裁以及 split conformal 输出位置及半径。作者在 Dataset A、UJIIndoorLoc 和同楼层 Dataset B 上比较重复采样划分、整坐标留出、五折交叉验证及网格稀疏化，报告 ARC-Pos 在重复划分上约为 0.47 ± 0.03 m、整坐标留出下除粒子滤波外多数模型为 1.76–1.90 m，以及 UJIIndoorLoc 时移下覆盖率降至 52.4%。",
                "",
            )
        ],
        size=10.8,
        space_after=4,
        first_line=0.74,
    )

    add_section_heading(doc, "二", "主要亮点")
    # strengths
    for idx, (lead, body) in enumerate(
        [
            ("工程路线务实，资源与实现门槛较低。", "四个分支仅训练线性岭回归读出，将物理特征、W3KNN 残差种子、可靠性门控和随机游走增广统一到一条 CPU 管线；Table 1 的消融较清楚地展示了种子输入、门控与增广各自的贡献。"),
            ("评测设计具有方法学价值，负结果披露诚实。", "稿件同时报告重复划分、整坐标留出、稀疏网格、UJIIndoorLoc 与同层第二次采集，并主动披露粒子滤波失效、磁力计贡献很小、UJIIndoorLoc 覆盖率坍缩，以及梯度训练对照仅采用单一配置，揭示了重复采样可能造成的内插乐观偏差。"),
        ],
        start=1,
    ):
        p = doc.add_paragraph()
        p.paragraph_format.left_indent = Cm(0.55)
        p.paragraph_format.first_line_indent = Cm(-0.55)
        p.paragraph_format.space_after = Pt(4)
        p.paragraph_format.line_spacing = 1.42
        p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
        r = p.add_run(f"{idx}.  ")
        set_run_font(r, east="微软雅黑", latin="Arial", size=10.5, bold=True, color=RGBColor.from_string(BLUE))
        r = p.add_run(lead)
        set_run_font(r, east="宋体", latin="Times New Roman", size=10.8, bold=True, color=DARK)
        r = p.add_run(body)
        set_run_font(r, east="宋体", latin="Times New Roman", size=10.8, color=DARK)

    add_section_heading(doc, "三", "五个致命缺点")

    # Flaw 1
    add_flaw(
        doc,
        1,
        "Dataset B 的样本来源无法与所引文献对应",
        "PDF p.24，§5.2 第 1 段（段首：“To test single-site generalization…”）；引用见 p.32 [48]。",
        [
            ("该段报告 651 个参考点、6,510 条记录和 1,191 m² 部署区。所引 [48] 的", ""),
            ("出版方公开页面", "link"),
            ("显示论文发表于 2026 年（非稿件所写 2025 年），摘要明确为 517 个参考点、2,632 m²、12 个 AP，两者相差 134 个参考点。", ""),
        ],
        [
            ("若差异不能由数据版本、纳入规则或引用对象解释，Table 7、Figure 7 和“three environments”的外部验证结论均无法核验；应补交数据字典与逐项对应，否则撤回 Dataset B 相关结果并修正书目信息。", ""),
        ],
    )

    # Flaw 2
    add_flaw(
        doc,
        2,
        "Conformal 校准复用训练数据并用于超参数选择",
        "PDF p.11，§3.1 “Random-walk augmentation” 段；PDF p.13，§3.6 式 (10) 所在段（段首：“arbitrates between…”）。",
        [
            ("前 350 条游走（35,000 个状态）训练岭读出，后 50 条（5,000 个状态）被作为 held-out validation walks 用于门控调温与 conformal 校准；但所有游走均从同一批 2,752 条训练指纹（344 × 8）中抽样，同一条原始指纹可同时进入训练与校准。该段还用同一批校准状态选择门控温度并计算式 (10) 的常数半径。", ""),
        ],
        [
            ("这破坏了 split conformal 对独立校准及与测试可交换的要求。88.1–88.4% 只能是该构造下的经验覆盖率，不能支持题目中的 “Conformally Certified”；应另设不参与训练与调参的独立校准集，并分模型、分数据集报告覆盖率与置信区间。", ""),
        ],
    )

    # Flaw 3
    add_flaw(
        doc,
        3,
        "提出模型与基线采用不同评分单元，两次测试重复的合并规则未定义",
        "PDF p.17，§5 第 1 段（段首：“Additionally, Table 2 reports…”）及同页 Table 2；PDF p.21 Table 5 标题；PDF p.27 Table 7 标题。",
        [
            ("Table 2 中静态 W3KNN 的 n = 688，而轨迹 W3KNN 与提出模型均为 n = 344；Table 5 与 Table 7 标题进一步说明，reservoir/attention 模型“每坐标一个估计”，kNN 与 RF 则使用该坐标下的全部测试扫描。正文未定义两个测试重复如何聚合为一个估计，且最优均值在 0.49、0.47、0.59、0.64 m 等不同对照间切换。", ""),
        ],
        [
            ("不同评分单元导致均值、中位数、P90、最大值和显著性检验不可直接对照；应在相同测试样本、相同聚合规则下重算全部主表，明确 n 与不确定度，并固定一套主基线。", ""),
        ],
    )

    # Flaw 4
    add_flaw(
        doc,
        4,
        "评测协议与统计推断错位：随机重复划分被称为 seeds，不显著被当作无差异",
        "PDF p.15 末–p.16 首，§4 以 “Regime A is…” 开头的跨页段落；PDF p.20 Table 4；PDF p.22 Figure 5。",
        [
            ("该段声称 regime C 重复官方划分十次种子，但确定性 W3KNN 在 Table 5/Figure 5 中仍有 0.56 ± 0.02 m 的波动，说明实际变化的是随机 8/2 重复划分而非模型种子。这些划分共享同一批 344 个坐标 × 10 次扫描，不是独立样本，配对 Wilcoxon 的 p 值不能按独立观测解释；同一段还将随机整坐标留出称为满足 [45]、[46] 的 spatial-blocking。", ""),
        ],
        [
            ("五折空间检验的精确双侧 p 值下限为 0.0625，经 Holm 校正后结构上不可能显著，“no pairwise difference survives correction”不能被解释为方法等价或无差异。应改名协议、采用考虑划分相关性的重抽样推断，并增加空间块或明确的等价性检验。", ""),
        ],
    )

    # Flaw 5
    add_flaw(
        doc,
        5,
        "MM-ESN 使用未来扫描，不能纳入实时在线定位与部署主张",
        "PDF p.11，§3.2 第 1 段（段首：“A leaky-integrator reservoir…”）；PDF p.19，§5 “Regarding the computational cost…” 段；相关综合表述见 §6。",
        [
            ("第 3.2 节明确写出前向与后向 reservoir，后向通道重排后使每一步同时看到过去和未来，并称其为 “offline smoothing analogue”。然而 p.19 仍报告 MM-ESN 为 0.28 ms/fix，并称所有成员均实时、单核每秒可处理数千次定位；实时系统无法获得未来扫描。", ""),
        ],
        [
            ("该模型至少不是因果在线估计器，其延迟与实时性结论无效；应单独评测仅使用当前与过去扫描的因果 MM-ESN，或将其明确归为离线平滑器并从实时与部署主张中删除。", ""),
        ],
    )

    add_section_heading(doc, "四", "总体结论")
    add_rich_paragraph(
        doc,
        [
            ("本文选题重要、工程实现有吸引力，评测设计也具方法学价值；但上述五项分别涉及外部验证可信度、核心不确定性保证、主结果可比性、统计结论有效性与在线可行性，均触及论文的中心主张。建议大修；若 Dataset B 的来源与样本差异不能合理解释，或作者无法提供可复现的代码、划分和预测结果，建议拒稿。", ""),
        ],
        size=10.8,
        space_after=6,
        first_line=0.74,
    )

    # Note block
    p = add_rich_paragraph(
        doc,
        [
            ("说明｜", "b"),
            ("本文页码均为投稿 PDF 页码；段落定位以段首文字为锚点。外部核对仅基于出版方公开摘要与书目元数据，未取得 Dataset B 原始数据或作者代码，故未独立重跑模型；关于校准泄漏、统计依赖与因果性的判断均为依据稿件自述实验设计作出的方法学推断。", ""),
        ],
        size=9.0,
        space_after=0,
        first_line=0.0,
    )
    p.paragraph_format.left_indent = Cm(0.25)
    p.paragraph_format.right_indent = Cm(0.15)
    p.paragraph_format.space_before = Pt(6)
    p.paragraph_format.line_spacing = 1.3
    add_left_border_and_shading(p, color="9DB4D6", fill="F7F9FC")
    for run in p.runs:
        if run.font.name != "宋体":
            run.font.color.rgb = GRAY

    # document properties
    doc.core_properties.title = "FI-D-26-04083 审稿意见摘要"
    doc.core_properties.subject = "Journal of the Franklin Institute peer-review summary"
    doc.core_properties.author = "Academic review assistant"
    doc.core_properties.keywords = "审稿意见; Wi-Fi indoor positioning; conformal prediction; reproducibility"
    doc.save(OUT)
    print(f"Saved {OUT} ({OUT.stat().st_size} bytes)")


if __name__ == "__main__":
    main()
