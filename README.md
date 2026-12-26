<div align="center">

# Janoer Koening Batik Atelier

**Flagship Indonesian batik e-commerce storefront with an Obsidian Noir 3D hero stage, a 2.4x optical weave loupe, verified email authentication backed by Cloudflare Turnstile, and an EMVCo QRIS invoice flow.**

<p>
  <a href="https://www.janoerkoening.my.id"><b>Live Storefront</b></a>
  &nbsp;·&nbsp;
  <a href="#showcase"><b>Showcase</b></a>
  &nbsp;·&nbsp;
  <a href="#architecture"><b>Architecture</b></a>
  &nbsp;·&nbsp;
  <a href="#quick-start"><b>Quick Start</b></a>
  &nbsp;·&nbsp;
  <a href="#security"><b>Security</b></a>
  &nbsp;·&nbsp;
  <a href="#roadmap"><b>Roadmap</b></a>
</p>

<p>
  <a href="https://github.com/MahdiHbb1/JKommerce/actions/workflows/ci.yml"><img src="https://github.com/MahdiHbb1/JKommerce/actions/workflows/ci.yml/badge.svg" alt="CI" /></a>
  <a href="https://www.janoerkoening.my.id"><img src="https://img.shields.io/badge/Live_Demo-janoerkoening.my.id-120E0B?style=flat&logo=vercel&logoColor=DFB963" alt="Live Demo" /></a>
  <img src="https://img.shields.io/badge/React-18.3-20232A?style=flat&logo=react&logoColor=61DAFB" alt="React 18.3" />
  <img src="https://img.shields.io/badge/Vite-6.0-1E1B4B?style=flat&logo=vite&logoColor=FFD62E" alt="Vite 6" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-3.4-0F172A?style=flat&logo=tailwindcss&logoColor=38BDF8" alt="Tailwind CSS 3.4" />
  <img src="https://img.shields.io/badge/Supabase-Postgres_%2B_RLS-1C1C1C?style=flat&logo=supabase&logoColor=3ECF8E" alt="Supabase" />
  <img src="https://img.shields.io/badge/Cloudflare-Turnstile-1D1D1D?style=flat&logo=cloudflare&logoColor=F38020" alt="Cloudflare Turnstile" />
  <img src="https://img.shields.io/badge/Vitest-115_passed-1C2E1F?style=flat&logo=vitest&logoColor=6E9F18" alt="Vitest 115 passed" />
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-DFB963?style=flat&labelColor=120E0B" alt="MIT License" /></a>
  <a href="https://github.com/MahdiHbb1/JKommerce/stargazers"><img src="https://img.shields.io/github/stars/MahdiHbb1/JKommerce?style=flat&color=DFB963&labelColor=120E0B" alt="GitHub stars" /></a>
</p>

</div>

---

<p align="center">
  <img src="docs/media/hero-showcase.png" alt="Janoer Koening Batik Atelier Obsidian Noir 3D hero showcase" width="100%" />
</p>

## Why JKommerce Stands Out

Most starter e-commerce templates stop at a grid of placeholder cards and a mock cart. **Janoer Koening Batik Atelier** is built as a complete, production-oriented storefront tailored to Indonesian heritage textiles, pairing editorial art direction (**Keraton Noir v3**) with defensive backend design.

| Area | Implemented Capabilities |
|---|---|
| **Visual Craft & Storefront** | Obsidian Noir 3D multi-batik hero stage, Liquid Glass surfaces, bilingual UI (`ID` / `EN`), `Galeri` / `Editorial` grid density toggle, Shop-the-Look QuickView triggers, and `SizeGuideModal` (`cm` / `inci` conversion) |
| **Catalog & Textile Inspection** | 20 curated SKUs / 169 variants hydrated live from Supabase, pixel-aligned **2.4x optical `Serat` weave loupe**, live per-color swatch previews without leaving `/shop`, `CraftProvenanceCard`, and `Product` JSON-LD SEO |
| **Commerce & Fulfillment** | 6 Indonesian shipping zones covering 38 provinces, variant-aware cart & wishlist, EMVCo QRIS SVG + bank transfer selector (BCA, Mandiri, BNI), printable `InvoiceDocument`, manual payment proof form, and complimentary gift wrap note |
| **Security & Performance** | Verified email signup, resend cooldown, `/reset-password` recovery, **Cloudflare Turnstile** (Managed), strict Vercel CSP/HSTS headers, RLS + atomic stock RPCs, `60s` TTL catalog cache, vendor chunk splitting (`137.87 kB` main bundle / `44.40 kB` gzip), and **25 suites / 115 passing Vitest tests** |

