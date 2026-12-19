(function () {
  const NAV_ITEMS = [
    {
      label: "Beranda", href: "index.html", id: "beranda",
      icon: '<path d="M3 9.5L12 3l9 6.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>'
    },
    {
      label: "Latar Belakang", href: "pages/latar-belakang.html", id: "latar-belakang",
      icon: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>'
    },
    {
      label: "Peta", href: "pages/peta.html", id: "peta",
      icon: '<polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/><line x1="9" y1="3" x2="9" y2="18"/><line x1="15" y1="6" x2="15" y2="21"/>'
    },
    {
      label: "Analisis Peta", href: "pages/analisis-peta.html", id: "analisis-peta",
      icon: '<line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>'
    },
    {
      label: "Data", href: "pages/data.html", id: "data",
      icon: '<rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="21" x2="9" y2="9"/>'
    },
    {
      label: "Metodologi", href: "pages/metodologi.html", id: "metodologi",
      icon: '<circle cx="12" cy="12" r="3"/><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/>'
    },
    {
      label: "Sitasi", href: "pages/sitasi.html", id: "sitasi",
      icon: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="14" y2="17"/>'
    },
    {
      label: "Tim", href: "pages/tim.html", id: "tim",
      icon: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>'
    },
    {
      label: "Kontak", href: "pages/kontak.html", id: "kontak",
      icon: '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>'
    }
  ];

  const STORAGE_KEY = "sig-sidebar-collapsed";
  const root = document.body.getAttribute("data-root") || ".";
  const activePage = document.body.getAttribute("data-page") || "beranda";
  const activeItem = NAV_ITEMS.find((i) => i.id === activePage) || NAV_ITEMS[0];

  function resolvePath(rel) {
    return root === "." ? rel : `${root}/${rel}`;
  }

  function isDesktop() {
    return window.innerWidth >= 1024;
  }

  function resizeMap() {
    if (window.jatengMap && typeof window.jatengMap.invalidateSize === "function") {
      window.jatengMap.invalidateSize();
    }
  }

  function scheduleMapResize() {
    setTimeout(resizeMap, 320);
  }

  function buildShell() {
    const main = document.querySelector("main");
    if (!main) return;

    const oldHeader = document.getElementById("site-header");
    if (oldHeader) oldHeader.remove();
    const oldFooter = document.getElementById("site-footer");
    if (oldFooter) oldFooter.remove();

    // Restore desktop collapsed preference before mounting
    try {
      if (localStorage.getItem(STORAGE_KEY) === "true" && isDesktop()) {
        document.body.classList.add("sidebar-collapsed");
      }
    } catch (_) {}

    const shell = document.createElement("div");
    shell.className = "app-shell";

    const linksHtml = NAV_ITEMS.map((item) => {
      const cls = item.id === activePage ? "active" : "";
      return `
        <li>
          <a href="${resolvePath(item.href)}" class="${cls}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${item.icon}</svg>
            <span>${item.label}</span>
          </a>
        </li>`;
    }).join("");

    shell.innerHTML = `
      <aside class="sidebar" id="app-sidebar" aria-label="Navigasi utama">
        <div class="sidebar-top-row">
          <a href="${resolvePath("index.html")}" class="sidebar-brand">
            <img src="${resolvePath("assets/img/logo-mark.svg")}" alt="Logo SIG TFR Jateng" width="40" height="40" class="brand-logo">
            <span class="brand-text-wrap">
              <span class="brand-name">SIG TFR Jateng</span>
              <span class="brand-sub">Atlas Demografi</span>
            </span>
          </a>
          <button type="button" class="sidebar-close-btn" id="sidebar-close-btn" aria-label="Tutup navigasi" aria-controls="app-sidebar">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>
        <ul class="sidebar-nav">${linksHtml}</ul>
        <div class="sidebar-footer">Data spasial sebagai dasar perencanaan kependudukan.</div>
      </aside>
      <div class="sidebar-backdrop" id="sidebar-backdrop"></div>
      <div class="main-area" id="main-area">
        <header class="topbar">
          <div class="topbar-left">
            <button type="button" class="sidebar-toggle-btn" id="sidebar-toggle-btn" aria-label="Buka atau tutup sidebar" aria-controls="app-sidebar" aria-expanded="true">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                <rect x="3" y="3" width="18" height="18" rx="2"></rect>
                <line x1="9" y1="3" x2="9" y2="21"></line>
              </svg>
            </button>
            <span class="topbar-title">${activeItem.label}</span>
          </div>
          <span class="topbar-meta">Provinsi Jawa Tengah &middot; 2024–2025</span>
        </header>
        <div id="main-slot"></div>
        <footer class="site-footer">
          <div class="container footer-inner">
            <span style="display:inline-flex;align-items:center;gap:0.5rem;">
              <img src="${resolvePath("assets/img/logo-mark.svg")}" alt="" width="24" height="24" aria-hidden="true">
              <span><strong>SIG TFR Jateng</strong> &mdash; Atlas Demografi Spasial</span>
            </span>
            <span>35 Kabupaten/Kota &middot; 2024–2025</span>
          </div>
        </footer>
      </div>
    `;

    document.body.insertBefore(shell, main);
    const slot = shell.querySelector("#main-slot");
    slot.parentNode.replaceChild(main, slot);

    const sidebar = document.getElementById("app-sidebar");
    const backdrop = document.getElementById("sidebar-backdrop");
    const toggleBtn = document.getElementById("sidebar-toggle-btn");
    const closeBtn = document.getElementById("sidebar-close-btn");

    function updateAria() {
      if (!toggleBtn) return;
      if (isDesktop()) {
        const collapsed = document.body.classList.contains("sidebar-collapsed");
        toggleBtn.setAttribute("aria-expanded", String(!collapsed));
      } else {
        const open = sidebar.classList.contains("open");
        toggleBtn.setAttribute("aria-expanded", String(open));
      }
    }

    function closeMobileDrawer() {
      sidebar.classList.remove("open");
      backdrop.classList.remove("show");
      updateAria();
      scheduleMapResize();
    }

    function toggleSidebar() {
      if (isDesktop()) {
        const collapsed = document.body.classList.toggle("sidebar-collapsed");
        try { localStorage.setItem(STORAGE_KEY, String(collapsed)); } catch (_) {}
      } else {
        const open = sidebar.classList.toggle("open");
        backdrop.classList.toggle("show", open);
      }
      updateAria();
      scheduleMapResize();
    }

    if (toggleBtn) toggleBtn.addEventListener("click", toggleSidebar);
    if (closeBtn) {
      closeBtn.addEventListener("click", () => {
        if (isDesktop()) {
          document.body.classList.add("sidebar-collapsed");
          try { localStorage.setItem(STORAGE_KEY, "true"); } catch (_) {}
          updateAria();
          scheduleMapResize();
        } else {
          closeMobileDrawer();
        }
      });
    }
    if (backdrop) backdrop.addEventListener("click", closeMobileDrawer);

    sidebar.addEventListener("transitionend", resizeMap);
    sidebar.querySelectorAll(".sidebar-nav a").forEach((link) => {
      link.addEventListener("click", () => {
        if (!isDesktop()) closeMobileDrawer();
      });
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && sidebar.classList.contains("open")) {
        closeMobileDrawer();
      }
    });

    window.addEventListener("resize", () => {
      if (isDesktop()) {
        backdrop.classList.remove("show");
        sidebar.classList.remove("open");
      }
      updateAria();
    });

    updateAria();
  }

  buildShell();
})();
