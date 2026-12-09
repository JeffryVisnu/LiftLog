# LiftLog: Spesifikasi Desain (untuk Claude Project)

Dokumen ini adalah sumber kebenaran desain aplikasi **LiftLog**, aplikasi Android (React Native) untuk tracking latihan beban pribadi. Saat membantu membangun, memperbaiki, atau meninjau LiftLog:

- Ikuti token, aturan, dan alur di bawah; jangan menulis warna hex atau ukuran di luar token.
- Antarmuka berbahasa Indonesia; nama gerakan tetap bahasa Inggris.
- Prinsip utama: sangat mudah dipakai di gym, satu tangan, tombol besar, sedikit tap.
- Gunakan data contoh di bagian akhir untuk semua contoh layar dan tes.

---

LiftLog adalah aplikasi Android (React Native) untuk mencatat latihan beban pribadi. Dipakai di gym, berdiri, satu tangan, sering dengan tangan berkeringat. Setiap keputusan desain dinilai dengan satu pertanyaan: apakah ini mengurangi jumlah tap atau membuat angka lebih mudah dibaca dari jarak lengan?

## Prinsip

- **Satu tangan, ibu jari.** Aksi utama berada di separuh bawah layar. Tombol utama `Mulai Latihan` dan `Selesai` setinggi `tap-primary` (72px) dan selebar layar.
- **Target sentuh minimal `tap-min` (48px)**, field dan centang `tap-comfort` (56px). Jarak antar target interaktif minimal `space-2`.
- **Sedikit tap.** Setiap field set sudah terisi dari sesi lalu; kasus umum (mengulang beban yang sama) hanya satu tap: centang. `+ Set` menyalin set terakhir.
- **Tanpa dialog.** Aksi hapus langsung terjadi dan bisa dibatalkan lewat `Snackbar` (Urungkan). Dialog konfirmasi hanya untuk dua hal yang tidak bisa diurungkan: mengakhiri sesi tanpa menyimpan dan menyelesaikan sesi dengan set belum dicentang.
- **Angka adalah isi layar.** Beban dan reps memakai `num-lg` (32px) atau lebih besar, font `display`, selalu tabular. Teks penjelas kecil dan abu-abu.
- **Fitur tambahan disembunyikan.** Timer istirahat tidak tampil sampai diminta lewat ikon timer. Satu layar, satu aksi utama.
- **Gelap saja.** Tidak ada tema terang. Semua warna berasal dari `tokens.json`.

## Warna

- Latar layar `bg`; kartu dan panel `card`; elemen yang sedang aktif atau terangkat `card-raised`.
- `primary` (sky blue) untuk tombol utama, progres, item aktif dan border fokus. Fill lembut `primary-muted` untuk state terpilih (chip, segmen, field set selesai).
- `accent` (hot pink) **hanya** untuk PR baru dan highlight penting: titik PR di grafik, bar volume tertinggi, ikon trofi. Jangan dipakai untuk tombol, tautan atau dekorasi. Teks kecil bernuansa pink memakai `accent-text`, bukan `accent`.
- Teks: `text` (putih) untuk isi dan angka, `text-muted` untuk keterangan. `text-subtle` hanya di atas `bg` dan `card`.
- Label di atas fill `primary` memakai `on-primary` dan harus bold 18px ke atas (kontras 3.7:1, lolos untuk teks besar). Tombol `primary` tidak pernah memakai ukuran `small`. Untuk teks yang lebih kecil di atas biru, ganti ke state `primary-muted` dengan teks `text`.
- Grafik memakai `chart-1` sampai `chart-6`. Warna kelompok otot tetap: Kaki `chart-1`, Dada `chart-2`, Punggung `chart-3`, Bahu `chart-4`, Lengan `chart-5`, Core `chart-6`. Setiap warna selalu disertai label teks; jangan membedakan data hanya dengan warna.
- Titik data tertinggi dan terendah di grafik wajib diberi label nilai dan nama datanya (misalnya "Tertinggi 28,9k" atau "PR 17,5 kg").

## Tipografi

- Angka (`num-hero`, `num-xl`, `num-lg`, `num-md`) memakai Montserrat bobot 700 sampai 800 dengan `font-variant-numeric: tabular-nums`: tegas dan mudah dibaca besar. Teks lain juga Montserrat (`sans`, bobot 400 sampai 700); `display` dan `sans` sama-sama Montserrat.
- Judul layar `title-xl`, nama sesi `title-lg`, nama gerakan `title-md`. Isi `body` atau `body-lg`. Label kecil huruf kapital `label`. Satuan dan sumbu grafik `caption` (12px, ukuran terkecil yang diizinkan).
- Nama gerakan tetap bahasa Inggris dan tidak diterjemahkan ("Incline DB Press", "Face Pull"). Antarmuka bahasa Indonesia.

## Bentuk dan jarak

- Margin layar kiri-kanan `space-4`; jarak antar bagian `space-5`; padding kartu `space-4`.
- Kartu dan panel `radius-lg`; field dan tombol centang `radius-md`; tombol utama `radius-xl`; chip, lencana dan toggle `radius-pill`.
- Tidak ada garis tepi pada kartu. Pemisahan dibuat dengan warna `card` di atas `bg`. Border `line-strong` hanya pada kontrol (field, centang, chip, tombol sekunder).
- Bayangan: `shadow-sheet` untuk dock bawah, `shadow-lift` untuk item yang di-drag, `glow-primary` hanya untuk satu tombol utama per layar.
- Fokus: cincin putih 3px dengan offset 2px pada semua kontrol (kontras tinggi di atas `bg`, `card`, `primary`).

## Isi dan bahasa

- Bahasa Indonesia santai, kalimat pendek, kata kerja di depan: "Mulai Latihan", "Tambah Gerakan", "Ekspor Data". Tidak ada tanda seru, tidak ada emoji.
- Format angka Indonesia: koma desimal, titik ribuan ("37,5 kg", "6.420 kg"). Input menerima titik dan koma.
- Hari disingkat tiga huruf: Sen, Sel, Rab, Kam, Jum, Sab, Min. Tanggal "7 Des". Durasi "62 mnt".
- Beban dengan opsi per tangan ditulis "15 kg each" di data dan daftar; di dalam sesi, chip `Each` menyalakannya per gerakan. Gerakan mesin dan cable tidak punya chip `Each`.
- Satuan ditulis di kepala kolom (Kg, Kg/tangan, Reps, Detik), bukan di dalam field. Gerakan berdurasi (Plank, Side Plank) dicatat dalam detik.
- Hitungan volume: beban × reps; bila `Each` menyala, dikali 2. Estimasi 1RM memakai rumus Epley: beban × (1 + reps / 30). Tampilkan sebagai "Est. 1RM".

