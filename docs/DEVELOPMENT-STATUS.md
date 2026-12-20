## Q.5 — Vercel Deployment & Final Acceptance

[Release gates and handover](integration/phase-q5/IMPLEMENTATION-REPORT.md). Owner accepted Q.4.1 UI and report content. Local Node 22 release checks passed. Hosted verification, eligible Hobby use, custom DNS and Production acceptance remain pending. The owner selected main directly without Preview. Target https://dino-camp.prakasiwi.com is unverified. Prior entries below are historical.

## Q.4.1 — Reports and export review

[Audit, evidence and review steps](integration/phase-q4/README.md) · [Q.3 owner acceptance](integration/phase-q3/10-ACCEPTANCE.md)

Q.4 hosted and functional results were accepted by the Product Owner. Q.4.1 passed 217 local tests. Hosted regression and print review remain open. With npm run dev, open /report-review?scope=archive or /report-review?scope=journal for synthetic examples. The next phase after acceptance is Q.5 — Vercel Deployment & Final Acceptance. Earlier status entries are historical.

## Phase Q.3 — Local verification passed, hosted and browser review pending

[Audit and reproduction](integration/phase-q3/README.md) · [Product Owner closure of Q.2](integration/phase-q2/14-READINESS.md)

Q.2 including Q.2.2 was accepted with 59/59 live scenarios, 8/8 catalog checks, synthetic cleanup, build and manual testing. Q.3 preserves the four applied migrations. Local tests passed 179/179. Run npm run dev for configured Supabase and bash tools/q3-native.sh live for confirmed synthetic checks. Prior status entries below are historical.

## Phase Q.2.2 — Ready for owner review

[River presentation, rejoin and verification](integration/phase-q2/15-Q22-CLOSURE.md). The owner confirmed the previous live suite and four migrations. Do not reapply migrations. Guest departure keeps the session. Selected wishes remain private until End Adventure. Earlier status entries below are historical.

## Phase Q.2 — Authentication and privacy · partial

[Implementation and evidence](integration/phase-q2/01-IMPLEMENTATION.md) · [Account CLI](integration/phase-q2/03-ACCOUNTS.md) · [Migration approval gate](integration/phase-q2/11-MIGRATION.md). The owner confirmed Q.1 base probes. Authenticated checks remain open. Q.2 requires a reviewed migration before connected use. No deployment.

## Phase Q.1 — Foundation applied, live access checks pending

[Implementation report](integration/phase-q1/01-IMPLEMENTATION.md) · [Environment](integration/phase-q1/03-ENVIRONMENT.md) · [Guarded migration runbook](integration/phase-q1/06-MIGRATION.md). Use VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY and server-only SUPABASE_SECRET_KEY. Legacy key names in earlier phase notes are superseded. Run npm run rehearsal for isolated synthetic data, npm run dev for configured Supabase. The owner confirmed all three migrations and RLS enablement on the linked project. Run the verification-only procedure in the [connection report](integration/phase-q1/08-CONNECTION.md). No deployment performed. Keep real data out.

> [Phase Q.0 audit](audit/pre-migration/01-REPOSITORY-AUDIT.md) · [Cleanup and verification](audit/pre-migration/02-CLEANUP-REPORT.md). Supabase implementation is present but live authorization and browser checks remain open. Synthetic data only.

> [Phase P.11](PHASE-P11-REPORT.md) supersedes earlier hover audio, tooltip scope, settings, cleanup and ending composition descriptions.

# Dino Camp · status pengembangan 14 Desember 2026

## Phase P · Current rules

Implementation is available for synthetic review. Browser, multiplayer, subjective listening and Supabase/RLS verification remain open. No deployment or database migration.

The [Phase P report](PHASE-P-REPORT.md) supersedes conflicting historical requirements below. See the [audio system](AUDIO-SYSTEM.md).

---

## Phase O · 15 December 2026

