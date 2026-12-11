/* The plan-bet -500 race as an SVG: two requests, the locks they take, and the ledger they end on. Used for the
   server-rendered first state and re-rendered by the page when a step is picked. */
import type { RaceStep } from '../data/ai-practice';

const esc = (value: string) => value.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] as string);

export function renderRaceSVG(step: RaceStep, index: number, animate: boolean): string {
	const locked = index >= 2;
	const guarded = index >= 3;
	const edge = step.bad ? 'var(--bad)' : 'var(--acc)';
	const mono = 'class="mono"';
	return `
<svg class="race-svg" viewBox="0 0 540 198" role="img" aria-label="Concurrency diagram for ${esc(step.label)}">
<defs>
<marker id="arr-acc" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,1 L7,4 L0,7 Z" fill="var(--acc)"/></marker>
<marker id="arr-bad" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,1 L7,4 L0,7 Z" fill="var(--bad)"/></marker>
</defs>
<rect x="8" y="24" width="118" height="36" rx="10" fill="var(--card)" stroke="var(--line-strong)"/>
<text x="67" y="40" text-anchor="middle" fill="var(--ink)" font-size="11.5" font-weight="600">Reset request</text>
<text x="67" y="53" text-anchor="middle" fill="var(--mute)" font-size="9.5" ${mono}>balance: 2,000</text>
<rect x="8" y="122" width="118" height="36" rx="10" fill="var(--card)" stroke="var(--line-strong)"/>
<text x="67" y="138" text-anchor="middle" fill="var(--ink)" font-size="11.5" font-weight="600">Stake request</text>
<text x="67" y="151" text-anchor="middle" fill="var(--mute)" font-size="9.5" ${mono}>debit: −1,500</text>
${
	!locked
		? `
<path d="M126 42 L220 42 L356 84" fill="none" stroke="var(--bad)" stroke-width="2.2" stroke-dasharray="5 4" marker-end="url(#arr-bad)"/>
<path d="M126 140 L220 140 L356 98" fill="none" stroke="var(--bad)" stroke-width="2.2" stroke-dasharray="5 4" marker-end="url(#arr-bad)"/>
<rect x="192" y="24" width="96" height="36" rx="9" fill="var(--deep)"/>
<rect x="192" y="24" width="96" height="36" rx="9" fill="var(--bad-wash)" stroke="var(--bad)"/>
<text x="240" y="46" text-anchor="middle" fill="var(--bad)" font-size="11" font-weight="600" ${mono}>Lock A</text>
<rect x="192" y="122" width="96" height="36" rx="9" fill="var(--deep)"/>
<rect x="192" y="122" width="96" height="36" rx="9" fill="var(--bad-wash)" stroke="var(--bad)"/>
<text x="240" y="144" text-anchor="middle" fill="var(--bad)" font-size="11" font-weight="600" ${mono}>Lock B</text>
<text x="322" y="95" text-anchor="middle" fill="var(--bad)" font-size="10.5" font-weight="700" ${mono}>COLLIDE</text>
${
	animate
		? `<circle r="6" fill="var(--bad)"><animateMotion dur="1.3s" repeatCount="1" fill="freeze" path="M126,42 L240,42 L364,86"/></circle>
<circle r="6" fill="var(--bad)"><animateMotion dur="1.3s" repeatCount="1" fill="freeze" path="M126,140 L240,140 L364,96"/></circle>`
		: '<circle cx="348" cy="82" r="6" fill="var(--bad)"/><circle cx="348" cy="100" r="6" fill="var(--bad)"/>'
}`
		: `
<path d="M126 42 C175 42, 180 91, 212 91 L356 91" fill="none" stroke="var(--acc)" stroke-width="2.2" marker-end="url(#arr-acc)"/>
<path d="M126 140 C175 140, 180 91, 212 91" fill="none" stroke="var(--acc)" stroke-width="2.2"/>
<rect x="206" y="65" width="126" height="52" rx="12" fill="var(--deep)"/>
<rect x="206" y="65" width="126" height="52" rx="12" fill="var(--wash)" stroke="var(--acc)" stroke-width="1.8"/>
<text x="269" y="87" text-anchor="middle" fill="var(--ink)" font-size="11.5" font-weight="600">1 Balance Lock</text>
<text x="269" y="103" text-anchor="middle" fill="var(--acc)" font-size="9.5" font-weight="600" ${mono}>idempotent</text>
${
	animate
		? `<circle r="5.5" fill="var(--acc)"><animateMotion dur="1.0s" repeatCount="1" fill="freeze" path="M126,42 C175,42 180,91 212,91 L356,91"/></circle>
<circle r="5.5" fill="var(--acc)" opacity="0"><set attributeName="opacity" to="0.88" begin="0.65s"/><animateMotion begin="0.65s" dur="1.0s" repeatCount="1" fill="freeze" path="M126,140 C175,140 180,91 212,91 L356,91"/></circle>`
		: '<circle cx="350" cy="91" r="5.5" fill="var(--acc)"/><circle cx="222" cy="91" r="5.5" fill="var(--acc)" opacity="0.8"/>'
}`
}
<rect x="366" y="54" width="162" height="74" rx="14" fill="var(--card)" stroke="${edge}" stroke-width="2"/>
<text x="447" y="77" text-anchor="middle" fill="var(--mute)" font-size="10" font-weight="600" ${mono}>CREDIT LEDGER</text>
<text x="447" y="103" text-anchor="middle" fill="${edge}" font-size="22" font-weight="700" ${mono}>${esc(step.endBalance)}</text>
<text x="447" y="119" text-anchor="middle" fill="var(--mute)" font-size="9.5">${step.bad ? 'committed negative' : 'valid balance'}</text>
${
	guarded
		? `<rect x="366" y="142" width="162" height="32" rx="9" fill="var(--wash)" stroke="var(--acc)" stroke-width="1.8"/>
<text x="447" y="162" text-anchor="middle" fill="var(--acc)" font-size="10.5" font-weight="700" ${mono}>DB TRIGGER: &gt;= 0</text>`
		: `<rect x="366" y="142" width="162" height="32" rx="9" fill="none" stroke="var(--line-strong)" stroke-dasharray="4 4"/>
<text x="447" y="162" text-anchor="middle" fill="var(--mute)" font-size="10" ${mono}>no DB floor yet</text>`
}
</svg>`;
}
