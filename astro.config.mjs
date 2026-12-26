import { defineConfig } from 'astro/config';

const siteUrl = process.env.SITE_URL || 'https://sharejibun.github.io';
const basePath = process.env.SITE_BASE || '/';

export default defineConfig({
  site: siteUrl,
  base: basePath,
  output: 'static',
  trailingSlash: 'always',
  compressHTML: true,
  build: {
    format: 'directory',
  },
});
