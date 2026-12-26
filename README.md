# DNA Projects · prototipe 01

Buka folder berisi package.json di VS Code. Gunakan Node.js 24 dan npm. Di terminal PowerShell jalankan satu per satu.

```
npm.cmd ci
Copy-Item .env.example .env.local
npm.cmd run dev
```

Buka http://localhost:3000 dan /jasa. Isi `NEXT_PUBLIC_WHATSAPP_NUMBER` di `.env.local` dengan nomor tujuan bisnis Indonesia (62 diikuti nomor tanpa 0 awal, hanya digit). Restart dev atau build ulang setelah perubahan. Nomor ini tampil publik. Atur variabel yang sama saat build di hosting.

Ikon WhatsApp di beranda dan katalog membuka pesan konsultasi umum. Tombol Chat pada kartu jasa menampilkan pratinjau berisi nama jasa, bujet, dan pertanyaan tambahan bila diisi. Teks diteruskan ke WhatsApp lewat URL saat tautan dibuka. Pengunjung menekan Kirim sendiri di WhatsApp. Brief hanya tersimpan di memori halaman sampai halaman dimuat ulang. Jika nomor kosong atau tidak valid, ikon disembunyikan, pembayaran dinonaktifkan dan pengunjung dapat menyalin pesan.

## Order dan QRIS

1. Pilih satu jasa, isi brief, lalu tinjau pesanan. Tarif tetap yang dikonfirmasi admin tampil sebagai total. Untuk harga contoh, harga mulai dari, atau rentang harga, sepakati biaya secara terpisah sebelum membuka QRIS. Bujet pengunjung hanya dipakai untuk penyaringan dan diskusi.
2. Pindai atau unduh QRIS DNA Projects. Gambar asli ada di `public/dna-projects-qris.jpg`. Tombol perbesar menggunakan posisi kode pada poster tersebut. Jika mengganti poster, periksa juga tampilan perbesaran di `.qris-image.zoomed`.
3. Setelah membayar, pilih **Saya sudah bayar** dan tinjau brief. **Buka WhatsApp** mengisi teks. Lampirkan bukti di chat dan kirim. Pada perangkat yang mendukung berbagi file, opsi berbagi dari perangkat dapat meneruskan teks dan bukti JPG, PNG, WebP, atau PDF hingga 5 MB. Pilih WhatsApp serta kontak DNA Projects dan pastikan keduanya ikut terkirim.

Website tidak menyimpan bukti maupun memverifikasi pembayaran. Pemilik perlu mencocokkan transaksi yang diterima dengan pesanan sebelum memulai pekerjaan.

## Struktur dasar web

- `app/layout.tsx` adalah kerangka bersama: metadata halaman, bahasa dokumen, dan CSS global.
- `app/page.tsx` mengambil karya, About, dan Contact. `app/home.tsx` menangani beranda, efek paralaks, dan filter kategori. `app/section-view.tsx` menampilkan konten profil di situs dan pratinjau dashboard.
- `app/jasa/page.tsx` membaca katalog dari server. `app/jasa/catalog.tsx` menangani filter kategori dan bujet, satu jasa per order, brief, dan chat WhatsApp.
- `app/login` dan `app/dashboard` menyediakan akses pemilik untuk mengelola konten. `app/karya/[id]` menyajikan sampul yang diunggah. Sampul draf hanya bisa dibuka admin.
- `app/portfolio/[id]` menampilkan detail karya yang diterbitkan. Efek transisi dan tampilan studi kasus berada di `app/showcase.css` dan `app/threads.tsx`. Navigasi, konten, dan tautan tetap tersedia saat pengurangan gerakan aktif.
- `app/style.css` mengatur tampilan responsif. Browser tetap memakai scroll native dan menghormati pengaturan reduced motion.
- `app/arcade/arcade.tsx` mengatur pemilihan game, input, jeda, dan rekor. Setiap game punya modul Canvas 2D di `app/arcade`. Neon Rush juga memakai `app/neon-art.ts`. Katalog `/jasa` tetap terpisah dari game dan Three.js.
- `app/icon.svg` adalah ikon tab browser. `public/` menyimpan gambar konsep yang dipakai portofolio.

Untuk menjalankan lokal dari terminal terintegrasi VS Code:

```
npm.cmd run dev
```

Lalu buka `http://localhost:3000`. Tanpa nomor WhatsApp, tombol layanan tetap berjalan dalam mode demo dan menyediakan salin pesan.

## DNA Arcade

Cyber Stack tampil pertama. Pilih game dengan ikon, tombol panah di tepi layar, atau usap mendatar pada pratinjau. Lima game lainnya dimuat saat dipilih. Layar penuh tersedia jika didukung browser.

| Game | Cara bermain |
| --- | --- |
| Cyber Stack | Ketuk atau tekan Spasi ketika balok sejajar. Balok yang meleset sebagian akan terpotong. Susunan presisi berturut-turut memberi bonus. |
| Cool Snake | Gunakan panah atau ketuk arah tujuan. Ambil kristal dan hindari ekor serta ranjau merah. Tepi arena terhubung ke sisi seberang. |
| Neon Block | Geser dengan ← →, putar dengan ↑ dan jatuhkan dengan ↓. Lengkapi baris untuk menghapusnya. |
| Color Merge | Ketuk posisi jatuh atau gunakan ← → dan Spasi. Gabungkan bola bernomor sama dan jaga tumpukan di bawah garis merah. |
| Orbit Escape | Gunakan ↑ untuk masuk, ↓ untuk keluar, atau ketuk orbit. Kumpulkan kristal dan hindari ranjau. |
| Neon Rush | Gunakan ← → atau ketuk kiri dan kanan lintasan. Hindari blok merah dan ambil empat kristal untuk memperoleh perisai. |

