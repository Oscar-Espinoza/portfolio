import type { ImageMetadata } from 'astro';
import matchdayCover from '../assets/images/matchday.png';
import elsewhereCover from '../assets/images/elsewhere.png';
import elsewhereShot1 from '../assets/images/builds/elsewhere-1.webp';
import elsewhereShot2 from '../assets/images/builds/elsewhere-2.webp';
import ledgerShot1 from '../assets/images/builds/ledger-1.webp';
import ledgerShot2 from '../assets/images/builds/ledger-2.webp';
import matchdayShot1 from '../assets/images/builds/matchday-plan-1.webp';
import matchdayShot2 from '../assets/images/builds/matchday-plan-2.webp';
import systemsGuideShot1 from '../assets/images/builds/systems-field-guide-1.webp';
import systemsGuideShot2 from '../assets/images/builds/systems-field-guide-2.webp';
import gameTableShot1 from '../assets/images/builds/the-game-table-1.webp';
import gameTableShot2 from '../assets/images/builds/the-game-table-2.webp';
import ticketSystemShot1 from '../assets/images/builds/ticket-system-1.webp';
import ticketSystemShot2 from '../assets/images/builds/ticket-system-2.webp';
import type { Project, CaseBlock } from './site';
import type { Receipt } from './ai-practice';

export type BuildShot = { src: ImageMetadata; alt: string };

