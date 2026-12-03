import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// a porta 5173 é a única liberada no cors do back-end
export default defineConfig({
  plugins: [react()],
  server: { port: 5173, strictPort: true },
  preview: { port: 5173, strictPort: true },
});
