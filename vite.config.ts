import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules\\recharts') || id.includes('node_modules/recharts') || id.includes('d3-')) {
            return 'charts-vendor';
          }
          if (id.includes('node_modules\\lucide-react') || id.includes('node_modules/lucide-react')) {
            return 'icons-vendor';
          }
          if (
            id.includes('node_modules\\react\\') ||
            id.includes('node_modules/react/') ||
            id.includes('node_modules\\react-dom') ||
            id.includes('node_modules/react-dom')
          ) {
            return 'react-vendor';
          }
          return undefined;
        },
      },
    },
  },
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
      },
    },
  },
});
