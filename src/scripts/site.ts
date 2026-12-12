/* Site-wide behaviour, bundled once and kept alive by the ClientRouter: theme, the guide popover and its agent
   cursor, the Agent view sheet, copy-email, Esc up-level navigation, and the one-app view-transition choreography.
   Page scripts handle their own interactive parts on astro:page-load with duplicate-binding guards. */
import { navigate } from 'astro:transitions/client';
import { guideQuestions, type GuideQuestion } from '../data/guide';

declare global {
	interface Window {
		__vtFinished?: Promise<unknown>;
	}
}

const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => root.querySelector<T>(sel);
const $$ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => [...root.querySelectorAll<T>(sel)];
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
/* Same breakpoint as the CSS: in em, so a larger default font size falls back to the scrolling layout. */
const appMode = () => matchMedia('(min-width: 60em) and (min-height: 35em)').matches;
const root = document.documentElement;
const trim = (path: string) => path.replace(/\/$/, '') || '/';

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
   Guide popover ("Ask the guide") positioned inside .app-frame next to its trigger + flying agent cursor
   --------------------------------------------------------------------------------------------------------------- */
let activeQuestion: GuideQuestion | null = null;
let guideOpener: HTMLElement | null = null;

const popover = () => $('#guide-popover') as HTMLElement;
const guideToggles = () => $$('[data-guide-toggle]');
const isVisible = (el: Element) => (el as HTMLElement).getClientRects().length > 0;

function positionGuide() {
	const pop = popover();
	if (pop.hidden) return;
	if (!appMode()) {
		pop.style.left = '';
		pop.style.top = '';
		pop.style.bottom = '';
		return;
	}
	const frame = $('.app-frame');
	const opener = guideOpener && isVisible(guideOpener) ? guideOpener : $('[data-guide-toggle]');
	if (!frame || !opener) return;
	const fr = frame.getBoundingClientRect();
	const or = opener.getBoundingClientRect();
	const pw = pop.offsetWidth || 380;
	const ph = pop.offsetHeight || 220;
	const pad = 12;

	if (opener.closest('.dock')) {
		const dock = opener.closest('.dock')!.getBoundingClientRect();
		const left = Math.min(fr.right - pw - pad, dock.right + 10);
		pop.style.left = `${Math.max(fr.left + pad, Math.round(left))}px`;
		pop.style.top = 'auto';
		pop.style.bottom = `${Math.max(pad, Math.round(innerHeight - fr.bottom + pad))}px`;
	} else {
		const idealLeft = or.right - pw;
		const left = Math.max(fr.left + pad, Math.min(fr.right - pw - pad, idealLeft));
		const idealTop = or.bottom + 8;
		const top = Math.max(fr.top + pad, Math.min(fr.bottom - ph - pad, idealTop));
		pop.style.left = `${Math.round(left)}px`;
		pop.style.top = `${Math.round(top)}px`;
		pop.style.bottom = 'auto';
	}
}

function setGuideOpen(open: boolean, opener?: HTMLElement) {
	const pop = popover();
	pop.hidden = !open;
	for (const toggle of guideToggles()) toggle.setAttribute('aria-expanded', String(open));
	if (open) {
		if (opener) guideOpener = opener;
		positionGuide();
	}
}
const guideIsOpen = () => !popover().hidden;

function selectQuestion(index: number) {
	const item = guideQuestions[index];
	if (!item) return;
	activeQuestion = item;
	for (const button of $$('[data-gq]', popover())) {
		button.setAttribute('aria-pressed', String(Number(button.dataset.gq) === index));
	}
	($('#gp-text') as HTMLElement).textContent = item.a;
	($('#gp-answer') as HTMLElement).hidden = false;
	positionGuide();
}

window.addEventListener('resize', positionGuide);

document.addEventListener('click', (event) => {
	const target = event.target as Element;
	const toggle = target.closest<HTMLElement>('[data-guide-toggle]');
	if (toggle) {
		setGuideOpen(!guideIsOpen(), toggle);
		return;
	}
	if (target.closest('#gp-close')) {
		setGuideOpen(false);
		guideOpener?.focus();
		return;
	}
	const question = target.closest<HTMLElement>('[data-gq]');
	if (question) return selectQuestion(Number(question.dataset.gq));
	if (target.closest('#gp-go') && activeQuestion) void takeMeThere(activeQuestion);
});

