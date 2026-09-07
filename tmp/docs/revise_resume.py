from pathlib import Path
import shutil
import tempfile
import zipfile
import xml.etree.ElementTree as ET

SOURCE = Path('/home/oscar/Documents/Oscar_Espinoza_Resume_Revised.docx')
OUTPUT = Path('/home/oscar/Projects/new-portfolio/output/doc/Oscar_Espinoza_Resume_Revised.docx')
W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main'
NS = {'w': W}
ET.register_namespace('w', W)


def replace_runs(paragraph, values):
    runs = [node for node in paragraph if node.tag == f'{{{W}}}r']
    if len(runs) < len(values):
        raise ValueError(f'Not enough runs for paragraph: {values!r}')
    for run, value in zip(runs, values):
        texts = run.findall('.//w:t', NS)
        if not texts:
            raise ValueError('Run has no text element')
        texts[0].text = value
        texts[0].set('{http://www.w3.org/XML/1998/namespace}space', 'preserve')
        for extra in texts[1:]:
            extra.text = ''
    for run in runs[len(values):]:
        for text in run.findall('.//w:t', NS):
            text.text = ''


def main():
    with zipfile.ZipFile(SOURCE) as source_zip:
        contents = {info.filename: source_zip.read(info.filename) for info in source_zip.infolist()}
        infos = source_zip.infolist()
        document = ET.fromstring(contents['word/document.xml'])
        paragraphs = document.findall('.//w:body/w:p', NS)

        replace_runs(paragraphs[1], ['Full-stack Product Engineer'])
        replace_runs(paragraphs[4], [
            'Full-stack product engineer with 5+ years building production web applications across frontend, backend, data, and delivery. I turn ambiguous operational problems into reliable systems, from architecture and implementation through deployment, observability, and iteration.'
        ])
        replace_runs(paragraphs[6], ['Frontend: ', 'TypeScript, JavaScript, React, Next.js, Tailwind CSS'])
        replace_runs(paragraphs[7], ['Backend: ', 'Node.js, Express.js, NestJS, PostgreSQL, MongoDB'])
        replace_runs(paragraphs[8], ['Cloud & Delivery: ', 'AWS, Railway, GitHub Actions, CI/CD, Docker'])
        replace_runs(paragraphs[9], ['Product & Observability: ', 'Stripe, PostHog, Zoho API, third-party integrations'])
        replace_runs(paragraphs[10], [''])

        replace_runs(paragraphs[12], ['Delet | Full-stack Product Engineer | Mar 2024 - Aug 2026'])
        replace_runs(paragraphs[13], [
            'Rebuilt a live, undocumented property-operations platform to Next.js, NestJS, PostgreSQL, Railway, and GitHub Actions; reduced monthly infrastructure cost by ~90%.'
        ])
        replace_runs(paragraphs[14], [
            'Re-modeled production data in PostgreSQL, improving key admin queries from 10+ seconds to ~1 second; added automated checks, deployments, and observability.'
        ])

        replace_runs(paragraphs[16], ['DevLabs | Full-stack Engineer | Feb 2022 - Feb 2024'])
        replace_runs(paragraphs[17], [
            'Owned search, booking, and Stripe payment flows for Yovivo, an extended-stay platform built over a 350K-listing third-party catalog.'
        ])
        replace_runs(paragraphs[18], [
            'Used response caching, server-side filtering, pagination, and debounced input to cut observed search waits from multiple seconds to under one second.'
        ])

        replace_runs(paragraphs[19], ['TSG ProAdvisor | Full-stack Engineer | Jan 2021 - Feb 2022'])
        replace_runs(paragraphs[20], [
            'Built a Next.js, Express, and PostgreSQL marketing site with Zoho lead capture, online payments, and staff-editable pricing, removing manual handoffs.'
        ])

        replace_runs(paragraphs[22], ['Buenos Aires City Government | Functional Analyst', ' | Jan 2020 - Dec 2020'])
        replace_runs(paragraphs[23], [
            'Translated stakeholder needs into IT requirements and process improvements, coordinating business and technical teams.'
        ])

        body = document.find('.//w:body', NS)
        for index in (24, 21, 15):
            body.remove(paragraphs[index])

        document_xml = ET.tostring(document, encoding='utf-8', xml_declaration=True)
        OUTPUT.parent.mkdir(parents=True, exist_ok=True)
        with tempfile.NamedTemporaryFile(suffix='.docx', delete=False) as temp_file:
            temp_path = Path(temp_file.name)
        try:
            with zipfile.ZipFile(temp_path, 'w', zipfile.ZIP_DEFLATED) as output_zip:
                for info in infos:
                    output_zip.writestr(info, document_xml if info.filename == 'word/document.xml' else contents[info.filename])
            shutil.move(temp_path, OUTPUT)
        finally:
            temp_path.unlink(missing_ok=True)


if __name__ == '__main__':
    main()
