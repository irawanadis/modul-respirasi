# Modul Respirasi KFR

Modul belajar respirasi untuk residen Kedokteran Fisik dan Rehabilitasi. Buka `Belajar_Respirasi_Interaktif.html` di browser. Modul berjalan tanpa internet.

| Bagian | Bab |
| --- | --- |
| Faal paru | 1-10 |
| Gas darah, asam basa, dan elektrolit | 11-16 |
| PPOK, terapi inhalasi, tuberkulosis, dan zat toksik | 17-24 |

Isi lain: 69 soal, 131 flashcard, 10 kasus bertahap, dan 19 kalkulator.

## Memasang di Android

Folder `docs/` berisi aplikasi web yang dapat dipasang. Setelah GitHub Pages aktif dengan folder `/docs`, buka alamatnya di Chrome, lalu pilih menu titik tiga dan **Instal aplikasi**. Setelah dibuka sekali, aplikasi dapat dipakai tanpa internet.

## Mengubah isi

1. Ubah teks di `src/konten/` atau kalkulator di `src/kalkulator.js`.
2. Jalankan `python3 build.py`.
3. Jalankan `node uji/uji.js` dan `node uji/pwa.js` (memerlukan Playwright).
