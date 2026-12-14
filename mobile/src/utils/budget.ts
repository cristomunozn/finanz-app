import { Transaction } from '../types/transaction';

/** Día del mes en que llega el sueldo (1–31). 31 = "último día del mes". */
export type Payday = number;

export interface DailyBudget {
  /** Cuánto se puede gastar en total cada día hasta el próximo pago (calculado al inicio del día). */
  dailyBudget: number;
  /** Lo que queda disponible hoy: presupuesto diario − gastos de hoy. Negativo si te pasaste. */
  leftToday: number;
  /** Gastos registrados hoy. */
  spentToday: number;
  /** Días hasta el próximo pago, contando hoy (mínimo 1). */
  daysLeft: number;
  nextPayday: Date;
  lastPayday: Date;
  /** Gasto diario promedio desde el último pago (incluye hoy), sin contar gastos grandes puntuales. */
  avgDailySpend: number;
  /** Cuántos gastos grandes (p. ej. arriendo) se excluyeron del ritmo diario. */
  largeExpensesExcluded: number;
  /** Balance estimado el día antes del próximo pago si sigues gastando al ritmo promedio. */
  projectedEnd: number;
  /** El balance actual no alcanza para gastar nada (≤ 0). */
  noMoney: boolean;
}

const DAY_MS = 24 * 60 * 60 * 1000;
/** Un gasto que supera esta fracción de los ingresos del periodo se trata como puntual (arriendo, etc.). */
export const LARGE_EXPENSE_RATIO = 0.2;

export function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function daysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

/** Fecha de pago dentro de un mes, ajustada si el mes es más corto (p. ej. día 31 en febrero). */
function paydayIn(year: number, month: number, payday: Payday): Date {
  return new Date(year, month, Math.min(payday, daysInMonth(year, month)));
}

/** Días calendario entre dos fechas (ignora horas y cambios de horario). */
export function diffDays(from: Date, to: Date): number {
  const a = Date.UTC(from.getFullYear(), from.getMonth(), from.getDate());
  const b = Date.UTC(to.getFullYear(), to.getMonth(), to.getDate());
  return Math.round((b - a) / DAY_MS);
}

/** Último pago (hoy incluido) y próximo pago (estrictamente después de hoy). */
export function payPeriod(today: Date, payday: Payday): { last: Date; next: Date } {
  const t = startOfDay(today);
  const y = t.getFullYear();
  const m = t.getMonth();
  const thisMonth = paydayIn(y, m, payday);
  if (t.getTime() >= thisMonth.getTime()) {
    return { last: thisMonth, next: paydayIn(y, m + 1, payday) };
  }
  return { last: paydayIn(y, m - 1, payday), next: thisMonth };
}

function sameDay(a: Date, b: Date): boolean {
  return diffDays(a, b) === 0;
}

/**
 * @param totalBalance Balance total (ingresos − gastos).
 * @param reserved Dinero apartado en metas de ahorro: no cuenta como disponible para gastar.
 */
export function computeDailyBudget(
  transactions: Transaction[],
  totalBalance: number,
  payday: Payday,
  now: Date = new Date(),
  reserved = 0,
): DailyBudget {
  const balance = totalBalance - reserved;
  const today = startOfDay(now);
  const { last, next } = payPeriod(today, payday);
  const daysLeft = Math.max(1, diffDays(today, next));

  // Movimientos ya ocurridos (hasta hoy) del periodo actual.
  const inPeriod = transactions.filter((t) => {
    const d = new Date(t.date);
    if (Number.isNaN(d.getTime())) return false;
    const day = startOfDay(d).getTime();
    return day >= last.getTime() && day <= today.getTime();
  });
  const periodIncome = inPeriod.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const largeThreshold = periodIncome > 0 ? periodIncome * LARGE_EXPENSE_RATIO : Infinity;

  let spentToday = 0;
  let routineSpent = 0;
  let largeExpensesExcluded = 0;
  for (const t of inPeriod) {
    if (t.type !== 'expense') continue;
    if (sameDay(new Date(t.date), today)) spentToday += t.amount;
    // Los gastos grandes ya están descontados del balance; no se repiten cada día.
    if (t.amount >= largeThreshold) largeExpensesExcluded++;
    else routineSpent += t.amount;
  }

  // Presupuesto fijo para todo el día: se calcula con el balance que había al empezar hoy,
  // así un gasto de hoy reduce "lo que te queda hoy" en vez de bajar el presupuesto diario.
  // Los ingresos de hoy sí se suman (un sueldo hoy debe notarse de inmediato).
  const balanceStartOfDay = balance + spentToday;
  const dailyBudget = Math.max(0, balanceStartOfDay / daysLeft);
  const leftToday = dailyBudget - spentToday;

  const daysElapsed = Math.max(1, diffDays(last, today) + 1);
  const avgDailySpend = routineSpent / daysElapsed;
  const projectedEnd = balance - avgDailySpend * (daysLeft - 1);

  return {
    dailyBudget,
    leftToday,
    spentToday,
    daysLeft,
    nextPayday: next,
    lastPayday: last,
    avgDailySpend,
    largeExpensesExcluded,
    projectedEnd,
    noMoney: balanceStartOfDay <= 0,
  };
}