Tekan **Jeda** atau Esc sebelum berpindah game. Pilih kembali game yang dijeda dan tekan **Lanjutkan** untuk meneruskan sesi selama beranda belum ditutup atau dimuat ulang. Rekor tiap game disimpan di browser jika penyimpanan lokal tersedia. Pindah tab atau menggulir sebagian besar arena keluar layar menjeda permainan. Pengurangan gerakan menonaktifkan animasi pratinjau dan paralaks.

## Menyiapkan admin

Situs memiliki satu akun admin. Buka `/login` langsung lewat URL. Tautan masuk tidak ditampilkan di menu publik. Untuk aktivasi lewat browser, gunakan kode sekali pakai di `.dna/kode-aktivasi.txt`. Jika belum ada, buat lewat terminal di folder proyek pada mesin yang menyimpan data situs.

```
npm.cmd run admin:setup -- --code
```

Buka `/login`, tempel kode, pilih kata sandi 12–128 karakter, lalu pilih **Aktifkan dan masuk**. Pembuatan kode baru membatalkan kode lama. Setelah aktivasi, kode tidak berlaku lagi. Simpan berkas ini secara privat sampai aktivasi selesai.

Sebagai alternatif, buat kata sandi langsung di terminal interaktif tanpa kode.

```
npm.cmd run admin:setup
```

Masukkan kata sandi 12–128 karakter dua kali. Input disembunyikan. Tidak ada kata sandi bawaan. Buka atau muat ulang `/login` untuk masuk ke `/dashboard`. Untuk mengganti kata sandi dan menutup seluruh sesi, jalankan `npm.cmd run admin:setup -- --reset`. Sesi berlaku delapan jam. Setelah delapan percobaan dalam sepuluh menit, tunggu hingga jendela waktu tersebut berakhir.

## Mengelola konten

Di `/dashboard`, pilih tab **Portofolio** atau **Jasa**. Pilih entri untuk menyuntingnya atau gunakan tombol Tambah. Entri baru dimulai sebagai draf. Centang **Tampilkan** dan simpan agar muncul di situs. Kosongkan centang dan simpan untuk menyembunyikan entri. Nomor urut kecil tampil lebih dahulu. Jika sama, urutan mengikuti nama.

- Portofolio mendukung judul, kategori, deskripsi ringkas, detail proyek, pendekatan dan hasil, keterangan gambar, sampul JPG/PNG/WebP (maksimal 5 MB dan 25 megapiksel), dan tautan HTTPS opsional. Kartu membuka halaman detail. Jika ada tautan eksternal, tombol **Buka proyek** muncul di halaman tersebut. Sampul dikonversi ke WebP dan disimpan di SQLite.
- Jasa mendukung nama, kategori, deskripsi, pertanyaan brief, serta harga tetap, mulai dari, atau rentang. Gunakan rupiah penuh, misalnya `350000`. Konfirmasikan hanya tarif yang siap ditampilkan. Mengubah nilai atau jenis harga mengaktifkan ulang label contoh.

Tab **About** dan **Contact** mengatur judul, deskripsi, dan satu hingga enam kartu per bagian. Pilih kartu untuk mengubah nama, keterangan, ikon, dan tautan opsional. Gunakan panah untuk mengatur urutan. Pilih salah satu dari 15 ikon atau unggah JPG, PNG, atau WebP hingga 512 KB. Ikon unggahan dikonversi ke WebP dengan sisi terpanjang maksimal 160 piksel.

Tautan menerima alamat HTTPS, `mailto:`, `tel:`, `/jasa`, `/#karya`, atau kata `whatsapp` untuk memakai nomor bisnis situs. Kosongkan untuk membuat kartu informasi tanpa tautan. Periksa pratinjau sebelum menekan **Simpan perubahan**. Perubahan About dan Contact langsung tampil di beranda setelah disimpan.

Data admin, sesi, dan konten tersimpan di `.dna/catalog.sqlite`, di luar Git dan folder publik. Gunakan satu server Node.js 24 dengan disk persisten dan HTTPS untuk produksi. Cadangkan basis data secara privat. Jika berganti mesin, pindahkan juga basis datanya. Hosting dengan disk sementara membutuhkan penyimpanan persisten lain. Brief pengguna tidak disimpan di basis data.

## Verifikasi produksi
```
npm.cmd run build
npx.cmd playwright install chromium
npm.cmd test
npm.cmd start
```

Server uji memakai port 3123 dan folder data terpisah `.dna/flows`. Variabel server `DNA_DATA_DIR` menentukan folder data jika menggunakan disk persisten lain. Gunakan folder privat yang sama pada proses server dan saat menyiapkan admin. Uji juga pada perangkat fisik, termasuk scroll balik, pengurangan gerakan, dan akses keyboard.

## Sebelum publikasi
- Periksa gambar QRIS, nama penerima yang muncul saat dipindai, dan nomor tujuan WhatsApp.
- Verifikasi deskripsi dan harga di dashboard. Data awal di `app/lib/services.ts` merupakan contoh.
- Ganti atau sembunyikan karya contoh melalui tab Portofolio. Gambar contoh bawaan di `public/` tetap merupakan aset publik.
