(function () {
  const scatterEl = document.getElementById("scatter-chart");
  const barEl = document.getElementById("top-hamil-chart");
  if (!scatterEl && !barEl) return;
  if (typeof Chart === "undefined") return;

  Chart.defaults.font.family = '"Plus Jakarta Sans", -apple-system, sans-serif';
  Chart.defaults.color = "#374151";

  fetch("../data/web/dataset.json")
    .then((res) => res.json())
    .then((payload) => {
      const rows = payload.data || [];

      if (scatterEl) {
        const points = rows.map((r) => ({
          x: r.tfr_2025,
          y: r.ibu_hamil_2025,
          label: r.kab_kota
        }));
        new Chart(scatterEl, {
          type: "scatter",
          data: {
            datasets: [{
              label: "Kabupaten/Kota (2025)",
              data: points,
              backgroundColor: "rgba(30, 58, 95, 0.78)",
              borderColor: "#1E3A5F",
              pointRadius: 5,
              pointHoverRadius: 7
            }]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: { display: false },
              tooltip: {
                callbacks: {
                  label: (ctx) => {
                    const d = ctx.raw;
                    return `${d.label}: TFR ${d.x.toLocaleString("id-ID", { minimumFractionDigits: 2 })} | ${d.y.toLocaleString("id-ID")} jiwa`;
                  }
                }
              }
            },
            scales: {
              x: {
                title: { display: true, text: "TFR 2025 (anak per wanita)" },
                grid: { color: "#E2E0D8" }
              },
              y: {
                title: { display: true, text: "Jumlah Ibu Hamil 2025 (jiwa)" },
                grid: { color: "#E2E0D8" },
                ticks: {
                  callback: (v) => Number(v).toLocaleString("id-ID")
                }
              }
            }
          }
        });
      }

      if (barEl) {
        const top10 = [...rows].sort((a, b) => b.ibu_hamil_2025 - a.ibu_hamil_2025).slice(0, 10);
        new Chart(barEl, {
          type: "bar",
          data: {
            labels: top10.map((r) => r.kab_kota),
            datasets: [{
              label: "Ibu Hamil 2025 (jiwa)",
              data: top10.map((r) => r.ibu_hamil_2025),
              backgroundColor: "#BD0026",
              borderRadius: 4
            }]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            indexAxis: "y",
            plugins: {
              legend: { display: false },
              tooltip: {
                callbacks: {
                  label: (ctx) => `${Number(ctx.raw).toLocaleString("id-ID")} jiwa`
                }
              }
            },
            scales: {
              x: {
                grid: { color: "#E2E0D8" },
                ticks: {
                  callback: (v) => Number(v).toLocaleString("id-ID")
                }
              },
              y: {
                grid: { display: false }
              }
            }
          }
        });
      }
    })
    .catch((err) => console.error("Analysis chart error:", err));
})();
