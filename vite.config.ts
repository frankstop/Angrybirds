import { defineConfig } from 'vite';

export default defineConfig({
  base: '/Angrybirds/',
  server: {
    port: 3000,
    open: false,
    host: true,
  },
  build: {
    target: 'esnext',
    chunkSizeWarningLimit: 1500,
  },
});