## Ikon

Satu set ikon garis (stroke 2px, ujung bulat, grid 24px) dari komponen `Icon`, mewarisi `currentColor`. Tidak ada emoji. Ukuran 24px di nav dan tombol, 28px di tombol centang, 20px di chip. Ikon yang membawa makna (centang, trofi, hapus) selalu berpasangan dengan teks atau `aria-label`.

## Komponen

- **Aksi**: `Button` (primary, secondary, ghost, danger; ukuran md dan lg).
- **Kontrol**: `Chip`, `SegmentedControl`, `Toggle`.
- **Pencatatan**: `SetRow`, `ExerciseCard`, `RestTimer`.
- **Ringkasan**: `StatTile`, `PRBadge`, `WeekStrip`, `MuscleMap`.
- **Daftar**: `SessionItem`, `TemplateRow`, `SettingRow`, `RecapTable`, `Snackbar`.
- **Navigasi**: `BottomNav` (Beranda, Riwayat, Analisis, Template).
- **Grafik**: `Panel`, `ChartLegend`, `LineChart`, `BarChart`, `HBarList`, `ConsistencyGrid`.
- **Layar**: tujuh contoh layar penuh di grup Layar; spesifikasi alur ada di bagian Layar dan Alur.

## Implementasi React Native

- Ubah token menjadi satu objek `theme` (warna, spasi, radius). Jangan menulis hex langsung di komponen.
- Gunakan `Pressable` dengan `hitSlop` bila target visual lebih kecil dari 48px. Beri `android_ripple` berwarna `primary-muted`.
- Field beban dan reps: `TextInput` dengan `keyboardType="decimal-pad"` (reps `number-pad`), `selectTextOnFocus`, dan `inputMode="decimal"`. Bungkus layar sesi dengan `KeyboardAvoidingView` agar dock `Selesai` tidak tertutup.
- Layar sesi menyalakan `expo-keep-awake`; centang set memicu haptic ringan (`expo-haptics`).
- Urutan gerakan di Template: `react-native-draggable-flatlist`, handle di kiri. Grafik: `react-native-svg` dengan geometri yang sama seperti `LineChart` dan `BarChart` di sini.
- Font: muat Montserrat lewat `@expo-google-fonts/montserrat` (bobot 400, 500, 600, 700, 800).
- Pengingat: `expo-notifications` dengan jadwal sesuai hari latihan di Pengaturan.

---

# Token

## Warna (tema gelap saja)

| Token             | Nilai     | Penggunaan                                                                                                                                                                                |
| ----------------- | --------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `bg`              | `#0e1116` | Latar semua layar. Teks `text`, `text-muted`, `text-subtle`, `primary` dan `accent-text` terbaca di atasnya (min 4.5:1).                                                                  |
| `card`            | `#171b22` | Kartu, panel, bottom nav. Teks `text`, `text-muted`, `text-subtle`, `primary`, `accent-text` terbaca di atasnya.                                                                          |
| `card-raised`     | `#1f252e` | Baris set aktif, tombol sekunder, item yang sedang di-drag. Hanya `text`, `text-muted`, `accent-text` yang aman di atasnya; jangan pakai `text-subtle` atau `primary` sebagai teks kecil. |
| `line`            | `#262c36` | Garis pemisah dekoratif dan border atas bottom nav. Bukan penanda kontrol (kontras rendah).                                                                                               |
| `line-strong`     | `#5f6978` | Border input, tombol centang, chip, tombol sekunder. 3:1 di atas `card` dan 3.4:1 di atas `bg`.                                                                                           |
| `text`            | `#ffffff` | Teks utama dan angka beban pada `bg`, `card`, `card-raised`, `primary-muted`.                                                                                                             |
| `text-muted`      | `#a3acb9` | Teks sekunder (label, acuan sesi lalu, keterangan) pada `bg`, `card`, `card-raised`, `primary-muted`. 7.5:1 di atas `card`.                                                               |
| `text-subtle`     | `#7c8696` | Hint, nilai yang belum dikonfirmasi, ikon centang kosong. Hanya pada `bg` dan `card` (4.7:1); tidak pada `card-raised`.                                                                   |
| `primary`         | `#028ec5` | Sky blue. Tombol utama, progres, item aktif, border fokus. Sebagai teks hanya pada `bg` (5.1:1) dan `card` (4.7:1). Label di atas fill ini wajib `on-primary` bold 20px ke atas.          |
| `primary-pressed` | `#0277a6` | Fill tombol utama saat ditekan.                                                                                                                                                           |
| `primary-muted`   | `#0a3347` | Fill lembut untuk state terpilih: chip aktif, segmen aktif, field set selesai, pil nav aktif. Teks `text` 13:1 di atasnya.                                                                |
| `on-primary`      | `#ffffff` | Label dan ikon di atas fill `primary`. Rasio 3.7:1: hanya untuk teks bold 18px ke atas dan ikon 24px ke atas.                                                                             |
| `primary-ink`     | `#016a94` | Teks aksi biru di atas permukaan terang `text` (tombol Urungkan di Snackbar), 5.9:1.                                                                                                      |
| `accent`          | `#d63694` | Hot pink. Khusus PR baru dan highlight penting (titik PR di grafik, bar tertinggi, ikon trofi). Fill dan ikon saja; 4.0:1 di atas `card`, bukan untuk teks kecil.                         |
| `accent-muted`    | `#3b1230` | Latar lencana PR. Teks `accent-text` 5.3:1 di atasnya.                                                                                                                                    |
| `accent-text`     | `#f060b0` | Teks kecil bernuansa accent (label PR, keterangan highlight) pada `bg`, `card`, `card-raised`, `accent-muted` (min 5.1:1).                                                                |
| `danger-text`     | `#ff7b7b` | Teks dan ikon hapus pada `danger-muted`, `card` dan `bg` (6.4:1 atau lebih).                                                                                                              |
| `danger-muted`    | `#3a1519` | Fill tombol hapus.                                                                                                                                                                        |
| `chart-1`         | `#028ec5` | Seri 1 grafik: Kaki; garis progres beban; bar volume biasa.                                                                                                                               |
| `chart-2`         | `#f2b84b` | Seri 2: Dada; bar volume terendah. Selalu dengan label.                                                                                                                                   |
| `chart-3`         | `#5fd0a0` | Seri 3: Punggung.                                                                                                                                                                         |
| `chart-4`         | `#ff8a4c` | Seri 4: Bahu.                                                                                                                                                                             |
| `chart-5`         | `#b8c4d6` | Seri 5: Lengan.                                                                                                                                                                           |
| `chart-6`         | `#a78bfa` | Seri 6: Core.                                                                                                                                                                             |

