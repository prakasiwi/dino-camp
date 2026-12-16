# Dino Camp · Phase 01

**Status terblokir. AC-37 dan AC-38 belum terverifikasi. Visual Approval Gate masih terbuka.**

## Implementation Summary

Root kerja dino-camp mengikuti petunjuk README. Paket dino-camp-requirements tetap utuh. Implementasi sumber mencakup satu scene React Three Fiber, kamera perspektif, cahaya, pulau, Rex, audio, store Zustand, controller klip, kualitas adaptif, UI dan preview development. Button mengikuti pola komposisi shadcn/ui dengan Radix Slot dan CVA lokal. CLI shadcn tidak dijalankan. Enter Camp hanya memicu Wave ketika gerak diperbolehkan. Tidak ada backend, navigasi join, karakter tambahan atau deployment. Status aplikasi berjalan belum terbukti.

## Visual Comparison

Lihat [perbandingan Rex](visual-review/phase-01/rex-offline-comparison.png). Kiri merupakan potongan referensi. Kanan merupakan rasterisasi CPU geometri GLB dengan proyeksi ortografis dan cahaya sederhana. Inspeksi ini membantu mengangkat moncong, melengkungkan rahang, memperjelas mata dan memindahkan Wave ke tangan terdekat. Bentuk kepala besar dan ekor terangkat terbaca. Ekspresi referensi masih lebih hangat. Perbandingan halaman penuh belum dapat dilakukan.

## Asset Quality

[Inventaris](../ASSET-MANIFEST.md). Model berasal dari penampang yang ditulis khusus, tanpa model unduhan atau pengganti gambar. Detail mata, jari dan gigi dibentuk terpisah. Renderer tools/inspect.cjs dan tools/pose.cjs hanya untuk memeriksa aset. Tidak digunakan aplikasi. Refinement Blender, pemeriksaan deformasi, penyatuan permukaan, detail kulit dan validasi material masih dibutuhkan.

## Test Results

| Status | Pemeriksaan | Hasil |
|---|---|---|
| Passed | cmp public/references/master-design.webp dino-camp-requirements/public/references/master-design.webp | Identik |
| Passed | python3 tools/rex.py dan node tools/inspect.cjs --motion, lalu node tools/compare.cjs | Ukuran GLB, data numerik, bobot, indeks joint, waktu keyframe, 3 sudut dan sampling 9 klip. Belum merupakan validasi Khronos lengkap |
| Passed | ~/Documents/qa-dashboard/node_modules/.bin/vitest run | Vitest 5.1.2 lokal, 6/6 dalam dua file. Struktur GLB, skin, target klip dan ambang kualitas |
| Passed | ~/Documents/qa-dashboard/node_modules/.bin/eslint src | Konfigurasi TypeScript recommended, tanpa error |
| Passed | esbuild.buildSync dengan bundle true dan packages external, node --check tests/review.mjs | Parsing sumber dan skrip saja |
| Failed | npm install --fetch-retries=0 --fetch-timeout=3500 --no-audit --ignore-scripts | ENOTFOUND registry.npmjs.org. Percobaan offline menghasilkan ENOTCACHED untuk Drei |
| Failed | npm run build | tsc tidak tersedia pada PATH proyek. Vite belum berjalan |
| Failed | ~/Documents/qa-dashboard/node_modules/.bin/tsc --noEmit | Three, Fiber, Drei, Howler, Zustand dan deklarasi terkait tidak tersedia |
| Failed | CHROME_CHANNEL=chrome npm run review | Playwright meluncurkan Chrome lalu SIGABRT sebelum navigasi. Probe Brave juga SIGABRT |
| Not Tested | Runtime | Loading GLB di Drei, blending mixer, kamera, audio, waterfall, bayangan, FPS, console, touch, keyboard, kontras terukur, reduced motion, fallback, responsivitas, kebocoran GPU dan screenshot WebGL |

