'use client';

import { useState, useTransition } from 'react';
import { type Expense } from '@/lib/types';
import { formatCurrency } from '@/lib/formatters';
import { validateDeleteId } from '@/app/actions';
import { removeExpense } from '@/lib/storage';
import { useExpenses } from '@/app/_components/expense-provider';
import { Button } from '@/components/ui/button';

export interface ExpenseRowProps {
  expense: Expense;
}

export function ExpenseRow({ expense }: ExpenseRowProps) {
  const { dispatch } = useExpenses();
  const [isConfirming, setIsConfirming] = useState(false);
  const [isPending, startTransition] = useTransition();

  const handleConfirm = () => {
    startTransition(async () => {
      const result = await validateDeleteId(expense.id);
      if (result.success) {
        removeExpense(result.id);
        dispatch({ type: 'DELETE', id: result.id });
      } else {
        setIsConfirming(false);
      }
    });
  };

  return (
    <div className="flex items-center justify-between gap-4 rounded-md border border-gray-200 bg-white px-4 py-3">
      <div className="flex flex-1 items-center gap-4 min-w-0">
        <span className="w-24 shrink-0 font-semibold text-gray-900">
          {formatCurrency(expense.amount)}
        </span>
        <span className="w-28 shrink-0 text-sm text-gray-600">{expense.date}</span>
        <span className="shrink-0 rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-medium text-blue-700">
          {expense.category}
        </span>
        {expense.description && (
          <span className="truncate text-sm text-gray-500">{expense.description}</span>
        )}
      </div>

      {isConfirming ? (
        <div className="flex shrink-0 items-center gap-2">
          <span className="text-xs text-gray-600">Delete?</span>
          <Button
            variant="danger"
            size="sm"
            onClick={handleConfirm}
            disabled={isPending}
            aria-label="Confirm delete"
          >
            {isPending ? '…' : 'Confirm'}
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setIsConfirming(false)}
            disabled={isPending}
            aria-label="Cancel delete"
          >
            Cancel
          </Button>
        </div>
      ) : (
        <Button
          variant="danger"
          size="sm"
          onClick={() => setIsConfirming(true)}
          aria-label="Delete expense"
        >
          Delete
        </Button>
      )}
    </div>
  );
}
