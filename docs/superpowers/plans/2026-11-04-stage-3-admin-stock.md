# Stage 3 Admin First Slice Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Give the single owner a mobile-first `/admin` screen to sign in with an existing Supabase admin account, see every product and variant, and correct physical stock with a required reason.

**Architecture:** One additive Postgres RPC owns every stock write and writes the existing `stock_movements` ledger. The React admin route sits outside the public storefront layout, guards access in the client for usability, and relies on `is_admin()` plus RLS/RPC grants as the real authority. No new hosting, payment, or background component.

**Tech Stack:** React 18, Vite 6, Tailwind 3, Supabase Postgres/Auth/PostgREST, Vitest + Testing Library, existing Heritage design tokens.

**Spec:** `docs/superpowers/specs/2026-10-19-jkommerce-upgrade-design.md` section 5.5; `DESIGN.md`.

## Global Constraints

- Admin copy is Indonesian only. No bilingual keys are required, but every visible string must be Indonesian and specific.
- Stock and money are integers. Never use a float for a stock count.
- The client may hide admin data for non-admins, but the database RPC and RLS remain the authority. A non-admin must fail at the RPC.
- `stock_on_hand` must never go below `stock_reserved`, and must never go below zero.
- Every stock change writes one `stock_movements` row with `kind = 'adjust'`, `actor = 'admin'`, the integer delta, and the owner's reason.
- No new runtime dependency. No new service, queue, cron, or hosting component.
- Admin route is outside the public `Layout`, so no storefront header, footer, or bottom navigation.
- Interactive targets are at least 44 x 44 px. Mobile is the primary width. No horizontal overflow.
- No fake claims, reviews, ratings, statistics, or placeholder WhatsApp numbers.
- No em dash in visible copy or new documents.
- Do not claim production readiness and do not seed `shipping_zones`.
- Commit small per task with Conventional Commits. Do not push.

## Review Focus

1. A stock edit must not create `stock_on_hand < stock_reserved` or a negative available count. The SQL verification script and the stock editor error state own this.
2. A logged-in non-admin must not be able to read inactive products or mutate stock. The admin UI guard and the RPC rejection test own this.
3. A mobile owner must reach and save a stock edit without horizontal scrolling, a hidden save button, or a tap target below 44 px. The responsive browser check owns this.
4. An empty catalog, failed product load, failed stock save, and missing admin role must each show a specific Indonesian state, not a blank screen. The UI tests own this.
5. A wrong password, expired session, and missing Supabase configuration must not leave the owner on a dead screen. The login tests own this.

---

### Task 1: Admin stock RPC and database verification

**Files:**
- Create: `supabase/migrations/20261104090000_admin_stock.sql`
- Create: `scripts/verify-admin-stock.mjs`
- Modify: `package.json`

**Interfaces:**
- Produces: `public.admin_set_variant_stock(p_variant_id uuid, p_stock_on_hand integer, p_reason text) returns jsonb`
- Produces JSON keys: `variant_id`, `stock_on_hand`, `stock_reserved`, `stock_available`, `delta`
- Produces npm script: `npm run verify:admin`

- [ ] **Step 1: Write the migration**

Create `supabase/migrations/20261104090000_admin_stock.sql`. The function must:

1. Reject callers where `public.is_admin()` is false with `raise exception 'not_authorized'`.
2. Trim `p_reason`; reject null, shorter than 3 characters, or longer than 200 with `raise exception 'reason_required'`.
3. Reject null, negative, or greater than 1000000 `p_stock_on_hand` with `raise exception 'invalid_stock'`.
4. Select the variant `for update`; raise `variant_not_found` when missing.
5. Raise `stock_below_reserved` when the new value is below `stock_reserved`.
6. Compute `v_delta := p_stock_on_hand - v_variant.stock_on_hand`; raise `no_change` when zero.
7. Update `product_variants.stock_on_hand`.
8. Insert into `stock_movements` with `kind = 'adjust'`, the delta, the trimmed reason, and `actor = 'admin'`.
9. Return the JSON keys listed in Interfaces.
10. Use `security definer` and `set search_path = public`.
11. `revoke all` from `public` and `grant execute` to `authenticated` only.