Pemeriksaan memakai paket lokal yang tersedia di ~/Documents/qa-dashboard/node_modules melalui NODE_PATH untuk Sharp dan symlink sementara untuk pemeriksaan lain. Symlink dilepas. Versi lokal bukan validasi kombinasi versi package.json. Tidak ada lockfile yang berhasil dibuat.

## Performance Results

Pengukuran akhir time node tools/inspect.cjs --motion menghasilkan 179 sampel dan tiga PNG dalam 18,015 detik wall time termasuk encoding GIF. Angka ini hanya untuk pipeline inspeksi CPU. FPS desktop dan seluler belum diketahui. Skrip review mengukur interval requestAnimationFrame 10 detik per tier setelah 3 detik pemanasan pada 1440 × 900 DPR 1. Periksa browser.json serta GPU perangkat sebelum menyatakan target 30/60 FPS terpenuhi.

## Remaining Visual Issues

- Mata dari depan terlalu jauh ke sisi. Bintik pelipis menonjol. Garis pipi dan rahang masih terpisah, gigi terlalu seragam, lidah kurang membulat dan kaki lebih pendek dari acuan. Perlu memperhalus sambungan bahu dan menguji penetrasi saat Wave dan Walk.
- Audit manual Impeccable menggunakan panduan comp, craft floor dan audit. Logo, satu CTA, target kontrol 46 px, fokus dan cabang reduced motion ada di kode. Papan CSS, material, siluet tanaman, hierarki, kontras di atas scene, kesan generik dan keterbacaan mobile belum bisa dinilai dari browser. Pertahankan ornamen kayu dan huruf bervolume mengikuti master. Tidak ada usulan arah visual alternatif.
- Tanpa karakter pendamping sesuai scope, keseimbangan sisi kanan perlu diperiksa. Uji kemungkinan tumpang tindih kaki dan CTA. Pada reduced motion, Enter Camp hanya memberi feedback tombol. Fallback WebGL dan status loading saat gagal perlu ditinjau.

## Blockers

Tidak ada Blender atau generator model khusus yang terdeteksi. Engine Impeccable 0.1.33 tidak dapat membuat cache dan memerlukan jaringan. Audit otomatis dan screenshot tidak berjalan. Registry npm tidak terjangkau, cache tidak lengkap, browser headless berhenti. Tidak ada persetujuan untuk menurunkan kualitas visual. Semua hasil 3D berstatus kandidat.

## How to Run

Dengan Node 20.19.5 atau versi kompatibel, registry dapat diakses dan browser tersedia, jalankan dari root dino-camp.

~~~sh
npm install
npm run lint
npm run typecheck
npm test
npm run build
npm run dev
~~~

Buka http://localhost:5173/ dan http://localhost:5173/?preview untuk kontrol klip, idle, kamera, FPS dan kualitas. Tambahkan &fixed untuk menahan idle dan lingkungan. Untuk review di terminal kedua jalankan npx playwright install chromium lalu npm run review. Gunakan REVIEW_URL jika port berbeda. npm run inspect meregenerasi GLB beserta inspeksi offline dan menimpa keluaran generator. Simpan hasil edit artistik secara terpisah. blender -b --factory-startup --python tools/blender.py mengimpor untuk refinement, belum teruji.

## Visual Review

Folder docs/design/visual-review/phase-01/ memuat rex-front-view.png, rex-side-view.png, rex-perspective-view.png, rex-offline-comparison.png dan [preview gerak CPU](visual-review/phase-01/rex-offline.gif). Urutan GIF mengikuti manifest tanpa blending. landing-page-desktop.png, landing-page-mobile.png, environment-preview.png dan master-design-comparison.png masih menunggu tes browser. Skrip memberi awalan browser-rex untuk membedakan hasil runtime. Keputusan visual tetap pada product owner. Tidak ada pengerjaan fase berikutnya.
