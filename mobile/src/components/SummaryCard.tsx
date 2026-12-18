import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { colors, IconName } from '../theme';
import { Summary } from '../types/transaction';
import { formatMoney } from '../utils/format';

export default function SummaryCard({ summary }: { summary: Summary }) {
  const spentRatio = summary.income > 0 ? Math.min(summary.expense / summary.income, 1) : summary.expense > 0 ? 1 : 0;
  const percent = summary.income > 0 ? Math.round((summary.expense / summary.income) * 100) : null;

  // Barra de progreso animada (el ancho no admite el driver nativo).
  const [barWidth, setBarWidth] = useState(0);
  const progress = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(progress, { toValue: spentRatio, duration: 700, useNativeDriver: false }).start();
  }, [spentRatio, progress]);

  const negative = summary.balance < 0;

  return (
    <LinearGradient colors={colors.summaryGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.card}>
      <View style={styles.glow} />
      <View style={styles.header}>
        <Text style={styles.label}>Balance total</Text>
        <View style={styles.badge}>
          <Ionicons name="wallet" size={14} color="#fff" />
          <Text style={styles.badgeText}>Mi billetera</Text>
        </View>
      </View>
      <Text style={[styles.balance, negative && styles.balanceNegative]}>{formatMoney(summary.balance)}</Text>

      <View style={styles.stats}>
        <Stat icon="arrow-up" label="Ingresos" value={summary.income} tint={colors.summaryIncome} />
        <Stat icon="arrow-down" label="Gastos" value={summary.expense} tint={colors.summaryExpense} />
      </View>

      <View style={styles.barTrack} onLayout={(e) => setBarWidth(e.nativeEvent.layout.width)}>
        <Animated.View
          style={[
            styles.barFill,
            {
              width: progress.interpolate({ inputRange: [0, 1], outputRange: [0, barWidth] }),
              backgroundColor: spentRatio > 0.9 ? colors.summaryExpense : spentRatio > 0.7 ? '#fbbf24' : colors.summaryIncome,
            },
          ]}
        />
      </View>
      <Text style={styles.barCaption}>
        {percent === null
          ? 'Registra un ingreso para ver cuánto llevas gastado'
          : `Has gastado el ${percent}% de tus ingresos`}
      </Text>
    </LinearGradient>
  );
}

function Stat({ icon, label, value, tint }: { icon: IconName; label: string; value: number; tint: string }) {
  return (
    <View style={styles.stat}>
      <View style={[styles.statIcon, { backgroundColor: tint + '33' }]}>
        <Ionicons name={icon} size={16} color={tint} />
      </View>
      <View style={{ flexShrink: 1 }}>
        <Text style={styles.statLabel}>{label}</Text>
        <Text style={styles.statValue} numberOfLines={1} adjustsFontSizeToFit>
          {formatMoney(value)}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 28, padding: 22, marginBottom: 20, overflow: 'hidden' },
  glow: {
    position: 'absolute',
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: 'rgba(255,255,255,0.08)',
    top: -90,
    right: -60,
  },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  label: { color: 'rgba(255,255,255,0.75)', fontSize: 14, fontWeight: '600' },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  badgeText: { color: '#fff', fontSize: 12, fontWeight: '600' },
  balance: { color: '#fff', fontSize: 40, fontWeight: '800', marginTop: 6, marginBottom: 18, letterSpacing: -0.5 },
  balanceNegative: { color: colors.summaryNegative },
  stats: { flexDirection: 'row', gap: 10 },
  stat: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 18,
    padding: 12,
  },
  statIcon: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  statLabel: { color: 'rgba(255,255,255,0.7)', fontSize: 12 },
  statValue: { color: '#fff', fontSize: 16, fontWeight: '700' },
  barTrack: {
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.18)',
    marginTop: 18,
    overflow: 'hidden',
  },
  barFill: { height: '100%', borderRadius: 4 },
  barCaption: { color: 'rgba(255,255,255,0.75)', fontSize: 12, marginTop: 8 },
});
