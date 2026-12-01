import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base: './' keeps every asset path relative, so the built app runs from any
// folder: a USB stick, GitHub Pages, a school intranet share, or a static host.
export default defineConfig({
  plugins: [react()],
  base: './',
  test: {
    include: ['tests/**/*.test.js'],
    environment: 'node',
  },
});
