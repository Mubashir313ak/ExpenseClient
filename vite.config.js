import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// During local development, proxy /api to the Express server on :3000 so the
// frontend and backend can run on separate ports without CORS friction.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
    },
  },
});
