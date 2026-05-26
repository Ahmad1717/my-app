# Quickstart: Personal Expense Tracker

**Branch**: `001-feature`

## Prerequisites

- Node.js 18+
- pnpm (`npm i -g pnpm`)

## Running Locally

```bash
pnpm install
pnpm dev
# Open http://localhost:3000
```

## Project Structure

```
my-app/
├── app/                          # Next.js App Router
│   ├── layout.tsx                # Root layout (Geist font)
│   ├── page.tsx                  # Dashboard — Server Component shell
│   ├── loading.tsx               # Suspense fallback for dashboard
│   ├── error.tsx                 # Error boundary ("use client")
│   ├── actions.ts                # Server Actions: validateExpense, validateDeleteId
│   ├── api/
│   │   └── categories/
│   │       └── route.ts          # GET /api/categories
│   └── _components/              # Feature-colocated Client Components
│       ├── expense-provider.tsx  # Context + useReducer for expense state
│       ├── dashboard-client.tsx  # Top-level client wrapper (reads localStorage)
│       ├── expense-form.tsx      # Add expense form (useTransition + Server Action)
│       ├── expense-list.tsx      # Paginated list container
│       ├── expense-row.tsx       # Single row with inline delete button
│       ├── dashboard-summary.tsx # Page total + per-category breakdown
│       ├── pagination.tsx        # Page navigation controls
│       └── empty-state.tsx       # Empty state message
├── components/
│   └── ui/                       # Shared, reusable UI primitives
│       ├── button.tsx
│       ├── input.tsx
│       └── select.tsx
├── src/
│   └── server/                   # Server-only business logic (no browser APIs)
│       ├── categories.ts         # CATEGORIES constant + isValidCategory()
│       ├── expenses.ts           # parseExpenseInput() + buildExpense()
│       └── types.ts              # Server-side input/result types
├── lib/                          # Shared client-safe utilities
│   ├── types.ts                  # Expense interface, Category type, CATEGORIES
│   ├── storage.ts                # localStorage read/write utilities
│   └── formatters.ts             # formatCurrency(amount: number): string
```

## Key Flows

### Add Expense
1. User fills out `ExpenseForm` (amount, date, category, optional description)
2. On submit: `startTransition(async () => { const result = await validateExpense(formData) })`
3. Server Action validates; on success returns `{ success: true, expense: Expense }`
4. Client calls `addExpense(expense)` → writes to localStorage
5. Dispatches to `ExpenseProvider` reducer → UI updates immediately

### View Dashboard
1. `app/page.tsx` (Server Component) reads `?page` from `searchParams`
2. Renders `<DashboardClient initialPage={page} />`
3. `DashboardClient` reads all expenses from localStorage on mount
4. Slices sorted array for current page → renders `ExpenseList` + `DashboardSummary`

### Delete Expense
1. User clicks delete on `ExpenseRow` → confirmation prompt (browser `confirm()` or inline UI)
2. On confirm: calls `removeExpense(id)` → removes from localStorage
3. Dispatches to `ExpenseProvider` reducer → list re-renders with updated data

### Categories Endpoint
- `GET /api/categories` returns `{ categories: ["Food", ...] }`
- Consumed by `ExpenseForm` on the server-side render pass to populate the `<select>`

## Environment Variables

None required. This app has no external services, APIs, or secrets.

## Build & Lint

```bash
pnpm lint    # Must pass with zero warnings or errors
pnpm build   # Must succeed with zero TypeScript errors
```
