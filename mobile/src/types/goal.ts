export interface Goal {
  id: string;
  name: string;
  target: number;
  saved: number;
  icon: string;
  createdAt: string;
}

export type NewGoal = Pick<Goal, 'name' | 'target' | 'icon'>;
