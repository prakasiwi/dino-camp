# Phase I · audit integrasi dan keputusan rilis

**Keputusan 14 Desember 2026 — rilis ditahan.** Implementasi A–H menjangkau penutupan sesi di mesin aplikasi. Bukti yang tersedia adalah inspeksi kode, tes lokal, simulasi HTTP, simulasi role dan render React di Node. Belum ada bukti satu sesi utuh melalui browser dengan Supabase. Persetujuan visual Landing tetap berlaku. Gunakan data sintetis saja.

- [Matriks A–H, FR-01–30 dan AC-01–40, inventaris mock dan konstanta](TRACEABILITY.md)
- [Ledger 57 tes awal dan 4 tambahan](TESTS.md)
- [Konfigurasi Supabase dan batas keamanan](SUPABASE.md)
- [Kesenjangan aset](../design/MISSING-ASSETS.md) dan [prosedur pengujian per tahap](../DEVELOPMENT-STATUS.md)

| Tingkat | Bukti | Hasil |
|---|---|---|
| Implemented | Kontrol camp, sesi, tujuh tahap, jurnal, reveal, voting, ekspor. Matriks memisahkan perilaku lengkap pada batas kode dan bagian parsial. | Campuran I dan P |
| Locally tested | Node 20.19.5. TypeScript, ESLint, produksi, 61/61 Vitest termasuk 23 layar SSR. | Lulus dalam cakupan lokal |
| Integration tested | Command handler dan komponen diuji dengan store memori atau fetch tiruan. Tidak ada koneksi ke provider atau PostgreSQL. | Integrasi eksternal belum diuji |
| Browser verified | Persetujuan pemilik untuk Landing terdahulu. Tidak ada browser yang mencapai halaman pada run ini. | Belum terverifikasi pada build ini |
| Production ready | Privasi, beban, multiplayer, backup dan rehearsal penuh masih terbuka. | Tidak |

## Hasil audit teknis

1. Kode A–H mempunyai handler bisnis, validasi dan kontrol akses server. Sebagian besar pengujian memeriksa fungsi atau fixture. Peta, garden, animasi tugas, timing dan penutupan masih perlu verifikasi visual. Camp Archive adalah tampilan ruang berstatus arsip, bukan rute arsip tersendiri. PDF memakai dialog cetak dan Excel menghasilkan SpreadsheetML XML.
2. Jalur produksi memerlukan API Node dengan Supabase. Payload ruang menggunakan satu agregat JSONB dengan pemeriksaan revision untuk setiap penulisan. Identitas anggota, entitlement dan koleksi privat memang terpisah secara logis tetapi berada dalam satu baris. Ini menjadi risiko korelasi, kontensi dan ukuran untuk uji keamanan dan beban. Pihak berhak istimewa, metadata dan teks bebas tetap harus diperhitungkan.
3. Aplikasi memakai WebSocket perubahan versi dan polling ulang. Pengamatan perpindahan layar saja tidak membuktikan Realtime. Periksa frame sah, respons tertolak dan tidak adanya data privat di koneksi. Presence dan progres juga bergantung pada refresh berkala. Guest dan Camp Master memakai penyimpanan sesi terpisah.
4. Paket sumber dan Landing tidak dirancang ulang. Tidak ada penambahan musik atau artwork. Gate identitas keenam masih perlu klarifikasi. Paket berisi Baby Dino seperti panel, sedangkan dokumen juga menyebut Anky. Registry menghindari 86 potongan berisiko. Gambar kontak di folder lama merupakan inspeksi aset.
5. Perubahan terbatas pada mode review dan integrasi. Vite kini mengaktifkan klien latihan sesuai kondisi backend, yaitu kata sandi latihan tersedia dan URL Supabase kosong. Sebelumnya semua dev tanpa URL mengirim login latihan. Pemeriksaan konfigurasi Vite menghasilkan false untuk dev kosong, true untuk latihan dan false untuk URL terisi. URL dinormalisasi. Key server modern dikirim hanya melalui apikey. Vite menolak key istimewa yang dikenali pada variabel publik Supabase. Referensi handler terbaru menjaga interval presence dan socket ketika versi berubah. Refresh yang datang selama read berjalan dijadwalkan lagi. Dua perubahan sinkronisasi ini menunggu uji lintas klien.

## Perintah dan batas lingkungan

