/* Site-wide behaviour, bundled once and kept alive by the ClientRouter: theme, the guide popover and its agent
   cursor, the Agent view sheet, copy-email, and the view-transition choreography. Page scripts handle their own
   interactive parts on astro:page-load. Listeners are delegated on document, so they survive page swaps and are
   bound exactly once. */
import { navigate } from 'astro:transitions/client';
import { guideQuestions, type GuideQuestion } from '../data/guide';

const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => root.querySelector<T>(sel);
const $$ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => [...root.querySelectorAll<T>(sel)];
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const root = document.documentElement;

/* ---------------------------------------------------------------------------------------------------------------
   Theme
   --------------------------------------------------------------------------------------------------------------- */
const prefersDark = matchMedia('(prefers-color-scheme: dark)');
const isDark = () => (root.dataset.theme === 'system' ? prefersDark.matches : root.dataset.theme === 'dark');

function syncTheme() {
	const dark = isDark();
	for (const button of $$('[data-theme-toggle]')) {
		if (button.hasAttribute('aria-pressed')) button.setAttribute('aria-pressed', String(dark));
		else button.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
		const glyph = $('[data-theme-glyph]', button);
		if (glyph) glyph.textContent = dark ? '☀' : '☾';
	}
	document.dispatchEvent(new CustomEvent('portfolio:theme'));
}

document.addEventListener('click', (event) => {
	if (!(event.target as Element).closest('[data-theme-toggle]')) return;
	const next = isDark() ? 'light' : 'dark';
	root.dataset.theme = next;
	try {
		localStorage.setItem('portfolio-theme', next);
	} catch {}
	syncTheme();
});
prefersDark.addEventListener('change', syncTheme);
document.addEventListener('astro:page-load', syncTheme);

/* ---------------------------------------------------------------------------------------------------------------
   Copy email
   --------------------------------------------------------------------------------------------------------------- */
const copyTimers = new WeakMap<Element, ReturnType<typeof setTimeout>>();
async function copyText(button: HTMLElement, text: string, idle: string) {
	const label = $('[data-copy-label]', button) ?? button;
	clearTimeout(copyTimers.get(button));
	try {
		await navigator.clipboard.writeText(text);
		label.textContent = 'Copied';
		button.classList.add('copy-email-button--copied');
	} catch {
		label.textContent = 'Copy not allowed';
	}
	copyTimers.set(
		button,
		setTimeout(() => {
			label.textContent = idle;
			button.classList.remove('copy-email-button--copied');
		}, 2000),
	);
}
document.addEventListener('click', (event) => {
	const button = (event.target as Element).closest<HTMLElement>('[data-copy-email]');
	if (button) void copyText(button, button.dataset.copyEmail as string, 'Copy email');
});

/* ---------------------------------------------------------------------------------------------------------------
   Guide popover ("Ask the guide") and the agent cursor that flies to where it takes you
   --------------------------------------------------------------------------------------------------------------- */
let activeQuestion: GuideQuestion | null = null;
let guideOpener: HTMLElement | null = null;

const popover = () => $('#guide-popover') as HTMLElement;
const guideToggles = () => $$('[data-guide-toggle]');

function setGuideOpen(open: boolean, opener?: HTMLElement) {
	popover().hidden = !open;
	for (const toggle of guideToggles()) toggle.setAttribute('aria-expanded', String(open));
	if (open && opener) guideOpener = opener;
}
const guideIsOpen = () => !popover().hidden;

function selectQuestion(index: number) {
	const item = guideQuestions[index];
	if (!item) return;
	activeQuestion = item;
	for (const button of $$('[data-gq]', popover())) button.setAttribute('aria-pressed', String(Number(button.dataset.gq) === index));
	($('#gp-text') as HTMLElement).textContent = item.a;
	($('#gp-answer') as HTMLElement).hidden = false;
}

document.addEventListener('click', (event) => {
	const target = event.target as Element;
	const toggle = target.closest<HTMLElement>('[data-guide-toggle]');
	if (toggle) {
		setGuideOpen(!guideIsOpen(), toggle);
		return;
	}
	if (target.closest('#gp-close')) return setGuideOpen(false);
	const question = target.closest<HTMLElement>('[data-gq]');
	if (question) return selectQuestion(Number(question.dataset.gq));
	if (target.closest('#gp-go') && activeQuestion) void takeMeThere(activeQuestion);
});

const centerOf = (el: Element) => {
	const rect = el.getBoundingClientRect();
	return [rect.left + Math.min(rect.width / 2, 140), rect.top + Math.min(rect.height / 2, 60)];
};
const isVisible = (el: Element) => (el as HTMLElement).getClientRects().length > 0;