## Tipografi

Keluarga: `sans` dan `display` sama-sama Montserrat (Google Fonts).

| Gaya        | Keluarga | Ukuran / tinggi baris | Bobot | Penggunaan                                                                                                |
| ----------- | -------- | --------------------- | ----- | --------------------------------------------------------------------------------------------------------- |
| `num-hero`  | display  | 52px / 56px           | 800   | Satu angka dominan per layar: total volume, timer istirahat. Selalu `font-variant-numeric: tabular-nums`. |
| `num-xl`    | display  | 38px / 42px           | 700   | Waktu sesi berjalan, nilai statistik besar.                                                               |
| `num-lg`    | display  | 26px / 32px           | 700   | Isi field beban dan reps di baris set.                                                                    |
| `num-md`    | display  | 20px / 26px           | 700   | Tanggal, hitungan set, nilai di daftar.                                                                   |
| `title-xl`  | sans     | 26px / 32px           | 700   | Judul layar.                                                                                              |
| `title-lg`  | sans     | 21px / 28px           | 700   | Nama sesi, judul bagian.                                                                                  |
| `title-md`  | sans     | 17px / 24px           | 700   | Nama gerakan, judul panel.                                                                                |
| `body-lg`   | sans     | 16px / 24px           | 500   | Info utama di kartu.                                                                                      |
| `body`      | sans     | 14px / 22px           | 400   | Teks umum, deskripsi pengaturan.                                                                          |
| `label`     | sans     | 12px / 16px           | 700   | Label kecil huruf kapital: kepala kolom set, label statistik.                                             |
| `caption`   | sans     | 12px / 16px           | 500   | Satuan di dalam field, sumbu grafik, tab nav. Ukuran terkecil.                                            |
| `button-lg` | sans     | 21px / 28px           | 700   | Tombol utama layar (Mulai Latihan, Selesai).                                                              |
| `button-md` | sans     | 18px / 24px           | 700   | Tombol biasa. Label di atas `primary` tidak boleh lebih kecil dari ini (18px bold).                       |

## Spasi dan target sentuh

| Token         | Nilai  | Penggunaan                                                             |
| ------------- | ------ | ---------------------------------------------------------------------- |
| `space-1`     | `4px`  | Jarak ikon ke teks kecil.                                              |
| `space-2`     | `8px`  | Jarak antar field dalam satu baris set.                                |
| `space-3`     | `12px` | Jarak antar elemen dalam kartu.                                        |
| `space-4`     | `16px` | Padding kartu dan margin layar kiri-kanan.                             |
| `space-5`     | `20px` | Jarak antar bagian di layar.                                           |
| `space-6`     | `24px` | Padding horizontal tombol.                                             |
| `space-8`     | `32px` | Jarak antar kelompok besar.                                            |
| `space-10`    | `40px` | Ruang kosong di bawah daftar.                                          |
| `tap-min`     | `48px` | Target sentuh terkecil yang boleh dipakai (chip, ikon, baris setting). |
| `tap-comfort` | `56px` | Field beban/reps, tombol centang, tombol standar.                      |
| `tap-primary` | `72px` | Tombol utama layar: Mulai Latihan dan Selesai.                         |
| `nav-height`  | `72px` | Tinggi bottom navigation.                                              |

## Radius

| Token         | Nilai   | Penggunaan                                 |
| ------------- | ------- | ------------------------------------------ |
| `radius-sm`   | `8px`   | Sel kalender, bar grafik.                  |
| `radius-md`   | `12px`  | Field input, tombol centang, tombol kecil. |
| `radius-lg`   | `16px`  | Kartu, panel, tombol standar.              |
| `radius-xl`   | `24px`  | Tombol utama besar.                        |
| `radius-pill` | `999px` | Chip, lencana, pil nav aktif, toggle.      |

## Bayangan

| Token          | Nilai                                 | Penggunaan                                                |
| -------------- | ------------------------------------- | --------------------------------------------------------- |
| `shadow-sheet` | `0 -8px 24px rgba(0, 0, 0, 0.45)`     | Dock tombol Selesai di bawah layar Sesi Latihan.          |
| `shadow-lift`  | `0 12px 28px rgba(0, 0, 0, 0.55)`     | Item yang sedang di-drag di layar Template.               |
| `glow-primary` | `0 10px 28px rgba(2, 142, 197, 0.35)` | Tombol utama saja; menandai aksi paling penting di layar. |

## Objek theme React Native

Salin sebagai `theme.js`; semua komponen membaca dari sini.

```js
export const theme = {
  colors: {
    bg: "#0e1116",
    card: "#171b22",
    "card-raised": "#1f252e",
    line: "#262c36",
    "line-strong": "#5f6978",
    text: "#ffffff",
    "text-muted": "#a3acb9",
    "text-subtle": "#7c8696",
    primary: "#028ec5",
    "primary-pressed": "#0277a6",
    "primary-muted": "#0a3347",
    "on-primary": "#ffffff",
    "primary-ink": "#016a94",
    accent: "#d63694",
    "accent-muted": "#3b1230",
    "accent-text": "#f060b0",
    "danger-text": "#ff7b7b",
    "danger-muted": "#3a1519",
    "chart-1": "#028ec5",
    "chart-2": "#f2b84b",
    "chart-3": "#5fd0a0",
    "chart-4": "#ff8a4c",
    "chart-5": "#b8c4d6",
    "chart-6": "#a78bfa",
  },
  space: {
    1: 4,
    2: 8,
    3: 12,
    4: 16,
    5: 20,
    6: 24,
    8: 32,
    10: 40,
  },
  size: {
    "tap-min": 48,
    "tap-comfort": 56,
    "tap-primary": 72,
    "nav-height": 72,
  },
  radius: {
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    pill: 999,
  },
};

export const fonts = {
  regular: "Montserrat_400Regular", // lewat @expo-google-fonts/montserrat
  medium: "Montserrat_500Medium",
  semibold: "Montserrat_600SemiBold",
  bold: "Montserrat_700Bold",
  heavy: "Montserrat_800ExtraBold", // angka besar
};
```

