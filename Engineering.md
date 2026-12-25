# Ronda Malam: Panduan Teknis

> File ini **identik** di root `ronda_malam_fe` dan `ronda_malam_be`. Setiap perubahan dilakukan di kedua salinan.

## 1. Deskripsi Aplikasi
Gim aksi 3D pemburu hantu untuk anak-anak, berlatar rumah tua Indonesia. Seramnya ringan: tanpa darah, hantunya lucu, dan yang kalah berubah menjadi asap. Bahasa Indonesia dan Inggris. APK Android dan web, layar mendatar. ID paket `com.rondamalam.app`.

## 2. Alur Penggunaan
Satu role, pemain tamu tanpa login.
1. Menu: pilih bahasa, nyalakan atau matikan suara, mulai ronda.
2. Ronda: goyang 8 perabot, usir pocong, lalu kuntilanak muncul.
3. Kuntilanak yang melayang hampir kebal. Sapu Sukma menjatuhkannya sekitar 3,6 detik.
4. Layar akhir: ronda lagi atau ke menu. Koin ditambahkan ke simpanan.

## 3. Data Flow
Flutter ke ruangan 3D: `setup {strings, sound}`, `start`, `menu`, `pause {on}`.
Ruangan 3D ke Flutter: `ready`, `end {won, coins}`, `home`, `fps {fps, quality}`, `error {message, stack}`.
Perintah yang dikirim sebelum `ready` antre berurutan di `SceneController`. Tombol mulai baru aktif setelah `ready`. Bila ruangan gagal dibuka atau belum siap dalam 20 detik, menu menawarkan "Coba lagi".

## 4. Arsitektur
| Bagian | Lokasi | Tugas |
|---|---|---|
| Aturan main | `assets/scene/js/rules.js` | Gerak, serangan, hantu. Tanpa DOM, suara, atau gambar, jadi bisa dites dengan Node |
| Gambar | `assets/scene/js/view.js`, `models.js` | Three.js r170, model sementara dari kode |
| Suara | `assets/scene/js/sound.js` | Efek lewat Web Audio, musik lewat elemen audio |
| Perekat | `assets/scene/js/main.js` | HUD, kendali, jembatan pesan |
| Jembatan | `lib/features/patrol/` | Android: WebView + server `127.0.0.1`. Web: iframe seasal + `postMessage` |
| Menu | `lib/features/menu/` | Tampil di atas ruangan yang tetap termuat |
| Simpanan | `lib/core/services/player_store.dart` | JSON berversi di `shared_preferences`. Simpanan rusak disalin ke `player_damaged` |
| Teks | `lib/l10n/app_id.arb`, `app_en.arb` | Satu-satunya sumber teks, termasuk teks di dalam ruangan 3D |

- Kualitas gambar turun sendiri bila di bawah 28 fps selama dua jendela ukur (4 detik). Tingkatnya ada di `QUALITY`, `view.js`.
- Kamera menggeser gambar ke atas bila tokoh akan tertutup tuas atau tombol (`clearControls`, `view.js`).
- Angka keseimbangan ada di `TUNING`, `rules.js`.
- **BE:** belum ada kode. Rencana fase 3: AWS CDK, HTTP API, satu Lambda, satu tabel DynamoDB, region `ap-southeast-3`.

## 5. Instalasi Tools & Prerequisite
Flutter 3.47.1, JDK 21, Android SDK, Node 24, Google Chrome (untuk uji ruangan).

## 6. Environment & Konfigurasi
| Env | Cloud | Hosting |
|---|---|---|
| stg | Belum ada (fase 3) | Belum ada |
| prd | Belum ada (fase 4) | Belum ada |

Fase 0 sampai 2 berjalan tanpa server.

## 7. Build & Deploy
- APK uji: `scripts/build_apk.sh debug`
- APK rilis: `scripts/build_apk.sh release`. Gagal bila `android/key.properties` tidak ada.
- ⚠️ Belum ada: skrip deploy web.

## 8. Branching, Versi & Alur Kerja
- `main` untuk integrasi, `master` cermin `main` dan disamakan pada hari yang sama. Tidak ada commit langsung ke keduanya setelah commit awal.
- Branch kerja `feat/`, `fix/`, `chore/`, `docs/`. Uji dulu, commit setelah ACC, lalu PR ke `main`.
- Versi FE ada di `pubspec.yaml` dan `lib/core/widgets/app_versions.dart` (dijaga tes).
- Semua teks pemain lewat humanizer. Tidak ada atribusi AI di commit dan PR.
- Repo ini publik: jangan menulis surel, rahasia, atau data pribadi di kode, dokumen, dan log.
- Ayat, doa, dan simbol agama tidak dijadikan senjata atau hiasan gim.

