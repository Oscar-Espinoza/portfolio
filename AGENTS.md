# Working agreements

- Infer intent from the request and available context. Make routine decisions and carry authorized work through implementation and verification.
- Preserve existing user changes, including staged changes. Avoid destructive operations or history rewriting unless explicitly requested.
- Ask only when missing information materially changes the result or an irreversible external action needs approval. Complete useful authorized work first.
- Keep changes focused and communicate outcomes, validation, and material limitations concisely.
- Do not deploy or publish unless requested.

## Project

This is Oscar Espinoza’s static Astro portfolio, using TypeScript, Tailwind CSS, and custom CSS. Keep it lightweight; no backend or runtime content API is needed.

- `src/pages/index.astro`: homepage bento layout.
- `src/pages/projects.astro` and `src/pages/projects/[slug].astro`: professional projects and case studies.
- `src/pages/side-projects.astro` and `src/pages/side-projects/[slug].astro`: independent projects.
- `src/pages/skills.astro`: interactive capability workbench.
- `src/data/site.ts`, `side-projects.ts`, and `skills.ts`: typed local content.
- `src/layouts/BaseLayout.astro`: shared document, theme initialization, and navigation.
- `src/styles/global.css`: shared styling and responsive layouts.
- `src/assets/images`: imported image sources, rendered with `Image` from `astro:assets`.
- `docs/side-projects-authoring.md` and `docs/case-studies/`: content provenance and authoring guidance.

## Product requirements

- Preserve the light/dark palette and rounded bento design.
- Keep page transitions and page-entry animations disabled. Astro ClientRouter is used to avoid full-document reloads and the tab loading indicator; it does not authorize animated navigation.
- Preserve the favicon element across navigation. Apply the saved theme before paint and before document swaps.
- Initialize interactive controls on `astro:page-load` and guard against duplicate bindings. Keep skills content available without JavaScript.
- Every inner page must have a direct Home link. Detail pages also retain their index links; professional-project return links preserve the selected project.
- Use Astro’s optimized `Image` component with imported assets, appropriate responsive sizes, dimensions, and accessible alt text. Keep existing crops and layout intact.
- Keep content local and repository-supported. Do not invent metrics, outcomes, experience, or production readiness. Omit confidential details and private repository links from public summaries.
- Verify public source/demo links when adding or changing them. Service links must lead to documentation or safe landing pages, not execution endpoints.
- Preserve keyboard accessibility, reduced-motion support, and responsive layouts.

## Development and validation

- `bun run build` runs Astro/TypeScript checks and generates the static site in `dist/`.
- `bun run dev` starts the development server; `bun run preview` serves the production build.
- Run checks proportionate to the change. For interface or navigation changes, verify affected desktop/mobile layouts and interactions, including both themes where relevant.
- Stop repeating successful checks unless a subsequent change or new evidence warrants it.
- Close every local server you start before finishing. Astro may manage development servers in the background; use `bunx astro dev status` and `bunx astro dev stop` when appropriate. Never stop an existing server started by the user or another task.
- Keep temporary browser checks and screenshots in `/tmp` when they do not need to become repository artifacts.

## Optional extension policy

Keep only Ponytail (`ponytail@ponytail`) and Diagram Design (`diagram-design@diagram-design`) as optional plugins and their bundled skills in Claude Code and Codex. Do not install, import, restore, or enable other optional plugins, standalone skills, or extension frameworks unless explicitly requested. This includes automatic imports from the other tool and shared skills. Preserve application-required built-in capabilities and independently configured MCP servers.

Run `~/.local/bin/audit-agent-extensions` only for an on-demand, read-only extension audit. Backups live outside discovery directories in `~/.local/state/extension-cleanup/`.