---

# Komponen

Setiap komponen punya contoh hidup di design system LiftLog (artifact). Aturan di bawah berlaku untuk versi React Native.

## Button

Tombol dengan empat varian dan dua ukuran; satu `primary` besar per layar adalah aksi utama (`Mulai Latihan`, `Selesai`).

- Props: `variant` (`primary`, `secondary`, `ghost`, `danger`), `size` (`md` 56px, `lg` 72px, `small` 48px), `full`, `icon` (nama ikon), `disabled`, `onClick`, `children` (label).
- Pakai `primary` `lg` `full` untuk aksi utama di dock bawah atau kartu. Tidak pernah lebih dari satu `primary` per layar.
- Label `primary` selalu `md` atau `lg` (20px atau 24px, bold). Ukuran `small` hanya untuk `secondary`, `ghost` dan `danger`, karena putih di atas `primary` hanya lolos kontras pada teks besar.
- `ghost` (garis putus, teks `primary`) untuk aksi tambah: `+ Set`, `+ Tambah Gerakan`.
- `disabled`: opasitas 40% tanpa glow. Tulis alasan di dekat tombol bila aksinya belum bisa dipakai.
- `danger` hanya untuk aksi yang menghapus; konfirmasi dengan snackbar `Urungkan`, bukan dialog.

## Chip

Chip berbentuk pil untuk memilih satu opsi atau menyalakan satu pengaturan kecil, seperti template di layar Template dan `Each` pada gerakan.

- Props: `selected`, `onClick`, `icon`, `size` (`small` merapatkan padding horizontal), `title`, `children`.
- Tinggi tetap 48px (`tap-min`) di semua ukuran. State terpilih: fill `primary-muted`, border `primary`, teks putih. Tidak terpilih: border `line-strong`.
- Deretan chip yang panjang digulir horizontal (`gk-hscroll`), tidak dibungkus ke baris baru.
- Chip adalah `button` dengan `aria-pressed`; jangan dipakai sebagai tautan navigasi.

## SegmentedControl

Kontrol segmen untuk memilih satu dari dua atau tiga opsi singkat, misalnya rentang waktu Analisis (8 mgg, 3 bln, 6 bln) dan durasi istirahat (60, 90, 120 dtk).

- Props: `options` (`[{value, label}]`), `value` atau `defaultValue`, `onChange`, `label` (nama aksesibel grup).
- Segmen terpilih memakai `primary-muted` dengan border `primary`; kontainer memakai border `line-strong`.
- Maksimal tiga opsi. Lebih dari itu, pakai deretan `Chip` yang bisa digulir.
- Setiap segmen minimal 64px lebar dan 48px tinggi (`tap-min`).

## Toggle

Saklar untuk pengaturan yang langsung berlaku, seperti pengingat latihan dan timer istirahat otomatis.

- Props: `checked` atau `defaultChecked`, `onChange`, `label` (wajib, nama aksesibel).
- Selalu ditempatkan di kanan `SettingRow`; judul dan deskripsi di kiri.
- Area sentuh 60 × 48px. Nyala: track `primary`, knob putih. Mati: track `card-raised` dengan border `line-strong`.
- Timer istirahat otomatis mati secara default.

## SetRow

Satu baris set: nomor, field beban (kg), field reps dan tombol centang. Ini komponen yang paling sering disentuh, jadi semua targetnya 56px.

- Props: `index`, `kind` (`weight` atau `time`), `weight`, `reps`, `seconds`, `done`, `active`, `prefilled`, `onWeight`, `onReps`, `onToggle`.
- Nilai awal diisi dari sesi lalu dan ditandai `prefilled` (teks `text-muted`). Mengubah nilai atau mencentang menjadikannya putih. Kasus umum, mengulang beban yang sama, hanya butuh satu tap pada centang.
- Baris `active` (set berikutnya yang belum selesai) memakai `card-raised` dengan border `primary`. Baris `done` mewarnai field dengan `primary-muted` dan centang `primary`.
- Satuan ditulis di kepala kolom (Kg, Kg/tangan, Reps, Detik), tidak di dalam field, agar angka punya ruang penuh.
- `kind: 'time'` untuk gerakan berdurasi (Plank, Side Plank): satu field detik selebar dua kolom.
- Angka memakai `num-lg`. Field memakai `inputMode="decimal"` (reps boleh `numeric`); di React Native `keyboardType="decimal-pad"`.
- Kepala kolom (Set, Beban, Reps) disediakan oleh `ExerciseCard`; pakai kelas `gk-sethead` bila membuat daftar sendiri.

## ExerciseCard

Kartu satu gerakan di layar Sesi Latihan: nama, hitungan set selesai, chip `Each`, acuan sesi lalu, daftar `SetRow` dan `+ Set`.

- Props: `name` (bahasa Inggris, tidak diterjemahkan), `kind` (`weight` default, `time` untuk Plank dan Side Plank), `previous` (teks acuan, misalnya "30 kg × 10, 10, 8"), `defaultSets` (`[{weight, reps, done}]`), `each`, `eachable` (`false` untuk mesin dan cable: Leg Curl, Pec Deck, Lat Pulldown; otomatis mati untuk `time`), `defaultOpen`.
- Tanpa `previous` (gerakan baru) kartu menulis "Belum ada sesi lalu. Isi beban awal." dan field dibiarkan kosong. Beban default dari template tidak dipakai untuk mengisi field; acuan hanya dari sesi lalu.
- Hanya satu kartu terbuka dalam satu waktu; mencentang set terakhir menutup kartu dan membuka berikutnya. Kartu yang selesai menampilkan hitungan (3/3) berwarna `primary`.
- Acuan sesi lalu selalu terlihat, juga saat kartu tertutup, supaya beban bisa dipilih tanpa membuka riwayat.
- `+ Set` menyalin beban dan reps set terakhir sebagai nilai awal. `Each` menyala: kepala kolom menjadi "Beban / tangan" dan volume dihitung dua kali.
- Kartu tidak punya tombol hapus atau geser; ubah urutan dan isi gerakan di layar Template.

