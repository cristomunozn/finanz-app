import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef, useState } from 'react';
import { Animated, Platform, StyleSheet, Text, TextInput, View } from 'react-native';
import { categories, colors, nativeDriver, shadow, typeTheme } from '../theme';
import { NewTransaction, TransactionType } from '../types/transaction';
import ScalePressable, { haptic } from './ScalePressable';

interface Props {
  onSubmit: (data: NewTransaction) => Promise<void>;
}

const TYPES: TransactionType[] = ['expense', 'income'];
const HINTS: Record<TransactionType, string> = {
  expense: 'Dinero que sale',
  income: 'Dinero que entra',
};
const CUSTOM = '__custom__';
// En la web, quita el recuadro de foco del navegador (usamos el borde de color en su lugar).
const noWebOutline = Platform.select({ web: { outlineStyle: 'none' } as object, default: {} });

export default function TransactionForm({ onSubmit }: Props) {
  const [type, setType] = useState<TransactionType>('expense');
  // Nota opcional: si se deja vacía, el movimiento se llama como su categoría.
  const [note, setNote] = useState('');
  const [showNote, setShowNote] = useState(false);
  const [amountDigits, setAmountDigits] = useState('');
  const [category, setCategory] = useState('');
  const [customCategory, setCustomCategory] = useState('');
  const [saving, setSaving] = useState(false);
  const [justSaved, setJustSaved] = useState(false);
  const [focused, setFocused] = useState<'note' | 'custom' | null>(null);

  const theme = typeTheme[type];
  const amount = Number(amountDigits || 0);
  const amountText = amount > 0 ? amount.toLocaleString('es-CL') : '';
  // El campo crece con el número para que el signo quede pegado y todo centrado.
  const amountWidth = Math.max(1, amountText.length) * 25 + 8;
  const finalCategory = category === CUSTOM ? customCategory.trim() : category;
  const canSubmit = amount > 0 && finalCategory.length > 0 && !saving;

  // --- Selector Gasto / Ingreso con indicador deslizante ---
  const [toggleWidth, setToggleWidth] = useState(0);
  const pos = useRef(new Animated.Value(0)).current; // 0 = gasto, 1 = ingreso
  useEffect(() => {
    Animated.spring(pos, {
      toValue: type === 'income' ? 1 : 0,
      useNativeDriver: nativeDriver,
      speed: 18,
      bounciness: 9,
    }).start();
  }, [type, pos]);
  const segment = (toggleWidth - 12) / 2;
  const translateX = pos.interpolate({ inputRange: [0, 1], outputRange: [0, segment] });

  // --- Animación del monto al cambiar de tipo ---
  const bump = useRef(new Animated.Value(1)).current;
  function selectType(t: TransactionType) {
    if (t === type) return;
    setType(t);
    if (category !== CUSTOM) setCategory('');
    bump.setValue(0.85);
    Animated.spring(bump, { toValue: 1, useNativeDriver: nativeDriver, bounciness: 14 }).start();
  }

  function handleAmount(text: string) {
    setAmountDigits(text.replace(/\D/g, '').replace(/^0+/, '').slice(0, 12));
  }

  async function handleSubmit() {
    if (!canSubmit) return;
    setSaving(true);
    try {
      await onSubmit({ description: note.trim() || finalCategory, amount, category: finalCategory, type });
      setNote('');
      setShowNote(false);
      setAmountDigits('');
      setCategory('');
      setCustomCategory('');
      haptic('success');
      setJustSaved(true);
      setTimeout(() => setJustSaved(false), 1400);
    } catch {
      // El error ya se mostró en pantalla; se conservan los datos para reintentar.
    } finally {
      setSaving(false);
    }
  }

  const buttonLabel = saving
    ? 'Guardando…'
    : justSaved
      ? '¡Guardado!'
      : finalCategory
        ? `Agregar ${theme.label.toLowerCase()} · ${finalCategory}`
        : `Agregar ${theme.label.toLowerCase()}`;
  const hint = amount <= 0 ? 'Escribe el monto' : !finalCategory ? 'Elige una categoría' : null;

  return (
    <View style={[styles.card, shadow]}>
      <View style={styles.toggle} onLayout={(e) => setToggleWidth(e.nativeEvent.layout.width)}>
        {toggleWidth > 0 && (
          <Animated.View style={[styles.indicator, { width: segment, transform: [{ translateX }] }]}>
            {TYPES.map((t, i) => (
              <Animated.View
                key={t}
                style={[
                  StyleSheet.absoluteFill,
                  { opacity: pos.interpolate({ inputRange: [0, 1], outputRange: i === 0 ? [1, 0] : [0, 1] }) },
                ]}
              >
                <LinearGradient
                  colors={typeTheme[t].gradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.indicatorFill}
                />
              </Animated.View>
            ))}
          </Animated.View>
        )}
        {TYPES.map((t) => {
          const active = t === type;
          return (
            <ScalePressable
              key={t}
              onPress={() => selectType(t)}
              style={styles.segment}
              containerStyle={styles.segmentContainer}
              scaleTo={0.92}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              accessibilityLabel={typeTheme[t].label}
            >
              <Ionicons name={typeTheme[t].icon} size={26} color={active ? '#fff' : typeTheme[t].color} />
              <View>
                <Text style={[styles.segmentLabel, active && styles.textOnColor]}>{typeTheme[t].label}</Text>
                <Text style={[styles.segmentHint, active && styles.hintOnColor]}>{HINTS[t]}</Text>
              </View>
            </ScalePressable>
          );
        })}
      </View>

      <Animated.View style={[styles.amountBox, { backgroundColor: theme.soft, transform: [{ scale: bump }] }]}>
        <Text style={[styles.amountSign, { color: theme.dark }]} numberOfLines={1}>
          {type === 'income' ? '+' : '−'}$
        </Text>
        <TextInput
          style={[styles.amountInput, { color: theme.dark, width: amountWidth }]}
          placeholder="0"
          placeholderTextColor={theme.color + '80'}
          keyboardType="number-pad"
          value={amountText}
          onChangeText={handleAmount}
          accessibilityLabel="Monto"
        />
      </Animated.View>

      <Text style={styles.sectionLabel}>{type === 'expense' ? '¿En qué?' : '¿De dónde?'}</Text>
      <View style={styles.grid}>
        {[...categories[type], { name: CUSTOM, icon: 'add' as const }].map((c) => {
          const selected = category === c.name;
          return (
            <ScalePressable
              key={c.name}
              onPress={() => setCategory(selected ? '' : c.name)}
              containerStyle={styles.tileWrap}
              style={[styles.tile, selected && { backgroundColor: theme.color, borderColor: theme.color }]}
              scaleTo={0.9}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              accessibilityLabel={c.name === CUSTOM ? 'Otra categoría' : c.name}
            >
              <View style={[styles.tileIcon, { backgroundColor: selected ? 'rgba(255,255,255,0.25)' : theme.soft }]}>
                <Ionicons name={c.icon} size={22} color={selected ? '#fff' : theme.dark} />
              </View>
              <Text style={[styles.tileText, selected && styles.textOnColor]} numberOfLines={1}>
                {c.name === CUSTOM ? 'Otra' : c.name}
              </Text>
            </ScalePressable>
          );
        })}
      </View>
      {category === CUSTOM && (
        <View style={[styles.inputRow, focused === 'custom' && { borderColor: theme.color }]}>
          <Ionicons name="pricetag-outline" size={20} color={focused === 'custom' ? theme.color : colors.subtle} />
          <TextInput
            style={styles.input}
            placeholder="Nombre de la categoría"
            placeholderTextColor={colors.subtle}
            value={customCategory}
            onChangeText={setCustomCategory}
            onFocus={() => setFocused('custom')}
            onBlur={() => setFocused(null)}
            autoFocus
          />
        </View>
      )}

      {showNote ? (
        <View style={[styles.inputRow, focused === 'note' && { borderColor: theme.color }]}>
          <Ionicons name="create-outline" size={20} color={focused === 'note' ? theme.color : colors.subtle} />
          <TextInput
            style={styles.input}
            placeholder={finalCategory ? `Nota (si no, se guarda como "${finalCategory}")` : 'Nota opcional'}
            placeholderTextColor={colors.subtle}
            value={note}
            onChangeText={setNote}
            onFocus={() => setFocused('note')}
            onBlur={() => setFocused(null)}
            returnKeyType="done"
            onSubmitEditing={handleSubmit}
            autoFocus
          />
        </View>
      ) : (
        <ScalePressable onPress={() => setShowNote(true)} style={styles.noteLink} accessibilityRole="button" haptic="none">
          <Ionicons name="create-outline" size={16} color={colors.muted} />
          <Text style={styles.noteLinkText}>Agregar nota (opcional)</Text>
        </ScalePressable>
      )}

      {hint && !justSaved && <Text style={styles.hint}>{hint}</Text>}
      <ScalePressable
        onPress={handleSubmit}
        disabled={!canSubmit}
        haptic="medium"
        style={[styles.submitWrap, !canSubmit && !justSaved && styles.disabled]}
        accessibilityRole="button"
      >
        <LinearGradient
          colors={theme.gradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.submit}
        >
          <Ionicons name={justSaved ? 'checkmark-circle' : 'add-circle'} size={22} color="#fff" />
          <Text style={styles.submitText}>{buttonLabel}</Text>
        </LinearGradient>
      </ScalePressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderRadius: 24, padding: 16, marginBottom: 24, gap: 14 },
  toggle: {
    flexDirection: 'row',
    backgroundColor: colors.bg,
    borderRadius: 20,
    padding: 6,
  },
  indicator: { position: 'absolute', top: 6, bottom: 6, left: 6, borderRadius: 16, overflow: 'hidden' },
  indicatorFill: { flex: 1 },
  segmentContainer: { flex: 1 },
  segment: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 14,
  },
  segmentLabel: { fontSize: 16, fontWeight: '800', color: colors.text },
  segmentHint: { fontSize: 11, color: colors.muted, marginTop: 1 },
  textOnColor: { color: '#fff' },
  hintOnColor: { color: 'rgba(255,255,255,0.85)' },
  amountBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
    paddingVertical: 18,
    paddingHorizontal: 16,
  },
  amountSign: { fontSize: 28, fontWeight: '700', marginRight: 4 },
  amountInput: { fontSize: 40, fontWeight: '800', textAlign: 'left', padding: 0, maxWidth: '85%', ...noWebOutline },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    paddingHorizontal: 14,
  },
  input: { flex: 1, fontSize: 16, paddingVertical: 14, color: colors.text, ...noWebOutline },
  sectionLabel: { fontSize: 13, fontWeight: '700', color: colors.muted, marginBottom: -4 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -4 },
  tileWrap: { width: '25%', padding: 4 },
  tile: {
    alignItems: 'center',
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 4,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  tileIcon: { width: 40, height: 40, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  tileText: { fontSize: 12, fontWeight: '700', color: colors.text },
  noteLink: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', paddingVertical: 2 },
  noteLinkText: { fontSize: 13, fontWeight: '600', color: colors.muted },
  hint: { fontSize: 12, color: colors.muted, textAlign: 'center', marginBottom: -6 },
  submitWrap: { borderRadius: 18, overflow: 'hidden' },
  disabled: { opacity: 0.45 },
  submit: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
  },
  submitText: { color: '#fff', fontWeight: '800', fontSize: 17 },
});
