import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    // Los tests nunca usan la base de datos de desarrollo de backend/.env:
    // sin TEST_DATABASE_URL corren en memoria; con ella (como en CI), contra PostgreSQL.
    env: { DATABASE_URL: process.env.TEST_DATABASE_URL ?? '' },
    setupFiles: ['./tests/setup.ts'],
    // Con PostgreSQL todos los archivos comparten la misma base: se ejecutan uno a la vez.
    fileParallelism: false,
  },
});
