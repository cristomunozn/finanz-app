import { pool } from '../db/pool';
import { createMemoryGoalRepository } from './memory.goal.repository';
import { createMemoryTransactionRepository } from './memory.transaction.repository';
import { createPostgresGoalRepository } from './postgres.goal.repository';
import { createPostgresTransactionRepository } from './postgres.transaction.repository';

/** PostgreSQL si hay DATABASE_URL; si no, memoria. */
export const transactionRepository = pool
  ? createPostgresTransactionRepository(pool)
  : createMemoryTransactionRepository();

export const goalRepository = pool ? createPostgresGoalRepository(pool) : createMemoryGoalRepository();

export const storageName = pool ? 'PostgreSQL' : 'memoria (los datos se pierden al reiniciar)';
