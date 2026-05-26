# Tasks: Personal Expense Tracker

**Branch**: `001-feature` | **Date**: 2026-05-27
**Plan**: `specs/001-expense-tracker/plan.md`
**Spec**: `specs/001-expense-tracker/spec.md`

---

## Implementation Strategy

Deliver in priority order so each phase produces a working, testable increment:

1. **Setup + Foundation** — types, server logic, storage, shared UI (no visible output)
2. **US1 (Add Expense)** — form + minimal list: user can add and see expenses
3. **US2 (View Dashboard)** — pagination + totals + category breakdown
4. **US3 (Delete Expense)** — inline delete with confirmation
5. **Polish** — constitution audit, lint, build

**MVP scope**: Complete Phase 1 + Phase 2 + Phase 3 (US1). App is usable — user can add expenses and see them listed.

---

## Phase 1: Setup — Shared Types & Utilities

Goal: Establish the type layer and pure utilities that everything else imports.

- [ ] T001 Create shared type definitions — `Expense` interface, `Category` union, `CATEGORIES` constant — in `lib/types.ts`
- [ ] T002 [P] Create `src/server/categories.ts` exporting the `CATEGORIES` array and `isValidCategory(value: string): value is Category` type guard
- [ ] T003 [P] Create `src/server/types.ts` defining `RawExpenseInput`, `ValidExpenseInput`, and `ParseResult<T>` types used by server-side validation
- [ ] T004 [P] Create `lib/formatters.ts` exporting `formatCurrency(amount: number): string` that returns USD format (e.g. `$12.50`)
- [ ] T005 Verify `tsconfig.json` path alias `@/*` resolves to project root so `@/src/server/...`, `@/lib/...`, and `@/components/...` imports resolve correctly; update `paths` if needed

---

## Phase 2: Foundation — Server Logic, Storage, Shared UI

Goal: All server-side logic, localStorage utilities, and reusable UI primitives ready. Blocks all user story phases.

- [ ] T006 [P] Create `src/server/expenses.ts` with `parseExpenseInput(data: RawExpenseInput): ParseResult<ValidExpenseInput>` (validates amount > 0, date parseable, category in CATEGORIES) and `buildExpense(input: ValidExpenseInput): Expense` (assigns `id` via `crypto.randomUUID()` and `createdAt` via `new Date().toISOString()`)
- [ ] T007 [P] Create `lib/storage.ts` with browser-only localStorage utilities: `loadExpenses(): Expense[]` (returns `[]` on missing/corrupt data), `saveExpenses(expenses: Expense[]): void`, `addExpense(expense: Expense): void`, `removeExpense(id: string): void`. Add `/* client-only */` comment at top of file.
- [ ] T008 Create `app/actions.ts` with `'use server'` file directive, importing from `src/server/expenses.ts` and `src/server/categories.ts`. Export `validateExpense(formData: FormData): Promise<ValidateExpenseResult>` and `validateDeleteId(id: string): Promise<ValidateDeleteResult>` with return types defined in the same file.
- [ ] T009 Create `app/api/categories/route.ts` exporting `GET(): Response` that returns `Response.json({ categories: CATEGORIES })` using the array from `src/server/categories.ts`
- [ ] T010 [P] Create `components/ui/button.tsx` — `"use client"` — exporting `ButtonProps` interface (variant: `'primary' | 'secondary' | 'danger'`, size: `'sm' | 'md'`, plus standard button HTML attrs) and a `Button` component using Tailwind CSS v4 classes; no inline `style` props
- [ ] T011 [P] Create `components/ui/input.tsx` — `"use client"` — exporting `InputProps` interface (label: string, error?: string, plus standard input HTML attrs) and an `Input` component with label and optional error message slot
- [ ] T012 [P] Create `components/ui/select.tsx` — `"use client"` — exporting `SelectProps` interface (label: string, options: string[], error?: string, plus standard select HTML attrs) and a `Select` component with label and optional error slot

---

## Phase 3: US1 — Add New Expense (P1)

**Story goal**: User can fill out the add-expense form, submit it, and immediately see the new expense in the list.

**Independent test**: Fill out the form with valid data (amount: 12.50, date: today, category: Food, description: "Lunch") → submit → expense appears in the list with correct values. Submit with missing amount → error message shown, expense not saved.

