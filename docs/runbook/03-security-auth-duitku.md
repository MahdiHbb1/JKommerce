# Runbook 03 · Vercel, Auth Email Verifikasi, Cloudflare Turnstile & Duitku Sandbox

Panduan konfigurasi produksi untuk mengamankan autentikasi, memperbaiki deploy Vercel, mengaktifkan CAPTCHA Cloudflare Turnstile, dan menyambungkan Duitku Sandbox.

---

## 1. Perbaikan Deploy Vercel (Katalog Tidak Muncul)

Root cause yang ditemukan:
1. File `vercel.json` sempat terhapus saat migrasi ke Cloudflare Pages (`public/_headers` dan `public/_redirects` tidak dibaca otomatis oleh Vercel). File [vercel.json](file:///d:/HBB/WEBSJKDD/batik-ecommerce/vercel.json) kini sudah dipulihkan lengkap dengan SPA rewrite dan header keamanan ketat (CSP, HSTS, X-Frame-Options, Referrer-Policy).
2. `main` kini memuat katalog langsung dari Supabase (bukan data statis lokal). Pastikan **Environment Variables** di **Vercel Dashboard -> Settings -> Environment Variables** terisi:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VITE_WHATSAPP_NUMBER` (opsional, format `62...`)
   - `VITE_TURNSTILE_SITE_KEY` (opsional setelah dibuat di Cloudflare)
   - **Root Directory** di Vercel: `batik-ecommerce`
   - Setelah menyimpan env vars, klik **Redeploy** pada Vercel.

---

## 2. Supabase vs Neon (Pertimbangan Arsitektur)

Keduanya sama-sama berbasis **PostgreSQL**. Untuk Janoer Koening saat ini, **tetap memakai Supabase jauh lebih praktis dan aman** karena:
- Aplikasi sudah bergantung pada **Supabase Auth** (login, verifikasi email, reset password, CAPTCHA bawaan), **Row Level Security (RLS)**, **Edge Functions**, **Storage**, dan `pg_cron` (pembatalan otomatis pesanan kedaluwarsa).
- **Neon** unggul untuk *database branching* dan *serverless Postgres murni*, tetapi tidak menyediakan Auth/Storage/Edge Functions bawaan sehingga pindah ke Neon mengharuskan Anda membangun & membayar layanan tambahan (misalnya Clerk/Auth.js + S3/R2 + worker cron terpisah).
- **Rekomendasi:** Pertahankan Supabase agar arsitektur tetap ringkas, aman, dan berbiaya `Rp 0` di tahap awal.

---

## 3. Verifikasi Email, Reset Password & Cloudflare Turnstile

### A. Cloudflare Turnstile (Gratis)
1. Buka Cloudflare Dashboard -> **Turnstile -> Add Site**.
2. Isi domain Anda (misalnya `*.vercel.app` dan domain kustom + `localhost`).
3. Pilih mode **Managed** (paling ramah pengguna).
4. Salin **Site Key** -> taruh di Vercel & `.env` sebagai `VITE_TURNSTILE_SITE_KEY`.
5. Salin **Secret Key** -> simpan sebagai rahasia server (JANGAN memakai prefix `VITE_`):
   - **Supabase Dashboard -> Authentication -> Bot and Abuse Protection -> Enable Turnstile**, tempel Secret Key.
   - **Supabase Secrets** untuk Edge Functions: `supabase secrets set TURNSTILE_SECRET_KEY=...`.

### B. Supabase Email Verification & Reset Password
1. **Supabase Dashboard -> Authentication -> Providers -> Email**:
   - Aktifkan **Confirm email** (`ON`) agar akun wajib memverifikasi email sebelum masuk.
   - Aktifkan **Secure email change** (`ON`).
2. **Supabase Dashboard -> Authentication -> URL Configuration**:
   - **Site URL**: `https://domain-anda.vercel.app`
   - **Redirect URLs**: tambahkan:
     - `https://domain-anda.vercel.app/account?verified=1`
     - `https://domain-anda.vercel.app/reset-password`
     - `http://localhost:5173/account?verified=1`
     - `http://localhost:5173/reset-password`
3. Untuk produksi agar email verifikasi/reset tidak masuk spam dan melewati batas kirim bawaan Supabase, hubungkan **Custom SMTP** (misalnya **Resend**, free tier 3.000 email/bulan).

---

## 4. Duitku Sandbox & Hardening Edge Functions

> **Status saat ini (2026-12-26):** Pendaftaran merchant baru di Duitku sedang ditangguhkan/suspend dari sisi penyedia. Alur aktif produksi sementara menggunakan **EMVCo QRIS SVG + Transfer Bank Manual (BCA/Mandiri/BNI) + Form Konfirmasi Bukti Pembayaran**. Seluruh handler Duitku & Xendit tetap siap diaktifkan begitu akun merchant tersedia.

Perbaikan keamanan yang sudah diterapkan:
- `supabase/functions/create-invoice/index.ts`: CORS ketat (tanpa `*`), rate limit per IP, wajib cocok `order_number` + `email`, dan selalu membaca `total_idr` dari `public.orders` (bukan nominal dari browser).
- `supabase/functions/xendit-webhook/index.ts`: gagal tertutup bila token kosong, verifikasi token constant-time, cek kecocokan nominal, panggil RPC atomik `commit_order_stock` / `release_order_stock`, isi `paid_at`, dan catat `order_events`.
- `supabase/functions/create-duitku-payment/index.ts` & `duitku-callback/index.ts`: mendukung **Duitku Sandbox & Production** (QRIS `SP`, VA BCA `BC`, Mandiri `M2`, BNI `I1`, BRI `BR`) dengan verifikasi tanda tangan SHA-256 / MD5 constant-time dan commit stok atomik.

Langkah mengaktifkan Duitku Sandbox:
1. Daftar gratis di **Duitku**, masuk ke dashboard **Sandbox**, buat proyek, dan salin **Merchant Code** serta **API Key**.
2. Set secrets di Supabase (saat siap deploy Edge Functions):
   ```powershell
   supabase secrets set ALLOWED_ORIGINS="https://domain-anda.vercel.app,http://localhost:5173"
   supabase secrets set DUITKU_ENV="sandbox"
   supabase secrets set DUITKU_MERCHANT_CODE="DSxxxx"
   supabase secrets set DUITKU_API_KEY="api-key-sandbox"
   supabase secrets set DUITKU_CALLBACK_URL="https://qktvhhzniaearlpzbffv.supabase.co/functions/v1/duitku-callback"
   supabase secrets set DUITKU_RETURN_URL="https://domain-anda.vercel.app/order-received"
   ```
3. Deploy Edge Functions (`create-order`, `lookup-order`, `create-duitku-payment`, `duitku-callback`).

---

## 5. Ringkasan Posisi Keamanan Saat Ini

- **Sudah kuat:** RLS aktif di semua tabel sensitif, RPC internal diblokir dari `anon`/`authenticated`, race-condition stok ditangani atomik, idempotency order, CSP + HSTS + `X-Frame-Options: DENY` di Vercel (`vercel.json`) dan Cloudflare (`public/_headers`), `create-invoice` & `xendit-webhook` sudah di-hardening, validasi kata sandi kuat (min. 8 karakter + huruf besar/kecil/angka), verifikasi email + kirim ulang dengan cooldown 60 detik, halaman `/reset-password`, serta komponen & verifier **Cloudflare Turnstile**.
- **Perlu tindakan pemilik sebelum live penuh:** isi env vars di Vercel & redeploy, aktifkan Turnstile key + SMTP di Supabase Dashboard, ganti rekening bank & NMID placeholder di `site_settings`, dan deploy Edge Functions.
