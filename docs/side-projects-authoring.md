# Side-project content

`src/data/side-projects.ts` is the local typed collection, extending the professional
`Project` model. Pages use `getStaticPaths`; no repository API is called during a
build or by a visitor. `src/data/skills.ts` retains the existing skills and adds
capability descriptions and internal project references.

Content was checked against the project READMEs on 2026-09-07. Public repository
visibility was checked with GitHub during authoring:

| Page | Source repository | Public source link |
| --- | --- | --- |
| Ledger | Ledger | Yes |
| Matchday Plan | plan-bet | Yes |
| Dux MCP | Private repository README | No |
| DevPulse | Private repository README | No |
| Staffing Risk Agent | staffing_agent | Yes |
| Elsewhere | elsewhere | Yes |
| The Game Table | Private repository README | No |
| Systems Field Guide | Private repository README | No |

Public summaries omit private business identifiers, source links, and deployment
configuration. Do not infer production readiness or business outcomes from a
working implementation. Re-check repository visibility before adding source links.

The linked Ledger landing page, Matchday Plan demo, and DevPulse `/docs` returned
HTTP 200 and the expected application content during authoring. Service execution
endpoints are intentionally absent. No public demo was established for the other
projects.

Source images live in `src/assets/images` and are imported as image metadata.
Astro’s `Image` component generates responsive optimized variants at build time.
Images are copied from Matchday Plan's `docs/screenshots/dashboard.png` (deterministic
demo mode) and Elsewhere's recorded comparison view. Other visuals are decorative
HTML/CSS illustrations, explicitly labeled as such; they are not product screenshots
or monitoring measurements.

The AI toolkit includes the user's confirmed hands-on experience with coding agents,
RAG, embeddings/vector search, and MCP. Project examples distinguish grounded saved
facts and authenticated tools without claiming that these projects use vector search.

# Validation

- `bun run build`: Astro/TypeScript diagnostics and generation of 15 static routes.
- Generated HTML: all local link and image destinations resolve.
- Browser checks: desktop and mobile, light/dark themes, all eight project details,
  home → gallery → detail → back, browser back/forward, keyboard capability selection,
  professional case-study return selection, 
  image loading, console errors, and horizontal overflow.
- JavaScript disabled: every capability section is visible and controls are hidden.
- Internal navigation uses Astro ClientRouter to avoid full-document reloads and the
  browser tab loading indicator. Page animations and shared-element morphs remain
  disabled; unsupported browsers use immediate swaps. Controls initialize on page load.

The browser harness and screenshots are temporary verification artifacts in `/tmp`;
no browser dependency was added to the application. No deployment is part of this change.
