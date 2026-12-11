import type { ImageMetadata } from 'astro';
import portrait from '../assets/images/portrait.webp';
import setup from '../assets/images/setup.webp';
import github from '../assets/images/github.webp';
import linkedin from '../assets/images/linkedin.webp';
import deletCover from '../assets/images/delet-admin.webp';
import yovivoCover from '../assets/images/yovivo.webp';
import tsgCover from '../assets/images/tsg-proadvisor.webp';

/* Long-form case-study content. Every project renders the short summary layout; the ones that
   also set `caseStudy` get the full narrative page instead. */
export type CaseMetric = { value: string; label: string; note?: string };
export type CaseBlock = { title: string; body: string };
export type CaseGallery = { src: ImageMetadata; alt: string; caption?: string };

export type CaseStudy = {
	problem: { heading: string; body: string[]; aside?: string };
	role: { heading: string; body: string[]; constraints: string[] };
	/* `diagram` selects which visual the approach section renders. Each value maps to a specific
	   component in [slug].astro; omitting it renders prose only. */
	approach: { heading: string; decisions: CaseBlock[]; footnote?: string; diagram?: 'stack-comparison' | 'service-boundary' };
	challenges: { heading: string; items: CaseBlock[] };
	results: { heading: string; metrics: CaseMetric[]; body: string[] };
	hindsight?: { heading: string; items: CaseBlock[] };
	gallery?: CaseGallery[];
};

export type Project = {
	slug: string;
	title: string;
	context?: string;
	/* Condensed context for the narrow homepage cards, where the full one wraps to four lines. */
	shortContext?: string;
	/* Headline figure pulled out of `impact` so the homepage cards stay readable at ~164px wide. */
	metric?: string;
	metricLabel?: string;
	role?: string;
	description?: string;
	impact?: string;
	highlights?: string[];
	stack?: string[];
	cover?: ImageMetadata;
	coverAlt?: string;
	liveUrl?: string;
	liveLabel?: string;
	/* Caveat shown under the live link when the linked site no longer behaves the way the case
	   study describes it. Keeps the click honest without hiding the only visual proof. */
	liveNote?: string;
	repoUrl?: string;
	featured?: boolean;
	caseStudy?: CaseStudy;
};

export type AccentImage = { src: ImageMetadata; alt?: string; caption?: string };

export type SkillGroup = { title: string; skills: string[] };
export type Experience = {
	role: string;
	company: string;
	period: string;
	summary: string[];
};

export const site = {
	name: 'Oscar Espinoza',
	role: 'Full-Stack Product Engineer',
	/* The one-line positioning. Both halves are backed on /how-i-work (method and guardrails) and by the
	   case studies (production experience). */
	tagline: 'I ship production software with AI agents, and build the guardrails that keep them honest.',
	intro:
		'Full-stack engineer with 5+ years of building production web apps. I rebuilt Delet’s property operations platform end to end, and I now build with teams of coding agents: they write most of the code, I decide what is built, how it is checked and what merges.',
	email: 'oscardavid2094@gmail.com',
	location: undefined,
	availability: 'Open to new work',
	portrait: portrait,
	/* Fills the open bento tile. Swap the file to change it. */
	accent: { src: setup, alt: 'My desk setup: three monitors on a standing desk' } as AccentImage | undefined,
	socials: [
		{ label: 'GitHub', url: 'https://github.com/Oscar-Espinoza', icon: github },
		{ label: 'LinkedIn', url: 'https://www.linkedin.com/in/oscar-d-espinoza/', icon: linkedin },
	],
};

