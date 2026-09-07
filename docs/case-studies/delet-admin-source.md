# Delet Admin — Case Study Page

## Context

The portfolio at `/home/oscar/Projects/new-portfolio` renders each project as a thin summary page
(`src/pages/projects/[slug].astro`): title, role, description, cover, one "Impact" line, a bullet
list of highlights, and stack chips. That reads as a resume bullet, not as evidence of engineering
judgment.

Oscar wants real **case studies** — problem → role → approach → challenge → result → proof —
starting with **Delet Admin**, his most recent and most substantial work. A five-round interview
gathered the raw material; this document holds those answers, the drafted copy, and the
implementation plan.

> **Status: shipped.** The Delet Admin case study is live at `/projects/delet-admin`. This file is
> kept as the **source of truth for the interview answers** so the same ground never has to be
> re-covered — when the copy in `src/data/site.ts` needs revising, revise it against Part 1 below.
> Yovivo and TSG ProAdvisor have not been through this process yet; the same five-round structure
> applies to them.

**Two findings from the interview change the site beyond this one page:**
1. **Oscar has left Delet.** The site currently presents him as currently employed there.
2. **The "500% more showings" headline is Delet's marketing claim, not his measured impact.**
   It occupies the headline metric slot on the homepage. He has four *better* numbers that are
   genuinely his.

---

## Dates

**March 2024 – August 2026**, confirmed by Oscar — 2 years 5 months. Applied to
`experiences[0].period` and the case-study `role` line.

---

## PART 1 — Interview notes (Oscar's own framing, source of truth)

> If the polished copy in Part 2 ever disagrees with this section, **this section wins.**

### 1. The problem Delet solved

Five real drivers:

1. **Agent time + vacancy cost.** Every tour required a leasing agent on-site, capping showings
   per day and keeping units vacant longer. Vacancy = lost rent.
2. **After-hours demand was lost.** Prospects wanted evenings/weekends when agents weren't
   available; leads went cold or went to a competitor.
3. **Key handoff was a security risk.** Lockboxes/physical keys meant no audit trail of who
   entered a unit and when.
4. **Ops ran on spreadsheets and manual work.** Scheduling, ID verification, and access codes
   were coordinated by hand; the process didn't scale with portfolio size.
5. **Hardware kit inventory + billing was manual** (Oscar volunteered this — it's not in the
   current site copy at all). Delet ships physical smart-lock "kits" to client properties.
   Tracking *which client had which kit* was done by hand — his words: *"a nightmare."* He
   automated it against **QuickBooks**: each kit attaches to a subscription, and a **daily
   scheduled job** determines which kits are due to be charged and bills them.

### 2. End users — all three

- **Property managers / leasing staff** — the admin platform is their day-to-day tool.
- **Renters** — self-guided tour flow: book a slot, verify ID, unlock the door themselves.
- **Delet's internal ops team** — running showings on behalf of client property companies.

### 3. State of the product on arrival (March 2024)

**Legacy rescue, worst variant: the original authors were gone.** Live product, real paying
customers, no docs, no handoff. He reverse-engineered the system before he could safely extend it.

### 4. Role — the throughline

Team churned constantly; Oscar was the constant:

- Joined **solo**, sole engineer on the product.
- A frontend dev was hired, then left. Two more joined, both left.
- Finally a stable partner dev, plus a **CTO** hired to give direction.
- **Never more than 2 engineers at once**; extended stretches with just Oscar.

His uncertainty — *"idk what it would count as"* — resolves to **de facto technical owner**.
Frame it as continuity and ownership across turnover, not a title.

### 5. The legacy system

**React SPA + Express + MongoDB on AWS** — Cognito auth, S3 storage, EC2 hosting.

- **Frontend:** *"the code was a mess, it had no structure."* Styled with **Bootstrap**, which
  *"would make things hard to paint."*
- **Deploys were manual.** He built the app **on his own PC** and pushed to EC2 **over FTP with
  FileZilla**. One EC2 box held frontend *and* backend and *"just had a ridiculous amount of
  things"* on it. No tests, no checks in the path to production.
- **Backend:** no structure; fixing in place would cost more than moving.

### 6. Why migrate — the judgment

