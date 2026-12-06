import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import studioApi from './server/api.js';

/* Local-only creative tool. Never built or deployed with the website. */
export default defineConfig({
  plugins: [react(), studioApi()],
  server: { host: '127.0.0.1', strictPort: false, fs: { allow: ['..'] } }
});
