# Kebutuhan aset

## Phase P · Current rules

All 51 supplied OGG assets are present. Fallback WAV files use the same recordings. No separate thunder clip. The campsite has flattened foliage, lanterns and waterfall, so targeted overlays reuse the approved scene.

The [Phase P report](../PHASE-P-REPORT.md) supersedes conflicting historical requirements below. See the [audio system](../AUDIO-SYSTEM.md).

---

Target di bawah adalah usulan untuk layar UHD. Semua posisi mengacu pada panel [master](../../public/references/master-design.webp). Aset yang tersedia tetap dapat ditinjau pada ukuran lebih kecil.

| Aset | Layar | Pose atau ekspresi | Referensi | Target px | Alfa | Kendala |
|---|---|---|---|---|---|---|
| Latar lembah | Landing | Panorama bersih | Panel kiri atas | 3840 × 2160 | Tidak | Sumber 1672 × 941 diperbesar pada UHD |
| Awan, air terjun, daun depan | Landing | Terpisah dan sejajar | Panel kiri atas | 3840 × 2160 per kanvas | Ya | Menyatu pada latar, gerakan saat ini memakai masker |
| Sapaan | Landing | Dua baris asli | Panel kiri atas | 800 × 183 | Ya | Tidak ada di paket, crop master beresolusi rendah |
| Anky | Choose Your Dino | Idle tersenyum | Panel tengah atas dan DESIGN.md | 1024 × 1024 | Ya | Identitas belum terverifikasi, bayi dalam telur hanya untuk Landing |
| Frame kedipan | Landing | Rex mata tertutup | rex-poses.png | 1024 × 1175 | Ya | Potongan ekspresi tertawa perlu ditinjau saat bergerak |
| logo | Landing | settle sesuai panel kiri atas | dino-assets/assets/sheets/dino_camp_retro_game_ui_set.png | 1244 × 908 | Ya | Lebar sumber 825 px kurang untuk UHD |
| brachio | Landing | breathe sesuai panel kiri atas | dino-assets/assets/sheets/cute_dinosaur_character_sticker_sheet.png | 992 × 1213 | Ya | Lebar sumber 450 px kurang untuk UHD |
| stego | Landing | breathe sesuai panel kiri atas | dino-assets/assets/sheets/stego-poses.png | 724 × 650 | Ya | Lebar sumber 348 px kurang untuk UHD |
| ptero | Landing | glide sesuai panel kiri atas | dino-assets/assets/sheets/cute_dinosaur_character_sticker_sheet.png | 691 × 433 | Ya | Lebar sumber 537 px kurang untuk UHD |
| baby-dino | Landing | breathe sesuai panel kiri atas | dino-assets/assets/sheets/cute_dinosaur_character_sticker_sheet.png | 497 × 640 | Ya | Lebar sumber 355 px kurang untuk UHD |
| rex | Landing | breathe sesuai panel kiri atas | dino-assets/assets/sheets/cute_dinosaur_character_sticker_sheet.png | 684 × 785 | Ya | Lebar sumber 401 px kurang untuk UHD |
| trico | Landing | breathe sesuai panel kiri atas | dino-assets/assets/sheets/cute_dinosaur_character_sticker_sheet.png | 628 × 594 | Ya | Lebar sumber 465 px kurang untuk UHD |
| start | Landing | press sesuai panel kiri atas | dino-assets/assets/sheets/dino_camp_retro_game_ui_set.png | 1024 × 288 | Ya | Lebar sumber 732 px kurang untuk UHD |

## Potongan yang perlu diperiksa sebelum dipakai

Deteksi tepi menandai piksel di batas potongan. Sebagian mungkin hanya bayangan. Verifikasi bagian tubuh yang terpotong, kontaminasi sel tetangga dan kabut alfa. Target adalah ukuran minimum sekarang dengan ruang tambahan bila perlu. Koordinat dalam piksel sumber. Seluruh kandidat ini di luar Landing.