function cursor(label: string) {
	const el = document.createElement('div');
	el.className = 'agent-cursor';
	el.innerHTML = `<svg viewBox="0 0 16 20" aria-hidden="true"><path d="M1 1l13 10-6 1 3 7-3 1-3-7-4 4z"/></svg><span></span>`;
	($('span', el) as HTMLElement).textContent = label;
	document.body.append(el);
	return el;
}

async function fly(target: Element | null) {
	const from = guideOpener && isVisible(guideOpener) ? guideOpener : $('[data-guide-toggle]');
	if (reduced() || !target || !from || innerWidth < 900) return;
	const c = cursor('guide');
	const [x0, y0] = centerOf(from);
	const [x1, y1] = centerOf(target);
	await c.animate([{ transform: `translate(${x0}px,${y0}px)` }, { transform: `translate(${x1}px,${y1}px)` }], { duration: 650, easing: 'cubic-bezier(.3,.7,.2,1)', fill: 'forwards' }).finished;
	c.classList.add('click');
	target.classList.add('pressed');
	await new Promise((resolve) => setTimeout(resolve, 240));
	c.remove();
	target.classList.remove('pressed');
}

async function takeMeThere(item: GuideQuestion) {
	setGuideOpen(false);
	const samePath = location.pathname.replace(/\/$/, '') === item.path;
	const anchored = item.hash ? $(item.hash) : null;
	const link = $$<HTMLAnchorElement>(`a[href="${item.path}"]`).find(isVisible) ?? null;
	await fly(samePath ? (anchored ?? link) : link);
	const detail = { search: item.search ?? '', hash: item.hash ?? '' };
	if (samePath) {
		document.dispatchEvent(new CustomEvent('portfolio:params', { detail }));
		return;
	}
	await navigate(`${item.path}${detail.search}${detail.hash}`, { sourceElement: link ?? undefined });
}

/* ---------------------------------------------------------------------------------------------------------------
   Agent view: the same text as /llms.txt, fetched on first open
   --------------------------------------------------------------------------------------------------------------- */
let contextText: string | null = null;
let agentOpener: HTMLElement | null = null;
const curtain = () => $('#agent-curtain') as HTMLElement;

async function loadContext() {
	if (contextText !== null) return contextText;
	try {
		const response = await fetch('/llms.txt');
		if (response.ok) return (contextText = await response.text());
	} catch {}
	// A failed load is not cached, so the next open retries.
	return 'Could not load /llms.txt.';
}

async function setAgentView(open: boolean, opener?: HTMLElement) {
	curtain().hidden = !open;
	for (const toggle of $$('[data-agent-toggle]')) toggle.setAttribute('aria-pressed', String(open));
	if (open) {
		agentOpener = opener ?? agentOpener;
		setGuideOpen(false);
		($('#agent-copy') as HTMLElement).focus();
		const text = await loadContext();
		($('#agent-pre') as HTMLElement).textContent = text;
		($('#agent-meta') as HTMLElement).textContent = `${new Blob([text]).size.toLocaleString('en-US')} bytes · plain text`;
	} else {
		agentOpener?.focus();
	}
}

document.addEventListener('click', (event) => {
	const target = event.target as Element;
	const toggle = target.closest<HTMLElement>('[data-agent-toggle]');
	if (toggle) return void setAgentView(curtain().hidden, toggle);
	if (target.closest('#agent-close') || target === curtain()) return void setAgentView(false);
	if (target.closest('#agent-copy')) {
		const button = $('#agent-copy') as HTMLElement;
		void loadContext().then((text) => copyText(button, text, 'Copy plain text'));
	}
});

document.addEventListener('keydown', (event) => {
	if (event.key === 'Escape') {
		if (!curtain().hidden) void setAgentView(false);
		else if (guideIsOpen()) setGuideOpen(false);
		return;
	}
	if (event.key === 'Tab' && !curtain().hidden) {
		const focusable = $$<HTMLElement>('button, a[href], pre[tabindex]', curtain());
		const first = focusable[0];
		const last = focusable[focusable.length - 1];
		if (event.shiftKey && document.activeElement === first) {
			event.preventDefault();
			last.focus();
		} else if (!event.shiftKey && document.activeElement === last) {
			event.preventDefault();
			first.focus();
		}
		return;
	}
	const typing = /^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement as HTMLElement | null)?.tagName ?? '');
	if (event.key === '?' && !event.metaKey && !event.ctrlKey && !typing && curtain().hidden) {
		event.preventDefault();
		setGuideOpen(!guideIsOpen(), ($('[data-guide-toggle]') as HTMLElement | null) ?? undefined);
	}
});

/* ---------------------------------------------------------------------------------------------------------------
   View transitions (see AGENTS.md). Checked frame by frame:
   - root never animates; the page content (.stage, or .site-shell on home) fades out fast and fades in with an
     8px rise, so old and new headings never overlap;
   - exactly ONE surface that links the two pages gets `view-transition-name: morph`, on both sides, and only when
     the destination really has the matching element. Naming lists of cards would leave unmatched elements
     lingering on top of the new page;
   - the morph is a container transform (the group is the card; snapshots keep their pixel size), see shell.css.
   --------------------------------------------------------------------------------------------------------------- */
