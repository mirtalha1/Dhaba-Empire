import { defineConfig } from 'vite';
// Relative paths, so the built folder works at any address (a claude.ai page or a plain web host).
export default defineConfig({
  base: './',
  build: { target: 'es2022', chunkSizeWarningLimit: 2000, modulePreload: false },
  server: { allowedHosts: ['.trycloudflare.com'] },
  preview: { allowedHosts: ['.trycloudflare.com'] },
});
