import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useState } from 'react';
import { IS_DEMO } from '../api/client';
import { DEMO_PAYDAY } from '../api/demoSeed';
import { Payday } from '../utils/budget';

const KEY = 'finanz.payday';

/** Día de pago guardado en el dispositivo. `null` = aún no configurado. */
export function usePayday() {
  const [payday, setPaydayState] = useState<Payday | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((v) => {
        const n = Number(v);
        if (v && n >= 1 && n <= 31) setPaydayState(n);
        else if (IS_DEMO) setPaydayState(DEMO_PAYDAY);
      })
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);

  const setPayday = useCallback((day: Payday) => {
    setPaydayState(day);
    AsyncStorage.setItem(KEY, String(day)).catch(() => {});
  }, []);

  return { payday, setPayday, ready };
}