export const projects: Project[] = [
	{
		slug: 'delet-admin',
		title: 'Delet Admin',
		context: 'Property showing operations platform',
		shortContext: 'Property ops',
		/* Deliberately not a number: the "500% more showings" figure is Delet's own product claim
		   rather than a measured outcome of my work, so it belongs in the case study as market
		   context, not in the metric slot. The hard numbers I can source live on that page. */
		metric: 'Rebuilt',
		metricLabel: 'a live legacy platform',
		role: 'Full-stack engineer · March 2024 – August 2026 · sole or lead engineer throughout',
		description:
			'Delet let renters tour a property without a leasing agent present: book a slot online, verify identity, unlock the door with a time-limited code. I owned the platform that made that run, and rebuilt it from an undocumented legacy system into the stack the company runs on today.',
		impact: 'Rebuilt an undocumented legacy platform into the Next.js, NestJS and PostgreSQL stack Delet runs on today, cutting monthly infrastructure cost by roughly 90%.',
		highlights: [
			'Extended core property, customer, and Cognito authentication features in an inherited legacy codebase.',
			'Built a unified booking-to-unlock flow across smart-lock vendors with different APIs and behaviors.',
			'Led a team migration to Next.js, NestJS, PostgreSQL, Railway, and GitHub Actions, using AI-assisted prototyping to accelerate the rewrite.',
			'Refactored the backend into a layered architecture and added PostHog, structured logging, and automated Slack alerts for observability.',
		],
		stack: ['Next.js', 'NestJS', 'PostgreSQL', 'Railway', 'GitHub Actions', 'PostHog'],
		cover: deletCover,
		/* Points at the public product site, not admin.delet.com: the admin app is behind a login,
		   so linking it as the primary call to action dead-ends anyone who clicks through. */
		liveUrl: 'https://delet.com',
		liveLabel: 'Product site',
		featured: true,
		caseStudy: {
			problem: {
				heading: 'The problem',
				body: [
					'Leasing a rental unit traditionally requires an agent physically present for every tour. That caps how many showings a property can run in a day, pushes prospects into weekday business hours, and keeps units vacant longer. Vacancy is the cost a property manager is measured on.',
					'Delet’s answer was the self-guided showing: a prospect books a slot, verifies their identity, and unlocks the door themselves with a time-limited code. The company positions the model on delivering roughly 500% more showings than in-person tours.',
					'Making that work is an operations problem more than a real-estate one. Behind every self-guided tour sits scheduling, identity verification, access codes that issue and expire on time, smart-lock hardware installed at the property, and an audit trail of who entered which unit and when. When I joined, much of that ran on manual coordination across tools and spreadsheets.',
					'The hardware was the clearest example. Delet ships physical smart-lock kits to client properties, and tracking which client had which kit was done by hand. Kits were invoiced manually, and when a client returned one, someone had to remember to take it off the billing cycle. When they forgot, Delet billed customers for hardware they had already sent back.',
				],
				aside: 'Three audiences depended on it: leasing staff running properties and bookings, renters touring unaccompanied, and Delet’s own ops team running showings on behalf of client companies.',
			},
			role: {
				heading: 'My role',
				body: [
					'I joined in March 2024 as the only engineer on a live product with paying customers, and no one from the original team was left to explain it. There were no documents and no handoff, so the first job was reverse-engineering a system that was already in production.',
					'The team never exceeded two engineers. Over the next two years a frontend developer was hired and left, two more joined and left, and eventually a steady engineering partner and a CTO came on. I was the one who stayed, which made me the technical owner of the platform whatever my title said.',
				],
				constraints: [
					'Live product with paying customers: no greenfield, no downtime budget',
					'Never more than two engineers, and long stretches solo',
					'No original authors, no documentation, no handoff',
					'No dedicated DevOps, designer, or QA',
					'Stakeholders who couldn’t always specify what they wanted',
				],
			},
			approach: {
				heading: 'Approach',
				decisions: [
					{
						title: 'Rebuild rather than repair',
						body: 'The inherited stack was a React SPA, an Express API, and MongoDB on AWS, with Cognito for auth, S3 for storage, and a single EC2 instance hosting both tiers. Neither tier had enforced structure. Every developer who passed through had invented their own patterns, which is survivable in a stable team and corrosive in one that turns over every few months. The call was that repairing each tier in place would cost more than moving it, and that moving to a conventional framework would sweep up the backlog of fixes on the way. I optimized for convention over flexibility, because onboarding time was the real constraint.',
					},
					{
						title: 'Express to NestJS, AI-assisted',
						body: 'NestJS’s modules and dependency injection impose boundaries a rotating team follows without being told. I used AI tooling to accelerate the port itself, so the migration and the accumulated fixes landed in one pass instead of two.',
					},
					{
						title: 'Bootstrap to Tailwind',
						body: 'The frontend used Bootstrap, which meant every visual change fought the library instead of using it. Tailwind made restyling cheap, which mattered, because the admin UI needed a lot of it.',
					},
					{
						title: 'EC2 and FileZilla to Railway and GitHub Actions',
						body: 'Deploys were manual: I built the application on my own laptop and uploaded it to the EC2 box over FTP. Nothing tested or checked the code on its way to production, and shipping depended on my specific machine being available. Railway with GitHub Actions traded some infrastructure control for what a one-to-two person team needed more: automated deploys, per-PR preview environments, and no server to babysit.',
					},
					{
						title: 'MongoDB to PostgreSQL, last and hardest',
						body: 'Delet’s data is deeply interconnected: users, companies, properties, units, bookings, leads, kits, subscriptions. It had been modeled as documents. The duplication that entails is tolerable until it isn’t, and the forcing function was performance: some admin queries took ten seconds or more, and some timed out. A relational model was the right answer and had been from the start. Getting there meant moving live production data with no acceptable loss, so I wrote a custom migration tool in Rust to do the transformation. A full run took hours, so I put an AI agent in the loop to watch each run, surface errors, apply fixes, and start the next pass. That turned an overnight babysitting job into something that could iterate its way to correctness.',
					},
				],
				diagram: 'stack-comparison',
				footnote: 'Authentication stayed on AWS Cognito throughout; there was no reason to take on that risk alongside everything else.',
			},
			challenges: {
				heading: 'What went wrong',
				items: [
					{
						title: 'Migrating under live customers',
						body: 'The migration ran underneath paying customers and finished without downtime, but I want to be accurate about what that cost. We knew going in that a system with no test coverage would have behaviors we’d fail to reproduce, and that clients would be the ones to find them. That was an accepted trade rather than an oversight, and it’s the decision I’d make differently.',
					},
					{
						title: 'The billing spec nobody could write down',
						body: 'Automating kit billing against QuickBooks was the hardest problem in the project, and almost none of the difficulty was code. The people who owned the process couldn’t articulate how they wanted it to work. What surfaced while trying to pin it down was that the process itself was broken in a way automation would have made worse: taking a returned kit off the billing cycle was a manual step, and when it was missed, Delet invoiced clients for hardware they’d sent back. It happened a few times every cycle. Automating that faithfully would have industrialized the error, so I pushed back on “automate the current process” and proposed a checkpoint instead. The system now determines which kits are due to be charged and surfaces that list a day before the charge runs, so ops can verify ownership while there’s still time to fix it. The daily job handles the volume; a person handles the judgment. The wrong invoices stopped.',
					},
				],
			},
			results: {
				heading: 'Results',
				metrics: [
					{ value: '~90%', label: 'lower monthly infra cost', note: 'Roughly $2–3K/mo on hand-managed AWS down to about $200/mo on Railway (my estimate, not an audited figure).' },
					{ value: '10×', label: 'faster admin queries', note: 'Ten seconds and occasional timeouts, down to about one second after the PostgreSQL re-model.' },
					{ value: '3×', label: 'faster deploys, with checks added', note: 'A 40–60 minute manual laptop build and FTP upload replaced by a 10–20 minute GitHub Actions pipeline into Railway, one that runs tests and checks the old path had none of.' },
					{ value: '0', label: 'wrong invoices per cycle', note: 'Down from a few every billing cycle, after the day-before verification step.' },
				],
				body: [
					'Delet runs on that rebuilt stack today: Next.js, NestJS, PostgreSQL, Railway, GitHub Actions. I left in August 2026 and it is still running on it.',
				],
			},
			hindsight: {
				heading: 'What I’d do differently',
				items: [
					{ title: 'Migrate the database first, not last', body: 'PostgreSQL was the hardest piece and it came last, so earlier work was built on a data model I already knew was wrong.' },
					{ title: 'Write characterization tests before migrating, not after', body: 'The gaps clients reported were findable internally. We just had nothing to find them with.' },
					{ title: 'Force the billing spec sooner', body: 'I spent real time waiting on a requirement that was never going to arrive in words. Proposing the day-before checkpoint earlier would have saved cycles.' },
				],
			},
		},
	},
	{
		slug: 'yovivo',
		title: 'Yovivo',
		context: 'Extended-stay booking platform',
		shortContext: 'Extended stays',
		/* "properties integrated" implied Oscar sourced or owned the catalog. He didn't; it was a
		   third-party feed maintained by another developer. The label now describes what he
		   actually built: search over a catalog that size. */
		metric: '350K',
		metricLabel: 'listing catalog searched',
		role: 'Full-stack engineer · DevLabs client project · about a year',
		description:
			'A booking platform for people who need somewhere to live for a month or longer: the remote workers and long-stay travellers that nightly-rate sites serve badly. I joined an existing codebase as the full-stack engineer and owned the booking and payments path, plus search across a 350,000-listing catalog served by a system I didn’t control.',
		impact: 'Built the search, booking and payments experience over a 350,000-listing third-party catalog, taking search from multi-second waits to under a second.',
		highlights: [
			'Built the Next.js frontend, including city and country search with results display.',
			'Implemented account creation and management with NextAuth.',
			'Built the Express and PostgreSQL backend with Stripe checkout, webhooks, refunds, and multicurrency payments.',
			'Built search over a 350,000-listing property service owned by another developer, using response caching, server-side filtering and debounced input to take it from multi-second waits to under a second.',
		],
		stack: ['Next.js', 'Express.js', 'PostgreSQL', 'NextAuth', 'Stripe'],
		cover: yovivoCover,
		liveUrl: 'https://yovivo.com',
		liveNote: 'The site is still up, but its listing feed no longer returns results.',
		featured: true,
		caseStudy: {
			problem: {
				heading: 'The problem',
				body: [
					'Short-stay platforms are built around nights. Booking three months on one is either impossible, priced as ninety separate nights, or something you negotiate with a host in a message thread. The inventory that does suit longer stays was scattered across many sites, so anyone planning a months-long stay compared options by hand.',
					'Yovivo’s bet was that the growth in remote work had created a real market nobody owned yet: people who need somewhere to live for a month or more, in a country they may never have visited, paying in a currency that may not be theirs. That last part matters more than it sounds. A three-month booking is a large enough transaction that deposits, refunds and currency handling stop being details and start being the product.',
				],
			},
			role: {
				heading: 'My role',
				body: [
					'Yovivo came to DevLabs as a client project and I was the engineer assigned to it, working in a small team for about a year. I joined an existing codebase rather than starting from scratch.',
					'I owned the product’s full stack: the Next.js frontend and its search and results experience, account creation and management with NextAuth, and the Express and PostgreSQL backend behind Stripe checkout, webhooks, refunds and multicurrency payments.',
					'What I did not own shaped most of the engineering. The property inventory, around 350,000 listings, came from a separate PHP service maintained by another developer. I consumed it; I could not change it.',
				],
				constraints: [
					'An existing codebase, with no documentation and no tests',
					'The property catalog lived behind a service I couldn’t modify',
					'Requirements moved during the build',
					'A client project, on a client’s timeline',
				],
			},
			approach: {
				heading: 'Approach',
				decisions: [
					{
						title: 'I tried to fix the source first',
						body: 'The catalog was served by a PHP system another developer owned. It was slow, paginated awkwardly, and returned records whose shape varied from one to the next. Searching it directly and rendering whatever came back was enough to make the product feel broken. Before working around it I tried to fix it: I pulled the codebase down over FTP and found roughly ten gigabytes of unstructured PHP with no discernible organization, nothing I could safely change on a client’s schedule. So treating that service as a fixed boundary became a decision rather than a default. I absorbed its behavior on my side, where I could actually reason about it.',
					},
					{
						title: 'Cache the upstream instead of paying for it every search',
						body: 'Every keystroke reaching a slow third-party endpoint is the worst version of this problem. I cached supplier responses so repeated and overlapping searches were served locally rather than re-fetched.',
					},
					{
						title: 'Move filtering to the server, and stop the client shouting',
						body: 'Filtering moved off the browser and onto the API, and the search input was debounced so typing a city produced one request instead of a dozen. With pagination and lazy loading, the client never held the whole result set. Together these took search from multi-second waits to under a second.',
					},
					{
						title: 'Payments were the part I fully controlled',
						body: 'Stripe checkout, webhooks, refunds and multicurrency were mine end to end. On a long stay the amounts are large and usually cross-border, so refund rules and currency handling had to be right rather than approximately right. The failure mode there isn’t a slow page, it’s someone’s money.',
					},
				],
				diagram: 'service-boundary',
			},
			challenges: {
				heading: 'What went wrong',
				items: [
					{
						title: 'The right fix was somewhere I couldn’t reach',
						body: 'The honest version of the search story is that the correct fix was upstream and I couldn’t get to it. Ten gigabytes of unstructured PHP owned by someone else, on a client’s schedule, is not something you refactor. Caching, server-side filtering, debouncing, pagination: everything I did was compensation at a boundary. It worked, and search went from multi-second waits to under a second, but it treated a symptom, and I knew that while doing it.',
					},
					{
						title: 'An inherited codebase with no documentation or tests',
						body: 'I joined a project already in motion with nothing written down about how it fit together and no tests to tell me when I’d broken something. Every change carried more risk than it should have, and the only real mitigation was reading carefully and changing narrowly.',
					},
					{
						title: 'Requirements that moved',
						body: 'Scope shifted during the build, which on a fixed client timeline means re-cutting what “done” covers rather than extending the deadline.',
					},
				],
			},
			results: {
				heading: 'Results',
				metrics: [
					{ value: '350K', label: 'listing catalog searched', note: 'A third-party inventory feed maintained by another developer. I built the search and booking experience over it.' },
					{ value: '<1s', label: 'search response', note: 'Down from multi-second waits, via response caching, server-side filtering, debounced input and pagination. Observed rather than instrumented.' },
					{ value: 'Shipped', label: 'to production, ran in the wild', note: 'Search, checkout and payments all went live. The site still loads today, but its listing feed no longer returns data.' },
				],
				body: [
					'The platform shipped and ran in production. Then the feed it depended on stopped working.',
					'As of August 2026 the site still loads, but search comes back empty: the third-party listing service it depended on no longer returns data. That service was the one piece of this system I flagged as outside my control, and it is what the product ultimately failed on. So I am leaving the link up and saying what happened to it.',
					'I don’t have booking or revenue figures for it either. I was the engineer on a client project, not on the business side, and I am not going to invent numbers I can’t back up.',
				],
			},
			hindsight: {
				heading: 'What I’d do differently',
				items: [
					{ title: 'Normalize the upstream data at the boundary', body: 'I defended against the messy feed throughout the application instead of reshaping it once, at the edge, into something the rest of the code could trust. One adapter would have removed a category of defensive handling everywhere else.' },
					{ title: 'Measure before optimizing', body: 'I improved search on observation and intuition. It clearly got faster, but without real timings I was choosing targets by feel rather than by evidence.' },
				],
			},
		},
	},
	{
		/* This entry used to describe TSG's learning platform and credit Oscar with its "3,500+
		   students". He built neither. His work was the public site and the Zoho integration behind
		   it; the student and course counts are TSG's own marketing figures for a product he never
		   touched. Do not reintroduce them. */
		slug: 'tsg-proadvisor',
		title: 'TSG ProAdvisor',
		context: 'Company site and lead engine',
		shortContext: 'Marketing site',
		metric: 'Self-serve',
		metricLabel: 'pricing, leads and payments',
		role: 'Full-stack developer · TSG ProAdvisor · January 2021 – February 2022 · my first engineering job',
		description:
			'The public site for a company that trains and mentors tax professionals, built to do more than describe the business. It captured leads straight into Zoho, took payments online, and let staff change pricing without a developer. It was the first production system I shipped.',
		impact: 'Replaced a manual lead and pricing process with a site that fed Zoho directly and let staff change prices without a deploy.',
		highlights: [
			'Built the public marketing site in Next.js, backed by an Express and PostgreSQL service.',
			'Integrated Zoho so form submissions landed as leads automatically instead of being re-typed by hand.',
			'Moved payments onto the site, so signing up no longer required a phone call or a transfer.',
			'Made pricing editable by staff, taking the developer out of the loop for every promotion.',
		],
		stack: ['Next.js', 'React', 'Express.js', 'PostgreSQL', 'Zoho API'],
		cover: tsgCover,
		coverAlt: 'The TSG ProAdvisor About page',
		liveUrl: 'https://www.tsgproadvisor.com/',
		liveLabel: 'Visit the site',
		liveNote: 'Still the site I built, though others have maintained it since I left in 2022.',
		caseStudy: {
			problem: {
				heading: 'The problem',
				body: [
					'TSG ProAdvisor trains and mentors people building tax and accounting businesses. Almost everything about that business runs on trust: someone has to believe you can teach them a profession before they pay you to do it. The website is where that judgement gets made, and theirs was not carrying it.',
					'Behind the site, the process was manual in three separate places. Enquiries arrived and someone re-typed them into the company’s systems, which is slow on a good day and lossy on a busy one. Prices were hard-coded, so every promotion or adjustment was a developer task and a deploy. And nothing could actually be bought on the site: signing up meant a phone call or a transfer.',
					'Any one of those is survivable. Together they meant the company’s storefront could not sell, and the people running the company could not change it without me.',
				],
			},
			role: {
				heading: 'My role',
				body: [
					'I joined TSG ProAdvisor in January 2021 as a full-stack developer and spent just over a year there, working alongside a senior developer who set direction and reviewed what I wrote.',
					'Inside that, the site and its integrations were mine to build: the Next.js frontend, the Express and PostgreSQL service behind it, and the Zoho integration that carried leads, pricing and payments.',
					'I want to be accurate about the boundary. I did not build TSG’s learning platform, and the student and course numbers the company publishes are not mine to claim. I built the front door.',
				],
				constraints: [
					'My first production system, learning the job while doing it',
					'A senior reviewing me, so direction was not mine to set',
					'Zoho as the system of record, with its API a fixed dependency',
					'Non-technical stakeholders who changed their minds mid-build',
				],
			},
			approach: {
				heading: 'Approach',
				decisions: [
					{
						title: 'Let Zoho stay the system of record',
						body: 'The company already ran on Zoho, and the temptation as a new developer is to rebuild what you can see rather than integrate with what already works. Leads, pricing and payments lived there and needed to keep living there, because the people using them every day were not going to move. The site’s job was to be a front end to that, not a second source of truth competing with it.',
					},
					{
						title: 'A backend of my own, so credentials never reached the browser',
						body: 'The site talks to Zoho through an Express service rather than from the browser directly. That keeps API credentials on the server where they belong, and it gave me one place to validate, reshape and log everything crossing the boundary instead of scattering that through the frontend.',
					},
					{
						title: 'Pricing as data, not as code',
						body: 'Prices had been hard-coded, which made a developer the bottleneck on a routine business decision. Moving pricing into Zoho and having the pages read from it meant staff could run a promotion on a Tuesday without asking anyone. That is the part I liked best, because it took me out of a loop I should never have been in.',
					},
					{
						title: 'Treat a dropped lead as the worst outcome',
						body: 'A form that fails quietly is a customer the company never learns it lost. Submissions had to be validated before they went anywhere and confirmed as landed in Zoho rather than assumed, so a failure surfaced instead of disappearing.',
					},
				],
			},
			/* "What was hard" rather than the "What went wrong" the other two case studies use:
			   nothing broke in production here, and the heading should not imply it did. */
			challenges: {
				heading: 'What was hard',
				items: [
					{
						title: 'Not knowing how to do any of it yet',
						body: 'The honest hardest part was that this was my first real job. The framework, the API, the deploy: every piece was something I was learning while a business waited on it. I got most of it right, and I also spent longer stuck than I needed to, because asking for help felt like admitting I should not have been given the work. The senior reviewing me was sitting right there the whole time.',
					},
					{
						title: 'A vendor API I had to take as given',
						body: 'Zoho was the constraint I could not engineer around. Its shape, its behaviour and its availability were fixed, and the integration had to be correct against a system whose documentation and actual responses did not always agree. Most of the real work on this project was at that boundary rather than in the site itself.',
					},
					{
						title: 'Requirements that moved',
						body: 'What the site needed to do changed while I was building it, and my instinct then was to absorb each change quietly rather than ask what the underlying decision actually was. That cost rework a single direct question would have prevented.',
					},
				],
			},
			results: {
				heading: 'Results',
				/* Deliberately words rather than numbers. There are no business metrics for this
				   project and inventing them is exactly the failure this entry was rewritten to fix. */
				metrics: [
					{ value: 'Self-serve', label: 'pricing', note: 'Staff changed prices in Zoho and the site followed. No developer, no deploy.' },
					{ value: 'Automatic', label: 'lead capture', note: 'Form submissions landed in Zoho directly instead of being re-typed by hand.' },
					{ value: 'Online', label: 'payments', note: 'Signing up stopped requiring a phone call or a bank transfer.' },
				],
				body: [
					'The site shipped and became the company’s front door, and it is still the site TSG runs on today.',
					'Three manual processes stopped being manual: pricing, lead capture, and payment. I don’t have conversion or revenue figures for any of it. I was shipping features, not measuring business outcomes. And the student and course counts TSG publishes belong to their learning platform, which I did not build.',
				],
			},
			hindsight: {
				heading: 'What I’d do differently',
				items: [
					{ title: 'Ask for help sooner', body: 'I treated being stuck as something to hide rather than something to report. There was a senior developer assigned to review me who would have unblocked me in minutes. Wanting to prove myself cost more time than admitting confusion ever would have.' },
					{ title: 'Force the requirement before building', body: 'When stakeholders changed direction, I rebuilt. I didn’t know yet that the useful move is making them decide out loud before you write the code.' },
					{ title: 'Not trust the vendor API to behave', body: 'I wrote the integration assuming Zoho would answer, answer quickly, and answer in the shape I expected. Designing for it being slow, down, or different is what I would build in from the start now.' },
					{ title: 'Write tests instead of clicking through', body: 'I verified the lead and payment flows by hand, every time. That works until the day you’re tired or in a hurry, and on a path where a silent failure is a lost customer, attention is exactly the wrong thing to depend on.' },
				],
			},
		},
	},
];