---

## Showcase

<div align="center">
  <table>
    <tr>
      <td align="center" width="50%"><b>Catalog Gallery & Density Toggle (<code>/shop</code>)</b></td>
      <td align="center" width="50%"><b>3D Stage, 2.4x Weave Loupe & Color Previews (<code>/product/:slug</code>)</b></td>
    </tr>
    <tr>
      <td><img src="docs/media/catalog-gallery.png" alt="Catalog gallery with filters and Galeri/Editorial toggle" width="100%" /></td>
      <td><img src="docs/media/product-loupe.png" alt="Product detail page with optical weave loupe and color previews" width="100%" /></td>
    </tr>
    <tr>
      <td align="center"><b>Verified Auth & Cloudflare Turnstile (<code>/account</code>)</b></td>
      <td align="center"><b>Mobile PDP Sticky Bar & Provenance Passport (<code>390x844</code>)</b></td>
    </tr>
    <tr>
      <td><img src="docs/media/auth-turnstile.png" alt="Login page protected by Cloudflare Turnstile Managed widget" width="100%" /></td>
      <td align="center"><img src="docs/media/mobile-pdp.png" alt="Mobile product detail page with Craft Provenance card and sticky quick-add bar" width="240" /></td>
    </tr>
  </table>
</div>

---

## Architecture

```mermaid
flowchart LR
  subgraph Client["Browser Client (React 18 + Vite 6)"]
    UI["Storefront & Admin UI\nKeraton Noir v3 + Tailwind"]
    Cache["60s TTL Catalog Cache\n& Cart/Wishlist Context"]
    CFWidget["Cloudflare Turnstile\n(Managed Widget)"]
  end

  subgraph Edge["Vercel Edge Network"]
    Headers["vercel.json\nCSP · HSTS · X-Frame-Options · SPA Rewrite"]
  end

  subgraph Supa["Supabase Backend (PostgreSQL)"]
    Auth["Supabase Auth\nEmail Verify · Reset · Turnstile"]
    DB["Postgres Tables + RLS\nproducts · variants · orders · shipping_zones"]
    RPC["Atomic RPCs & pg_cron\nreserve/commit/release stock"]
    Fn["Deno Edge Functions\ncreate-order · lookup-order\ncreate-duitku-payment · duitku-callback"]
  end

  Pay["QRIS EMVCo SVG\n& Bank Transfer Proof\n(Optional: Duitku / Xendit)"]

  UI --> Cache
  UI --> CFWidget
  UI --> Headers
  Cache --> DB
  CFWidget --> Auth
  UI --> Fn
  Fn --> RPC
  RPC --> DB
  Fn -. "optional plug-in" .-> Pay
  UI --> Pay
```

### Design Principles

- **Server-authoritative totals**: Cart prices shown in the UI are purely informational; `create-order` recalculates subtotal, shipping zone rate, tax, and total from Postgres.
- **Atomic stock accounting**: Order placement reserves variant inventory atomically, payment confirmation commits it, and cancellation/expiration releases it back to stock.
- **Fail-closed security**: Wildcard CORS origins (`*`) are ignored, webhook signatures are checked in constant time, Turnstile verification fails closed, and all internal RPCs are revoked from `anon`/`authenticated`.
- **Single-page reliability**: Route-level lazy loading plus `ErrorBoundary` and split vendor chunks (`vendor-react`, `vendor-supabase`, `vendor-icons`, `vendor-qrcode`) keep the main bundle at `137.87 kB` (`44.40 kB` gzip).

