import { Goal, NewGoal } from '../types/goal';
import { IS_LOCAL, request } from './client';
import { demoGoalsApi } from './demo';

const httpGoalsApi = {
  list: () => request<Goal[]>('/goals'),
  create: (data: NewGoal) => request<Goal>('/goals', { method: 'POST', body: JSON.stringify(data) }),
  remove: (id: string) => request<void>(`/goals/${id}`, { method: 'DELETE' }),
  /** amount > 0 abona, amount < 0 retira. */
  contribute: (id: string, amount: number) =>
    request<Goal>(`/goals/${id}/contribute`, { method: 'POST', body: JSON.stringify({ amount }) }),
};

export const goalsApi = IS_LOCAL ? demoGoalsApi : httpGoalsApi;
