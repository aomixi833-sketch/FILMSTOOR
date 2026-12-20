# FILMSTOOR

Website sederhana untuk admin mengunggah video milik sendiri dan semua pengunjung menontonnya secara online.

## Fitur
- Katalog video dengan pencarian dan filter kategori.
- Pemutar video di halaman (MP4, WebM, OGG, MOV).
- Form upload khusus admin, progress upload, judul, deskripsi, kategori, dan URL poster.
- Layout responsif untuk ponsel dan komputer.

## Menjalankan di komputer

1. Install Node.js versi 18 atau lebih baru.
2. Buka terminal di folder proyek ini.
3. Jalankan:

   ```bash
   npm install
   ```

4. Atur password admin sebelum menjalankan server.

   **Windows PowerShell**
   ```powershell
   $env:ADMIN_PASSWORD="buat-password-yang-kuat"
   npm start
   ```

   **macOS / Linux**
   ```bash
   ADMIN_PASSWORD="buat-password-yang-kuat" npm start
   ```

5. Buka `http://localhost:3000`.
6. Klik **Upload Film** untuk mengunggah. Pengunjung dapat langsung melihat video yang sudah dipublikasikan.

## Agar bisa diakses semua orang melalui internet

Deploy aplikasi Node.js ini ke layanan hosting yang mendukung Node.js, lalu pasang domain dan HTTPS. Atur environment variable `ADMIN_PASSWORD` di pengaturan hosting.

**Penting tentang penyimpanan:** versi awal ini menyimpan video di folder `uploads/` dan data katalog di `data/films.json`. Sebagian layanan hosting menghapus file lokal saat aplikasi restart atau deploy. Untuk website publik yang serius, gunakan object storage persisten (misalnya S3-compatible storage) dan database. Perhatikan juga batas ukuran file, bandwidth, dan biaya penyimpanan/streaming.

## Catatan keamanan dan hak cipta
- Gunakan password admin yang kuat dan jangan membagikannya kepada penonton.
- Unggah hanya film/video yang kamu buat sendiri atau yang kamu punya izin untuk dibagikan.
- Jangan mengunggah data pribadi orang tanpa izin.
- Jangan gunakan server development ini sebagai hosting publik tanpa HTTPS, penyimpanan persisten, backup, dan perlindungan tambahan.