| ID dan pose | Layar atau konteks | Referensi dan crop | Target px | Alfa | Alasan |
|---|---|---|---|---|---|
| props-start | combined ui props | combined-ui-props.png [356, 77, 239, 174] | 239 × 174 | Ya | 102 piksel pada batas |
| props-join | combined ui props | combined-ui-props.png [595, 4, 229, 263] | 229 × 263 | Ya | 83 piksel pada batas |
| props-paw-tab | combined ui props | combined-ui-props.png [10, 1178, 111, 83] | 111 × 83 | Ya | 50 piksel pada batas |
| props-journal | combined ui props | combined-ui-props.png [121, 1183, 96, 77] | 96 × 77 | Ya | 95 piksel pada batas |
| props-people-tab | combined ui props | combined-ui-props.png [217, 1183, 99, 76] | 99 × 76 | Ya | 94 piksel pada batas |
| props-cup | combined ui props | combined-ui-props.png [316, 1183, 99, 76] | 99 × 76 | Ya | 96 piksel pada batas |
| props-book | combined ui props | combined-ui-props.png [415, 1183, 100, 77] | 100 × 77 | Ya | 98 piksel pada batas |
| props-plant | combined ui props | combined-ui-props.png [515, 1184, 105, 76] | 105 × 76 | Ya | 52 piksel pada batas |
| props-members | combined ui props | combined-ui-props.png [10, 1271, 108, 112] | 108 × 112 | Ya | 79 piksel pada batas |
| props-weather | combined ui props | combined-ui-props.png [118, 1274, 102, 111] | 102 × 111 | Ya | 73 piksel pada batas |
| props-seed | combined ui props | combined-ui-props.png [220, 1273, 96, 112] | 96 × 112 | Ya | 80 piksel pada batas |
| props-stats | combined ui props | combined-ui-props.png [316, 1274, 93, 112] | 93 × 112 | Ya | 141 piksel pada batas |
| props-trophy | combined ui props | combined-ui-props.png [409, 1275, 93, 111] | 93 × 111 | Ya | 161 piksel pada batas |
| props-clipboard | combined ui props | combined-ui-props.png [502, 1274, 87, 113] | 87 × 113 | Ya | 168 piksel pada batas |
| props-trend | combined ui props | combined-ui-props.png [589, 1274, 137, 113] | 137 × 113 | Ya | 84 piksel pada batas |
| expression-stego-surprised | dino camp expression character sheet | dino_camp_expression_character_sheet.png [1024, 616, 196, 160] | 196 × 160 | Ya | 16 piksel pada batas |
| expression-stego-excited | dino camp expression character sheet | dino_camp_expression_character_sheet.png [1240, 616, 185, 150] | 185 × 150 | Ya | 11 piksel pada batas |
| expression-trico-surprised | dino camp expression character sheet | dino_camp_expression_character_sheet.png [1029, 776, 182, 157] | 182 × 157 | Ya | 15 piksel pada batas |
| facilitator-stage-one | dino camp facilitator ui asset sheet | dino_camp_facilitator_ui_asset_sheet.png [1064, 11, 333, 49] | 333 × 49 | Ya | 307 piksel pada batas |
| facilitator-stage-two | dino camp facilitator ui asset sheet | dino_camp_facilitator_ui_asset_sheet.png [1059, 60, 354, 64] | 354 × 64 | Ya | 435 piksel pada batas |
| facilitator-stage-three | dino camp facilitator ui asset sheet | dino_camp_facilitator_ui_asset_sheet.png [1062, 124, 343, 64] | 343 × 64 | Ya | 52 piksel pada batas |
| facilitator-stage-four | dino camp facilitator ui asset sheet | dino_camp_facilitator_ui_asset_sheet.png [1062, 188, 344, 68] | 344 × 68 | Ya | 124 piksel pada batas |
| lobby-menu | dino camp lobby asset collection | dino_camp_lobby_asset_collection.png [9, 16, 349, 652] | 349 × 652 | Ya | 334 piksel pada batas |
| lobby-master | dino camp lobby asset collection | dino_camp_lobby_asset_collection.png [13, 668, 387, 400] | 387 × 400 | Ya | 349 piksel pada batas |
| action-brachio-stand | dino camp six row action sprite sheet | dino_camp_six_row_action_sprite_sheet.png [100, 58, 152, 189] | 152 × 189 | Ya | 0 piksel pada batas |
| action-brachio-wave | dino camp six row action sprite sheet | dino_camp_six_row_action_sprite_sheet.png [337, 59, 150, 188] | 150 × 188 | Ya | 0 piksel pada batas |
| action-brachio-sit | dino camp six row action sprite sheet | dino_camp_six_row_action_sprite_sheet.png [566, 77, 146, 169] | 146 × 169 | Ya | 0 piksel pada batas |
| action-brachio-jump | dino camp six row action sprite sheet | dino_camp_six_row_action_sprite_sheet.png [794, 56, 127, 159] | 127 × 159 | Ya | 15 piksel pada batas |
| action-brachio-walk | dino camp six row action sprite sheet | dino_camp_six_row_action_sprite_sheet.png [1001, 59, 167, 184] | 167 × 184 | Ya | 0 piksel pada batas |
| action-brachio-celebrate | dino camp six row action sprite sheet | dino_camp_six_row_action_sprite_sheet.png [1239, 58, 146, 188] | 146 × 188 | Ya | 0 piksel pada batas |
| action-rex-stand | dino camp six row action sprite sheet | dino_camp_six_row_action_sprite_sheet.png [98, 259, 163, 182] | 163 × 182 | Ya | 0 piksel pada batas |
| action-rex-wave | dino camp six row action sprite sheet | dino_camp_six_row_action_sprite_sheet.png [334, 259, 141, 182] | 141 × 182 | Ya | 0 piksel pada batas |
| action-rex-sit | dino camp six row action sprite sheet | dino_camp_six_row_action_sprite_sheet.png [560, 288, 150, 152] | 150 × 152 | Ya | 0 piksel pada batas |
| action-rex-jump | dino camp six row action sprite sheet | dino_camp_six_row_action_sprite_sheet.png [791, 253, 130, 149] | 130 × 149 | Ya | 0 piksel pada batas |
| action-rex-walk | dino camp six row action sprite sheet | dino_camp_six_row_action_sprite_sheet.png [993, 267, 172, 172] | 172 × 172 | Ya | 0 piksel pada batas |
| action-rex-celebrate | dino camp six row action sprite sheet | dino_camp_six_row_action_sprite_sheet.png [1237, 257, 138, 184] | 138 × 184 | Ya | 0 piksel pada batas |
| action-baby-dino-stand | dino camp six row action sprite sheet | dino_camp_six_row_action_sprite_sheet.png [113, 453, 128, 159] | 128 × 159 | Ya | 73 piksel pada batas |
| action-baby-dino-wave | dino camp six row action sprite sheet | dino_camp_six_row_action_sprite_sheet.png [349, 452, 129, 160] | 129 × 160 | Ya | 68 piksel pada batas |
| action-baby-dino-sit | dino camp six row action sprite sheet | dino_camp_six_row_action_sprite_sheet.png [573, 463, 133, 149] | 133 × 149 | Ya | 86 piksel pada batas |
| action-baby-dino-jump | dino camp six row action sprite sheet | dino_camp_six_row_action_sprite_sheet.png [799, 444, 116, 144] | 116 × 144 | Ya | 44 piksel pada batas |
| action-baby-dino-walk | dino camp six row action sprite sheet | dino_camp_six_row_action_sprite_sheet.png [1010, 452, 134, 160] | 134 × 160 | Ya | 70 piksel pada batas |
| action-baby-dino-celebrate | dino camp six row action sprite sheet | dino_camp_six_row_action_sprite_sheet.png [1250, 451, 136, 161] | 136 × 161 | Ya | 71 piksel pada batas |
| action-stego-stand | dino camp six row action sprite sheet | dino_camp_six_row_action_sprite_sheet.png [75, 620, 181, 147] | 181 × 147 | Ya | 0 piksel pada batas |
| action-stego-wave | dino camp six row action sprite sheet | dino_camp_six_row_action_sprite_sheet.png [318, 621, 175, 149] | 175 × 149 | Ya | 0 piksel pada batas |
| action-stego-sit | dino camp six row action sprite sheet | dino_camp_six_row_action_sprite_sheet.png [558, 620, 146, 152] | 146 × 152 | Ya | 0 piksel pada batas |
| action-stego-jump | dino camp six row action sprite sheet | dino_camp_six_row_action_sprite_sheet.png [767, 612, 166, 121] | 166 × 121 | Ya | 17 piksel pada batas |
| action-stego-walk | dino camp six row action sprite sheet | dino_camp_six_row_action_sprite_sheet.png [981, 634, 196, 134] | 196 × 134 | Ya | 0 piksel pada batas |
| action-stego-celebrate | dino camp six row action sprite sheet | dino_camp_six_row_action_sprite_sheet.png [1222, 620, 170, 148] | 170 × 148 | Ya | 0 piksel pada batas |
| action-trico-stand | dino camp six row action sprite sheet | dino_camp_six_row_action_sprite_sheet.png [90, 780, 157, 152] | 157 × 152 | Ya | 64 piksel pada batas |
| action-trico-wave | dino camp six row action sprite sheet | dino_camp_six_row_action_sprite_sheet.png [321, 780, 171, 152] | 171 × 152 | Ya | 58 piksel pada batas |
| action-trico-sit | dino camp six row action sprite sheet | dino_camp_six_row_action_sprite_sheet.png [559, 783, 143, 148] | 143 × 148 | Ya | 0 piksel pada batas |
| action-trico-jump | dino camp six row action sprite sheet | dino_camp_six_row_action_sprite_sheet.png [768, 780, 142, 124] | 142 × 124 | Ya | 75 piksel pada batas |
| action-trico-walk | dino camp six row action sprite sheet | dino_camp_six_row_action_sprite_sheet.png [982, 780, 181, 150] | 181 × 150 | Ya | 21 piksel pada batas |
| action-trico-celebrate | dino camp six row action sprite sheet | dino_camp_six_row_action_sprite_sheet.png [1240, 780, 163, 157] | 163 × 157 | Ya | 49 piksel pada batas |
| action-ptero-stand | dino camp six row action sprite sheet | dino_camp_six_row_action_sprite_sheet.png [79, 948, 187, 125] | 187 × 125 | Ya | 0 piksel pada batas |
| action-ptero-wave | dino camp six row action sprite sheet | dino_camp_six_row_action_sprite_sheet.png [306, 948, 167, 118] | 167 × 118 | Ya | 0 piksel pada batas |
| action-ptero-sit | dino camp six row action sprite sheet | dino_camp_six_row_action_sprite_sheet.png [556, 964, 155, 108] | 155 × 108 | Ya | 0 piksel pada batas |
| action-ptero-jump | dino camp six row action sprite sheet | dino_camp_six_row_action_sprite_sheet.png [752, 940, 185, 91] | 185 × 91 | Ya | 64 piksel pada batas |
| action-ptero-walk | dino camp six row action sprite sheet | dino_camp_six_row_action_sprite_sheet.png [1000, 955, 154, 116] | 154 × 116 | Ya | 0 piksel pada batas |
| action-ptero-celebrate | dino camp six row action sprite sheet | dino_camp_six_row_action_sprite_sheet.png [1208, 947, 210, 119] | 210 × 119 | Ya | 5 piksel pada batas |
| action-label-stand | dino camp six row action sprite sheet | dino_camp_six_row_action_sprite_sheet.png [102, 7, 175, 45] | 175 × 45 | Ya | 0 piksel pada batas |
| action-label-wave | dino camp six row action sprite sheet | dino_camp_six_row_action_sprite_sheet.png [347, 7, 152, 45] | 152 × 45 | Ya | 0 piksel pada batas |
| action-label-sit | dino camp six row action sprite sheet | dino_camp_six_row_action_sprite_sheet.png [576, 8, 144, 44] | 144 × 44 | Ya | 0 piksel pada batas |
| action-label-jump | dino camp six row action sprite sheet | dino_camp_six_row_action_sprite_sheet.png [781, 7, 174, 45] | 174 × 45 | Ya | 0 piksel pada batas |
| action-label-walk | dino camp six row action sprite sheet | dino_camp_six_row_action_sprite_sheet.png [1014, 8, 150, 44] | 150 × 44 | Ya | 0 piksel pada batas |
| action-label-celebrate | dino camp six row action sprite sheet | dino_camp_six_row_action_sprite_sheet.png [1210, 7, 216, 45] | 216 × 45 | Ya | 0 piksel pada batas |
| navigation-ui-pages | dino camp ui asset collection | dino_camp_ui_asset_collection.png [149, 656, 291, 70] | 291 × 70 | Ya | 66 piksel pada batas |
| wisdom-river-wisdom | dino camp wisdom and river assets | dino_camp_wisdom_and_river_assets.png [44, 8, 631, 124] | 631 × 124 | Ya | 9 piksel pada batas |
| wisdom-river-river | dino camp wisdom and river assets | dino_camp_wisdom_and_river_assets.png [771, 8, 645, 124] | 645 × 124 | Ya | 8 piksel pada batas |
| wisdom-river-tree | dino camp wisdom and river assets | dino_camp_wisdom_and_river_assets.png [0, 132, 420, 412] | 420 × 412 | Ya | 179 piksel pada batas |
| wisdom-river-knowledge | dino camp wisdom and river assets | dino_camp_wisdom_and_river_assets.png [416, 136, 160, 268] | 160 × 268 | Ya | 166 piksel pada batas |
| wisdom-river-learning | dino camp wisdom and river assets | dino_camp_wisdom_and_river_assets.png [576, 136, 152, 268] | 152 × 268 | Ya | 341 piksel pada batas |
| wisdom-river-growth | dino camp wisdom and river assets | dino_camp_wisdom_and_river_assets.png [728, 136, 164, 268] | 164 × 268 | Ya | 175 piksel pada batas |
| wisdom-river-keep | dino camp wisdom and river assets | dino_camp_wisdom_and_river_assets.png [892, 136, 184, 268] | 184 × 268 | Ya | 158 piksel pada batas |
| wisdom-river-leave | dino camp wisdom and river assets | dino_camp_wisdom_and_river_assets.png [1076, 136, 176, 268] | 176 × 268 | Ya | 146 piksel pada batas |
| wisdom-river-pot | dino camp wisdom and river assets | dino_camp_wisdom_and_river_assets.png [420, 404, 220, 232] | 220 × 232 | Ya | 7 piksel pada batas |
| wisdom-river-watering-can | dino camp wisdom and river assets | dino_camp_wisdom_and_river_assets.png [640, 404, 232, 232] | 232 × 232 | Ya | 14 piksel pada batas |
| wisdom-river-basket | dino camp wisdom and river assets | dino_camp_wisdom_and_river_assets.png [872, 404, 304, 232] | 304 × 232 | Ya | 69 piksel pada batas |
| wisdom-river-bridge | dino camp wisdom and river assets | dino_camp_wisdom_and_river_assets.png [712, 636, 617, 268] | 617 × 268 | Ya | 32 piksel pada batas |
| journal-journal | our 2026 journal asset sheet | our_2026_journal_asset_sheet.png [29, 0, 620, 568] | 620 × 568 | Ya | 21 piksel pada batas |
| journal-overview | our 2026 journal asset sheet | our_2026_journal_asset_sheet.png [674, 31, 190, 77] | 190 × 77 | Ya | 132 piksel pada batas |
| journal-issues | our 2026 journal asset sheet | our_2026_journal_asset_sheet.png [864, 29, 180, 79] | 180 × 79 | Ya | 132 piksel pada batas |
| journal-knowledge | our 2026 journal asset sheet | our_2026_journal_asset_sheet.png [675, 108, 189, 72] | 189 × 72 | Ya | 138 piksel pada batas |
| journal-evaluation | our 2026 journal asset sheet | our_2026_journal_asset_sheet.png [864, 108, 180, 72] | 180 × 72 | Ya | 138 piksel pada batas |
| journal-campfire | our 2026 journal asset sheet | our_2026_journal_asset_sheet.png [288, 568, 316, 168] | 316 × 168 | Ya | 77 piksel pada batas |
| journal-group | our 2026 journal asset sheet | our_2026_journal_asset_sheet.png [17, 736, 1414, 339] | 1414 × 339 | Ya | 214 piksel pada batas |

