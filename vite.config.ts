import { defineConfig } from 'vite';

// The address the site is served under. GitHub Pages serves this repository at
// /anniyan/; the deploy workflow sets BASE_PATH. Locally, and on a custom domain, it is /.
export default defineConfig({
  base: process.env.BASE_PATH ?? '/',
});
