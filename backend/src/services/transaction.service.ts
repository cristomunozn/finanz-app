import { NewTransaction, Summary } from '../models/transaction';
import { transactionRepository as repo } from '../repositories';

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

  summary(): Promise<Summary> {
    return repo.summary();
  },
};
