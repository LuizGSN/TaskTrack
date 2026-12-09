import { defineConfig } from 'vite';

const apiProxy = {
  '/api': {
    target: 'http://localhost:3333',
    changeOrigin: true,
    rewrite: (path) => path.replace(/^\/api/, '')
  }
};

export default defineConfig({
  server: {
    proxy: apiProxy
  },
  preview: {
    proxy: apiProxy
  }
});
