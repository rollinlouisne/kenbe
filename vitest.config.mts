import { defineConfig } from 'vitest/config';

import path from 'node:path';
export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    include: ['src/lib/**/__tests__/**/*.test.ts', 'src/lib/domain/**/__tests__/**/*.test.ts'],
    setupFiles: [],
  },
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, 'src'),
    },
  },
});
