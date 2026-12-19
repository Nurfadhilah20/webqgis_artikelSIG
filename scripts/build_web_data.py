#!/usr/bin/env python3
"""Build web-ready dataset.json, dataset.csv, and jateng.geojson from authoritative Table 1 in DOCX."""
import csv
import json
import xml.etree.ElementTree as ET
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DOCX_PATH = ROOT / "data" / "raw" / "Artikel_SENS_XI_Dilah_Revisi.docx"
GEOJSON_IN = ROOT / "data" / "raw" / "jateng_kabkota.json"
OUT_DIR = ROOT / "data" / "web"
OUT_DIR.mkdir(parents=True, exist_ok=True)


def parse_id_float(s: str) -> float:
    return float(s.strip().replace(".", "").replace(",", "."))


def parse_id_int(s: str) -> int:
    return int(s.strip().replace(".", "").replace(",", ""))


def tfr_class(val: float) -> str:
    if val < 2.00:
        return "Rendah"
    if val <= 2.10:
        return "Sedang"
    return "Tinggi"


def kehamilan_class(val: int) -> str:
    if val < 14000:
        return "Rendah"
    if val <= 19499:
        return "Sedang"
    return "Tinggi"


def round_coords(obj, ndigits=5):
    if isinstance(obj, list):
        if obj and isinstance(obj[0], (int, float)):
            return [round(x, ndigits) for x in obj]
        return [round_coords(x, ndigits) for x in obj]
    return obj


def main():
    with zipfile.ZipFile(DOCX_PATH) as z:
        xml_content = z.read("word/document.xml")
    root = ET.fromstring(xml_content)
    ns = {"w": "http://schemas.openxmlformats.org/wordprocessingml/2006/main"}
    tbl = root.findall(".//w:tbl", ns)[0]
    rows = tbl.findall(".//w:tr", ns)

    records = []
    for row in rows[1:36]:
        cells = ["".join(tc.itertext()).strip().replace("\n", " ") for tc in row.findall(".//w:tc", ns)]
        no = int(cells[0])
        nama = cells[1]
        tfr_2024 = parse_id_float(cells[2])
        tfr_2025 = parse_id_float(cells[3])
        kat_tfr_2025 = cells[4]
        hamil_2024 = parse_id_int(cells[5])
        hamil_2025 = parse_id_int(cells[6])
        kat_hamil_2025 = cells[7]

        records.append({
            "no": no,
            "kab_kota": nama,
            "tfr_2024": tfr_2024,
            "tfr_2025": tfr_2025,
            "kategori_tfr_2024": tfr_class(tfr_2024),
            "kategori_tfr_2025": kat_tfr_2025,
            "delta_tfr": round(tfr_2025 - tfr_2024, 2),
            "ibu_hamil_2024": hamil_2024,
            "ibu_hamil_2025": hamil_2025,
            "kategori_hamil_2024": kehamilan_class(hamil_2024),
            "kategori_hamil_2025": kat_hamil_2025,
            "delta_hamil": hamil_2025 - hamil_2024,
            "persen_delta_hamil": round(((hamil_2025 - hamil_2024) / hamil_2024) * 100, 2),
        })

    assert len(records) == 35, f"Expected 35 records, got {len(records)}"

    payload = {
        "meta": {
            "judul": "Analisis Spasial Total Fertility Rate terhadap Jumlah Kehamilan di Provinsi Jawa Tengah Berbasis Sistem Informasi Geografis",
            "provinsi": "Jawa Tengah",
            "jumlah_wilayah": 35,
            "tahun": [2024, 2025],
            "sumber_utama": "Tabel 1 Artikel SENS 11 (Semarang, 22 Desember 2026); Data Ibu Hamil: Kemenkes RI (2021–2025, hlm. 535 & 915); Konteks TFR Provinsi SUPAS 2025 BPS Jateng: 2,05",
            "klasifikasi": {
                "tfr": {"Rendah": "< 2,00", "Sedang": "2,00–2,10", "Tinggi": ">= 2,11"},
                "ibu_hamil": {"Rendah": "< 14.000 jiwa", "Sedang": "14.000–19.499 jiwa", "Tinggi": ">= 19.500 jiwa"},
            },
            "statistik": {
                "tfr_2024": {"mean": 2.03, "median": 2.05, "sd": 0.12, "min": 1.76, "max": 2.19},
                "tfr_2025": {"mean": 2.04, "median": 2.05, "sd": 0.13, "min": 1.77, "max": 2.21},
                "ibu_hamil_2024": {"total": 614681, "mean": 17562, "median": 17481, "sd": 8157, "min": 1726, "max": 35423},
                "ibu_hamil_2025": {"total": 610496, "mean": 17443, "median": 17318, "sd": 8080, "min": 1730, "max": 35000},
            },
            "korelasi": {
                "tfr_2024_vs_2025": {"pearson_r": 0.98, "spearman_rho": 0.97},
                "hamil_2024_vs_2025": {"pearson_r": 0.9996, "spearman_rho": 0.9986},
                "tfr_vs_hamil_2024": {"pearson_r": 0.33, "pearson_p": 0.053, "spearman_rho": 0.31, "spearman_p": 0.072},
                "tfr_vs_hamil_2025": {"pearson_r": 0.30, "pearson_p": 0.081, "spearman_rho": 0.28, "spearman_p": 0.102},
            },
            "tabulasi_silang_2025": {
                "Tinggi": {"Tinggi": 6, "Sedang": 4, "Rendah": 2, "Jumlah": 12},
                "Sedang": {"Tinggi": 4, "Sedang": 5, "Rendah": 4, "Jumlah": 13},
                "Rendah": {"Tinggi": 2, "Sedang": 4, "Rendah": 4, "Jumlah": 10},
                "Jumlah": {"Tinggi": 12, "Sedang": 13, "Rendah": 10, "Jumlah": 35},
            },
        },
        "data": records,
    }

    with open(OUT_DIR / "dataset.json", "w", encoding="utf-8") as f:
        json.dump(payload, f, ensure_ascii=False, indent=2)

    fieldnames = list(records[0].keys())
    with open(OUT_DIR / "dataset.csv", "w", encoding="utf-8", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(records)

    by_name = {r["kab_kota"]: r for r in records}
    with open(GEOJSON_IN, encoding="utf-8") as f:
        gj = json.load(f)

    matched = 0
    unmatched = []
    for feat in gj["features"]:
        name = feat["properties"].get("WADMKK", "").strip()
        if name in by_name:
            feat["properties"] = {"WADMKK": name, **by_name[name]}
            matched += 1
        else:
            unmatched.append(name)
        feat["geometry"]["coordinates"] = round_coords(feat["geometry"]["coordinates"], 5)

    assert matched == 35 and not unmatched, f"Matched {matched}, unmatched: {unmatched}"

    with open(OUT_DIR / "jateng.geojson", "w", encoding="utf-8") as f:
        json.dump(gj, f, ensure_ascii=False, separators=(",", ":"))

    print(f"OK: {len(records)} rows written to dataset.json, dataset.csv, jateng.geojson")
    print(f"Total Ibu Hamil 2024: {sum(r['ibu_hamil_2024'] for r in records)}")
    print(f"Total Ibu Hamil 2025: {sum(r['ibu_hamil_2025'] for r in records)}")


if __name__ == "__main__":
    main()
