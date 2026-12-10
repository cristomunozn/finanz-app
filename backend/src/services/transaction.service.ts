import { NewTransaction, Summary } from '../models/transaction';
import { inMemoryTransactionRepository as repo } from '../repositories/transaction.repository';

export const transactionService = {
  list() {
    return repo.findAll();
  },

  create(data: NewTransaction) {
    return repo.create(data);
  },

  remove(id: string) {
    return repo.remove(id);
  },

  async summary(): Promise<Summary> {
    const all = await repo.findAll();
    const income = all.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
    const expense = all.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
    return { income, expense, balance: income - expense };
  },
};
