import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// Keep the development entry in src; the repository root is a complete static
// build so GitHub Pages can serve either the Actions artifact or the branch.
export default defineConfig({
  root: 'src',
  publicDir: '../public',
  base: './',
  plugins: [react(), tailwindcss()],
  build: {
    outDir: '../dist',
    emptyOutDir: true,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (/node_modules\/(react|react-dom|scheduler)\//.test(id)) return 'react';
          if (id.includes('node_modules/@supabase/') || id.includes('node_modules/iceberg-js/')) return 'supabase';
          if (id.includes('node_modules/')) return 'vendor';
        },
      },
    },
  },
});