---

## Payment Workflow

| Flow | Status | Details |
|---|---|---|
| **EMVCo QRIS + Bank Transfer Proof** | **Active default** | Generates a dynamic EMVCo QRIS SVG code, displays BCA/Mandiri/BNI transfer details from `site_settings`, prints a structured `InvoiceDocument`, and lets customers submit manual payment confirmation details |
| **Duitku Sandbox / Production** | Plug-in ready | `create-duitku-payment` and `duitku-callback` Edge Functions are implemented with SHA-256 inquiry and constant-time MD5 callback verification. **Note:** New Duitku merchant registration is currently suspended/paused on Duitku's side, so manual QRIS/Bank Transfer remains the active default |
| **Xendit Invoice & Webhook** | Plug-in ready | Hardened `create-invoice` and `xendit-webhook` handlers with fail-closed token verification and strict CORS |

---

## Quick Start

### Prerequisites

- **Node.js 20 LTS** and npm
- A Supabase project (optional for UI exploration; required for live catalog and order creation)

### 1. Clone and install

```bash
git clone https://github.com/MahdiHbb1/JKommerce.git
cd JKommerce
npm install
```

### 2. Configure environment

```bash
cp .env.example .env
```

Fill at least `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`. Leave optional keys empty while exploring locally.

### 3. Run locally

```bash
npm run dev
```

Open `http://localhost:5173`. In local development mode, `vite/localEdgeFunctionsPlugin.mjs` bridges `/__dev_functions/*` so checkout and order lookup work end-to-end against your Supabase database even before Edge Functions are deployed remotely.

---

## Environment Variables

| Variable | Scope | Required | Purpose |
|---|---|---|---|
| `VITE_SUPABASE_URL` | Client | Yes | `https://<project-ref>.supabase.co` |
| `VITE_SUPABASE_ANON_KEY` | Client | Yes | Public Supabase `anon` key (protected by RLS) |
| `VITE_TURNSTILE_SITE_KEY` | Client | Optional | Public Cloudflare Turnstile Site Key (`0x4...`) |
| `VITE_WHATSAPP_NUMBER` | Client | Optional | Business WhatsApp number (`62...`, minimum 8 digits to render concierge CTA) |
| `SUPABASE_DB_URL` | Local CLI | Optional | Session pooler URI for `supabase db push` and `verify-db.mjs` |
| `SUPABASE_ACCESS_TOKEN` | Local CLI | Optional | Scoped Personal Access Token (`edge_functions_read`, `edge_functions_write`, `edge_functions_secrets_write` required for remote deploy) |
| `ALLOWED_ORIGINS` | Edge Function | Deploy | Comma-separated production origins (wildcards ignored) |
| `TURNSTILE_SECRET_KEY` | Edge Function | Deploy | Server-side Cloudflare Turnstile secret (never prefix with `VITE_`) |
| `DUITKU_ENV` | Edge Function | Optional | `sandbox` or `production` |
| `DUITKU_MERCHANT_CODE` | Edge Function | Optional | Duitku merchant code once account registration is active |
| `DUITKU_API_KEY` | Edge Function | Optional | Duitku API key |
| `DUITKU_CALLBACK_URL` | Edge Function | Optional | Hosted `duitku-callback` function URL |
| `DUITKU_RETURN_URL` | Edge Function | Optional | Storefront return URL (`/order-received`) |

---

## Database & Verification

```bash
# Push schema migrations (requires SUPABASE_DB_URL)
npx supabase db push --db-url "$SUPABASE_DB_URL"

# Verify schema, RLS policies, RPC permissions, stock math, and idempotency
node scripts/verify-db.mjs

# Quality checks
npm run lint
npm test
npm run build
```

Deploy Supabase Edge Functions when your Personal Access Token includes Edge Function scopes:

```bash
npx supabase functions deploy create-order lookup-order create-duitku-payment duitku-callback \
  --no-verify-jwt --remote=<project-ref>
```

---

## Repository Structure

