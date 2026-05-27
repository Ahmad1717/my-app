export function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <p className="text-4xl mb-4">💸</p>
      <h2 className="text-lg font-semibold text-gray-700 mb-2">No expenses yet</h2>
      <p className="text-sm text-gray-500">Add your first expense using the form to get started.</p>
    </div>
  );
}