## RestTimer

Timer istirahat opsional. Secara default hanya tombol kecil "Timer" yang terlihat; panel timer baru muncul setelah diketuk.

- Props: `defaultSeconds` (default 90), `defaultOpen`.
- Panel menampilkan hitung mundur `num-hero`, tombol `−15`, `Mulai` atau `Jeda` (primary ukuran md, karena label di atas biru minimal 18px bold), dan `+15`; ketiganya setinggi 56px. Tombol silang menutup dan menghentikan.
- Jangan membunyikan suara atau menggetarkan perangkat tanpa pengaturan eksplisit di layar Pengaturan. Timer otomatis (mulai saat set dicentang) mati secara default.
- Taruh timer di bawah header sesi, bukan di dalam `ExerciseCard`, agar tidak menggeser baris set.

## StatTile

Ubin statistik: label huruf kapital, satu angka besar, satuan opsional, dan batang progres opsional.

- Props: `label`, `value` (string yang sudah diformat), `unit`, `progress` (0 sampai 1), `hint`.
- Dua ubin per baris di Beranda (lebar sama). Angka memakai `num-xl` (44px).
- Pakai `progress` hanya untuk hitungan terhadap target (sesi selesai terhadap jadwal). Total volume tidak punya target, jadi tanpa progres.
- Format angka Indonesia: titik ribuan, koma desimal.

## PRBadge

Lencana kecil bertanda trofi untuk rekor pribadi (PR) baru. Satu dari sedikit tempat `accent` (hot pink) dipakai.

- Props: `children` (default "PR Baru"; di daftar padat pakai "PR").
- Latar `accent-muted`, teks `accent-text`, ikon `accent`. Jangan memakai fill `accent` solid dengan teks kecil di dalamnya.
- Tampilkan hanya pada PR yang benar-benar baru: beban lebih tinggi pada reps yang sama atau lebih, atau Est. 1RM lebih tinggi dari semua sesi sebelumnya.
- Di grafik, titik PR memakai `accent` dengan label teks "PR 17,5 kg".

## WeekStrip

Strip tujuh hari untuk Beranda yang menunjukkan jadwal latihan dan statusnya.

- Props: `days` (`[{dow, date, state}]`), dengan `state` salah satu dari `done`, `today`, `scheduled`, `rest`.
- `done`: lingkaran `primary` dengan centang. `today`: border `primary` dan fill `primary-muted`. `scheduled`: border `line-strong` dengan tanggal putih. `rest`: tanggal `text-subtle` tanpa border.
- Status tidak dibedakan oleh warna saja: centang, cincin tebal, dan cincin tipis berbeda bentuk. Setiap hari punya `aria-label` berisi hari, tanggal dan status.
- Hari terjadwal default Senin, Rabu, Jumat; dapat diubah di Pengaturan.

## MuscleMap

Peta otot depan dan belakang yang menandai kelompok otot yang dilatih dan jumlah setnya, untuk layar Recap Sesi.

- Props: `sets` (objek `{dada, punggung, bahu, lengan, kaki, core}` berisi jumlah set; kelompok yang tidak ada tidak diwarnai).
- Otot yang dilatih diisi `primary`; makin banyak set makin pekat. Otot yang tidak dilatih memakai `line`. Warna pink tidak dipakai di peta (khusus PR).
- Setiap kelompok punya satu lencana angka (jumlah set) pada tubuh, dan daftar nama kelompok dengan jumlah set di bawah peta, sehingga makna tidak bergantung pada warna.
- Gambar bersifat skematis (bentuk dasar), bukan anatomi; jangan mengganti dengan foto atau ilustrasi bermerek.
- Di React Native gambar dengan `react-native-svg` memakai koordinat yang sama.

## SessionItem

Baris sesi untuk layar Riwayat: tanggal, nama template, ringkasan, lencana PR bila ada, dan detail set saat dibuka.

- Props: `dow`, `day`, `title`, `meta` (ringkasan satu baris: "7 gerakan · 21 set · 6.420 kg · 62 mnt"), `pr`, `defaultOpen`, `children` (detail).
- Detail memakai baris `gk-detail gk-detail--stack`: nama gerakan di atas, set "beban × reps" berurutan di bawahnya. Gerakan Each ditandai di judul daftar ("kg, each = per tangan").
- Seluruh kepala baris adalah satu target sentuh (min 76px). Satu item terbuka dalam satu waktu.
- Kelompokkan per bulan dengan `gk-label` ("Desember 2026").

## TemplateRow

Baris gerakan di layar Template: handle geser di kiri, nama dan beban default, tombol hapus di kanan.

- Props: `name`, `detail` (jumlah set dan beban default, misalnya "3 set · 15 kg each", atau "3 × 60 dtk" untuk Plank), `dragging`, `onDelete`.
- Ketuk nama gerakan membuka lembar edit: jumlah set, beban default, Each, dan jenis (beban atau durasi).
- Handle geser dan tombol hapus masing-masing 48px. Menggeser hanya lewat handle supaya gulir daftar tidak salah tangkap.
- Baris yang digeser: `card-raised`, border `primary`, `shadow-lift`. Tombol hapus memakai `danger-text`; penghapusan diikuti snackbar `Urungkan`.
- Nama gerakan bahasa Inggris, seperti di sesi dan riwayat.

## SettingRow

Baris pengaturan: judul dan deskripsi singkat di kiri, satu kontrol di kanan (`Toggle`, `SegmentedControl`, atau tombol kecil).

- Props: `title`, `description`, `children` (kontrol). Tinggi minimal 64px.
- Kumpulkan baris terkait dalam satu `gk-card`; pemisah `line` otomatis di antara baris.
- Satu kontrol per baris. Pilihan dengan banyak opsi (hari latihan) memakai `Chip` dalam kartu sendiri, bukan satu baris.
- Perubahan langsung tersimpan; tidak ada tombol Simpan.

