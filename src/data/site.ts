export type Project = {
	title: string;
	context?: string;
	role?: string;
	description?: string;
	impact?: string;
	highlights?: string[];
	stack?: string[];
	cover?: string;
	coverAlt?: string;
	liveUrl?: string;
	liveLabel?: string;
	repoUrl?: string;
	featured?: boolean;
};

export type SkillGroup = { title: string; skills: string[] };
export type Experience = {
	role: string;
	company: string;
	period: string;
	summary: string[];
};

export const site = {
	name: 'Oscar Espinoza',
	role: 'Full-stack product engineer',
	intro:
		'Full Stack Developer at Delet with 4+ years of experience building enterprise web applications. I work across the stack with React, Next.js, Node.js, and AWS.',
	email: 'oscardavid2094@gmail.com',
	location: undefined,
	availability: undefined,
	portrait: undefined,
	socials: [
		{ label: 'GitHub', url: 'https://github.com/Oscar-Espinoza', icon: '/images/github.webp' },
		{ label: 'LinkedIn', url: 'https://www.linkedin.com/in/oscar-d-espinoza/', icon: '/images/linkedin.webp' },
	],
};

export const projects: Project[] = [
	{
		title: 'Delet Admin',
		context: 'Property showing operations platform',
		role: 'Full-stack engineer, 2.5 years',
		description:
			'Built and modernized the platform that helps property teams run remote, self-guided showings with bookings, smart locks, and time-limited access codes.',
		impact: 'Supports a remote-showing model that delivers 500% more total showings than traditional in-person tours.',
		highlights: [
			'Extended core property, customer, and Cognito authentication features in an inherited legacy codebase.',
			'Built a unified booking-to-unlock flow across smart-lock vendors with different APIs and behaviors.',
			'Led a team migration to Next.js, NestJS, PostgreSQL, Railway, and GitHub Actions, using AI-assisted prototyping to accelerate the rewrite.',
			'Refactored the backend into a layered architecture and added PostHog, structured logging, and automated Slack alerts for observability.',
		],
		stack: ['Next.js', 'NestJS', 'PostgreSQL', 'Railway', 'GitHub Actions', 'PostHog'],
		cover: '/images/delet-admin.webp',
		liveUrl: 'https://admin.delet.com',
		featured: true,
	},
	{
		title: 'Yovivo',
		context: 'Extended-stay booking platform',
		role: 'Full-stack engineer, 2+ years',
		description:
			'Built a booking platform for digital nomads and remote workers seeking stays of one month or longer.',
		impact: 'Integrated 350,000+ properties and shipped a live booking and payment platform.',
		highlights: [
			'Built the Next.js frontend, including city and country search with results display.',
			'Implemented account creation and management with NextAuth.',
			'Built the Express and PostgreSQL backend with Stripe checkout, webhooks, refunds, and multicurrency payments.',
			'Integrated a third-party property-inventory microservice and kept the application responsive as it scaled.',
		],
		stack: ['Next.js', 'Express.js', 'PostgreSQL', 'NextAuth', 'Stripe'],
		cover: '/images/yovivo.webp',
		liveUrl: 'https://yovivo.com',
		featured: true,
	},
	{
		title: 'TSG ProAdvisor Learning Platform',
		context: 'Private client project',
		role: 'Full-stack developer',
		description:
			'Built a custom LMS for tax and financial advisors to take structured courses while staff manage content without code.',
		impact: 'Today supports 3,500+ students across 200+ courses.',
		highlights: [
			'Built student course and progress flows alongside an internal admin panel.',
			'Replaced manual HTML updates with self-serve lesson and study-plan authoring.',
			'Designed flexible prerequisite rules that vary by subject and lesson.',
		],
		stack: ['React', 'Express.js', 'PostgreSQL', 'CSS'],
		cover: '/images/tsg-proadvisor-learning-platform.webp',
		coverAlt: 'TSG ProAdvisor Learning Platform course landing page',
		liveUrl: 'https://www.tsgproadvisor.com/',
		liveLabel: 'Company site',
	},
];

export const skillGroups: SkillGroup[] = [
	{ title: 'Front-end', skills: ['HTML 5', 'CSS 3', 'JavaScript', 'TypeScript', 'React', 'Next.js', 'Tailwind CSS'] },
	{ title: 'Back-end', skills: ['Node.js', 'Express.js', 'NestJS', 'MongoDB', 'PostgreSQL'] },
	{ title: 'DevOps & Tools', skills: ['AWS', 'Docker', 'Git', 'Railway', 'GitHub Actions', 'PostHog', 'Linear'] },
];

export const experiences: Experience[] = [
	{
		role: 'Full-stack Developer', company: 'Delet', period: 'March 2024 – Present',
		summary: [
			'Built enterprise web applications with React and Express.js while managing AWS Cognito, S3, and EC2.',
			'Integrated August, Textgrid, and Zillow APIs and designed normalized database structures.',
		],
	},
	{
		role: 'Full-stack Developer', company: 'DevLabs', period: 'February 2022 – February 2023',
		summary: [
			'Built documented web applications with Next.js and TypeScript and scalable Express/Node.js services.',
		],
	},
	{
		role: 'Full-stack Junior Developer', company: 'TSG Proadvisor', period: 'January 2021 – February 2022',
		summary: [
			'Built React and Next.js applications and integrated front-end and back-end components.',
		],
	},
	{
		role: 'Functional Analyst', company: 'Buenos Aires City Government', period: 'January 2020 – December 2020',
		summary: [
			'Analyzed business processes and identified opportunities for improvement through IT solutions.',
		],
	},
];
