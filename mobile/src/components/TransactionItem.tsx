import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Transaction } from '../types/transaction';
import { formatMoney } from '../utils/format';

interface Props {
  item: Transaction;
  onDelete: (id: string) => void;
}

export default function TransactionItem({ item, onDelete }: Props) {
  const isIncome = item.type === 'income';
  return (
    <View style={styles.row}>
      <View style={{ flex: 1 }}>
        <Text style={styles.desc}>{item.description}</Text>
        <Text style={styles.meta}>
          {item.category} · {new Date(item.date).toLocaleDateString('es-CL')}
        </Text>
      </View>
      <Text style={[styles.amount, { color: isIncome ? '#16a34a' : '#dc2626' }]}>
        {isIncome ? '+' : '-'}
        {formatMoney(item.amount)}
      </Text>
      <Pressable onPress={() => onDelete(item.id)} hitSlop={10}>
        <Text style={styles.delete}>✕</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 14,
    borderRadius: 12,
    marginBottom: 8,
    gap: 12,
  },
  desc: { fontSize: 16, fontWeight: '600', color: '#0f172a' },
  meta: { fontSize: 12, color: '#64748b', marginTop: 2 },
  amount: { fontSize: 16, fontWeight: '700' },
  delete: { fontSize: 16, color: '#94a3b8' },
});
