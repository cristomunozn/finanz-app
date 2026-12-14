import { Ionicons } from '@expo/vector-icons';
import { useEffect, useRef, useState } from 'react';
import { Animated, ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors, IconName, shadow } from '../theme';
import { Goal } from '../types/goal';
import { formatMoney } from '../utils/format';
import ScalePressable from './ScalePressable';

interface Props {
  goals: Goal[];
  onCreate: () => void;
  onOpen: (goal: Goal) => void;
}

export const GOAL_COLORS = ['#6366f1', '#0ea5e9', '#f59e0b', '#ec4899', '#10b981', '#8b5cf6'];

export function goalColor(goal: Goal, goals: Goal[]) {
  const i = Math.max(0, goals.findIndex((g) => g.id === goal.id));
  return GOAL_COLORS[i % GOAL_COLORS.length];
}

export default function GoalsSection({ goals, onCreate, onOpen }: Props) {
  const totalSaved = goals.reduce((s, g) => s + g.saved, 0);

  return (
    <View style={styles.section}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Metas de ahorro</Text>
          {goals.length > 0 && <Text style={styles.subtitle}>{formatMoney(totalSaved)} apartados</Text>}
        </View>
        <ScalePressable onPress={onCreate} style={styles.newBtn} accessibilityRole="button" accessibilityLabel="Nueva meta">
          <Ionicons name="add" size={18} color={colors.primary} />
          <Text style={styles.newText}>Nueva</Text>
        </ScalePressable>
      </View>

      {goals.length === 0 ? (
        <ScalePressable onPress={onCreate} style={[styles.empty, shadow]} accessibilityRole="button">
          <View style={styles.emptyIcon}>
            <Ionicons name="flag" size={24} color={colors.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.emptyTitle}>Crea tu primera meta</Text>
            <Text style={styles.emptyText}>
              Un viaje, un notebook, un fondo de emergencia… Lo que apartes ya no contará como dinero para gastar.
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={colors.subtle} />
        </ScalePressable>
      ) : (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.list}>
          {goals.map((g) => (
            <GoalCard key={g.id} goal={g} color={goalColor(g, goals)} onPress={() => onOpen(g)} />
          ))}
        </ScrollView>
      )}
    </View>
  );
}

function GoalCard({ goal, color, onPress }: { goal: Goal; color: string; onPress: () => void }) {
  const ratio = Math.min(goal.saved / goal.target, 1);
  const done = goal.saved >= goal.target;
  const [width, setWidth] = useState(0);
  const progress = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.spring(progress, { toValue: ratio, useNativeDriver: false, bounciness: 6 }).start();
  }, [ratio, progress]);

  return (
    <ScalePressable onPress={onPress} style={[styles.card, shadow]} accessibilityRole="button" accessibilityLabel={`Meta ${goal.name}`}>
      <View style={styles.cardTop}>
        <View style={[styles.icon, { backgroundColor: color + '1f' }]}>
          <Ionicons name={goal.icon as IconName} size={22} color={color} />
        </View>
        {done ? (
          <View style={[styles.badge, { backgroundColor: colors.incomeSoft }]}>
            <Ionicons name="checkmark-circle" size={14} color={colors.incomeDark} />
            <Text style={[styles.badgeText, { color: colors.incomeDark }]}>¡Lista!</Text>
          </View>
        ) : (
          <Text style={[styles.percent, { color }]}>{Math.floor(ratio * 100)}%</Text>
        )}
      </View>
      <Text style={styles.name} numberOfLines={1}>
        {goal.name}
      </Text>
      <Text style={styles.amounts} numberOfLines={1}>
        <Text style={styles.saved}>{formatMoney(goal.saved)}</Text> de {formatMoney(goal.target)}
      </Text>
      <View style={styles.track} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
        <Animated.View
          style={[
            styles.fill,
            { backgroundColor: done ? colors.income : color, width: progress.interpolate({ inputRange: [0, 1], outputRange: [0, width] }) },
          ]}
        />
      </View>
      <View style={[styles.cta, { backgroundColor: color }]}>
        <Ionicons name={done ? 'settings-outline' : 'add-circle'} size={16} color="#fff" />
        <Text style={styles.ctaText}>{done ? 'Gestionar' : 'Abonar'}</Text>
      </View>
    </ScalePressable>
  );
}

const styles = StyleSheet.create({
  section: { marginBottom: 20 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  title: { fontSize: 20, fontWeight: '800', color: colors.text },
  subtitle: { fontSize: 12, color: colors.muted, marginTop: 2 },
  newBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#e0e7ff',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
  },
  newText: { color: colors.primary, fontWeight: '700' },
  list: { gap: 12, paddingVertical: 4, paddingRight: 4 },
  card: { width: 190, backgroundColor: colors.surface, borderRadius: 24, padding: 14 },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  icon: { width: 42, height: 42, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  percent: { fontSize: 18, fontWeight: '800' },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 999 },
  badgeText: { fontSize: 12, fontWeight: '700' },
  name: { fontSize: 16, fontWeight: '700', color: colors.text },
  amounts: { fontSize: 12, color: colors.muted, marginTop: 2 },
  saved: { fontWeight: '800', color: colors.text },
  track: { height: 8, borderRadius: 4, backgroundColor: colors.bg, marginTop: 10, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 4 },
  cta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: 14,
    paddingVertical: 9,
    marginTop: 12,
  },
  ctaText: { color: '#fff', fontWeight: '800', fontSize: 14 },
  empty: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.surface, borderRadius: 24, padding: 16 },
  emptyIcon: { width: 46, height: 46, borderRadius: 16, backgroundColor: '#e0e7ff', alignItems: 'center', justifyContent: 'center' },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: colors.text },
  emptyText: { fontSize: 13, color: colors.muted, marginTop: 2, lineHeight: 18 },
});