export const skillGroups: SkillGroup[] = [
	{ title: 'Front-end', skills: ['JavaScript', 'TypeScript', 'React', 'Next.js', 'Tailwind CSS'] },
	{ title: 'Back-end', skills: ['Node.js', 'Express.js', 'NestJS', 'MongoDB', 'PostgreSQL'] },
	{ title: 'DevOps & Tools', skills: ['AWS', 'Docker', 'Git', 'Railway', 'GitHub Actions', 'PostHog', 'Linear'] },
];

export const experiences: Experience[] = [
	{
		/* Tendo's PLAN.md names Oscar as owner. */
		role: 'Product engineer and owner', company: 'Tendo', period: '2026 – present',
		summary: [
			'Building an ERP, a store builder and a shared account for Argentine businesses on Go and PostgreSQL, with Mercado Pago and ARCA invoicing.',
			'Directing parallel coding agents with written briefs, model routing, independent reviews and automated guardrails.',
		],
	},
	{
		role: 'Full-stack Developer', company: 'Delet', period: 'March 2024 – August 2026',
		/* August, Textgrid and Zillow: confirmed by Oscar on 2026-12-11. The code was Delet's, so no repo can
		   back it. */
		summary: [
			'Rebuilt a live, undocumented React, Express and MongoDB platform on Next.js, NestJS and PostgreSQL, as its sole or lead engineer.',
			'Integrated the August smart-lock, Textgrid messaging and Zillow listing APIs, and designed the normalized PostgreSQL model behind them.',
		],
	},
	{
		role: 'Full-stack Developer', company: 'DevLabs', period: 'February 2022 – February 2024',
		summary: [
			'Built documented web applications with Next.js and TypeScript and scalable Express/Node.js services.',
			'Spent the first year on internal tooling, then a year as the assigned engineer on Yovivo, a client extended-stay booking platform.',
		],
	},
	{
		role: 'Full-stack Developer', company: 'TSG Proadvisor', period: 'January 2021 – February 2022',
		summary: [
			'Built the company marketing site in Next.js with an Express and PostgreSQL backend.',
			'Integrated Zoho so lead capture, online payments and pricing stopped being manual: staff changed prices without a developer.',
		],
	},
	{
		role: 'Functional Analyst', company: 'Buenos Aires City Government', period: 'January 2020 – December 2020',
		summary: [
			'Analyzed business processes and identified opportunities for improvement through IT solutions.',
		],
	},
];
