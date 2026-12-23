import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

// `base: './'` keeps asset paths relative, so the built site works from any
// sub-path (GitHub Pages project sites, Vercel, Netlify). Routing uses
// HashRouter for the same reason (see src/App.jsx).
export default defineConfig({
  plugins: [react()],
  base: './',
  test: {
    environment: 'node',
    include: ['src/**/*.test.js'],
  },
});
