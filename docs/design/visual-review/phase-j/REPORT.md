# Phase J · visual, gameplay dan interaksi

Implementasi lokal selesai untuk revisi berikut. Tampilan browser, sinkronisasi Supabase dan persetujuan visual lanjutan masih terbuka. Tidak ada perubahan pada artwork, aset sumber, kode Landing atau musik. SHA-256 seluruh 32 berkas sumber cocok dengan inventaris sebelumnya. Ketentuan normatif ada di [requirements](../../../REQUIREMENTS.md), [gameplay](../../../GAMEPLAY.md), [privasi](../../../PRIVACY.md), [keputusan](../../../DECISION-LOG.md) dan [acceptance](../../../ACCEPTANCE-CRITERIA.md).

| ID | Sebelumnya | Perubahan dan hal yang perlu diamati |
|---|---|---|
| REV-01 | Pose bergantung pada string reaksi terakhir. | Setiap reaksi memiliki ID per pemicu. Setelah 820 ms atau sinyal berakhir, kembali ke gerak idle dan wandering. Timer lama dibersihkan ketika reaksi diganti atau komponen dilepas. Uji pengulangan pada jaringan lambat. |
| REV-02 | Ready dan Here memakai bobot visual nama. | Ready to explore dan Getting ready memakai ikon kecil. Fredoka dipertahankan untuk elemen utama, sistem rounded dengan fallback Trebuchet MS untuk teks sekunder. Nunito dipakai jika tersedia di perangkat. |
| REV-03 | Nomor dan teks status ditumpuk di atas label yang sudah tercetak. | Gunakan nomor asli dan ikon status relatif. Jalur diukur pada referensi 540 × 304. Peta dibuka di luar panel form. Sisi atas memakai potongan langit lokal untuk menutup ikon dekoratif. Layar kecil dapat menggeser peta horizontal untuk menjaga ukuran label. Cek sambungan masker dan posisi dino sepanjang perjalanan. |
| REV-04 | Open langsung menulis draf. | State sementara terpisah dari penyimpanan. Perbandingan nilai terpangkas dengan versi tersimpan. Kembali tanpa perubahan, mengosongkan draf baru dan mengembalikan nilai semula tidak menyisakan draf. Retry menggunakan token yang sama. |
| REV-05 | Dua flag bisa aktif bersamaan. | Satu pilihan tampilan untuk camp, map atau book. Kembali memakai tahap otoritatif terbaru. My Journal membaca data milik perangkat. Review memakai Room yang sama dengan penyimpanan sintetis terisolasi. |
| REV-06 | Jawaban baru anonim. | Share as dengan nama dan dino sebagai default hanya untuk jawaban baru yang memiliki identitas. Share anonymously tetap tersedia. Jawaban lama tidak dimigrasi. Rating dan ballot tetap agregat. |
| REV-07 | Paragraf panjang berulang. | Privacy Information pada toolbar menjelaskan batas anonimitas, kelompok kecil, akses admin, penyimpanan lokal, pemulihan dan agregasi. Form menampilkan petunjuk kontekstual. |
| REV-08 | Skip publik dan jalur API skip. | Tombol dihapus dan perintah lama ditolak. Whispering Cave dapat diselesaikan tanpa rating atau cerita. |
| REV-09 | Satu kartu menempel di sisi grid dan teks cuaca berulang. | Kartu tunggal ditengahkan. Enam gambar memakai jendela crop di atas label sumber. Periksa tepi ikon dan wrap pada lebar 320 px. |
| REV-10 | Select bawaan termasuk rating. | CampSelect dibangun di atas Button shadcn proyek dengan dialog, daftar pilihan dan navigasi keyboard. Rating 1–5 memakai radio horizontal. Dropdown navigator khusus developer tetap native. Periksa fokus pada dialog berlapis di Safari. |
| REV-11 | Semua topik memakai batu yang sama. | Sepuluh prop lokal berbeda. [Lima padanan yang perlu ditinjau](../../MISSING-ASSETS.md) termasuk kalender untuk Deadline. |
| REV-12 | Finish dan aksi berbeda per tahap. | Save satu jawaban, Add More untuk kategori berulang, Finish Stage untuk enam tahap. Draf aktif meminta konfirmasi. Save and Finish menyimpan berurutan. Bila salah satu gagal, entri yang berhasil tetap tersimpan, draf yang gagal tetap lokal dan Finish tidak dikirim. Discard menghapus setelah acknowledgment. Arrival tetap mensyaratkan cuaca dan rating. Sesudah Finish, peserta menunggu Camp Master. |
| REV-13 | Hanya total peserta. | Fasilitator melihat nama, dino, koneksi, Not Started, On Going atau Finished dan total. Begin saat klien memasuki tahap dan Complete saat Finish mengubah versi publik. Penyimpanan jawaban tidak mengubah status. Realtime berupa tick dan pembacaan ulang, perlu verifikasi lintas klien yang terhubung. |
| REV-14 | Reopen memindahkan ruang dan timer. | Daftar reopened independen untuk tahap sebelumnya. Hanya owner dapat mengubahnya. Penulisan, termasuk hapus dan visibility, diverifikasi server. Grant tetap berlaku sampai Close editing atau lock. Final Review tidak membuka akses otomatis. Tidak memerlukan migrasi kolom baru untuk penyimpanan JSONB. |
| REV-15 | Bridge ditempel di samping karakter. | Kaki mengikuti delapan titik dek di panorama sungai lokal. Tiang depan memakai area gambar yang sama di atas karakter. Gerak dilakukan setelah Finish dikonfirmasi. Periksa anchor semua spesies, terutama Ptero. |
| REV-16 | Toolbar berpotensi menutup konten ketika scroll. | Toolbar dan viewport konten memiliki baris terpisah. Form panjang menggulir di stage-scroll. Pemeriksaan source dan render HTML mencakup 23 keadaan. Ukuran nyata dan perilaku fokus perlu diuji. |

