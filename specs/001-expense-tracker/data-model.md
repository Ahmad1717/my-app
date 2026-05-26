# Data Model: Personal Expense Tracker

**Branch**: `001-feature` | **Phase**: 1 — Design

## Entities

### Expense

Represents a single spending event recorded by the user.

| Field | Type | Required | Constraints |
|-------|------|----------|-------------|
| `id` | `string` | Yes | UUID v4 (`crypto.randomUUID()`); unique; immutable after creation |
| `amount` | `number` | Yes | Positive decimal > 0; stored as raw number (e.g. `12.50`); displayed as USD `$12.50` |
| `date` | `string` | Yes | ISO date string `YYYY-MM-DD`; future dates allowed |
| `category` | `Category` | Yes | One of the predefined `Category` union type values |
| `description` | `string \| undefined` | No | Free text; no length limit enforced in v1 |
| `createdAt` | `string` | Yes | ISO timestamp (`new Date().toISOString()`); used as secondary sort key for stable ordering among same-date expenses |

**TypeScript interface** (`lib/types.ts`):

```typescript
export interface Expense {
  id: string;
  amount: number;
  date: string;
  category: Category;
  description?: string;
  createdAt: string;
}
```

---

### Category

A label used to group expenses. Static predefined set — users cannot add custom categories in v1.

| Value | Display |
|-------|---------|
| `'Food'` | Food |
| `'Transport'` | Transport |
| `'Entertainment'` | Entertainment |
| `'Health'` | Health |
| `'Housing'` | Housing |
| `'Shopping'` | Shopping |
| `'Other'` | Other |

**TypeScript type** (`lib/types.ts`):

```typescript
export type Category =
  | 'Food'
  | 'Transport'
  | 'Entertainment'
  | 'Health'
  | 'Housing'
  | 'Shopping'
  | 'Other';

export const CATEGORIES: Category[] = [
  'Food',
  'Transport',
  'Entertainment',
  'Health',
  'Housing',
  'Shopping',
  'Other',
];
```

---

## localStorage Schema

**Key**: `"expense-tracker:expenses"`

**Value**: JSON-serialised array of `Expense` objects.

```json
[
  {
    "id": "b3e1c2d4-...",
    "amount": 12.50,
    "date": "2026-05-27",
    "category": "Food",
    "description": "Lunch at Pret",
    "createdAt": "2026-05-27T12:34:56.789Z"
  }
]
```

**Constraints**:
- Browser localStorage limit is ~5 MB; acceptable for a personal tracker.
- On read, always parse with `JSON.parse` and validate shape before use (guard against corrupted data).
- On corrupt/missing data, initialise to empty array `[]`.

---

## Validation Rules (enforced in Server Action)

| Field | Rule |
|-------|------|
| `amount` | Required; must be a valid finite number; must be > 0 |
| `date` | Required; must be a valid date string parseable by `new Date()` |
| `category` | Required; must be one of the `CATEGORIES` array values |
| `description` | Optional; no validation beyond being a string |

---

## Derived Data (computed client-side, not stored)

These values are computed on-the-fly from the paginated expense slice and never persisted.

| Derived Value | Computation |
|---------------|-------------|
| **Page total** | `expenses.reduce((sum, e) => sum + e.amount, 0)` for the current page's 10 expenses |
| **Per-category totals** | `Map<Category, number>` built from the current page's expenses |
| **Sorted list** | Sort by `date` descending, then `createdAt` descending (stable within same day) |
| **Page slice** | `sortedExpenses.slice((page - 1) * 10, page * 10)` |
| **Total page count** | `Math.ceil(allExpenses.length / 10)` |

---

## State Transitions

```
[Empty State]
    │
    │  User submits add expense form
    │  → Server Action validates
    │  → Client saves to localStorage
    ↓
[Has Expenses]
    │
    ├─ User deletes expense (inline confirm) → remove from localStorage → update state
    │
    ├─ User navigates pages → URL ?page=N → re-slice sorted array
    │
    └─ All expenses deleted → return to [Empty State]
```

---

## Edge Cases

| Scenario | Handling |
|----------|----------|
| `amount = 0` | Rejected by validation (must be > 0) |
| Future date | Allowed — no validation constraint on date range |
| All expenses deleted | Dashboard shows empty state message |
| Single category used | Category breakdown shows one row; others are omitted |
| Corrupt localStorage | Silently falls back to `[]`; user starts fresh |
