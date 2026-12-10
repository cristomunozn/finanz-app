export type TransactionType = 'income' | 'expense';

export interface Transaction {
  id: string;
  description: string;
  amount: number; // siempre positivo; el signo lo da `type`
  type: TransactionType;
  category: string;
  date: string; // ISO 8601
}

export type NewTransaction = Omit<Transaction, 'id'>;

export interface Summary {
  income: number;
  expense: number;
  balance: number;
}
