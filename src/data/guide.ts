/* Questions for the "Ask the guide" popover. `path`, `search` and `hash` say where "Take me there" goes; the pages
   read the search and hash to preselect a role, a filter or scroll to a section. */
export type GuideQuestion = { q: string; a: string; path: string; search?: string; hash?: string };

export const guideQuestions: GuideQuestion[] = [
	{
		q: 'How does he direct agents?',
		a: 'Brief → route across Anthropic, OpenAI and Google models → parallel git worktrees (fact-os) → 0.1 s guardrails on every edit → review that blocks on a failing case.',
		path: '/agents',
	},
	{
		q: 'Show a real bug caught',
		a: 'In Matchday Plan (plan-bet), a concurrent reset and 1,500 stake could commit −500. It is now serialized on one lock and guarded by a database trigger.',
		path: '/agents',
		hash: '#race',
	},
	{
		q: 'Biggest production win?',
		a: 'At Delet (sole or lead engineer): rebuilt the live platform, cutting estimated infra from ~$2–3K/mo to ~$200/mo and admin queries from 10 s+ to ~1 s.',
		path: '/projects',
		search: '?project=delet-admin',
	},
	{
		q: 'Live demos I can try?',
		a: 'Matchday Plan (matchday.tendo.ar) and Ledger (ledger-mey3.onrender.com) are both live.',
		path: '/side-projects',
		search: '?filter=live',
	},
	{
		q: 'Can he help our team?',
		a: 'Yes: audit agent mistakes, wire in guardrails, set routing and review, or pair on real tickets.',
		path: '/agents',
		hash: '#teams',
	},
];
