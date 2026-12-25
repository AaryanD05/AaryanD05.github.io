import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://aaryand05.github.io',
  trailingSlash: 'ignore',
  build: { inlineStylesheets: 'always' }, // one request and a page can show
});
