import { describe, expect, it } from 'vitest';
import { Transaction } from '../../types/transaction';
import { computeStreak } from '../streak';

let n = 0;
function tx(date: Date, amount: number, type: Transaction['type'] = 'expense'): Transaction {
  return { id: String(++n), description: 'x', amount, type, category: 'Comida', date: date.toISOString() };
}
const d = (day: number, h = 12) => new Date(2026, 2, day, h); // marzo 2026

describe('computeStreak', () => {
  it('sin movimientos no hay racha', () => {
    const s = computeStreak([], 1, d(10));
    expect(s).toMatchObject({ current: 0, best: 0, todayOk: true });
    expect(s.lastDays).toHaveLength(7);
    expect(s.lastDays.every((x) => x.status === 'none')).toBe(true);
  });

  it('cuenta los días seguidos dentro del presupuesto desde el primer movimiento', () => {
    // 310.000 el día 1 → 10.000 diarios; gastos de 5.000 los días 1 a 5
    const list = [tx(d(1, 9), 310000, 'income'), ...[1, 2, 3, 4, 5].map((day) => tx(d(day), 5000))];
    const s = computeStreak(list, 1, d(5, 20));
    expect(s.current).toBe(5);
    expect(s.best).toBe(5);
    expect(s.todayOk).toBe(true);
  });

  it('pasarse del presupuesto corta la racha, pero se recuerda la mejor', () => {
    const list = [
      tx(d(1, 9), 310000, 'income'),
      tx(d(1), 5000),
      tx(d(2), 5000),
      tx(d(3), 5000),
      tx(d(4), 50000), // se pasó
      tx(d(5), 1000),
    ];
    const s = computeStreak(list, 1, d(6, 20));
    expect(s.best).toBe(3);
    expect(s.current).toBe(2); // días 5 y 6
    // El 28 de febrero aparece como 'none': aún no había registros
    expect(s.lastDays.map((x) => x.status)).toEqual(['none', 'ok', 'ok', 'ok', 'over', 'ok', 'ok']);
  });
});
