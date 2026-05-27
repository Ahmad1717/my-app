'use client';

import { useExpenses } from '@/app/_components/expense-provider';
import { ExpenseForm } from '@/app/_components/expense-form';
import { ExpenseList } from '@/app/_components/expense-list';
import { DashboardSummary } from '@/app/_components/dashboard-summary';
import { sortExpenses, getPageSlice } from '@/lib/pagination';

export interface DashboardClientProps {
  categories: string[];
  initialPage: number;
}

export function DashboardClient({ categories, initialPage }: DashboardClientProps) {
  const { expenses } = useExpenses();
  const currentPage = initialPage;

  const pageExpenses = getPageSlice(sortExpenses(expenses), currentPage);

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8">
      <h1 className="mb-8 text-2xl font-bold text-gray-900">Expense Tracker</h1>
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[360px_1fr]">
        <aside className="flex flex-col gap-6">
          <ExpenseForm categories={categories} />
          <DashboardSummary expenses={pageExpenses} />
        </aside>
        <main>
          <h2 className="mb-4 text-lg font-semibold text-gray-900">
            Expenses ({expenses.length})
          </h2>
          <ExpenseList allExpenses={expenses} currentPage={currentPage} />
        </main>
      </div>
    </div>
  );
}
