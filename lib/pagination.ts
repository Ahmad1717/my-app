import { type Expense } from '@/lib/types';

export const PAGE_SIZE = 10;

export function sortExpenses(expenses: Expense[]): Expense[] {
  return [...expenses].sort((a, b) => {
    if (a.date !== b.date) return b.date.localeCompare(a.date);
    return b.createdAt.localeCompare(a.createdAt);
  });
}

export function getPageSlice(sorted: Expense[], currentPage: number): Expense[] {
  const start = (currentPage - 1) * PAGE_SIZE;
  return sorted.slice(start, start + PAGE_SIZE);
}

export function getTotalPages(totalCount: number): number {
  return Math.max(1, Math.ceil(totalCount / PAGE_SIZE));
}