## 9. Testing
| Perintah | Yang diuji |
|---|---|
| `flutter analyze` | Lint |
| `flutter test` | Kunci ID dan EN sama, teks ruangan lengkap, simpanan, ruangan gagal dibuka, menu di 4 ukuran layar × 2 skala huruf × 2 bahasa |
| `node --test tools/scene_test/rules.test.mjs` | Aturan main |
| `node --test tools/scene_test/sound.test.mjs` | Musik tetap berjalan setelah satu unduhan gagal |
| `node tools/scene_test/browser_check.mjs <folder>` | Tokoh tidak tertutup tombol di 3 ukuran layar, lalu satu ronda penuh di Chrome. Menyimpan tangkapan layar |

## 9a. Monitoring & Logging
- Semua log lewat `AppLogger` (`lib/core/services/logger.dart`). Galat ditangkap dari `FlutterError.onError`, `PlatformDispatcher.onError`, `runZonedGuarded`, dan ruangan 3D (`error`).
- ⚠️ Belum ada layanan galat jarak jauh. `AppLogger.sink` adalah titik sambungnya.

## 10. Tabel Bug
| # | Tanggal | Versi | Bug | Perbaikan |
|---|---|---|---|---|

## 11. Tabel Versi
| Versi FE | Versi BE | Tanggal | Isi |
|---|---|---|---|
| 0.0.1+1 | belum ada kode | 2026-12-25 | Fase 0: kerangka Flutter, ruangan 3D sementara, dua bahasa, audio. ACC Kay 2026-12-25 |

## 12. Log Operasional
| Tanggal | Aksi | Env | Repo · versi · commit | Hasil | Task Ruflo |
|---|---|---|---|---|---|
| 2026-12-25 | Commit, push, dan PR `chore/fondasi` ke `main` | GitHub | FE 0.0.1+1 · f138afa, BE dokumen saja | Menunggu merge Kay | task-1798202849865-vi36qk |
| 2026-12-25 | Pasang APK debug hasil tinjauan kode | HP Kay | FE 0.0.1+1 · f138afa | OK, 55-56 fps | task-1798202849865-vi36qk |
| 2026-12-25 | `code-review high`: 10 temuan (4 penting) | lokal | FE 0.0.1+1 · working tree di atas 776a8ec | OK, semua diperbaiki sebelum commit | task-1798202849865-vi36qk |
| 2026-12-25 | ACC Kay untuk fase 0 | HP Kay | FE 0.0.1+1 · working tree di atas 776a8ec | ACC, 53-61 fps di POCO 21121210G | task-1798202849865-vi36qk |
| 2026-12-25 | Pasang APK debug dengan perbaikan kamera | HP Kay | FE 0.0.1+1 · working tree di atas 776a8ec | OK. Percobaan build pertama gagal karena disk F: melaporkan galat perangkat keras | task-1798202849865-vi36qk |
| 2026-12-25 | Pasang APK debug lewat Wi-Fi | HP Kay | FE 0.0.1+1 · working tree di atas 776a8ec | OK setelah kirim ulang: 43 dari 2.676 blok rusak di jaringan. Tokoh tertutup tombol di pojok kanan bawah | task-1798202849865-vi36qk |
| 2026-12-25 | Build APK debug | lokal | FE 0.0.1+1 · working tree di atas 776a8ec | OK, belum dipasang karena HP tidak terhubung | task-1798202849865-vi36qk |
| 2026-12-25 | Membuat 19 audio di ElevenLabs (16 efek, 3 musik) | lokal | FE 0.0.1+1 · working tree | OK, 2.972 kredit dari jatah gratis | task-1798202852649-xzwnkf |
| 2026-12-25 | Membuat repo GitHub publik `ronda_malam_fe` dan `ronda_malam_be` | GitHub | belum ada versi | OK | task-1798202849865-vi36qk |

## 13. Keputusan yang Sengaja Ditunda & Catatan Operasional
- Layanan galat jarak jauh ditunda sampai fase 3. Pemainnya anak-anak, jadi data yang dikirim harus diputuskan dulu.
- Skill `senior software developer` tidak terpasang, jadi arsitektur ini belum melewatinya.
- `door.mp3` dan `grumble.mp3` sudah dibuat tetapi baru dipakai di fase 2.
- Ikon APK dan web masih bawaan Flutter. Diganti bersama gambar fase 1.
- Lisensi pemakaian audio ElevenLabs untuk paket akun ini perlu dicek sebelum rilis.