- [ ] T013 [P] [US1] Create `app/_components/empty-state.tsx` — pure presentational component exporting `EmptyState` with an encouraging message to add a first expense; no props required
- [ ] T014 [P] [US1] Create `app/_components/expense-row.tsx` — `"use client"` — exporting `ExpenseRowProps` interface (`expense: Expense`) and `ExpenseRow` component displaying amount (via `formatCurrency`), date, category, and description for a single list row. Delete button placeholder rendered as disabled (wired in US3 phase).
- [ ] T015 [US1] Create `app/_components/expense-provider.tsx` — `"use client"` — exporting `ExpenseContext`, `useExpenses()` hook, and `ExpenseProvider` component. Reducer handles `INIT`, `ADD` actions. Reads localStorage via `loadExpenses()` in a `useEffect` on mount (dispatches `INIT`). Provides `expenses: Expense[]` and `dispatch` to consumers.
- [ ] T016 [US1] Create `app/_components/expense-form.tsx` — `"use client"` — exporting `ExpenseFormProps` interface (`categories: string[]`) and `ExpenseForm` component. Uses `useTransition` to call `validateExpense(formData)` Server Action; on success calls `addExpense(result.expense)` (localStorage) and dispatches `ADD` to `ExpenseContext`; on failure displays per-field error messages. Shows pending state on submit button.
- [ ] T017 [US1] Create `app/_components/expense-list.tsx` — `"use client"` — exporting `ExpenseListProps` interface (`expenses: Expense[]`) and `ExpenseList` component that maps over expenses and renders `ExpenseRow` for each. Shows `EmptyState` when array is empty. (Pagination added in US2 phase.)
- [ ] T018 [US1] Create `app/_components/dashboard-client.tsx` — `"use client"` — exporting `DashboardClientProps` interface (`categories: string[]`, `initialPage: number`) and `DashboardClient` component. Consumes `useExpenses()` context, renders `ExpenseForm` and `ExpenseList` side by side.
- [ ] T019 [US1] Update `app/page.tsx` — Server Component — fetch `GET /api/categories` and read `searchParams.page` (default 1), render `<ExpenseProvider><DashboardClient categories={...} initialPage={...} /></ExpenseProvider>`. Export `Metadata` for page title.
- [ ] T020 [US1] Create `app/loading.tsx` — Server Component — renders a simple loading skeleton or spinner using Tailwind CSS v4; no `"use client"` directive
- [ ] T021 [US1] Create `app/error.tsx` — `"use client"` — exports default `Error` component with `error: Error` and `reset: () => void` props; displays a meaningful error message and a retry button

---

## Phase 4: US2 — View Expense Dashboard (P2)

**Story goal**: User sees expenses paginated (10 per page, sorted date desc), with total spend and per-category breakdown for the current page. Pagination controls navigate to older entries.

**Independent test**: Add 12 expenses of varied categories → dashboard shows 10 on page 1 (newest first), page total matches sum of page 1 expenses, category breakdown shows correct per-category sums for page 1, clicking next shows remaining 2 expenses.

- [ ] T022 [P] [US2] Create `app/_components/dashboard-summary.tsx` — `"use client"` — exporting `DashboardSummaryProps` interface (`expenses: Expense[]`) and `DashboardSummary` component that computes and displays: page total via `formatCurrency`, and per-category totals (only categories with > 0 spend on current page)
- [ ] T023 [P] [US2] Create `app/_components/pagination.tsx` — `"use client"` — exporting `PaginationProps` interface (`currentPage: number`, `totalPages: number`) and `Pagination` component that renders previous/next buttons and page indicator. Uses `useRouter` from `next/navigation` to push `?page=N` on navigation. Disables previous on page 1, next on last page.
- [ ] T024 [US2] Update `app/_components/expense-list.tsx` — add pagination slice logic: accept `allExpenses: Expense[]` and `currentPage: number` props; sort by `date` desc then `createdAt` desc; slice to 10 per page; render `Pagination` below the list; compute `totalPages`
- [ ] T025 [US2] Update `app/_components/dashboard-client.tsx` — integrate `DashboardSummary` with the current page's expense slice, pass `currentPage` and `allExpenses` to `ExpenseList`; derive sorted/sliced page expenses for summary

---

## Phase 5: US3 — Delete an Expense (P3)

**Story goal**: User clicks delete on a list row, sees a confirm/cancel pair, confirms, and the expense is removed; list and totals update immediately.

**Independent test**: Add an expense, click its delete button → confirm/cancel UI appears → click confirm → expense gone from list, page total updated. Repeat but click cancel → expense remains.

