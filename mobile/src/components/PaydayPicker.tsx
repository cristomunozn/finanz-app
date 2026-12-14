import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme';
import { Payday } from '../utils/budget';
import ScalePressable from './ScalePressable';
import Sheet from './Sheet';

interface Props {
  visible: boolean;
  value: Payday | null;
  onSelect: (day: Payday) => void;
  onClose: () => void;
}

const DAYS = Array.from({ length: 31 }, (_, i) => i + 1);

/** Hoja inferior para elegir el día del mes en que te pagan. */
export default function PaydayPicker({ visible, value, onSelect, onClose }: Props) {
  function choose(day: Payday) {
    onSelect(day);
    onClose();
  }

  return (
    <Sheet visible={visible} onClose={onClose}>
      <View style={styles.titleRow}>
        <Ionicons name="calendar" size={22} color={colors.primary} />
        <Text style={styles.title}>¿Qué día te pagan?</Text>
      </View>
      <Text style={styles.subtitle}>
        Usamos este día para calcular cuánto puedes gastar diariamente hasta tu próximo sueldo.
      </Text>

      <View style={styles.quick}>
        {[
          { label: 'Día 1', day: 1 },
          { label: 'Día 15', day: 15 },
          { label: 'Fin de mes', day: 31 },
        ].map((q) => (
          <ScalePressable
            key={q.day}
            onPress={() => choose(q.day)}
            containerStyle={{ flex: 1 }}
            style={[styles.quickBtn, value === q.day && styles.selected]}
            accessibilityRole="button"
          >
            <Text style={[styles.quickText, value === q.day && styles.selectedText]}>{q.label}</Text>
          </ScalePressable>
        ))}
      </View>

      <View style={styles.grid}>
        {DAYS.map((d) => (
          <ScalePressable
            key={d}
            onPress={() => choose(d)}
            containerStyle={styles.cellWrap}
            style={[styles.cell, value === d && styles.selected]}
            scaleTo={0.85}
            accessibilityRole="button"
            accessibilityLabel={`Día ${d}`}
          >
            <Text style={[styles.cellText, value === d && styles.selectedText]}>{d}</Text>
          </ScalePressable>
        ))}
      </View>
      <Text style={styles.note}>Si el mes es más corto (p. ej. febrero), se usa su último día.</Text>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  title: { fontSize: 20, fontWeight: '800', color: colors.text },
  subtitle: { fontSize: 14, color: colors.muted, marginTop: 6, marginBottom: 16 },
  quick: { flexDirection: 'row', gap: 8, marginBottom: 14 },
  quickBtn: {
    paddingVertical: 12,
    borderRadius: 14,
    backgroundColor: colors.bg,
    alignItems: 'center',
  },
  quickText: { fontWeight: '700', color: colors.text },
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -3 },
  cellWrap: { width: `${100 / 7}%`, padding: 3 },
  cell: {
    aspectRatio: 1,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.bg,
  },
  cellText: { fontSize: 15, fontWeight: '600', color: colors.text },
  selected: { backgroundColor: colors.primary },
  selectedText: { color: '#fff' },
  note: { fontSize: 12, color: colors.subtle, marginTop: 12, textAlign: 'center' },
});
