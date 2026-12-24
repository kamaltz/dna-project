# DNA Projects · prototipe 01

Buka folder berisi package.json di VS Code. Gunakan Node.js 24 dan npm. Di terminal PowerShell jalankan satu per satu.

```
npm.cmd ci
Copy-Item .env.example .env.local
npm.cmd run dev
```

Buka http://localhost:3000 dan /jasa. Nomor kosong mengaktifkan demo salin pesan. Isi NEXT_PUBLIC_WHATSAPP_NUMBER di .env.local dengan nomor tujuan bisnis Indonesia (62 diikuti nomor tanpa 0 awal, hanya digit). Restart dev atau build ulang setelah perubahan. Nomor ini tampil publik. Periksa tujuan sebelum mengirim. Brief disimpan di memori halaman, hilang saat refresh. WhatsApp menerima teks lewat URL saat tautan dibuka.

## Verifikasi produksi
```
npm.cmd run build
npx.cmd playwright install chromium
npm.cmd test
npm.cmd start
```

Test memakai port 3123. Uji juga pada perangkat fisik, termasuk scroll balik, pengurangan gerakan, dan akses keyboard.

## Sebelum publikasi
- Ganti data contoh dan harga di app/jasa/page.tsx. Harga dalam ribuan rupiah. Maksimum nol berarti harga mulai, batas sama berarti harga tetap.
- Ganti gambar konsep di public dan daftar works di app/page.tsx dengan proyek yang sudah siap ditampilkan.
- Versi awal memakai data lokal, shader kaca simulasi, tanpa autentikasi atau penyimpanan. Firebase, CMS, tema gelap dan transisi lanjutan belum tersedia.