Phase O is implemented for product review. Browser, real-device accessibility and production Supabase gates remain open. Review with synthetic data only.

[Phase O report](PHASE-O-REPORT.md) takes precedence over conflicting historical sections below.


## Phase N · 15 December 2026

Phase N implemented for review. Browser visual, interaction and real Supabase checks remain open. Continue with synthetic data only.

[Phase N implementation and review](PHASE-N-REPORT.md) supersedes conflicting instructions below.


## Phase M · 15 December 2026

Phase M is ready for owner review. 96 automated tests passed. Browser and real-device verification remain blocked. Phase L release gates remain open.

[Implementation and evidence](PHASE-M-REPORT.md) · [Character and animation guide](ANIMATION.md). This revision supersedes conflicting earlier guidance.


## Decision L · 14 December 2026

[Phase L audit and implementation report](PHASE-L-REPORT.md) is current. Release remains on hold for browser, accessibility, visual and real Supabase privacy verification. Older checklists below describe previous iterations.

This revision takes precedence over conflicting earlier text below.


## Phase J · refinement

[Report REV-01–16, audit visual dan instruksi](design/visual-review/phase-j/REPORT.md). Status lokal 73 tes lulus, lint, typecheck dan production build lulus. Chrome SIGABRT dan bind EPERM menghalangi tes browser. Supabase, RLS, sinkronisasi aktual, visual dan rehearsal belum terverifikasi. Release hold tetap berlaku.

Revisi ini mengganti instruksi lama tentang default Anonymous, Skip, monitoring agregat saja, edit semua tahap, dan Reopen yang memindahkan ruang. Jawaban baru memakai Share. Finish Stage mengunci tahap peserta. Hanya Camp Master dapat membuka dan menutup izin edit My Journal untuk tahap sebelumnya. Status individu hanya menandakan siklus tahap. Informasi fase terdahulu di bawah bersifat historis.

**Phase I · release hold** — [Implementation audit, test ledger, Supabase and local instructions](phase-i/README.md). Visual review is available in development at `/visual-review`. 61 local tests passed. Browser and Supabase validation remain open. Earlier figures below refer to A–H.

Landing telah disetujui pemilik produk. Artwork dan tata letak Landing dipertahankan. Start Adventure membuka Join Camp. Alur sampai penutupan tersedia dalam kode. Status rilis masih tertahan pada uji Supabase, browser, privasi dan persetujuan visual layar lanjutan. Belum ada deployment. Pakai data sintetis.

## Cakupan dan bukti

Setiap baris mencatat cakupan yang diimplementasikan dan bukti parsial. Nomor AC mengacu ke [kriteria penerimaan](ACCEPTANCE-CRITERIA.md). Pengujian yang belum dijalankan tetap terbuka.

