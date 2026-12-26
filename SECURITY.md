# Security Policy

## Supported Versions

| Version | Supported |
|---|---|
| `1.x` (`main`) | Yes |
| `< 1.0` | No |

## Reporting a Vulnerability

Do **not** open a public GitHub issue for security vulnerabilities.

Instead, report privately through **GitHub Security Advisories**:
1. Open the repository **Security** tab at `https://github.com/MahdiHbb1/JKommerce/security/advisories`.
2. Select **Report a vulnerability**.
3. Include steps to reproduce, affected route/function, and potential impact.

Do not include real customer data, live tokens, or `.env` files in reports.

## Security Architecture Summary

- **Database isolation**: Row Level Security (RLS) is enabled on all Supabase tables; internal inventory and order RPCs are revoked from `anon` and `authenticated`.
- **Server-authoritative checkout**: Totals, tax, shipping zone rates, and stock reservations are recalculated and validated inside `create-order` and PostgreSQL RPCs.
- **Bot & auth protection**: Email verification is enforced, strong passwords are required (minimum 8 characters with uppercase, lowercase, and digit), and **Cloudflare Turnstile** (`Managed`) protects Supabase Auth and server-side verification (`_shared/turnstile.ts`, fail-closed).
- **HTTP security headers**: Strict Content Security Policy (CSP), HSTS, `X-Frame-Options: DENY`, `Referrer-Policy`, and `Permissions-Policy` are enforced in `vercel.json` and `public/_headers`.
- **CORS & webhooks**: Edge Functions reject wildcard CORS origins (`*`), verify webhook tokens and Duitku MD5 signatures in constant time, and enforce per-IP rate limiting.
- **Secrets handling**: Never commit `.env` or prefix server secrets (`SUPABASE_SERVICE_ROLE_KEY`, `TURNSTILE_SECRET_KEY`, `DUITKU_API_KEY`) with `VITE_`.