const centerOf = (el: Element) => {
	const rect = el.getBoundingClientRect();
	return [rect.left + Math.min(rect.width / 2, 140), rect.top + Math.min(rect.height / 2, 60)];
};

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
	if (reduced() || !target || !from || !appMode()) return;
	const c = cursor('guide');
	const [x0, y0] = centerOf(from);
	const [x1, y1] = centerOf(target);
	await c.animate(
		[{ transform: `translate(${x0}px,${y0}px)` }, { transform: `translate(${x1}px,${y1}px)` }],
		{ duration: 600, easing: 'cubic-bezier(.3,.7,.2,1)', fill: 'forwards' },
	).finished;
	c.classList.add('click');
	target.classList.add('pressed');
	await new Promise((resolve) => setTimeout(resolve, 220));
	c.remove();
	target.classList.remove('pressed');
}

async function takeMeThere(item: GuideQuestion) {
	setGuideOpen(false);
	const samePath = trim(location.pathname) === item.path;
	const anchored = item.hash ? $(item.hash) : null;
	const link = $$<HTMLAnchorElement>('a[href^="/"]').find((a) => trim(a.pathname) === item.path && isVisible(a)) ?? null;
	await fly(samePath ? (anchored ?? link) : link);
	const detail = { search: item.search ?? '', hash: item.hash ?? '' };
	if (samePath) {
		document.dispatchEvent(new CustomEvent('portfolio:params', { detail }));
		return;
	}
	await navigate(`${item.path}/${detail.search}${detail.hash}`, { sourceElement: link ?? undefined });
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

/* ---------------------------------------------------------------------------------------------------------------
   Keyboard shortcuts: ? opens guide; Esc closes overlays first, then goes up one level (detail -> index -> home)
   --------------------------------------------------------------------------------------------------------------- */
function parentRouteFor(pathname: string): string | null {
	const p = trim(pathname);
	if (p === '/') return null;
	const caseMatch = p.match(/^\/projects\/([^/]+)$/);
	if (caseMatch) return `/projects/?project=${caseMatch[1]}`;
	if (/^\/side-projects\/[^/]+$/.test(p)) return '/side-projects/';
	return '/';
}

document.addEventListener('keydown', (event) => {
	const typing = /^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement as HTMLElement | null)?.tagName ?? '');

	if (event.key === 'Escape') {
		if (!curtain().hidden) {
			void setAgentView(false);
			return;
		}
		if (guideIsOpen()) {
			setGuideOpen(false);
			guideOpener?.focus();
			return;
		}
		if (!typing) {
			const parent = parentRouteFor(location.pathname);
			if (parent) {
				event.preventDefault();
				void navigate(parent);
			}
		}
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

	if (event.key === '?' && !event.metaKey && !event.ctrlKey && !typing && curtain().hidden) {
		event.preventDefault();
		setGuideOpen(!guideIsOpen(), ($('[data-guide-toggle]') as HTMLElement | null) ?? undefined);
	}
});

/* ---------------------------------------------------------------------------------------------------------------
   One-app view transitions:
   - .app-frame bezel never moves, resizes or fades.
   - Home <-> View: exactly two spatial morphs (clicked tile <-> .stage-panel, portrait <img> <-> dock avatar).
     Other home tiles fade fast (<=80ms); dock fades/slides gently after.
   - View <-> View: dock and .stage-panel hold still; nav-pill slides; panel-head & panel-body cross-fade.
   - Drill-down / drill-up inside Work or Builds: .stage-panel holds still while the single card morphs.
   - All names assigned at click time in astro:before-preparation only when both ends exist and are visible.
   --------------------------------------------------------------------------------------------------------------- */
type Pair = { src: string; dst: string; fallbackSrc?: string; fallbackDst?: string };

