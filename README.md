# DNA Projects · prototipe 01

Buka folder berisi package.json di VS Code. Gunakan Node.js 24 dan npm. Di terminal PowerShell jalankan satu per satu.

```
npm.cmd ci
Copy-Item .env.example .env.local
npm.cmd run dev
```

Buka http://localhost:3000 dan /jasa. Isi `NEXT_PUBLIC_WHATSAPP_NUMBER` di `.env.local` dengan nomor tujuan bisnis Indonesia (62 diikuti nomor tanpa 0 awal, hanya digit). Restart dev atau build ulang setelah perubahan. Nomor ini tampil publik. Atur variabel yang sama saat build di hosting.

Ikon WhatsApp di beranda dan katalog membuka pesan konsultasi umum. Tombol Chat pada kartu jasa menampilkan pratinjau berisi nama jasa, budget, dan pertanyaan tambahan bila diisi. Teks diteruskan ke WhatsApp lewat URL saat tautan dibuka. Pengunjung menekan Kirim sendiri di WhatsApp. Brief hanya tersimpan di memori halaman sampai halaman dimuat ulang. Jika nomor kosong atau tidak valid, ikon disembunyikan dan pengunjung dapat menyalin pesan.

## Order melalui WhatsApp

1. Geser budget sampai Rp5.000.000 atau ketik nominal yang lebih tinggi di kolom Rp. Daftar jasa memakai harga minimum dan kategori yang dipilih.
2. Pilih **Order** untuk satu jasa. Isi nama, kebutuhan, dan keterangan tambahan sesuai jasa. Tinjau pesan dan pilih **Edit brief** bila perlu.
3. Tekan **Buka WhatsApp** untuk meneruskan brief dan budget, lalu kirim sendiri di aplikasi WhatsApp. Sepakati cakupan, jadwal, harga akhir, dan pembayaran di chat. Harga contoh dan budget pengunjung tidak dijadikan tagihan.

## Struktur dasar web

- `app/layout.tsx` adalah kerangka bersama: metadata halaman, bahasa dokumen, dan CSS global.
- `app/page.tsx` mengambil karya, About, dan Contact. `app/home.tsx` menyusun beranda. `app/section-view.tsx` menampilkan konten profil di situs dan pratinjau dashboard.
- `app/cinematic.ts` memakai GSAP ScrollTrigger untuk menyelaraskan transisi Hero ke About dengan posisi scroll. `app/scene.ts` dan `app/sculpture.ts` mengubah satu simpul 3D menjadi bentuk tak hingga di kanvas yang sama.
- `app/chapters.tsx` menampilkan contoh proses pembuatan website dan FAQ dari server. Bagian **Di balik desain** mengikuti filter portofolio. Hingga tiga karya yang tersedia menampilkan kutipan pendek dari kolom pendekatan atau detail di dashboard.
- `app/cover.tsx` memakai gambar responsif Next.js untuk karya bawaan. Sampul unggahan tetap dilayani oleh `/karya/[id]` agar pengecekan status publikasi berlaku saat gambar diminta.
- `app/portfolio.tsx` menggeser galeri mengikuti scroll. Gunakan tombol panah, tombol arah ketika kartu mendapat fokus, atau usap mendatar. Saat layar terlalu pendek, efek dijeda, atau reduced motion aktif, galeri memakai scroll horizontal bawaan browser. `app/poster.tsx` menganimasikan sampul saat membuka detail.
- `app/jasa/page.tsx` membaca katalog dari server. `app/jasa/catalog.tsx` menangani filter kategori dan budget, satu jasa per order, brief, dan chat WhatsApp.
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

Jalankan `npm.cmd run test:motion` untuk menguji animasi di `localhost:3000` dan `127.0.0.1:3000`. Playwright memakai server pengembangan yang sedang berjalan atau menjalankannya sementara. Tes ini memeriksa taskbar, paralaks, perubahan bentuk 3D saat scroll dua arah, dan pengaturan reduced motion. Jika komponen terlihat tetapi tombol dan animasi tidak merespons, periksa koneksi `/_next/hmr` di konsol browser dan konfigurasi `allowedDevOrigins` di `next.config.mjs`.

## DNA Arcade

Gulir dari beranda atau pilih **About** untuk melihat simpul berubah menjadi simbol tak hingga. Saat simpul masih terlihat di About, gerakannya berlanjut. Pilih **Home** untuk melihat transisi balik.

