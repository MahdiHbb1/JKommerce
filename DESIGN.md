# DESIGN.md — Keraton Noir & Ivory · Haute Batik Atelier (v3)

Status: disetujui sebagai arah upgrade total oleh pemilik pada 26 Des 2026.
Menggantikan arah v2 (*Heritage Editorial Hangat*) untuk mengangkat **Janoer Koening** ke standar rumah mode & e-commerce batik mewah siap produksi dengan panggung **Obsidian Noir**, lantai **Archival Ivory**, komponen **Liquid Glass** optik, dan inspeksi **3D batik** interaktif.

Filter antislop berjalan dalam **MODE DURING** (aturan diterapkan saat merancang dan ditutup Delivery Gate + bukti browser).

---

## 1. Identitas & Posisi Rumah Mode

- **Rumah Mode:** Janoer Koening — rumah batik Indonesia (*batik tulis, cap, dan printing*) untuk ruang kerja, perjamuan resmi, dan koleksi pribadi.
- **Kepribadian:** tenang, berwibawa, puitis tapi jujur. Seperti katalog pameran tekstil di ruang galeri malam yang menyorot satu kain di bawah lampu sorot hangat.
- **Bahasa Visual:** dual-tone **Keraton Noir & Archival Ivory** — babak panggung gelap obsidian (`#120E0B`) yang dramatis dan selaras dengan fotografi studio hitam-emas milik pemilik, diselingi lantai editorial gading hangat (`#F8F4EC`) untuk membaca katalog, spesifikasi, dan checkout dengan tenang.
- **Audiens:** pembeli Indonesia (utama) dan kolektor batik internasional. UI dwibahasa (`id` / `en`).

## 2. Dial Desain (antislop Part 3)

**ENERGY 3 / RHYTHM 3 / MOTION 3**

- **ENERGY 3:** pembuka sinematik berwibawa dengan panggung 3D orbital 5 kain batik dan sorotan emas hangat.
- **RHYTHM 3:** ritme majalah mode dual-tone yang bergantian tajam (Noir 3D Hero → Ivory Index Strip → Ivory Gallery → Full-Bleed Noir Lookbook → Warm Linen Craft Triptych → Ivory 3D Motif Archive → Manifesto & Care Triad → Obsidian Colophon Footer).
- **MOTION 3:** gerak memiliki fisika dan fungsi taktil — rotasi orbital 3D dengan drag/swipe/panah, kemiringan *spring tilt* halus mengikuti kursor, sapuan kilau sutera (*satin sheen*), lensa pembesar makro 2,2× untuk melihat serat dan goresan canting, serta transisi optik Liquid Glass. Seluruh gerak non-esensial menghormati `prefers-reduced-motion: reduce`.

## 3. Sistem Warna Dual-Tone (Terverifikasi WCAG AA/AAA)

Maksimal 3 warna inti (*Obsidian*, *Ivory/Linen*, *Soga Brown*) + 1 aksen tunggal (*Molten Gold*). Seluruh pasangan utama sudah dihitung dengan `contrast-check.py`:

| Peran | Token | Hex | Rasio Kontras |
| --- | --- | --- | --- |
| Panggung Gelap (Hero, Lookbook, Footer) | `--color-obsidian` | `#120E0B` | Latar gelap utama |
| Permukaan Gelap Terangkat | `--color-obsidian-raised` | `#1C1611` | Permukaan panel gelap |
| Lantai Editorial Terang | `--color-paper` | `#F8F4EC` | Latar katalog & checkout |
| Permukaan Terang Terangkat | `--color-paper-raised` | `#FFFDF9` | Kartu produk & form |
| Linen Hangat (Band Teknik) | `--color-paper-deep` | `#EFE7DA` | Kontras lembut antar babak |
| Teks Utama di Gelap | `--color-ink-on-dark` | `#F8F4EC` | **17.51:1** di `#120E0B` |
| Teks Sekunder di Gelap | `--color-ink-muted-dark` | `#CEC4B7` | **11.16:1** di `#120E0B` |
| Aksen Emas di Gelap | `--color-gold-on-dark` | `#DFB963` | **10.30:1** di `#120E0B` |
| Teks di Tombol Emas | `--color-ink` pada `#DFB963` | `#171310` | **9.90:1** |
| Teks Utama di Terang | `--color-ink` | `#171310` | **16.84:1** di `#F8F4EC` |
| Teks Sekunder di Terang | `--color-ink-soft` | `#575049` | **7.23:1** di `#F8F4EC` |
| Aksen Emas di Terang | `--color-gold-deep` | `#8A5205` | **5.82:1** di Ivory, **5.20:1** di Linen |
| Brand Soga Utama | `--color-brown-ink` | `#352414` | **13.54:1** dengan `#F8F4EC` |

## 4. Sistem Tipografi & Suara Editorial (Hook-Driven Copywriting)

- **Display / Judul:** **Playfair Display Variable** (self-hosted OFL) dengan *tracking* rapat (`-0.025em` sampai `-0.035em`), tinggi baris editorial `1.02`–`1.14`, dan satu kata penekanan *italic* (`.atelier-display-italic`) untuk menciptakan ritme majalah mode kelas dunia.
- **Body / UI:** **Inter Variable** (self-hosted OFL), `line-height: 1.65`, lebar baca optimal `48ch`–`62ch`, `font-variant-numeric: tabular-nums` wajib pada semua harga, stok, nomor pelat (`01`–`05`), dan subtotal.
- **Gaya Bahasa (Copywriting):**
  - *Lakukan:* Kalimat singkat yang memikat, konkret, berakar pada material & proses nyata (*"Batik Adiluhung untuk Ruang Hari Ini."*, *"Dari goresan canting tembaga hingga siluet kontemporer."*).
  - *Hindari:* Em dash (`—`, aturan R-02), buzzword AI generik (*"Revolutionary"*, *"Seamless"*, *"Cutting Edge"*, *"Redefined"*), angka statistik atau ulasan pelanggan karangan (R-17/18/36/38), dan huruf kapital bertebaran pada paragraf panjang.

