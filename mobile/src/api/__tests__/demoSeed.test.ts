import { describe, expect, it } from 'vitest';
import { computeDailyBudget } from '../../utils/budget';
import { DEMO_PAYDAY, seedDemoData } from '../demoSeed';

describe('datos de la demo', () => {
  const now = new Date(2026, 11, 15, 10);
  const { transactions, goals } = seedDemoData(now);

  it('son deterministas', () => {
    expect(seedDemoData(now)).toEqual({ transactions, goals });
  });

  it('cubren desde hace 2 meses hasta hoy, sin movimientos futuros', () => {
    const dates = transactions.map((t) => new Date(t.date));
    expect(Math.min(...dates.map(Number))).toBeGreaterThanOrEqual(new Date(2026, 9, 1).getTime());
    expect(Math.max(...dates.map(Number))).toBeLessThan(new Date(2026, 11, 16).getTime());
  });

  it('dejan un balance positivo y un presupuesto diario razonable', () => {
    const balance = transactions.reduce((s, t) => s + (t.type === 'income' ? t.amount : -t.amount), 0);
    const reserved = goals.reduce((s, g) => s + g.saved, 0);
    const budget = computeDailyBudget(transactions, balance, DEMO_PAYDAY, now, reserved);
    expect(balance - reserved).toBeGreaterThan(0);
    expect(budget.dailyBudget).toBeGreaterThan(5000);
    expect(budget.dailyBudget).toBeLessThan(100000);
  });

  it('tienen ids únicos', () => {
    expect(new Set(transactions.map((t) => t.id)).size).toBe(transactions.length);
  });
});
