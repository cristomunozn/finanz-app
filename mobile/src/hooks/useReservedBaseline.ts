import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';

const KEY = 'finanz.reservedBaseline';

function todayKey(d = new Date()) {
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

/**
 * Cuánto dinero había apartado en metas al empezar el día.
 *
 * Abonar a una meta no debe "castigar" el día de hoy (ni romper la racha): lo apartado hoy
 * reduce el presupuesto desde mañana. Retirar sí se nota al tiro, por eso se usa el mínimo
 * entre lo apartado al empezar el día y lo apartado ahora.
 *
 * @param reserved Total apartado ahora.
 * @param ready    true cuando las metas ya se cargaron (antes no se fija la línea base).
 * @returns El monto apartado que debe descontarse del presupuesto de hoy.
 */
export function useReservedBaseline(reserved: number, ready: boolean): number {
  const [baseline, setBaseline] = useState<number | null>(null);

  useEffect(() => {
    if (!ready || baseline !== null) return;
    const today = todayKey();
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        const saved = raw ? (JSON.parse(raw) as { date: string; value: number }) : null;
        if (saved && saved.date === today && Number.isFinite(saved.value)) {
          setBaseline(saved.value);
        } else {
          setBaseline(reserved);
          AsyncStorage.setItem(KEY, JSON.stringify({ date: today, value: reserved })).catch(() => {});
        }
      })
      .catch(() => setBaseline(reserved));
  }, [ready, baseline, reserved]);

  if (baseline === null) return reserved;
  return Math.min(baseline, reserved);
}
