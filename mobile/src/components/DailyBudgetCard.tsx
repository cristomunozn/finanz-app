import { Ionicons } from '@expo/vector-icons';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { colors, shadow } from '../theme';
import { Transaction } from '../types/transaction';
import { computeDailyBudget, Payday } from '../utils/budget';
import { formatMoney } from '../utils/format';
import ScalePressable from './ScalePressable';

interface Props {
  transactions: Transaction[];
  balance: number;
  /** Dinero apartado en metas: no cuenta como disponible para gastar. */
  reserved: number;
  payday: Payday | null;
  onEditPayday: () => void;
}

function paydayLabel(day: Payday) {
  return day === 31 ? 'fin de mes' : `día ${day}`;
}

export default function DailyBudgetCard({ transactions, balance, reserved, payday, onEditPayday }: Props) {
  if (payday === null) {
    return (
      <View style={[styles.card, shadow]}>
        <View style={styles.setupIcon}>
          <Ionicons name="sparkles" size={26} color={colors.primary} />
        </View>
        <Text style={styles.setupTitle}>¿Cuánto puedes gastar hoy?</Text>
        <Text style={styles.setupText}>
          Dinos qué día te pagan y calcularemos tu gasto diario disponible hasta el próximo sueldo.
        </Text>
        <ScalePressable onPress={onEditPayday} style={styles.setupBtn} accessibilityRole="button">
          <Ionicons name="calendar" size={18} color="#fff" />
          <Text style={styles.setupBtnText}>Elegir mi día de pago</Text>
        </ScalePressable>
      </View>
    );
  }

  return (
    <Budget transactions={transactions} balance={balance} reserved={reserved} payday={payday} onEditPayday={onEditPayday} />
  );
}

