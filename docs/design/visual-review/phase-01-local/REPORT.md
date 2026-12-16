# Dino Camp · Landing visual approval

Status menunggu tinjauan pemilik produk. Buka HTML mandiri setelah menjalankan `npm run portable` di browser atau jalankan `npm run dev` dari root proyek. Start Adventure memicu reaksi kelompok. Tidak ada navigasi lanjutan.

## Pengolahan

32 file diperiksa rekursif termasuk 28 PNG. Seluruh 30 entri ZIP di root sudah tersedia identik per byte sehingga ekstraksi ulang tidak diperlukan. [Inventaris](inventory.json) mencatat hash sumber. [Kontak sheet](overview.png) mengikuti urutan paket. [Manifest](../../../../public/assets/asset-manifest.json) mencakup 404 keluaran unik dari paket termasuk panorama utuh, ditambah sapaan dan potongan kelopak Rex. Alpha dipisahkan berdasarkan komponen dan area sel. Semua keluaran gambar disimpan sebagai PNG. Lihat [86 kandidat dengan risiko tepi](../../MISSING-ASSETS.md). Persetujuan visual setiap kandidat masih terbuka. README paket menyebut versi gabungan 0.2 dan 0.3. Izin distribusi komersial tidak tercantum.

## Perbandingan

[Master kiri dan komposit kanan](layers-comparison.png) memperlihatkan posisi karakter, papan dan tombol. Lima karakter dari sheet stiker mempertahankan siluet dan sorotan mata. Stego memakai pose tertawa agar mata tertutup sesuai master. Latar lembah mempertahankan gunung api dan air terjun di kanan. Brachio terlihat sampai kaki, ekor Trico lebih terbuka dan pohon tepi kiri lebih kecil. Sapaan di atas tebing menggunakan huruf master dengan garis terang dari alfa asli. Kontrol kayu ditambahkan di kanan atas. Logo, tombol dan ikon dari sheet UI lokal. Tidak ada artwork baru atau unduhan eksternal.

[Desktop](layers-wide.png) · [Tablet](layers-tablet.png) · [Ponsel](layers-phone.png) · [Studi gerak](motion-study.gif). Komposit Sharp memakai fungsi posisi aplikasi. GIF menyimulasikan gerakan dan kedipan. Efek CSS, bayangan, indikator bisu dan waktu Motion perlu dicek di browser. Pada ponsel bagian tengah lembah lebih terbuka. Latar 1672 × 941 perlu pembesaran sekitar 2,3 kali pada UHD. Detail 4K asli belum tersedia.

## Implementasi dan verifikasi

Motion menangani kemunculan, idle, reaksi klik, tombol, paralaks dan gerakan lokal pada awan, daun serta air. Efek memakai masker pada panorama yang sama. Kedipan memakai area mata pose tertawa pada Rex. Audio sintetis lama, pengaturan kualitas, jeda dan preferensi reduced motion dipertahankan.

Lulus lint, TypeScript, build Vite, pembuatan HTML portabel, komposit dan 18 tes Vitest. Pengujian mencakup 406 hash unik, transparansi Landing, posisi pada 11 ukuran, markup tombol serta logika kualitas. Gambar Landing berjumlah 5.787.930 byte sebelum cache. Uji hash awal menemukan konflik dua nama props-start yang kini dipisah dan dicegah saat ekstraksi.

Playwright gagal meluncurkan Chrome dengan SIGABRT. Screenshot browser, FPS, konsol, interaksi keyboard, audio, perubahan reduced motion dan animasi aktual belum terverifikasi. Jalankan `npm run build && CHROME_CHANNEL=chrome npm run review` pada mesin dengan Chrome. Tinjau keterbacaan sapaan, kedipan dan framing ponsel sebelum menyetujui Landing.