- [ ] **Step 2: Write the database verification script**

Create `scripts/verify-admin-stock.mjs` using the existing `pg` pattern from `scripts/verify-db.mjs`. It must:

1. Load `.env` with `process.loadEnvFile('.env')`, read `SUPABASE_DB_URL`, and exit with a clear message when missing.
2. Check that the function exists and that `anon` has no execute privilege while `authenticated` does.
3. In a transaction, insert a throwaway product and variant with `stock_on_hand = 5`, `stock_reserved = 2`, then set `local role authenticated` and `request.jwt.claims` to an admin claim. Call the RPC with `8` and a reason. Assert the returned JSON and the `stock_movements` row (`delta = 3`, `actor = 'admin'`, reason preserved). Roll back.
4. Repeat in separate transactions, each rolled back, and assert the exact errors: non-admin claim returns `not_authorized`, new stock `1` returns `stock_below_reserved`, short reason returns `reason_required`, and unchanged stock returns `no_change`.
5. Print `PASS` or `FAIL` per check and exit non-zero on any failure.

- [ ] **Step 3: Register the verification script**

Add `"verify:admin": "node scripts/verify-admin-stock.mjs"` to `package.json` scripts. Do not add a dependency.

- [ ] **Step 4: Apply the migration**

Load `SUPABASE_DB_URL` from `.env` without printing it, then run:

```powershell
npx supabase db push --db-url $env:SUPABASE_DB_URL --yes
```

Expected: the new migration is listed as applied; no other pending migration is created.

- [ ] **Step 5: Run the database verification**

Run: `npm run verify:admin`
Expected: all checks PASS, including the non-admin rejection and the ledger row.

- [ ] **Step 6: Commit**

```bash
git add supabase/migrations/20261104090000_admin_stock.sql scripts/verify-admin-stock.mjs package.json
git commit -m "feat(admin): add audited variant stock RPC"
```

---

### Task 2: Admin data access helpers

**Files:**
- Create: `src/lib/db/admin.js`
- Test: `src/lib/db/__tests__/admin.test.js`

**Interfaces:**
- Produces: `fetchAdminProducts(): Promise<AdminProduct[]>`
- Produces: `setVariantStock({ variantId, stockOnHand, reason }): Promise<StockResult>`
- `AdminProduct`: `{ id, slug, name, price_idr, images, is_active, needs_verification, variants }`
- `AdminVariant`: `{ id, sku, size, color, is_active, stock_on_hand, stock_reserved, stock_available }`
- `StockResult`: `{ variant_id, stock_on_hand, stock_reserved, stock_available, delta }`

- [ ] **Step 1: Write the failing helper tests**

Create `src/lib/db/__tests__/admin.test.js` following the mocking pattern in `catalog.test.js`. Cover:

1. `fetchAdminProducts` selects every product, including inactive ones, maps `stock_available = stock_on_hand - stock_reserved`, and sorts variants by size then color.
2. `fetchAdminProducts` throws `Gagal memuat produk admin: boom` on a query error.
3. `setVariantStock` calls `supabase.rpc('admin_set_variant_stock', { p_variant_id, p_stock_on_hand, p_reason })` with exact values and returns the response data.
4. `setVariantStock` throws the RPC message on error, or `Gagal menyimpan stok` when the message is missing.

- [ ] **Step 2: Run the tests and verify they fail**

Run: `npx vitest run src/lib/db/__tests__/admin.test.js --maxWorkers=1`
Expected: FAIL because `../admin.js` does not exist.

- [ ] **Step 3: Implement the helper**

