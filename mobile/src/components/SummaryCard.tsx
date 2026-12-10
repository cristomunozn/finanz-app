import { StyleSheet, Text, View } from 'react-native';
import { Summary } from '../types/transaction';
import { formatMoney } from '../utils/format';

export default function SummaryCard({ summary }: { summary: Summary }) {
  return (
    <View style={styles.card}>
      <Text style={styles.label}>Balance</Text>
      <Text style={styles.balance}>{formatMoney(summary.balance)}</Text>
      <View style={styles.row}>
        <Text style={styles.income}>↑ {formatMoney(summary.income)}</Text>
        <Text style={styles.expense}>↓ {formatMoney(summary.expense)}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: '#1e293b', borderRadius: 16, padding: 20, marginBottom: 16 },
  label: { color: '#94a3b8', fontSize: 14 },
  balance: { color: '#fff', fontSize: 32, fontWeight: '700', marginVertical: 8 },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  income: { color: '#4ade80', fontSize: 16, fontWeight: '600' },
  expense: { color: '#f87171', fontSize: 16, fontWeight: '600' },
});
