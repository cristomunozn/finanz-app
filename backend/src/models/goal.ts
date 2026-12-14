export interface Goal {
  id: string;
  name: string;
  target: number;
  /** Dinero apartado para la meta (nunca negativo). */
  saved: number;
  /** Nombre de un icono de Ionicons, p. ej. "airplane". */
  icon: string;
  createdAt: string; // ISO 8601
}

export type NewGoal = Pick<Goal, 'name' | 'target' | 'icon'>;
