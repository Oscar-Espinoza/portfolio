/* Content for /agents (the lab), /llms.txt and the Agent view. Every figure here traces to a repo, a commit or
   Oscar's own confirmation, and each item carries a receipt saying where. Private sources (Tendo, the Dux
   connector, local reports) are labelled, never linked.
   Sources checked on 2026-12-11:
   - Tendo: tendo-platform repo (private): migrations, STATUS.md, speed report.
   - Review experiment: tendo-platform review-eval REPORT.md (local, 2026-11-17).
   - Mistake audit and guardrails: local claude-patterns REPORT.md, GUARDRAILS.md and the guardrails README.
   Models: Oscar works with Anthropic, OpenAI and Google models. The site names providers and roles, never
   specific models or versions, and shows no cost comparison. */

export type Receipt = { label: string; href?: string; private?: boolean };

export const gh = (repo: string, path = '') => `https://github.com/Oscar-Espinoza/${repo}${path}`;
export const commit = (repo: string, sha: string): Receipt => ({ label: `${repo}@${sha}`, href: gh(repo, `/commit/${sha}`) });

export const providers = 'Anthropic, OpenAI and Google';
/* Public path kept as published; the label never says what the report is named after. */
export const ticketSpeedReport: Receipt = {
	label: 'Speed report',
	href: gh('ticket-system', '/blob/main/docs/neon-speed/REPORT.md'),
};

export type Stage = { id: string; num: string; name: string; text: string; receipt: Receipt };
export const stages: Stage[] = [
	{
		id: 'brief',
		num: '01',
		name: 'Brief',
		text: 'Goal, why it matters, and what "done" means. Money work must also say what happens when retries run out.',
		receipt: { label: 'Explicit retry-exhaustion rule', private: true },
	},
	{
		id: 'route',
		num: '02',
		name: 'Route',
		text: `Each task goes to the model family (${providers}) and role (explore, build, review, optimize) that fits it.`,
		receipt: { label: 'Anthropic · OpenAI · Google', private: true },
	},
	{
		id: 'build',
		num: '03',
		name: 'Worktrees',
		text: 'Independent tickets run in parallel, each agent in its own git worktree under a coordinator. Built fact-os: foreman, parallel builders, fresh evaluator, human inbox.',
		receipt: { label: 'Oscar-Espinoza/fact-os', href: gh('fact-os') },
	},
	{
		id: 'guard',
		num: '04',
		name: 'Guardrails',
		text: 'A rule pack checks every edit in about 0.1 s, and the repo fast check runs before an agent may stop. Built from an audit of 11 recurring failure patterns across 8 repos.',
		receipt: { label: '0.1 s per edit · 11 patterns · 8 repos', private: true },
	},
	{
		id: 'review',
		num: '05',
		name: 'Review',
		text: 'One review of the finished change. Risky paths (money, auth, tenancy) get two reviewers from different model families, and a demonstrated failing case always blocks. That rule’s catch rate has not been re-measured yet.',
		receipt: { label: 'Blind re-review: 1 of 7 bugs blocked', private: true },
	},
];

export type CaughtBug = { id: string; short: string; lane: number; text: string; receipt: Receipt };
export const caughtBugs: CaughtBug[] = [
	{ id: 'lease', short: 'Lease overwrite', lane: 1, text: 'Matchday Plan: a job that lost its lease could overwrite it as succeeded.', receipt: commit('plan-bet', '2087590') },
	{ id: 'upload', short: 'Unawaited upload', lane: 0, text: 'Ticket System: an upload promise nobody awaited.', receipt: commit('ticket-system', 'bff7670') },
	{ id: 'reconnect', short: 'Reconnect wipe', lane: 1, text: 'The Game Table: reconnecting wiped a player’s in-progress move.', receipt: commit('board-games', '61e674e') },
	{ id: 'prodseed', short: 'Prod seed script', lane: 2, text: 'An MCP connector (private): a benchmark script that seeded production.', receipt: { label: 'MCP connector · private repo', private: true } },
];

