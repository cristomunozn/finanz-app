import { Ionicons } from '@expo/vector-icons';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { transactionsApi } from '../api/transactions';
import DailyBudgetCard from '../components/DailyBudgetCard';
import PaydayPicker from '../components/PaydayPicker';
import SummaryCard from '../components/SummaryCard';
import TransactionForm from '../components/TransactionForm';
import TransactionItem from '../components/TransactionItem';
import { usePayday } from '../hooks/usePayday';
import { colors } from '../theme';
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

  const load = useCallback(async () => {
    try {
      setError(null);
      const [list, sum] = await Promise.all([transactionsApi.list(), transactionsApi.summary()]);
      setTransactions(list);
      setSummary(sum);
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
                <Text style={styles.title}>{greeting()} 👋</Text>
              </View>
              <View style={styles.avatar}>
                <Ionicons name="person" size={20} color={colors.primary} />
              </View>
            </View>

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
                payday={payday}
                onEditPayday={() => setPickerOpen(true)}
              />
            )}
            <SummaryCard summary={summary} />
            <TransactionForm onSubmit={handleCreate} />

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
    backgroundColor: '#e0e7ff',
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
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  subtitle: { fontSize: 20, fontWeight: '800', color: colors.text },
  count: { backgroundColor: '#e0e7ff', paddingHorizontal: 9, paddingVertical: 2, borderRadius: 999 },
  countText: { color: colors.primary, fontWeight: '700', fontSize: 13 },
  empty: { alignItems: 'center', paddingVertical: 28, paddingHorizontal: 20 },
  emptyIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#e0e7ff',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: colors.text },
  emptyText: { fontSize: 14, color: colors.muted, textAlign: 'center', marginTop: 4 },
});
