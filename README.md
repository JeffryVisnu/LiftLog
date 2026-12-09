# LiftLog

Aplikasi Android untuk mencatat latihan beban pribadi. Dibuat dengan React Native + Expo (TypeScript). Semua data tersimpan di ponsel (SQLite), tanpa server dan tanpa login.

Spesifikasi desain, token, komponen, layar dan data contoh ada di [docs/DESIGN.md](docs/DESIGN.md). Dokumen itu adalah sumber kebenaran.

## Fitur

- **Beranda**: jadwal minggu ini, kartu latihan hari ini dengan tombol Mulai Latihan, ringkasan minggu ini, PR terbaru.
- **Sesi Latihan**: set terisi dari sesi lalu, satu tap untuk centang, `+ Set` menyalin set terakhir, chip `Each`, timer istirahat opsional, layar tetap menyala. Sesi berjalan tersimpan walau aplikasi tertutup.
- **Recap Sesi**: peta otot, statistik, PR baru dan rincian set per kelompok otot.
- **Riwayat**: sesi per bulan dengan detail set.
- **Analisis**: progres beban, volume per minggu, porsi kelompok otot, konsistensi, daftar PR.
- **Template**: kelola split latihan, urutkan dengan drag, hapus dengan Urungkan.
- **Pengaturan**: jadwal hari latihan, pengingat notifikasi, timer istirahat otomatis, ekspor CSV/JSON.

Saat pertama kali dibuka, aplikasi mengisi data contoh dari DESIGN.md (3 template dan riwayat 8 minggu) supaya semua layar langsung berisi.

## Yang dibutuhkan

- Node.js 20 atau lebih baru (dikembangkan dengan Node 22)
- Akun Expo (gratis) untuk build APK di cloud: https://expo.dev/signup
- Untuk mencoba di ponsel saat pengembangan: aplikasi **Expo Go** tidak cukup karena proyek memakai modul native; pakai development build atau langsung APK preview di bawah.

## Menjalankan saat pengembangan

```bash
npm install
npm test            # unit test perhitungan volume, Est. 1RM, PR, analisis dan seed
npm run typecheck   # pemeriksaan TypeScript
npx expo start      # server Metro
```

Untuk menjalankan di emulator atau ponsel Android yang tersambung USB (butuh Android Studio dan JDK 17):

```bash
npx expo run:android
```

## Build APK (EAS, profil preview)

Profil `preview` di `eas.json` menghasilkan file **.apk** yang bisa langsung dipasang di ponsel.

```bash
# 1. Login ke akun Expo (sekali saja)
npx eas-cli login

# 2. Hubungkan proyek ke akun Expo (sekali saja, menambah projectId ke app.json)
npx eas-cli init

# 3. Build APK di server Expo
npx eas-cli build --platform android --profile preview
```

Saat pertama kali build, EAS akan menawarkan membuat keystore Android. Pilih **Yes**; keystore disimpan di akun Expo Anda dan dipakai lagi untuk build berikutnya (penting supaya update bisa dipasang di atas versi lama).

Setelah selesai (biasanya 10 sampai 20 menit), EAS menampilkan tautan dan kode QR. Buka tautan itu di ponsel, unduh `.apk`, lalu pasang. Android akan meminta izin "Instal aplikasi tak dikenal" untuk browser atau file manager yang dipakai.

Status dan riwayat build juga bisa dilihat di https://expo.dev, menu Builds.

## Struktur proyek

```
docs/DESIGN.md          Spesifikasi desain (sumber kebenaran)
src/theme/theme.ts      Token warna, spasi, radius, tipografi, bayangan
src/app/                Layar (Expo Router)
  (tabs)/               Beranda, Riwayat, Analisis, Template
  sesi.tsx              Sesi Latihan
  recap/[id].tsx        Recap Sesi
  pengaturan.tsx        Pengaturan
src/components/         Komponen dari DESIGN.md (Button, SetRow, ExerciseCard, grafik, dll.)
src/features/template/  Lembar edit dan pencarian gerakan
src/db/                 Skema SQLite, seed data contoh, query
src/store/              Zustand: sesi berjalan (dipersist), snackbar
src/lib/                Perhitungan (volume, Est. 1RM, PR, analisis), format angka Indonesia
```

## Aturan perhitungan

- **Volume** = beban × reps; bila `Each` menyala dikali 2. Gerakan durasi (Plank) tidak dihitung ke volume. Hanya set yang dicentang yang disimpan.
- **Est. 1RM** (Epley) = beban × (1 + reps / 30).
- **PR**: set dengan beban lebih tinggi pada reps yang sama atau lebih, atau Est. 1RM lebih tinggi dari semua sesi sebelumnya. Satu PR per gerakan per sesi (set terbaik). Sesi pertama sebuah gerakan hanya menjadi acuan, bukan PR.

## Data

- Database: `liftlog.db` (expo-sqlite) dengan tabel `templates`, `template_exercises`, `sessions`, `session_sets`, `settings`.
- Sesi yang sedang berjalan disimpan di AsyncStorage sampai Selesai atau diakhiri.
- Data hanya ada di ponsel. Pakai **Pengaturan > Ekspor data** untuk cadangan (CSV satu baris per set, JSON berisi semua tabel).
- Menghapus aplikasi menghapus semua data.

## Keterbatasan versi ini

- Satuan lb bisa dipilih di Pengaturan, tetapi semua angka masih ditampilkan dan dicatat dalam kg.
- Belum ada impor data dari file ekspor.
- Ikon aplikasi masih ikon bawaan Expo (`assets/`).
