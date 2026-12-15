import { afterAll, beforeAll, beforeEach } from 'vitest';
import { migrate, pool } from '../src/db/pool';

beforeAll(async () => {
  await migrate(); // no hace nada si se usa memoria
});

beforeEach(async () => {
  if (pool) await pool.query('TRUNCATE transactions, goals');
});

afterAll(async () => {
  await pool?.end();
});
