import { defineConfig } from 'vitest/config';

export default defineConfig({
  base: './',
  publicDir: 'public',
  server: {
    port: 5174
  },
  build: {
    outDir: 'dist',
    target: 'es2022'
  },
  test: {
    environment: 'node',
    include: ['tests/**/*.spec.ts']
  }
});
