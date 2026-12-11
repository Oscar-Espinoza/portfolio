import type { APIRoute } from 'astro';
import { buildContext } from '../data/context';

/* Generated from the same data as the pages and the Agent view, so it cannot drift. */
export const GET: APIRoute = () =>
	new Response(buildContext(), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
