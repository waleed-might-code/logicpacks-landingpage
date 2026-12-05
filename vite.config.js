import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { existsSync } from 'node:fs';

export default defineConfig({
  plugins: [react()],
  // Docs links public/setup.md only once that file is in the build.
  define: {
    __HAS_SETUP__: JSON.stringify(existsSync('public/workspace-setup.md')),
    // The preview branch is the staged full product; main (production) shows only what is live.
    // Branches named live-* preview exactly what main would ship (not staged).
    __STAGED__: JSON.stringify(process.env.LP_STAGED === '1' || (!!process.env.CF_PAGES_BRANCH && process.env.CF_PAGES_BRANCH !== 'main' && !process.env.CF_PAGES_BRANCH.startsWith('live-'))),
  },
  server: { port: 5180, strictPort: true },
});
