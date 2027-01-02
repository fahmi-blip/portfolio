# Portofolio React

Portofolio berbahasa Indonesia dan Inggris dengan studi kasus desain dan pengembangan aplikasi, pilihan tema, serta résumé yang dapat dicetak.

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
5. Edit daftar proyek di [src/projectData.js](src/projectData.js). Empat entri pertama tampil di beranda dan **View all projects** menampilkan seluruh daftar. Isi `id` dengan pengenal unik. Tambahkan `repo` bila proyek memiliki repositori di akun `profile.github` dan `award` untuk menampilkan penghargaan. Lengkapi `story.en` dan `story.id` dengan ringkasan, masalah, solusi, dan manfaat. Terjemahan antarmuka berada di [src/indonesian.js](src/indonesian.js).
6. Simpan gambar tiap proyek di [public/images/projects](public/images/projects). Galeri detail menggunakan urutan `screens`. Di kartu folder, `folderOrder` mengatur tiga gambar dari kiri ke kanan dengan indeks mulai dari nol. Jika ada dua gambar, satu gambar bisa dipakai dua kali seperti pada Aksara. Isi `accent` dengan warna latar mockup dan `phone` dengan jalur screenshot ponsel untuk proyek web. Gunakan `mobile: true` untuk tiga mockup ponsel dan `portrait: true` bila gambar di galeri detail berorientasi vertikal.

```js
accent: '#4453d1',
phone: '/images/projects/adhi-store/mobile.png',
screens: [
  { src: '/images/projects/adhi-store/inventory.png', alt: 'Product list' },
  { src: '/images/projects/adhi-store/dashboard.png', alt: 'Sales dashboard' },
  { src: '/images/projects/adhi-store/sales.png', alt: 'Sales records' },
],
```

## Logo dan tampilan

Setiap nama di `stack` menggunakan berkas SVG lokal di [public/stack](public/stack). Nama berkas menggunakan huruf kecil tanpa spasi dan titik, misalnya `nodejs.svg` untuk Node.js. Sumber logo adalah [SVG Logos karya Gil Barbara melalui Iconify](https://icon-sets.iconify.design/logos/).

Situs menggunakan bahasa Inggris dan tema terang pada kunjungan pertama. Pilihan bahasa dan tema disimpan di browser. Jika pengguna mengaktifkan pengurangan gerakan, perubahan tema berlaku seketika.

## Build produksi

```sh
npm run build
npm run preview
```

Folder `dist` berisi situs statis yang bisa disajikan di root domain. Tautan halaman menggunakan hash seperti `#/projects/adhi-store`, sehingga membuka tautan studi kasus langsung tidak memerlukan aturan pengalihan server.
