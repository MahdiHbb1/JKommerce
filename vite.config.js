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
  },
});
