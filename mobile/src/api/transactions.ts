import { NewTransaction, Summary, Transaction } from '../types/transaction';
import { request } from './client';

export const transactionsApi = {
  list: () => request<Transaction[]>('/transactions'),
  summary: () => request<Summary>('/transactions/summary'),
  create: (data: NewTransaction) =>
    request<Transaction>('/transactions', { method: 'POST', body: JSON.stringify(data) }),
  remove: (id: string) => request<void>(`/transactions/${id}`, { method: 'DELETE' }),
};
