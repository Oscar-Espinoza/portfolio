/* Content for /how-i-work. Every figure here traces to a file or commit; the receipt on each item says
   where. Private sources (Tendo, the Dux connector, local reports) are labelled, never linked. Sources
   checked on 2026-12-11:
   - Tendo: tendo-platform repo (private): git log, internal/platform/db/migrations, STATUS.md,
     docs/model-comparison.md, docs/neon-speed/REPORT.md, docs/ORCHESTRATION.md.
   - Review experiment: tendo-platform review-eval REPORT.md (local, 2026-11-17).
   - Mistake audit, guardrails and rollout: local claude-patterns REPORT.md, GUARDRAILS.md, ROLLOUT.md and
     the claude-guardrails README.
   Do not name OpenAI models here: Oscar no longer uses them, and the experiments are described by outcome. */

export type Receipt = { label: string; href?: string };

const gh = (repo: string, path = '') => `https://github.com/Oscar-Espinoza/${repo}${path}`;
const commit = (repo: string, sha: string): Receipt => ({ label: `${repo}@${sha}`, href: gh(repo, `/commit/${sha}`) });
const privateRepo = (name: string): Receipt => ({ label: `${name} · private repo` });

export type Principle = { title: string; body: string; receipt?: Receipt };
export type Measure = { value: string; label: string; note: string; receipt: Receipt };
export type Pattern = { title: string; body: string };
export type Catch = { project: string; found: string; receipt: Receipt };

