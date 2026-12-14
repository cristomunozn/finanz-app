import { Transaction } from '../types/transaction';
import { computeDailyBudget, diffDays, Payday, startOfDay } from './budget';

export type DayStatus = 'ok' | 'over' | 'none';

export interface Streak {
  /** Días seguidos (hasta hoy) gastando dentro del presupuesto diario. 0 si hoy te pasaste. */
  current: number;
  /** La racha más larga registrada. */
  best: number;
  /** Estado de los últimos 7 días, del más antiguo a hoy. 'none' = antes de empezar a registrar. */
  lastDays: { date: Date; status: DayStatus }[];
  /** Hoy todavía estás dentro del presupuesto. */
  todayOk: boolean;
}

const MAX_HISTORY_DAYS = 365;

/**
 * Un día cuenta para la racha si lo gastado ese día no superó el presupuesto diario
 * que tenías ese día (balance al empezar el día ÷ días hasta el pago).
 * La racha empieza a contar desde el día de tu primer movimiento.
 *
 * @param reserved Dinero apartado en metas hoy: solo afecta al día de hoy
 *                 (no guardamos el historial de abonos de días anteriores).
 */
export function computeStreak(
  transactions: Transaction[],
  payday: Payday,
  now: Date = new Date(),
  reserved = 0,
): Streak {
  const today = startOfDay(now);

  const dated = transactions
    .map((t) => ({ t, day: startOfDay(new Date(t.date)) }))
    .filter((x) => !Number.isNaN(x.day.getTime()) && x.day <= today)
    .sort((a, b) => a.day.getTime() - b.day.getTime());

  if (dated.length === 0) {
    return { current: 0, best: 0, todayOk: true, lastDays: lastDaysOf(today, new Map(), null) };
  }

  const firstDay = dated[0].day;
  const totalDays = Math.min(diffDays(firstDay, today), MAX_HISTORY_DAYS);
  const start = addDays(today, -totalDays);

  // Balance acumulado al final de cada día (recorriendo los movimientos en orden).
  let balance = 0;
  let i = 0;
  for (; i < dated.length && dated[i].day < start; i++) balance += signed(dated[i].t);

  const statusByDay = new Map<number, DayStatus>();
  for (let d = start; d <= today; d = addDays(d, 1)) {
    for (; i < dated.length && dated[i].day.getTime() === d.getTime(); i++) balance += signed(dated[i].t);
    const isToday = d.getTime() === today.getTime();
    const noon = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12);
    const r = computeDailyBudget(transactions, balance, payday, isToday ? now : noon, isToday ? reserved : 0);
    statusByDay.set(d.getTime(), r.leftToday >= 0 ? 'ok' : 'over');
  }

  let best = 0;
  let run = 0;
  for (let d = start; d <= today; d = addDays(d, 1)) {
    run = statusByDay.get(d.getTime()) === 'ok' ? run + 1 : 0;
    best = Math.max(best, run);
  }

  let current = 0;
  for (let d = today; d >= start && statusByDay.get(d.getTime()) === 'ok'; d = addDays(d, -1)) current++;

  return {
    current,
    best,
    todayOk: statusByDay.get(today.getTime()) === 'ok',
    lastDays: lastDaysOf(today, statusByDay, start),
  };
}

function signed(t: Transaction) {
  return t.type === 'income' ? t.amount : -t.amount;
}

function addDays(d: Date, n: number) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
}

function lastDaysOf(today: Date, statusByDay: Map<number, DayStatus>, start: Date | null) {
  return Array.from({ length: 7 }, (_, k) => {
    const date = addDays(today, k - 6);
    const status: DayStatus = start && date >= start ? statusByDay.get(date.getTime()) ?? 'none' : 'none';
    return { date, status };
  });
}
