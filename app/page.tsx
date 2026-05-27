import type { Metadata } from 'next';
import { CATEGORIES } from '@/src/server/categories';
import { ExpenseProvider } from '@/app/_components/expense-provider';
import { DashboardClient } from '@/app/_components/dashboard-client';

export const metadata: Metadata = {
  title: 'Expense Tracker',
  description: 'Track your personal expenses',
};

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const resolved = await searchParams;
  const page = Math.max(1, Number(resolved.page) || 1);

  return (
    <ExpenseProvider>
      <DashboardClient categories={CATEGORIES} initialPage={page} />
    </ExpenseProvider>
  );
}