Core argument: **fixing in place would take longer than migrating**, and migrating to a
conventional framework would sweep up the backlog of fixes on the way.

- **No enforced structure** in either tier. With engineers cycling in and out, convention beat
  flexibility.
- **Onboarding cost.** New devs took too long in a codebase with no patterns.
- **Bootstrap → Tailwind** so restyling stopped fighting the tooling.
- **Express → NestJS**, using an **AI tool to assist the port**, so migration + fixes landed in
  one pass.

**MongoDB → PostgreSQL was last and most complex:**
- Data is *"super inter connected"* — users, companies, properties, bookings, leads.
  *"It made more sense to use a SQL database from the start, but the people before me went
  with MongoDB."*
- Forcing function was **performance**: *"some queries were starting to get slow."*
- **How:** a custom migration tool **written in Rust**. Each full run took **hours**, so he put an
  **AI agent in the loop** to monitor runs, catch errors, apply fixes, and re-run.

> 🚩 **Accuracy guardrail: auth was NOT migrated. Cognito stayed.** Any copy claiming an auth
> migration is false. The existing highlight "Extended core property, customer, and Cognito
> authentication features" is correct — keep that framing.

### 7. The two hardest problems

**(a) Migrating a live product with paying customers underneath it.** Achieved **without
downtime**. He was clear-eyed rather than triumphant: *"we knew we'd miss some things and the
clients would let us know."* An accepted trade, not an oversight.

**(b) QuickBooks kit billing — the *requirements* were the hard part, not the code.**
- Stakeholders *"wouldn't know how to explain me how they wanted it to work."*
- Real defect was **ownership drift**: returning a kit required a **manual** removal from the
  billing cycle. When missed, **Delet invoiced clients for kits they no longer had** — a few
  **every billing cycle**.
- **His fix reframed the problem.** Rather than automate a process whose input data was
  untrustworthy, he made the system **surface which kits would be charged the day before the
  charge ran**, so ops could verify ownership in time.
- Strongest "handled ambiguity + pushed back on the spec" story in the project.

### 8. Results — measured

| Outcome | Before | After |
|---|---|---|
| Monthly infra cost | ~$2,000–3,000 (hand-managed AWS) | ~$200 (Railway) — **~90% cut**, *his estimate* |
| Admin query latency | 10s+, some timeouts | ~1s after the Postgres re-model |
| Deploy | 40–60 min manual, **no tests, no checks** | 10–20 min, GitHub Actions → Railway, **with full checks** |
| Wrong invoices | a few every billing cycle | eliminated |

**Reception: the migration shipped and became the platform.** The Next.js / NestJS / PostgreSQL /
Railway stack is what Delet runs on — **it outlived his tenure.** Strongest possible close.

> 🚩 **The "500%" is marketing, not measured.** Decision: **demote it.** It stays in the case study
> as *market context* ("Delet positions the model on ~500% more showings than in-person tours")
> and is replaced in the metric slot. Per Oscar: homepage card goes **qualitative**
> ("rebuilt a legacy platform, still in production"), hard numbers live **on the case study page**.

### 9. Hindsight (his picks)

- Migrate the database first, not last.
- Add tests before migrating, not after.
- Push harder on the QuickBooks spec earlier.

### 10. Visual proof

- ✅ **Screenshots he can publish** (blur/anonymize client data). Not yet supplied.
- ✅ **Architecture diagram** — to be built as inline SVG, legacy vs rebuilt.
- ❌ **`admin.delet.com` is behind a login.** It currently renders as the "Visit project" CTA, so a
  recruiter who clicks it hits an auth wall and bounces. Must be relabeled/demoted.

---

## PART 2 — Drafted copy

Tense: past. Voice: plain, specific, no superlatives. Numbers hedged where they're estimates.

### Hero
- **context:** `Property showing operations platform`
- **role:** `Full-stack engineer · March 2024 – August 2026 · sole or lead engineer throughout`
- **description:** *Delet let renters tour a property without a leasing agent present — book a
  slot online, verify identity, unlock the door with a time-limited code. I owned the platform
  that made that run, and rebuilt it from an undocumented legacy system into the stack the
  company runs on today.*

### Section: The problem

