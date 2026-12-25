import { defineConfig } from 'vite';
import { copyFileSync } from 'node:fs';
import { resolve } from 'node:path';

// V2: single-shell SPA. Static hosts fall back to 404.html = copy of the shell.
const copyShellTo404 = {
  name: 'copy-shell-to-404',
  apply: 'build',
  closeBundle() {
    const dist = resolve(import.meta.dirname, 'dist');
    copyFileSync(resolve(dist, 'index.html'), resolve(dist, '404.html'));
  },
};

export default defineConfig({
  appType: 'spa',
  base: '/',
  plugins: [copyShellTo404],
  server: { port: 3000, host: true, allowedHosts: ['.trycloudflare.com'] },
  preview: { port: 4173, host: true, allowedHosts: ['.trycloudflare.com'] },
  build: { chunkSizeWarningLimit: 800 },
});
