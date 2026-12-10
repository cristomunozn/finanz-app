import { randomUUID } from 'crypto';
import { NewTransaction, Transaction } from '../models/transaction';

/**
 * Repositorio en memoria (los datos se pierden al reiniciar).
 * Cuando conectes una base de datos real, solo hay que reemplazar
 * esta implementación manteniendo la misma interfaz.
 */
export interface TransactionRepository {
  findAll(): Promise<Transaction[]>;
  create(data: NewTransaction): Promise<Transaction>;
  remove(id: string): Promise<boolean>;
}

const transactions: Transaction[] = [
  { id: randomUUID(), description: 'Sueldo', amount: 1500000, type: 'income', category: 'Trabajo', date: new Date().toISOString() },
  { id: randomUUID(), description: 'Supermercado', amount: 85000, type: 'expense', category: 'Comida', date: new Date().toISOString() },
];

export const inMemoryTransactionRepository: TransactionRepository = {
  async findAll() {
    return [...transactions].sort((a, b) => b.date.localeCompare(a.date));
  },
  async create(data) {
    const tx: Transaction = { id: randomUUID(), ...data };
    transactions.push(tx);
    return tx;
  },
  async remove(id) {
    const index = transactions.findIndex((t) => t.id === id);
    if (index === -1) return false;
    transactions.splice(index, 1);
    return true;
  },
};
