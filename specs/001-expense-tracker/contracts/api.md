# API Contracts: Personal Expense Tracker

**Branch**: `001-feature` | **Phase**: 1 — Design

---

## Route Handlers

### GET /api/categories

Returns the predefined list of expense categories.

**Request**: No parameters, no body.

**Response** — `200 OK`:
```json
{
  "categories": ["Food", "Transport", "Entertainment", "Health", "Housing", "Shopping", "Other"]
}
```

**Response type** (`app/api/categories/route.ts`):
```typescript
interface CategoriesResponse {
  categories: Category[];
}
```

**Error responses**: None expected (static data; no failure path).

---

## Server Actions

Server Actions are not HTTP endpoints — they are typed TypeScript functions called directly from Client Components via React's server function protocol.

### `validateExpense(formData: FormData): Promise<ValidateExpenseResult>`

**Location**: `app/actions.ts`

Validates the add-expense form submission on the server and returns a typed result. Does **not** persist data — persistence is the caller's responsibility (localStorage).

**Input** (FormData fields):

| Field | Type | Notes |
|-------|------|-------|
| `amount` | string | Will be coerced to `number` |
| `date` | string | ISO date `YYYY-MM-DD` |
| `category` | string | Must match a `Category` value |
| `description` | string | Optional; may be empty string |

**Return type**:
```typescript
export type ValidateExpenseResult =
  | { success: true; expense: Expense }
  | { success: false; errors: Partial<Record<'amount' | 'date' | 'category', string>> };
```

**Success case**: Returns the fully-formed `Expense` object with `id` (`crypto.randomUUID()`) and `createdAt` (server timestamp) assigned.

**Error case**: Returns a field-keyed errors map. Only fields that failed validation are present in the map.

**Example — success**:
```typescript
{ success: true, expense: { id: "abc-...", amount: 12.5, date: "2026-05-27", category: "Food", description: "Lunch", createdAt: "2026-05-27T12:00:00.000Z" } }
```

**Example — validation error**:
```typescript
{ success: false, errors: { amount: "Amount must be greater than zero" } }
```

---

### `validateDeleteId(id: string): Promise<ValidateDeleteResult>`

**Location**: `app/actions.ts`

Validates that the expense ID to be deleted is a non-empty string with valid UUID format before the client removes it from localStorage.

**Input**: `id` — the expense ID string.

**Return type**:
```typescript
export type ValidateDeleteResult =
  | { success: true; id: string }
  | { success: false; error: string };
```

**Note**: This action does not interact with any data store. It exists purely to centralise ID validation logic server-side, consistent with the pattern of keeping business rules in `src/server/`.

---

## Internal Server Modules (not HTTP-exposed)

### `src/server/expenses.ts`

Pure validation functions used by Server Actions.

```typescript
// Validates raw FormData fields and returns a typed result
export function parseExpenseInput(data: RawExpenseInput): ParseResult<ValidExpenseInput>

// Creates a full Expense object from validated input (assigns id + createdAt)
export function buildExpense(input: ValidExpenseInput): Expense
```

### `src/server/categories.ts`

Single source of truth for the predefined category list. Imported by both the Route Handler and Server Actions.

```typescript
export const CATEGORIES: Category[]
export function isValidCategory(value: string): value is Category
```

---

## Client-Side Storage API (not server-exposed)

### `lib/storage.ts`

localStorage read/write utilities. These are browser-only functions — they MUST NOT be imported in Server Components or Server Actions.

```typescript
// Read all expenses from localStorage; returns [] on missing/corrupt data
export function loadExpenses(): Expense[]

// Persist the full expense array to localStorage
export function saveExpenses(expenses: Expense[]): void

// Append one expense to the stored list
export function addExpense(expense: Expense): void

// Remove an expense by ID; no-op if ID not found
export function removeExpense(id: string): void
```
