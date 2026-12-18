import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Platform, StyleSheet, Text, TextInput, View } from 'react-native';
import { colors, IconName } from '../theme';
import { Goal, NewGoal } from '../types/goal';
import { digitsOnly, formatDigits, formatMoney } from '../utils/format';
import ScalePressable from './ScalePressable';
import Sheet from './Sheet';

export type GoalSheetMode = { kind: 'create' } | { kind: 'manage'; goal: Goal; color: string } | null;

interface Props {
  mode: GoalSheetMode;
  /** Dinero disponible para apartar (balance − lo ya apartado en metas). */
  available: number;
  onClose: () => void;
  onCreate: (data: NewGoal) => Promise<void>;
  onContribute: (goal: Goal, amount: number) => Promise<void>;
  onDelete: (goal: Goal) => Promise<void>;
}

const ICONS: IconName[] = [
  'airplane', 'laptop', 'home', 'car', 'school', 'gift',
  'heart', 'shield-checkmark', 'game-controller', 'bicycle', 'paw', 'star',
];

const noWebOutline = Platform.select({ web: { outlineStyle: 'none' } as object, default: {} });

function errorText(e: unknown) {
  return e instanceof Error ? e.message : 'No se pudo conectar con el servidor';
}

export default function GoalSheet(props: Props) {
  const { mode, onClose } = props;
  return (
    <Sheet visible={mode !== null} onClose={onClose}>
      {mode?.kind === 'create' && <CreateGoal key="create" {...props} />}
      {mode?.kind === 'manage' && <ManageGoal key={mode.goal.id} {...props} goal={mode.goal} color={mode.color} />}
    </Sheet>
  );
}

function CreateGoal({ onCreate, onClose }: Props) {
  const [name, setName] = useState('');
  const [target, setTarget] = useState('');
  const [icon, setIcon] = useState<IconName>('airplane');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const canSave = name.trim().length > 0 && Number(target) > 0 && !saving;

  async function save() {
    if (!canSave) return;
    setSaving(true);
    setError(null);
    try {
      await onCreate({ name: name.trim(), target: Number(target), icon });
      onClose();
    } catch (e) {
      setError(errorText(e));
    } finally {
      setSaving(false);
    }
  }

  return (
    <View style={styles.body}>
      <Text style={styles.title}>Nueva meta</Text>
      <Text style={styles.label}>¿Para qué estás ahorrando?</Text>
      <TextInput
        style={styles.input}
        placeholder="Ej: Viaje a San Pedro"
        placeholderTextColor={colors.subtle}
        value={name}
        onChangeText={setName}
        maxLength={60}
        autoFocus
      />
      <Text style={styles.label}>¿Cuánto necesitas?</Text>
      <View style={styles.amountRow}>
        <Text style={styles.amountSign}>$</Text>
        <TextInput
          style={styles.amountInput}
          placeholder="0"
          placeholderTextColor={colors.subtle}
          keyboardType="number-pad"
          value={formatDigits(target)}
          onChangeText={(t) => setTarget(digitsOnly(t))}
          accessibilityLabel="Monto de la meta"
        />
      </View>
      <Text style={styles.label}>Elige un icono</Text>
      <View style={styles.icons}>
        {ICONS.map((i) => (
          <ScalePressable
            key={i}
            onPress={() => setIcon(i)}
            containerStyle={styles.iconWrap}
            style={[styles.iconCell, icon === i && styles.iconSelected]}
            scaleTo={0.85}
            accessibilityRole="button"
            accessibilityLabel={i}
          >
            <Ionicons name={i} size={22} color={icon === i ? '#fff' : colors.primary} />
          </ScalePressable>
        ))}
      </View>
      {error && <Text style={styles.error}>{error}</Text>}
      <ScalePressable
        onPress={save}
        disabled={!canSave}
        haptic="medium"
        style={[styles.primary, { backgroundColor: colors.primary }, !canSave && styles.disabled]}
        accessibilityRole="button"
      >
        <Ionicons name="flag" size={18} color="#fff" />
        <Text style={styles.primaryText}>{saving ? 'Creando…' : 'Crear meta'}</Text>
      </ScalePressable>
    </View>
  );
}

