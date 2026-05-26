# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Commands

```bash
pnpm dev        # Start development server (localhost:3000)
pnpm build      # Production build
pnpm start      # Start production server
pnpm lint       # Run ESLint
```

No test framework is configured yet.

## Stack

- **Next.js 16.2.6** — See AGENTS.md: this version has breaking API changes. Read `node_modules/next/dist/docs/` before writing Next.js-specific code.
- **React 19.2.4**
- **TypeScript** — strict mode enabled
- **Tailwind CSS v4** — configured via `@tailwindcss/postcss` in `postcss.config.mjs` (not the v3 `tailwind.config.*` approach)
- **Package manager: pnpm**

## Architecture

App Router structure under `app/`:
- `app/layout.tsx` — root layout with Geist font variables and global CSS
- `app/page.tsx` — home page
- `app/globals.css` — global styles

Path alias `@/*` resolves to the project root.

<!-- SPECKIT START -->
For additional context about technologies to be used, project structure,
shell commands, and other important information, read the current plan:
`specs/001-expense-tracker/plan.md`
<!-- SPECKIT END -->
