export type Category =
  | 'Food'
  | 'Transport'
  | 'Entertainment'
  | 'Health'
  | 'Housing'
  | 'Shopping'
  | 'Other';

export const CATEGORIES: Category[] = [
  'Food',
  'Transport',
  'Entertainment',
  'Health',
  'Housing',
  'Shopping',
  'Other',
];

export interface Expense {
  id: string;
  amount: number;
  date: string;
  category: Category;
  description?: string;
  createdAt: string;
}
