import { NewTransaction, Summary, Transaction } from '../models/transaction';

/**
 * Acceso a datos de transacciones. Hay dos implementaciones:
 * - memory.transaction.repository.ts   (sin base de datos, se pierde al reiniciar)
 * - postgres.transaction.repository.ts (PostgreSQL, usada si existe DATABASE_URL)
 */
export interface TransactionRepository {
  findAll(): Promise<Transaction[]>;
  create(data: NewTransaction): Promise<Transaction>;
  remove(id: string): Promise<boolean>;
  summary(): Promise<Summary>;
}
