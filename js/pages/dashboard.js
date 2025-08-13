// js/pages/dashboard.js
window.PageModules = window.PageModules || {};
window.PageModules.dashboard = {
  init() {
    const Store = window.RMV?.Store;
    const Utils = window.RMV?.Utils;
    const UI = window.RMV?.UI;

    if (!Store || !Utils) return;

    // KPIs
    const total = (Store.parts || []).reduce(
      (s, p) => s + (p.quantity || 0) * (p.unitCost || 0),
      0
    );
    const elTotal = document.getElementById("totalInventoryValue");
    if (elTotal) elTotal.textContent = Utils.formatCurrency(total);

    const active = (Store.projects || []).filter(
      (p) => p.status === "active"
    ).length;
    const elActive = document.getElementById("activeProjects");
    if (elActive) elActive.textContent = active;

    const low = (Store.parts || []).filter(
      (p) => p.quantity <= p.minQuantity
    ).length;
    const elLow = document.getElementById("lowStockItems");
    if (elLow) elLow.textContent = low;

    const avgLead = Math.round(
      (Store.suppliers || []).reduce((s, x) => s + (x.leadTime || 0), 0) /
        Math.max(1, (Store.suppliers || []).length)
    );
    const elLead = document.getElementById("avgLeadTime");
    if (elLead) elLead.textContent = `${avgLead} days`;

    // Alerts
    const alerts = document.getElementById("stockAlerts");
    if (alerts) {
      const lows = (Store.parts || []).filter(
        (p) => p.quantity <= p.minQuantity
      );
      if (!lows.length)
        alerts.innerHTML = `<div style="padding:18px;color:var(--gray-500)">All items are well stocked</div>`;
      else
        alerts.innerHTML = lows
          .slice(0, 6)
          .map(
            (p) =>
              `<div class="alert-item"><div class="alert-icon"><i class="fas fa-exclamation-triangle"></i></div><div class="alert-content"><h4>${Utils.escape(
                p.name
              )}</h4><p>Only ${p.quantity} ${Utils.escape(
                p.unit || ""
              )} left (Min: ${p.minQuantity})</p></div></div>`
          )
          .join("");
    }

    // Recent activities
    const recent = document.getElementById("recentActivities");
    if (recent) {
      const usage = (Store.usage || []).slice().reverse().slice(0, 6);
      if (!usage.length)
        recent.innerHTML = `<div style="padding:12px;color:var(--gray-500)">No recent activities</div>`;
      else
        recent.innerHTML = usage
          .map((u) => {
            const part =
              (Store.parts || []).find((x) => x.id === u.partId) || {};
            return `<div class="activity-item"><div class="activity-icon"><i class="fas fa-box"></i></div><div class="activity-content"><h4>${Utils.escape(
              part.name || "Part"
            )}</h4><p>${u.quantity} used — ${Utils.formatDate(
              u.date
            )}</p></div></div>`;
          })
          .join("");
    }

    // Upcoming deliveries (small sample)
    const up = document.getElementById("upcomingDeliveries");
    if (up) {
      up.innerHTML = `<div class="delivery-item"><div class="delivery-content"><h4>MERIT Stainless</h4><p>SS Sheets (10 pcs)</p><small>ETA: ${Utils.formatDate(
        "2025-08-15"
      )}</small></div></div>
                      <div class="delivery-item"><div class="delivery-content"><h4>IB COM Kitchen</h4><p>Pipes 1" (50m)</p><small>ETA: ${Utils.formatDate(
                        "2025-08-18"
                      )}</small></div></div>`;
    }

    // Charts (Chart.js must be loaded in index.html)
    try {
      const mat = document.getElementById("materialUsageChart");
      if (mat && typeof Chart !== "undefined") {
        if (window.RMV.UI.charts && window.RMV.UI.charts.material)
          window.RMV.UI.charts.material.destroy();
        window.RMV.UI.charts = window.RMV.UI.charts || {};
        window.RMV.UI.charts.material = new Chart(mat.getContext("2d"), {
          type: "bar",
          data: {
            labels: [
              "Blue Moon Cafe",
              "Taguig Hotel",
              "Sweet Crust",
              "Metro Plaza",
              "Bay View",
            ],
            datasets: [
              {
                label: "Material Usage",
                data: [120, 89, 67, 45, 32],
                borderRadius: 6,
              },
            ],
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
          },
        });
      }

      const sctx = document.getElementById("stockMovementChart");
      if (sctx && typeof Chart !== "undefined") {
        if (window.RMV.UI.charts && window.RMV.UI.charts.stock)
          window.RMV.UI.charts.stock.destroy();
        const labels = [];
        const data = [];
        for (let i = 29; i >= 0; i--) {
          const d = new Date();
          d.setDate(d.getDate() - i);
          labels.push(
            d.toLocaleDateString("en-PH", { month: "short", day: "numeric" })
          );
          data.push(Math.floor(Math.random() * 50) + 10);
        }
        window.RMV.UI.charts.stock = new Chart(sctx.getContext("2d"), {
          type: "line",
          data: { labels, datasets: [{ data, fill: true, tension: 0.35 }] },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
          },
        });
      }
    } catch (e) {
      console.warn("Chart error", e);
    }
  },
};
