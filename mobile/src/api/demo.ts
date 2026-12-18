import AsyncStorage from '@react-native-async-storage/async-storage';
import { Goal, NewGoal } from '../types/goal';
import { NewTransaction, Summary, Transaction } from '../types/transaction';
import { IS_DEMO } from './client';
import { seedDemoData } from './demoSeed';

/**
 * "Backend" local: misma interfaz que la API, pero guarda en el dispositivo
 * (localStorage en el navegador). Lo usan la demo web, que parte con datos de
 * ejemplo, y las versiones con `localOnly` (personalization.ts), que parten vacías.
 */
const KEY = IS_DEMO ? 'finanz.demo.data' : 'finanz.local.data';
const initialData = (): DemoData => (IS_DEMO ? seedDemoData(new Date()) : { transactions: [], goals: [] });

interface DemoData {
  transactions: Transaction[];
  goals: Goal[];
}

let data: DemoData | null = null;

async function load(): Promise<DemoData> {
  if (data) return data;
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (raw) data = JSON.parse(raw) as DemoData;
  } catch {
    // datos corruptos: se vuelven a generar
  }
  if (!data) {
    data = initialData();
    await save();
  }
  return data;
}

async function save() {
  if (data) await AsyncStorage.setItem(KEY, JSON.stringify(data)).catch(() => {});
}

const newId = (prefix: string) => `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
const byDateDesc = (a: Transaction, b: Transaction) => b.date.localeCompare(a.date);

/** Borra lo hecho en la demo y vuelve a los datos de ejemplo. */
export async function resetDemo() {
  data = seedDemoData(new Date());
  await save();
}

export const demoTransactionsApi = {
  async list(): Promise<Transaction[]> {
    return [...(await load()).transactions].sort(byDateDesc);
  },

  async summary(): Promise<Summary> {
    const { transactions } = await load();
    const income = transactions.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
    const expense = transactions.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
    return { income, expense, balance: income - expense };
  },

  async create(input: NewTransaction): Promise<Transaction> {
    if (!(input.amount > 0)) throw new Error('amount debe ser un número mayor a 0');
    const d = await load();
    const tx: Transaction = {
      id: newId('tx'),
      description: input.description.trim() || input.category,
      amount: input.amount,
      type: input.type,
      category: input.category.trim() || 'General',
      date: input.date ?? new Date().toISOString(),
    };
    d.transactions.push(tx);
    await save();
    return tx;
  },

  async remove(id: string): Promise<void> {
    const d = await load();
    const before = d.transactions.length;
    d.transactions = d.transactions.filter((t) => t.id !== id);
    if (d.transactions.length === before) throw new Error('Transacción no encontrada');
    await save();
  },
};

export const demoGoalsApi = {
  async list(): Promise<Goal[]> {
    return [...(await load()).goals];
  },

  async create(input: NewGoal): Promise<Goal> {
    const d = await load();
    const goal: Goal = { id: newId('goal'), saved: 0, createdAt: new Date().toISOString(), ...input };
    d.goals.push(goal);
    await save();
    return goal;
  },

  async remove(id: string): Promise<void> {
    const d = await load();
    d.goals = d.goals.filter((g) => g.id !== id);
    await save();
  },

  async contribute(id: string, amount: number): Promise<Goal> {
    const d = await load();
    const goal = d.goals.find((g) => g.id === id);
    if (!goal) throw new Error('Meta no encontrada');
    goal.saved = Math.max(0, goal.saved + amount);
    await save();
    return { ...goal };
  },
};