## RecapTable

Tabel rincian recap: kelompok otot (dengan jumlah set), gerakan di dalamnya, dan setiap set dengan reps dan beban.

- Props: `groups` (`[{name, exercises: [{name, sets: [{reps, weight, pr}]}]}]`). Jumlah set kelompok dihitung otomatis.
- Kolom: Set (kiri), Reps, Beban kg (rata kanan, `num-md`). Set dinomori ulang per gerakan.
- Set yang menjadi PR ditandai ikon trofi `accent` dan label "Set n" berwarna `accent-text`; angka tetap putih.
- Beban yang berubah di tengah gerakan ditulis apa adanya per set (10 kg lalu 13 kg).

## Snackbar

Pesan singkat di bawah layar setelah aksi yang bisa dibatalkan: menghapus gerakan, menghapus set, mengakhiri sesi tanpa menyimpan.

- Props: `message`, `actionLabel` (biasanya "Urungkan"), `onAction`.
- Latar terang `text` dengan teks `bg` agar menonjol di tema gelap; aksi memakai `primary-ink` (5.9:1).
- Tampil 5 detik di atas navigasi bawah atau dock, lalu hilang. Satu snackbar dalam satu waktu; yang baru menggantikan yang lama.
- Pengganti dialog konfirmasi: aksi langsung terjadi, dan bisa dibatalkan dengan satu tap.

## BottomNav

Navigasi bawah dengan empat tujuan tetap: Beranda, Riwayat, Analisis, Template.

- Props: `active` atau `defaultActive` (`beranda`, `riwayat`, `analisis`, `template`), `onChange`, `items` (opsional).
- Tinggi `nav-height` (72px), setiap item sepertiga lebar penuh sehingga mudah dijangkau ibu jari. Item aktif: pil `primary-muted` dengan ikon `primary` dan label putih bold; item lain `text-muted`.
- Sembunyikan navigasi di layar Sesi Latihan agar fokus; layar Pengaturan dibuka dari Beranda dan tidak punya item sendiri.
- Label selalu tampil di bawah ikon (12px), tidak pernah ikon saja.

## Panel

Wadah untuk satu grafik atau daftar di layar Analisis: judul, keterangan, isi, dan legend.

- Props: `title`, `subtitle`, `action` (elemen di kanan judul), `legend` (`[{label, color, shape}]`), `children`.
- Setiap grafik wajib berada dalam `Panel` dengan judul dan legend, dan data tertinggi atau terendah diberi label di dalam grafiknya.
- Satu panel, satu pertanyaan ("Berapa volume per minggu?"). Jangan menumpuk dua grafik dalam satu panel.

## ChartLegend

Legend untuk grafik: kotak warna dan label teks.

- Props: `items` (`[{label, color, shape}]`); `shape` boleh `ring` atau `dash` untuk penanda berupa cincin atau garis putus.
- Warna selalu disertai teks. Pakai `shape` agar status yang berbeda tetap dapat dibedakan tanpa warna (minggu berjalan: garis putus; hari ini: cincin).
- Taruh legend di bawah grafik, dalam `Panel`.

## LineChart

Grafik garis progres beban teratas per sesi untuk satu gerakan. Titik PR diberi label dan warna `accent`.

- Props: `data` (`[{x, y}]`, `x` berupa label singkat), `prIndex` (default titik tertinggi), `prLabel`, `unit` (default `kg`), `height`, `label` (teks aksesibel).
- Garis `chart-1` 3px; titik biasa berlubang; titik PR `accent` dengan pil label "PR 17,5 kg"; titik terendah diberi label "Awal" dengan warna `chart-2`.
- Sumbu y selalu tiga garis bantu; sumbu x menampilkan label selang-seling dan label terakhir.
- Satu grafik, satu gerakan. Pemilih gerakan berupa deretan `Chip` di atas grafik.

## BarChart

Grafik batang volume per minggu. Batang tertinggi, terendah dan minggu berjalan diberi warna dan label nilai.

- Props: `data` (`[{label, value, tone}]`; `tone` salah satu dari `default`, `max`, `min`, `current`), `step` (jarak garis bantu, default 10000), `height`, `label`.
- `max`: `accent` dengan label nilai; `min`: `chart-2` dengan label; `current`: isi `primary-muted` dengan garis putus `chart-1` (minggu belum selesai, tidak ikut dinilai tertinggi atau terendah). Nilai di label ditulis dalam ribu ("28,9k").
- Legend wajib menjelaskan keempat warna dan bentuknya.
- Sumbu x menampilkan tanggal awal minggu ("d/m") selang-seling, berakhir di minggu berjalan.

## HBarList

Daftar batang horizontal untuk membandingkan porsi antar kelompok otot.

- Props: `items` (`[{label, value, color, tag}]`), `value` berupa persen. Panjang batang relatif terhadap nilai terbesar.
- Warna tetap per kelompok: Kaki `chart-1`, Dada `chart-2`, Punggung `chart-3`, Bahu `chart-4`, Lengan `chart-5`, Core `chart-6`. Urutkan dari terbesar ke terkecil.
- Beri `tag` ("Tertinggi", "Terendah") pada baris pertama dan terakhir supaya yang ekstrem terbaca tanpa menebak dari warna.
- Nilai persen selalu tertulis di kanan setiap batang.

## ConsistencyGrid

Kalender konsistensi: satu baris per minggu, satu kolom per hari (Sen sampai Min).

- Props: `weeks` (`[{label, days}]`); `days` berisi tujuh kode angka: `0` tidak latihan, `1` sesi selesai, `2` sesi dengan PR, `3` hari ini, `4` terjadwal.
- Bentuk membedakan status, bukan hanya warna: selesai (kotak `primary` dengan centang), PR (kotak `accent` dengan trofi), hari ini (cincin putih), terjadwal (garis putus). Legend wajib.
- Tampilkan enam minggu terakhir dan minggu berjalan; label minggu berupa tanggal Senin ("7 Des").
- Setiap sel punya `aria-label` berisi minggu, hari dan status.

## Icon

Set ikon garis (stroke 2px, ujung bulat, grid 24px) yang mewarisi `currentColor`.

