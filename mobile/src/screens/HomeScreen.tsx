import { Ionicons } from '@expo/vector-icons';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { IS_DEMO } from '../api/client';
import { PERSONALIZATION } from '../personalization';
import { resetDemo } from '../api/demo';
import { goalsApi } from '../api/goals';
import { transactionsApi } from '../api/transactions';
import Celebration from '../components/Celebration';
import DailyBudgetCard from '../components/DailyBudgetCard';
import GoalSheet, { GoalSheetMode } from '../components/GoalSheet';
import GoalsSection, { goalColor } from '../components/GoalsSection';
import PaydayPicker from '../components/PaydayPicker';
import ScalePressable from '../components/ScalePressable';
import StatsSection from '../components/StatsSection';
import StreakCard from '../components/StreakCard';
import SummaryCard from '../components/SummaryCard';
import TransactionForm from '../components/TransactionForm';
import TransactionItem from '../components/TransactionItem';
import { usePayday } from '../hooks/usePayday';
import { useReservedBaseline } from '../hooks/useReservedBaseline';
import { colors } from '../theme';
import { Goal, NewGoal } from '../types/goal';
import { NewTransaction, Summary, Transaction } from '../types/transaction';

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Buenos días';
  if (h < 20) return 'Buenas tardes';
  return 'Buenas noches';
}

