import { Ionicons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { categoryIcon, colors, shadow } from '../theme';
import { Transaction } from '../types/transaction';
import { transactionsToCsv } from '../utils/csv';
import { formatMoney } from '../utils/format';
import { shareCsv } from '../utils/shareCsv';
import { expensesByCategory, MONTH_NAMES, monthlyTotals } from '../utils/stats';
import ScalePressable from './ScalePressable';

const CATEGORY_COLORS = ['#6366f1', '#f43f5e', '#f59e0b', '#0ea5e9', '#10b981', '#8b5cf6', '#ec4899', '#64748b'];
const CHART_HEIGHT = 110;

export default function StatsSection({ transactions }: { transactions: Transaction[] }) {
  const now = new Date();
  const [selected, setSelected] = useState({ year: now.getFullYear(), month: now.getMonth() });

  const byCategory = useMemo(
    () => expensesByCategory(transactions, selected.year, selected.month),
    [transactions, selected],
  );
  const months = useMemo(() => monthlyTotals(transactions, new Date(), 6), [transactions]);

  const monthExpense = byCategory.reduce((s, c) => s + c.total, 0);
  const maxCategory = byCategory[0]?.total ?? 0;
  const maxMonth = Math.max(1, ...months.map((m) => Math.max(m.income, m.expense)));

  const isCurrentMonth = selected.year === now.getFullYear() && selected.month === now.getMonth();
  const oldest = months[0];
  const isOldest = selected.year === oldest.year && selected.month === oldest.month;

  function shiftMonth(delta: number) {
    setSelected(({ year, month }) => {
      const d = new Date(year, month + delta, 1);
      return { year: d.getFullYear(), month: d.getMonth() };
    });
  }

  async function handleExport() {
    if (transactions.length === 0) {
      Alert.alert('Sin datos', 'Registra algún movimiento para poder exportarlo.');
      return;
    }
    try {
      await shareCsv(transactionsToCsv(transactions), 'finanz-movimientos.csv');
    } catch {
      Alert.alert('Error', 'No se pudo exportar el archivo');
    }
  }

  return (
    <View style={styles.section}>
      <View style={styles.header}>
        <Text style={styles.title}>Estadísticas</Text>
        <ScalePressable onPress={handleExport} style={styles.exportBtn} accessibilityRole="button" accessibilityLabel="Exportar movimientos a CSV">
          <Ionicons name="download-outline" size={16} color={colors.primary} />
          <Text style={styles.exportText}>Exportar CSV</Text>
        </ScalePressable>
      </View>

      {/* Gastos del mes por categoría */}
      <View style={[styles.card, shadow]}>
        <View style={styles.monthNav}>
          <MonthArrow icon="chevron-back" disabled={isOldest} onPress={() => shiftMonth(-1)} label="Mes anterior" />
          <View style={{ alignItems: 'center' }}>
            <Text style={styles.monthName}>
              {MONTH_NAMES[selected.month]} {selected.year}
            </Text>
            <Text style={styles.monthTotal}>{formatMoney(monthExpense)} en gastos</Text>
          </View>
          <MonthArrow icon="chevron-forward" disabled={isCurrentMonth} onPress={() => shiftMonth(1)} label="Mes siguiente" />
        </View>

        {byCategory.length === 0 ? (
          <Text style={styles.empty}>No hay gastos registrados este mes.</Text>
        ) : (
          byCategory.map((c, i) => {
            const color = CATEGORY_COLORS[i % CATEGORY_COLORS.length];
            return (
              <View key={c.category} style={styles.catRow}>
                <View style={[styles.catIcon, { backgroundColor: color + '1f' }]}>
                  <Ionicons name={categoryIcon(c.category, 'expense')} size={16} color={color} />
                </View>
                <View style={{ flex: 1 }}>
                  <View style={styles.catTop}>
                    <Text style={styles.catName} numberOfLines={1}>
                      {c.category}
                    </Text>
                    <Text style={styles.catAmount}>
                      {formatMoney(c.total)} <Text style={styles.catShare}>· {Math.round(c.share * 100)}%</Text>
                    </Text>
                  </View>
                  <View style={styles.track}>
                    <View style={[styles.fill, { width: `${(c.total / maxCategory) * 100}%`, backgroundColor: color }]} />
                  </View>
                </View>
              </View>
            );
          })
        )}
      </View>

      {/* Ingresos vs gastos de los últimos 6 meses */}
      <View style={[styles.card, shadow]}>
        <View style={styles.chartHeader}>
          <Text style={styles.cardTitle}>Últimos 6 meses</Text>
          <View style={styles.legend}>
            <Legend color={colors.income} label="Ingresos" />
            <Legend color={colors.expense} label="Gastos" />
          </View>
        </View>
        <View style={styles.chart}>
          {months.map((m) => {
            const active = m.year === selected.year && m.month === selected.month;
            return (
              <Pressable
                key={`${m.year}-${m.month}`}
                style={styles.monthCol}
                onPress={() => setSelected({ year: m.year, month: m.month })}
                accessibilityRole="button"
                accessibilityLabel={`${MONTH_NAMES[m.month]} ${m.year}: ingresos ${formatMoney(m.income)}, gastos ${formatMoney(m.expense)}`}
              >
                <View style={styles.bars}>
                  <View style={[styles.bar, { height: (m.income / maxMonth) * CHART_HEIGHT, backgroundColor: colors.income }]} />
                  <View style={[styles.bar, { height: (m.expense / maxMonth) * CHART_HEIGHT, backgroundColor: colors.expense }]} />
                </View>
                <Text style={[styles.monthLabel, active && styles.monthLabelActive]}>{m.label}</Text>
              </Pressable>
            );
          })}
        </View>
        <Text style={styles.hint}>Toca un mes para ver sus gastos por categoría.</Text>
      </View>
    </View>
  );
}

function MonthArrow({ icon, disabled, onPress, label }: { icon: 'chevron-back' | 'chevron-forward'; disabled: boolean; onPress: () => void; label: string }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={[styles.arrow, disabled && { opacity: 0.3 }]}
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      <Ionicons name={icon} size={18} color={colors.text} />
    </Pressable>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <View style={styles.legendItem}>
      <View style={[styles.legendDot, { backgroundColor: color }]} />
      <Text style={styles.legendText}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { marginBottom: 20 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  title: { fontSize: 20, fontWeight: '800', color: colors.text },
  exportBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#e0e7ff',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
  },
  exportText: { color: colors.primary, fontWeight: '700', fontSize: 13 },
  card: { backgroundColor: colors.surface, borderRadius: 24, padding: 16, marginBottom: 12 },
  cardTitle: { fontSize: 16, fontWeight: '700', color: colors.text },
  monthNav: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 },
  arrow: { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center' },
  monthName: { fontSize: 16, fontWeight: '800', color: colors.text },
  monthTotal: { fontSize: 12, color: colors.muted, marginTop: 2 },
  empty: { textAlign: 'center', color: colors.muted, paddingVertical: 12 },
  catRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 10 },
  catIcon: { width: 34, height: 34, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  catTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: 8, marginBottom: 6 },
  catName: { fontSize: 14, fontWeight: '600', color: colors.text, flexShrink: 1 },
  catAmount: { fontSize: 13, fontWeight: '700', color: colors.text },
  catShare: { fontWeight: '500', color: colors.muted },
  track: { height: 8, borderRadius: 4, backgroundColor: colors.bg, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 4 },
  chartHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  legend: { flexDirection: 'row', gap: 12 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  legendDot: { width: 8, height: 8, borderRadius: 4 },
  legendText: { fontSize: 12, color: colors.muted },
  chart: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  monthCol: { flex: 1, alignItems: 'center' },
  bars: { flexDirection: 'row', alignItems: 'flex-end', gap: 3, height: CHART_HEIGHT },
  bar: { width: 12, borderTopLeftRadius: 4, borderTopRightRadius: 4, minHeight: 2 },
  monthLabel: { fontSize: 12, color: colors.muted, marginTop: 6, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 999 },
  monthLabelActive: { color: '#fff', backgroundColor: colors.primary, fontWeight: '700', overflow: 'hidden' },
  hint: { fontSize: 11, color: colors.subtle, textAlign: 'center', marginTop: 10 },
});
