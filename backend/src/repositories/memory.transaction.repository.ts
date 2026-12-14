import { randomUUID } from 'crypto';
import { Transaction } from '../models/transaction';
import { TransactionRepository } from './transaction.repository';

/** Repositorio en memoria (los datos se pierden al reiniciar). */
export function createMemoryTransactionRepository(): TransactionRepository {
  const transactions: Transaction[] = [];

  return {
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
    async summary() {
      const income = transactions.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
      const expense = transactions.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
      return { income, expense, balance: income - expense };
    },
  };
}
