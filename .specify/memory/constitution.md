<!--
SYNC IMPACT REPORT
==================
Version change: (unversioned template) → 1.0.0
Modified principles: N/A — initial ratification from blank template
Added sections:
  - Core Principles (5 principles: Clean Code, App Router, TypeScript, Component
    Architecture, Performance & Observability)
  - Technology Standards
  - Code Quality Gates
  - Governance
Removed sections: N/A
Templates requiring updates:
  - .specify/templates/plan-template.md ✅ Constitution Check gates align with principles
  - .specify/templates/spec-template.md ✅ No structural changes required
  - .specify/templates/tasks-template.md ✅ No structural changes required
Deferred TODOs:
  - None. All placeholders resolved.
-->

# my-app Constitution

## Core Principles

### I. Clean & Modular Code

Every file MUST have a single, clearly defined responsibility. Functions and
components MUST be small and focused — no function exceeds ~50 lines without
documented justification. No "god files" or barrel files that accumulate
unrelated logic. Code MUST be written to be read first, executed second.

- Modules MUST be independently importable and testable without side effects.
- Dead code, unused imports, and commented-out blocks MUST NOT be committed.
- Abstractions are introduced only when the same logic appears three or more
  times; premature abstraction is treated as a defect.
- All complexity MUST be justified in code comments or plan.md.

### II. Next.js App Router Best Practices

This project uses the Next.js App Router. All features MUST follow its
conventions without workarounds or legacy patterns.

- Server Components are the default. Client Components (`"use client"`) are
  used only when browser APIs, event handlers, or React state are required.
- Data fetching MUST happen in Server Components or Route Handlers — never in
  client-side `useEffect` unless the data is user-session-specific and cannot
  be server-fetched.
- Layouts MUST encapsulate shared UI; pages MUST not duplicate layout chrome.
- Route Handlers (`app/api/**/route.ts`) are used for API endpoints; no
  `pages/api/` files are created.
- `next/image`, `next/font`, and `next/link` MUST be used in place of raw
  `<img>`, CSS font imports, and `<a>` tags respectively.
- Metadata MUST be exported from layouts or pages using the `Metadata` API —
  never injected manually into `<head>`.
- Before writing any Next.js-specific code, the author MUST read the relevant
  guide in `node_modules/next/dist/docs/`.

### III. TypeScript Strict Mode

TypeScript strict mode is permanently enabled. There are no exceptions.

- `any` is PROHIBITED. Use `unknown` + type narrowing, generics, or explicit
  union types instead.
- All function parameters and return types MUST be explicitly typed in shared
  utility code and API boundaries. Inference is acceptable only within local
  function bodies.
- Type assertions (`as X`) MUST be accompanied by an inline comment explaining
  why narrowing is insufficient.
- `interface` is preferred over `type` for object shapes; `type` is used for
  unions, intersections, and mapped types.
- No TypeScript errors are allowed at build time (`pnpm build` MUST succeed
  with zero type errors).

### IV. Component Architecture

UI MUST be composed from small, reusable components with clearly defined
contracts (props). Components have no knowledge of their placement in the
page tree.

- Presentational components MUST be pure functions of their props — no direct
  data fetching, no global state reads.
- Container/smart components (Server Components that fetch data) MUST be
  colocated with their route in `app/`, not placed in `components/`.
- Shared, reusable UI primitives live in `components/ui/`. Feature-specific
  components live colocated with their feature route.
- Props interfaces MUST be explicit and exported alongside the component.
- Components MUST NOT exceed ~150 lines; larger components MUST be split.

### V. Performance & Observability

Shipped code MUST be observable and performant. Core Web Vitals (LCP, CLS,
INP) are first-class quality requirements, not post-launch concerns.

- Images MUST use `next/image` with explicit `width`/`height` or `fill` to
  prevent CLS.
- Dynamic imports (`next/dynamic`) MUST be used for heavy client-side
  components that are not needed on initial load.
- `console.log` and `console.error` MUST NOT appear in production code paths.
  Use structured logging utilities instead.
- Errors MUST be handled at boundaries (`error.tsx`, try/catch in Server
  Actions/Route Handlers) and surfaced to users with meaningful messages.
- Loading states MUST be handled with `loading.tsx` or `<Suspense>` — no
  spinner logic embedded in data-fetching components.

## Technology Standards

This section defines the mandatory technology stack. Deviations require a
constitution amendment.

- **Runtime**: Next.js App Router (see AGENTS.md for version details)
- **UI Library**: React 19
- **Language**: TypeScript — strict mode, no JS files in `app/` or `components/`
- **Styling**: Tailwind CSS v4 via `@tailwindcss/postcss`; no inline `style`
  props except for dynamic values that cannot be expressed as Tailwind classes
- **Package Manager**: pnpm — `npm` and `yarn` commands MUST NOT be used
- **Path Alias**: `@/*` resolves to project root; relative imports beyond one
  directory level are prohibited

## Code Quality Gates

All contributions MUST pass these gates before merge:

- `pnpm lint` — zero ESLint warnings or errors
- `pnpm build` — zero TypeScript errors and successful production build
- No `any`, no unused variables flagged by TypeScript
- No Server Component that imports a Client Component without `"use client"`
  boundary verification
- All new components have an exported props interface
- No hardcoded secrets or environment values in source files

## Governance

This constitution supersedes all other project practices and documentation.
Any practice that contradicts a principle stated here is automatically invalid.

**Amendment Procedure**:
1. Propose the amendment with rationale (open a PR editing this file).
2. The amendment MUST document: what changes, why, and any migration needed
   for existing code.
3. All plan.md Constitution Check sections MUST be reviewed and updated after
   ratification.

**Versioning Policy**:
- MAJOR: Backward-incompatible change — principle removal or redefinition that
  invalidates existing compliant code.
- MINOR: New principle or materially expanded guidance added.
- PATCH: Clarification, wording fix, or non-semantic refinement.

**Compliance Review**:
- The Constitution Check section of every plan.md MUST list which principles
  apply to the feature and flag any intentional violations with justification.
- Violations without justification MUST block plan approval.

**Version**: 1.0.0 | **Ratified**: 2026-05-27 | **Last Amended**: 2026-05-27
