import { useEffect, useRef } from 'react';
import { Animated, Easing, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, nativeDriver } from '../theme';
import { haptic } from './ScalePressable';

interface Props {
  /** Nombre de la meta cumplida; null = oculto. */
  goalName: string | null;
  onClose: () => void;
}

const PIECES = ['🎉', '✨', '💰', '🎊', '⭐', '💸', '🥳', '✨', '🎉', '💰', '🎊', '⭐'];

/** Pantalla de festejo con "confeti" de emojis al cumplir una meta. */
export default function Celebration({ goalName, onClose }: Props) {
  const visible = goalName !== null;
  const pop = useRef(new Animated.Value(0)).current;
  const burst = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!visible) return;
    haptic('success');
    pop.setValue(0);
    burst.setValue(0);
    Animated.parallel([
      Animated.spring(pop, { toValue: 1, useNativeDriver: nativeDriver, bounciness: 14 }),
      Animated.timing(burst, { toValue: 1, duration: 1400, easing: Easing.out(Easing.cubic), useNativeDriver: nativeDriver }),
    ]).start();
  }, [visible, pop, burst]);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <View style={styles.center}>
          {PIECES.map((p, i) => {
            const angle = (i / PIECES.length) * Math.PI * 2;
            const dist = 130 + (i % 3) * 30;
            return (
              <Animated.Text
                key={i}
                style={[
                  styles.piece,
                  {
                    opacity: burst.interpolate({ inputRange: [0, 0.2, 0.8, 1], outputRange: [0, 1, 1, 0] }),
                    transform: [
                      { translateX: burst.interpolate({ inputRange: [0, 1], outputRange: [0, Math.cos(angle) * dist] }) },
                      { translateY: burst.interpolate({ inputRange: [0, 1], outputRange: [0, Math.sin(angle) * dist + 40] }) },
                      { rotate: burst.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${(i % 2 ? 1 : -1) * 240}deg`] }) },
                    ],
                  },
                ]}
              >
                {p}
              </Animated.Text>
            );
          })}
          <Animated.View style={[styles.card, { transform: [{ scale: pop }] }]}>
            <Text style={styles.emoji}>🏆</Text>
            <Text style={styles.title}>¡Meta cumplida!</Text>
            <Text style={styles.text}>
              Completaste <Text style={styles.bold}>{goalName}</Text>. ¡Bien hecho!
            </Text>
            <Text style={styles.hint}>Toca para continuar</Text>
          </Animated.View>
        </View>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(15, 23, 42, 0.6)', alignItems: 'center', justifyContent: 'center' },
  center: { alignItems: 'center', justifyContent: 'center' },
  piece: { position: 'absolute', fontSize: 30 },
  card: { backgroundColor: colors.surface, borderRadius: 28, paddingVertical: 28, paddingHorizontal: 32, alignItems: 'center', maxWidth: 320 },
  emoji: { fontSize: 56 },
  title: { fontSize: 24, fontWeight: '800', color: colors.text, marginTop: 8 },
  text: { fontSize: 15, color: colors.muted, textAlign: 'center', marginTop: 6 },
  bold: { fontWeight: '800', color: colors.text },
  hint: { fontSize: 12, color: colors.subtle, marginTop: 16 },
});