Create `src/lib/db/admin.js`. Use `isSupabaseConfigured` and `supabase` from `../supabaseClient.js`. Select `id, slug, name, price_idr, images, is_active, needs_verification, product_variants(id, sku, size, color, stock_on_hand, stock_reserved, is_active)` from `products`. Order products by `sort_order` then `created_at`. Sort variants in JavaScript with `localeCompare` on `size`, then `color`. Clamp available stock with `Math.max(0, onHand - reserved)`. Do not expose `stock_on_hand` on the public catalog helper.

- [ ] **Step 4: Run the tests**

Run: `npx vitest run src/lib/db/__tests__/admin.test.js --maxWorkers=1`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/lib/db/admin.js src/lib/db/__tests__/admin.test.js
git commit -m "feat(admin): add admin catalog and stock helpers"
```

---

### Task 3: Mobile-first admin screen

**Files:**
- Create: `src/pages/Admin/Admin.jsx`
- Create: `src/pages/Admin/AdminLogin.jsx`
- Create: `src/pages/Admin/AdminProducts.jsx`
- Create: `src/pages/Admin/StockEditor.jsx`
- Test: `src/pages/Admin/__tests__/Admin.test.jsx`

**Interfaces:**
- Consumes: `useAuth()` with `user`, `loading`, `isSupabaseConfigured`, `signIn`, `signOut`
- Consumes: `fetchAdminProducts`, `setVariantStock` from Task 2
- Consumes: `formatIDR` from `src/lib/money.js`
- Consumes: `Button` from `src/components/ui/Button.jsx`
- Produces: default `Admin` page component

**Design read:** Reading this as a single-operator stock desk for a batik owner on a phone, in the Heritage Editorial language, dial ENERGY 1 / RHYTHM 1 / MOTION 1. The focal point on each row is the available stock count. The single accent is the brown action color; gold is reserved for the low-stock text label. No decorative icons, no card grid, no animation beyond focus and pressed states.

- [ ] **Step 1: Write the failing UI tests**

Create `src/pages/Admin/__tests__/Admin.test.jsx`. Mock `../../../context/AuthContext`, `../../../lib/db/admin`, and `../../../components/Seo/PageMeta`. Cover:

1. Logged-out state shows the heading `Masuk Panel Admin`, the email and password fields, and the `Masuk` button.
2. Non-admin state shows `Akun ini tidak punya akses admin` and the signed-in email, and does not render product data.
3. Admin state shows the product name, variant SKU, physical stock, reserved stock, and available stock after loading.
4. Admin state with an empty response shows `Belum ada produk`.
5. Admin state with a failed response shows `Gagal memuat produk` and a `Coba lagi` button.
6. Opening `Ubah stok`, changing physical stock to `8`, filling reason `Barang datang`, and submitting calls `setVariantStock` with `{ variantId: 'v1', stockOnHand: 8, reason: 'Barang datang' }`, then shows `Stok SKU-1 diperbarui`.
7. A `stock_below_reserved` rejection shows `Stok fisik tidak boleh lebih kecil dari stok yang ditahan` and keeps the editor open.
8. Wrong-password login shows `Email atau kata sandi salah`.

Run: `npx vitest run src/pages/Admin/__tests__/Admin.test.jsx --maxWorkers=1`
Expected: FAIL because the page files do not exist.

- [ ] **Step 2: Implement the page shell and login**

Create `Admin.jsx` with `PageMeta title="Panel Admin" noIndex`. Render a paper background, a compact header (`Janoer Koening`, `Panel Admin`), and a `main` container with `max-w-3xl`, `px-4 py-6 sm:px-6`, and bottom padding. States:

1. Supabase missing: heading `Panel Admin` and text `Supabase belum dikonfigurasi. Panel admin belum bisa dipakai.`
2. Auth loading: `role="status"` text `Memuat sesi...`
3. No user: render `AdminLogin`.
4. User without `user.app_metadata.role === 'admin'`: heading `Akses ditolak`, text `Akun ini tidak punya akses admin.`, the email, and a `Keluar` button.
5. Admin: header shows the email and `Keluar`; render `AdminProducts`.

Create `AdminLogin.jsx` with a single form, native inputs, `autoComplete="email"` and `autoComplete="current-password"`, required email and password, a `Masuk` submit button with loading text `Memeriksa...`, and an error paragraph with `role="alert"`. Map `invalid login credentials` to `Email atau kata sandi salah`, `email not confirmed` to `Email belum dikonfirmasi.`, and everything else to `Gagal masuk. Coba lagi.`

- [ ] **Step 3: Implement the product list and stock editor**

Create `AdminProducts.jsx`:

1. Fetch on mount. Show `role="status"` `Memuat produk...`, `role="alert"` `Gagal memuat produk.` with a `Coba lagi` button, or `Belum ada produk.` when the array is empty.
2. Show a header with `Produk`, the count, and a `Muat ulang` button.
3. Render one `article` per product with name, slug, `formatIDR(price_idr)`, `Aktif` or `Nonaktif`, and `Perlu verifikasi` only when `needs_verification` is true.
4. Render each variant as a list item with size/color, SKU, and a three-column definition list: `Fisik`, `Ditahan`, `Tersedia`. Show `Habis` when available is 0 and `Menipis` when available is 1 or 2. These labels are text, not color-only.
5. Render an `Ubah stok` button per variant. Opening it replaces the button with `StockEditor`; only one editor is open at a time.
6. On save, call `setVariantStock`, update the matching variant in local state, close the editor, and show `role="status"` `Stok {sku} diperbarui.`

Create `StockEditor.jsx`:

1. Focus and select the stock input on mount.
2. Labels: `Stok fisik` and `Alasan perubahan`. Helper text explains `Stok fisik adalah jumlah barang yang benar-benar ada. Stok ditahan adalah barang yang sudah dipesan dan belum dikirim.`
3. Stock input uses `type="number"`, `inputMode="numeric"`, `min="0"`, `step="1"`.
4. Validate an integer from 0 to 1,000,000 and a trimmed reason of at least 3 characters before calling `onSave`.
5. Show `Stok belum berubah.` when the value equals the current `stock_on_hand`.
6. Buttons: `Simpan stok` and `Batal`, both at least 44 px tall.
7. Map `stock_below_reserved` to `Stok fisik tidak boleh lebih kecil dari stok yang ditahan.`, `reason_required` to `Alasan wajib diisi minimal 3 karakter.`, `not_authorized` to `Sesi admin tidak valid. Silakan masuk ulang.`, and any other message to `Gagal menyimpan stok. Coba lagi.`
8. Use `role="alert"` for errors. Do not close the editor on error.

- [ ] **Step 4: Run the UI tests**

Run: `npx vitest run src/pages/Admin/__tests__/Admin.test.jsx --maxWorkers=1`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/pages/Admin
git commit -m "feat(admin): add mobile stock desk"
```

