# DESIGN.md — Atlas Spasial TFR & Kehamilan Jawa Tengah

## 1. Identitas Produk
- **Judul Resmi:** Analisis Spasial Total Fertility Rate terhadap Jumlah Kehamilan di Provinsi Jawa Tengah Berbasis Sistem Informasi Geografis
- **Brand Pendek (Navbar):** SIG TFR Jateng
- **Jenis Proyek:** WebGIS Artikel Ilmiah (Multi-Page Application / HTML5 Statis + Peta QGIS2Web Terisolasi)
- **Arah Visual:** Editorial Civic-Demographic Atlas (Light-First, tenang, akurat, siap tangkapan layar publikasi ilmiah)
- **Komposisi Gaya:** 65% Swiss Editorial Minimalism + 25% Bento Grid & Spatial HUD + 10% Glassmorphism selektif (khusus overlay peta & floating navbar)

## 2. Arsitektur Informasi (9 Halaman Wajib)
1. **Beranda** (`index.html`)
2. **Latar Belakang** (`pages/latar-belakang.html`)
3. **Peta** (`pages/peta.html`)
4. **Analisis Peta** (`pages/analisis-peta.html`)
5. **Data** (`pages/data.html`)
6. **Metodologi** (`pages/metodologi.html`)
7. **Sitasi** (`pages/sitasi.html`)
8. **Tim** (`pages/tim.html`)
9. **Kontak** (`pages/kontak.html`)

## 3. Token Warna (CSS Custom Properties)
```css
:root {
  /* Permukaan & Netral */
  --color-bg: #FAF9F6;              /* Warm off-white / paper */
  --color-surface: #FFFFFF;         /* Kartu, tabel, form */
  --color-surface-alt: #F2F0EB;     /* Latar section selang-seling & thead */
  --color-border: #E2E0D8;          /* Hairline border 1px */
  --color-border-strong: #C9C5B9;   /* Fokus input & garis pemisah aktif */

  /* Teks (Target kontras WCAG AA >= 4.5:1) */
  --color-text: #111827;            /* Judul & teks utama */
  --color-text-secondary: #374151;  /* Paragraf baca */
  --color-text-muted: #525B68;      /* Caption, metadata, label tabel */

  /* Warna Merek & Interaktif */
  --color-primary: #1E3A5F;         /* Deep Slate Blue (statistik & wibawa) */
  --color-primary-hover: #152A45;
  --color-accent: #0F766E;          /* Muted Teal (tautan aktif, badge filter) */
  --color-accent-soft: #CCFBF1;
  --color-callout: #B45309;         /* Warm Ochre (anomali & catatan penting) */
  --color-callout-soft: #FEF3C7;

  /* Glassmorphism (KHUSUS navbar & HUD peta) */
  --glass-bg: rgba(255, 255, 255, 0.78);
  --glass-border: rgba(255, 255, 255, 0.55);
  --glass-blur: blur(12px);
}
```

### Skala Warna Choropleth (Wajib Ramah Buta Warna)
- **Total Fertility Rate (TFR — Rasio):** `YlGnBu` → `#FFFFCC` (terendah), `#A1DAB4`, `#41B6C4`, `#2C7FB8`, `#253494` (tertinggi).
- **Jumlah Kehamilan (Volume Absolut):** `YlOrRd` → `#FFFFB2` (terendah), `#FECC5C`, `#FD8D3C`, `#F03B20`, `#BD0026` (tertinggi).
- **Layer Divergen / Residu (jika ada):** `#2B6CB0` → `#F7FAFC` → `#C05621`.
- **Aturan Wajib:** Tampilkan selalu angka absolut dan satuan di *tooltip* serta legenda — warna tidak boleh menjadi satu-satunya pembeda.

## 4. Tipografi
- **Google Fonts (3 keluarga saja):**
  - Judul Editorial (`H1`, `H2`, *blockquote*): `Newsreader` (Optical size, `500–700`, plus `italic 400`)
  - UI & Teks Isi (`body`, `H3`, navbar, tombol, kartu): `Plus Jakarta Sans` (`400–700`)
  - Data, Angka Statistik, Koordinat, Rumus, BibTeX: `IBM Plex Mono` (`400–600`)
