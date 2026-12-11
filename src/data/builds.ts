/* Builds = the side-projects collection plus what the cards and filters need: a short line, a headline tag,
   filter tags, a status line and the decorative art kind. Facts live in side-projects.ts; nothing is restated. */
import { sideProjects, type SideProject } from './side-projects';

export type ArtKind = 'apps' | 'kanban' | 'chat' | 'cards' | 'bars' | 'plug' | 'pulse' | 'orbit' | 'matrix' | 'doc';
export type BuildTag = 'ai' | 'payments' | 'realtime' | 'live';

export const buildFilters: { key: 'all' | BuildTag; label: string }[] = [
	{ key: 'all', label: 'All' },
	{ key: 'ai', label: 'AI & MCP' },
	{ key: 'payments', label: 'Money' },
	{ key: 'realtime', label: 'Real-time' },
	{ key: 'live', label: 'Live demo' },
];

type Meta = { line: string; metric: string; tags: BuildTag[]; status: string; art: ArtKind };

const meta: Record<string, Meta> = {
	tendo: { line: 'ERP (Gestión), store builder (Tienda) and shared account (Cuenta) for Argentine shops.', metric: 'Go · MCP', tags: ['ai', 'payments'], status: 'Pre-launch · private repo', art: 'apps' },
	'ticket-system': { line: 'Linear-style tracker with an MCP server, a collaborative editor (Yjs) and SSO.', metric: '8.1× CI', tags: ['ai', 'realtime'], status: 'Public repo', art: 'kanban' },
	'matchday-plan': { line: 'Game prep with an AI buddy that cites only saved facts, and simulated wagers on an append-only ledger.', metric: 'Live demo', tags: ['ai', 'payments', 'live'], status: 'Live demo · public repo', art: 'chat' },
	'the-game-table': { line: 'Seven board games for friends where the server owns each game.', metric: '7 games', tags: ['realtime'], status: 'Public repo', art: 'cards' },
	ledger: { line: 'Shared expenses with reviewable AI receipt capture.', metric: 'Live demo', tags: ['ai', 'payments', 'live'], status: 'Live demo', art: 'bars' },
	'dux-mcp': { line: 'ERP analytics for AI assistants, with writes approved by a human.', metric: 'MCP', tags: ['ai'], status: 'Private repo', art: 'plug' },
	devpulse: { line: 'Uptime checks you can question over MCP.', metric: 'MCP', tags: ['ai'], status: 'No demo', art: 'pulse' },
	elsewhere: { line: 'A living-world simulation in Rust + WebAssembly.', metric: 'Rust + Wasm', tags: [], status: 'Public repo', art: 'orbit' },
	'staffing-risk-agent': { line: 'Staffing analysis combining deterministic calculations and bounded AI matching.', metric: 'Deno', tags: ['ai'], status: 'Public repo', art: 'matrix' },
	'systems-field-guide': { line: 'Educational engineering content, diagrams and searchable guides.', metric: 'Astro · MDX', tags: [], status: 'No public demo', art: 'doc' },
};

export type Build = SideProject & Meta;

const order = ['tendo', 'ticket-system', 'matchday-plan', 'the-game-table', 'ledger', 'dux-mcp', 'devpulse', 'elsewhere', 'staffing-risk-agent', 'systems-field-guide'];

export const builds: Build[] = order.map((slug) => {
	const project = sideProjects.find((item) => item.slug === slug);
	if (!project) throw new Error(`Missing side project: ${slug}`);
	return { ...project, ...meta[slug] };
});

export const liveBuilds = builds.filter((build) => build.tags.includes('live'));