## Pengujian

Lulus lokal melalui npm run typecheck, npm run lint, npm run test dan npm run build. 73 tes Vitest di 13 berkas. Termasuk [regresi Phase J](../../../../tests/unit/phase-j.test.ts), [integrasi store memori](../../../../tests/unit/finish.test.ts), [service](../../../../tests/unit/service.test.ts), serta markup review. Tes peta memeriksa area label yang diukur dan 41 titik sampel per segmen. Pengukuran ini tidak membuktikan layout browser. Tes timer menggunakan jam simulasi. Tidak ada pengujian RLS atau Supabase aktual.

Belum ada screenshot sebelum/sesudah browser untuk Phase J. Screenshot awal dari review pemilik tidak tersedia di workspace. npm run dev ditolak saat bind 127.0.0.1 port 5173 dengan EPERM. Chrome melalui Playwright, termasuk probe terpisah tanpa aplikasi, berhenti dengan SIGABRT. npm run review:interactions, review:screens, review dan e2e dengan CHROME_CHANNEL=chrome berhenti pada launch. Belum teruji di browser mencakup visual regression, pose Motion, reconnect, keyboard, layout, scroll, kontrol sentuh, overlay dan performa. Status rilis tetap tertahan.

## Verifikasi di macOS

Terminal pertama dari root proyek

```sh
npm run dev -- --host 127.0.0.1 --port 5173 --strictPort
```

Terminal kedua dari root proyek

```sh
open 'http://127.0.0.1:5173/visual-review#camp-lobby'
CHROME_CHANNEL=chrome npm run review:interactions
CHROME_CHANNEL=chrome npm run review:screens
```

Skrip interaksi memeriksa reaksi berulang, draf, visibilitas, Finish tanpa cerita, navigasi, jembatan dan Save and Finish. Skrip screenshot menangkap viewport desktop dan mobile, termasuk pemeriksaan toolbar, dalam folder laporan ini. Gunakan menu review untuk memeriksa Camp Control Room, Final Review dan 21 keadaan lain. Cek layar sempit dan orientasi landscape sambil scroll. Uji ulang dengan reduced motion.

Untuk sinkronisasi, hentikan dev dan ikuti [instruksi latihan](../../../phase-i/README.md). Jalankan setidaknya satu fasilitator dan dua peserta sintetis. Periksa status saat masuk, simpan cerita anonim di satu profil, selesaikan tanpa cerita di profil lain. Pastikan status tidak membocorkan aktivitas jawaban. Majukan dengan konfirmasi ketika belum lengkap, bandingkan timer sebelum dan sesudah Reopen, buka My Journal di peserta, ubah lalu cabut izin saat form terbuka. Uji lock sambil menyimpan, refresh dan reconnect. Ulangi di proyek uji Supabase terotorisasi sebelum persetujuan rilis. Polling latihan tidak memverifikasi WebSocket.