---

### Task 4: Route separation, noindex, and verification

**Files:**
- Modify: `src/App.jsx`
- Create: `public/robots.txt`
- Create: `docs/runbook/02-admin-stock.md`
- Possibly modify: `src/components/Layout/Layout.jsx` only if the route split requires it

**Interfaces:**
- Consumes: `Admin` from Task 3
- Produces: `/admin` outside the storefront `Layout`
- Produces: all existing public routes unchanged inside the storefront layout

- [ ] **Step 1: Restructure the routes**

Modify `src/App.jsx` to import `Outlet` and lazy-load `Admin`. Replace the single `Layout` wrapper with a layout route:

```jsx
<Route path="/admin" element={<Admin />} />
<Route element={<PublicLayout />}>
  <Route path="/" element={<Home />} />
  {/* existing public routes unchanged */}
  <Route path="*" element={<NotFound />} />
</Route>
```

`PublicLayout` renders `<Layout><Outlet /></Layout>`. Keep `ScrollToTop` and `Suspense` around the route tree. The `/admin` route must not render the storefront header, footer, or mobile bottom navigation.

- [ ] **Step 2: Add robots exclusion**

Create `public/robots.txt`:

```text
User-agent: *
Allow: /
Disallow: /admin
```

- [ ] **Step 3: Write the owner runbook**

