from copy import deepcopy
from pathlib import Path
import shutil
import tempfile
import zipfile
import xml.etree.ElementTree as ET


SOURCE = Path('/home/oscar/Projects/new-portfolio/output/doc/Oscar_Espinoza_Resume_Revised.docx')
OUTPUT = SOURCE
W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main'
NS = {'w': W}
ET.register_namespace('w', W)


EXPERIENCE_BULLETS = {
    'Delet | Full-stack Product Engineer | Mar 2024 - Aug 2026': [
        'Rebuilt an undocumented, live property-operations platform into a maintainable system; reduced monthly infrastructure cost by ~90%.',
        'Delivered the end-to-end self-guided showing journey, from booking and identity verification to time-limited access and an operational audit trail.',
        'Replaced manual, laptop-dependent releases with an automated delivery process and quality checks, cutting release time by roughly threefold.',
        'Migrated interconnected live customer data and introduced operational safeguards while modernizing the product without downtime.',
        'Re-modeled production data, improving key admin queries from 10+ seconds to ~1 second; added automated checks, deployments, and observability.',
    ],
    'DevLabs | Full-stack Engineer | Feb 2022 - Feb 2024': [
        'Delivered city and country discovery and results experiences over a 350K-listing catalog maintained by an external provider.',
        'Took ownership of an inherited client product with undocumented behavior and changing requirements while shipping production booking flows.',
        'Delivered account management, checkout, refunds, and multicurrency booking journeys on a client timeline.',
        'Launched the product to production; its later catalog-feed failure was an external dependency outside the application delivered.',
    ],
    'TSG ProAdvisor | Full-stack Engineer | Jan 2021 - Feb 2022': [
        'Built the company\'s public website and sales workflows, which remained its public front door after the engagement.',
        'Moved customer enrollment from phone calls or bank transfers into an online payment journey.',
        'Built a reliable enquiry integration boundary so submissions were validated and surfaced instead of silently being lost.',
        'Enabled staff to update pricing independently, removing developer-managed price changes and deployment handoffs.',
    ],
    'Buenos Aires City Government | Functional Analyst | Jan 2020 - Dec 2020': [
        'Translated stakeholder needs into IT requirements and process improvements, coordinating business and technical teams.',
        'Facilitated alignment between business and technical teams, clarifying operational constraints and priorities before delivery.',
    ],
}


def text_of(paragraph):
    return ''.join(node.text or '' for node in paragraph.findall('.//w:t', NS))


def set_text(paragraph, value):
    texts = paragraph.findall('.//w:t', NS)
    if not texts:
        raise ValueError('Paragraph has no text element')
    texts[0].text = value
    texts[0].set('{http://www.w3.org/XML/1998/namespace}space', 'preserve')
    for text in texts[1:]:
        text.text = ''


def make_bullet(template, value):
    bullet = deepcopy(template)
    set_text(bullet, value)
    return bullet


def is_boundary(paragraph):
    value = text_of(paragraph).strip()
    return value in EXPERIENCE_BULLETS or value == 'EDUCATION'


def replace_experience_bullets(body, heading, values):
    paragraphs = list(body.findall('w:p', NS))
    heading_index = next(i for i, paragraph in enumerate(paragraphs) if text_of(paragraph).strip() == heading)
    start = heading_index + 1
    end = next(i for i in range(start, len(paragraphs)) if is_boundary(paragraphs[i]))
    # The City Government entry can already have no bullets in an intermediate
    # draft. Reuse the first experience bullet's formatting in that case.
    template = paragraphs[start] if start < end else paragraphs[next(
        i + 1 for i, paragraph in enumerate(paragraphs)
        if text_of(paragraph).strip() == 'Delet | Full-stack Product Engineer | Mar 2024 - Aug 2026'
    )]

    for paragraph in paragraphs[start:end]:
        body.remove(paragraph)

    insertion_index = list(body).index(paragraphs[heading_index]) + 1
    for value in values:
        body.insert(insertion_index, make_bullet(template, value))
        insertion_index += 1


def ensure_city_government_entry(body):
    heading = 'Buenos Aires City Government | Functional Analyst | Jan 2020 - Dec 2020'
    if any(text_of(paragraph).strip() == heading for paragraph in body.findall('w:p', NS)):
        return

    paragraphs = list(body.findall('w:p', NS))
    tsg_heading = next(paragraph for paragraph in paragraphs if text_of(paragraph).strip() == 'TSG ProAdvisor | Full-stack Engineer | Jan 2021 - Feb 2022')
    bullet_template = paragraphs[next(
        i + 1 for i, paragraph in enumerate(paragraphs)
        if text_of(paragraph).strip() == 'Delet | Full-stack Product Engineer | Mar 2024 - Aug 2026'
    )]
    education = next(paragraph for paragraph in paragraphs if text_of(paragraph).strip() == 'EDUCATION')
    index = list(body).index(education)
    city_heading = deepcopy(tsg_heading)
    set_text(city_heading, heading)
    body.insert(index, city_heading)
    for offset, value in enumerate(EXPERIENCE_BULLETS[heading], start=1):
        body.insert(index + offset, make_bullet(bullet_template, value))


def main():
    with zipfile.ZipFile(SOURCE) as source_zip:
        infos = source_zip.infolist()
        contents = {info.filename: source_zip.read(info.filename) for info in infos}

    document = ET.fromstring(contents['word/document.xml'])
    body = document.find('.//w:body', NS)
    ensure_city_government_entry(body)
    for heading, bullets in EXPERIENCE_BULLETS.items():
        replace_experience_bullets(body, heading, bullets)

    contents['word/document.xml'] = ET.tostring(document, encoding='utf-8', xml_declaration=True)
    with tempfile.NamedTemporaryFile(suffix='.docx', delete=False) as temp_file:
        temp_path = Path(temp_file.name)
    try:
        with zipfile.ZipFile(temp_path, 'w', zipfile.ZIP_DEFLATED) as output_zip:
            for info in infos:
                output_zip.writestr(info, contents[info.filename])
        shutil.move(temp_path, OUTPUT)
    finally:
        temp_path.unlink(missing_ok=True)


if __name__ == '__main__':
    main()