> Leasing a rental unit traditionally requires an agent physically present for every tour. That
> caps how many showings a property can run in a day, pushes prospects into weekday business
> hours, and keeps units vacant longer — and vacancy is the cost a property manager is measured on.
>
> Delet's answer was the self-guided showing: a prospect books a slot, verifies their identity,
> and unlocks the door themselves with a time-limited code. The company positions this model on
> delivering roughly 500% more showings than in-person tours.
>
> Making that work is an operations problem more than a real-estate one. Behind every self-guided
> tour sits scheduling, identity verification, access codes that issue and expire on time,
> smart-lock hardware installed at the property, and an audit trail of who entered which unit and
> when. When I joined, much of that ran on manual coordination across tools and spreadsheets.
>
> The hardware was the clearest example. Delet ships physical smart-lock kits to client
> properties, and tracking which client had which kit was done by hand. Kits were invoiced
> manually, and when a client returned one, someone had to remember to take it off the billing
> cycle. When they forgot, Delet billed customers for hardware they had already sent back.

*Three audiences depended on it: leasing staff running properties and bookings, renters touring
unaccompanied, and Delet's own ops team running showings on behalf of client companies.*

### Section: My role

> I joined in March 2024 as the only engineer on a live product with paying customers, and no one
> from the original team was left to explain it. There were no documents and no handoff — the
> first job was reverse-engineering a system that was already in production.
>
> The team never exceeded two engineers. Over the next two years a frontend developer was hired
> and left, two more joined and left, and eventually a steady engineering partner and a CTO came
> on. I was the constant — the one person present for the whole arc, which made me the technical
> owner of the platform regardless of title.

**Constraints:**
- Live product with paying customers — no greenfield, no downtime budget
- Never more than two engineers; long stretches solo
- No original authors, no documentation, no handoff
- No dedicated DevOps, designer, or QA
- Stakeholders who couldn't always specify what they wanted

### Section: Approach

**Rebuild rather than repair.**
> The inherited stack was a React SPA, an Express API, and MongoDB on AWS — Cognito for auth, S3
> for storage, and a single EC2 instance hosting both tiers. Neither tier had enforced structure.
> Every developer who passed through had invented their own patterns, which is survivable in a
> stable team and corrosive in one that turns over every few months.
>
> The call was that repairing each tier in place would cost more than moving it, and that moving
> to a conventional framework would sweep up the backlog of fixes on the way. I optimized for
> convention over flexibility, because onboarding time was the real constraint.

**Express → NestJS, AI-assisted.**
> NestJS's modules and dependency injection impose boundaries a rotating team follows without
> being told. I used AI tooling to accelerate the port itself, so the migration and the
> accumulated fixes landed in one pass instead of two.

**Bootstrap → Tailwind.**
> The frontend used Bootstrap, which meant every visual change fought the library instead of
> using it. Tailwind made restyling cheap — which mattered, because the admin UI needed a lot of it.

**EC2 and FileZilla → Railway and GitHub Actions.**
> Deploys were manual: I built the application on my own laptop and uploaded it to the EC2 box
> over FTP. Nothing tested or checked the code on its way to production, and shipping depended on
> my specific machine being available.
>
> Railway with GitHub Actions traded some infrastructure control for what a one-to-two person team
> needed more: automated deploys, per-PR preview environments, and no server to babysit.

**MongoDB → PostgreSQL — last, and hardest.**
> Delet's data is deeply interconnected: users, companies, properties, units, bookings, leads,
> kits, subscriptions. It had been modeled as documents. The duplication that entails is tolerable
> until it isn't, and the forcing function was performance — some admin queries took ten seconds
> or more, and some timed out.
>
> A relational model was the right answer and had been from the start. Getting there meant moving
> live production data with no acceptable loss. I wrote a custom migration tool in Rust to do the
> transformation. A full run took hours, so I put an AI agent in the loop to watch each run,
> surface errors, apply fixes, and start the next pass — which turned an overnight babysitting job
> into something that could iterate its way to correctness.

*Authentication stayed on AWS Cognito throughout; there was no reason to take on that risk.*

### Section: What went wrong