const caseSlug = (path: string) => path.match(/^\/projects\/([^/]+)$/)?.[1];
const buildSlug = (path: string) => path.match(/^\/side-projects\/([^/]+)$/)?.[1];

function homeTileSelector(path: string): { sel: string; fallback?: string } | null {
	if (path === '/agents') return { sel: '[data-mk="agents"]' };
	if (path === '/projects') return { sel: '[data-mk="work"]' };
	if (path === '/side-projects') return { sel: '[data-mk="builds"]' };
	if (path === '/skills') return { sel: '[data-mk="skills"]' };
	const c = caseSlug(path);
	if (c) return { sel: `[data-mk="case-${c}"]`, fallback: '[data-mk="work"]' };
	const b = buildSlug(path);
	if (b) return { sel: '[data-mk="builds"]' };
	return null;
}

function pairFor(from: URL, to: URL): Pair | null {
	const f = trim(from.pathname);
	const t = trim(to.pathname);

	if (f === '/' && t !== '/') {
		const tile = homeTileSelector(t);
		if (tile) return { src: tile.sel, fallbackSrc: tile.fallback, dst: '.stage-panel' };
	}
	if (t === '/' && f !== '/') {
		const tile = homeTileSelector(f);
		if (tile) return { src: '.stage-panel', dst: tile.sel, fallbackDst: tile.fallback };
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

function isInView(el: HTMLElement): boolean {
	if (!isVisible(el)) return false;
	const rect = el.getBoundingClientRect();
	if (rect.width < 4 || rect.height < 4) return false;
	if (rect.bottom < 10 || rect.top > innerHeight - 10) return false;
	const panelBody = el.closest('#panel-body');
	if (panelBody) {
		const pr = panelBody.getBoundingClientRect();
		if (rect.bottom < pr.top + 20 || rect.top > pr.bottom - 20) return false;
	}
	return true;
}

function setVTN(el: HTMLElement | null | undefined, name: string) {
	if (el) el.style.viewTransitionName = name;
}

function clearDynamicVTN(scope: ParentNode = document) {
	for (const el of $$<HTMLElement>('[style*="view-transition-name"]', scope)) {
		el.style.viewTransitionName = '';
	}
}

const scrollMemo = new Map<string, number>();
let lastNavigationType = 'push';
let focusBeforeSwap: HTMLElement | null = null;

document.addEventListener('astro:before-preparation', (event) => {
	const prep = event as Event & {
		from: URL;
		to: URL;
		navigationType: string;
		loader: () => Promise<void>;
		newDocument: Document;
	};
	clearDynamicVTN();
	setGuideOpen(false);
	if ($('#agent-curtain')?.hidden === false) void setAgentView(false);
	lastNavigationType = prep.navigationType;

	const body = $('#panel-body');
	if (body) scrollMemo.set(prep.from.pathname + prep.from.search, body.scrollTop);
	if (reduced()) return;

	const f = trim(prep.from.pathname);
	const t = trim(prep.to.pathname);
	const isHomeSwap = (f === '/') !== (t === '/');
	const isViewToView = f !== '/' && t !== '/';
	const pair = pairFor(prep.from, prep.to);

	const load = prep.loader;
	prep.loader = async () => {
		await load();
		const nextDoc = prep.newDocument;

		if (isHomeSwap) {
			// Two spatial morphs: clicked tile <-> stage-panel, and portrait <img> <-> dock avatar.
			if (pair) {
				const src = $(pair.src) ?? (pair.fallbackSrc ? $(pair.fallbackSrc) : null);
				const dst = nextDoc.querySelector<HTMLElement>(pair.dst) ?? (pair.fallbackDst ? nextDoc.querySelector<HTMLElement>(pair.fallbackDst) : null);
				if (src && dst && isInView(src)) {
					setVTN(src, 'morph');
					setVTN(dst, 'morph');
				}
			}
			const srcAvatar = $('[data-avatar]');
			const dstAvatar = nextDoc.querySelector<HTMLElement>('[data-avatar]');
			if (srcAvatar && dstAvatar && isInView(srcAvatar)) {
				setVTN(srcAvatar, 'avatar');
				setVTN(dstAvatar, 'avatar');
			}
			return;
		}

		if (isViewToView) {
			// Dock and stage-panel hold still; head and body cross-fade cleanly.
			setVTN($<HTMLElement>('.stage-panel'), 'stage-panel');
			setVTN(nextDoc.querySelector<HTMLElement>('.stage-panel'), 'stage-panel');
			setVTN($<HTMLElement>('.panel-head'), 'panel-head');
			setVTN(nextDoc.querySelector<HTMLElement>('.panel-head'), 'panel-head');
			setVTN($<HTMLElement>('#panel-body'), 'panel-body');
			setVTN(nextDoc.querySelector<HTMLElement>('#panel-body'), 'panel-body');

			// Optional single drill-down/up card morph inside the still stage-panel.
			if (pair) {
				const src = $(pair.src);
				const dst = nextDoc.querySelector<HTMLElement>(pair.dst);
				if (src && dst && isInView(src)) {
					setVTN(src, 'morph');
					setVTN(dst, 'morph');
				}
			}
		}
	};
});

document.addEventListener('astro:before-swap', (event) => {
	const swap = event as Event & { viewTransition?: ViewTransition };
	const active = document.activeElement as HTMLElement | null;
	focusBeforeSwap = active?.closest('.dock') ? active : null;
	const clear = () => clearDynamicVTN();
	if (swap.viewTransition) {
		window.__vtFinished = swap.viewTransition.finished.then(clear, clear);
	} else {
		window.__vtFinished = Promise.resolve();
		clear();
	}
});

function syncNav() {
	const path = trim(location.pathname);
	for (const link of $$<HTMLAnchorElement>('.dock-nav a')) {
		const href = trim(new URL(link.href).pathname);
		const active = href !== '/' && (path === href || path.startsWith(`${href}/`));
		if (active) link.setAttribute('aria-current', 'page');
		else link.removeAttribute('aria-current');
	}
}

document.addEventListener('astro:after-swap', () => {
	syncNav();
	const stayedInDock = focusBeforeSwap && isVisible(focusBeforeSwap);
	if (stayedInDock) {
		focusBeforeSwap!.focus({ preventScroll: true });
	} else {
		$('#stage')?.focus({ preventScroll: true });
	}
	focusBeforeSwap = null;

	const body = $('#panel-body');
	if (body) {
		body.scrollTop = lastNavigationType === 'traverse' ? (scrollMemo.get(location.pathname + location.search) ?? 0) : 0;
	}
});

/* ---------------------------------------------------------------------------------------------------------------
   Warm-up: Astro prefetches the page behind each visible link. Once the current view is idle, also fetch the
   first pictures and the page script of those views, so the first click opens with its content already there.
   --------------------------------------------------------------------------------------------------------------- */
const warmed = new Set<string>();

function warmLinkedViews() {
	const connection = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
	if (!appMode() || connection?.saveData || /2g/.test(connection?.effectiveType ?? '')) return;
	const paths = new Set($$<HTMLAnchorElement>('a[href^="/"]').filter(isVisible).map((a) => a.pathname));
	for (const path of paths) {
		if (warmed.has(path) || path === location.pathname || path.includes('.')) continue;
		warmed.add(path);
		fetch(path, { cache: 'force-cache' })
			.then((response) => (response.ok ? response.text() : ''))
			.then((html) => {
				const doc = new DOMParser().parseFromString(html, 'text/html');
				for (const source of [...doc.querySelectorAll('img')].slice(0, 8)) {
					const img = new Image();
					img.sizes = source.sizes;
					img.srcset = source.srcset;
					img.src = source.getAttribute('src') ?? '';
				}
				for (const script of doc.querySelectorAll('script[type="module"][src]')) {
					const link = document.createElement('link');
					link.rel = 'modulepreload';
					link.href = script.getAttribute('src')!;
					document.head.append(link);
				}
			})
			.catch(() => {});
	}
}

document.addEventListener('astro:page-load', () => {
	setTimeout(() => (window.requestIdleCallback ?? setTimeout)(warmLinkedViews), 900);
});