export default function HomeScreen() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [summary, setSummary] = useState<Summary>({ income: 0, expense: 0, balance: 0 });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { payday, setPayday, ready: paydayReady } = usePayday();
  const [pickerOpen, setPickerOpen] = useState(false);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [goalSheet, setGoalSheet] = useState<GoalSheetMode>(null);
  const [celebrate, setCelebrate] = useState<string | null>(null);

  const reserved = goals.reduce((s, g) => s + g.saved, 0);
  // Lo apartado hoy no reduce el presupuesto de hoy (solo desde mañana): ver useReservedBaseline.
  const reservedToday = useReservedBaseline(reserved, !loading);

  const load = useCallback(async () => {
    try {
      setError(null);
      const [list, sum, goalList] = await Promise.all([
        transactionsApi.list(),
        transactionsApi.summary(),
        // Si el backend aún no tiene metas (versión antigua), la app sigue funcionando sin ellas.
        goalsApi.list().catch(() => [] as Goal[]),
      ]);
      setTransactions(list);
      setSummary(sum);
      setGoals(goalList);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo conectar con el servidor');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function handleRefresh() {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }

  async function handleResetDemo() {
    await resetDemo();
    await load();
  }

  async function handleCreate(data: NewTransaction) {
    try {
      await transactionsApi.create(data);
      await load();
    } catch (e) {
      Alert.alert('Error', e instanceof Error ? e.message : 'No se pudo guardar');
      throw e;
    }
  }

  async function handleDelete(id: string) {
    try {
      await transactionsApi.remove(id);
      await load();
      return true;
    } catch (e) {
      Alert.alert('Error', e instanceof Error ? e.message : 'No se pudo eliminar');
      return false;
    }
  }

  async function handleCreateGoal(data: NewGoal) {
    const goal = await goalsApi.create(data);
    setGoals((gs) => [...gs, goal]);
  }

  async function handleContribute(goal: Goal, amount: number) {
    const updated = await goalsApi.contribute(goal.id, amount);
    setGoals((gs) => gs.map((g) => (g.id === updated.id ? updated : g)));
    if (goal.saved < goal.target && updated.saved >= updated.target) setCelebrate(updated.name);
  }

  async function handleDeleteGoal(goal: Goal) {
    await goalsApi.remove(goal.id);
    setGoals((gs) => gs.filter((g) => g.id !== goal.id));
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  const dateText = new Date().toLocaleDateString('es-CL', { weekday: 'long', day: 'numeric', month: 'long' });
  const today = dateText.charAt(0).toUpperCase() + dateText.slice(1);

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={transactions}
        keyExtractor={(t) => t.id}
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={colors.primary} />}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          <>
            <View style={styles.header}>
              <View>
                <Text style={styles.date}>{today}</Text>
                <Text style={styles.title}>
                  {greeting()}
                  {PERSONALIZATION.userName ? `, ${PERSONALIZATION.userName}` : ''} 👋
                </Text>
              </View>
              <View style={styles.avatar}>
                <Ionicons name="person" size={20} color={colors.primary} />
              </View>
            </View>

            {IS_DEMO && (
              <View style={styles.demo}>
                <Ionicons name="flask" size={18} color={colors.primary} />
                <Text style={styles.demoText}>
                  <Text style={{ fontWeight: '800' }}>Modo demo.</Text> Datos de ejemplo guardados solo en tu navegador: prueba
                  todo sin miedo.
                </Text>
                <ScalePressable onPress={handleResetDemo} style={styles.demoBtn} accessibilityRole="button" accessibilityLabel="Reiniciar demo">
                  <Ionicons name="refresh" size={16} color={colors.primary} />
                </ScalePressable>
              </View>
            )}

            {error && (
              <View style={styles.error}>
                <Ionicons name="cloud-offline" size={18} color={colors.expenseDark} />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            )}

            {paydayReady && (
              <DailyBudgetCard
                transactions={transactions}
                balance={summary.balance}
                reserved={reservedToday}
                payday={payday}
                onEditPayday={() => setPickerOpen(true)}
              />
            )}
            {payday !== null && <StreakCard transactions={transactions} payday={payday} reserved={reservedToday} />}
            <SummaryCard summary={summary} />
            <GoalsSection
              goals={goals}
              onCreate={() => setGoalSheet({ kind: 'create' })}
              onOpen={(g) => setGoalSheet({ kind: 'manage', goal: g, color: goalColor(g, goals) })}
            />
            <TransactionForm onSubmit={handleCreate} />
            <StatsSection transactions={transactions} />

            <View style={styles.sectionHeader}>
              <Text style={styles.subtitle}>Movimientos</Text>
              {transactions.length > 0 && (
                <View style={styles.count}>
                  <Text style={styles.countText}>{transactions.length}</Text>
                </View>
              )}
            </View>
          </>
        }
        renderItem={({ item, index }) => <TransactionItem item={item} index={index} onDelete={handleDelete} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <View style={styles.emptyIcon}>
              <Ionicons name="receipt-outline" size={32} color={colors.primary} />
            </View>
            <Text style={styles.emptyTitle}>Aún no hay movimientos</Text>
            <Text style={styles.emptyText}>Agrega tu primer gasto o ingreso con el formulario de arriba.</Text>
          </View>
        }
      />
      <PaydayPicker
        visible={pickerOpen}
        value={payday}
        onSelect={setPayday}
        onClose={() => setPickerOpen(false)}
      />
      <GoalSheet
        mode={goalSheet}
        available={summary.balance - reserved}
        onClose={() => setGoalSheet(null)}
        onCreate={handleCreateGoal}
        onContribute={handleContribute}
        onDelete={handleDeleteGoal}
      />
      <Celebration goalName={celebrate} onClose={() => setCelebrate(null)} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 18, paddingBottom: 40, width: '100%', maxWidth: 560, alignSelf: 'center' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.bg },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 18,
    marginTop: 4,
  },
  date: { fontSize: 13, color: colors.muted, marginBottom: 2 },
  title: { fontSize: 26, fontWeight: '800', color: colors.text, letterSpacing: -0.3 },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  error: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.expenseSoft,
    padding: 12,
    borderRadius: 14,
    marginBottom: 14,
  },
  errorText: { color: colors.expenseDark, flex: 1, fontWeight: '600' },
  demo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.primarySoft,
    padding: 12,
    borderRadius: 14,
    marginBottom: 14,
  },
  demoText: { color: colors.primaryDark, flex: 1, fontSize: 13, lineHeight: 18 },
  demoBtn: { width: 32, height: 32, borderRadius: 16, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  subtitle: { fontSize: 20, fontWeight: '800', color: colors.text },
  count: { backgroundColor: colors.primarySoft, paddingHorizontal: 9, paddingVertical: 2, borderRadius: 999 },
  countText: { color: colors.primary, fontWeight: '700', fontSize: 13 },
  empty: { alignItems: 'center', paddingVertical: 28, paddingHorizontal: 20 },
  emptyIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: colors.text },
  emptyText: { fontSize: 14, color: colors.muted, textAlign: 'center', marginTop: 4 },
});
