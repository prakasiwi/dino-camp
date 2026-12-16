# Ledger tes Phase I

Baseline dicatat sebelum perubahan. Semua 57 nama tes dipertahankan. Run akhir menjalankan 61 tes Vitest dari 11 berkas. Seluruh hasil di bawah lokal saja. Setiap baris merujuk ke satu assertion result Vitest, termasuk kasus parameterisasi. Nama berkas mengarah ke [tests/unit](../../tests/unit). Label pada kolom asal adalah baseline atau tambahan.

| Kelas | Awal | Akhir | Batas interpretasi |
|---|---:|---:|---|
| Unit / fixture | 48 | 49 | Fungsi, schema, registry, Sharp, hash aset, geometri layout dan isolasi storage. |
| Mock integration | 1 | 4 | React SSR dengan fixture, mock jaringan Auth dan header PostgREST. |
| In-memory integration | 8 | 8 | Mesin ruang, transaksi memori, HTTP Node sintetis dan render dari mesin state. |
| Aktual PostgreSQL/Supabase | 0 | 0 | Tidak ada DB yang dihubungi. |
| Browser E2E lulus | 0 | 0 | Playwright berhenti saat launch. |

Aturan klasifikasi menggunakan tingkat integrasi paling relevan. http memakai IncomingMessage dan ServerResponse tanpa port serta store memori. render menjalankan mesin ruang lalu React SSR. markup hanya menyusun komponen dari manifest. Tes 11 viewport menghitung koordinat. Tidak ada eksekusi layout browser, useEffect, pointer atau aksesibilitas browser di SSR. Tes 30 koneksi sebenarnya 30 pemanggilan konkurensi lokal dengan UID sintetis. Hasil durasinya tidak mengukur Supabase, WebSocket, p95 jaringan, atau FPS.

