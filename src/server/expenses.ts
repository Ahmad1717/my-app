import { type Expense } from '@/lib/types';
import { isValidCategory } from '@/src/server/categories';
import {
  type RawExpenseInput,
  type ValidExpenseInput,
  type ParseResult,
} from '@/src/server/types';

export function parseExpenseInput(
  data: RawExpenseInput
): ParseResult<ValidExpenseInput> {
  const errors: Partial<Record<string, string>> = {};

  const amountNum = parseFloat(data.amount);
  if (!data.amount.trim()) {
    errors.amount = 'Amount is required';
  } else if (isNaN(amountNum) || !isFinite(amountNum)) {
    errors.amount = 'Amount must be a valid number';
  } else if (amountNum <= 0) {
    errors.amount = 'Amount must be greater than zero';
  }

  if (!data.date.trim()) {
    errors.date = 'Date is required';
  } else if (isNaN(new Date(data.date).getTime())) {
    errors.date = 'Date must be a valid date';
  }

  if (!data.category || !isValidCategory(data.category)) {
    errors.category = 'Category is required';
  }

  if (Object.keys(errors).length > 0) {
    return { success: false, errors };
  }

  return {
    success: true,
    data: {
      amount: amountNum,
      date: data.date,
      // isValidCategory() confirmed above; TS cannot narrow across error-accumulation pattern
      category: data.category as ValidExpenseInput['category'],
      description: data.description.trim() || undefined,
    },
  };
}

export function buildExpense(input: ValidExpenseInput): Expense {
  return {
    id: crypto.randomUUID(),
    amount: input.amount,
    date: input.date,
    category: input.category,
    description: input.description,
    createdAt: new Date().toISOString(),
  };
}