**Migrating under live customers.**
> The migration ran underneath paying customers and finished without downtime — but I want to be
> accurate about what that cost. We knew going in that a system with no test coverage would have
> behaviors we'd fail to reproduce, and that clients would be the ones to find them. That was an
> accepted trade rather than an oversight, and it's the decision I'd make differently.

**The QuickBooks billing spec.**
> Automating kit billing was the hardest problem in the project, and almost none of the difficulty
> was code. The people who owned the process couldn't articulate how they wanted it to work.
>
> What surfaced while trying to pin it down was that the process itself was broken in a way
> automation would have made worse. Kit ownership drifted: taking a returned kit off the billing
> cycle was a manual step, and when it was missed, Delet invoiced clients for hardware they'd sent
> back. It happened a few times every cycle.
>
> Automating that faithfully would have industrialized the error. So I pushed back on "automate the
> current process" and proposed a checkpoint instead: the system determines which kits are due to
> be charged and surfaces that list a day before the charge runs, so ops can verify ownership while
> there's still time to fix it. The daily job handles the volume; a person handles the judgment.
> The wrong invoices stopped.

### Section: Results

Metric cards:

| value | label | note |
|---|---|---|
| `~90%` | lower monthly infra cost | ≈$2–3K/mo on hand-managed AWS to ≈$200/mo on Railway (approximate) |
| `10×` | faster admin queries | 10s+ and occasional timeouts, down to about 1s after the PostgreSQL re-model |
| `40–60 min → 10–20 min` | deploy time, checks added | Manual laptop build and FTP upload replaced by GitHub Actions CI/CD into Railway — and the new pipeline runs tests and checks the old path had none of |
| `0` | wrong invoices per cycle | Down from a few every billing cycle, after the day-before verification step |

> The rebuilt stack — Next.js, NestJS, PostgreSQL, Railway, GitHub Actions — is the platform Delet
> runs on today. It outlived my tenure, which is the outcome I'd want from a rewrite.

### Section: What I'd do differently

- **Migrate the database first, not last.** Postgres was the hardest piece and it came last, so
  earlier work was built on a data model I already knew was wrong.
- **Write characterization tests before migrating, not after.** The gaps clients reported were
  findable internally; we just had nothing to find them with.
- **Force the billing spec sooner.** I spent real time waiting on a requirement that was never
  going to arrive in words. Proposing the day-before checkpoint earlier would have saved cycles.

---

## PART 3 — Implementation plan

### 3.1 `src/data/site.ts` — extend the type

Add above `Project` (keep every new field optional so `yovivo` and `tsg-…` compile untouched):

```ts
export type CaseMetric  = { value: string; label: string; note?: string };
export type CaseBlock   = { title: string; body: string };
export type CaseGallery = { src: string; alt: string; caption?: string };

export type CaseStudy = {
  problem:    { heading: string; body: string[]; aside?: string };
  role:       { heading: string; body: string[]; constraints: string[] };
  approach:   { heading: string; decisions: CaseBlock[]; footnote?: string };
  challenges: { heading: string; items: CaseBlock[] };
  results:    { heading: string; metrics: CaseMetric[]; body: string[] };
  hindsight?: { heading: string; items: CaseBlock[] };
  gallery?:   CaseGallery[];
};
```

Add `caseStudy?: CaseStudy;` to `Project`. Populate it for `delet-admin` from Part 2.

### 3.2 `src/data/site.ts` — the "left Delet" corrections

These are independent of the case study and must ship with it, or the site contradicts itself:

- `site.intro` — drop "at Delet"; he's no longer there. Also bump "4+ years" (his history runs to
  Jan 2020, so 5+ is accurate).
- `experiences[0].period` — `'March 2024 – Present'` → `'March 2024 – August 2026'`.
- `projects[0].role` — recompute tenure against the real end date.
- `projects[0].metric` / `.metricLabel` — `'500%'` / `'more total showings'` → **`'Rebuilt'`** /
  **`'a live legacy platform'`**. Verified against `.project-visual__metric b`
  (`clamp(1.35rem, 2.4vw, 1.85rem)`, `global.css:59`) — "Rebuilt" fits the ~164px card, and the
  short label avoids the 3–4 line wrap a longer one would cause at `.72rem`.
