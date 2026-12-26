# Contributing to Janoer Koening Batik Atelier

Thank you for helping improve **JKommerce**. This guide covers local setup, code standards, and pull request expectations.

## Local Setup

1. Ensure **Node.js 20 LTS** is installed.
2. Fork and clone the repository:
   ```bash
   git clone https://github.com/MahdiHbb1/JKommerce.git
   cd JKommerce
   npm install
   cp .env.example .env
   ```
3. Add your own Supabase project's `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in `.env` (never commit `.env`).
4. Start the dev server:
   ```bash
   npm run dev
   ```

## Commit & Branch Conventions

- Create small, focused branches from `main` for each change.
- Follow **Conventional Commits** (`feat(shop): ...`, `fix(pdp): ...`, `security(payments): ...`, `docs(repo): ...`, `perf(build): ...`).
- Keep commits atomic so reviews and reverts stay simple.

## Database Changes

- Always add schema changes as a new timestamped file under `supabase/migrations/`.
- Do not modify existing migration files or edit production schema directly in the dashboard.
- Verify database behavior with `node scripts/verify-db.mjs` when touching migrations or RPCs.

## UI & Copy Guidelines

- Follow [`DESIGN.md`](DESIGN.md) for color tokens, typography, spacing, and Liquid Glass usage.
- Keep interactive controls properly separated (never nest `<button>` inside `<Link>` / `<a>`).
- Support both `ID` and `EN` strings where i18n keys exist, and verify mobile (`390x844`) reflow with zero horizontal overflow.

## Verification Checklist

Run these before opening a PR:

```bash
npm run lint
npm test
npm run build
```

Include screenshots (desktop and mobile) for any visible UI change.
