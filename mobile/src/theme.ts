import { Ionicons } from '@expo/vector-icons';
import { ComponentProps } from 'react';
import { Platform } from 'react-native';
import { TransactionType } from './types/transaction';
import { PERSONALIZATION } from './personalization';

export type IconName = ComponentProps<typeof Ionicons>['name'];

const palettes = {
  default: {
    bg: '#f4f5fb',
    surface: '#ffffff',
    text: '#0f172a',
    muted: '#64748b',
    subtle: '#94a3b8',
    border: '#e5e7f0',
    primary: '#4f46e5',
    primaryDark: '#3730a3',
    /** Fondo suave de botones secundarios y chips. */
    primarySoft: '#e0e7ff',
    primaryTint: '#eef2ff',
    income: '#10b981',
    incomeDark: '#047857',
    incomeSoft: '#d1fae5',
    expense: '#f43f5e',
    expenseDark: '#be123c',
    expenseSoft: '#ffe4e6',
    warn: '#f59e0b',
    warnDark: '#b45309',
    fire: '#f97316',
    gold: '#eab308',
    incomeGradient: ['#34d399', '#059669'] as [string, string],
    expenseGradient: ['#fb7185', '#e11d48'] as [string, string],
    summaryGradient: ['#6366f1', '#4338ca', '#312e81'] as [string, string, string],
    summaryIncome: '#34d399',
    summaryExpense: '#fb7185',
    summaryNegative: '#fecdd3',
    /** Colores de categorías en estadísticas y de metas. */
    chart: ['#6366f1', '#f43f5e', '#f59e0b', '#0ea5e9', '#10b981', '#8b5cf6', '#ec4899', '#64748b'],
  },
  /** Beige, rosa y verde pastel. */
  pastel: {
    bg: '#f6efe6',
    surface: '#fffbf6',
    text: '#3d3330',
    muted: '#857770',
    subtle: '#b0a39a',
    border: '#ece0d2',
    primary: '#c06e86',
    primaryDark: '#8e4a5f',
    primarySoft: '#f7dfe5',
    primaryTint: '#fbedf0',
    income: '#79a98a',
    incomeDark: '#4b7a5c',
    incomeSoft: '#deede2',
    expense: '#de8a7e',
    expenseDark: '#a9564a',
    expenseSoft: '#fbe4df',
    warn: '#e0b25c',
    warnDark: '#99722a',
    fire: '#eb9a6b',
    gold: '#d9b04c',
    incomeGradient: ['#9cc4a8', '#6b9c7c'] as [string, string],
    expenseGradient: ['#eba79c', '#cf7a6e'] as [string, string],
    summaryGradient: ['#e0a0b2', '#c67990', '#a65f76'] as [string, string, string],
    summaryIncome: '#c9ecd2',
    summaryExpense: '#ffd6cf',
    summaryNegative: '#ffe1d9',
    chart: ['#c06e86', '#79a98a', '#e3a07c', '#8fafd0', '#b89bd0', '#d9b04c', '#8fc1b4', '#b3a294'],
  },
};

export const colors = palettes[PERSONALIZATION.palette];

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
    gradient: colors.expenseGradient,
  },
  income: {
    label: 'Ingreso',
    color: colors.income,
    dark: colors.incomeDark,
    soft: colors.incomeSoft,
    icon: 'arrow-up-circle',
    gradient: colors.incomeGradient,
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
    shadowColor: colors.text,
    shadowOpacity: 0.06,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
});
