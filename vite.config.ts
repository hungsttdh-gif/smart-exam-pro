import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

// base './' + HashRouter => chạy đúng trên GitHub Pages ở bất kỳ tên repository nào.
export default defineConfig({
  base: './',
  plugins: [react()],
  build: { chunkSizeWarningLimit: 1500 },
  test: { environment: 'node', include: ['tests/*.test.ts'] },
});