Jika halaman diam, lihat tombol di atas judul **DNA Projects**. Browser yang melaporkan `prefers-reduced-motion: reduce` memulai halaman tanpa animasi. Klik **Play** untuk menjalankan animasi 3D dan transisi, atau **Pause** untuk menjedakannya. Dengan keyboard, fokuskan tombol lalu tekan Enter atau Spasi. Pilihan berlaku setelah refresh di tab dan alamat yang sama selama penyimpanan sesi tersedia. Perubahan preferensi gerakan sistem saat beranda terbuka akan mengatur ulang pilihan. Pratinjau Playwright dapat memakai preferensi gerakan yang berbeda dari Chrome atau Edge biasa.

Cyber Stack tampil pertama. Pilih game dengan ikon, tombol panah di tepi layar, atau usap mendatar pada pratinjau. Lima game lainnya dimuat saat dipilih. Layar penuh tersedia jika didukung browser.

| Game | Cara bermain |
| --- | --- |
| Cyber Stack | Ketuk atau tekan Spasi ketika balok sejajar. Balok yang meleset sebagian akan terpotong. Susunan presisi berturut-turut memberi bonus. |
| Cool Snake | Gunakan panah atau ketuk arah tujuan. Ambil kristal dan hindari ekor serta ranjau merah. Tepi arena terhubung ke sisi seberang. |
| Neon Block | Geser dengan ← →, putar dengan ↑ dan jatuhkan dengan ↓. Lengkapi baris untuk menghapusnya. |
| Color Merge | Ketuk posisi jatuh atau gunakan ← → dan Spasi. Gabungkan bola bernomor sama dan jaga tumpukan di bawah garis merah. |
| Orbit Escape | Gunakan ↑ untuk masuk, ↓ untuk keluar, atau ketuk orbit. Kumpulkan kristal dan hindari ranjau. |
| Neon Rush | Gunakan ← → atau ketuk kiri dan kanan lintasan. Hindari blok merah dan ambil empat kristal untuk memperoleh perisai. |

Tekan **Jeda** atau Esc sebelum berpindah game. Pilih kembali game yang dijeda dan tekan **Lanjutkan** untuk meneruskan sesi selama beranda belum ditutup atau dimuat ulang. Rekor tiap game disimpan di browser jika penyimpanan lokal tersedia. Pindah tab atau menggulir sebagian besar arena keluar layar menjeda permainan. Pengurangan gerakan menonaktifkan animasi pratinjau dan paralaks. Di beranda, simpul 3D memakai Three.js yang dimuat terpisah. Jika WebGL2 tidak tersedia, `app/software-scene.ts` menggambar geometri yang sama melalui Canvas 2D dengan resolusi lebih rendah. Simpul mengikuti gerakan pointer, scroll, dan pilihan game. Tombol **Pause** menghentikan animasi dekoratif.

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

## Mengelola job dan invoice

Masuk ke `/dashboard` lalu pilih **Job & invoice**. Di `/dashboard/jobs`, gunakan **Tambah job** setelah menyepakati pekerjaan dengan klien. Isi judul, nama klien, deskripsi untuk invoice, estimasi waktu, deadline proyek, tanggal invoice, harga, dan status. Hari ini mengikuti waktu Jakarta. Data job bersifat privat dan tersimpan di SQLite. Brief pengunjung tidak otomatis menjadi job.

Gunakan **Edit job** untuk mencatat progres dan pembayaran secara manual. Pilih **Sebagian** dan masukkan total yang sudah diterima untuk mencatat uang muka. **Lunas** menandai seluruh harga sudah dibayar. Job yang dibatalkan tetap dapat ditemukan melalui filter dan tidak masuk ringkasan.

Pilih **Invoice PDF** pada job tersimpan untuk mengunduh tagihan A4. Nomor invoice tetap sama untuk setiap job. PDF mengikuti data terakhir yang ditampilkan, termasuk pembayaran dan sisa tagihan. Unduh kembali setelah ada perubahan. File dibuat di browser dan tidak dikirim otomatis.

## Netlify dan Turso

`netlify.toml` memilih Node.js 24, menjalankan `npm run build` dan menggunakan direktori `.next` dengan adaptor Next.js Netlify. Gunakan runtime Node.js 24 juga untuk Functions. Atur `NEXT_PUBLIC_WHATSAPP_NUMBER` sebelum build. Untuk produksi, isi `TURSO_DATABASE_URL` dan `TURSO_AUTH_TOKEN` sebagai variabel server Netlify, tanpa awalan `NEXT_PUBLIC_`. Jangan memasukkan token ke `netlify.toml` atau Git. Siapkan database lain jika menggunakan Deploy Previews.

Sebelum deploy pertama, simpan kedua variabel Turso produksi di `.env.turso.local` yang diabaikan Git. Dari direktori proyek jalankan perintah berikut satu kali.

```powershell
node --env-file=.env.turso.local scripts/admin-setup.mjs --production --code
```

