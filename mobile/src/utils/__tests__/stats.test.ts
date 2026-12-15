import { describe, expect, it } from 'vitest';
import { Transaction } from '../../types/transaction';
import { transactionsToCsv } from '../csv';
import { expensesByCategory, monthlyTotals } from '../stats';

let n = 0;
function tx(date: Date, amount: number, category: string, type: Transaction['type'] = 'expense'): Transaction {
  return { id: String(++n), description: category, amount, type, category, date: date.toISOString() };
}
const d = (y: number, m: number, day: number) => new Date(y, m - 1, day, 12);

const list = [
  tx(d(2026, 3, 1), 1000000, 'Sueldo', 'income'),
  tx(d(2026, 3, 2), 400000, 'Casa'),
  tx(d(2026, 3, 5), 60000, 'Comida'),
  tx(d(2026, 3, 9), 40000, 'Comida'),
  tx(d(2026, 2, 20), 99999, 'Ocio'), // otro mes
  tx(d(2025, 12, 10), 500000, 'Sueldo', 'income'),
];

describe('expensesByCategory', () => {
  it('agrupa los gastos del mes por categoría, de mayor a menor', () => {
    expect(expensesByCategory(list, 2026, 2)).toEqual([
      { category: 'Casa', total: 400000, share: 0.8 },
      { category: 'Comida', total: 100000, share: 0.2 },
    ]);
  });

  it('devuelve una lista vacía si no hay gastos en el mes', () => {
    expect(expensesByCategory(list, 2026, 5)).toEqual([]);
  });
});

describe('monthlyTotals', () => {
  it('suma ingresos y gastos de los últimos meses, incluso cruzando el año', () => {
    const months = monthlyTotals(list, d(2026, 3, 15), 4);
    expect(months.map((m) => m.label)).toEqual(['Dic', 'Ene', 'Feb', 'Mar']);
    expect(months[0]).toMatchObject({ year: 2025, income: 500000, expense: 0 });
    expect(months[2]).toMatchObject({ income: 0, expense: 99999 });
    expect(months[3]).toMatchObject({ income: 1000000, expense: 500000 });
  });
});

describe('transactionsToCsv', () => {
  it('genera un CSV ordenado por fecha con BOM y separador ";"', () => {
    const csv = transactionsToCsv([list[1], list[0]]);
    expect(csv.startsWith('﻿')).toBe(true);
    expect(csv.slice(1).split('\r\n')).toEqual([
      'fecha;tipo;categoria;descripcion;monto',
      '2026-03-01;Ingreso;Sueldo;Sueldo;1000000',
      '2026-03-02;Gasto;Casa;Casa;400000',
      '',
    ]);
  });
});