export const practice = {
	title: 'How I work with AI',
	lede:
		'I build with teams of coding agents every day: they write most of the code, and I decide what gets built, how it gets checked and what merges. This page is the method, the measurements behind it, and the mistakes it is designed to catch.',

	/* The worked example: the question employers now ask is "where did the agent go wrong and how did you
	   catch it". This one is fully public. */
	example: {
		heading: 'One bug, start to finish',
		steps: [
			{ label: 'Introduced', body: 'An agent built the credit ledger for Matchday Plan. Resetting a bankroll and placing a wager took different locks, so the two could run at the same time.', receipt: commit('plan-bet', '7c6f226') },
			{ label: 'Found', body: 'A repository review rated it P1 and spelled out the failing case: with 2,000 credits, a reset and a 1,500 stake landing together could commit a balance of −500.', receipt: { label: 'plan-bet · review finding 2', href: gh('plan-bet', '/blob/main/docs/reports/2026-09-25-repository-review.md') } },
			{ label: 'Fixed', body: 'One balance lock for both paths, idempotent placement, and availability re-checked under the lock.', receipt: commit('plan-bet', '963c3f1') },
			{ label: 'Guarded', body: 'Database triggers now refuse a debit below zero, and a race check runs a reset and a placement concurrently.', receipt: commit('plan-bet', '2087590') },
		],
	},

	principles: [
		{
			title: 'Route work to a model on purpose',
			body: 'Search goes to Haiku, most building to Sonnet, anything touching money and every review to Opus, and performance work with a measured target to Gemini Neon. Every agent is told its model and effort, so nothing silently inherits an expensive default.',
			receipt: { label: 'global agent instructions · private' },
		},
		{
			title: 'Brief agents like peers, not scripts',
			body: 'A brief gives the goal, why it matters and what done means. Steps are prescribed only when their order matters. Work that moves money or multi-step state must also say what happens when retries run out, what happens if state changes between request and confirmation, and which old behaviour it replaces: the gaps reviews kept finding.',
			receipt: privateRepo('tendo-platform · docs/ORCHESTRATION.md'),
		},
		{
			title: 'Review once, at the end, and make it count',
			body: 'One review of the finished change, not a reviewer on every step. Changes to money, auth, tenancy, concurrency or migrations get two independent reviewers from different model families and a second round after the fix. On those paths, a concrete failing case always blocks the merge.',
		},
		{
			title: 'Prove each change by running it',
			body: 'Tests are committed only when they guard something that must not break (money, tenancy, auth, migrations, data loss) or reproduce a bug that actually happened. Checks run locally once on the final commit; hosted CI is a backstop.',
		},
		{
			title: 'Run agents in parallel, in isolation',
			body: 'Independent tickets go to builders in separate git worktrees under a coordinating agent, through T3 Code. I built my own orchestrator before that: one foreman, parallel builders, a fresh evaluator per feature and an inbox for what only a human can do.',
			receipt: { label: 'fact-os', href: gh('fact-os') },
		},
	] satisfies Principle[],

	measures: [
		{
			value: '$4.94 / $38.50',
			label: 'same brief, cheapest vs priciest model',
			note: 'One checkout ticket built three times, by Sonnet, Opus and Fable: $4.94, $18.75 and $38.50. Sonnet was cheapest but drew the most blocking review findings (7, against 3 and 4), which is why Sonnet builds and Opus reviews.',
			receipt: privateRepo('tendo-platform · docs/model-comparison.md'),
		},
		{
			value: '1 of 7',
			label: 'known bugs each reviewer blocked on',
			note: 'A blind re-review of ten past tickets, seven with a known bug. Three frontier reviewers each blocked on that bug once. They often named it, then filed it as a follow-up. That result is why risky changes now get two reviewers and a failing case always blocks.',
			receipt: { label: 'review experiment · 2026-11-17 · local report' },
		},
		{
			value: '8.8×',
			label: 'faster release gate on Tendo',
			note: 'An agent run with a measured target took the full gate from 552.5 s to 62.6 s and cut test code from 112,639 to 44,311 lines.',
			receipt: privateRepo('tendo-platform · docs/neon-speed/REPORT.md'),
		},
		{
			value: '8.1×',
			label: 'faster CI on the ticket system',
			note: 'Median CI wall time from 356 s to 44 s, measured on a live run; test code down 67.5%.',
			receipt: { label: 'ticket-system · docs/neon-speed/REPORT.md', href: gh('ticket-system', '/blob/main/docs/neon-speed/REPORT.md') },
		},
	] satisfies Measure[],

	audit: {
		heading: 'What agents get wrong',
		body: 'I traced recurring failures across eight repositories I work in, each pattern backed by the commit that introduced a real bug and the commit that fixed it. Agents are fast and usually right on the main path. These are the places they were not.',
		receipt: { label: 'mistake audit · 2026-12-10 · local report' },
		patterns: [
			{ title: 'Races and retries', body: 'Locks, idempotency and ordering that hold in a demo and break under concurrent requests.' },
			{ title: 'Fail-open security', body: 'Tenancy and auth checks present on the main path, missing on secondary and error paths.' },
			{ title: 'False success', body: 'Reporting success after a partial or post-commit failure.' },
			{ title: 'Silent limits', body: 'Truncation, unbounded growth, and zero, empty or null values nobody guarded.' },
			{ title: 'Fragile contracts', body: 'Assuming an external API, schema or runtime behaves the way its docs say.' },
			{ title: 'Over-eager refactors', body: 'Merging code that only looked alike and dropping a guard along the way.' },
			{ title: 'UI blind spots', body: 'State that resets, layouts that break on small screens, CSS that leaks.' },
			{ title: 'First-build performance', body: 'N+1 queries, missing indexes and bundles loaded up front.' },
			{ title: 'Tools touching production', body: 'Scripts and test suites that can reach a production database.' },
			{ title: 'Soft reviews', body: 'An agent reviewer that finds a real defect and downgrades it to a follow-up.' },
			{ title: 'Unverified claims', body: 'Copy and docs that state things the code does not do.' },
		] satisfies Pattern[],
	},

	guardrails: {
		heading: 'Guardrails that run while agents write',
		body: 'A shared pack wired into every repository. It runs locally and quickly, so it costs no CI minutes, and it was checked by replaying its hooks against the commits that introduced real bugs.',
		receipt: { label: 'claude-guardrails · local pack' },
		mechanisms: [
			{ title: 'Rules on every edit', body: 'An ast-grep rule pack runs after each file edit and reports only findings on the lines just touched, in about a tenth of a second.' },
			{ title: 'A check before the agent stops', body: 'Each repo’s own fast type and lint check runs when an agent finishes, with a time budget and a cap on how often it can block.' },
			{ title: 'The database says no', body: 'Constraints and triggers enforce invariants the code should already keep, plus a linter for foreign keys without an index.' },
			{ title: 'Local means local', body: 'Test and tooling database connections refuse a remote URL unless explicitly allowed.' },
			{ title: 'Invariant tests where it matters', body: 'A small template for money, tenancy and external contracts, including races run in both orders.' },
			{ title: 'Budgets for the browser', body: 'Viewport and bundle-size checks catch layouts that break on phones and pages that grow too heavy.' },
			{ title: 'One adversarial self-review', body: 'Before a change is reported done, its builder reviews the finished diff once. On risky paths a concern is resolved only by a reproduction.' },
		],
		catches: [
			{ project: 'Matchday Plan', found: 'A scheduled job that lost its lease could still overwrite an expired lease as succeeded.', receipt: commit('plan-bet', '2087590') },
			{ project: 'Ticket system', found: 'An upload promise nobody awaited, plus tenancy constraints and a guard against migrating a remote database by accident.', receipt: commit('ticket-system', 'bff7670') },
			{ project: 'Board games', found: 'A Catan reconnect snapshot that wiped a player’s in-progress placement.', receipt: commit('board-games', '61e674e') },
			{ project: 'An MCP connector', found: 'A benchmark script that seeded the production database.', receipt: privateRepo('dux-mcp') },
			{ project: 'A client marketing site', found: 'A 404 page heading that overflowed on small phones.', receipt: { label: 'client repo' } },
			{ project: 'This portfolio', found: 'The stop check silently skipped .astro files. Fixed in the shared pack for every repo.', receipt: commit('portfolio', 'ec525ec') },
		] satisfies Catch[],
	},

	tools: ['Claude Code (Opus, Sonnet, Haiku)', 'Gemini Neon via Antigravity', 'T3 Code', 'Git worktrees', 'Claude Code hooks', 'ast-grep', 'MCP'],

	teams: {
		heading: 'Working with teams',
		body: [
			'Most engineering teams now have coding agents. Fewer have a way of working that stops agents from shipping the same mistakes twice, and measured productivity gains across the industry are still modest.',
			'I can help a team set that up on its own codebase:',
		],
		offers: [
			{ title: 'Audit your agent mistakes', body: 'Trace the recurring failures in your history to the commits that introduced and fixed them.' },
			{ title: 'Wire in guardrails', body: 'Hooks, rule packs, database constraints and budgets that run locally, without burning CI minutes.' },
			{ title: 'Set routing, briefs and review', body: 'Which model does which work, how to brief it, and a review policy that blocks on proof.' },
			{ title: 'Work alongside your engineers', body: 'Real tickets, run the way this page describes, until the team runs them without me.' },
		],
	},
};
