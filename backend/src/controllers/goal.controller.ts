import { Request, Response } from 'express';
import { NewGoal } from '../models/goal';
import { goalRepository as repo } from '../repositories';

const MAX_AMOUNT = 999_999_999_999; // cabe en NUMERIC(14, 2)

function validateGoal(body: any): { data?: NewGoal; error?: string } {
  const { name, target, icon } = body ?? {};
  if (typeof name !== 'string' || !name.trim()) return { error: 'name es requerido' };
  if (name.trim().length > 60) return { error: 'name no puede superar 60 caracteres' };
  if (typeof target !== 'number' || !(target > 0) || target > MAX_AMOUNT) {
    return { error: 'target debe ser un número mayor a 0' };
  }
  const iconOk = typeof icon === 'string' && /^[a-z0-9-]{1,40}$/.test(icon);
  return { data: { name: name.trim(), target, icon: iconOk ? icon : 'star' } };
}

export const goalController = {
  async list(_req: Request, res: Response) {
    res.json(await repo.findAll());
  },

  async create(req: Request, res: Response) {
    const { data, error } = validateGoal(req.body);
    if (error || !data) return res.status(400).json({ error });
    res.status(201).json(await repo.create(data));
  },

  async remove(req: Request, res: Response) {
    const ok = await repo.remove(req.params.id);
    if (!ok) return res.status(404).json({ error: 'Meta no encontrada' });
    res.status(204).send();
  },

  /** Body: { amount } positivo para abonar, negativo para retirar. */
  async contribute(req: Request, res: Response) {
    const { amount } = req.body ?? {};
    if (typeof amount !== 'number' || !Number.isFinite(amount) || amount === 0 || Math.abs(amount) > MAX_AMOUNT) {
      return res.status(400).json({ error: 'amount debe ser un número distinto de 0' });
    }
    const goal = await repo.contribute(req.params.id, amount);
    if (!goal) return res.status(404).json({ error: 'Meta no encontrada' });
    res.json(goal);
  },
};
