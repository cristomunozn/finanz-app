import { NewTransaction, Summary, Transaction } from '../types/transaction';
import { IS_LOCAL, request } from './client';
import { demoTransactionsApi } from './demo';

const httpTransactionsApi = {
  list: () => request<Transaction[]>('/transactions'),
  summary: () => request<Summary>('/transactions/summary'),
  create: (data: NewTransaction) =>
    request<Transaction>('/transactions', { method: 'POST', body: JSON.stringify(data) }),
  remove: (id: string) => request<void>(`/transactions/${id}`, { method: 'DELETE' }),
};

export const transactionsApi = IS_LOCAL ? demoTransactionsApi : httpTransactionsApi;
