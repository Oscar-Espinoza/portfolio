# Portfolio

Oscar Espinoza's static portfolio: Astro 7, TypeScript, Tailwind 4 and custom CSS, built with bun and deployed by Netlify from `master`. Content is typed local data in `src/data/`. There is no backend.

## Commands

- `bun run build`: runs astro check, then builds `dist/`. It must pass before merging.
- `.claude/fast-check`: runs astro check (the guardrails Stop hook uses it).
- `bun run dev` and `bun run preview`: stop any server you start (`bunx astro dev stop` for dev). Never stop one you didn't start.

## Rules

- **Claims**: every claim about Oscar traces to a repo, a commit or his confirmation. Never invent metrics, outcomes, experience or production readiness.
- **Banned in public copy**: specific AI model names (say Anthropic, OpenAI and Google), commit counts, availability claims, and clients or people Oscar hasn't confirmed.
- **Private work**: no private repo links or confidential details. Check public links whenever you add or change them.
- **Theme**: apply the saved theme before paint and before document swaps.
- **Favicon**: keep the element across navigation (`transition:persist`).
- **Controls**: bind them on `astro:page-load`, with guards against duplicate bindings.
- **Accessibility**: keep keyboard access, focus states, reduced motion, responsive layouts and alt text on Astro `Image`. Skills content must work without JavaScript.
- **Navigation**: every route lives inside one `.app-frame` bezel (`AppLayout` for inner views, `index.astro` for home). Desktop app mode (`≥960px` wide and `≥560px` tall) locks `body` to `100dvh` with fluid `--u`/`--t` tokens; smaller viewports fall back to document scroll with a sticky dock bar. Inner views use the persisted mini-tile `Dock` (portrait + name = Home) and a single `.stage-panel` with a pinned header bar and breadcrumbs on detail pages. `Esc` closes overlays first, then navigates up one level.
- **Page transitions**:
  - `<html transition:animate="none">` and `.app-frame` never animate.
  - Home ↔ view uses two click-time spatial morphs in `src/scripts/site.ts` (only when both ends exist and are in view): clicked tile ↔ `.stage-panel` (`morph`, container transform with `object-fit: none`) and portrait `<img>` ↔ dock avatar (`avatar`). Other tiles fade out (`≤80ms`); the dock fades/slides in after.
  - View ↔ view keeps the dock and `.stage-panel` still, slides `nav-pill` (`0.18s`), and cross-fades the panel head/body. Drill-downs/ups (Work role ↔ case study, Build card ↔ build detail) morph one card inside the still panel.
  - Never name lists of cards. Start canvas/rAF work after `window.__vtFinished`. Every navigation duration is a fraction of `--vt` in `global.css` (the tile ↔ panel move takes `--vt`), so retime them all there; `prefers-reduced-motion` turns all of it off.
  - Internal links end in a slash (`/projects/yovivo/`) so Netlify serves them without a redirect. Astro prefetches visible links, and `site.ts` warms the linked views' first images once idle.
  - Check changes frame by frame in headless Chrome.
