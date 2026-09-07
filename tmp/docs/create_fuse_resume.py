from pathlib import Path

from docx import Document
from docx.enum.section import WD_SECTION
from docx.enum.style import WD_STYLE_TYPE
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_TAB_ALIGNMENT
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Inches, Pt, RGBColor


OUTPUT = Path("/home/oscar/Projects/new-portfolio/output/doc/Oscar_Espinoza_Fuse_Resume.docx")
BLACK = RGBColor(0, 0, 0)


def set_cell_free_page(section):
    section.page_width = Inches(8.5)
    section.page_height = Inches(11)
    section.top_margin = Inches(0.42)
    section.bottom_margin = Inches(0.42)
    section.left_margin = Inches(0.56)
    section.right_margin = Inches(0.56)
    section.header_distance = Inches(0.2)
    section.footer_distance = Inches(0.2)


def set_font(run, size=8.7, bold=False, italic=False):
    run.font.name = "Liberation Serif"
    run._element.rPr.rFonts.set(qn("w:eastAsia"), "Liberation Serif")
    run.font.size = Pt(size)
    run.font.bold = bold
    run.font.italic = italic
    run.font.color.rgb = BLACK


def set_spacing(paragraph, before=0, after=0, line=1.0, keep=False):
    fmt = paragraph.paragraph_format
    fmt.space_before = Pt(before)
    fmt.space_after = Pt(after)
    fmt.line_spacing = line
    fmt.keep_with_next = keep


def add_hyperlink(paragraph, text, url, *, size=8.7, bold=False):
    rel_id = paragraph.part.relate_to(
        url,
        "http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink",
        is_external=True,
    )
    hyperlink = OxmlElement("w:hyperlink")
    hyperlink.set(qn("r:id"), rel_id)
    run = OxmlElement("w:r")
    rpr = OxmlElement("w:rPr")
    fonts = OxmlElement("w:rFonts")
    fonts.set(qn("w:ascii"), "Liberation Serif")
    fonts.set(qn("w:hAnsi"), "Liberation Serif")
    color = OxmlElement("w:color")
    color.set(qn("w:val"), "000000")
    underline = OxmlElement("w:u")
    underline.set(qn("w:val"), "single")
    sz = OxmlElement("w:sz")
    sz.set(qn("w:val"), str(int(size * 2)))
    rpr.extend([fonts, color, underline, sz])
    if bold:
        rpr.append(OxmlElement("w:b"))
    text_element = OxmlElement("w:t")
    text_element.text = text
    run.extend([rpr, text_element])
    hyperlink.append(run)
    paragraph._p.append(hyperlink)


def add_bottom_rule(paragraph):
    ppr = paragraph._p.get_or_add_pPr()
    borders = ppr.find(qn("w:pBdr"))
    if borders is None:
        borders = OxmlElement("w:pBdr")
        ppr.append(borders)
    bottom = OxmlElement("w:bottom")
    bottom.set(qn("w:val"), "single")
    bottom.set(qn("w:sz"), "5")
    bottom.set(qn("w:space"), "1")
    bottom.set(qn("w:color"), "000000")
    borders.append(bottom)


def section_heading(doc, text):
    p = doc.add_paragraph()
    set_spacing(p, before=4.1, after=1.8, line=1.0, keep=True)
    r = p.add_run(text.upper())
    set_font(r, 10.0, bold=True)
    add_bottom_rule(p)
    return p


def role_line(doc, company, role, dates):
    p = doc.add_paragraph()
    set_spacing(p, before=2.1, after=0.35, line=1.0, keep=True)
    p.paragraph_format.tab_stops.add_tab_stop(Inches(7.38), WD_TAB_ALIGNMENT.RIGHT)
    set_font(p.add_run(company), 9.0, bold=True)
    set_font(p.add_run(f" | {role}"), 9.0, italic=True)
    set_font(p.add_run(f"\t{dates}"), 9.0, bold=True)
    return p


def bullet(doc, text):
    p = doc.add_paragraph(style="Resume Bullet")
    set_spacing(p, before=0, after=0.65, line=1.0)
    set_font(p.add_run("- "), 8.5, bold=True)
    set_font(p.add_run(text), 8.5)
    return p


def project_line(doc, name, url):
    p = doc.add_paragraph()
    set_spacing(p, before=1.9, after=0.3, line=1.0, keep=True)
    set_font(p.add_run(name), 9.0, bold=True)
    set_font(p.add_run(" | "), 9.0)
    add_hyperlink(p, "GitHub repository", url, size=9.0)
    return p


def labeled_line(doc, label, text):
    p = doc.add_paragraph()
    set_spacing(p, before=0, after=0.4, line=1.0)
    set_font(p.add_run(label + ": "), 8.4, bold=True)
    set_font(p.add_run(text), 8.4)
    return p