type Pair = { src: string; dst: string; ink?: boolean };

const trim = (path: string) => path.replace(/\/$/, '') || '/';

function pairFor(from: URL, to: URL): Pair | null {
	const f = trim(from.pathname);
	const t = trim(to.pathname);
	const caseSlug = (path: string) => path.match(/^\/projects\/([^/]+)$/)?.[1];
	const buildSlug = (path: string) => path.match(/^\/side-projects\/([^/]+)$/)?.[1];

	if (f === '/') {
		if (t === '/agents') return { src: '[data-mk="agents"]', dst: '[data-mk-panel="agents"]' };
		if (t === '/projects') return { src: '[data-mk="work"]', dst: '[data-mk-panel="work"]' };
		const slug = caseSlug(t);
		if (slug) return { src: `[data-mk="case-${slug}"]`, dst: `[data-mk-panel="case-${slug}"]` };
	}
	if (t === '/') {
		if (f === '/agents') return { src: '[data-mk-panel="agents"]', dst: '[data-mk="agents"]' };
		if (f === '/projects') return { src: '[data-mk-panel="work"]', dst: '[data-mk="work"]' };
		const slug = caseSlug(f);
		if (slug) return { src: `[data-mk-panel="case-${slug}"]`, dst: `[data-mk="case-${slug}"]` };
	}
	if (f === '/projects') {
		const slug = caseSlug(t);
		if (slug) return { src: '[data-mk-panel="work-job"]', dst: `[data-mk-panel="case-${slug}"]` };
	}
	if (t === '/projects') {
		const slug = caseSlug(f);
		if (slug) return { src: `[data-mk-panel="case-${slug}"]`, dst: '[data-mk-panel="work-job"]' };
	}
	if (f === '/side-projects') {
		const slug = buildSlug(t);
		if (slug) return { src: `[data-mk="build-${slug}"]`, dst: `[data-mk-panel="build-${slug}"]` };
	}
	if (t === '/side-projects') {
		const slug = buildSlug(f);
		if (slug) return { src: `[data-mk-panel="build-${slug}"]`, dst: `[data-mk="build-${slug}"]` };
	}
	return null;
}

function nameMorph(el: HTMLElement, ink?: boolean) {
	el.style.viewTransitionName = 'morph';
	el.style.setProperty('view-transition-class', ink ? 'ink' : '');
}
function clearMorph(scope: ParentNode = document) {
	for (const el of $$<HTMLElement>('[style*="view-transition-name"]', scope)) {
		el.style.viewTransitionName = '';
		el.style.removeProperty('view-transition-class');
	}
}

const scrollMemo = new Map<string, number>();
let lastNavigationType = 'push';
let focusBeforeSwap: HTMLElement | null = null;

document.addEventListener('astro:before-preparation', (event) => {
	const prep = event as Event & { from: URL; to: URL; navigationType: string; loader: () => Promise<void>; newDocument: Document };
	clearMorph();
	setGuideOpen(false);
	lastNavigationType = prep.navigationType;
	const stage = $('.stage');
	if (stage) scrollMemo.set(prep.from.pathname + prep.from.search, stage.scrollTop);
	if (reduced()) return;

	const pair = pairFor(prep.from, prep.to);
	if (!pair) return;
	const load = prep.loader;
	prep.loader = async () => {
		await load();
		const src = $(pair.src);
		const dst = prep.newDocument.querySelector<HTMLElement>(pair.dst);
		if (src && dst && isVisible(src)) {
			nameMorph(src, pair.ink);
			nameMorph(dst, pair.ink);
		}
	};
});

document.addEventListener('astro:before-swap', (event) => {
	const swap = event as Event & { viewTransition?: ViewTransition };
	const active = document.activeElement as HTMLElement | null;
	focusBeforeSwap = active?.closest('.rail') ? active : null;
	const clear = () => clearMorph();
	swap.viewTransition?.finished.then(clear, clear);
});

function syncNav() {
	const path = trim(location.pathname);
	for (const link of $$<HTMLAnchorElement>('.rail-nav a')) {
		const href = trim(new URL(link.href).pathname);
		const active = href !== '/' && (path === href || path.startsWith(`${href}/`));
		if (active) link.setAttribute('aria-current', 'page');
		else link.removeAttribute('aria-current');
	}
}

document.addEventListener('astro:after-swap', () => {
	syncNav();
	focusBeforeSwap?.focus({ preventScroll: true });
	focusBeforeSwap = null;
	const stage = $('.stage');
	if (stage) stage.scrollTop = lastNavigationType === 'traverse' ? (scrollMemo.get(location.pathname + location.search) ?? 0) : 0;
});
