# TSG ProAdvisor — case study source

> **Status: shipped.** Live at `/projects/tsg-proadvisor`. This file holds the raw interview
> answers so the same ground never has to be re-covered. If the copy in `src/data/site.ts` ever
> disagrees with this document, **this document wins.**
>
> This was the last of the three case studies. All three are now complete.

## 0. 🚩 The correction that started this

**The previous entry described the wrong product entirely.** It is worth stating in full, because
it is the kind of error that regenerates if someone only reads the current copy.

The old entry claimed Oscar built **TSG's learning platform**: an LMS with student course and
progress flows, an internal admin panel, self-serve lesson authoring, and prerequisite rules. It
credited him with **"3,500+ students enrolled"** and **"200+ courses"**, and used a screenshot of a
course landing page as the cover image.

**He built none of that.** In his words: *"I didn't make the learning platform, I did the main page
and connections to some ERP for payments... so it was the https://www.tsgproadvisor.com/ not the
learning platform."*

Two supporting findings from the same review:

- **"3,500+ students" is TSG's own marketing counter.** The live site renders it as an animated
  counter that starts at `0+ Students`, and the page now reads *"Supporting over 5000 tax
  professionals nationwide"*. It is a number that moves, published by the company, about a product
  Oscar never touched. Same failure mode as Delet's 500% and Yovivo's 350K, but worse than either.
- **`context: 'Private client project'` contradicted the résumé**, which lists TSG ProAdvisor as
  his employer. Confirmed: **TSG employed him directly.**

**Never reintroduce the student or course counts.** A guard comment sits above the entry in
`src/data/site.ts`.

## 1. Employment and timeline

- **TSG ProAdvisor employed him directly.** Not a client, not an agency placement.
- **Full-stack Developer, January 2021 – February 2022.** Just over a year.
- **This was his first engineering job.** Before it: Functional Analyst at the Buenos Aires City
  Government (2020), a non-engineering role.
- A **senior developer set direction and reviewed his work.** He was not solo and the case study
  says so.

> 🚩 **Do not use the word "junior" anywhere.** The résumé data originally carried the title
> "Full-stack Junior Developer" and an early draft of the case study repeated it. Oscar asked for
> it removed: *"remove the word junior from it that was my bad, no need to put it in there."*
> Changed in both the case study copy and `experiences[]`. The factual "my first engineering job"
> framing remains, which he has not objected to, but check before adding more of it.

## 2. What he actually built

All four confirmed his:

- The **public marketing site**, `tsgproadvisor.com`
- The **Zoho integration for payments**
- **Lead capture** feeding into Zoho
- **Staff-editable / personalized pricing pages**

**Vendor: Zoho** (CRM / Books / One). He could not recall the name unprompted and identified it
from a list, so treat the specific Zoho product line as unconfirmed. The case study names "Zoho"
and describes what the integration did, which is the defensible level of detail.

**Stack: Next.js, Express/Node, PostgreSQL.** The old entry said "React, Express.js, PostgreSQL,
CSS" and omitted Next.js. The live site is Next.js, which corroborates.

## 3. The problem

Four drivers, all confirmed:

- No real website, or an outdated one
- Leads captured manually and re-typed into the company's systems
- Prices hard-coded, so every change was a developer task and a deploy
- Payments happened off the site, by phone or transfer

## 4. What was hard

- **The Zoho API itself.** A vendor system he had to take as given.
- **Making pricing editable without deploys.**
- **Lead capture that could not drop anything.**
- **It was his first real job.** He selected this explicitly, and it is the spine of the case study.

> ⚠️ **He gave no specific incident for "got stuck too long."** The copy writes it as a
> disposition, not an anecdote. **Do not invent the thing he was stuck on.** If he supplies the
> specific later, that is a strong addition.

> ⚠️ **Nothing broke in production.** He explicitly picked "nothing dramatic, it went fine". The
> section is therefore headed **"What was hard"**, not "What went wrong" like the other two case
> studies. Do not manufacture an outage.

## 5. Results

**No numbers exist, and none were invented.** He was a junior shipping features and nobody measured
him on business outcomes. The metric cards are deliberately words rather than figures:
`Self-serve / pricing`, `Automatic / lead capture`, `Online / payments`.

What changed, all confirmed by him:

- Staff changed prices themselves, with no developer and no deploy
- Leads landed in Zoho automatically instead of being re-typed
- People could pay on the site

## 6. Hindsight (all four are his picks)

- Ask for help sooner
- Force the requirement before building
- Do not trust the vendor API to behave
- Write tests instead of hand-verifying

## 7. Visual proof

- ✅ **Cover image** — `src/assets/images/tsg-proadvisor.webp`, the About page of the marketing site.

> 🚩 **A mistake worth recording.** The cover was briefly removed on the assumption it showed the
> learning platform, because the filename (`tsg-proadvisor-learning-platform.webp`) and its
> `coverAlt` ("course landing page") both said so. **The file was never opened.** It is in fact a
> screenshot of `tsgproadvisor.com`, the site Oscar built. The filename and alt text had been
> written under the same wrong assumption that produced the rest of the old entry, so they were
> corroborating evidence for nothing. **Open the asset; don't trust its metadata.** File since
> renamed to `tsg-proadvisor.webp`.
- ✅ **Live link** — `tsgproadvisor.com`, HTTP 200 and public. He describes it as "still
  substantially mine", so a `liveNote` says plainly that others have maintained it since 2022.
- ❌ **No diagram.** He chose screenshot-only when offered a Zoho-boundary diagram. If the
  screenshot never materialises, that diagram is the obvious fallback.

## 8. Slug change

`tsg-proadvisor-learning-platform` → **`tsg-proadvisor`**. The old slug named a product he didn't
build. The old URL now 404s; there is no redirect layer on a static build. Verified the old slug
appeared nowhere else in `src/` or `public/`.
