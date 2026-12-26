# Panel Admin: Stok Varian

Panduan ini untuk irisan pertama Stage 3. Panel ini hanya punya tiga hal:
masuk, daftar produk, dan koreksi stok fisik per varian. Belum ada tambah
produk, pesanan, verifikasi pembayaran, atau konten.

## Sebelum mulai

Panel admin memakai akun Supabase Auth. Akun itu harus punya penanda
`app_metadata.role = "admin"`. Akun biasa yang hanya mendaftar dari halaman
toko tidak otomatis menjadi admin.

Langkah yang dilakukan pengelola teknis, sekali saja:

1. Buka Supabase Dashboard, masuk ke Authentication, lalu Users.
2. Buat user owner dengan email dan kata sandi yang kuat.
3. Buka SQL Editor, lalu jalankan perintah berikut dengan email owner yang
   sebenarnya:

   ```sql
   update auth.users
      set raw_app_meta_data =
        coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb
    where email = 'email-owner@example.com';
   ```

4. Minta owner keluar dari panel, lalu masuk lagi. Penanda admin dibaca dari
   token sesi baru, jadi sesi lama harus diperbarui.

Jangan menaruh kata sandi di repo, chat, atau dokumen ini.

## Masuk

1. Buka alamat `/admin` pada situs. Saat pengembangan di komputer:
   `http://localhost:5173/admin`. Setelah situs terpasang di domain:
   `https://janoerkoening.my.id/admin`.
2. Isi email dan kata sandi owner.
3. Tekan `Masuk`.

Kalau muncul `Akses ditolak`, akun itu belum punya penanda admin. Ulangi
langkah penanda admin di atas, lalu keluar dan masuk lagi.

## Membaca angka stok

Setiap varian menampilkan tiga angka:

- `Fisik`: jumlah barang yang benar-benar ada di tempat owner.
- `Ditahan`: barang yang sudah masuk pesanan dan stoknya sudah dikunci, tetapi
  belum dikirim. Angka ini dihitung oleh sistem.
- `Tersedia`: `Fisik` dikurangi `Ditahan`. Angka ini yang dilihat pembeli.

Label `Menipis` muncul saat stok tersedia 1 atau 2. Label `Habis` muncul saat
stok tersedia 0. Label ini hanya pengingat, bukan aturan otomatis.

## Mengubah stok

1. Cari produk, lalu cari baris varian yang ingin dikoreksi.
2. Tekan `Ubah stok`.
3. Isi `Stok fisik` dengan jumlah barang yang benar-benar ada. Jangan mengisi
   angka `Tersedia`, karena angka itu sudah dikurangi stok yang ditahan.
4. Isi `Alasan perubahan`, misalnya `Barang datang dari perajin` atau
   `Hitung ulang setelah cek gudang`.
5. Tekan `Simpan stok`.

Sistem akan menolak bila stok fisik lebih kecil dari stok yang ditahan. Sistem
juga menolak alasan yang kurang dari 3 karakter. Setiap perubahan dicatat di
riwayat stok dengan angka selisih dan alasan.

Perubahan stok tidak membuat pesanan, tidak menagih pembayaran, dan tidak
mengirim barang. Panel ini hanya mengoreksi angka katalog.

## Kalau ada masalah

- `Email atau kata sandi salah`: periksa email dan kata sandi. Jangan mencoba
  berkali-kali sampai terkunci.
- `Akses ditolak`: akun belum ditandai admin, atau sesi lama belum diperbarui.
- `Sesi admin tidak valid`: keluar, lalu masuk lagi.
- `Gagal memuat produk`: periksa koneksi, lalu tekan `Coba lagi`.
- `Fitur stok belum aktif di server`: migration admin belum diterapkan.
  Hubungi pengelola teknis.
- `Stok fisik tidak boleh lebih kecil dari stok yang ditahan`: kurangi dulu
  stok yang ditahan lewat penyelesaian pesanan, atau isi stok fisik yang sesuai.

## Batas irisan ini

Irisan ini sengaja kecil supaya aman dipakai lebih dulu:

- Belum ada tambah, ubah, atau hapus produk.
- Belum ada daftar pesanan dan verifikasi bukti bayar.
- Belum ada input kurir dan resi.
- Belum ada pengaturan pajak, ongkir, rekening, atau konten.
- Belum ada MFA.

Fitur-fitur itu masuk irisan Stage 3 berikutnya. Checkout tetap ditutup selama
zona ongkir, instruksi pembayaran, halaman legal, dan operasi admin belum siap.
