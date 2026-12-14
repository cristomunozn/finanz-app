import { pool } from '../db/pool';
import { createMemoryTransactionRepository } from './memory.transaction.repository';
import { createPostgresTransactionRepository } from './postgres.transaction.repository';

/** PostgreSQL si hay DATABASE_URL; si no, memoria. */
export const transactionRepository = pool
  ? createPostgresTransactionRepository(pool)
  : createMemoryTransactionRepository();

export const storageName = pool ? 'PostgreSQL' : 'memoria (los datos se pierden al reiniciar)';
