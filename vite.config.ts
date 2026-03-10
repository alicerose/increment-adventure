import { defineConfig } from 'vite';

export default defineConfig({
  // Relative base prevents blank pages when hosted under a sub-path or static file server.
  // GitHub Pages deployments can still override this via VITE_BASE_PATH.
  base: process.env.VITE_BASE_PATH ?? './',
});