// Authored from project READMEs; repository visibility checked during authoring.
// This collection is local: no GitHub requests at build time or in the browser.
export type SideProject = Project & {
 description: string; stack: string[]; capabilities: string[];
 decisions: CaseBlock[]; limitations: string; visual: string; visualLabels: string[];
 /* Real product screenshots, when available. The first renders as the cover and card preview. */
 shots?: BuildShot[];
 /* Headline figures for the larger recent builds. Each one carries the source it was counted from. */
 facts?: { value: string; label: string; receipt: Receipt }[];
 /* Set when the code is in a private repository: the page says so instead of linking it. */
 privateRepo?: boolean;
};
export const sideProjects: SideProject[] = [
  {
    "slug": "tendo",
    "title": "Tendo",
    "context": "Business software for Argentine shops, built with agents.",
    "description": "An ERP, an online store builder and a shared account for small businesses in Argentina, on one Go server and one PostgreSQL database. I direct the coding agents that build it and own what merges.",
    "stack": ["Go", "PostgreSQL", "SvelteKit", "Cloudflare", "Mercado Pago"],
    "capabilities": [
      "Gestión: sales, purchases, stock, current accounts and electronic invoicing through ARCA, Argentina’s tax authority.",
      "Tienda: storefronts with Mercado Pago checkout, server-rendered in Go.",
      "Cuenta: one account across the apps, with organizations, roles, API keys and MCP access."
    ],
    "decisions": [
      {
        "title": "One binary, one database",
        "body": "The signed-in apps are SvelteKit single-page apps embedded in the Go binary: one deployable, same origin, no Node in production. Storefronts stay server-rendered in Go for speed."
      },
      {
        "title": "Correctness where money moves",
        "body": "Payments, invoicing, tenancy and auth changes get two independent reviewers and a second round. New behaviour ships off by default and is turned on per company."
      }
    ],
    "limitations": "Private repository and not yet publicly launched: tendo.ar shows a coming-soon page, so there is no public demo or code to inspect. Argentina only for now.",
    "visual": "platform",
    "visualLabels": ["Gestión", "Tienda", "Cuenta"],
    "facts": [
      { "value": "81%", "label": "of commits co-authored by AI agents", "receipt": { "label": "Co-Authored-By trailers in git log · private repo" } },
      { "value": "114", "label": "database migrations", "receipt": { "label": "internal/platform/db/migrations · private repo" } },
      { "value": "4,536", "label": "tests in the release gate", "receipt": { "label": "STATUS.md · release 7103e4add · private repo" } }
    ],
    "privateRepo": true,
    "liveUrl": "https://tendo.ar",
    "liveLabel": "tendo.ar (coming soon)"
  },
  {
    "slug": "ticket-system",
    "title": "Ticket System",
    "context": "A Linear-style tracker, end to end.",
    "description": "Issue tracking for teams: boards, cycles, roadmaps, SLAs, a collaborative editor, REST and GraphQL APIs, SSO, and an MCP server so AI agents can work the backlog.",
    "stack": ["SvelteKit", "TypeScript", "PostgreSQL", "Drizzle", "Yjs"],
    "capabilities": [
      "Issues with workflow states, sub-issues and relations; board, list, calendar and timeline views; cycles, projects and a roadmap.",
      "A collaborative editor with offline support, built on Tiptap and Yjs.",
      "REST and GraphQL APIs, webhooks, SAML/OIDC SSO, SCIM, two-factor auth, an audit log and an MCP server."
    ],
    "decisions": [
      {
        "title": "Agents as first-class users",
        "body": "An MCP server exposes the tracker’s tools, with its own card views, so AI assistants can read and update issues directly."
      },
      {
        "title": "Fast feedback over a big suite",
        "body": "A measured performance run cut median CI from 356 s to 44 s and test code by two thirds, keeping the checks that guard behaviour."
      }
    ],
    "limitations": "No public demo deployment yet. It runs locally or on Vercel with a hosted PostgreSQL database, per the README.",
    "visual": "tracker",
    "visualLabels": ["Triage", "In progress", "Done"],
    "facts": [
      { "value": "8.1×", "label": "faster CI", "receipt": { "label": "Speed report", "href": "https://github.com/Oscar-Espinoza/ticket-system/blob/main/docs/neon-speed/REPORT.md" } },
      { "value": "MCP", "label": "server for AI agents", "receipt": { "label": "docs/MCP.md", "href": "https://github.com/Oscar-Espinoza/ticket-system/blob/main/docs/MCP.md" } }
    ],
    "shots": [
      { "src": ticketSystemShot1, "alt": "Ticket System board view for a Web App project in dark mode: Backlog, Todo, In Progress, In Review and Done columns of WEB issues with labels, priorities and assignee initials." },
      { "src": ticketSystemShot2, "alt": "Ticket System list view of the same project with sidebar navigation: issues grouped by workflow state, each with a WEB key, title, label, assignee and last-updated time." }
    ],
    "repoUrl": "https://github.com/Oscar-Espinoza/ticket-system"
  },
  {
    "slug": "ledger",
    "title": "Ledger",
    "context": "Money, together and on your own.",
    "description": "Personal finance, shared expenses, and reviewable AI note and receipt capture.",
    "stack": [
      "Python",
      "Django",
      "PostgreSQL",
      "Docker"
    ],
    "capabilities": [
      "Private accounts, categorized income and expenses, reconciliation, and an obligations inbox.",
      "Group expenses split equally, by amount, or by percentage, with settlement suggestions.",
      "Consent-gated notes and asynchronous receipt extraction become editable drafts."
    ],
    "decisions": [
      {
        "title": "Exact money, explicit review",
        "body": "Decimal arithmetic handles balances and rounding. AI capture never bypasses the review step before saving an expense."
      },
      {
        "title": "One application, optional AI",
        "body": "Django serves the interface and business logic. A database-backed worker handles capture while manual entry remains available without a model provider."
      }
    ],
    "limitations": "Receipt capture currently produces one personal-expense draft per source. AI needs provider configuration and consent; durable private receipt storage needs object storage configuration.",
    "visual": "ledger",
    "visualLabels": [
      "Note / receipt",
      "Expense draft",
      "Review & save"
    ],
    "repoUrl": "https://github.com/Oscar-Espinoza/Ledger",
    "liveUrl": "https://ledger-mey3.onrender.com",
    "liveLabel": "Open app",
    "shots": [
      { "src": ledgerShot1, "alt": "Ledger shared group page for a 'Lisbon trip' in dark mode: per-member balances showing who owes and who is owed, the most recent expenses with payer and equal split, and Add expense and Settle up buttons." },
      { "src": ledgerShot2, "alt": "Ledger home overview in dark mode: a Describe a transaction capture prompt and a Financial inbox listing a bill due soon, a later rent payment, and an open shared group balance." }
    ]
  },
  {
    "slug": "matchday-plan",
    "title": "Matchday Plan",
    "context": "A little context before kickoff.",
    "description": "Sports preparation with source-backed context, a grounded AI buddy, and simulated wagers.",
    "stack": [
      "SvelteKit",
      "TypeScript",
      "Cloudflare D1",
      "OpenAI"
    ],
    "capabilities": [
      "Scan schedules, standings, form, and baseball context for four tracked teams.",
      "Discuss games with an AI buddy grounded in saved evidence facts.",
      "Use a free-to-play wager simulator with account balances and result-based settlement."
    ],
    "decisions": [
      {
        "title": "Evidence before an answer",
        "body": "Provider responses are validated and normalized before storage. The buddy uses the same saved facts shown in the workspace."
      },
      {
        "title": "Freshness is part of the interface",
        "body": "Live, stale, and demo labels make fallback data visible. A last-known-good cache keeps preparation usable during provider failures."
      }
    ],
    "limitations": "Coverage is limited to four teams. Live data depends on providers; missing configuration uses labeled demo data and deterministic replies. Wagers use simulated credits.",
    "visual": "sports",
    "visualLabels": [],
    "repoUrl": "https://github.com/Oscar-Espinoza/plan-bet",
    "liveUrl": "https://matchday.tendo.ar",
    "liveLabel": "Open demo",
    "cover": matchdayCover,
    "coverAlt": "Matchday Plan dashboard captured in deterministic demo mode",
    "shots": [
      { "src": matchdayShot1, "alt": "Matchday Plan games board in dark mode: a Málaga CF vs FC Barcelona next-match card with a View Match & Place Bet button, sport filters, and upcoming fixtures grouped by day." },
      { "src": matchdayShot2, "alt": "Matchday Plan game page for Málaga CF vs FC Barcelona: kickoff countdown, Overview, Stats, Lineups and H2H tabs, recent form and table position, and a Make a Bet panel for simulated fictional credits." }
    ]
  },
  {
    "slug": "dux-mcp",
    "title": "Dux MCP",
    "context": "An integration with boundaries.",
    "description": "Authenticated analytics, resumable data synchronization, and local purchase proposals.",
    "stack": [
      "Deno",
      "TypeScript",
      "PostgreSQL",
      "MCP",
      "Auth0"
    ],
    "capabilities": [
      "Expose analytics tools through authenticated, scoped MCP access.",
      "Synchronize upstream data with bounded workers and durable checkpoints.",
      "Prepare purchase drafts locally for review without submitting upstream orders."
    ],
    "decisions": [
      {
        "title": "Separate reading from proposing",
        "body": "An allowlisted upstream read surface feeds PostgreSQL. Purchase proposals remain local records rather than upstream transactions."
      },
      {
        "title": "Make incomplete data visible",
        "body": "Resumable synchronization and freshness checks keep partial history and stale stock from silently becoming complete answers."
      }
    ],
    "limitations": "Connection validation is ongoing. Historical coverage can remain incomplete while imports run; purchase analysis depends on fresh, sufficiently complete data.",
    "visual": "systems",
    "visualLabels": [
      "Authenticated tools",
      "Synced data",
      "Local proposal"
    ]
  },
  {
    "slug": "devpulse",
    "title": "DevPulse",
    "context": "Ask what happened overnight.",
    "description": "An uptime monitoring API with natural-language access through MCP.",
    "stack": [
      "Python",
      "FastAPI",
      "SQLAlchemy",
      "PostgreSQL",
      "MCP"
    ],
    "capabilities": [
      "Schedule HTTP checks and record latency, timeouts, connection errors, and unexpected statuses.",
      "Query monitor history and aggregate statistics.",
      "Use authenticated MCP tools to inspect and manage monitors from a compatible assistant."
    ],
    "decisions": [
      {
        "title": "Jobs follow monitor state",
        "body": "APScheduler starts with the FastAPI lifespan and reschedules only the monitor affected by a change."
      },
      {
        "title": "Share the API boundary",
        "body": "Typed async persistence and an MCP adapter expose monitoring capabilities with per-user limits and structured logs."
      }
    ],
    "limitations": "A learning project with hardening work remaining: API keys are stored in plaintext, REST targets are unrestricted, and results are not pruned. Free-tier hosting may sleep.",
    "visual": "monitor",
    "visualLabels": [
      "HTTP probe",
      "Check history",
      "MCP question"
    ],
  },
  {
    "slug": "staffing-risk-agent",
    "title": "Staffing Risk Agent",
    "context": "Keep the arithmetic in code.",
    "description": "Staffing analysis combining deterministic calculations and bounded AI matching.",
    "stack": [
      "Deno",
      "TypeScript",
      "OpenAI"
    ],
    "capabilities": [
      "Reconcile mock staffing, project, and sales data into a reviewable risk summary.",
      "Match possible follow-on opportunities with a bounded model call.",
      "Retain deterministic findings when model output is missing or rejected."
    ],
    "decisions": [
      {
        "title": "Bound the model’s job",
        "body": "Code owns calculations. The model handles ambiguous matching, and proposed follow-ons stay review questions until their timing and team are known."
      },
      {
        "title": "Inspect the decision",
        "body": "Run metadata records model dispositions and rejection reasons. Fixed evaluation fixtures exercise the matching boundary."
      }
    ],
    "limitations": "Uses mock source data. There is no persistent deduplication, so unchanged findings can recur. A sales close date does not establish a delivery start date.",
    "visual": "staffing",
    "visualLabels": [
      "Source records",
      "Calculated risk",
      "Review questions"
    ],
    "repoUrl": "https://github.com/Oscar-Espinoza/staffing_agent"
  },
  {
    "slug": "elsewhere",
    "title": "Elsewhere",
    "context": "Come back to a changed world.",
    "description": "A living-world simulation built with Rust and WebAssembly.",
    "stack": [
      "Rust",
      "WebAssembly",
      "JavaScript",
      "Web Workers"
    ],
    "capabilities": [
      "Fly a survey glider, record a place, and compare it with the world on return.",
      "Observe vegetation, population counts, migration, weather, and spreading fire.",
      "Replay the shared simulation in a headless WASI component."
    ],
    "decisions": [
      {
        "title": "Simulation independent of the camera",
        "body": "A dedicated worker advances the whole world. Integer arithmetic and a seeded generator make replay deterministic."
      },
      {
        "title": "Two adapters, one core",
        "body": "The browser Wasm module and headless WASI command share Rust simulation logic, allowing parity checks without coupling ecology to rendering."
      }
    ],
    "limitations": "Desktop keyboard play is intended; touch flight controls are absent. Reloading resets the world, and closed pages do not evolve. Wildlife are population counts, not individual agents.",
    "visual": "world",
    "visualLabels": [],
    "repoUrl": "https://github.com/Oscar-Espinoza/elsewhere",
    "cover": elsewhereCover,
    "coverAlt": "Elsewhere comparing a recorded shoreline with its present burn scar",
    "shots": [
      { "src": elsewhereShot1, "alt": "Elsewhere world view at a pixel-art shoreline with the player's glider, and the World map panel open showing the whole 256 × 256 habitat map with active fires marked in orange and a world seed of 1948." },
      { "src": elsewhereShot2, "alt": "Elsewhere living field map: a pixel-art shoreline of water and grassland with the player's glider, a 'Mark a place. Fly away. See what happened.' card, the Fern Hollow location label and an event log line about a fire." }
    ]
  },
  {
    "slug": "the-game-table",
    "title": "The Game Table",
    "context": "A private table, a shared game.",
    "description": "Seven card and board games for a small group of friends, with private rooms, reconnectable seats and practice tables that use the real rules.",
    "stack": [
      "TypeScript",
      "Bun",
      "Socket.IO",
      "SvelteKit"
    ],
    "capabilities": [
      "Play UNO, Catan, Carcassonne, Azul, Codenames, Sushi Go Party or Little Secret in a private room shared by link.",
      "Reopen the room from the same browser to take your seat back within a two-minute grace period.",
      "Learn on local practice tables with deterministic scenarios, or play UNO against three computer players."
    ],
    "decisions": [
      {
        "title": "The server owns each game",
        "body": "A Bun server holds the authoritative state for every game; the SvelteKit tables only render it. Hidden information, such as spymaster keys and Sushi Go picks, stays private until it is revealed."
      },
      {
        "title": "Seats without accounts",
        "body": "A room-specific secret saved in the browser restores a seat after a dropped connection. When the grace period runs out, another player can take the seat and its game position."
      }
    ],
    "limitations": "No public deployment: it is served for game nights through a tunnel. Rooms live in memory and disappear when the server restarts, and display names do not prove identity.",
    "visual": "cards",
    "visualLabels": [
      "Private room",
      "Live round",
      "Reconnect"
    ],
    "repoUrl": "https://github.com/Oscar-Espinoza/board-games",
    "shots": [
      { "src": gameTableShot1, "alt": "The Game Table UNO room on an illustrated wooden table: three computer players named Mateo, Luna and Sol, the draw pile and a yellow 6 on the playing pile, a Your turn banner and the player's hand of cards." },
      { "src": gameTableShot2, "alt": "The Game Table home screen in its Classic theme: 'What shall we play?' with a list of eight games (UNO, Catan, Carcassonne, Azul, Codenames, Sushi Go Party!, Little Secret, Dominó) and illustrated game boxes beside a Start game button." }
    ]
  },
  {
    "slug": "systems-field-guide",
    "title": "Systems Field Guide",
    "context": "Understand the trade-off.",
    "description": "Educational engineering content, diagrams, and searchable guides.",
    "stack": [
      "Astro",
      "TypeScript",
      "MDX",
      "Pagefind"
    ],
    "capabilities": [
      "Read mental models, practical use cases, common questions, and engineering constraints.",
      "Explore the first complete guide comparing PostgreSQL and MongoDB.",
      "Search published content through a build-time full-text index."
    ],
    "decisions": [
      {
        "title": "Content is structured data",
        "body": "Local MDX collections validate metadata and relationships. Drafts stay out of production routes, search, and sitemaps."
      },
      {
        "title": "Static by design",
        "body": "Astro emits pages and Pagefind builds search locally. Custom CSS and browser APIs avoid a frontend framework runtime."
      }
    ],
    "limitations": "The published collection is still small. Spanish translations are not yet authored, and search requires a production build.",
    "visual": "guide",
    "visualLabels": [
      "Mental model",
      "Trade-offs",
      "Field notes"
    ],
    "shots": [
      { "src": systemsGuideShot1, "alt": "Systems Field Guide article 'PostgreSQL vs MongoDB' in dark mode: databases, intermediate tag, summary, tags, an on-this-page outline and the start of the Overview section." },
      { "src": systemsGuideShot2, "alt": "Systems Field Guide diagram 'A pragmatic scaling sequence' comparing a PostgreSQL path and a MongoDB path joined by a measure step, followed by the Operational trade-offs section." }
    ]
  }
];
