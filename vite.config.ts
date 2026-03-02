import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-react': ['react', 'react-dom', 'react-router-dom'],
          'vendor-supabase': ['@supabase/supabase-js'],
          'vendor-charts': ['recharts'],
          'vendor-icons': ['lucide-react'],
          // Remotion is NOT in manualChunks — it's lazy-loaded via
          // dynamic import in RemotionPlayerWrapper and will be
          // code-split automatically by Rollup when /video is accessed.
        },
      },
    },
  },
});
