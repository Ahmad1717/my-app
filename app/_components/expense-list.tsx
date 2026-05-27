'use client';

import { type Expense } from '@/lib/types';
import { sortExpenses, getPageSlice, getTotalPages } from '@/lib/pagination';
import { ExpenseRow } from '@/app/_components/expense-row';
import { EmptyState } from '@/app/_components/empty-state';
import { Pagination } from '@/app/_components/pagination';

export interface ExpenseListProps {
  allExpenses: Expense[];
  currentPage: number;
}

export function ExpenseList({ allExpenses, currentPage }: ExpenseListProps) {
  if (allExpenses.length === 0) {
    return <EmptyState />;
  }

  const sorted = sortExpenses(allExpenses);
  const pageExpenses = getPageSlice(sorted, currentPage);
  const totalPages = getTotalPages(allExpenses.length);

  return (
    <div className="flex flex-col gap-2">
      {pageExpenses.map((expense) => (
        <ExpenseRow key={expense.id} expense={expense} />
      ))}
      <Pagination currentPage={currentPage} totalPages={totalPages} />
    </div>
  );
}