```text
.
├── .github/
│   ├── ISSUE_TEMPLATE/         # Structured bug & feature request YAML forms
│   ├── workflows/ci.yml        # GitHub Actions: lint, test, build
│   ├── dependabot.yml          # Automated dependency updates
│   └── PULL_REQUEST_TEMPLATE.md
├── docs/
│   ├── media/                  # Live production screenshots used in README
│   ├── runbook/                # Supabase, hosting, admin, and security runbooks
│   └── brand-market-strategy.md
├── scripts/                    # DB sync, verification, and E2E helpers
├── src/
│   ├── assets/images/          # Studio product & editorial lookbook photography
│   ├── components/             # Hero3D, ClothTiltStage, ProductCard, SizeGuide, Provenance, Turnstile, Invoice
│   ├── context/                # Auth, Cart, Wishlist, Order, Language, Toast
│   ├── lib/                    # Supabase client, TTL catalog cache, QRIS EMVCo, color previews
│   └── pages/                  # Home, Shop, ProductDetail, Cart, Checkout, OrderReceived, Account, Admin
├── supabase/
│   ├── functions/              # Deno Edge Functions + shared pricing/CORS/Turnstile/Duitku modules
│   └── migrations/             # Append-only PostgreSQL migrations
├── vite/                       # Local dev Edge Function bridge plugin
├── DESIGN.md                   # Keraton Noir v3 visual system & layout rules
└── vercel.json                 # Hardened CSP, HSTS, security headers & SPA rewrite
```

---

## Documentation Index

- [`DESIGN.md`](DESIGN.md) - Keraton Noir v3 visual language, tokens, typography, and motion rules.
- [`docs/brand-market-strategy.md`](docs/brand-market-strategy.md) - Positioning, pricing tiers, and market calibration.
- [`docs/runbook/00-supabase-setup.md`](docs/runbook/00-supabase-setup.md) - Supabase schema, RLS, and seed setup.
- [`docs/runbook/01-hosting-domain.md`](docs/runbook/01-hosting-domain.md) - Static hosting and domain setup.
- [`docs/runbook/02-admin-stock.md`](docs/runbook/02-admin-stock.md) - Admin stock operations.
- [`docs/runbook/03-security-auth-duitku.md`](docs/runbook/03-security-auth-duitku.md) - Vercel deployment, Turnstile, email verification, and payment gateways.
- [`CHANGELOG.md`](CHANGELOG.md) - Release notes and architectural milestones.

---

## Security

Security controls, supported versions, and private vulnerability disclosure instructions are documented in [`SECURITY.md`](SECURITY.md).

---

## Roadmap

- [x] Keraton Noir v3 design system, Liquid Glass surfaces, and 3D multi-batik hero
- [x] 20-SKU market-calibrated studio catalog hydrated live from Supabase
- [x] Pixel-aligned 2.4x optical `Serat` weave loupe and live per-color swatch previews
- [x] EMVCo QRIS SVG, bank transfer selector, printable `InvoiceDocument`, and manual proof confirmation
- [x] Verified email signup, password reset recovery, and Cloudflare Turnstile (Managed)
- [x] Vendor chunk splitting, 60s TTL catalog cache, `ErrorBoundary`, and `Product` JSON-LD SEO
- [x] Size guide modal (`cm` / `inci`), craft provenance passport, `Galeri` / `Editorial` toggle, Shop-the-Look, and complimentary gift wrap
- [x] Connect custom domain (`https://www.janoerkoening.my.id`) via Cloudflare DNS & Vercel SSL
- [x] Connect custom transactional SMTP (Resend) once sending domain is verified
- [ ] Deploy hosted Supabase Edge Functions with scoped PAT (`edge_functions_write`)
- [ ] Enable automated gateway callbacks (Midtrans / Xendit, or Duitku once registration reopens)

---

## Contributing

Contributions are welcome. Read [`CONTRIBUTING.md`](CONTRIBUTING.md) before opening a pull request.

## License

Released under the [MIT License](LICENSE). Built for **Janoer Koening Batik Atelier**.
