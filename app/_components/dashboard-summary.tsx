'use client';

import { type Expense, type Category } from '@/lib/types';
import { formatCurrency } from '@/lib/formatters';

export interface DashboardSummaryProps {
  expenses: Expense[];
}

export function DashboardSummary({ expenses }: DashboardSummaryProps) {
  const total = expenses.reduce((sum, e) => sum + e.amount, 0);

  const byCategory = expenses.reduce<Map<Category, number>>((acc, e) => {
    acc.set(e.category, (acc.get(e.category) ?? 0) + e.amount);
    return acc;
  }, new Map());

  const categoryEntries = Array.from(byCategory.entries()).sort(
    (a, b) => b[1] - a[1]
  );

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-6">
      <h2 className="text-sm font-medium text-gray-600">Page total</h2>
      <p className="mt-1 text-3xl font-bold text-gray-900">
        {formatCurrency(total)}
      </p>

      {categoryEntries.length > 0 && (
        <div className="mt-4 border-t border-gray-200 pt-4">
          <h3 className="text-xs font-medium uppercase tracking-wide text-gray-500">
            By category
          </h3>
          <dl className="mt-2 flex flex-col gap-1.5">
            {categoryEntries.map(([category, amount]) => (
              <div key={category} className="flex items-center justify-between text-sm">
                <dt className="text-gray-700">{category}</dt>
                <dd className="font-medium text-gray-900">
                  {formatCurrency(amount)}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </div>
  );
}
