import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { transactionsApi } from '../api/transactions';
import SummaryCard from '../components/SummaryCard';
import TransactionForm from '../components/TransactionForm';
import TransactionItem from '../components/TransactionItem';
import { NewTransaction, Summary, Transaction } from '../types/transaction';

export default function HomeScreen() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [summary, setSummary] = useState<Summary>({ income: 0, expense: 0, balance: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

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

  async function handleCreate(data: NewTransaction) {
    try {
      await transactionsApi.create(data);
      await load();
    } catch (e) {
      Alert.alert('Error', e instanceof Error ? e.message : 'No se pudo guardar');
    }
  }

  async function handleDelete(id: string) {
    try {
      await transactionsApi.remove(id);
      await load();
    } catch (e) {
      Alert.alert('Error', e instanceof Error ? e.message : 'No se pudo eliminar');
    }
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={transactions}
        keyExtractor={(t) => t.id}
        contentContainerStyle={{ padding: 16 }}
        refreshControl={<RefreshControl refreshing={false} onRefresh={load} />}
        ListHeaderComponent={
          <>
            <Text style={styles.title}>Mis finanzas</Text>
            {error && <Text style={styles.error}>⚠ {error}</Text>}
            <SummaryCard summary={summary} />
            <TransactionForm onSubmit={handleCreate} />
            <Text style={styles.subtitle}>Movimientos</Text>
          </>
        }
        renderItem={({ item }) => <TransactionItem item={item} onDelete={handleDelete} />}
        ListEmptyComponent={<Text style={styles.empty}>Aún no hay movimientos</Text>}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f1f5f9' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: 28, fontWeight: '800', color: '#0f172a', marginBottom: 16 },
  subtitle: { fontSize: 18, fontWeight: '700', color: '#0f172a', marginBottom: 8 },
  error: { color: '#dc2626', marginBottom: 12 },
  empty: { textAlign: 'center', color: '#64748b', marginTop: 20 },
});