| Fase dan AC | Implementasi dan hasil uji lokal | Visual, keterbatasan dan langkah lanjutan |
|---|---|---|
| A · 37–38 | Registry, GameScene, latar, parallax, karakter, ekspresi, prop, transisi, kontrol kayu, panel, dialog, timer, audio, reward. Uji indeks, gambar, alpha, rasio, resolusi dan markup lulus. | Landing approved. Semua 86 potongan berisiko dikeluarkan dari registry. Periksa layar baru di browser, fokus keyboard, kontras, mode Low dan reduced motion. |
| B · 01–05, 30, 33–35, 39 | Login Camp Master, camp baru dan duplikasi konfigurasi, undangan, guest, dino duplikat, nickname, lobby, wander, ready, reaksi, late join, heartbeat, restore. Uji HTTP tanpa port mencakup 30 sesi paralel, otorisasi, kode dan versi. | Panel acuan menampilkan Baby Dino merah. Pilihan itu dipakai sementara dan perlu konfirmasi terhadap nama Anky di DESIGN.md. Belum diuji dengan Auth, browser restart, Realtime dan RLS nyata. |
| C · 04, 19–20, 23, 31–32 | Map terpandu, penanda, perjalanan, stage aktif dan sebelumnya, collectible, perubahan suasana mengikuti latar. Uji perintah dan render dua peran lulus. | Penanda mengikuti lokasi pada map-scene. Periksa tumpang tindih, gerak, skip sinematik dan transisi malam di ponsel. |
| D · 07–20 | 29 templat masukan untuk cuaca, sembilan isu, lima topik pribadi, rating, lima temuan, tiga seed, Keep/Leave/Start dan wish. Validasi bidang, domain pilihan, tautan, penerima dan penyimpanan berulang diuji. Draf transfer inovasi dan Bring from My Journal tersedia di UI. | Ekspresi, perubahan pencahayaan lokal panel, audio sederhana, pose dan gerakan prop. Animasi menggali, lipatan surat, menanam dan penyeberangan bersifat simbolis. Uji drag, audio, salin draf, sentuh dan keterbacaan diperlukan. |
| E · 05–06, 11, 14, 16, 21, 24, 34, 39 | Draf lokal, capability acak 256 bit, revisi, retry, visibility, penarikan, entitlement satu kali, snapshot terkunci. Tes lintas ruang, alias, agregat kecil, refresh baca ulang dan lomba simpan/kunci lulus di memori. | Cek pemulihan perangkat setelah putus jaringan, batas storage dan kebijakan log provider. Pemulihan anonim memerlukan penyimpanan browser yang sama. |
| F · 17, 21–25 | Final review, enam tab, tampilan mengikuti atau kembali, reveal bertahap, grup, catatan, knowledge match, Collective Tree, kandidat. Tes snapshot menguji payload sebelum dan sesudah reveal. | Render server lulus. Uji dua browser untuk follow/revisit, filter, kelompok dan pencocokan. Periksa postur karakter di campfire. |
| G · 26–29 | Abstain, edit, tiga pilihan unik, hasil setelah ditutup, aksi dan status, harapan, penutupan dan akses kembali. Tes perjalanan sintetis dan ballot lulus. | Ending memakai perubahan pose, bintang, logo dan gerak kamera terbatas. Perlu tinjauan urutan, akses recap serta pemulihan suara di browser. |
| H · 25, 28, 30–36, 39–40 | Kontrol tahap, timer, jeda, pengumuman, progres agregat, buka ulang, arsip, akses, hapus, ekspor bagian. Tes isolasi pemilik, timer, sumber sensitif, encoding Markdown dan SpreadsheetML lulus. | Uji tampilan dashboard Camp Master, cetak PDF, Excel, akun nyata, archive dan restore cadangan. Simulasi penuh lintas browser belum dijalankan. |

## Bukti dan batas