- **Skala & Pengukuran:**
  - `H1`: `clamp(2rem, 3.8vw, 3.1rem)` | `line-height: 1.12` | `letter-spacing: -0.025em`
  - `H2`: `clamp(1.5rem, 2.4vw, 2.05rem)` | `line-height: 1.2` | `letter-spacing: -0.02em`
  - `H3`: `1.125rem – 1.25rem` | `line-height: 1.3`
  - `Body`: `1rem (16px)` | `line-height: 1.68` | lebar baca `max-width: 65ch`
  - `Table / Badge / UI`: `0.875rem (14px)` | `font-variant-numeric: tabular-nums`
  - `Caption / Sumber`: `0.75rem – 0.8125rem`
- **Aksesibilitas:** Semua `H2` / anchor wajib memakai `scroll-margin-top: 88px`.

## 5. Layout, Grid & Elevasi
- **Lebar Kontainer:** Maks. `1200px` (`1400px` khusus halaman `Peta` dan tabel lebar `Data`), padding horizontal `16px` (mobile) s.d. `32px` (desktop).
- **Grid:** 12 kolom desktop, 6 kolom tablet, 1–2 kolom mobile.
- **Radius Sudut:** Kartu `12px`, tombol/input `8px`, badge/pill `9999px`, *map overlay* `12px`.
- **Elevasi:** Flat by default (`border: 1px solid var(--color-border)`). Bayangan lembut hanya untuk navbar mengambang, modal, dan overlay peta (`0 8px 24px rgba(17, 24, 39, 0.08)`).

## 6. Spesifikasi Komponen Kunci
- **Navbar:** Sticky di atas (`height: 68px`), Glassmorphism ringan saat scroll, 9 tautan tersusun rapi (di tablet/mobile gunakan *drawer* burger menu; highlight halaman aktif dengan garis bawah `--color-accent`).
- **Hero Beranda:** Judul `Newsreader` + ringkasan 2–3 kalimat + 2 CTA (`Buka Peta Interaktif` solid `#1E3A5F`, `Jelajahi Data` outline) + **Bento Grid 4 KPI** (Cakupan Kab/Kota, Rata-rata/Median TFR, Total Kehamilan, Tahun & Sumber Data).
- **Embed Peta (`pages/peta.html`):** Mengisolasi output QGIS2Web via `<iframe src="../map/qgis2web/index.html" loading="lazy">`; tinggi min. `72vh` desktop (`60vh` mobile) dengan legenda *collapsible* dan *switcher* layer jika didukung.
- **Tabel Data (`pages/data.html`):** Gunakan `DataTables.js` dalam kontainer horizontal-scroll responsif; angka rata kanan + `IBM Plex Mono` + `tabular-nums`, tombol **Unduh CSV** dan kamus variabel.
- **Sitasi (`pages/sitasi.html`):** Tab/kartu format APA 7th, IEEE, dan BibTeX dilengkapi tombol **Salin Sitasi** (`navigator.clipboard`).
- **Kartu Tim (`pages/tim.html`):** Foto `1:1` (`object-fit: cover`), nama, afiliasi, dan peran eksplisit.

## 7. Gerakan & Performa
- Gunakan animasi ringan (`opacity` & `transform` saja, durasi `200–450ms`), hormati `@media (prefers-reduced-motion: reduce)`.
- Gambar rasio tepat format `.webp`, atribut `loading="lazy"` kecuali elemen *above-the-fold*.

## 8. Do's & Don'ts
- **DO:** Pisahkan CSS (`assets/css/`), JS (`assets/js/`), data (`data/`), dan ekspor peta (`map/qgis2web/`). Gunakan path relatif konsisten (`../assets/...` di dalam `pages/`).
- **DO:** Bedakan narasi *laju/rasio* (TFR) dan *jumlah absolut* (Jumlah Kehamilan) di KPI, legenda, dan interpretasi.
- **DON'T:** Menggunakan Glassmorphism di belakang paragraf artikel panjang atau tabel `DataTables`.
- **DON'T:** Menggunakan gradasi ungu/neon generik, shadow hitam pekat, atau mengarang angka/referensi yang tidak berasal dari file data asli.
- **DON'T:** Menimpa file `index.html` utama dengan file ekspor `qgis2web`.