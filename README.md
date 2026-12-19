# SIG TFR Jateng

WebGIS statis untuk artikel ilmiah:

> **Analisis Spasial Total Fertility Rate terhadap Jumlah Kehamilan di Provinsi Jawa Tengah Berbasis Sistem Informasi Geografis**

Dibangun dengan **HTML5, CSS3, dan Vanilla JavaScript murni** tanpa build step, siap di-deploy ke **GitHub Pages**.

## Struktur Folder

- `index.html` — Beranda & KPI utama
- `pages/` — 8 halaman konten (`latar-belakang.html`, `peta.html`, `analisis-peta.html`, `data.html`, `metodologi.html`, `sitasi.html`, `tim.html`, `kontak.html`)
- `assets/css/` — `tokens.css`, `style.css`, `map-overlay.css`
- `assets/js/` — `main.js`, `map.js`, `data-table.js`, `analysis.js`
- `data/raw/` — File mentah asli (tidak diubah)
- `data/web/` — File siap-browser: `jateng.geojson` (`EPSG:4326`), `dataset.json`, `dataset.csv`
- `scripts/build_web_data.py` — Skrip lokal untuk mengonversi Tabel 1 artikel & GeoJSON ke `data/web/`

## Catatan Rekonsiliasi Data

File CSV awal `data/raw/data_kehamilan_2025.csv` mencatat total Ibu Hamil 2025 sebesar **408.500**. Namun, **artikel ilmiah resmi** (`data/raw/Artikel_SENS_XI_Dilah_Revisi.docx`, Tabel 1) menggunakan data Kemenkes RI *Data Penduduk Sasaran Program Pembangunan Kesehatan 2021–2025* (hlm. 535 & 915) dengan total **614.681 (2024)** dan **610.496 (2025)** agar definisi dan basis proyeksi konsisten pada kedua tahun.

Oleh karena itu, seluruh data web di `data/web/` bersumber dari **Tabel 1 artikel resmi**.

## Deploy ke GitHub Pages

1. Push repositori ini ke GitHub.
2. Buka **Settings → Pages**.
3. Pilih branch `main` dan folder `/ (root)`.
4. File `.nojekyll` sudah tersedia di root sehingga tidak ada pemrosesan Jekyll.
