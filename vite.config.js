import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { localEdgeFunctionsPlugin } from './vite/localEdgeFunctionsPlugin.mjs';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), localEdgeFunctionsPlugin()],
  base: '/',
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    emptyOutDir: true,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return undefined;
          if (id.includes('@supabase/supabase-js')) return 'vendor-supabase';
          if (id.includes('@phosphor-icons/react')) return 'vendor-icons';
          if (id.includes('qrcode')) return 'vendor-qrcode';
          if (id.includes('jspdf')) return 'vendor-pdf';
          if (
            id.includes('/react/') ||
            id.includes('/react-dom/') ||
            id.includes('react-router') ||
            id.includes('react-helmet-async') ||
            id.includes('\\react\\') ||
            id.includes('\\react-dom\\')
          ) {
            return 'vendor-react';
          }
          return undefined;
        },
      },
    },
  },
});
