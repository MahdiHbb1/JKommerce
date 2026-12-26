# Changelog

All notable changes to **Janoer Koening Batik Atelier (JKommerce)** are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-12-26

### Added
- **Keraton Noir v3 design system** (`DESIGN.md`): warm paper and Obsidian Noir surfaces, Liquid Glass components, Playfair Display + Inter variable typography, and bilingual `ID` / `EN` copy.
- **3D hero & textile showcase**: multi-batik `Hero3DShowcase` on `/` and interactive `ClothTiltStage` with a pixel-aligned **2.4x optical `Serat` weave loupe** synchronized with active color tint/filter previews.
- **Studio catalog (20 SKUs / 169 variants)**: market-calibrated batik pricing (`Rp 465.000` to `Rp 5.850.000`), studio product photography, and live Supabase catalog sync scripts.
- **Atelier UX upgrades (Wave 3)**:
  - `SizeGuideModal` with live `cm` / `inci` unit conversion and Escape handling.
  - `CraftProvenanceCard` displaying origin center, craft technique, fiber material, and production lead time.
  - Mobile floating `.pdp-sticky-bar` quick-add bar positioned cleanly above bottom navigation.
  - Interactive per-color swatch preview buttons on `ProductCard` (outside `<Link>`).
  - `Galeri` / `Editorial` grid density toggle on `/shop`.
  - Sibling Liquid Glass `Belanja Look Ini` Shop-the-Look QuickView triggers on the Lookbook spread.
  - Complimentary Atelier gift wrapping option with 160-character card message and `Atelier Concierge` sidebar card on `/checkout`.
- **Checkout, QRIS & invoice flow**: 2-step Indonesian shipping checkout across 6 active shipping zones (38 provinces), dynamic EMVCo QRIS SVG generator, BCA/Mandiri/BNI bank transfer selector, printable `InvoiceDocument`, manual payment proof confirmation form, and local dev Edge Function bridge (`vite/localEdgeFunctionsPlugin.mjs`).
- **Authentication & bot protection**: verified email signup, resend verification cooldown (60s), `/reset-password` recovery flow, strong password validation (min. 8 chars with uppercase, lowercase, and digit), and **Cloudflare Turnstile** (`Managed` mode) wired across frontend, Supabase Auth Attack Protection, and `_shared/turnstile.ts`.
- **Payment plug-in handlers**: hardened `create-invoice` and `xendit-webhook`, plus `create-duitku-payment` and `duitku-callback` with SHA-256 inquiry and constant-time MD5 callback signature verification.
- **Performance & resilience**: `vite.config.js` vendor chunk splitting (`index.js` reduced from `599.78 kB` to `137.87 kB` / `44.40 kB` gzip), `60s` TTL catalog cache, `ErrorBoundary`, and `Product` JSON-LD structured data.
- **Repository polish**: live production screenshots in `docs/media/`, Mermaid architecture diagram, `LICENSE` (MIT), `SECURITY.md`, `CONTRIBUTING.md`, GitHub Issue/PR templates, and `package.json` metadata.

### Fixed
- Restored hardened `vercel.json` with strict CSP (including `challenges.cloudflare.com` and Duitku domains), HSTS, `X-Frame-Options: DENY`, and SPA rewrites.
- Fixed mobile PDP sticky bar clearance (`+10.67px` gap above bottom navigation pill).
- Suppressed broken WhatsApp concierge link when configured placeholder has fewer than 8 digits.
- Added `<meta name="mobile-web-app-capable" content="yes" />` to remove Chrome's deprecation warning.