function ManageGoal({
  goal,
  color,
  available,
  onContribute,
  onDelete,
  onClose,
}: Props & { goal: Goal; color: string }) {
  const [action, setAction] = useState<'add' | 'withdraw'>('add');
  const [amount, setAmount] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    setAmount('');
    setError(null);
  }, [action]);

  const remaining = Math.max(0, goal.target - goal.saved);
  const value = Number(amount || 0);
  const max = action === 'add' ? Math.max(0, Math.floor(available)) : goal.saved;
  const tooMuch = value > max;
  const canSave = value > 0 && !tooMuch && !saving;

  const quick =
    action === 'add'
      ? [5000, 10000, 20000, 50000].filter((q) => q <= max)
      : [5000, 10000, 20000].filter((q) => q <= goal.saved);
  const allLabel = action === 'add' ? 'Lo que falta' : 'Todo';
  const allValue = action === 'add' ? Math.min(remaining, max) : goal.saved;

  async function save() {
    if (!canSave) return;
    setSaving(true);
    setError(null);
    try {
      await onContribute(goal, action === 'add' ? value : -value);
      onClose();
    } catch (e) {
      setError(errorText(e));
    } finally {
      setSaving(false);
    }
  }

  async function remove() {
    setSaving(true);
    setError(null);
    try {
      await onDelete(goal);
      onClose();
    } catch (e) {
      setError(errorText(e));
      setSaving(false);
    }
  }

  return (
    <View style={styles.body}>
      <View style={styles.goalHeader}>
        <View style={[styles.goalIcon, { backgroundColor: color + '1f' }]}>
          <Ionicons name={goal.icon as IconName} size={26} color={color} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>{goal.name}</Text>
          <Text style={styles.goalAmounts}>
            {formatMoney(goal.saved)} de {formatMoney(goal.target)}
            {remaining > 0 ? ` · te faltan ${formatMoney(remaining)}` : ' · ¡cumplida! 🎉'}
          </Text>
        </View>
      </View>

      <View style={styles.segment}>
        {(['add', 'withdraw'] as const).map((a) => (
          <ScalePressable
            key={a}
            onPress={() => setAction(a)}
            containerStyle={{ flex: 1 }}
            style={[styles.segmentBtn, action === a && { backgroundColor: color }]}
            accessibilityRole="button"
            accessibilityState={{ selected: action === a }}
          >
            <Ionicons
              name={a === 'add' ? 'arrow-down-circle' : 'arrow-up-circle'}
              size={18}
              color={action === a ? '#fff' : colors.muted}
            />
            <Text style={[styles.segmentText, action === a && styles.segmentTextOn]}>
              {a === 'add' ? 'Abonar' : 'Retirar'}
            </Text>
          </ScalePressable>
        ))}
      </View>

      <View style={[styles.amountRow, styles.amountBig, { borderColor: tooMuch ? colors.expense : color }]}>
        <Text style={[styles.amountSign, { color }]}>$</Text>
        <TextInput
          style={[styles.amountInput, styles.amountInputBig, { color }]}
          placeholder="0"
          placeholderTextColor={colors.subtle}
          keyboardType="number-pad"
          value={formatDigits(amount)}
          onChangeText={(t) => setAmount(digitsOnly(t))}
          accessibilityLabel={action === 'add' ? 'Monto a abonar' : 'Monto a retirar'}
        />
      </View>
      <Text style={[styles.helper, tooMuch && { color: colors.expenseDark }]}>
        {action === 'add'
          ? tooMuch
            ? `Solo tienes ${formatMoney(max)} disponibles para apartar`
            : `Disponible para apartar: ${formatMoney(max)}`
          : tooMuch
            ? `Solo hay ${formatMoney(max)} en esta meta`
            : 'El dinero retirado vuelve a tu presupuesto diario'}
      </Text>

      <View style={styles.quick}>
        {quick.map((q) => (
          <ScalePressable key={q} onPress={() => setAmount(String(q))} style={styles.chip} scaleTo={0.9} accessibilityRole="button">
            <Text style={styles.chipText}>{formatMoney(q)}</Text>
          </ScalePressable>
        ))}
        {allValue > 0 && (
          <ScalePressable
            onPress={() => setAmount(String(Math.floor(allValue)))}
            style={[styles.chip, { borderColor: color }]}
            scaleTo={0.9}
            accessibilityRole="button"
          >
            <Text style={[styles.chipText, { color }]}>{allLabel}</Text>
          </ScalePressable>
        )}
      </View>

      {error && <Text style={styles.error}>{error}</Text>}

      <ScalePressable
        onPress={save}
        disabled={!canSave}
        haptic="medium"
        style={[styles.primary, { backgroundColor: color }, !canSave && styles.disabled]}
        accessibilityRole="button"
      >
        <Ionicons name={action === 'add' ? 'add-circle' : 'remove-circle'} size={18} color="#fff" />
        <Text style={styles.primaryText}>
          {saving ? 'Guardando…' : `${action === 'add' ? 'Abonar' : 'Retirar'}${value > 0 ? ' ' + formatMoney(value) : ''}`}
        </Text>
      </ScalePressable>

      {confirmDelete ? (
        <View style={styles.confirm}>
          <Text style={styles.confirmText}>
            ¿Eliminar esta meta?
            {goal.saved > 0 ? ` Los ${formatMoney(goal.saved)} apartados volverán a estar disponibles.` : ''}
          </Text>
          <View style={styles.confirmRow}>
            <ScalePressable onPress={() => setConfirmDelete(false)} containerStyle={{ flex: 1 }} style={styles.confirmCancel}>
              <Text style={styles.confirmCancelText}>Cancelar</Text>
            </ScalePressable>
            <ScalePressable onPress={remove} disabled={saving} containerStyle={{ flex: 1 }} style={styles.confirmDelete}>
              <Text style={styles.confirmDeleteText}>Eliminar</Text>
            </ScalePressable>
          </View>
        </View>
      ) : (
        <ScalePressable onPress={() => setConfirmDelete(true)} style={styles.deleteLink} accessibilityRole="button">
          <Ionicons name="trash-outline" size={16} color={colors.expense} />
          <Text style={styles.deleteText}>Eliminar meta</Text>
        </ScalePressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  body: { gap: 10 },
  title: { fontSize: 20, fontWeight: '800', color: colors.text },
  label: { fontSize: 13, fontWeight: '700', color: colors.muted, marginTop: 6 },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 16,
    color: colors.text,
    ...noWebOutline,
  },
  amountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    paddingHorizontal: 14,
  },
  amountBig: { borderWidth: 2, paddingVertical: 6 },
  amountSign: { fontSize: 20, fontWeight: '700', color: colors.muted, marginRight: 6 },
  amountInput: { flex: 1, fontSize: 20, fontWeight: '700', paddingVertical: 12, color: colors.text, ...noWebOutline },
  amountInputBig: { fontSize: 30, fontWeight: '800' },
  icons: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -4 },
  iconWrap: { width: `${100 / 6}%`, padding: 4 },
  iconCell: { aspectRatio: 1, borderRadius: 14, backgroundColor: colors.primaryTint, alignItems: 'center', justifyContent: 'center' },
  iconSelected: { backgroundColor: colors.primary },
  primary: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 18,
    paddingVertical: 15,
    marginTop: 6,
  },
  primaryText: { color: '#fff', fontWeight: '800', fontSize: 16 },
  disabled: { opacity: 0.45 },
  error: { color: colors.expenseDark, fontWeight: '600', backgroundColor: colors.expenseSoft, padding: 10, borderRadius: 12 },
  goalHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 4 },
  goalIcon: { width: 52, height: 52, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  goalAmounts: { fontSize: 13, color: colors.muted, marginTop: 2 },
  segment: { flexDirection: 'row', gap: 8, backgroundColor: colors.bg, padding: 5, borderRadius: 16 },
  segmentBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 10, borderRadius: 12 },
  segmentText: { fontWeight: '700', color: colors.muted },
  segmentTextOn: { color: '#fff' },
  helper: { fontSize: 12, color: colors.muted, marginTop: -4 },
  quick: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  chipText: { fontWeight: '700', color: colors.text, fontSize: 13 },
  deleteLink: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 10 },
  deleteText: { color: colors.expense, fontWeight: '700' },
  confirm: { backgroundColor: colors.expenseSoft, borderRadius: 16, padding: 12, gap: 10 },
  confirmText: { color: colors.expenseDark, fontWeight: '600' },
  confirmRow: { flexDirection: 'row', gap: 8 },
  confirmCancel: { backgroundColor: colors.surface, borderRadius: 12, paddingVertical: 10, alignItems: 'center' },
  confirmCancelText: { fontWeight: '700', color: colors.text },
  confirmDelete: { backgroundColor: colors.expense, borderRadius: 12, paddingVertical: 10, alignItems: 'center' },
  confirmDeleteText: { fontWeight: '800', color: '#fff' },
});
