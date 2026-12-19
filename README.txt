WEBSITE SIG JAWA TENGAH
========================
1. Ekstrak folder website-sig.
2. Buka folder tersebut di VS Code.
3. Jalankan index.html menggunakan Live Server.
4. Semua halaman saling terhubung melalui navbar.

STRUKTUR:
- index.html
- latar-belakang.html
- data.html
- peta.html
- analisis.html
- metodologi.html
- kontak.html
- assets/images/ : foto ibu-bayi dan gambar peta/diagram hasil crop dari PDF
- css/style.css
- js/data.js : 35 baris data TFR dan kepadatan penduduk 2024-2025
- js/script.js : navigasi, tabel pencarian, diagram pencar
- maps/ : disediakan untuk file peta GIS interaktif jika ditambahkan kemudian

CATATAN DATA:
- Tabel data mengikuti nilai yang terbaca pada PDF pengguna.
- Diagram peta dan batang adalah gambar hasil digitalisasi yang diekstrak dari PDF.
- Diagram pencar dan korelasi Pearson dihitung ulang dari 35 pasangan data yang tersedia.
- Nilai korelasi tidak menunjukkan sebab-akibat.
- PDF tidak memuat hasil korelasi eksplisit; hasil pada halaman analisis diberi label sebagai perhitungan tambahan.