def create_resume():
    doc = Document()
    set_cell_free_page(doc.sections[0])
    styles = doc.styles
    normal = styles["Normal"]
    normal.font.name = "Liberation Serif"
    normal._element.rPr.rFonts.set(qn("w:eastAsia"), "Liberation Serif")
    normal.font.size = Pt(8.7)
    normal.font.color.rgb = BLACK

    bullet_style = styles.add_style("Resume Bullet", WD_STYLE_TYPE.PARAGRAPH)
    bullet_style.base_style = normal
    bullet_style.paragraph_format.left_indent = Inches(0.17)
    bullet_style.paragraph_format.first_line_indent = Inches(-0.14)
    bullet_style.paragraph_format.right_indent = Inches(0)
    bullet_style._element.get_or_add_pPr().append(OxmlElement("w:keepNext"))

    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    set_spacing(p, after=0.2, line=1.0)
    set_font(p.add_run("Oscar Espinoza"), 19.0, bold=True)

    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    set_spacing(p, after=0.55, line=1.0)
    set_font(p.add_run("Full-Stack Software Engineer"), 11.0, bold=True)

    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    set_spacing(p, after=1.1, line=1.0)
    add_hyperlink(p, "oscardavid2094@gmail.com", "mailto:oscardavid2094@gmail.com", size=8.6)
    set_font(p.add_run("  |  +54 11 6486 1139  |  "), 8.6)
    add_hyperlink(p, "linkedin.com/in/oscar-d-espinoza", "https://www.linkedin.com/in/oscar-d-espinoza", size=8.6)

    section_heading(doc, "Experience")
    role_line(doc, "Delet", "Full-Stack Product Engineer", "Mar 2024 - Aug 2026")
    bullet(doc, "Owned customer and property-operations features end to end, from discovery and architecture through deployment, monitoring, and production iteration.")
    bullet(doc, "Built tenant-scoped RAG analytics in TypeScript/Node.js with pgvector and provider-flexible OpenAI routing; deterministic controls enforced exact metrics and permissions.")
    bullet(doc, "Built incident-remediation agents connecting Slack alerts and tickets through structured tool calls, retries, and safe stops; ran Jest/Playwright tests, captured Better Stack traces, evaluated regressions, and opened human-reviewed PRs.")
    bullet(doc, "Rebuilt the platform with Next.js, NestJS, and PostgreSQL, cutting infrastructure cost by ~90% and key queries from 10+ seconds to ~1 second; added CI/CD and observability.")
    bullet(doc, "Delivered identity verification, booking, time-limited access control, and third-party workflows for property operations.")

    role_line(doc, "DevLabs", "Full-Stack Engineer", "Feb 2022 - Feb 2024")
    bullet(doc, "Owned a Next.js, Express, PostgreSQL, and REST product spanning search, accounts, booking, and a 350K-listing third-party catalog.")
    bullet(doc, "Built event-driven Stripe webhooks, checkout, refunds, and multicurrency payments; reduced observed search waits from multiple seconds to under one second.")

    role_line(doc, "TSG ProAdvisor", "Full-Stack Engineer", "Jan 2021 - Feb 2022")
    bullet(doc, "Built Next.js, Express, and PostgreSQL sales workflows with Zoho lead integration, online payments, and operator-managed pricing.")

    role_line(doc, "Buenos Aires City Government", "Functional Analyst", "Jan 2020 - Dec 2020")
    bullet(doc, "Translated stakeholder needs into requirements and coordinated business and technical teams around operational constraints.")

    section_heading(doc, "Software Projects")
    project_line(doc, "DevPulse", "https://github.com/Oscar-Espinoza/dev-pulse")
    bullet(doc, "FastAPI/PostgreSQL uptime and latency monitoring API with API-key isolation, recurring APScheduler jobs, result history, statistics, quotas, and structured logging.")
    bullet(doc, "Used SQLAlchemy, Alembic, httpx, pytest, and async tests covering scheduling, failures, authorization, and incident aggregation.")
    project_line(doc, "Ledger", "https://github.com/Oscar-Espinoza/Ledger")
    bullet(doc, "Django group-expense application with authenticated group workflows and equal, exact, and percentage splits using Decimal-exact rounding.")
    bullet(doc, "Implemented greedy settlement suggestions and Django tests; packaged with Docker for Render and Neon PostgreSQL.")

    section_heading(doc, "Skills")
    labeled_line(doc, "Languages/Frontend", "TypeScript, Python, React, Next.js, React Query, Zustand")
    labeled_line(doc, "Backend/Data", "Node.js, NestJS, Express, FastAPI, Django, REST APIs, PostgreSQL, SQLAlchemy, pgvector")
    labeled_line(doc, "Production AI", "OpenAI, RAG, prompt engineering, structured outputs/tool calling, multi-agent workflows, custom evaluations, human-in-the-loop guardrails")
    labeled_line(doc, "Delivery/Quality", "AWS, Railway, Render, GitHub Actions, CI/CD, Docker, Jest, Playwright, pytest, Better Stack, PostHog")

    section_heading(doc, "Education")
    role_line(doc, "Universidad de Nueva Esparta", "B.Sc. Computer Science", "2012 - 2018")
    p = doc.add_paragraph()
    set_spacing(p, before=1.0, after=0, line=1.0)
    set_font(p.add_run("Microverse"), 9.0, bold=True)
    set_font(p.add_run(" | Full Stack Software Engineering Program"), 9.0, italic=True)

    settings = doc.settings._element
    compat = settings.find(qn("w:compat"))
    if compat is None:
        compat = OxmlElement("w:compat")
        settings.append(compat)
    do_not_expand = OxmlElement("w:doNotExpandShiftReturn")
    compat.append(do_not_expand)

    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    doc.save(OUTPUT)


if __name__ == "__main__":
    create_resume()
