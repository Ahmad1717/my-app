'use server';

import { type Expense } from '@/lib/types';
import { parseExpenseInput, buildExpense } from '@/src/server/expenses';

export type ValidateExpenseResult =
  | { success: true; expense: Expense }
  | { success: false; errors: Partial<Record<'amount' | 'date' | 'category', string>> };

export type ValidateDeleteResult =
  | { success: true; id: string }
  | { success: false; error: string };

export async function validateExpense(
  formData: FormData
): Promise<ValidateExpenseResult> {
  const raw = {
    amount: (formData.get('amount') as string) ?? '',
    date: (formData.get('date') as string) ?? '',
    category: (formData.get('category') as string) ?? '',
    description: (formData.get('description') as string) ?? '',
  };

  const result = parseExpenseInput(raw);

  if (!result.success) {
    // parseExpenseInput only sets keys 'amount', 'date', 'category'; cast from Record<string, string> is safe
    return {
      success: false,
      errors: result.errors as Partial<Record<'amount' | 'date' | 'category', string>>,
    };
  }

  return { success: true, expense: buildExpense(result.data) };
}

export async function validateDeleteId(
  id: string
): Promise<ValidateDeleteResult> {
  if (!id || typeof id !== 'string' || !id.trim()) {
    return { success: false, error: 'Invalid expense ID' };
  }

  const uuidPattern =
    /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

  if (!uuidPattern.test(id)) {
    return { success: false, error: 'Invalid expense ID format' };
  }

  return { success: true, id };
}
