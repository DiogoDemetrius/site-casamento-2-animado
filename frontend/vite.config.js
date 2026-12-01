import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// Em desenvolvimento local (fora do Docker), as chamadas /api e /media vão para o backend.
export default defineConfig({
  plugins: [react()],
  build: {
    // A cena 3D (three.js) fica num arquivo separado, carregado só perto da seção do bolo.
    chunkSizeWarningLimit: 1100,
  },
  server: {
    port: 5173,
    proxy: {
      '/api': process.env.VITE_API_PROXY ?? 'http://localhost:3000',
    },
  },
});
