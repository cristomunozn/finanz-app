import { Ionicons } from '@expo/vector-icons';
import { useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { categoryIcon, colors, nativeDriver, shadow, typeTheme } from '../theme';
import { Transaction } from '../types/transaction';
import { formatMoney } from '../utils/format';
import { haptic } from './ScalePressable';

interface Props {
  item: Transaction;
  index: number;
  /** Devuelve true si se eliminó; si falla, la fila vuelve a aparecer. */
  onDelete: (id: string) => Promise<boolean>;
}

export default function TransactionItem({ item, index, onDelete }: Props) {
  const theme = typeTheme[item.type];
  const isIncome = item.type === 'income';

  // Entrada escalonada: cada fila aparece deslizándose desde abajo.
  const appear = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(appear, {
      toValue: 1,
      duration: 350,
      delay: Math.min(index, 8) * 50,
      useNativeDriver: nativeDriver,
    }).start();
  }, [appear, index]);

  function handleDelete() {
    haptic('light');
    Animated.timing(appear, { toValue: 0, duration: 200, useNativeDriver: nativeDriver }).start(async () => {
      const deleted = await onDelete(item.id);
      if (!deleted) {
        Animated.timing(appear, { toValue: 1, duration: 200, useNativeDriver: nativeDriver }).start();
      }
    });
  }

  const date = new Date(item.date).toLocaleDateString('es-CL', { day: 'numeric', month: 'short' });

  return (
    <Animated.View
      style={[
        styles.row,
        shadow,
        {
          opacity: appear,
          transform: [{ translateY: appear.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) }],
        },
      ]}
    >
      <View style={[styles.icon, { backgroundColor: theme.soft }]}>
        <Ionicons name={categoryIcon(item.category, item.type)} size={20} color={theme.dark} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.desc} numberOfLines={1}>
          {item.description}
        </Text>
        <Text style={styles.meta}>
          {item.category && item.category.toLowerCase() !== item.description.toLowerCase() ? `${item.category} · ` : ''}
          {date}
        </Text>
      </View>
      <Text style={[styles.amount, { color: theme.dark }]}>
        {isIncome ? '+' : '−'}
        {formatMoney(item.amount)}
      </Text>
      <Pressable
        onPress={handleDelete}
        hitSlop={10}
        style={({ pressed, hovered }: { pressed: boolean; hovered?: boolean }) => [
          styles.delete,
          (pressed || hovered) && { backgroundColor: colors.expenseSoft },
        ]}
        accessibilityRole="button"
        accessibilityLabel={`Eliminar ${item.description}`}
      >
        {({ pressed, hovered }: { pressed: boolean; hovered?: boolean }) => (
          <Ionicons name="trash-outline" size={18} color={pressed || hovered ? colors.expense : colors.subtle} />
        )}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    padding: 12,
    borderRadius: 20,
    marginBottom: 10,
    gap: 12,
  },
  icon: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  desc: { fontSize: 16, fontWeight: '700', color: colors.text },
  meta: { fontSize: 12, color: colors.muted, marginTop: 3 },
  amount: { fontSize: 16, fontWeight: '800' },
  delete: { width: 34, height: 34, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
});
