import { type Category } from '@/lib/types';

export interface RawExpenseInput {
  amount: string;
  date: string;
  category: string;
  description: string;
}

export interface ValidExpenseInput {
  amount: number;
  date: string;
  category: Category;
  description: string | undefined;
}

export type ParseResult<T> =
  | { success: true; data: T }
  | { success: false; errors: Partial<Record<string, string>> };