- Lulus lokal dengan Node 20.19.5 melalui `npm run typecheck`, `npm run lint`, `npm test` dan `npm run build`. 57 tes dalam sembilan berkas. Vitest mencakup handler HTTP dengan request dan response Node sintetis, store memori dan render React menjadi HTML. Satu run 30 join bersamaan menghasilkan p95 86,53 ms di dalam proses. Tidak mencakup latensi TCP, Auth, PostgreSQL, WebSocket atau rendering.
- [Latar dan panel](design/visual-review/journey/scenes.png), [inspeksi prop](design/visual-review/journey/props-inspection.png), [potongan karantina](design/visual-review/journey/quarantined.png). Ketiganya contact sheet. Perbandingan dengan panel master dan panduan Impeccable sebatas aset serta audit kode. Screenshot browser lanjutan belum tersedia. [Daftar kekurangan](design/MISSING-ASSETS.md).
- Gagal saat peluncuran. `npm run review` tidak menemukan Chromium Playwright. `CHROME_CHANNEL=chrome npm run review` dan `npm run e2e` dengan Chrome berhenti sebelum membuka halaman dengan SIGABRT. Percobaan Chrome tanpa GPU juga gagal. Brave melaporkan izin Crashpad dan keluar. Vite dan rehearsal gagal bind 127.0.0.1 port 5173 dengan EPERM. npm registry tidak terjangkau (ENOTFOUND).
- **Not Tested** pada browser aktual mencakup multi-konteks, reconnect, visual regression, keyboard, screen reader, responsif layar baru, FPS, konsol, cetak dan unduhan. **Not Tested** pada Supabase mencakup migrasi, RLS, token refresh, Realtime, persistensi setelah restart, beban dan rollback. CLI Supabase dan psql tidak ditemukan, daemon Docker tidak terhubung, environment Supabase kosong.
- Mode latihan hanya loopback Vite, login latihan dengan satu kata sandi, server memori, polling 1,2 detik. Mode Supabase memakai Auth, PostgreSQL, langganan perubahan camp_ticks dengan RLS dan fallback baca setiap 4,5 detik. Kehadiran diperbarui tiap 12 detik dan menjadi offline setelah 30 detik. Perubahan privat tidak memicu tick.
- Implementasi pertama menyimpan satu agregat JSONB per ruang dengan compare-and-swap berdasarkan revision, bukan seluruh pemecahan tabel yang diusulkan di DATABASE.md. Simpan serentak dapat memicu retry dan pemuatan satu ruang penuh. Uji ukuran maksimum dan konflik wajib sebelum rilis. Entitlement per anggota dan digest jawaban atau ballot terpisah secara logis dalam transaksi yang sama. Ini tidak menjamin anonimitas dari operator infrastruktur. Respons publik disaring server. Hindari mengutip cerita dalam catatan umum. Filter sumber sensitif dan kecocokan teks langsung tidak bisa mendeteksi semua parafrasa.
- Format Excel memakai SpreadsheetML XML, PDF lewat Print lalu Save as PDF. Tidak ada penyimpanan ekspor publik. Draf dan token disimpan di localStorage. Hapus data lokal setelah sesi pada perangkat bersama. Penghapusan ruang di server tidak menghapus salinan lokal, unduhan, atau riwayat backup penyedia.

## Menjalankan latihan

Gunakan Node 20.19.5 atau versi kompatibel. Jalankan npm ci bila dependensi belum tersedia. Biarkan VITE_SUPABASE_URL kosong untuk latihan.

```sh
cd /Users/doters/Documents/project/dino-camp
export CAMP_REHEARSAL_PASSWORD="$(openssl rand -hex 16)"
npm run rehearsal
```

Buka http://127.0.0.1:5173/facilitator menggunakan demo@example.invalid dan kata sandi latihan yang dicetak di terminal. Buka http://127.0.0.1:5173/ di profil terpisah untuk peserta. Untuk otomasi, berikan CAMP_REHEARSAL_PASSWORD yang sama di terminal kedua lalu jalankan `CHROME_CHANNEL=chrome npm run e2e`. Script hanya mengakses server latihan lokal. Untuk Landing jalankan `npm run build && CHROME_CHANNEL=chrome npm run review`. Gunakan `npm run dev` untuk konfigurasi Supabase.

## Menyiapkan Supabase di proyek uji

1. Buat konfigurasi lokal dari .env.example. Isi VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY. SUPABASE_SERVICE_ROLE_KEY hanya di server. Jangan mengirim kunci lewat chat, log atau VITE_. Kosongkan CAMP_REHEARSAL_PASSWORD. Gunakan HTTPS di luar loopback.
2. Di proyek uji terisolasi, aktifkan guest anonymous sign-in, batasi pendaftaran email publik, provision akun staf email terkonfirmasi via admin dan beri app_metadata.camp_master bernilai boolean true. Terapkan batas Auth dan pemeriksaan privasi log sebelum data nyata. UI tidak menyediakan pendaftaran staf.
3. Terapkan [migrasi](../supabase/migrations/202612140001_camp.sql) satu kali di SQL Editor pada proyek uji baru dengan publication supabase_realtime. Jalankan [uji hak akses](../supabase/tests/access.sql) lalu uji JWT nyata dua ruang. Periksa hanya camp_ticks yang dipublikasikan. Pastikan anon tidak bisa SELECT, authenticated tidak bisa membaca camp_rooms atau mengubah tick, dan user ruang lain tidak menerima perubahan. Uji service role hanya melalui API server. Cadangkan sebelum migrasi. Untuk rollback proyek uji, hentikan penulisan dan pulihkan snapshot sebelum migrasi. Jangan menghapus data pengguna.
4. Jalankan `npm run dev -- --host 127.0.0.1` dan prosedur manual berikut. Pada target Vercel pasangkan API Node dan SPA di origin yang sama. Periksa CSP, refresh token, konfigurasi domain, retensi backup dan kebijakan hapus. Belum ada deployment dalam sesi ini.

