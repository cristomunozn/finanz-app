import { Request, Response } from 'express';
import { NewTransaction } from '../models/transaction';
import { transactionService } from '../services/transaction.service';

function validate(body: any): { data?: NewTransaction; error?: string } {
  const { description, amount, type, category, date } = body ?? {};
  if (typeof description !== 'string' || !description.trim()) return { error: 'description es requerido' };
  if (typeof amount !== 'number' || !(amount > 0)) return { error: 'amount debe ser un número mayor a 0' };
  if (type !== 'income' && type !== 'expense') return { error: "type debe ser 'income' o 'expense'" };
  return {
    data: {
      description: description.trim(),
      amount,
      type,
      category: typeof category === 'string' && category.trim() ? category.trim() : 'General',
      date: typeof date === 'string' ? date : new Date().toISOString(),
    },
  };
}

export const transactionController = {
  async list(_req: Request, res: Response) {
    res.json(await transactionService.list());
  },

  async create(req: Request, res: Response) {
    const { data, error } = validate(req.body);
    if (error || !data) return res.status(400).json({ error });
    res.status(201).json(await transactionService.create(data));
  },

  async remove(req: Request, res: Response) {
    const ok = await transactionService.remove(req.params.id);
    if (!ok) return res.status(404).json({ error: 'Transacción no encontrada' });
    res.status(204).send();
  },

  async summary(_req: Request, res: Response) {
    res.json(await transactionService.summary());
  },
};