- Props: `name` (lihat daftar di preview), `size` (default 24), `strokeWidth` (default 2), `title` (bila ikon berdiri sendiri dan perlu nama aksesibel).
- Ukuran: 24px di nav dan tombol, 28px di tombol centang dan tombol utama besar, 20px di chip, 14 sampai 16px di lencana dan acuan.
- Tanpa `title` ikon bersifat dekoratif (`aria-hidden`); pasangkan dengan teks atau `aria-label` pada tombolnya.
- Jangan menambah emoji atau ikon berwarna. Warna ikon ditentukan oleh `color` elemen induk.

---

# Layar dan Alur

Tujuh layar. Navigasi bawah hanya empat: Beranda, Riwayat, Analisis, Template. Pengaturan dibuka dari ikon di kanan atas Beranda; Sesi Latihan dibuka dari `Mulai Latihan` dan menyembunyikan navigasi bawah agar fokus; `Selesai` membuka Recap Sesi.

## 1. Beranda

Urutan dari atas: tanggal dan judul "Latihan Hari Ini" (ikon pengaturan di kanan); `WeekStrip` dengan jadwal Sen, Rab, Jum; kartu latihan hari ini; ringkasan minggu ini; PR terbaru.

- Kartu latihan hari ini: nama template (`title-lg`), jumlah gerakan dan perkiraan durasi, tiga gerakan pertama sebagai teks, lalu `Button` primary lg `Mulai Latihan` selebar kartu. Hari istirahat: kartu menampilkan "Hari istirahat" dan template berikutnya; tombol menjadi secondary.
- Ringkasan minggu ini: dua `StatTile` sejajar. "Sesi selesai" dengan progres terhadap jadwal (1/3), "Total volume" dalam kg.
- PR terbaru: satu kartu dengan `PRBadge`, nama gerakan, beban × reps dan Est. 1RM. Ketuk membuka Analisis, bagian daftar PR.
- Tombol `Mulai Latihan` selalu terlihat tanpa menggulir pada layar 360 × 740.

## 2. Sesi Latihan

Dibuka dari template hari itu. Atas: tombol tutup, nama template, waktu berjalan (`num-xl`), progres gerakan (3/8) dan ikon timer. Isi: daftar `ExerciseCard` dalam urutan template. Bawah: dock tetap dengan `Selesai`.

- Setiap kartu menampilkan acuan sesi lalu ("Sesi lalu: 30 kg × 10, 10, 8"). Field beban dan reps terisi dari sesi lalu dengan warna `text-muted` sampai dicentang atau diubah.
- Satu gerakan terbuka dalam satu waktu; mencentang set terakhir membuka gerakan berikutnya. Baris set aktif memakai `card-raised` dan border `primary`.
- `+ Set` menyalin beban dan reps set terakhir. Chip `Each` per gerakan: menyala berarti beban per tangan dan menggandakan hitungan volume.
- Timer istirahat tersembunyi secara default. Ketuk ikon timer di atas untuk membuka `RestTimer`; timer mulai otomatis hanya bila pengguna menyalakannya di Pengaturan.
- `Selesai` menyimpan sesi ke Riwayat dan membuka layar Recap Sesi. Set yang belum dicentang tidak dihitung; bila masih ada, muncul konfirmasi "3 set belum dicentang. Tetap selesai?".
- Tombol tutup (X) meminta konfirmasi "Akhiri tanpa menyimpan?". Sesi berjalan tersimpan sementara bila aplikasi tertutup atau ponsel terkunci.
- `+ Tambah Gerakan` di bawah daftar menambah gerakan untuk sesi ini saja. Gerakan berdurasi (Plank) memakai satu field detik.
- Gerakan tanpa data sesi lalu menampilkan "Belum ada sesi lalu. Isi beban awal." dengan field kosong (beban default template tidak dipakai sebagai isian).

## 3. Template

Mengelola split latihan. Atas: judul dan chip pilihan template (Chest + Tricep + Shoulder, Leg + Abs, Back + Biceps, `+ Baru`). Isi: hari terjadwal template, lalu daftar `TemplateRow`.

- Setiap baris: handle drag di kiri (48px), nama gerakan, jumlah set dan beban default ("3 set · 15 kg each", "3 × 60 dtk"), tombol hapus di kanan. Ketuk nama untuk mengedit set, beban, Each, dan jenis (beban atau durasi). Menghapus langsung terjadi dengan `Snackbar` "Urungkan", bukan dialog.
- Baris yang sedang di-drag memakai `card-raised`, border `primary` dan `shadow-lift`.
- `Button` ghost `+ Tambah Gerakan` di bawah daftar membuka pencarian gerakan dengan hasil teratas dari riwayat.

## 4. Riwayat

Daftar sesi, terbaru di atas, dikelompokkan per bulan. Setiap `SessionItem` menampilkan tanggal (hari dan angka), nama template, ringkasan ("7 gerakan · 21 set · 6.420 kg · 62 mnt") dan `PRBadge` bila ada PR. Ketuk membuka detail: tiap gerakan dengan set "beban × reps" berurutan, dan tombol `Lihat Recap` yang membuka layar Recap Sesi. Satu item terbuka pada satu waktu.

## 5. Analisis

Panel bertumpuk, setiap panel punya judul, legend, dan label untuk data tertinggi dan terendah. Rentang (`SegmentedControl` 8 mgg, 3 bln, 6 bln) berlaku untuk panel 1 sampai 3; konsistensi selalu 6 minggu terakhir; daftar PR sepanjang waktu.

1. **Progres beban**: pemilih gerakan (`Chip`), `LineChart` beban teratas per sesi, titik PR berwarna `accent` dengan label, dan satu baris Est. 1RM.
2. **Volume per minggu**: `BarChart` delapan minggu; bar tertinggi `accent`, terendah `chart-2`, minggu berjalan berupa garis putus-putus.
3. **Volume per kelompok otot**: `HBarList` persentase volume dalam rentang yang dipilih.
4. **Konsistensi**: `ConsistencyGrid` enam minggu terakhir.
5. **Daftar PR**: baris per gerakan dengan beban × reps, Est. 1RM dan tanggal.

## 6. Pengaturan

