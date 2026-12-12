import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
	output: 'static',
	// Fetch the page behind every visible link ahead of the click, so a navigation starts at once.
	prefetch: { prefetchAll: true, defaultStrategy: 'viewport' },
	vite: { plugins: [tailwindcss()] },
});