Create `docs/runbook/02-admin-stock.md` in Indonesian. Explain:

1. The owner account must exist in Supabase Auth and have `app_metadata.role = "admin"`.
2. How to open `/admin`, sign in, read `Fisik`, `Ditahan`, and `Tersedia`, open `Ubah stok`, enter the real physical count, write a reason, and save.
3. A stock edit does not create an order or take payment. It only corrects the catalog count.
4. If the owner sees `Akses ditolak`, the account is not marked admin. If the owner sees `Fitur stok belum aktif`, the migration has not been applied.
5. This slice has no product creation, order management, payment verification, or content editing yet.

- [ ] **Step 4: Run the full verification**

Run:

```powershell
npm test
npm run lint
npm run build
npm run verify:admin
```

Expected: all tests PASS, lint 0 errors (warnings allowed only if pre-existing), build PASS, database checks PASS.

- [ ] **Step 5: Browser check**

Start `npm run dev`. Use a real browser at 390 x 844 and 1280 x 800. Record:

1. `/admin` shows the login form, not the storefront shell.
2. Empty submit is blocked by the required fields.
3. Wrong credentials show the Indonesian error and the form stays usable.
4. The page has no horizontal scroll at 390 px.
5. The email, password, and submit controls are at least 44 px tall and keyboard focus is visible.
6. No console errors on load.

Admin product and stock-edit click-through requires an owner account. If credentials are not available, record that limit honestly and rely on the mocked UI tests for those states.

- [ ] **Step 6: Commit**

```bash
git add src/App.jsx public/robots.txt docs/runbook/02-admin-stock.md
git commit -m "feat(admin): separate admin route and document stock workflow"
```

---

## Self-Review

- Spec coverage: owner login, product list, and per-variant stock editing are all covered. Orders, payments, content, settings, MFA, and product creation remain intentionally out of scope for this slice.
- Security: the RPC checks `is_admin()`, revokes public execute, and writes the ledger through a security-definer function. The client guard is not treated as authority.
- Data integrity: the RPC blocks stock below reserved and records the delta and reason.
- Mobile: single-column list, 44 px controls, no table, no horizontal scroll.
- Honesty: no fabricated claims or placeholder contact data. The runbook states what this slice does not do.
- Open dependency: an owner Supabase Auth account with `app_metadata.role = "admin"` must exist before the browser login can be tested.

---

## Execution evidence

Tanggal: 4 November 2026. Branch `stage-3-admin`, base `0a8f4f7`.

- `npm test`: 16 files, 95 tests pass.
- `npm run lint`: 0 errors, 62 warnings (kebijakan a11y peringatan yang sudah ada).
- `npm run build`: PASS.
- `npm run verify:admin`: 14/14 PASS, termasuk penolakan baca produk/varian nonaktif oleh non-admin.
- Browser check nyata memakai Chrome headless lewat DevTools Protocol pada `/admin` lokal:
  - 390x844: tanpa scroll horizontal (390/390), email, kata sandi, dan tautan kembali 44 px, tombol masuk 52 px, tanpa nav/footer toko, `noindex, nofollow` ada.
  - 1280x800: tanpa scroll horizontal (1280/1280), ukuran target sama.
  - Kirim kosong diblokir field wajib; Tab pertama mencapai email; fokus keyboard terlihat.
  - Kredensial salah menampilkan `Email atau kata sandi salah.` dan form tetap bisa dipakai.
  - Satu entri log 400 dari percobaan kredensial salah yang memang disengaja; tidak ada exception JavaScript.
  - Daftar produk dan simpan stok belum bisa diklik dengan akun owner karena kredensial owner belum tersedia. State itu dicakup 12 test UI bermock.
- Screenshot dan hasil mentah disimpan di workspace lokal `.superpowers/sdd/2026-11-04-stage-3-admin-stock/evidence/` (gitignored).
