import { Goal } from '../types/goal';
import { Transaction } from '../types/transaction';

/** Día de pago que usa la demo (sueldo el día 1 de cada mes). */
export const DEMO_PAYDAY = 1;

/**
 * Genera ~2,5 meses de movimientos realistas que terminan hoy, para que la demo
 * muestre presupuesto diario, rachas y estadísticas desde el primer momento.
 * Es determinista: el mismo `now` produce siempre los mismos datos.
 */
export function seedDemoData(now: Date): { transactions: Transaction[]; goals: Goal[] } {
  let seed = 42;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  const between = (min: number, max: number) => Math.round((min + rand() * (max - min)) / 100) * 100;

  const transactions: Transaction[] = [];
  const add = (day: Date, hour: number, description: string, amount: number, type: Transaction['type'], category: string) => {
    const date = new Date(day.getFullYear(), day.getMonth(), day.getDate(), hour, Math.floor(rand() * 60));
    transactions.push({ id: `demo-tx-${transactions.length + 1}`, description, amount, type, category, date: date.toISOString() });
  };

  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const start = new Date(today.getFullYear(), today.getMonth() - 2, 1);

  for (let d = start; d <= today; d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1)) {
    const day = d.getDate();
    const weekday = d.getDay(); // 0 = domingo
    const isToday = d.getTime() === today.getTime();

    // Movimientos fijos del mes
    if (day === 1) add(d, 9, 'Sueldo', 1100000, 'income', 'Sueldo');
    if (day === 3) add(d, 10, 'Arriendo', 420000, 'expense', 'Casa');
    if (day === 5) add(d, 11, 'Cuentas básicas', 58000, 'expense', 'Casa');
    if (day === 18) add(d, 15, 'Proyecto freelance', 180000, 'income', 'Freelance');

    // Hoy solo los fijos: los gastos del día los agrega quien prueba la demo
    if (isToday) continue;

    if (weekday >= 1 && weekday <= 5) {
      add(d, 8, 'Metro', 1640, 'expense', 'Transporte');
      add(d, 13, 'Almuerzo', between(4500, 7500), 'expense', 'Comida');
      if (rand() < 0.3) add(d, 10, 'Café', between(2000, 3500), 'expense', 'Comida');
    }
    if (weekday === 6) add(d, 12, 'Supermercado', between(28000, 48000), 'expense', 'Compras');
    if (weekday === 5 && rand() < 0.6) {
      const plan = ['Cine', 'Salida con amigos', 'Concierto'][Math.floor(rand() * 3)];
      add(d, 21, plan, between(12000, 28000), 'expense', 'Ocio');
    }
    if (rand() < 0.06) add(d, 17, 'Farmacia', between(5000, 15000), 'expense', 'Salud');
  }

  const createdAt = start.toISOString();
  const goals: Goal[] = [
    { id: 'demo-goal-1', name: 'Vacaciones en el sur', target: 600000, saved: 240000, icon: 'airplane', createdAt },
    { id: 'demo-goal-2', name: 'Notebook nuevo', target: 850000, saved: 150000, icon: 'laptop', createdAt },
  ];

  return { transactions: transactions.reverse(), goals };
}
