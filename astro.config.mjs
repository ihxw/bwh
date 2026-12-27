import { defineConfig } from 'astro/config';

import markdown from './scripts/markdown.mjs';

export default defineConfig({
  output: 'static',
  integrations: [markdown()],
  site: 'https://bwh.wmzhj.com',
});