## 5. Sistem Optik Liquid Glass (Override Terarah R-10 / R-37)

> **Catatan Override Antislop:** Pemilik secara eksplisit meminta komponen **Liquid Glass** pada 26 Des 2026. Untuk menjaga kelas mewah (bukan glassmorphism berlebihan), material Liquid Glass dibatasi ketat hanya pada **elemen mengambang (*chrome* & kontrol fokus)**, tidak pernah menutupi paragraf panjang atau seluruh kartu sekaligus.

Implementasi berada di `src/styles/liquid-glass.css`:
- **`.liquid-glass-dark`** (untuk header di atas hero obsidian, plakat karya 3D, caption lookbook, toolbar inspeksi galeri PDP, tombol lightbox): `rgba(22, 16, 12, 0.56)` + `backdrop-filter: blur(22px) saturate(185%)` + border tipis `rgba(248, 244, 236, 0.2)` + specular rim atas `inset 0 1px 0 rgba(255, 248, 230, 0.34)`.
- **`.liquid-glass-light`** (untuk header saat di-scroll / halaman terang, floating bottom nav mobile, quick-action pill pada kartu produk): `rgba(250, 246, 239, 0.78)` + `backdrop-filter: blur(22px) saturate(180%)` + border `rgba(255, 255, 255, 0.72)` + specular rim atas putih bersih.
- **Fallback aksesibilitas:** `@media (prefers-reduced-transparency: reduce)` otomatis mengganti seluruh kaca menjadi permukaan solid (`#1C1611` / `#FFFDF9`).

## 6. Sistem Panggung 3D & Inspeksi Kain

1. **Hero 3D Orbital Showcase (`Hero3DShowcase`):** 5 helai kain batik tersusun di panggung perspektif `1600px` (`translate3d` + `rotateY` + kedalaman Z). Mendukung drag/swipe, klik pelat samping, panah keyboard `←`/`→`, tombol prev/next Liquid Glass, indikator `01`–`05`, dan *spring tilt* halus dengan kilau sutera mengikuti kursor (`prefers-reduced-motion` aman).
2. **Inspeksi Kain 3D + Loupe Makro (`ClothTiltStage`):** dipakai pada **ProductDetail**, **QuickView**, dan **Arsip Motif** di Beranda. Menyediakan toggle **3D** (kemiringan taktil + sheen emas) dan **Serat / Weave** (lensa pembesar optik 2,2× untuk memeriksa garis canting dan tenunan kain), plus tombol **Perbesar** untuk membuka lightbox layar penuh.
3. **Kartu Produk Interaktif (`ProductCard`):** mempertahankan efek favorit pemilik yaitu **crossfade halus saat hover ke foto kedua/model (`images[1]`)** dengan sapuan kilau lembut dan kapsul kontrol Liquid Glass (`QuickView` & `Wishlist`).

## 7. Arsitektur Halaman

- **Beranda (`/`):** 7 babak dual-tone (Obsidian 3D Hero → Index Strip → Pilihan Atelier → Full-Bleed Obsidian Lookbook `model-1/2/3.png` → Tiga Disiplin Tangan → Arsip Motif 3D/Loupe → Manifesto & Care Triad).
- **Koleksi (`/shop`):** Banner editorial Obsidian dengan tab teknik cepat, dilanjutkan ruang katalog Ivory dengan filter sticky, active filter chips, toolbar Liquid Glass, dan `ProductCard` crossfade.
- **Detail Produk (`/product/:slug`):** Galeri `ClothTiltStage` (3D + Loupe 2,2× + Lightbox), panel pemesanan atelier sticky, pemilih varian taktil (44px), akordeon `<details>`, ulasan jujur (*Belum ada ulasan* bila kosong), serta produk serupa.
- **Tentang Kami (`/about`):** Hero Noir full-bleed dengan `model-2.png` dan caption Liquid Glass, diikuti narasi identitas, galeri editorial `model-3.png`, 3 disiplin teknik, prinsip keterbukaan data, dan kartu CTA Obsidian.
- **Keranjang, Checkout, Pesanan, Akun, Wishlist, 404:** seluruhnya mengikuti bahasa *Keraton Noir & Ivory* dengan `tabular-nums`, kontrol 44px, sudut tajam (`border-radius: 0`) pada callout berborder aksen tebal, serta kejelasan state loading/empty/error.

## 8. Aturan Kualitas Wajib

- Zero em dash (`—`) di teks yang ditulis agen (R-02).
- Zero klaim, angka, testimoni, atau sertifikasi fiktif (R-17/18/36/38).
- Seluruh target sentuh minimal `44×44px` dan zero horizontal overflow di `375px` maupun `1440px` (R-03).
- Setiap gambar hero utama memakai `{...{ fetchpriority: 'high' }}` dan tidak pernah `loading="lazy"` (R-40).
- Setiap penyerahan UI ditutup dengan Delivery Gate antislop + bukti klik-ulik browser nyata (R-35).