- `projects[0].impact` — currently asserts the 500% as his outcome. Replace with the durability
  close: *"Rebuilt an undocumented legacy platform into the Next.js, NestJS and PostgreSQL stack
  Delet runs on today, cutting infrastructure cost roughly 90%."*
- `projects[0].liveUrl` / `liveLabel` — `admin.delet.com` is a login wall. Point at the public
  product site with `liveLabel: 'Product site'`, so the CTA doesn't dead-end a recruiter.
- Existing `highlights` stay (accurate, and they're the fallback for the scroller preview, which
  reads `impact` + the first two highlights).

### 3.3 New components (matching the existing small single-purpose `.astro` convention)

- **`src/components/CaseSection.astro`** — `{ heading, eyebrow? }` props + default slot. Renders
  the section shell so `[slug].astro` stays readable.
- **`src/components/CaseMetrics.astro`** — `{ metrics: CaseMetric[] }`. Responsive grid of
  value / label / note. This is the recruiter-scannable block; it goes high on the page.
- **`src/components/ArchitectureDiagram.astro`** — hand-authored inline SVG, two columns:
  *Legacy* (React SPA · Express · MongoDB · EC2 · FTP deploy) vs *Rebuilt* (Next.js · NestJS ·
  PostgreSQL · Railway · GitHub Actions), with Cognito shown as unchanged across both. Must use
  `currentColor` and the existing CSS custom properties (`--ink`, `--muted`, `--accent`,
  `--line`) so it works in both themes — the site has a full light/dark token set at
  `global.css:3–30`.

### 3.4 `src/pages/projects/[slug].astro`

Render case-study sections after the hero/cover when `project.caseStudy` exists; fall back to
today's Impact + highlights layout when it doesn't. Order:

1. hero (unchanged) → 2. cover figure (unchanged) → 3. `CaseMetrics` → 4. problem → 5. role +
constraints → 6. approach (+ `ArchitectureDiagram`) → 7. challenges → 8. results → 9. hindsight →
10. gallery → 11. stack chips.

When `caseStudy` is present, suppress the existing `impact` and `highlights` blocks — the
narrative supersedes them and would otherwise repeat verbatim.

> ⚠️ **Do not reuse the four shared view-transition names** `project-<slug>-image|title|context|summary`.
> `ProjectScroller.astro` hand-manages `data-astro-transition-scope` against exactly those names,
> and the `__portfolioProjectReturnHandler` inline script in `BaseLayout.astro` depends on them.
> New sections get `transition:animate={supportingFade}` or nothing.

### 3.5 `src/styles/global.css`

Append `.case-*` rules near the existing `.project-case` block (~line 186). Follow house style:
one-line rules, CSS custom properties, no Tailwind utilities (the project imports Tailwind but
uses effectively none of it). Respect the existing breakpoints (960 / 767 / 480) and the
`prefers-reduced-motion` block.

The `.project-case { max-width: 860px }` cap suits prose; let `CaseMetrics` and the diagram break
wider than the text column so they read as visual anchors.

### 3.6 Assets

- Screenshots go to `src/assets/images/delet-admin-<n>.webp`, matching the flat
  `filename === slug` convention in `src/assets/images/`. **Blocked on Oscar supplying them** — the
  `gallery` field is optional, so ship without it and add later.
- Consider deleting the two orphaned files with no project entry: `arturo-michailena.webp`,
  `yariga-rest-api.webp`.

### 3.7 Verification

1. `npm run build` — this runs `astro check` first, so the new types must be clean. This is the
   real gate.
2. `npm run dev`, then check:
   - `/projects/delet-admin` renders every section, in order, with no duplicated content.
   - `/projects/yovivo` and `/projects/tsg-proadvisor-learning-platform` are **visually unchanged**
     (proves the optional-field fallback works).
   - `/` — the Delet bento card shows "Rebuilt / a live legacy platform" without wrapping badly.
   - Navigate `/projects` → Delet → back. The view-transition morph must still work in both
     directions (this is the highest-risk regression).
   - Toggle light/dark: metric cards and the SVG diagram must both be legible.
   - Narrow to 480px: metrics grid and diagram must not overflow horizontally.
3. Grep the built output for `500%` to confirm it only survives as attributed market context.
