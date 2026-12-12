/* Worktree Loom: a canvas diagram of briefs branching into parallel git worktrees, passing a 0.1 s guardrail gate,
   a two-family review and then main. Bugs can be injected; with guardrails off they leak into main. Ported from the
   approved prototype. The loop stops in destroy(), which the page calls before leaving. */
import { caughtBugs, type CaughtBug } from '../data/ai-practice';

export type LoomTelemetry = { caught: number; merged: number; leaked: number };
export type LoomBugEvent = { caught: boolean; bug: CaughtBug };
export type LoomOptions = {
	guardrailsOn?: boolean;
	activeStage?: string;
	onTelemetry?: (t: LoomTelemetry) => void;
	onBugEvent?: (e: LoomBugEvent) => void;
	ready?: Promise<unknown>;
};

type Packet = {
	lane: number;
	t: number;
	speed: number;
	bad: boolean;
	label?: string;
	bug?: CaughtBug | null;
	state: 'move' | 'deflected';
	bounceT?: number;
};
type Ripple = { x: number; y: number; r: number; alpha: number; bad: boolean };

const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export class WorktreeLoom {
	private ctx: CanvasRenderingContext2D;
	private guardrailsOn: boolean;
	private activeStage: string;
	private onTelemetry: (t: LoomTelemetry) => void;
	private onBugEvent: (e: LoomBugEvent) => void;
	private packets: Packet[] = [];
	private ripples: Ripple[] = [];
	private caughtCount = 0;
	private mergedCount = 0;
	private leakedCount = 0;
	private raf = 0;
	private lastTime = 0;
	private spawnAcc = 0;
	private running = true;
	private ro: ResizeObserver;
	private w = 0;
	private h = 0;

	constructor(private canvas: HTMLCanvasElement, opts: LoomOptions = {}) {
		this.ctx = canvas.getContext('2d') as CanvasRenderingContext2D;
		this.guardrailsOn = opts.guardrailsOn !== false;
		this.activeStage = opts.activeStage ?? 'guard';
		this.onTelemetry = opts.onTelemetry ?? (() => {});
		this.onBugEvent = opts.onBugEvent ?? (() => {});
		this.seedPackets();
		this.ro = new ResizeObserver(() => this.resize());
		this.ro.observe(canvas.parentElement as HTMLElement);
		this.resize();
		if (!reducedMotion()) {
			const start = () => {
				if (!this.running) return;
				this.lastTime = performance.now();
				const loop = (now: number) => {
					if (!this.running) return;
					const dt = Math.min(0.05, (now - this.lastTime) / 1000);
					this.lastTime = now;
					this.update(dt);
					this.draw();
					this.raf = requestAnimationFrame(loop);
				};
				this.raf = requestAnimationFrame(loop);
			};
			if (opts.ready) opts.ready.then(start, start);
			else start();
		}
	}

	destroy() {
		this.running = false;
		if (this.raf) cancelAnimationFrame(this.raf);
		this.ro.disconnect();
	}

	redraw() {
		if (reducedMotion()) this.draw();
	}

	private resize() {
		const rect = (this.canvas.parentElement as HTMLElement).getBoundingClientRect();
		this.w = Math.max(260, Math.floor(rect.width));
		this.h = Math.max(170, Math.floor(rect.height));
		const dpr = Math.min(2, window.devicePixelRatio || 1);
		this.canvas.width = Math.floor(this.w * dpr);
		this.canvas.height = Math.floor(this.h * dpr);
		this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
		this.draw();
	}

	private palette() {
		const root = document.documentElement;
		const isDark = root.dataset.theme === 'dark' || (root.dataset.theme !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches);
		return {
			isDark,
			card: isDark ? '#161618' : '#e2e4de',
			ink: isDark ? '#f3f3f4' : '#20231f',
			mute: isDark ? '#8b8b91' : '#596159',
			line: isDark ? 'rgba(255,255,255,0.12)' : 'rgba(32,35,31,0.15)',
			acc: isDark ? '#8ed18e' : '#527a56',
			accWash: isDark ? 'rgba(142,209,142,0.14)' : 'rgba(82,122,86,0.14)',
			bad: isDark ? '#ff7b66' : '#b44937',
			warn: isDark ? '#e5b665' : '#946b29',
		};
	}

	private geometry() {
		const { w, h } = this;
		const compact = h < 220;
		const topPad = compact ? 24 : 34;
		const botPad = compact ? 22 : 30;
		const usableH = h - topPad - botPad;
		const midY = topPad + usableH * 0.48;
		const spread = Math.min(usableH * 0.36, 74);
		return {
			xBrief: w * 0.08,
			xForeman: w * 0.24,
			xGate: w * 0.61,
			xReview: w * 0.8,
			xMain: w * 0.93,
			midY,
			lanesY: [midY - spread, midY, midY + spread],
			inboxY: h - (compact ? 14 : 22),
		};
	}

	private pointOnTrack(lane: number, t: number) {
		const g = this.geometry();
		const yL = g.lanesY[lane];
		const yM = g.midY;
		if (t <= 0.2) {
			const u = t / 0.2;
			return { x: g.xBrief + (g.xForeman - g.xBrief) * u, y: yM };
		}
		if (t <= 0.44) {
			const u = (t - 0.2) / 0.24;
			const s = u * u * (3 - 2 * u);
			return { x: g.xForeman + (g.xGate - g.xForeman) * (u * 0.55), y: yM + (yL - yM) * s };
		}
		if (t <= 0.72) {
			const u = (t - 0.44) / 0.28;
			const x0 = g.xForeman + (g.xGate - g.xForeman) * 0.55;
			const x1 = g.xGate + (g.xReview - g.xGate) * 0.35;
			return { x: x0 + (x1 - x0) * u, y: yL };
		}
		if (t <= 0.88) {
			const u = (t - 0.72) / 0.16;
			const s = u * u * (3 - 2 * u);
			const x0 = g.xGate + (g.xReview - g.xGate) * 0.35;
			return { x: x0 + (g.xReview - x0) * u, y: yL + (yM - yL) * s };
		}
		const u = Math.min(1, (t - 0.88) / 0.12);
		return { x: g.xReview + (g.xMain - g.xReview) * u, y: yM };
	}

	private seedPackets() {
		this.packets = [
			{ lane: 0, t: 0.3, speed: 0.19, bad: false, state: 'move' },
			{ lane: 1, t: 0.52, speed: 0.18, bad: true, label: 'lease race', state: 'move' },
			{ lane: 2, t: 0.78, speed: 0.2, bad: false, state: 'move' },
			{ lane: 0, t: 0.86, speed: 0.18, bad: false, state: 'move' },
			{ lane: 1, t: 0.12, speed: 0.19, bad: false, state: 'move' },
		];
	}

	private emit() {
		this.onTelemetry({ caught: this.caughtCount, merged: this.mergedCount, leaked: this.leakedCount });
	}

	injectBug(bug?: CaughtBug) {
		const p: Packet = {
			lane: bug ? bug.lane : Math.floor(Math.random() * 3),
			t: 0.2,
			speed: 0.25,
			bad: true,
			bug: bug ?? null,
			label: bug ? bug.short : 'fault',
			state: 'move',
			bounceT: 0,
		};
		this.packets.push(p);
		if (reducedMotion()) {
			p.t = this.guardrailsOn ? 0.61 : 0.93;
			if (this.guardrailsOn) {
				this.caughtCount++;
				p.state = 'deflected';
				p.bounceT = 0.45;
				if (bug) this.onBugEvent({ caught: true, bug });
			} else {
				this.leakedCount++;
				if (bug) this.onBugEvent({ caught: false, bug });
			}
			this.emit();
			this.draw();
		}
	}

	setGuardrails(on: boolean) {
		this.guardrailsOn = on;
		if (reducedMotion()) this.draw();
	}

	setStage(stage: string) {
		this.activeStage = stage;
		if (reducedMotion()) this.draw();
	}

	private update(dt: number) {
		this.spawnAcc += dt;
		if (this.spawnAcc > 1.05 && this.packets.length < 10) {
			this.spawnAcc = 0;
			const bad = Math.random() < 0.27;
			this.packets.push({
				lane: Math.floor(Math.random() * 3),
				t: 0,
				speed: 0.16 + Math.random() * 0.06,
				bad,
				label: bad ? caughtBugs[Math.floor(Math.random() * caughtBugs.length)].short : '',
				state: 'move',
				bounceT: 0,
			});
		}

		const g = this.geometry();
		const gateT = 0.625;
		for (let i = this.packets.length - 1; i >= 0; i--) {
			const p = this.packets[i];
			if (p.state === 'move') {
				const prevT = p.t;
				p.t += p.speed * dt;
				if (p.bad && this.guardrailsOn && prevT < gateT && p.t >= gateT) {
					p.state = 'deflected';
					p.t = gateT;
					p.bounceT = 0;
					this.caughtCount++;
					this.ripples.push({ x: g.xGate, y: g.lanesY[p.lane], r: 4, alpha: 1, bad: true });
					this.emit();
					if (p.bug) this.onBugEvent({ caught: true, bug: p.bug });
				} else if (p.t >= 1) {
					if (p.bad) {
						this.leakedCount++;
						this.ripples.push({ x: g.xMain, y: g.midY, r: 5, alpha: 1, bad: true });
						if (p.bug) this.onBugEvent({ caught: false, bug: p.bug });
					} else {
						this.mergedCount++;
						this.ripples.push({ x: g.xMain, y: g.midY, r: 4, alpha: 0.85, bad: false });
					}
					this.emit();
					this.packets.splice(i, 1);
				}
			} else {
				p.bounceT = (p.bounceT ?? 0) + dt * 1.15;
				if (p.bounceT >= 1) this.packets.splice(i, 1);
			}
		}
		for (let i = this.ripples.length - 1; i >= 0; i--) {
			const r = this.ripples[i];
			r.r += dt * 42;
			r.alpha -= dt * 1.6;
			if (r.alpha <= 0) this.ripples.splice(i, 1);
		}
	}

	private draw() {
		const ctx = this.ctx;
		const pal = this.palette();
		const g = this.geometry();
		const { w, h } = this;
		const mono = (size: number, weight = 500) => `${weight} ${size}px "JetBrains Mono Variable", "JetBrains Mono", ui-monospace, monospace`;
		const sans = (size: number, weight = 600) => `${weight} ${size}px "Inter Variable", Inter, ui-sans-serif, system-ui, sans-serif`;

		ctx.clearRect(0, 0, w, h);
		ctx.fillStyle = pal.line;
		for (let x = 14; x < w; x += 22) for (let y = 14; y < h; y += 22) ctx.fillRect(x, y, 1, 1);

		const zones: Record<string, [number, number]> = {
			brief: [0, g.xForeman - 14],
			route: [g.xForeman - 14, (g.xForeman + g.xGate) * 0.45],
			build: [(g.xForeman + g.xGate) * 0.45, g.xGate - 16],
			guard: [g.xGate - 16, g.xGate + 38],
			review: [g.xReview - 30, w],
		};
		const zone = zones[this.activeStage];
		if (zone) {
			ctx.fillStyle = pal.accWash;
			ctx.fillRect(zone[0], 0, zone[1] - zone[0], h);
		}

		const narrow = w < 520;
		const laneNames = narrow ? ['explore', 'build', 'optimize'] : ['worktree/explore', 'worktree/build', 'worktree/optimize'];
		for (let lane = 0; lane < 3; lane++) {
			ctx.beginPath();
			for (let i = 0; i <= 48; i++) {
				const pt = this.pointOnTrack(lane, i / 48);
				if (i === 0) ctx.moveTo(pt.x, pt.y);
				else ctx.lineTo(pt.x, pt.y);
			}
			ctx.strokeStyle = lane === 1 ? (pal.isDark ? 'rgba(255,255,255,0.2)' : 'rgba(32,35,31,0.22)') : pal.line;
			ctx.lineWidth = lane === 1 ? 2.2 : 1.7;
			ctx.stroke();
			ctx.font = mono(10.5);
			ctx.fillStyle = pal.mute;
			ctx.textAlign = 'center';
			ctx.fillText(laneNames[lane], (g.xForeman + g.xGate) * 0.52, g.lanesY[lane] - 9);
		}

		ctx.beginPath();
		ctx.setLineDash([3, 4]);
		ctx.moveTo(g.xReview, g.midY + 11);
		ctx.lineTo(g.xReview, g.inboxY - 7);
		ctx.strokeStyle = pal.warn;
		ctx.lineWidth = 1.4;
		ctx.stroke();
		ctx.setLineDash([]);
		ctx.font = mono(10, 600);
		ctx.fillStyle = pal.warn;
		ctx.textAlign = 'center';
		ctx.fillText('human inbox', g.xReview, g.inboxY + 4);

		ctx.save();
		if (this.guardrailsOn) {
			const grad = ctx.createLinearGradient(g.xGate, 18, g.xGate, h - 18);
			grad.addColorStop(0, 'transparent');
			grad.addColorStop(0.18, pal.acc);
			grad.addColorStop(0.82, pal.acc);
			grad.addColorStop(1, 'transparent');
			ctx.strokeStyle = grad;
			ctx.lineWidth = 3;
			ctx.beginPath();
			ctx.moveTo(g.xGate, 18);
			ctx.lineTo(g.xGate, h - 18);
			ctx.stroke();
			ctx.fillStyle = pal.accWash;
			ctx.fillRect(g.xGate - 8, 22, 16, h - 44);
		} else {
			ctx.setLineDash([4, 5]);
			ctx.strokeStyle = pal.bad;
			ctx.lineWidth = 1.8;
			ctx.beginPath();
			ctx.moveTo(g.xGate, 22);
			ctx.lineTo(g.xGate, h - 22);
			ctx.stroke();
		}
		ctx.restore();

		ctx.font = mono(10.5, 600);
		ctx.fillStyle = this.guardrailsOn ? pal.acc : pal.bad;
		ctx.textAlign = 'center';
		ctx.fillText(this.guardrailsOn ? '0.1s GUARDRAILS' : 'GUARDRAILS OFF', g.xGate, 15);

		const drawNode = (x: number, y: number, r: number, label: string, sub: string, color: string, ring: boolean) => {
			ctx.beginPath();
			ctx.arc(x, y, r, 0, Math.PI * 2);
			ctx.fillStyle = pal.card;
			ctx.fill();
			ctx.lineWidth = 2;
			ctx.strokeStyle = color;
			ctx.stroke();
			if (ring) {
				ctx.beginPath();
				ctx.arc(x, y, r + 4.5, 0, Math.PI * 2);
				ctx.lineWidth = 1.1;
				ctx.setLineDash([3, 3]);
				ctx.strokeStyle = color;
				ctx.stroke();
				ctx.setLineDash([]);
			}
			ctx.font = sans(narrow ? 10 : 11);
			ctx.fillStyle = pal.ink;
			ctx.textAlign = 'center';
			ctx.fillText(label, x, y - r - 8);
			if (sub && !narrow) {
				ctx.font = mono(9.5);
				ctx.fillStyle = pal.mute;
				// The human-inbox line drops straight down from the ringed node, so its caption sits to the left of it.
				if (ring) ctx.textAlign = 'right';
				ctx.fillText(sub, ring ? x - 6 : x, y + r + 13);
				ctx.textAlign = 'center';
			}
		};
		const leaked = !this.guardrailsOn && this.leakedCount > 0;
		drawNode(g.xBrief, g.midY, 7, 'Brief', 'goal + retry', pal.mute, false);
		drawNode(g.xForeman, g.midY, 9, 'Foreman', 'fact-os', pal.acc, false);
		drawNode(g.xReview, g.midY, 9, 'Review', '2 families', pal.acc, true);
		drawNode(g.xMain, g.midY, 8.5, 'main', leaked ? 'fault leaked' : 'clean', leaked ? pal.bad : pal.acc, false);

		for (const r of this.ripples) {
			ctx.beginPath();
			ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
			ctx.strokeStyle = r.bad ? pal.bad : pal.acc;
			ctx.globalAlpha = Math.max(0, r.alpha);
			ctx.lineWidth = 2;
			ctx.stroke();
			ctx.globalAlpha = 1;
		}

		for (const p of this.packets) {
			let x: number;
			let y: number;
			let alpha = 1;
			let rad = 5.5;
			if (p.state === 'move') {
				const pt = this.pointOnTrack(p.lane, p.t);
				x = pt.x;
				y = pt.y;
			} else {
				const b = p.bounceT ?? 0;
				x = g.xGate - Math.sin(b * Math.PI * 0.7) * 30;
				y = g.lanesY[p.lane] + b * b * 44;
				alpha = Math.max(0, 1 - b * 1.05);
				rad = rad * (1 + (1 - b) * 0.35);
			}
			ctx.save();
			ctx.globalAlpha = alpha;
			ctx.beginPath();
			ctx.arc(x, y, rad, 0, Math.PI * 2);
			ctx.fillStyle = p.bad ? pal.bad : pal.acc;
			ctx.fill();
			if (p.bad && p.label && (p.bug || p.state === 'deflected')) {
				// Keep the label solid while the packet fades, so the gate bar never shows through it.
				ctx.globalAlpha = Math.min(1, alpha * 2.5);
				const text = p.state === 'deflected' ? `blocked: ${p.label}` : p.label;
				ctx.font = mono(9.5, 600);
				const tw = ctx.measureText(text).width;
				const bw = tw + 10;
				const bh = 16;
				const bx = Math.max(6, Math.min(w - bw - 6, x - bw / 2));
				const by = Math.min(h - bh - 4, y + 9);
				ctx.fillStyle = pal.card;
				ctx.strokeStyle = pal.bad;
				ctx.lineWidth = 1;
				ctx.beginPath();
				ctx.roundRect(bx, by, bw, bh, 5);
				ctx.fill();
				ctx.stroke();
				ctx.fillStyle = pal.bad;
				ctx.textAlign = 'center';
				ctx.fillText(text, bx + bw / 2, by + 11);
			}
			ctx.restore();
		}
	}
}
