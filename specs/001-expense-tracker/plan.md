# Implementation Plan: Personal Expense Tracker

**Branch**: `001-feature` | **Date**: 2026-05-27 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/001-expense-tracker/spec.md`

## Summary

Build a single-user personal expense tracker using Next.js 16.2.6 App Router. Users can add, view, and delete expenses (amount, date, category, description) through a paginated dashboard with page-scoped spending totals. Data persists in browser `localStorage`. Server Actions handle server-side validation; a Route Handler serves the static category list. No authentication.

## Technical Context

**Language/Version**: TypeScript 5 / Next.js 16.2.6 (App Router)

**Primary Dependencies**: Next.js 16.2.6, React 19.2.4, Tailwind CSS v4 (`@tailwindcss/postcss`)

**Storage**: Browser `localStorage` (key: `"expense-tracker:expenses"`); ~5 MB limit; single-user, no server-side store

**Testing**: Not configured in this project; manual acceptance testing against spec scenarios

**Target Platform**: Web browser; desktop primary, mobile-responsive desirable

**Project Type**: Web application (single-page App Router app)

**Performance Goals**: Dashboard totals update within 1 second of add/delete (client-side state update — no network round-trip for display); add expense form submittable in under 60 seconds

**Constraints**: localStorage only (~5 MB), no auth, no external DB, must pass `pnpm lint` and `pnpm build` clean

**Scale/Scope**: Single user; hundreds of expenses maximum before storage limit is a concern

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Status | Notes |
|-----------|--------|-------|
| **I. Clean & Modular Code** | ✅ Pass | Each file has a single responsibility (validation in `src/server/expenses.ts`, storage in `lib/storage.ts`, UI components ≤150 lines). No barrel files. |
| **II. Next.js App Router Best Practices** | ✅ Pass | `app/page.tsx` is a Server Component; Client Components marked `"use client"`. Route Handlers in `app/api/**/route.ts`. `next/link`, `next/font` used. No `pages/api/`. |
| **IIa. useEffect for localStorage** | ✅ Justified | Reading localStorage in `DashboardClient` via `useEffect` is permitted by constitution exception: "data is user-session-specific and cannot be server-fetched." localStorage is a browser-only API. |
| **III. TypeScript Strict Mode** | ✅ Pass | No `any`; all shared function signatures explicitly typed; `Expense` interface exported; `Category` union type enforced at compile time. |
| **IV. Component Architecture** | ✅ Pass | Presentational components are pure; smart components colocated in `app/_components/`; shared UI primitives in `components/ui/`. All props interfaces exported. |
| **V. Performance & Observability** | ✅ Pass | `loading.tsx` for Suspense; `error.tsx` for boundaries; no `console.log` in production paths; no inline `style` props. |

**Violations requiring justification**: None.

## Project Structure

### Documentation (this feature)

```text
specs/001-expense-tracker/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/
│   └── api.md           # Phase 1 output
└── tasks.md             # Phase 2 output (/speckit-tasks — NOT created here)
```

### Source Code (repository root)

```text
app/
├── layout.tsx                    # Root layout (Geist font, global CSS)
├── page.tsx                      # Dashboard — Server Component, reads ?page searchParam
├── loading.tsx                   # Suspense fallback
├── error.tsx                     # Error boundary ("use client")
├── actions.ts                    # Server Actions: validateExpense, validateDeleteId
├── api/
│   └── categories/
│       └── route.ts              # GET /api/categories → { categories: string[] }
└── _components/
    ├── expense-provider.tsx      # "use client" — Context + useReducer, reads localStorage on mount
    ├── dashboard-client.tsx      # "use client" — top-level wrapper, pagination logic
    ├── expense-form.tsx          # "use client" — add form, useTransition + Server Action
    ├── expense-list.tsx          # "use client" — renders paginated expense rows
    ├── expense-row.tsx           # "use client" — single row with inline delete
    ├── dashboard-summary.tsx     # "use client" — page total + category breakdown
    ├── pagination.tsx            # "use client" — next/prev/page controls (updates URL)
    └── empty-state.tsx           # Pure presentational — empty state message

components/
└── ui/
    ├── button.tsx                # Reusable Button (variant: primary | secondary | danger)
    ├── input.tsx                 # Reusable Input with label + error message slot
    └── select.tsx                # Reusable Select with label + error message slot

src/
└── server/
    ├── categories.ts             # CATEGORIES array, isValidCategory() — server-only
    ├── expenses.ts               # parseExpenseInput(), buildExpense() — server-only
    └── types.ts                  # RawExpenseInput, ValidExpenseInput, ParseResult types

lib/
├── types.ts                      # Expense interface, Category type, CATEGORIES constant
├── storage.ts                    # loadExpenses(), saveExpenses(), addExpense(), removeExpense()
└── formatters.ts                 # formatCurrency(amount: number): string → "$12.50"
```

**Structure Decision**: Single Next.js project. `app/` stays at repo root (Next.js requirement when root `app/` exists). `src/server/` provides the user-requested server logic isolation. `lib/` holds client-safe shared utilities. No separate backend process.

## Complexity Tracking

No constitution violations. No entries required.

## Implementation Notes

### Server Action → localStorage Bridge

Server Actions cannot access localStorage (Node.js runtime). The pattern used throughout:

```typescript
// In a "use client" component
const [isPending, startTransition] = useTransition()

const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
  e.preventDefault()
  const formData = new FormData(e.currentTarget)
  startTransition(async () => {
    const result = await validateExpense(formData)  // Server Action
    if (result.success) {
      addExpense(result.expense)   // lib/storage.ts → localStorage
      dispatch({ type: 'ADD', expense: result.expense })  // React state
    } else {
      setErrors(result.errors)
    }
  })
}
```

### Pagination via URL searchParams

`app/page.tsx` (Server Component) receives `searchParams` and passes `page` to `DashboardClient`. When the user navigates pages, `Pagination` calls `router.push('/?page=N')` using `next/navigation` `useRouter`. The server re-renders the shell; the client hydrates with the new page value.

### Category Fetch Pattern

`app/page.tsx` fetches `GET /api/categories` via `fetch` during the server render (avoids importing `src/server/categories.ts` directly into a shared boundary). The category list is passed as a prop to `ExpenseForm`.

### Delete Confirmation

Inline confirmation uses a two-step UI within `ExpenseRow`: first click shows a confirm/cancel button pair (no browser `confirm()` — avoids accessibility issues and matches constitution's "meaningful messages" requirement).

### localStorage Initialisation

`ExpenseProvider` reads localStorage in `useEffect` on mount:
```typescript
useEffect(() => {
  dispatch({ type: 'INIT', expenses: loadExpenses() })
}, [])
```
Initial state is `[]` (prevents hydration mismatch — server renders empty, client hydrates with real data). A brief loading indicator is shown until `INIT` fires.

## References

- Spec: [spec.md](./spec.md)
- Research: [research.md](./research.md)
- Data Model: [data-model.md](./data-model.md)
- Contracts: [contracts/api.md](./contracts/api.md)
- Quickstart: [quickstart.md](./quickstart.md)
- Next.js Forms guide: `node_modules/next/dist/docs/01-app/02-guides/forms.md`
- Next.js Route Handler ref: `node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/route.md`