Perintah ini menyiapkan tabel dan membuat kode sekali pakai di `.dna/kode-aktivasi-turso.txt`. Mengulangnya sebelum aktivasi mengganti kode lama. Setelah deploy, buka `/login` lewat HTTPS untuk membuat kata sandi. Pengembangan lokal tanpa variabel Turso memakai SQLite terpisah. Data lokal tidak disalin otomatis. Pada serverless, konfigurasi Turso yang tidak lengkap menghentikan akses database agar tidak menulis ke disk sementara.

## Vercel dan Turso

Gunakan Node.js 24. Pengembangan lokal tetap memakai SQLite di `.dna`. Di Vercel, aplikasi membutuhkan `TURSO_DATABASE_URL` dan `TURSO_AUTH_TOKEN` dari integrasi Turso Cloud. Jangan beri awalan `NEXT_PUBLIC_` pada kedua variabel itu. Gunakan database terpisah untuk preview jika diperlukan. Jangan unggah `.dna` atau berkas env.

Untuk database Turso baru, tautkan proyek Vercel yang benar dan hubungkan integrasi ke Production. Atur `NEXT_PUBLIC_WHATSAPP_NUMBER` sebelum build. Jalankan dari komputer pemilik dengan Vercel CLI yang sudah login.

```powershell
vercel.cmd env run -e production -- node scripts/admin-setup.mjs --production --code
```

Perintah ini menyiapkan tabel dan membuat kode sekali pakai di `.dna/kode-aktivasi-turso.txt`. Kode baru menggantikan kode lama. Sesudah deploy, buka `/login` untuk aktivasi. Admin, sesi, pekerjaan, dan konten SQLite lokal tidak otomatis berpindah. Untuk reset admin produksi gunakan `--reset` sebagai pengganti `--code` dan masukkan kata sandi lewat terminal interaktif.

Pastikan cabang Git yang dipublikasikan memuat perubahan Turso. Jika menggunakan CLI, periksa target dengan `vercel.cmd project inspect dna-projects` sebelum `vercel.cmd deploy --prod`. Verifikasi beranda, katalog, detail karya, login, dan penyimpanan data setelah pemuatan ulang. Hindari menghubungkan preview dari cabang lain ke database produksi.

## Cloudflare Workers dan Turso

Gunakan Node.js 24 dan jalankan `npm ci`. Untuk build di PowerShell:

```powershell
$env:NEXT_PUBLIC_WHATSAPP_NUMBER = "62882001597126"
npm.cmd run cf:build
npx.cmd wrangler deploy --dry-run --no-autoconfig
```

Build OpenNext berjalan di folder sementara dengan salinan sumber tanpa file
lingkungan lokal. Output ada di `.open-next`. Worker memakai Turso dan binding
Images untuk konversi gambar. SQLite dan sharp tetap digunakan di Node lokal.

Untuk uji lokal, masukkan `TURSO_DATABASE_URL` dan `TURSO_AUTH_TOKEN` database
uji terpisah di `.dev.vars` lalu jalankan `npm run cf:preview`. Jangan jalankan
tes yang menulis data pada Turso produksi.

Setelah `npx wrangler login`, jalankan `npm run cf:deploy` untuk memperbarui Worker
yang sudah memiliki kedua secret Turso. Pada instalasi baru, sediakan keduanya
sebagai Workers Secrets sebelum membuka situs. Jangan simpan nilainya dalam
konfigurasi publik. Verifikasi domain dan konfigurasi routes sebelum deploy.

Untuk integrasi Git, gunakan build command `npm run cf:build` dan deploy command
`npx wrangler deploy --no-autoconfig`. Atur nomor WhatsApp sebagai variabel build.
Jangan sambungkan branch produksi sampai perubahan ini masuk ke branch tersebut.

## Verifikasi produksi
```
npm.cmd run build
npx.cmd playwright install chromium
npm.cmd test
npm.cmd start
```

Server uji memakai port 3123 dan folder data terpisah `.dna/flows`. Variabel server `DNA_DATA_DIR` menentukan folder data jika menggunakan disk persisten lain. Gunakan folder privat yang sama pada proses server dan saat menyiapkan admin. Uji juga pada perangkat fisik, termasuk scroll balik, pengurangan gerakan, dan akses keyboard.

## Sebelum publikasi
- Periksa nomor tujuan dan pratinjau pesan WhatsApp.
- Verifikasi deskripsi dan harga di dashboard. Data awal di `app/lib/services.ts` merupakan contoh.
- Ganti atau sembunyikan karya contoh melalui tab Portofolio. Gambar contoh bawaan di `public/` tetap merupakan aset publik.
