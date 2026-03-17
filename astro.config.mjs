// @ts-check
import { defineConfig } from 'astro/config';

import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import node from '@astrojs/node';

// https://astro.build/config
export default defineConfig({
  site: 'https://my-portfolio-production-adf8.up.railway.app',
  output: 'static',
  adapter: node({ mode: 'standalone' }),
  server: { host: '0.0.0.0', port: 4321 },
  security: { checkOrigin: false },
  integrations: [react(), mdx(), sitemap()],
  image: {
    domains: [],
  },
  vite: {
    plugins: [tailwindcss()],
  },
});