(function () {
  const mapEl = document.getElementById("map");
  if (!mapEl || typeof L === "undefined") return;

  const DEFAULT_BOUNDS = [[-8.25, 108.55], [-6.35, 111.7]];
  const map = L.map("map", { zoomControl: false }).fitBounds(DEFAULT_BOUNDS);
  window.jatengMap = map;
  L.control.zoom({ position: "bottomright" }).addTo(map);

  // Free basemaps without API keys
  const BASEMAPS = {
    carto: L.tileLayer("https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/">CARTO</a>',
      maxZoom: 12,
      minZoom: 7
    }),
    osm: L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 12,
      minZoom: 7
    }),
    none: null
  };

  let currentBasemap = BASEMAPS.carto.addTo(map);

  // Exact hex palettes extracted from data/raw/*.qgs
  // Inclusive range logic matches QGIS: lowest class (min <= v <= max), others (min < v <= max)
  const LAYER_CONFIG = {
    tfr_2024: {
      key: "tfr_2024",
      catKey: "kategori_tfr_2024",
      type: "tfr",
      year: "2024",
      title: "TFR 2024 (QGIS: Pink–Magenta)",
      classes: [
        { min: -Infinity, max: 1.99, color: "#FEEBE2", label: "Rendah: 1,76–1,99" },
        { min: 1.99, max: 2.10, color: "#F768A1", label: "Sedang: >1,99–2,10" },
        { min: 2.10, max: Infinity, color: "#CF1196", label: "Tinggi: >2,10–2,19" }
      ]
    },
    tfr_2025: {
      key: "tfr_2025",
      catKey: "kategori_tfr_2025",
      type: "tfr",
      year: "2025",
      title: "TFR 2025 (QGIS: Pink–Magenta)",
      classes: [
        { min: -Infinity, max: 2.015, color: "#FEEBE2", label: "Rendah: 1,77–2,01" },
        { min: 2.015, max: 2.115, color: "#F768A1", label: "Sedang: 2,02–2,11" },
        { min: 2.115, max: Infinity, color: "#BE1D81", label: "Tinggi: 2,12–2,21" }
      ]
    },
    hamil_2024: {
      key: "ibu_hamil_2024",
      catKey: "kategori_hamil_2024",
      type: "hamil",
      year: "2024",
      title: "Ibu Hamil 2024 (QGIS: Kuning–Cokelat)",
      classes: [
        { min: -Infinity, max: 14060, color: "#FFFFD4", label: "Rendah: ≤ 14.060 jiwa" },
        { min: 14060, max: 19270, color: "#FE9929", label: "Sedang: 14.061–19.270 jiwa" },
        { min: 19270, max: Infinity, color: "#993404", label: "Tinggi: > 19.270 jiwa" }
      ]
    },
    hamil_2025: {
      key: "ibu_hamil_2025",
      catKey: "kategori_hamil_2025",
      type: "hamil",
      year: "2025",
      title: "Ibu Hamil 2025 (QGIS: Krem–Merah)",
      classes: [
        { min: -Infinity, max: 13999, color: "#FEF0D9", label: "Rendah: < 14.000 jiwa" },
        { min: 13999, max: 19499, color: "#FC8D59", label: "Sedang: 14.000–19.499 jiwa" },
        { min: 19499, max: Infinity, color: "#B30000", label: "Tinggi: ≥ 19.500 jiwa" }
      ]
    }
  };

  let state = {
    activeLayer: "tfr_2025",
    geojson: null,
    layer: null,
    selectedName: null
  };

  function fmtInt(n) {
    return Number(n).toLocaleString("id-ID");
  }

  function fmtTfr(n) {
    return Number(n).toLocaleString("id-ID", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function getClassColor(cfg, val) {
    for (let i = 0; i < cfg.classes.length; i++) {
      const c = cfg.classes[i];
      if (i === 0 ? val <= c.max : val > c.min && val <= c.max) {
        return c.color;
      }
    }
    return cfg.classes[cfg.classes.length - 1].color;
  }

  function getFeatureStyle(feature) {
    const p = feature.properties;
    const cfg = LAYER_CONFIG[state.activeLayer];
    const val = Number(p[cfg.key]);
    const selected = p.kab_kota === state.selectedName;
    return {
      fillColor: getClassColor(cfg, val),
      fillOpacity: 0.88,
      color: selected ? "#16443D" : "#374151",
      weight: selected ? 2.6 : 0.85
    };
  }

  function renderLegend() {
    const el = document.getElementById("map-legend");
    if (!el) return;
    const cfg = LAYER_CONFIG[state.activeLayer];
    const items = [...cfg.classes].reverse().map(
      (c) => `<div class="legend-item"><span class="legend-swatch" style="background:${c.color}"></span><span>${c.label}</span></div>`
    ).join("");
    el.innerHTML = `<div class="legend-title">${cfg.title}</div>${items}`;
  }

  function buildTooltip(p) {
    const cfg = LAYER_CONFIG[state.activeLayer];
    if (cfg.type === "tfr") {
      return `
        <strong>${p.kab_kota}</strong><br>
        <b>TFR ${cfg.year}: ${fmtTfr(p[cfg.key])}</b> (${p[cfg.catKey]})<br>
        Pembanding TFR ${cfg.year === "2024" ? "2025" : "2024"}: ${fmtTfr(cfg.year === "2024" ? p.tfr_2025 : p.tfr_2024)}
      `;
    }
    return `
      <strong>${p.kab_kota}</strong><br>
      <b>Ibu Hamil ${cfg.year}: ${fmtInt(p[cfg.key])} jiwa</b> (${p[cfg.catKey]})<br>
      Pembanding ${cfg.year === "2024" ? "2025" : "2024"}: ${fmtInt(cfg.year === "2024" ? p.ibu_hamil_2025 : p.ibu_hamil_2024)} jiwa
    `;
  }

  function updateDetail(p) {
    const el = document.getElementById("map-detail");
    if (!el) return;
    if (!p) {
      el.innerHTML = `
        <h3>Detail Wilayah</h3>
        <p style="font-size:0.82rem;margin:0;color:var(--color-text-muted);">
          Arahkan kursor atau klik salah satu kabupaten/kota di peta.
        </p>
      `;
      return;
    }
    el.innerHTML = `
      <h3>${p.kab_kota}</h3>
      <div class="detail-row"><span>TFR 2024</span><span>${fmtTfr(p.tfr_2024)}</span></div>
      <div class="detail-row"><span>TFR 2025</span><span>${fmtTfr(p.tfr_2025)}</span></div>
      <div class="detail-row"><span>Kelas TFR 2025</span><span>${p.kategori_tfr_2025}</span></div>
      <div class="detail-row"><span>Ibu Hamil 2024</span><span>${fmtInt(p.ibu_hamil_2024)} jiwa</span></div>
      <div class="detail-row"><span>Ibu Hamil 2025</span><span>${fmtInt(p.ibu_hamil_2025)} jiwa</span></div>
      <div class="detail-row"><span>Kelas Hamil 2025</span><span>${p.kategori_hamil_2025}</span></div>
    `;
  }

  function updateActiveLayerStyles() {
    if (!state.layer) return;
    state.layer.setStyle(getFeatureStyle);
    state.layer.eachLayer((l) => {
      if (l.feature && l.feature.properties) {
        l.setTooltipContent(buildTooltip(l.feature.properties));
      }
    });
    renderLegend();
  }

  function initGeoJson(data) {
    state.geojson = data;
    state.layer = L.geoJSON(data, {
      style: getFeatureStyle,
      onEachFeature: (feature, layer) => {
        layer.bindTooltip(buildTooltip(feature.properties), {
          sticky: true,
          className: "jateng-tooltip"
        });
        layer.on({
          mouseover: (e) => {
            e.target.setStyle({ weight: 2.3, color: "#16443D" });
            if (!L.Browser.ie && !L.Browser.opera && !L.Browser.edge) {
              e.target.bringToFront();
            }
          },
          mouseout: (e) => {
            state.layer.resetStyle(e.target);
          },
          click: () => {
            state.selectedName = feature.properties.kab_kota;
            updateDetail(feature.properties);
            state.layer.setStyle(getFeatureStyle);
          }
        });
      }
    }).addTo(map);
    renderLegend();
    map.fitBounds(state.layer.getBounds(), { padding: [16, 16] });
  }

  document.querySelectorAll("[data-layer]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.activeLayer = btn.getAttribute("data-layer");
      document.querySelectorAll("[data-layer]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      updateActiveLayerStyles();
    });
  });

  const basemapSelect = document.getElementById("basemap-select");
  if (basemapSelect) {
    basemapSelect.addEventListener("change", () => {
      if (currentBasemap) {
        map.removeLayer(currentBasemap);
        currentBasemap = null;
      }
      const key = basemapSelect.value;
      if (BASEMAPS[key]) {
        currentBasemap = BASEMAPS[key].addTo(map);
        if (state.layer) state.layer.bringToFront();
      }
    });
  }

  const resetBtn = document.getElementById("reset-view");
  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      state.selectedName = null;
      updateDetail(null);
      if (state.layer) {
        state.layer.setStyle(getFeatureStyle);
        map.fitBounds(state.layer.getBounds(), { padding: [16, 16] });
      } else {
        map.fitBounds(DEFAULT_BOUNDS);
      }
    });
  }

  fetch("../data/web/jateng.geojson?v=3")
    .then((res) => res.json())
    .then(initGeoJson)
    .catch((err) => {
      const detail = document.getElementById("map-detail");
      if (detail) {
        detail.innerHTML = `<h3>Gagal Memuat Peta</h3><p style="font-size:0.82rem;margin:0;">Jalankan melalui server HTTP lokal atau GitHub Pages agar file GeoJSON dapat dibaca.</p>`;
      }
      console.error("GeoJSON load error:", err);
    });
})();
