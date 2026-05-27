/* client-only — do not import in Server Components or Server Actions */
import { type Expense } from '@/lib/types';

const STORAGE_KEY = 'expense-tracker:expenses';

export function loadExpenses(): Expense[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed as Expense[];
  } catch {
    return [];
  }
}

export function saveExpenses(expenses: Expense[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
}

export function addExpense(expense: Expense): void {
  const current = loadExpenses();
  saveExpenses([...current, expense]);
}

export function removeExpense(id: string): void {
  const current = loadExpenses();
  saveExpenses(current.filter((e) => e.id !== id));
}