- [ ] T026 [US3] Update `app/_components/expense-provider.tsx` — add `DELETE` action to reducer that filters out the expense by `id` and calls `removeExpense(id)` from `lib/storage.ts`; export `DeleteAction` type
- [ ] T027 [US3] Update `app/_components/expense-row.tsx` — replace placeholder delete button with a two-step inline confirmation: first click shows "Confirm" + "Cancel" buttons; confirm calls `validateDeleteId(expense.id)` Server Action and on success dispatches `DELETE` to `ExpenseContext`; cancel resets to single delete button; uses `useTransition` for pending state

---

## Phase 6: Polish & Cross-Cutting Concerns

- [ ] T028 Audit `app/layout.tsx` — confirm `next/font` Geist variables are applied, `Metadata` is exported, no manual `<head>` injection, global CSS imported correctly
- [ ] T029 [P] Audit all components in `app/_components/` and `components/ui/` — verify: each file ≤150 lines, all props interfaces exported, no `any`, no `console.log`, no inline `style` props (except unavoidable dynamic values)
- [ ] T030 [P] Audit `src/server/` and `lib/` — verify: no browser APIs in `src/server/`, no Next.js server APIs in `lib/storage.ts`, all function parameters and return types explicitly typed
- [ ] T031 Run `pnpm lint` and fix all ESLint warnings and errors
- [ ] T032 Run `pnpm build` and fix all TypeScript errors until build succeeds with zero errors

---

## Dependencies

```
Phase 1 (T001–T005)
  └─ Phase 2 (T006–T012): requires T001, T002, T003
       ├─ Phase 3 / US1 (T013–T021): requires T006, T007, T008, T009, T010, T011, T012
       │    └─ Phase 4 / US2 (T022–T025): requires T013–T021 complete
       │         └─ Phase 5 / US3 (T026–T027): requires T013–T025 complete
       └─ Phase 6 / Polish (T028–T032): requires all previous phases complete
```

**Cross-phase dependencies**:
- T008 (`app/actions.ts`) requires T006 (`src/server/expenses.ts`) and T003 (`src/server/types.ts`)
- T009 (`route.ts`) requires T002 (`src/server/categories.ts`) and T001 (`lib/types.ts`)
- T015 (`ExpenseProvider`) requires T007 (`lib/storage.ts`) and T001 (`lib/types.ts`)
- T016 (`ExpenseForm`) requires T008 (`actions.ts`), T010/T011/T012 (UI), T015 (context)
- T027 (`delete in ExpenseRow`) requires T008 (`validateDeleteId`) and T026 (DELETE reducer action)

---

## Parallel Execution Examples

### Phase 2 parallelism
```
T006 src/server/expenses.ts    ─┐
T007 lib/storage.ts            ─┤
T009 app/api/categories/route  ─┤─ all independent
T010 components/ui/button.tsx  ─┤
T011 components/ui/input.tsx   ─┤
T012 components/ui/select.tsx  ─┘
T008 app/actions.ts            ─ after T006
```

### Phase 3 parallelism
```
T013 empty-state.tsx           ─┐
T014 expense-row.tsx           ─┘ independent
T015 expense-provider.tsx      ─ requires T007
T016 expense-form.tsx          ─ requires T008, T010–T012, T015
T017 expense-list.tsx          ─ requires T013, T014
T018 dashboard-client.tsx      ─ requires T015, T016, T017
```

### Phase 4 parallelism
```
T022 dashboard-summary.tsx     ─┐ independent
T023 pagination.tsx            ─┘
T024 expense-list.tsx update   ─ requires T023
T025 dashboard-client update   ─ requires T022, T024
```

---

## Task Summary

| Phase | Tasks | Parallelizable | Story |
|-------|-------|---------------|-------|
| Phase 1: Setup | T001–T005 | T002, T003, T004 | — |
| Phase 2: Foundation | T006–T012 | T006, T007, T009, T010, T011, T012 | — |
| Phase 3: US1 Add Expense | T013–T021 | T013, T014 | US1 |
| Phase 4: US2 Dashboard | T022–T025 | T022, T023 | US2 |
| Phase 5: US3 Delete | T026–T027 | — | US3 |
| Phase 6: Polish | T028–T032 | T029, T030 | — |

**Total tasks**: 32
**Parallelizable**: 16
**MVP scope**: T001–T021 (Phases 1–3) — user can add and view expenses