## Uji manual sebelum rilis

1. Gunakan dua akun staf dan tiga konteks browser peserta independen. Buat dua camp dengan batas peserta berbeda. Coba kode salah, penuh, terkunci, kode dengan huruf kecil, undangan dan pemilik lain. Pastikan duplicate hanya menyalin konfigurasi. Verifikasi dua Rex dapat masuk, ubah nickname, kirim reaksi, satu belum siap, lalu mulai. Matikan jaringan satu peserta selama 35 detik, hidupkan kembali, dan periksa presence, membership serta versi. Uji late join saat input dan recap.
2. Di setiap tahap, periksa timer kedua peran. Pause, simpan jawaban, extend, resume, biarkan waktu habis. Pastikan tidak ada kemajuan otomatis. Majukan dengan konfirmasi saat peserta belum selesai. Buka ulang tahap lama dan cek isi. Uji pengumuman ketika mengetik.
3. Uji Sunny → Rainy, simpan dengan dan tanpa rating, lalu Finish Stage setelah cuaca dan rating tersimpan. Tambah dua isu Deadline melalui klik dan drag. Kirim dua cerita anonim dan satu Share. Pada Fossil pilih seluruh kategori, kirim apresiasi ke beberapa anggota. Terima salinan inovasi satu kali, edit Knowledge Seed, cek sumber tetap. Buat Learning dan Growth. Salin jurnal ke Keep, tambah Leave dan Start, lalu satu wish. Ulangi dengan peserta yang menyelesaikan refleksi tanpa cerita.
4. Refresh saat draf belum tersimpan, hentikan jaringan saat simpan lalu retry. Uji penolakan edit pada Final Review lalu Reopen untuk menguji edit, tarik jawaban dan ubah visibility. Kunci sambil klien lain menyimpan. Periksa Network, Realtime dan ekspor. Tidak boleh ada token orang lain, ID penulis anonim, ballot individu, cerita belum dibuka atau rating mentah. Periksa penolakan tulis setelah lock.
5. Buka enam tab, lihat ulang tab lama, kembali mengikuti, reveal satu demi satu, buat group dan match. Buat empat kandidat dari isu. Uji nol, tiga, empat, duplikat, edit dan hasil setelah tutup. Buat aksi tanpa PIC/tanggal, ubah status, buka wish bertahap, akhiri. Unduh Markdown dan Excel, pilih PDF dan Save as PDF. Bandingkan ekspor default serta pilihan Personal eksplisit. Cabut dan buka akses, arsipkan, lalu hapus ruang sintetis dengan konfirmasi.
6. Bandingkan layar pada 1440×900, 1366×768, 820×960 dan 390×844 dengan master. Periksa tab order, Enter, Space, Escape, keterangan pembaca layar, kontras, kontrol mute, pause, reduced motion dan Low. Rekam screenshot per tahap, konsol, FPS 10 detik, memori setelah tiga perjalanan, serta p95 sinkronisasi 30 peserta. Simpan hasil tanpa data sensitif. Minta persetujuan visual ulang untuk layar baru dan tinjauan keamanan sebelum memakai data nyata.
