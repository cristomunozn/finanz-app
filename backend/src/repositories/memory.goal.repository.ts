import { randomUUID } from 'crypto';
import { Goal } from '../models/goal';
import { GoalRepository } from './goal.repository';

export function createMemoryGoalRepository(): GoalRepository {
  const goals: Goal[] = [];
  return {
    async findAll() {
      return [...goals].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    },
    async create(data) {
      const goal: Goal = { id: randomUUID(), saved: 0, createdAt: new Date().toISOString(), ...data };
      goals.push(goal);
      return goal;
    },
    async remove(id) {
      const i = goals.findIndex((g) => g.id === id);
      if (i === -1) return false;
      goals.splice(i, 1);
      return true;
    },
    async contribute(id, amount) {
      const goal = goals.find((g) => g.id === id);
      if (!goal) return null;
      goal.saved = Math.max(0, goal.saved + amount);
      return { ...goal };
    },
  };
}
