import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    pool: 'threads',
    environment: 'jsdom',
    globals: true,
    env: {
      VITE_TURNSTILE_SITE_KEY: '',
    },
    setupFiles: ['./src/test/setup.js'],
    include: [
      'src/**/*.{test,spec}.{js,jsx}',
      'supabase/functions/**/*.{test,spec}.ts',
    ],
  },
});
