export type TransactionType = 'income' | 'expense';

export interface Transaction {
  id: string;
  description: string;
  amount: number;
  type: TransactionType;
  category: string;
  date: string;
}

export type NewTransaction = Omit<Transaction, 'id' | 'date'> & { date?: string };

export interface Summary {
  income: number;
  expense: number;
  balance: number;
}
