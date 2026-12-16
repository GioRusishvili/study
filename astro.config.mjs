// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import { unified } from '@astrojs/markdown-remark';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';

// SITE and BASE_PATH are filled in by the GitHub Pages workflow, so renaming
// the repository needs no change here. Locally the site is served from "/".
export default defineConfig({
  site: process.env.SITE || 'http://localhost:4321',
  base: process.env.BASE_PATH || '/',
  integrations: [mdx()],
  markdown: {
    processor: unified({
      remarkPlugins: [remarkMath],
      rehypePlugins: [rehypeKatex],
    }),
    shikiConfig: {
      themes: { light: 'github-light', dark: 'github-dark-dimmed' },
    },
  },
  vite: {
    build: {
      // Keep every PDF as a real file (never inlined as a data: URL).
      assetsInlineLimit: (file) => (file.endsWith('.pdf') ? false : undefined),
    },
  },
});
