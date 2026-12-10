import * as Haptics from 'expo-haptics';
import { ReactNode, useRef } from 'react';
import { Animated, Platform, Pressable, PressableProps, StyleProp, ViewStyle } from 'react-native';
import { nativeDriver } from '../theme';

interface Props extends Omit<PressableProps, 'style' | 'children'> {
  style?: StyleProp<ViewStyle>;
  /** Estilo del contenedor exterior (p. ej. flex: 1 para repartir el ancho). */
  containerStyle?: StyleProp<ViewStyle>;
  children: ReactNode;
  /** Cuánto se encoge al presionar (1 = nada). */
  scaleTo?: number;
  haptic?: 'light' | 'medium' | 'none';
}

export function haptic(kind: 'light' | 'medium' | 'success' = 'light') {
  if (Platform.OS === 'web') return;
  const run =
    kind === 'success'
      ? Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
      : Haptics.impactAsync(
          kind === 'medium' ? Haptics.ImpactFeedbackStyle.Medium : Haptics.ImpactFeedbackStyle.Light,
        );
  run.catch(() => {});
}

/** Botón que se encoge con efecto resorte al presionarlo y vibra levemente. */
export default function ScalePressable({
  style,
  containerStyle,
  children,
  scaleTo = 0.95,
  haptic: hapticKind = 'light',
  onPressIn,
  onPressOut,
  onPress,
  ...rest
}: Props) {
  const scale = useRef(new Animated.Value(1)).current;

  const springTo = (toValue: number) =>
    Animated.spring(scale, { toValue, useNativeDriver: nativeDriver, speed: 40, bounciness: 8 }).start();

  return (
    <Pressable
      {...rest}
      style={containerStyle}
      onPressIn={(e) => {
        springTo(scaleTo);
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        springTo(1);
        onPressOut?.(e);
      }}
      onPress={(e) => {
        if (hapticKind !== 'none') haptic(hapticKind);
        onPress?.(e);
      }}
    >
      <Animated.View style={[style, { transform: [{ scale }] }]}>{children}</Animated.View>
    </Pressable>
  );
}
