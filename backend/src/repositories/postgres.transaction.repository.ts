import { Pool } from 'pg';
import { Transaction } from '../models/transaction';
import { TransactionRepository } from './transaction.repository';
import { isUuid } from './uuid';

interface Row {
  id: string;
  description: string;
  amount: string; // NUMERIC llega como texto para no perder precisión
  type: Transaction['type'];
  category: string;
  date: Date;
}

function toTransaction(r: Row): Transaction {
  return {
    id: r.id,
    description: r.description,
    amount: Number(r.amount),
    type: r.type,
    category: r.category,
    date: r.date.toISOString(),
  };
}

const COLUMNS = 'id, description, amount, type, category, date';

export function createPostgresTransactionRepository(pool: Pool): TransactionRepository {
  return {
    async findAll() {
      const { rows } = await pool.query<Row>(`SELECT ${COLUMNS} FROM transactions ORDER BY date DESC`);
      return rows.map(toTransaction);
    },

    async create(data) {
      const { rows } = await pool.query<Row>(
        `INSERT INTO transactions (description, amount, type, category, date)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING ${COLUMNS}`,
        [data.description, data.amount, data.type, data.category, data.date],
      );
      return toTransaction(rows[0]);
    },

    async remove(id) {
      if (!isUuid(id)) return false;
      const { rowCount } = await pool.query('DELETE FROM transactions WHERE id = $1', [id]);
      return (rowCount ?? 0) > 0;
    },

    async summary() {
      const { rows } = await pool.query<{ income: string; expense: string }>(
        `SELECT COALESCE(SUM(amount) FILTER (WHERE type = 'income'), 0)  AS income,
                COALESCE(SUM(amount) FILTER (WHERE type = 'expense'), 0) AS expense
         FROM transactions`,
      );
      const income = Number(rows[0].income);
      const expense = Number(rows[0].expense);
      return { income, expense, balance: income - expense };
    },
  };
}
