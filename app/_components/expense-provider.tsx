'use client';

import {
  createContext,
  useContext,
  useEffect,
  useReducer,
  type Dispatch,
  type ReactNode,
} from 'react';
import { type Expense } from '@/lib/types';
import { loadExpenses } from '@/lib/storage';

export type DeleteAction = { type: 'DELETE'; id: string };

export type ExpenseAction =
  | { type: 'INIT'; expenses: Expense[] }
  | { type: 'ADD'; expense: Expense }
  | DeleteAction;

function expenseReducer(state: Expense[], action: ExpenseAction): Expense[] {
  switch (action.type) {
    case 'INIT':
      return action.expenses;
    case 'ADD':
      return [...state, action.expense];
    case 'DELETE':
      return state.filter((e) => e.id !== action.id);
    default:
      return state;
  }
}

interface ExpenseContextValue {
  expenses: Expense[];
  dispatch: Dispatch<ExpenseAction>;
}

export const ExpenseContext = createContext<ExpenseContextValue | null>(null);

export function useExpenses(): ExpenseContextValue {
  const ctx = useContext(ExpenseContext);
  if (!ctx) throw new Error('useExpenses must be used within ExpenseProvider');
  return ctx;
}

export interface ExpenseProviderProps {
  children: ReactNode;
}

export function ExpenseProvider({ children }: ExpenseProviderProps) {
  // Initial state is [] to prevent hydration mismatch; localStorage is read after mount
  const [expenses, dispatch] = useReducer(expenseReducer, []);

  useEffect(() => {
    // localStorage is browser-only — read after mount (user-session data, cannot be server-fetched)
    dispatch({ type: 'INIT', expenses: loadExpenses() });
  }, []);

  return (
    <ExpenseContext.Provider value={{ expenses, dispatch }}>
      {children}
    </ExpenseContext.Provider>
  );
}
