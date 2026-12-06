import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://clash-guide.blog',
  output: 'static',
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'auto' },
  devToolbar: { enabled: false },
});
