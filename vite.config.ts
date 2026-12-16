import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { securityHeaders } from './security-headers';

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [react(), securityHeaders(loadEnv(mode, '.', 'VITE_'))],
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
  build: {
    target: ['es2020', 'safari13'],
    cssTarget: 'safari13',
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return undefined;

          if (id.includes('framer-motion')) return 'motion';
          if (id.includes('react') || id.includes('scheduler')) return 'react-vendor';
          if (id.includes('axios')) return 'network';
          if (id.includes('react-paystack')) return 'payments';

          return 'vendor';
        },
      },
    },
  },
}));
