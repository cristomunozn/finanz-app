import { Goal, NewGoal } from '../models/goal';

export interface GoalRepository {
  findAll(): Promise<Goal[]>;
  create(data: NewGoal): Promise<Goal>;
  remove(id: string): Promise<boolean>;
  /** Suma (o resta, si es negativo) al monto apartado. Nunca baja de 0. null si no existe. */
  contribute(id: string, amount: number): Promise<Goal | null>;
}
