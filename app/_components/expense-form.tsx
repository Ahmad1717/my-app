'use client';

import { useRef, useState, useTransition } from 'react';
import { validateExpense } from '@/app/actions';
import { addExpense } from '@/lib/storage';
import { useExpenses } from '@/app/_components/expense-provider';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';

export interface ExpenseFormProps {
  categories: string[];
}

type FieldErrors = Partial<Record<'amount' | 'date' | 'category', string>>;

export function ExpenseForm({ categories }: ExpenseFormProps) {
  const { dispatch } = useExpenses();
  const formRef = useRef<HTMLFormElement>(null);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [isPending, startTransition] = useTransition();

  const today = new Date().toISOString().split('T')[0];

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    setErrors({});

    startTransition(async () => {
      const result = await validateExpense(formData);
      if (result.success) {
        addExpense(result.expense);
        dispatch({ type: 'ADD', expense: result.expense });
        formRef.current?.reset();
      } else {
        setErrors(result.errors);
      }
    });
  };

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      className="flex flex-col gap-4 rounded-lg border border-gray-200 bg-white p-6"
    >
      <h2 className="text-lg font-semibold text-gray-900">Add Expense</h2>

      <Input
        label="Amount ($)"
        name="amount"
        type="number"
        step="0.01"
        min="0.01"
        placeholder="0.00"
        error={errors.amount}
        required
      />

      <Input
        label="Date"
        name="date"
        type="date"
        defaultValue={today}
        error={errors.date}
        required
      />

      <Select
        label="Category"
        name="category"
        options={categories}
        error={errors.category}
        required
      />

      <Input
        label="Description (optional)"
        name="description"
        type="text"
        placeholder="What was this for?"
      />

      <Button type="submit" variant="primary" disabled={isPending}>
        {isPending ? 'Saving…' : 'Add Expense'}
      </Button>
    </form>
  );
}