| ID | Berkas | Asal | Kelas | Kasus | Hasil lokal |
|---|---|---|---|---|---|
| T01 | camp.test.ts | Awal | In-memory | isolates owners, guests and public presence; permits duplicate dinos and late join | passed |
| T02 | contracts.test.ts | Awal | Unit | validates Weather of Our Journey independently and uses an eligible prop | passed |
| T03 | contracts.test.ts | Awal | Unit | validates Workload independently and uses an eligible prop | passed |
| T04 | contracts.test.ts | Awal | Unit | validates Requirement independently and uses an eligible prop | passed |
| T05 | contracts.test.ts | Awal | Unit | validates Communication independently and uses an eligible prop | passed |
| T06 | contracts.test.ts | Awal | Unit | validates Deadline independently and uses an eligible prop | passed |
| T07 | contracts.test.ts | Awal | Unit | validates Testing Process independently and uses an eligible prop | passed |
| T08 | contracts.test.ts | Awal | Unit | validates Technical independently and uses an eligible prop | passed |
| T09 | contracts.test.ts | Awal | Unit | validates Project Pressure independently and uses an eligible prop | passed |
| T10 | contracts.test.ts | Awal | Unit | validates Support independently and uses an eligible prop | passed |
| T11 | contracts.test.ts | Awal | Unit | validates Others independently and uses an eligible prop | passed |
| T12 | contracts.test.ts | Awal | Unit | validates Workload & Support independently and uses an eligible prop | passed |
| T13 | contracts.test.ts | Awal | Unit | validates My Feelings independently and uses an eligible prop | passed |
| T14 | contracts.test.ts | Awal | Unit | validates My Unspoken Stories independently and uses an eligible prop | passed |
| T15 | contracts.test.ts | Awal | Unit | validates My Team independently and uses an eligible prop | passed |
| T16 | contracts.test.ts | Awal | Unit | validates My Camp Leader independently and uses an eligible prop | passed |
| T17 | contracts.test.ts | Awal | Unit | validates My Safe Space independently and uses an eligible prop | passed |
| T18 | contracts.test.ts | Awal | Unit | validates Safety independently and uses an eligible prop | passed |
| T19 | contracts.test.ts | Awal | Unit | validates Personal Achievement independently and uses an eligible prop | passed |
| T20 | contracts.test.ts | Awal | Unit | validates Skill Growth independently and uses an eligible prop | passed |
| T21 | contracts.test.ts | Awal | Unit | validates Project Innovation independently and uses an eligible prop | passed |
| T22 | contracts.test.ts | Awal | Unit | validates Team Achievement independently and uses an eligible prop | passed |
| T23 | contracts.test.ts | Awal | Unit | validates Dino Appreciation independently and uses an eligible prop | passed |
| T24 | contracts.test.ts | Awal | Unit | validates Knowledge Seed independently and uses an eligible prop | passed |
| T25 | contracts.test.ts | Awal | Unit | validates Learning Seed independently and uses an eligible prop | passed |
| T26 | contracts.test.ts | Awal | Unit | validates Growth Seed independently and uses an eligible prop | passed |
| T27 | contracts.test.ts | Awal | Unit | validates Keep independently and uses an eligible prop | passed |
| T28 | contracts.test.ts | Awal | Unit | validates Leave independently and uses an eligible prop | passed |
| T29 | contracts.test.ts | Awal | Unit | validates Start independently and uses an eligible prop | passed |
| T30 | contracts.test.ts | Awal | Unit | validates My Wish for 2027 independently and uses an eligible prop | passed |
| T31 | contracts.test.ts | Awal | Unit | encodes spreadsheet formulas as text and forbids raw HTML in Markdown | passed |
| T32 | http.test.ts | Awal | In-memory | checks real HTTP handler, stale roles, duplicate guests, private state and concurrent clients without binding a port | passed |
| T33 | landing.test.ts | Awal | Unit | loads all layers and verifies real transparent pixels | passed |
| T34 | landing.test.ts | Awal | Unit | places the blink within the head | passed |
| T35 | landing.test.ts | Awal | Unit | checks all published images against the manifest | passed |
| T36 | landing.test.ts | Awal | Unit | 320 x 568 contains all six actors and UI at original aspect ratio | passed |
| T37 | landing.test.ts | Awal | Unit | 390 x 844 contains all six actors and UI at original aspect ratio | passed |
| T38 | landing.test.ts | Awal | Unit | 768 x 1024 contains all six actors and UI at original aspect ratio | passed |
| T39 | landing.test.ts | Awal | Unit | 820 x 960 contains all six actors and UI at original aspect ratio | passed |
| T40 | landing.test.ts | Awal | Unit | 1092 x 960 contains all six actors and UI at original aspect ratio | passed |
| T41 | landing.test.ts | Awal | Unit | 1024 x 768 contains all six actors and UI at original aspect ratio | passed |
| T42 | landing.test.ts | Awal | Unit | 1366 x 768 contains all six actors and UI at original aspect ratio | passed |
| T43 | landing.test.ts | Awal | Unit | 1440 x 900 contains all six actors and UI at original aspect ratio | passed |
| T44 | landing.test.ts | Awal | Unit | 2560 x 1080 contains all six actors and UI at original aspect ratio | passed |
| T45 | landing.test.ts | Awal | Unit | 3840 x 2160 contains all six actors and UI at original aspect ratio | passed |
| T46 | landing.test.ts | Awal | Unit | 844 x 390 contains all six actors and UI at original aspect ratio | passed |
| T47 | markup.test.ts | Awal | Mock | renders six named character buttons, original CTA, sound and settings without a background screenshot | passed |
| T48 | quality.test.ts | Awal | Unit | reduces load before the 30 FPS threshold | passed |
| T49 | quality.test.ts | Awal | Unit | retains the previous tier inside the hysteresis band | passed |
| T50 | quality.test.ts | Awal | Unit | allows recovery once stable | passed |
| T51 | render.test.ts | Awal | In-memory | renders both roles across seven stages with only registered images | passed |
| T52 | scene.test.ts | Awal | Unit | excludes edge flags and resolves poses and rewards | passed |
| T53 | service.test.ts | Awal | In-memory | restores a membership, rejects forged edits, keeps retries idempotent and serializes concurrent updates | passed |
| T54 | service.test.ts | Awal | In-memory | runs all stages with private contributions, reveals, aggregate voting, access and safe export | passed |
| T55 | service.test.ts | Awal | In-memory | keeps drafts private across refresh and other rooms, removes a shared identity, and serializes lock versus save | passed |
| T56 | service.test.ts | Awal | In-memory | suppresses small rating groups, releases only aggregates and reveals appreciation one at a time | passed |
| T57 | service.test.ts | Awal | In-memory | enforces closed join, paused saves, stage one requirements and reopening without losing responses | passed |
| T58 | provider.test.ts | I | Mock | verifies server controlled role metadata with a mocked Auth endpoint | passed |
| T59 | provider.test.ts | I | Mock | sends modern server keys only in apikey and uses legacy JWT headers separately | passed |
| T60 | review.test.ts | I | Mock | renders all visual review screens without browser storage or backend access | passed |
| T61 | review.test.ts | I | Unit | isolates review drafts per fixture | passed |

## Belum teruji

- Realtime harus dibedakan dari polling melalui bukti frame websocket dan waktu update setelah perubahan versi.
- Pengujian RLS aktual masih memerlukan JWT dua owner, anggota, pihak di luar ruang dan pengguna setelah revoke. SQL hak akses dasar tidak cukup.
- Konkurensi database nyata saat batas kapasitas, penguncian rekap, pengiriman ballot terakhir, arsip dan delete.
- Klik, keyboard, drag, audio, screenshot pembanding, zoom, pembaca layar, contrast, FPS, memori dan responsivitas selain perhitungan koordinat.
- Offline, multi-tab, kehilangan atau konflik storage, restart server, refresh token, fallback data setelah retry, file Excel/PDF, kebocoran derivatif Personal serta pemulihan backup.
- Browser suite saat ini merupakan smoke test. Screenshot baru memerlukan pembandingan manual dengan master dan persetujuan pemilik. Tidak ada baseline visual otomatis untuk layar baru.