export type RaceStep = { id: string; label: string; commit: string; href: string; text: string; endBalance: string; status: string; bad: boolean };
export const raceSteps: RaceStep[] = [
	{
		id: 'intro',
		label: '1. Introduced',
		commit: 'plan-bet@7c6f226',
		href: gh('plan-bet', '/commit/7c6f226'),
		text: 'An agent built the credit ledger; reset and wager placement took different locks.',
		endBalance: '−500',
		status: 'RACE: TWO SEPARATE LOCKS',
		bad: true,
	},
	{
		id: 'found',
		label: '2. Found (P1)',
		commit: '2026-09-25 review',
		href: gh('plan-bet', '/blob/main/docs/reports/2026-09-25-repository-review.md'),
		text: 'Repository review caught it as P1: with 2,000 credits, a reset and a 1,500 stake landing together could commit −500.',
		endBalance: '−500',
		status: 'P1 DEMONSTRATED FAILING CASE',
		bad: true,
	},
	{
		id: 'fixed',
		label: '3. Fixed',
		commit: 'plan-bet@963c3f1',
		href: gh('plan-bet', '/commit/963c3f1'),
		text: 'One shared balance lock and idempotent wager placement serialize concurrent reset and stake requests.',
		endBalance: '500',
		status: 'SERIALIZED · ONE LOCK',
		bad: false,
	},
	{
		id: 'guarded',
		label: '4. Guarded',
		commit: 'plan-bet@2087590',
		href: gh('plan-bet', '/commit/2087590'),
		text: 'Database triggers refuse any debit below zero, backed by a concurrent race check.',
		endBalance: '500',
		status: 'DB TRIGGER >= 0 + RACE CHECK',
		bad: false,
	},
];

export type Pattern = { name: string; stage: string; note: string; receipt?: Receipt };
export const patterns: Pattern[] = [
	{ name: 'Races and retries', stage: 'Brief · 0.1 s Gate · DB triggers', note: 'Money work specifies retry exhaustion; locks and DB triggers enforce balance floors.', receipt: commit('plan-bet', '2087590') },
	{ name: 'Fail-open security on secondary paths', stage: 'Dual-Family Review', note: 'Auth and tenancy changes require two reviewers from different model families.' },
	{ name: 'False success after partial failure', stage: '0.1 s Gate · Fast Check', note: 'Catches fire-and-forget promises and unverified status writes.', receipt: commit('ticket-system', 'bff7670') },
	{ name: 'Silent limits (truncation, null & empty)', stage: '0.1 s Gate', note: 'Flags unchecked empty sets, null defaults and silent truncation before stop.' },
	{ name: 'Fragile external contracts', stage: 'Brief · Fresh Evaluator', note: 'Evaluators test real boundary behavior against external APIs.' },
	{ name: 'Over-eager refactors that drop a guard', stage: '0.1 s Gate · Fast Check', note: 'The fast repo check must pass before any agent can stop.', receipt: commit('board-games', '61e674e') },
	{ name: 'UI blind spots', stage: 'Fresh Evaluator', note: 'A fresh evaluator verifies each feature independently of the builder.' },
	{ name: 'First-build performance (N+1, missing indexes)', stage: 'Optimize Role', note: 'A dedicated optimization pass backed by measured timings (8.8× gate, 8.1× CI).' },
	{ name: 'Tools touching production', stage: '0.1 s Gate · Human Inbox', note: 'Blocks destructive or production-writing scripts without human approval.', receipt: { label: 'MCP connector · private repo', private: true } },
	{ name: 'Soft reviews that downgrade real bugs', stage: 'Review Rule', note: 'A demonstrated failing case always blocks the merge, with no polite downgrades.' },
	{ name: 'Unverified claims in copy and docs', stage: 'Repo-Receipt Rule', note: 'Every claim on the site traces directly to a repo, a commit or Oscar’s confirmation.' },
];

export type Benchmark = { title: string; value: string; fast: string; slow: string; width: number; receipt: Receipt };
export const benchmarks: Benchmark[] = [
	{ title: 'Tendo release gate', value: '8.8× faster', fast: '63 s', slow: '552 s', width: 11.4, receipt: { label: 'Tendo · 4,536 tests · private', private: true } },
	{ title: 'Ticket System CI', value: '8.1× faster', fast: '44 s', slow: '356 s', width: 12.4, receipt: ticketSpeedReport },
];

export const factosRoles = [
	{ name: 'Foreman', note: 'routes & coordinates' },
	{ name: 'Builders', note: 'parallel worktrees' },
	{ name: 'Evaluator', note: 'fresh per feature' },
	{ name: 'Human inbox', note: 'only human calls', human: true },
];

/* The blind re-review of ten past tickets, seven of which held a known bug. */
export const review = {
	tickets: 10,
	knownBugs: 7,
	blocked: 1,
	single: 'In a blind re-review of 10 past tickets, each AI reviewer blocked on only 1 of 7 known bugs. Six real bugs slipped past a soft single-model pass.',
	dual: 'The response: risky paths (money, auth, tenancy) get two reviewers from different model families, and a demonstrated failing case always blocks the merge. Its catch rate has not been re-measured yet.',
};

export const teams = {
	heading: 'Your team has agents. I can help it trust them.',
	offers: [
		{ title: 'Audit agent mistakes', body: 'Trace recurring failures to their commits.' },
		{ title: 'Wire in guardrails', body: 'Fast edit checks before an agent may stop.' },
		{ title: 'Set routing and review', body: 'Right model family and reviews that block on proof.' },
		{ title: 'Pair on real tickets', body: 'Hands-on on your actual codebase.' },
	],
};
