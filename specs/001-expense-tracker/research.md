# Research: Personal Expense Tracker

**Branch**: `001-feature` | **Phase**: 0 — Research

## Decision Log

### 1. localStorage + Server Actions Hybrid Pattern

**Decision**: Server Actions handle validation only and return structured results; the client persists validated data to localStorage.

**Rationale**: `localStorage` is a browser-only API — it is inaccessible in the Node.js runtime where Server Actions execute. The correct split is: Server Actions own validation and business logic (run on server, tamper-proof), while client-side code owns persistence (localStorage read/write) and UI state updates.

**Alternatives considered**:
- *Pure client-side validation*: Rejected — validation can be bypassed in the browser; constitution prefers server-side logic for shared business rules.
- *Server DB + no localStorage*: Rejected — user explicitly specified localStorage.
- *Route Handler for CRUD*: Rejected for expense CRUD — adds a round-trip with no benefit since no server-side store exists. Route Handlers are used only for static server data (categories).

---

### 2. Route Handler Scope

**Decision**: `GET /api/categories` returns the predefined category list as JSON.

**Rationale**: Satisfies the requirement for at least one Route Handler; categories are defined in `src/server/categories.ts` (single source of truth). The route handler exposes them server-side, enabling Server Components to fetch categories via `fetch('/api/categories')` without importing client-incompatible modules directly.

**Alternatives considered**:
- *Import categories constant directly in Server Components*: Viable, but bypasses the Route Handler requirement entirely.
- *Route Handlers for expense CRUD*: Rejected — with localStorage there is no server-side store, making a CRUD API a no-op roundtrip.

---

### 3. Form State Pattern (`useTransition` vs `useActionState`)

**Decision**: Use `useTransition` with programmatic Server Action calls.

Pattern:
```ts
const [isPending, startTransition] = useTransition()

const handleSubmit = (formData: FormData) => {
  startTransition(async () => {
    const result = await validateExpense(formData) // Server Action
    if (result.success) {
      saveExpense(result.expense)  // localStorage
      onExpenseAdded(result.expense) // update local React state
    } else {
      setErrors(result.errors)
    }
  })
}
```

**Rationale**: After successful validation, the client must write to localStorage — a side effect that is cleanest inside the same async block as the action call. `useActionState` would require a separate `useEffect` watching state, adding unnecessary indirection.

**Alternatives considered**:
- *`useActionState` + `useEffect`*: Rejected — triggers an extra render cycle and requires careful dependency management.
- *`useFormState` (legacy)*: Rejected — deprecated in React 19 in favour of `useActionState`; not needed here anyway.

---

### 4. Client State Management

**Decision**: React Context + `useReducer` in a `"use client"` `ExpenseProvider` component wrapping the dashboard page content.

**Rationale**: The provider reads the initial expense list from localStorage on mount (legitimate `useEffect` — data is browser-session-specific and cannot be server-fetched). All child components (form, list, summary) consume context. No external state library needed.

**Alternatives considered**:
- *Zustand / Jotai*: Rejected — unnecessary dependency for a single-user, single-page app.
- *Prop drilling from page.tsx*: Rejected — `app/page.tsx` is a Server Component and cannot hold state; would require an extra wrapper anyway.
- *URL state only*: Rejected — expense data is too large and structured for URL storage.

---

### 5. UUID Generation

**Decision**: `crypto.randomUUID()` (Web Crypto API, also available in Node.js ≥ 16).

**Rationale**: Zero additional dependency; available natively in both the browser (client-side ID creation) and Node.js 16+ (server-side usage if needed). Produces RFC 4122 v4 UUIDs.

**Alternatives considered**:
- *`uuid` npm package*: Rejected — adds a dependency for functionality already built into the platform.
- *Timestamp-based IDs*: Rejected — not collision-safe for rapid sequential creates.

---

### 6. Pagination Strategy

**Decision**: URL search param `?page=N` with client-side slice of the full expense array.

**Rationale**: URL-based pagination is idiomatic in Next.js App Router — `page.tsx` receives `searchParams` and passes the current page to the Client Component. The client slices the full expense array (from localStorage) into pages of 10. Browser back/forward navigation works correctly.

**Alternatives considered**:
- *React state only (`useState`)*: Rejected — breaks browser history navigation and deep linking.
- *Server-side pagination*: Rejected — all data lives in localStorage; there is no server-side cursor.

---

### 7. Project File Structure

**Decision**:
```
app/              (Next.js App Router — at repo root, not src/app)
src/server/       (server-only business logic: validation, categories data)
lib/              (shared client utilities: localStorage, formatters, types)
components/ui/    (shared reusable UI primitives)
```

**Rationale**: `app/` must stay at the repo root because `src/app` is ignored when `app/` exists (Next.js docs). `src/server/` fulfils the user's requirement to isolate server-side logic. `src/server/` files are safe to import in Server Actions (server-only runtime). `lib/` is client-safe shared code.

**Alternatives considered**:
- *Merge server logic into `app/actions.ts`*: Rejected — mixes validation business logic with the action wiring; harder to test in isolation.
- *`src/app` migration*: Rejected — `app/` exists at root; moving would require removing the root `app/` first, and is out of scope.

---

### 8. Next.js 16.2.6 — Confirmed API Surface

Verified from `node_modules/next/dist/docs/`:

| Feature | API |
|---------|-----|
| Server Actions | `'use server'` directive at file or function level |
| Route Handlers | `export async function GET(request: NextRequest)` in `app/api/**/route.ts` |
| Form submission pending | `useTransition` or `useFormStatus` from `react-dom` |
| Error boundaries | `error.tsx` with `'use client'` |
| Loading states | `loading.tsx` (Server Component) |
| Metadata | `export const metadata: Metadata` |
| Response JSON | `Response.json({ ... })` |

No deprecated APIs (`useFormState`, `pages/api/`) are used.
