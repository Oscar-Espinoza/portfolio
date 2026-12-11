import { skillGroups } from './site';

export type Capability = {
 id: string; title: string; description: string; skills: string[];
 projects: { title: string; href: string }[];
 groups?: { title: string; tools: string[]; description: string }[];
};
export const capabilities: Capability[] = [
 {
  id: 'interfaces', title: 'Interfaces', description: 'Turn complex tasks into clear screens, responsive interactions, and useful feedback.',
  skills: [...skillGroups[0].skills, 'Astro', 'WebAssembly'],
  projects: [{ title: 'Matchday Plan', href: '/side-projects/matchday-plan' }, { title: 'Elsewhere', href: '/side-projects/elsewhere' }],
 },
 {
  id: 'backend-data', title: 'Backend & Data', description: 'Model the domain, keep calculations exact, and put reliable boundaries around external systems.',
  skills: [...skillGroups[1].skills, 'Python', 'Django', 'FastAPI', 'Rust', 'Deno'],
  projects: [{ title: 'Ledger', href: '/side-projects/ledger' }, { title: 'Dux MCP', href: '/side-projects/dux-mcp' }],
 },
 {
  id: 'delivery-observability', title: 'Delivery & Observability', description: 'Ship repeatably and leave enough evidence to understand what happened when something fails.',
  skills: [...skillGroups[2].skills],
  projects: [{ title: 'DevPulse', href: '/side-projects/devpulse' }, { title: 'Delet Admin', href: '/projects/delet-admin' }],
 },
 {
  id: 'ai-automation', title: 'AI & Automation', description: 'Give models useful context, a bounded job, and an explicit path from suggestion to trusted action.',
  skills: ['Claude Code', 'Gemini Neon', 'T3 Code', 'RAG', 'Embeddings / vector search', 'MCP', 'Tool calling'],
  projects: [{ title: 'How I work with AI', href: '/how-i-work' }, { title: 'Tendo', href: '/side-projects/tendo' }, { title: 'Ledger', href: '/side-projects/ledger' }, { title: 'Matchday Plan', href: '/side-projects/matchday-plan' }],
  groups: [
   { title: 'Coding with agents', tools: ['Claude Code (Opus, Sonnet, Haiku)', 'Gemini Neon via Antigravity', 'T3 Code', 'Parallel worktrees', 'Hooks & guardrails'], description: 'Route each task to a model, brief it like a peer, run agents in parallel, and gate the result with guardrails and one final review.' },
   { title: 'Connected intelligence', tools: ['RAG', 'Embeddings / vector search', 'MCP', 'Tool calling'], description: 'Retrieve relevant context and connect tools through explicit interfaces. Dux MCP and DevPulse explore authenticated tool access.' },
   { title: 'Reliable AI features', tools: ['Structured outputs', 'Grounded responses', 'Evaluations', 'Multimodal extraction', 'Human review'], description: 'Validate outputs against contracts and evidence. Ledger makes extraction reviewable; Matchday grounds replies; Staffing Risk Agent evaluates bounded matching.' },
  ],
 },
];
