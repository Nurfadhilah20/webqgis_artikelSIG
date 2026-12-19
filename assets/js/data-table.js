(function () {
  const tbody = document.getElementById("data-tbody");
  if (!tbody) return;

  let allRows = [];
  let sortCol = "no";
  let sortDir = "asc";

  const searchInput = document.getElementById("search-input");
  const filterTfr = document.getElementById("filter-tfr");
  const filterHamil = document.getElementById("filter-hamil");
  const rowCount = document.getElementById("row-count");
  const downloadBtn = document.getElementById("download-csv");

  function fmtInt(n) {
    return Number(n).toLocaleString("id-ID");
  }

  function fmtTfr(n) {
    return Number(n).toLocaleString("id-ID", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function tfrBadge(cat) {
    if (cat === "Tinggi") return "badge-high";
    if (cat === "Sedang") return "badge-mid";
    return "badge-low";
  }

  function hamilBadge(cat) {
    if (cat === "Tinggi") return "badge-hamil-high";
    if (cat === "Sedang") return "badge-hamil-mid";
    return "badge-hamil-low";
  }

  function getFiltered() {
    const q = (searchInput?.value || "").trim().toLowerCase();
    const t = filterTfr?.value || "";
    const h = filterHamil?.value || "";

    return allRows
      .filter((r) => {
        if (q && !r.kab_kota.toLowerCase().includes(q)) return false;
        if (t && r.kategori_tfr_2025 !== t) return false;
        if (h && r.kategori_hamil_2025 !== h) return false;
        return true;
      })
      .sort((a, b) => {
        const va = a[sortCol];
        const vb = b[sortCol];
        let cmp = 0;
        if (typeof va === "number" && typeof vb === "number") {
          cmp = va - vb;
        } else {
          cmp = String(va).localeCompare(String(vb), "id");
        }
        return sortDir === "asc" ? cmp : -cmp;
      });
  }

  function render() {
    const rows = getFiltered();
    if (rowCount) {
      rowCount.textContent = `Menampilkan ${rows.length} dari ${allRows.length} kabupaten/kota`;
    }
    tbody.innerHTML = rows.map((r) => `
      <tr>
        <td class="num">${r.no}</td>
        <td><strong>${r.kab_kota}</strong></td>
        <td class="num">${fmtTfr(r.tfr_2024)}</td>
        <td class="num">${fmtTfr(r.tfr_2025)}</td>
        <td><span class="badge ${tfrBadge(r.kategori_tfr_2025)}">${r.kategori_tfr_2025}</span></td>
        <td class="num">${fmtInt(r.ibu_hamil_2024)}</td>
        <td class="num">${fmtInt(r.ibu_hamil_2025)}</td>
        <td><span class="badge ${hamilBadge(r.kategori_hamil_2025)}">${r.kategori_hamil_2025}</span></td>
      </tr>
    `).join("");
  }

  function downloadCsv() {
    const rows = getFiltered();
    const headers = [
      "no", "kab_kota", "tfr_2024", "tfr_2025", "kategori_tfr_2025",
      "ibu_hamil_2024", "ibu_hamil_2025", "kategori_hamil_2025"
    ];
    const lines = [headers.join(",")];
    rows.forEach((r) => {
      lines.push(headers.map((h) => `"${String(r[h]).replace(/"/g, '""')}"`).join(","));
    });
    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "data_tfr_kehamilan_jateng_2024_2025.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  document.querySelectorAll("th.sortable").forEach((th) => {
    th.addEventListener("click", () => {
      const col = th.getAttribute("data-sort");
      if (sortCol === col) {
        sortDir = sortDir === "asc" ? "desc" : "asc";
      } else {
        sortCol = col;
        sortDir = "asc";
      }
      render();
    });
  });

  if (searchInput) searchInput.addEventListener("input", render);
  if (filterTfr) filterTfr.addEventListener("change", render);
  if (filterHamil) filterHamil.addEventListener("change", render);
  if (downloadBtn) downloadBtn.addEventListener("click", downloadCsv);

  fetch("../data/web/dataset.json")
    .then((res) => res.json())
    .then((payload) => {
      allRows = payload.data || [];
      render();
    })
    .catch((err) => {
      tbody.innerHTML = `<tr><td colspan="8">Gagal memuat dataset. Pastikan halaman diakses melalui server HTTP lokal atau GitHub Pages.</td></tr>`;
      console.error("Dataset load error:", err);
    });
})();