| Perintah | Perilaku nyata | Hasil run |
|---|---|---|
| npm run dev | Vite serta middleware /api/camp. Tanpa env, review dan Landing dapat dirender bila port tersedia. Untuk login/join perlu Supabase atau konfigurasi latihan eksplisit. | Gagal bind ::1:5173 EPERM |
| npm run rehearsal | Memeriksa URL Supabase kosong, memilih password sementara atau dari env, Vite loopback, satu direktur sintetis, sesi dan data server di memori. Polling. | Gagal bind 127.0.0.1:5173 EPERM |
| npm run build | tsc --noEmit lalu Vite. Menghasilkan SPA, tidak menjalankan server atau migrasi. | Lulus. JS 441,12 kB dan CSS 16,91 kB sebelum gzip. Scan JS/CSS tidak menemukan nama rute review, penanda fixture, CSS review atau nama key server yang diperiksa. |
| npm run test | Vitest di tests/unit, tanpa database. | 61 lulus dalam 11 berkas |
| npm run typecheck dan npm run lint | TypeScript dan ESLint sesuai package.json | Lulus |
| npm run review | Playwright melayani dist dengan route interception. | Chromium default tidak tersedia di cache. Chrome terpasang berhenti SIGABRT. |
| npm run review:screens dan npm run e2e | Screenshot dev dengan fixture, kemudian perjalanan host dan guest menggunakan server rehearsal pada perintah terpisah. | Percobaan dengan Chrome gagal saat launch. Skenario tidak dijalankan. |

### Investigasi blocker

- `node:net` minimal tanpa aplikasi gagal membuka 127.0.0.1 pada port 0 dengan EPERM. Vite middleware mode mentransformasi modul review, tetapi listener WebSocket juga ditolak pada 24678. Masalah bind dapat direproduksi di luar Dino Camp, konsisten dengan pembatasan izin proses. Belum dapat membedakan kebijakan macOS dari sandbox secara pasti. Tidak ada perubahan hak akses atau upaya mematikan keamanan.
- Chromium headless bawaan Playwright tidak ditemukan. Uji `chromium.launch({channel:"chrome"})` tanpa halaman dan tanpa Vite berhenti SIGABRT, sama dengan suite. Pesan kill EPERM terjadi saat pembersihan. Tidak ada bukti crash dipicu kode React. Akar SIGABRT perlu laporan crash lokal. Tidak ada screenshot baru, hasil konsol aplikasi, FPS, atau hasil E2E yang bisa dinyatakan lulus.
- Tidak ada konfigurasi kredensial Supabase tersedia dalam sesi. psql dan CLI Supabase tidak ditemukan. Docker CLI ada, daemon tidak terhubung. Tidak ada migrasi yang dicoba.

## Terminal macOS · pemeriksaan lokal

Gunakan Terminal biasa dengan Node versi kompatibel dan dependensi yang sudah terinstal. Jika node_modules belum ada, jalankan npm ci dari root ketika registry dapat dijangkau. Semua langkah berikut memakai data sintetis.

### 1. Visual review tanpa room

```sh
cd /Users/doters/Documents/project/dino-camp
npm run dev -- --host 127.0.0.1 --port 5173 --strictPort
```

Biarkan proses berjalan. Di Terminal kedua jalankan

```sh
cd /Users/doters/Documents/project/dino-camp
open 'http://127.0.0.1:5173/visual-review'
CHROME_CHANNEL=chrome npm run review:screens
```

Pilih layar di menu kiri atas, gunakan panah atau tombol Demo untuk menyembunyikan kontrol. Contoh deep link adalah `/visual-review#whispering-cave`. Gunakan data fiktif pada form. Semua pilihan memakai Landing, Join, Identity, Lobby, Room, AdventureMap, Journal, Recap, Director, Camps dan Login yang sama seperti aplikasi. Navigasi mengatur ulang fixture. Aksi latihan yang tidak disimulasikan menampilkan pesan. Kontrol Login mengabaikan input. Perubahan lokal pada jurnal dan ballot memakai Map sementara. Tidak ada panggilan ke backend untuk review. Pengujian render tidak mengeksekusi efek browser.

Ada 19 tujuan yang diminta dan empat keadaan tambahan, yaitu Final Review, Campfire Journal, Action Plan 2027 dan A Sky Full of Wishes. Halaman The Last Campfire menampilkan kedatangan. Untuk melihat tab rekap gunakan Campfire Journal. Camp Archive menampilkan ruang yang sudah diarsipkan. Mode hanya diimpor ketika import.meta.env.DEV aktif. URL tersebut di produksi tidak boleh menampilkan menu review.