function Budget({ transactions, balance, reserved, payday, onEditPayday }: Props & { payday: Payday }) {
  const b = useMemo(
    () => computeDailyBudget(transactions, balance, payday, new Date(), reserved),
    [transactions, balance, payday, reserved],
  );

  const over = b.leftToday < 0;
  const usedRatio = b.dailyBudget > 0 ? Math.min(b.spentToday / b.dailyBudget, 1) : b.spentToday > 0 ? 1 : 0;
  const tone = b.noMoney || over ? colors.expense : usedRatio > 0.7 ? colors.warn : colors.income;
  const toneDark = b.noMoney || over ? colors.expenseDark : usedRatio > 0.7 ? colors.warnDark : colors.incomeDark;

  const [trackWidth, setTrackWidth] = useState(0);
  const progress = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.spring(progress, { toValue: usedRatio, useNativeDriver: false, bounciness: 6 }).start();
  }, [usedRatio, progress]);

  const nextDate = b.nextPayday.toLocaleDateString('es-CL', { day: 'numeric', month: 'short' });
  const headline = b.noMoney ? 'Sin saldo disponible' : over ? 'Te pasaste hoy por' : 'Puedes gastar hoy';
  const amount = b.noMoney ? formatMoney(balance) : formatMoney(Math.abs(b.leftToday));
  const forecastGood = b.projectedEnd >= 0;

  return (
    <View style={[styles.card, shadow]}>
      <View style={styles.topRow}>
        <View style={[styles.pill, { backgroundColor: tone + '1f' }]}>
          <Ionicons name={over || b.noMoney ? 'alert-circle' : 'today'} size={14} color={toneDark} />
          <Text style={[styles.pillText, { color: toneDark }]}>{headline}</Text>
        </View>
        <ScalePressable onPress={onEditPayday} style={styles.payday} accessibilityRole="button" accessibilityLabel="Cambiar día de pago">
          <Ionicons name="calendar-outline" size={14} color={colors.muted} />
          <Text style={styles.paydayText}>Pago: {paydayLabel(payday)}</Text>
          <Ionicons name="chevron-down" size={14} color={colors.muted} />
        </ScalePressable>
      </View>

      <Text style={[styles.amount, { color: toneDark }]} numberOfLines={1} adjustsFontSizeToFit>
        {amount}
      </Text>

      {!b.noMoney && (
        <>
          <View style={styles.track} onLayout={(e) => setTrackWidth(e.nativeEvent.layout.width)}>
            <Animated.View
              style={[
                styles.fill,
                {
                  backgroundColor: tone,
                  width: progress.interpolate({ inputRange: [0, 1], outputRange: [0, trackWidth] }),
                },
              ]}
            />
          </View>
          <Text style={styles.trackCaption}>
            Llevas {formatMoney(b.spentToday)} de {formatMoney(b.dailyBudget)} de hoy
          </Text>
        </>
      )}

      <View style={styles.stats}>
        <View style={styles.stat}>
          <Text style={styles.statValue}>{formatMoney(b.dailyBudget)}</Text>
          <Text style={styles.statLabel}>por día</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.stat}>
          <Text style={styles.statValue}>
            {b.daysLeft} {b.daysLeft === 1 ? 'día' : 'días'}
          </Text>
          <Text style={styles.statLabel}>hasta el {nextDate}</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.stat}>
          <Text style={styles.statValue}>{formatMoney(b.avgDailySpend)}</Text>
          <Text style={styles.statLabel}>gasto promedio</Text>
        </View>
      </View>

      <View style={[styles.forecast, { backgroundColor: forecastGood ? colors.incomeSoft : colors.expenseSoft }]}>
        <Ionicons
          name={forecastGood ? 'trending-up' : 'trending-down'}
          size={20}
          color={forecastGood ? colors.incomeDark : colors.expenseDark}
        />
        <Text style={[styles.forecastText, { color: forecastGood ? colors.incomeDark : colors.expenseDark }]}>
          {forecastGood ? (
            <>
              A este ritmo llegarás a tu pago con <Text style={styles.bold}>{formatMoney(b.projectedEnd)}</Text>
            </>
          ) : (
            <>
              A este ritmo te faltarán <Text style={styles.bold}>{formatMoney(-b.projectedEnd)}</Text> antes de tu pago
            </>
          )}
        </Text>
      </View>
      {b.largeExpensesExcluded > 0 && (
        <Text style={styles.footnote}>
          * El ritmo no incluye {b.largeExpensesExcluded === 1 ? '1 gasto grande' : `${b.largeExpensesExcluded} gastos grandes`}{' '}
          (como el arriendo), porque no se repiten cada día.
        </Text>
      )}
      {reserved > 0 && (
        <Text style={styles.footnote}>
          * No incluye los {formatMoney(reserved)} apartados en tus metas. Lo que apartes hoy se descuenta desde mañana.
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderRadius: 28, padding: 20, marginBottom: 16 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    flexShrink: 1,
  },
  pillText: { fontSize: 13, fontWeight: '700' },
  payday: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: colors.bg,
  },
  paydayText: { fontSize: 12, fontWeight: '600', color: colors.muted },
  amount: { fontSize: 48, fontWeight: '800', letterSpacing: -1, marginTop: 10, marginBottom: 12 },
  track: { height: 10, borderRadius: 5, backgroundColor: colors.bg, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 5 },
  trackCaption: { fontSize: 12, color: colors.muted, marginTop: 6 },
  stats: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.border,
  },
  stat: { flex: 1, alignItems: 'center' },
  statValue: { fontSize: 15, fontWeight: '800', color: colors.text },
  statLabel: { fontSize: 11, color: colors.muted, marginTop: 2 },
  divider: { width: 1, height: 28, backgroundColor: colors.border },
  forecast: { flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 16, padding: 12, marginTop: 14 },
  forecastText: { flex: 1, fontSize: 13, lineHeight: 18 },
  bold: { fontWeight: '800' },
  footnote: { fontSize: 11, color: colors.subtle, marginTop: 8, lineHeight: 15 },
  setupIcon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  setupTitle: { fontSize: 20, fontWeight: '800', color: colors.text },
  setupText: { fontSize: 14, color: colors.muted, marginTop: 6, marginBottom: 16, lineHeight: 20 },
  setupBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.primary,
    borderRadius: 16,
    paddingVertical: 14,
  },
  setupBtnText: { color: '#fff', fontWeight: '800', fontSize: 16 },
});
