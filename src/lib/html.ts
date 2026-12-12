/* Small HTML string builders shared by the server render (first state, so the page reads without scripts) and the
   page scripts (updates). Every dynamic value goes through esc(). */
import { patterns, raceSteps, review, stages, type Receipt } from '../data/ai-practice';

export const esc = (value: string) => value.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] as string);

export function receiptHTML(receipt?: Receipt, extra = ''): string {
	if (!receipt) return '';
	const cls = ['rcpt', receipt.private && 'private', extra].filter(Boolean).join(' ');
	return receipt.href
		? `<a class="${cls}" href="${esc(receipt.href)}" target="_blank" rel="noopener">${esc(receipt.label)} ↗</a>`
		: `<span class="${cls}">${esc(receipt.label)}</span>`;
}

export const stageExplainHTML = (id: string) => {
	const stage = stages.find((item) => item.id === id) ?? stages[3];
	return `<p><strong>${stage.num}. ${esc(stage.name)}:</strong> ${esc(stage.text)}</p>${receiptHTML(stage.receipt)}`;
};

export const raceFootHTML = (index: number) => {
	const step = raceSteps[index];
	return `<span>${esc(step.text)}</span>${receiptHTML({ label: step.commit, href: step.href }, step.bad ? 'bad' : '')}`;
};

export const patternDetailHTML = (index: number) => {
	const pattern = patterns[index] ?? patterns[0];
	return `<span><strong>${esc(pattern.name)}</strong> · stopped by <strong class="accent-text">${esc(pattern.stage)}</strong>. ${esc(pattern.note)}</span>${receiptHTML(pattern.receipt)}`;
};

export const capsulesHTML = (dual: boolean) =>
	Array.from({ length: review.knownBugs }, (_, i) => {
		if (dual) return '<div class="cap"><i class="ok"></i><small>2×</small></div>';
		const blocked = i === 2;
		return `<div class="cap ${blocked ? 'blocked' : 'slipped'}"><i></i><small>${blocked ? 'BLOCK' : 'LGTM?'}</small></div>`;
	}).join('');