Daftar `SettingRow` dalam kartu: jadwal hari latihan (`Chip` Sen sampai Min dengan template per hari), pengingat (`Toggle` dan jam notifikasi pada hari latihan), timer istirahat otomatis (`Toggle`, mati default, durasi) dan ekspor data (`Button` CSV dan JSON). Perubahan tersimpan langsung; tidak ada tombol simpan. Tidak ada pilihan satuan: aplikasi hanya memakai kg.

## 7. Recap Sesi

Muncul setelah `Selesai` dan dibuka lagi dari detail sesi di Riwayat. Tujuannya satu: melihat sekilas apa yang baru dikerjakan.

- Urutan dari atas: tombol tutup dan bagikan; label "Sesi selesai", nama template, tanggal dan jam mulai; `MuscleMap` (peta otot depan dan belakang dengan jumlah set per kelompok); enam `StatTile` kompak sejajar dua kolom (Set, Durasi, Total reps, Total volume, Gerakan, PR baru); kartu PR dengan `PRBadge` (hanya bila ada PR); `RecapTable` per kelompok otot.
- `RecapTable`: kelompok otot dengan jumlah set, gerakan di dalamnya, lalu tiap set dengan reps dan beban. Set PR ditandai ikon trofi.
- Dock bawah: satu tombol `Kembali ke Beranda` (`primary` `lg` `full`). Sesi sudah tersimpan, jadi tidak ada tombol Simpan.
- Durasi memakai format j:mm:ss. Total volume mengikuti aturan Each. Tidak ada data detak jantung atau kalori di versi ini.

---

# Data Contoh

Pakai data ini di setiap contoh layar dan komponen. Satuan kg; "each" berarti per tangan. Tanggal dalam konteks: Rabu, 9 Des 2026; jadwal Senin, Rabu, Jumat.

Di aplikasi, seed menghitung tanggal dari minggu berjalan saat pertama kali dibuka: Senin minggu ini berperan sebagai 7 Des, dan seluruh riwayat bergeser mengikutinya. Bila aplikasi dibuka pada minggu 7 Des 2026, tanggalnya persis seperti di bawah.

## Template

| Hari | Template                  | Gerakan (beban default)                                                                                                                                                      |
| ---- | ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Sen  | Chest + Tricep + Shoulder | Incline DB Press 15 each · Flat DB Press 15 each · Shoulder Press 30 · Pec Deck 37,5 · Lateral Raise 7,5 each · Straight Tricep Pushdown 40 · Plank                          |
| Rab  | Leg + Abs                 | Barbell Squat 30 each · Single Leg RDL 17,5 each · Bulgarian Split Squat 10 each · Leg Curl 40 · Leg Extension 50 · Hip Abduction 70 · Calf Raise 100 · Abdominal Machine 15 |
| Jum  | Back + Biceps             | Lat Pulldown 35 · Cable Row 20 · Face Pull 25 · Rear Delt Fly 25 · Hammer Curl 10 · Forearm Curl 17,5 each · Side Plank                                                      |

Semua gerakan default 3 set. Plank dan Side Plank dicatat dengan durasi: 3 × 60 dtk. Gerakan dengan "each" memakai dumbbell atau beban per sisi; mesin dan cable (Leg Curl, Leg Extension, Hip Abduction, Calf Raise, Abdominal Machine, Pec Deck, Lat Pulldown, Cable Row, Face Pull, Rear Delt Fly, Straight Tricep Pushdown, Shoulder Press) tidak punya Each.

## Riwayat terbaru

| Tanggal     | Template                  | Ringkasan                                                 |
| ----------- | ------------------------- | --------------------------------------------------------- |
| Sen, 7 Des  | Chest + Tricep + Shoulder | 7 gerakan · 21 set · 6.420 kg · 62 mnt · PR Flat DB Press |
| Jum, 4 Des  | Back + Biceps             | 6 gerakan · 21 set · 4.257 kg · 82 mnt · PR Lat Pulldown  |
| Rab, 2 Des  | Leg + Abs                 | 8 gerakan · 24 set · 14.380 kg · 71 mnt                   |
| Sen, 30 Nov | Chest + Tricep + Shoulder | 7 gerakan · 21 set · 6.050 kg · 60 mnt                    |

## Analisis

- Beban teratas Flat DB Press per sesi (each), delapan sesi: 12,5 · 12,5 · 15 · 15 · 15 · 15 · 15 · 17,5. PR terakhir 17,5 kg × 8, Est. 1RM 22,2 kg.
- Volume per minggu (kg), mulai 19 Okt: 23.150 · 24.800 · 26.420 · 28.910 · 25.640 · 19.870 · 24.687 · 6.420 (minggu berjalan). Tertinggi 9 Nov; terendah 23 Nov.
- Volume per otot, 8 minggu terakhir: Kaki 38% · Punggung 17% · Dada 15% · Bahu 12% · Lengan 10% · Core 8%.
- PR: Flat DB Press 17,5 each × 8 (7 Des) · Calf Raise 100 × 15 (2 Des) · Lat Pulldown 35 × 10 (4 Des) · Shoulder Press 32,5 × 6 (23 Nov).
- Minggu ini: 1 dari 3 sesi selesai, total volume 6.420 kg.

## Recap Sesi (Jum, 4 Des 2026, Back + Biceps, mulai 09:44)

21 set, durasi 1:22:01, total reps 188, total volume 4.257 kg (Forearm Curl memakai Each, volumenya dihitung dua kali), 6 gerakan, 1 PR baru (Lat Pulldown 35 × 10, Est. 1RM 46,7 kg). Set per kelompok otot: Punggung 12, Lengan 9. Rincian (reps × beban kg):

| Kelompok | Gerakan       | Set                                                    |
| -------- | ------------- | ------------------------------------------------------ |
| Punggung | Lat Pulldown  | 10 × 35 (PR) · 9 × 35 · 9 × 35                         |
| Punggung | Cable Row     | 7 × 20 · 6 × 20 · 5 × 20                               |
| Punggung | Rear Delt Fly | 10 × 20 · 15 × 20                                      |
| Punggung | Face Pull     | 10 × 25 · 8 × 25 · 8 × 25 · 8 × 25                     |
| Lengan   | Hammer Curl   | 13 × 10 · 8 × 10 · 7 × 10 · 10 × 13 · 10 × 13 · 9 × 13 |
| Lengan   | Forearm Curl  | 9 × 17,5 · 10 × 17,5 · 7 × 17,5 (each)                 |