Skrip mencoba 46 screenshot viewport, dua ukuran per layar, di docs/design/visual-review/phase-i/. Skrip memeriksa decode, overflow horizontal, error konsol dan akses backend yang tak diharapkan. Tinjau juga bagian setelah scroll dan mode motion normal secara manual. Bandingkan dengan enam panel master. Screenshot bukan persetujuan otomatis.

### 2. Build dan browser Landing

```sh
cd /Users/doters/Documents/project/dino-camp
npm run typecheck && npm run lint && npm run test && npm run build
CHROME_CHANNEL=chrome npm run review
```

Jika Chrome tidak tersedia dan koneksi npm diperbolehkan, jalankan `npx playwright install chromium`, kemudian gunakan perintah tes tanpa CHROME_CHANNEL. Jika Chrome tetap gagal, jalankan tes tanpa aplikasi di bawah dan tinjau Console.app → Crash Reports. Jangan menonaktifkan sandbox.

```sh
node -e 'const s=require("node:net").createServer();s.listen(0,"127.0.0.1",()=>{console.log(s.address());s.close()})'
node --input-type=module -e 'import { chromium } from "playwright";const b=await chromium.launch({channel:"chrome"});console.log(b.version());await b.close()'
```

### 3. Latihan multi-browser

Hentikan dev dengan Ctrl+C. Pastikan VITE_SUPABASE_URL kosong dalam environment dan konfigurasi lokal. Terminal pertama

```sh
cd /Users/doters/Documents/project/dino-camp
npm run rehearsal
```

Gunakan URL yang dicetak, email demo@example.invalid dan password sementara untuk /facilitator. Buka / pada profil browser lain, buat camp, masukkan kode, pilih dino dan lakukan prosedur manual di [status A–H](../DEVELOPMENT-STATUS.md#uji-manual-sebelum-rilis). Gunakan profil terisolasi per peserta. Jangan banyak tab dalam profil yang sama sebagai pengganti beberapa akun. Terminal kedua untuk otomasi di zsh

```sh
cd /Users/doters/Documents/project/dino-camp
read -rs 'CAMP_REHEARSAL_PASSWORD?Password latihan dari terminal pertama: '
echo
export CAMP_REHEARSAL_PASSWORD
CHROME_CHANNEL=chrome npm run e2e
unset CAMP_REHEARSAL_PASSWORD
```

Jangan bagikan log password. Akhiri dengan Ctrl+C. Semua data server latihan hilang. Sesi dan draf browser dapat tersisa. Gunakan profil uji baru sebelum mengulang. Untuk integrasi aktual ikuti [setup Supabase](SUPABASE.md). Jangan memakai hasil latihan sebagai bukti persistensi.

## Checklist keputusan rilis

- [x] Baseline persetujuan Landing dipertahankan. Aset sumber tidak diubah.
- [x] Audit 30 FR, 40 AC dan 57 tes awal. Typecheck, lint, build dan 61 tes lokal lulus.
- [x] 23 layar tersusun lewat SSR dengan fixture terisolasi. Tanda pengenal review tidak muncul di bundle produksi yang diperiksa.
- [ ] Verifikasi visual, keyboard, screen reader, responsive, reduced motion dan console pada build aktual di Chrome, Safari, Firefox dan Edge. Dapatkan persetujuan layar baru.
- [ ] Uji proyek Supabase terotorisasi, migrasi dan pemulihan cadangan, Auth, RLS positif/negatif, API dan status publication.
- [ ] Uji privasi end-to-end, raw API, ekspor, log dan retention. Pastikan tidak ada peristiwa privat, konten belum terbuka atau pemetaan identitas anonim.
- [ ] Uji dua owner, ruang ganda, guest terlambat, disconnect, session refresh, storage loss dan race lock/vote. Buktikan Realtime secara terpisah dari polling.
- [ ] Verifikasi 30 klien, p95 simpan dan pindah tahap, FPS, memori, ukuran JSONB dan contention. Ukur di perangkat sasaran.
- [ ] Jalankan tujuh tahap utuh dengan peserta nyata menggunakan data sintetis. Cek seluruh format ekspor, akses pascasesi, archive dan delete.
- [ ] Persetujuan privasi, visual lanjutan dan release owner. Sebelum itu jangan memakai cerita nyata atau melakukan deployment.
