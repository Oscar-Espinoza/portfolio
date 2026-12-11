/* Plain-text context for AI agents. One builder feeds /llms.txt and the Agent view sheet, so the two cannot
   drift from the site data. */
import { SITE_URL, site } from './site';
import { benchmarks, caughtBugs, patterns, providers, raceSteps, review, stages, teams, ticketSpeedReport } from './ai-practice';
import { jobRole, jobSummary, jobs } from './work';
import { builds } from './builds';

const github = 'https://github.com/Oscar-Espinoza';
const linkedin = 'https://www.linkedin.com/in/oscar-d-espinoza';

export function buildContext(): string {
	const lines: string[] = [];
	const add = (...items: string[]) => lines.push(...items);

	add(`# ${site.name}: ${site.role}`, `Contact: ${site.email} | github.com/Oscar-Espinoza | linkedin.com/in/oscar-d-espinoza`, `Site: ${SITE_URL}`, `Positioning: ${site.tagline}`, '');

	add('## How he works with agents');
	stages.forEach((stage, index) => add(`${index + 1}. ${stage.name}: ${stage.text}`));
	add(`He works with models from ${providers}.`, `Measured: in a blind re-review of ${review.tickets} past tickets, each AI reviewer blocked on only ${review.blocked} of ${review.knownBugs} known bugs. The two-reviewer rule that followed has not been re-measured.`, '');

	add(`## ${patterns.length} recurring agent failure patterns audited across 8 repos`, patterns.map((pattern) => pattern.name).join('; ') + '.', '');

	add('## Receipts and measured speed-ups');
	const [intro, found, fixed, guarded] = raceSteps;
	add(`- plan-bet credit-ledger race: introduced ${intro.commit}; found as P1 in the repository review (could commit -500: ${found.href}); fixed ${fixed.commit} (one balance lock, idempotent placement); guarded ${guarded.commit} (database triggers refuse a debit below zero, plus a concurrent race check).`);
	add('- Guardrail catches:');
	for (const bug of caughtBugs) add(`  * ${bug.text.replace(/\.$/, '')}${bug.receipt.href ? ` (${bug.receipt.href})` : ' (private repo)'}`);
	for (const bench of benchmarks) {
		const where = bench.receipt.href ? bench.receipt.href : 'private';
		add(`- ${bench.title}: ${bench.slow} -> ${bench.fast} (${bench.value.replace('×', 'x')}, ${bench.receipt.href ? `${ticketSpeedReport.label}: ${where}` : where})`);
	}
	add('');

	add('## Work history');
	for (const job of [...jobs].reverse()) {
		const role = jobRole(job);
		const summary = jobSummary(job);
		const caseLink = job.caseStudy ? ` Case study: ${SITE_URL}/projects/${job.caseStudy}` : '';
		if (!role && !summary) add(`- ${job.full} (${job.period}): current role.`);
		else add(`- ${job.full} (${job.period}), ${role?.toLowerCase()}: ${[summary, ...job.more].filter(Boolean).join(' ')}${caseLink}`);
	}
	add('');

	add('## Builds (his own projects)');
	for (const build of builds) {
		const links = [build.repoUrl && `repo: ${build.repoUrl}`, build.liveUrl && (build.slug === 'tendo' ? `${build.liveUrl} (coming-soon page)` : `live: ${build.liveUrl}`)].filter(Boolean).join(' | ');
		const own = build.slug === 'tendo' ? ' His own product.' : '';
		const facts = build.facts?.length ? ` ${build.facts.map((fact) => `${fact.value} ${fact.label}`).join('; ')}.` : '';
		add(`- ${build.title}: ${build.line} ${build.status}.${own}${facts}${links ? ` (${links})` : ''} ${SITE_URL}/side-projects/${build.slug}`);
	}
	add('');

	add('## For teams', `"${teams.heading}"`, ...teams.offers.map((offer) => `- ${offer.title}`), '');

	add('## Pages', `- ${SITE_URL}/agents: how he directs agents, interactive`, `- ${SITE_URL}/projects: work history and case studies`, `- ${SITE_URL}/side-projects: builds`, `- ${SITE_URL}/skills: what he builds with`);

	return lines.join('\n') + '\n';
}

export { github, linkedin };
