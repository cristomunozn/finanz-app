import { Ionicons } from '@expo/vector-icons';
import { useEffect, useMemo, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { colors, nativeDriver, shadow } from '../theme';
import { Transaction } from '../types/transaction';
import { Payday } from '../utils/budget';
import { computeStreak, DayStatus } from '../utils/streak';

interface Props {
  transactions: Transaction[];
  payday: Payday;
  reserved: number;
}

const FIRE = colors.fire;
const WEEKDAY = ['D', 'L', 'M', 'M', 'J', 'V', 'S'];

function message(current: number, best: number, todayOk: boolean, hasData: boolean) {
  if (!hasData) return 'Registra tus gastos y mantente bajo tu presupuesto diario para empezar una racha.';
  if (!todayOk) return 'Hoy te pasaste del presupuesto. Mañana empiezas una racha nueva 💪';
  if (current >= best && current > 1) return '¡Es tu mejor racha! Sigue así hasta el final del día.';
  if (current === 1) return 'Primer día de racha. ¡Mantente bajo tu presupuesto mañana también!';
  return `Te faltan ${best - current + 1} días para superar tu récord.`;
}

export default function StreakCard({ transactions, payday, reserved }: Props) {
  const s = useMemo(() => computeStreak(transactions, payday, new Date(), reserved), [transactions, payday, reserved]);
  const hasData = s.lastDays.some((d) => d.status !== 'none');
  const alive = s.current > 0;

  // La llama "late" mientras la racha está viva.
  const pulse = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (!alive) {
      pulse.setValue(1);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1.15, duration: 700, easing: Easing.inOut(Easing.ease), useNativeDriver: nativeDriver }),
        Animated.timing(pulse, { toValue: 1, duration: 700, easing: Easing.inOut(Easing.ease), useNativeDriver: nativeDriver }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [alive, pulse]);

  return (
    <View style={[styles.card, shadow]}>
      <View style={styles.top}>
        <Animated.View style={[styles.flame, alive ? styles.flameOn : styles.flameOff, { transform: [{ scale: pulse }] }]}>
          <Ionicons name="flame" size={30} color={alive ? '#fff' : colors.subtle} />
        </Animated.View>
        <View style={{ flex: 1 }}>
          <Text style={styles.count}>
            {s.current} {s.current === 1 ? 'día' : 'días'}
            <Text style={styles.countLabel}> de racha</Text>
          </Text>
          <Text style={styles.message}>{message(s.current, s.best, s.todayOk, hasData)}</Text>
        </View>
        <View style={styles.best}>
          <Ionicons name="trophy" size={16} color={colors.gold} />
          <Text style={styles.bestValue}>{s.best}</Text>
          <Text style={styles.bestLabel}>récord</Text>
        </View>
      </View>

      <View style={styles.week}>
        {s.lastDays.map((d, i) => (
          <DayDot key={i} status={d.status} label={WEEKDAY[d.date.getDay()]} today={i === 6} />
        ))}
      </View>
    </View>
  );
}

function DayDot({ status, label, today }: { status: DayStatus; label: string; today: boolean }) {
  const bg = status === 'ok' ? FIRE : status === 'over' ? colors.expenseSoft : colors.bg;
  return (
    <View style={styles.day}>
      <View style={[styles.dot, { backgroundColor: bg }, today && styles.dotToday]}>
        {status === 'ok' && <Ionicons name="checkmark" size={16} color="#fff" />}
        {status === 'over' && <Ionicons name="close" size={16} color={colors.expenseDark} />}
      </View>
      <Text style={[styles.dayLabel, today && styles.dayLabelToday]}>{today ? 'Hoy' : label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderRadius: 28, padding: 18, marginBottom: 16 },
  top: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  flame: { width: 54, height: 54, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  flameOn: { backgroundColor: FIRE },
  flameOff: { backgroundColor: colors.bg },
  count: { fontSize: 22, fontWeight: '800', color: colors.text },
  countLabel: { fontSize: 15, fontWeight: '600', color: colors.muted },
  message: { fontSize: 12, color: colors.muted, marginTop: 2, lineHeight: 16 },
  best: { alignItems: 'center', paddingHorizontal: 6 },
  bestValue: { fontSize: 18, fontWeight: '800', color: colors.text, marginTop: 2 },
  bestLabel: { fontSize: 10, color: colors.muted },
  week: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 16 },
  day: { alignItems: 'center', gap: 4 },
  dot: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  dotToday: { borderWidth: 2, borderColor: FIRE },
  dayLabel: { fontSize: 11, color: colors.muted, fontWeight: '600' },
  dayLabelToday: { color: FIRE, fontWeight: '800' },
});
