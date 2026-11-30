import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://techmage.in',
  output: 'static',
  trailingSlash: 'ignore',
  build: {
    // Inline all CSS into the HTML: one request renders the whole page.
    inlineStylesheets: 'always',
  },
  compressHTML: true,
});
