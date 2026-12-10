import { Ionicons } from '@expo/vector-icons';
import { ComponentProps } from 'react';
import { Platform } from 'react-native';
import { TransactionType } from './types/transaction';

export type IconName = ComponentProps<typeof Ionicons>['name'];

export const colors = {
  bg: '#f4f5fb',
  surface: '#ffffff',
  text: '#0f172a',
  muted: '#64748b',
  subtle: '#94a3b8',
  border: '#e5e7f0',
  primary: '#4f46e5',
  primaryDark: '#3730a3',
  income: '#10b981',
  incomeDark: '#047857',
  incomeSoft: '#d1fae5',
  expense: '#f43f5e',
  expenseDark: '#be123c',
  expenseSoft: '#ffe4e6',
};

export const typeTheme: Record<
  TransactionType,
  { label: string; color: string; dark: string; soft: string; icon: IconName; gradient: [string, string] }
> = {
  expense: {
    label: 'Gasto',
    color: colors.expense,
    dark: colors.expenseDark,
    soft: colors.expenseSoft,
    icon: 'arrow-down-circle',
    gradient: ['#fb7185', '#e11d48'],
  },
  income: {
    label: 'Ingreso',
    color: colors.income,
    dark: colors.incomeDark,
    soft: colors.incomeSoft,
    icon: 'arrow-up-circle',
    gradient: ['#34d399', '#059669'],
  },
};

export interface Category {
  name: string;
  icon: IconName;
}

export const categories: Record<TransactionType, Category[]> = {
  expense: [
    { name: 'Comida', icon: 'fast-food' },
    { name: 'Transporte', icon: 'car' },
    { name: 'Casa', icon: 'home' },
    { name: 'Compras', icon: 'bag-handle' },
    { name: 'Ocio', icon: 'game-controller' },
    { name: 'Salud', icon: 'medkit' },
  ],
  income: [
    { name: 'Sueldo', icon: 'briefcase' },
    { name: 'Freelance', icon: 'laptop' },
    { name: 'Inversión', icon: 'trending-up' },
    { name: 'Regalo', icon: 'gift' },
  ],
};

const allCategories = [...categories.expense, ...categories.income];

export function categoryIcon(name: string, type: TransactionType): IconName {
  const found = allCategories.find((c) => c.name.toLowerCase() === name.trim().toLowerCase());
  return found?.icon ?? (type === 'income' ? 'cash' : 'pricetag');
}

/** El driver nativo de Animated no existe en la web. */
export const nativeDriver = Platform.OS !== 'web';

export const shadow = Platform.select({
  web: { boxShadow: '0 6px 20px rgba(15, 23, 42, 0.06)' } as object,
  default: {
    shadowColor: '#0f172a',
    shadowOpacity: 0.06,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
});
