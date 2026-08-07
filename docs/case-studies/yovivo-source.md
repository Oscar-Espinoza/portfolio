# Yovivo — case study source

> **Status: shipped.** Page live at `/projects/yovivo`. **The Yovivo product itself is no longer
> working — see §6.** This file holds the raw interview answers so the
> same ground never has to be re-covered. If the copy in `src/data/site.ts` ever disagrees with
> this document, **this document wins.**
>
> **All three case studies are now complete.** TSG shipped last; see
> [`tsg-proadvisor-source.md`](./tsg-proadvisor-source.md) and
> [`delet-admin-source.md`](./delet-admin-source.md).
>
> The open question flagged here previously — sourcing TSG's `3,500+ students` figure — is
> **resolved, and worse than expected.** It was TSG's own marketing counter *and* it was attached
> to a product Oscar never built. The whole TSG entry described the wrong project. Details in
> [`tsg-proadvisor-source.md`](./tsg-proadvisor-source.md) §0.

## 1. The problem

All four drivers confirmed real:

- **Short-stay platforms price months badly.** Airbnb/Booking are built around nights; a 2–3 month
  booking is unavailable, absurdly priced, or requires negotiating with a host.
- **Month-plus supply was fragmented.** No single place aggregated long-stay inventory.
- **Cross-border payment and trust friction.** Deposits, refunds and multicurrency for someone
  booking months in a country they may not have visited.
- **Land-grab on the remote-work wave.** Post-2020 the nomad market was growing and unowned.

## 2. Timeline — résumé correction (applied)

- Yovivo came to **DevLabs as a client project**; Oscar was the engineer assigned to it.
- **DevLabs was two years: February 2022 – February 2024**, not the one year previously listed.
  - ~1 year on **internal tooling** (previously not represented on the site at all)
  - ~1 year on **Yovivo**
- This closed an unexplained **13-month gap** (Feb 2023 → Mar 2024) before Delet started.
- The Yovivo entry previously claimed **"2+ years"** — wrong. It was about one year.

> Unverified detail: the ordering Oscar gave (internal tools first) implies Yovivo ran roughly
> **2023–2024**, but he never confirmed exact months, so the copy says "about a year" rather than
> naming a range. Confirm before adding one.

## 3. Role and ownership

**Small team. Oscar owned the product's full stack — but joined an existing codebase, not
greenfield.**

His:
- Next.js frontend, including city/country search and results
- Account creation and management with NextAuth
- Express + PostgreSQL backend behind Stripe checkout, webhooks, refunds, multicurrency

> 🚩 **NOT his: the property inventory.** Listings came from a **separate PHP service owned by
> another developer**. In his words, he *"didn't handle the properties database"* — it *"came from
> a particular endpoint owned by another dev, it was this weird PHP crazy thing."*
> **Any copy implying he built, owned, or sourced the catalog is false.**

## 4. The hardest problem — search performance over the 350K feed

The upstream service was painful on four confirmed counts:
- Slow responses
- Couldn't change it — not his code
- Weak/awkward pagination
- Inconsistent, unnormalized data

**He tried to fix it at the source first.** He pulled the codebase down **over FTP** and found
roughly **10 GB of unstructured PHP** with no organization — *"it was madness, no structure so I
couldn't really get hands on it."* Working around it was therefore a **considered fallback after a
genuine attempt**, not a default. **This nuance is what makes the story read as senior — don't
lose it in any rewrite.**

What he actually did, all on his side of the boundary:
- Cached supplier responses
- Pagination / lazy loading of results
- Debounced, server-side search + filtering

**Result: multi-second waits → under a second.** Observed, not instrumented — always hedge it.

## 5. Other friction

- **Inherited codebase with no docs or tests.**
- **Requirements/scope kept moving.** No specifics were given — the copy stays deliberately brief
  here rather than inventing detail.

## 6. Outcome

**Shipped, ran in production, and has since stopped working.**

> ⚠️ **Status changed on 2026-08-06.** Oscar reported that search no longer returns results.
> Corroborated the same day: `yovivo.com` still returns HTTP 200 and the Next.js shell boots
> normally, and the served HTML preconnects to `hg-static.hyperguest.com`, a third-party
> hotel-distribution provider. So the failure is upstream in the supplier feed, not in the
> application Oscar built. **Not confirmed as permanent**, which is why the copy is dated ("as of
> August 2026") rather than absolute. Re-check before changing it.

**How the page handles it (Oscar's call):** own it as the epilogue. The case study's entire thesis
is that the catalog lived behind a service he couldn't change or fix, so the product outliving
that service is the risk he named actually landing. Concretely:

- The `Live / still running at yovivo.com` metric became `Shipped / to production, ran in the wild`.
- `results.body` states the breakage, dates it, and ties it back to the dependency he flagged.
- A new `liveNote` field on `Project` renders a caveat under the "Visit project" button, because
  the CTA sits above the explanation and a recruiter could otherwise click into an empty search.
- The live link stays. It is still the only visual proof this project has.

**No usage numbers.** Oscar was the engineer on a client project, not on the business side, and has
no booking or revenue figures. The case study says so explicitly; that's a credibility asset, not
a gap to paper over.

## 7. Hindsight (his picks)

- **Normalize upstream data at the boundary** rather than defending against it throughout the app.
- **Measure before optimizing** — the search work was intuition- and observation-led.

## 8. Metric provenance

> 🚩 **"350,000+ properties integrated" was misleading** in the same way Delet's 500% was: it's the
> size of a third-party feed maintained by another developer, not properties Oscar sourced,
> integrated the sourcing of, or that were booked.
>
> **Resolution:** kept the number, fixed the claim. The metric is now **`350K` / "listing catalog
> searched"**, and the case study states plainly that the catalog was someone else's. What Oscar
> did — build fast search over a catalog that size — is the honest and still-impressive version.

## 9. Visual proof

- ⚠️ **Live link** — `yovivo.com`, public and still loading, but **search returns no results** as
  of 2026-08-06. Kept, with a `liveNote` caveat under the button. See §6.
- ✅ **Service-boundary diagram** — `src/components/ServiceBoundaryDiagram.astro`, inline SVG
  showing his stack versus the external PHP service and where the cache sat.
- ❌ No screenshots — no gallery for this project.
