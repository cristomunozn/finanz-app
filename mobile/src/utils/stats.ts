import { Transaction } from '../types/transaction';

export interface CategoryTotal {
  category: string;
  total: number;
  /** Fracción del gasto del mes (0–1). */
  share: number;
}

export interface MonthTotal {
  year: number;
  /** 0 = enero. */
  month: number;
  label: string;
  income: number;
  expense: number;
}

export const MONTH_NAMES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
];

const monthKey = (year: number, month: number) => year * 12 + month;

/** Gastos de un mes agrupados por categoría, de mayor a menor. */
export function expensesByCategory(transactions: Transaction[], year: number, month: number): CategoryTotal[] {
  const totals = new Map<string, number>();
  for (const t of transactions) {
    if (t.type !== 'expense') continue;
    const d = new Date(t.date);
    if (d.getFullYear() !== year || d.getMonth() !== month) continue; // fechas inválidas también quedan fuera
    const category = t.category.trim() || 'General';
    totals.set(category, (totals.get(category) ?? 0) + t.amount);
  }
  const sum = [...totals.values()].reduce((a, b) => a + b, 0);
  return [...totals]
    .map(([category, total]) => ({ category, total, share: sum > 0 ? total / sum : 0 }))
    .sort((a, b) => b.total - a.total || a.category.localeCompare(b.category));
}

/** Ingresos y gastos de los últimos `count` meses (incluido el actual), del más antiguo al más reciente. */
export function monthlyTotals(transactions: Transaction[], now: Date = new Date(), count = 6): MonthTotal[] {
  const months: MonthTotal[] = Array.from({ length: count }, (_, k) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (count - 1 - k), 1);
    return { year: d.getFullYear(), month: d.getMonth(), label: MONTH_NAMES[d.getMonth()].slice(0, 3), income: 0, expense: 0 };
  });
  const index = new Map(months.map((m, i) => [monthKey(m.year, m.month), i]));

  for (const t of transactions) {
    const d = new Date(t.date);
    const i = index.get(monthKey(d.getFullYear(), d.getMonth()));
    if (i === undefined) continue;
    if (t.type === 'income') months[i].income += t.amount;
    else months[i].expense += t.amount;
  }
  return months;
}
