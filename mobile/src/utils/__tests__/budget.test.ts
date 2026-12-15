import { describe, expect, it } from 'vitest';
import { Transaction } from '../../types/transaction';
import { computeDailyBudget, diffDays, payPeriod } from '../budget';

let n = 0;
function tx(date: Date, amount: number, type: Transaction['type'] = 'expense', category = 'Comida'): Transaction {
  return { id: String(++n), description: category, amount, type, category, date: date.toISOString() };
}
const d = (y: number, m: number, day: number, h = 12) => new Date(y, m - 1, day, h);

describe('payPeriod', () => {
  it('ubica el último y el próximo pago dentro del mes', () => {
    const { last, next } = payPeriod(d(2026, 3, 15), 5);
    expect(last).toEqual(new Date(2026, 2, 5));
    expect(next).toEqual(new Date(2026, 3, 5));
  });

  it('el día de pago cuenta como inicio del nuevo periodo', () => {
    const { last, next } = payPeriod(d(2026, 3, 5), 5);
    expect(last).toEqual(new Date(2026, 2, 5));
    expect(next).toEqual(new Date(2026, 3, 5));
  });

  it('ajusta el día 31 a meses más cortos (febrero)', () => {
    const { last, next } = payPeriod(d(2026, 2, 10), 31);
    expect(last).toEqual(new Date(2026, 0, 31));
    expect(next).toEqual(new Date(2026, 1, 28));
  });

  it('cruza el cambio de año', () => {
    const { last, next } = payPeriod(d(2026, 12, 20), 1);
    expect(last).toEqual(new Date(2026, 11, 1));
    expect(next).toEqual(new Date(2027, 0, 1));
  });
});

describe('diffDays', () => {
  it('cuenta días calendario ignorando la hora', () => {
    expect(diffDays(d(2026, 1, 1, 23), d(2026, 1, 2, 1))).toBe(1);
    expect(diffDays(d(2026, 1, 31), d(2026, 3, 1))).toBe(29);
  });
});

describe('computeDailyBudget', () => {
  const now = d(2026, 3, 21, 18); // pago el día 1 → quedan 11 días (21 al 31)

  it('reparte el balance entre los días que faltan para el pago', () => {
    const b = computeDailyBudget([tx(d(2026, 3, 1), 110000, 'income', 'Sueldo')], 110000, 1, now);
    expect(b.daysLeft).toBe(11);
    expect(b.dailyBudget).toBe(10000);
    expect(b.leftToday).toBe(10000);
    expect(b.noMoney).toBe(false);
  });

  it('un gasto de hoy reduce lo disponible hoy, no el presupuesto diario', () => {
    const list = [tx(d(2026, 3, 1), 110000, 'income', 'Sueldo'), tx(d(2026, 3, 21, 9), 4000)];
    const b = computeDailyBudget(list, 106000, 1, now);
    expect(b.dailyBudget).toBe(10000);
    expect(b.spentToday).toBe(4000);
    expect(b.leftToday).toBe(6000);
  });

  it('indica cuánto te pasaste si gastas más que el presupuesto', () => {
    const list = [tx(d(2026, 3, 1), 110000, 'income', 'Sueldo'), tx(d(2026, 3, 21, 9), 15000)];
    const b = computeDailyBudget(list, 95000, 1, now);
    expect(b.leftToday).toBe(-5000);
  });

  it('descuenta el dinero apartado en metas', () => {
    const b = computeDailyBudget([tx(d(2026, 3, 1), 110000, 'income', 'Sueldo')], 110000, 1, now, 55000);
    expect(b.dailyBudget).toBe(5000);
  });

  it('excluye gastos grandes (arriendo) del ritmo diario promedio', () => {
    const list = [
      tx(d(2026, 3, 1), 1000000, 'income', 'Sueldo'),
      tx(d(2026, 3, 2), 400000, 'expense', 'Casa'), // > 20% de los ingresos
      tx(d(2026, 3, 10), 21000),
    ];
    const b = computeDailyBudget(list, 579000, 1, now);
    expect(b.largeExpensesExcluded).toBe(1);
    expect(b.avgDailySpend).toBe(1000); // 21.000 en 21 días
    expect(b.projectedEnd).toBe(579000 - 1000 * 10);
  });

  it('marca sin saldo cuando el balance es 0 o negativo', () => {
    const b = computeDailyBudget([], -5000, 1, now);
    expect(b.noMoney).toBe(true);
    expect(b.dailyBudget).toBe(0);
  });
});
