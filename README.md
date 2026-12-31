# Portofolio React

Situs satu halaman dengan daftar lengkap, studi kasus, dan résumé yang dapat dicetak. Konten contoh menggunakan bahasa Inggris. Semua identitas, riwayat, proyek, capaian, dan kredensial di sini bersifat fiktif.

## Menjalankan proyek

Gunakan Node.js 22.12+ dan npm. Dari folder proyek, jalankan

```sh
npm ci
npm run dev
```

Buka alamat lokal yang ditampilkan Vite. Di PowerShell, gunakan `npm.cmd` jika eksekusi skrip `npm.ps1` dibatasi.

## Mengganti data

1. Buka [src/content.js](src/content.js). Sesuaikan nama, peran, lokasi, status ketersediaan, alamat email, deskripsi diri, dan teks pengantar proyek di `profile`.
2. Ganti [foto profil](public/images/portrait.jpg) dengan foto vertikal rasio 4:5, atau ubah `profile.photo` agar menunjuk ke gambar lain dalam `public`.
3. Biarkan `profile.resumeUrl` kosong agar tombol **View resume** menampilkan résumé berbasis data situs. Untuk menggunakan PDF Anda sendiri, letakkan berkas di `public/resume.pdf` dan isi `resumeUrl` dengan `'/resume.pdf'`.
4. Urutkan `experience`, `achievements`, `certifications`, dan `education` dari yang terbaru. Entri pertama untuk penghargaan dan sertifikat menjadi sorotan. Tambahkan properti `url` pada entri untuk menampilkan tautan ke bukti asli.
5. Setiap proyek memerlukan `id` unik untuk tautan studi kasus. Empat entri pertama di `projects` tampil di beranda. **View all projects** menampilkan seluruh daftar. Untuk menggunakan tiga gambar terpisah, tambahkan properti berikut ke objek proyek dan sesuaikan deskripsi gambar. Gambar persegi tampil paling baik.

```js
images: ['/images/kiri.jpg', '/images/tengah.jpg', '/images/kanan.jpg'],
alt: ['Halaman utama', 'Dasbor desktop', 'Aplikasi seluler'],
```

Tanpa `images`, kartu menggunakan baris `row` (0 sampai 3) dari [gambar proyek contoh](public/images/projects.jpg). [Catatan aset](ASSETS.md) memuat prompt untuk kedua gambar contoh.

## Build produksi

```sh
npm run build
npm run preview
```

Folder `dist` berisi situs statis yang bisa disajikan di root domain. Tautan halaman menggunakan hash seperti `#/projects/nura`, sehingga membuka tautan studi kasus langsung tidak memerlukan aturan pengalihan server.
