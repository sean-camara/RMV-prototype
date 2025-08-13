/* script.js — Core app, PageLoader, Store, UI
   Works with your index.html and global styles.css
*/
document.addEventListener("DOMContentLoaded", () => {
  // ====== UTILITIES ======
  const Utils = {
    id() {
      return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    },
    escape(s = "") {
      const d = document.createElement("div");
      d.textContent = s;
      return d.innerHTML;
    },
    formatCurrency(v = 0) {
      try {
        return new Intl.NumberFormat("en-PH", {
          style: "currency",
          currency: "PHP",
        }).format(v);
      } catch {
        return "₱" + Number(v).toFixed(2);
      }
    },
    formatDate(d) {
      if (!d) return "";
      try {
        return new Intl.DateTimeFormat("en-PH", {
          year: "numeric",
          month: "short",
          day: "numeric",
        }).format(new Date(d));
      } catch {
        return d;
      }
    },
    debounce(fn, ms = 250) {
      let t;
      return (...a) => {
        clearTimeout(t);
        t = setTimeout(() => fn(...a), ms);
      };
    },
    download(name, content, mime = "text/csv") {
      const blob = new Blob([content], { type: mime });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    },
  };

  // ====== SIMPLE DATA STORE (localStorage-backed) ======
  const KEYS = {
    parts: "rmv_parts_v2",
    projects: "rmv_projects_v2",
    usage: "rmv_usage_v2",
    suppliers: "rmv_suppliers_v2",
    settings: "rmv_settings_v2",
  };

  const Store = {
    init() {
      this.parts = this._load(KEYS.parts, this._sampleParts());
      this.projects = this._load(KEYS.projects, this._sampleProjects());
      this.usage = this._load(KEYS.usage, this._sampleUsage());
      this.suppliers = this._load(KEYS.suppliers, this._sampleSuppliers());
      this.settings = this._load(KEYS.settings, this._defaultSettings());
      this.persist();
    },
    persist() {
      try {
        localStorage.setItem(KEYS.parts, JSON.stringify(this.parts));
        localStorage.setItem(KEYS.projects, JSON.stringify(this.projects));
        localStorage.setItem(KEYS.usage, JSON.stringify(this.usage));
        localStorage.setItem(KEYS.suppliers, JSON.stringify(this.suppliers));
        localStorage.setItem(KEYS.settings, JSON.stringify(this.settings));
      } catch (e) {
        console.warn("Persist failed", e);
      }
    },
    _load(key, fallback) {
      try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
      } catch (e) {
        return fallback;
      }
    },

    // --- sample data (small) ---
    _sampleParts() {
      return [
        {
          id: "part_1",
          name: "Stainless Steel Sheet 2mm (Grade 304)",
          code: "SS-SHT-304-2MM",
          category: "sheets",
          unit: "sheet",
          quantity: 45,
          minQuantity: 15,
          unitCost: 2850,
          supplierId: "sup_1",
          leadTime: 7,
          location: "Warehouse A",
          description: "High-grade stainless steel sheets",
        },
        {
          id: "part_2",
          name: 'Stainless Steel Pipe 1" Schedule 40',
          code: "SS-PIP-1-SCH40",
          category: "pipes",
          unit: "meter",
          quantity: 180,
          minQuantity: 50,
          unitCost: 220,
          supplierId: "sup_2",
          leadTime: 10,
          location: "Warehouse B",
          description: "1-inch pipe",
        },
        {
          id: "part_3",
          name: "Angle Bar 25mm x 25mm x 3mm",
          code: "SS-ANG-25X25X3",
          category: "angles",
          unit: "meter",
          quantity: 96,
          minQuantity: 30,
          unitCost: 150,
          supplierId: "sup_3",
          leadTime: 5,
          location: "Warehouse A",
          description: "Angle bars",
        },
        {
          id: "part_4",
          name: 'Commercial Sink Basin 18"x18"',
          code: "SINK-COM-18X18",
          category: "fittings",
          unit: "piece",
          quantity: 12,
          minQuantity: 5,
          unitCost: 3200,
          supplierId: "sup_1",
          leadTime: 12,
          location: "Showroom",
          description: "Sink basin",
        },
        {
          id: "part_5",
          name: "Stainless Steel Bolts M8x30 (Box of 100)",
          code: "BOLT-SS-M8X30-100",
          category: "hardware",
          unit: "box",
          quantity: 8,
          minQuantity: 12,
          unitCost: 380,
          supplierId: "sup_4",
          leadTime: 3,
          location: "Parts Storage",
          description: "Bolts",
        },
      ];
    },
    _sampleProjects() {
      return [
        {
          id: "proj_1",
          title: "Blue Moon Cafe Kitchen Renovation",
          client: "Blue Moon Cafe Inc.",
          status: "active",
          startDate: "2025-06-15",
          endDate: "2025-07-30",
          budget: 450000,
          progress: 65,
        },
        {
          id: "proj_2",
          title: "Taguig Bay Hotel Commercial Kitchen",
          client: "Taguig Bay Hotel",
          status: "planning",
          startDate: "2025-08-01",
          endDate: "2025-09-15",
          budget: 750000,
          progress: 15,
        },
        {
          id: "proj_3",
          title: "Sweet Crust Bakery Equipment Installation",
          client: "Sweet Crust Bakery",
          status: "completed",
          startDate: "2025-05-01",
          endDate: "2025-05-28",
          budget: 280000,
          progress: 100,
        },
      ];
    },
    _sampleUsage() {
      return [
        {
          id: Utils.id(),
          projectId: "proj_1",
          partId: "part_1",
          quantity: 8,
          date: "2025-08-10T14:30:00Z",
          notes: "Used for tops",
        },
        {
          id: Utils.id(),
          projectId: "proj_2",
          partId: "part_4",
          quantity: 3,
          date: "2025-08-09T09:15:00Z",
          notes: "Prep area",
        },
      ];
    },
    _sampleSuppliers() {
      return [
        {
          id: "sup_1",
          name: "MERIT Stainless Steel Inc.",
          contact: "sales@merit.ph",
          phone: "+63 2 8123 4567",
          leadTime: 7,
        },
        {
          id: "sup_2",
          name: "IB COM Kitchen Equipment Corp.",
          contact: "orders@ibcom.ph",
          phone: "+63 2 8234 5678",
          leadTime: 10,
        },
        {
          id: "sup_3",
          name: "ANRO Stainless Fabrication",
          contact: "support@anro.ph",
          phone: "+63 2 8345 6789",
          leadTime: 5,
        },
        {
          id: "sup_4",
          name: "Metro Hardware Supplies",
          contact: "info@metrohardware.ph",
          phone: "+63 2 8456 7890",
          leadTime: 3,
        },
      ];
    },
    _defaultSettings() {
      return {
        company: { name: "RMV Stainless Steel" },
        currency: "PHP",
        timezone: "Asia/Manila",
      };
    },
  };

  // ====== Page Modules registry (pages register themselves) ======
  window.PageModules = window.PageModules || {};

  // ====== PageLoader: fetch HTML, load CSS, load page JS (as script tag) ======
  const PageLoader = {
    current: null,
    cssLinkId: "page-css",
    scriptTagId: "page-script",
    async load(pageName) {
      if (!pageName) return;
      // if same page -> still reload to update content (unless you want skip)
      this.current = pageName;

      const container = document.querySelector(".page-content");
      if (!container) {
        console.error(".page-content not found");
        return;
      }

      // fetch html
      try {
        const res = await fetch(`pages/${pageName}.html`);
        if (!res.ok) throw new Error("Failed to load page html: " + pageName);
        const html = await res.text();
        container.innerHTML = html;
      } catch (err) {
        console.error(err);
        container.innerHTML = `<div style="padding:20px">Failed to load page: ${Utils.escape(
          pageName
        )}</div>`;
        return;
      }

      // swap css: remove old, attach new
      const old = document.getElementById(this.cssLinkId);
      if (old) old.remove();
      const cssHref = `css/pages/${pageName}.css`;
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = cssHref;
      link.id = this.cssLinkId;
      document.head.appendChild(link);

      // remove previous page script (if any)
      const oldScript = document.querySelector(`script[data-page-script]`);
      if (oldScript) oldScript.remove();

      // attach page script (if present)
      const scriptSrc = `js/pages/${pageName}.js`;
      // create script tag and append; page script should register: window.PageModules[pageName] = { init: fn }
      const s = document.createElement("script");
      s.src = scriptSrc;
      s.defer = true;
      s.setAttribute("data-page-script", pageName);
      s.addEventListener("load", () => {
        // if module registered, call init
        const mod = window.PageModules[pageName];
        if (mod && typeof mod.init === "function") {
          try {
            mod.init();
          } catch (e) {
            console.warn("Page init error", e);
          }
        }
      });
      s.addEventListener("error", () => {
        // script missing or failed — still ok
        console.info("No page script for", pageName);
      });
      document.body.appendChild(s);

      // update nav active and page title and subtitle (UI helper below will handle)
      UI.updateNavActive(pageName);
    },
  };

  // ====== UI: shared actions (sidebar toggle, modal, toast, search) ======
  const UI = {
    init() {
      this.cache();
      this.bind();
      this.updateNavActive("dashboard"); // default active in sidebar
      // expose for page scripts
      window.RMV = window.RMV || {};
      window.RMV.Store = Store;
      window.RMV.Utils = Utils;
      window.RMV.UI = this;
    },

    cache() {
      this.sidebar = document.getElementById("sidebar");
      this.navItems = document.querySelectorAll(".nav-item");
      this.searchInput = document.getElementById("globalSearch");
      this.searchResults = document.getElementById("searchResults");
      this.modalOverlay = document.getElementById("modalOverlay");
      this.modalTitle = document.getElementById("modalTitle");
      this.modalBody = document.getElementById("modalBody");
      this.toastContainer = document.getElementById("toastContainer");
      this.modalClose = document.getElementById("modalClose");
      this.loading = document.getElementById("loadingSpinner");
      this.pageTitleEl = document.getElementById("currentPageTitle");
      this.pageSubtitleEl = document.getElementById("currentPageSubtitle");
    },

    bind() {
      // navigation clicks (delegated)
      document.addEventListener("click", (e) => {
        const nav = e.target.closest("[data-page]");
        if (nav) {
          e.preventDefault();
          const page = nav.dataset.page;
          PageLoader.load(page);
          return;
        }
        const action = e.target.closest("[data-action]");
        if (action) {
          e.preventDefault();
          const act = action.dataset.action;
          // allow page-specific action handlers via window.PageActions
          if (
            window.PageActions &&
            typeof window.PageActions[act] === "function"
          ) {
            window.PageActions[act](action);
          } else {
            // handle common actions
            this.handleCommonAction(act, action);
          }
        }
      });

      // sidebar collapse toggle
      const sidebarToggle = document.getElementById("sidebarToggle");
      if (sidebarToggle) {
        sidebarToggle.addEventListener("click", () => {
          if (!this.sidebar) return;
          const isCollapsed = this.sidebar.classList.toggle("collapsed");

          // If it was open on mobile, close it
          this.sidebar.classList.remove("open");

          // add a body helper class (optional but useful)
          document.body.classList.toggle("sidebar-collapsed", isCollapsed);

          // small reflow
          window.dispatchEvent(new Event("resize"));
        });
      }

      // mobile menu
      const mobileMenuBtn = document.getElementById("mobileMenuBtn");
      if (mobileMenuBtn)
        mobileMenuBtn.addEventListener(
          "click",
          () => this.sidebar && this.sidebar.classList.toggle("open")
        );

      // search input
      if (this.searchInput)
        this.searchInput.addEventListener(
          "input",
          Utils.debounce((e) => this.onSearch(e), 220)
        );
      document.addEventListener("click", (ev) => {
        if (!ev.target.closest(".search-container") && this.searchResults)
          this.searchResults.style.display = "none";
      });

      // modal close
      if (this.modalClose)
        this.modalClose.addEventListener("click", () => this.closeModal());
      if (this.modalOverlay)
        this.modalOverlay.addEventListener("click", (ev) => {
          if (ev.target === this.modalOverlay) this.closeModal();
        });
      document.addEventListener("keydown", (ev) => {
        if (ev.key === "Escape") this.closeModal();
      });
    },

    // common action handler placeholder
    handleCommonAction(actionName, el) {
      // e.g., data-action="export-inventory"
      if (actionName === "export-inventory") {
        // find page module export function or fallback
        if (
          window.PageActions &&
          typeof window.PageActions["export-inventory"] === "function"
        ) {
          window.PageActions["export-inventory"](el);
        } else {
          // default CSV export of parts
          const parts = Store.parts || [];
          if (!parts.length) {
            this.toast("No inventory to export", "warning");
            return;
          }
          const headers = [
            "Name",
            "Code",
            "Category",
            "Quantity",
            "Unit",
            "UnitCost",
            "TotalValue",
            "Supplier",
            "Location",
          ];
          const rows = parts.map((p) => {
            const sup =
              (Store.suppliers || []).find((s) => s.id === p.supplierId) || {};
            const total = (p.quantity || 0) * (p.unitCost || 0);
            const esc = (v) => `"${String(v || "").replace(/"/g, '""')}"`;
            return [
              esc(p.name),
              esc(p.code),
              p.category || "",
              p.quantity || 0,
              p.unit || "",
              p.unitCost || 0,
              total,
              esc(sup.name || ""),
              esc(p.location || ""),
            ].join(",");
          });
          const csv = headers.join(",") + "\n" + rows.join("\n");
          Utils.download(
            `rmv_inventory_${new Date().toISOString().slice(0, 10)}.csv`,
            csv
          );
          this.toast("Inventory exported", "success");
        }
      }
    },

    updateNavActive(pageName) {
      // nav
      document
        .querySelectorAll(".nav-item")
        .forEach((n) => n.classList.remove("active"));
      const activeNav = document.querySelector(`[data-page="${pageName}"]`);
      if (activeNav) activeNav.classList.add("active");
      // page title/subtitle
      const titles = {
        dashboard: { title: "Dashboard", subtitle: "Overview & Analytics" },
        inventory: { title: "Inventory", subtitle: "Manage parts & materials" },
        fabrication: {
          title: "Fabrication",
          subtitle: "Track orders & progress",
        },
        projects: {
          title: "Projects",
          subtitle: "Client projects & management",
        },
        reports: { title: "Reports", subtitle: "Analytics & insights" },
        settings: { title: "Settings", subtitle: "System configuration" },
      };
      const info = titles[pageName] || { title: pageName, subtitle: "" };
      if (this.pageTitleEl) this.pageTitleEl.textContent = info.title;
      if (this.pageSubtitleEl) this.pageSubtitleEl.textContent = info.subtitle;
    },

    // simple modal and toast
    showModal(title, html) {
      if (!this.modalOverlay) return;
      if (this.modalTitle) this.modalTitle.textContent = title || "";
      if (this.modalBody) this.modalBody.innerHTML = html || "";
      this.modalOverlay.classList.add("active");
      // focus first input
      setTimeout(() => {
        const f = this.modalBody.querySelector(
          "input, textarea, select, button"
        );
        if (f) f.focus();
      }, 150);
    },
    closeModal() {
      this.modalOverlay && this.modalOverlay.classList.remove("active");
    },

    toast(msg = "", type = "info", time = 3500) {
      if (!this.toastContainer) return;
      const t = document.createElement("div");
      t.className = "toast " + (type || "");
      t.innerHTML = `<div class="toast-content"><p>${Utils.escape(
        msg
      )}</p></div>`;
      this.toastContainer.appendChild(t);
      setTimeout(() => {
        t.style.opacity = "0";
        setTimeout(() => t.remove(), 240);
      }, time);
    },

    onSearch(e) {
      const q = (e.target.value || "").trim().toLowerCase();
      if (!this.searchResults) return;
      if (q.length < 2) {
        this.searchResults.style.display = "none";
        return;
      }
      // search parts & projects
      const results = [];
      (Store.parts || []).forEach((p) => {
        const t = `${p.name} ${p.code} ${p.description || ""}`.toLowerCase();
        if (t.includes(q))
          results.push({
            type: "part",
            item: p,
            title: p.name,
            subtitle: `Code: ${p.code}`,
          });
      });
      (Store.projects || []).forEach((pr) => {
        const t = `${pr.title} ${pr.client}`.toLowerCase();
        if (t.includes(q))
          results.push({
            type: "project",
            item: pr,
            title: pr.title,
            subtitle: `Client: ${pr.client}`,
          });
      });
      if (!results.length) {
        this.searchResults.innerHTML = `<div style="padding:12px;color:var(--gray-500)">No results found</div>`;
        this.searchResults.style.display = "block";
        return;
      }
      this.searchResults.innerHTML = results
        .slice(0, 8)
        .map(
          (r, i) =>
            `<div class="search-result-item" data-idx="${i}" style="padding:10px;border-bottom:1px solid var(--gray-100);cursor:pointer"><div style="font-weight:600">${Utils.escape(
              r.title
            )}</div><div class="text-sm" style="color:var(--gray-500)">${Utils.escape(
              r.subtitle
            )}</div></div>`
        )
        .join("");
      this.searchResults.style.display = "block";
      Array.from(
        this.searchResults.querySelectorAll(".search-result-item")
      ).forEach((item) =>
        item.addEventListener("click", () => {
          const idx = Number(item.dataset.idx);
          const r = results[idx];
          if (!r) return;
          if (r.type === "part") {
            PageLoader.load("inventory");
            setTimeout(() => {
              const row = document.querySelector(
                `[data-part-id="${r.item.id}"]`
              );
              if (row) {
                row.style.background = "rgba(255,235,205,0.6)";
                setTimeout(() => (row.style.background = ""), 1500);
              }
            }, 300);
          } else {
            PageLoader.load("projects");
          }
          this.searchInput.value = "";
          this.searchResults.style.display = "none";
        })
      );
    },

    showLoading() {
      this.loading && this.loading.classList.add("active");
    },
    hideLoading() {
      this.loading && this.loading.classList.remove("active");
    },
  };

  // init store and UI
  Store.init();
  UI.init();

  // default page load
  PageLoader.load("dashboard");

  // expose utilities for page scripts
  window.RMV = window.RMV || {};
  window.RMV.Store = Store;
  window.RMV.Utils = Utils;
  window.RMV.UI = UI;
});