## Setelah persetujuan Landing

Native 4K bersifat opsional pada rilis ini. Panel Choose Your Dino dan enam pose pada paket lokal menampilkan Baby Dino dalam cangkang. Belum ada sumber terverifikasi untuk Anky. Jangan melabeli ulang artwork tersebut sebagai Anky. [Inspeksi 86 potongan](visual-review/journey/quarantined.png) mencakup frame aksi dengan sisa warna dan bagian yang menyentuh batas. Registry mengecualikan semua potongan tersebut. Pemisahan alfa berbasis komponen yang sudah dilakukan tidak menghasilkan siklus jalan berurutan yang terverifikasi.

| Aset | Layar | Pose | Referensi | Target px | Alfa | Kendala |
|---|---|---|---|---|---|---|
| Siklus jalan enam karakter | Lobby, Map, River | Langkah berurutan | Sheet aksi lokal dan Choose Your Dino | 512 × 512 per frame | Ya | Potongan saling bersentuhan dan pose terpisah. Saat ini memakai translasi serta gerak vertikal Motion. |
| Duduk/penutupan seragam | Campfire | Duduk dan melambai | Panel kanan bawah dan pose masing-masing karakter | 512 × 512 | Ya | Beberapa karakter tidak memiliki pose duduk terpisah. Pakai pose utama karakter yang sama bila perlu. |
| Efek cuaca per lapisan | Arrival | Enam suasana | Panel kiri bawah | 1672 × 941 | Ya | Sumber berupa ikon cuaca dan latar gabungan. Saat ini perubahan warna lokal, ekspresi, ikon dan bunyi. |

## Phase J · Volcano Valley

Reviewed source inventory and runtime sheets including combined props, facilitator controls, Volcano and Cave. Existing artwork supplies all ten distinct choices. The following exact illustrations remain unavailable as clean independent icons. Target is a transparent PNG at least 168 × 168 px per icon, centered and static. See the [master lower middle panel](../../public/references/master-design.webp) and the referenced local manifest IDs.

| Screen and icon | Local reference used | Remaining difference |
|---|---|---|
| Volcano Valley · Requirement | cave-letter | Sealed letter instead of a rolled scroll |
| Volcano Valley · Deadline | volcano-deadline | Calendar and clock isolated by a display crop. No standalone hourglass |
| Volcano Valley · Technical | props-gear | Gear on a round badge rather than carved into stone |
| Volcano Valley · Others | props-q | Q on a stone tile rather than punctuation |
| Volcano Valley · Testing Process | props-checked | Single check tile rather than a list |

Weather icons use a view of the upper portion of arrival artwork. Check icon boundaries on actual devices. No artwork was generated or changed.
