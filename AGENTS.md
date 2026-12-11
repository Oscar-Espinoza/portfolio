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
- **Navigation**: the home page is the bento with no sidebar. Inner pages use the persisted rail, and detail pages keep their index links.
- **Page transitions**:
  - `<html transition:animate="none">`: the root never animates.
  - The content region (`stage`) fades out, then fades in with an 8px rise.
  - Per navigation, exactly one linked pair gets `view-transition-name: morph`, set at click time in `astro:before-preparation` (`pairFor` in `src/scripts/site.ts`), and only if both ends exist. The morph is a container transform.
  - Never name lists of cards.
  - The rail's active pill uses `nav-pill`.
  - `prefers-reduced-motion` turns all of it off.
  - Check changes frame by frame in headless Chrome.
