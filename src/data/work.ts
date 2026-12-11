/* Work history shown on /projects (timeline + job card), in /llms.txt and in the Agent view.
   Facts are Oscar's own (see the confirmations noted in site.ts) or come from the case studies. Tendo is not
   listed here: it is his own product, shown under Builds. */

export type WorkViz = 'gcba' | 'tsg' | 'devlabs' | 'delet' | 'current';

export type Job = {
	id: string;
	/* Station label and short years on the timeline. */
	org: string;
	years: string;
	/* Card heading, role line and the longer period. */
	full: string;
	role: string;
	period: string;
	what: string;
	stack: string[];
	more: string[];
	/* Slug of the existing /projects/[slug] case study, when there is one. */
	caseStudy?: string;
	viz: WorkViz;
	current?: boolean;
};

/* Marker for fields Oscar has not confirmed yet. Renderers show a neutral fallback instead. */
export const TODO_CONFIRM = 'TODO-CONFIRM';

export const jobs: Job[] = [
	{
		id: 'gcba',
		org: 'BA City Gov',
		years: '2020',
		full: 'Buenos Aires City Government',
		role: 'Functional analyst',
		period: '2020',
		what: 'Process analysis before moving into full-stack software engineering.',
		stack: ['Process analysis'],
		more: [],
		viz: 'gcba',
	},
	{
		id: 'tsg',
		org: 'TSG ProAdvisor',
		years: '2021–22',
		full: 'TSG ProAdvisor',
		role: 'Full-stack developer · first engineering job',
		period: 'Jan 2021 – Feb 2022',
		what: 'Built the company site and Zoho integration so leads, pricing and payments stopped relying on manual handoffs.',
		stack: ['Company site', 'Zoho integration', 'Online payments'],
		more: ['Leads stopped being retyped by hand.', 'Staff edit pricing without needing a developer.', 'Payments moved online.'],
		caseStudy: 'tsg-proadvisor',
		viz: 'tsg',
	},
	{
		id: 'devlabs',
		org: 'DevLabs',
		years: '2022–24',
		full: 'DevLabs · Yovivo',
		role: 'Full-stack engineer',
		period: 'Feb 2022 – Feb 2024',
		what: 'Extended-stay booking platform: fast search over an unchangeable 350K-listing third-party catalog, plus Stripe payments.',
		stack: ['Next.js', 'Express', 'PostgreSQL', 'Stripe'],
		more: ['Search went from multi-second to under 1 s via caching, server-side filtering and debouncing.', 'Implemented Stripe checkout, refunds and multicurrency.'],
		caseStudy: 'yovivo',
		viz: 'devlabs',
	},
	{
		id: 'delet',
		org: 'Delet',
		years: '2024–26',
		full: 'Delet',
		role: 'Full-stack engineer · sole or lead engineer',
		period: 'Mar 2024 – Aug 2026',
		what: 'Rebuilt a live, undocumented property-showing platform from the ground up while keeping production running.',
		stack: ['NestJS', 'PostgreSQL', 'Rust migration tool', 'Railway', 'GitHub Actions', 'Tailwind'],
		more: [
			'Migrated Express → NestJS, MongoDB → PostgreSQL (custom Rust migration tool), EC2 + FTP → Railway + GitHub Actions, Bootstrap → Tailwind.',
			'Integrated August smart-lock, Textgrid messaging and Zillow listing APIs.',
			'Infra ~$2–3K/mo → ~$200/mo (Oscar’s estimate); admin queries 10 s+ → ~1 s; deploys 40–60 min → 10–20 min; wrong invoices a few per cycle → 0.',
		],
		caseStudy: 'delet-admin',
		viz: 'delet',
	},
	{
		id: 'gonimbly',
		org: 'Go Nimbly',
		years: '2026–now',
		full: 'Go Nimbly',
		period: 'Sep 2026 – now',
		current: true,
		viz: 'current',
		stack: [],
		more: [],
		// TODO(oscar): confirm. Oscar has not confirmed his Go Nimbly title or description yet. Replace both
		// TODO-CONFIRM values below; until then every page shows the neutral "Go Nimbly · Sep 2026 – now" fallback
		// and no duties are claimed.
		role: TODO_CONFIRM,
		what: TODO_CONFIRM,
	},
];

export const confirmed = (value: string) => (value === TODO_CONFIRM ? undefined : value);
export const jobRole = (job: Job) => confirmed(job.role);
export const jobSummary = (job: Job) => confirmed(job.what);
