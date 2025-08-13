// js/pages/reports.js
window.PageModules = window.PageModules || {};
window.PageModules.reports = {
  init() {
    const Store = window.RMV?.Store;
    const Utils = window.RMV?.Utils;
    const UI = window.RMV?.UI;
    if (!Store || !Utils || !UI) return;

    // Prepare summary
    const totalParts = (Store.parts || []).length;
    const totalInventoryValue = (Store.parts || []).reduce(
      (s, p) => s + (p.quantity || 0) * (p.unitCost || 0),
      0
    );
    const activeProjects = (Store.projects || []).filter(
      (p) => p.status === "active"
    ).length;
    const lowStock = (Store.parts || []).filter(
      (p) => p.quantity <= p.minQuantity
    ).length;

    const summaryEl = document.getElementById("reportsSummary");
    if (summaryEl) {
      summaryEl.innerHTML = `
        <div class="summary-item"><div>Total parts</div><div>${totalParts}</div></div>
        <div class="summary-item"><div>Total inventory value</div><div>${Utils.formatCurrency(
          totalInventoryValue
        )}</div></div>
        <div class="summary-item"><div>Active projects</div><div>${activeProjects}</div></div>
        <div class="summary-item"><div>Low stock items</div><div>${lowStock}</div></div>
      `;
    }

    // Recent usage list
    const usageEl = document.getElementById("usageList");
    if (usageEl) {
      const usage = (Store.usage || []).slice().reverse().slice(0, 12);
      if (!usage.length)
        usageEl.innerHTML = `<div style="color:var(--gray-500)">No usage records</div>`;
      else
        usageEl.innerHTML = usage
          .map((u) => {
            const part =
              (Store.parts || []).find((p) => p.id === u.partId) || {};
            const project =
              (Store.projects || []).find((pr) => pr.id === u.projectId) || {};
            return `<div style="padding:8px 0;border-bottom:1px solid var(--gray-100)"><div style="font-weight:600">${Utils.escape(
              part.name || "Part"
            )}</div><div class="text-sm" style="color:var(--gray-500)">${
              u.quantity
            } used — ${u.date ? Utils.formatDate(u.date) : "-"} ${
              project.title ? "• " + Utils.escape(project.title) : ""
            }</div></div>`;
          })
          .join("");
    }

    // Page actions for CSV export
    window.PageActions = window.PageActions || {};
    window.PageActions["export-usage"] = function () {
      const usage = Store.usage || [];
      if (!usage.length) {
        UI.toast("No usage data", "warning");
        return;
      }
      const rows = usage.map((u) => {
        const part = (Store.parts || []).find((p) => p.id === u.partId) || {};
        const project =
          (Store.projects || []).find((pr) => pr.id === u.projectId) || {};
        const esc = (v) => `"${String(v || "").replace(/"/g, '""')}"`;
        return [
          esc(u.id),
          esc(part.name || ""),
          esc(project.title || ""),
          u.quantity,
          esc(u.date),
          esc(u.notes || ""),
        ].join(",");
      });
      const csv =
        ["id,part,project,quantity,date,notes"].join(",") +
        "\n" +
        rows.join("\n");
      Utils.download(
        `rmv_usage_${new Date().toISOString().slice(0, 10)}.csv`,
        csv
      );
      UI.toast("Usage exported", "success");
    };

    window.PageActions["export-parts"] = function () {
      const parts = Store.parts || [];
      if (!parts.length) {
        UI.toast("No parts to export", "warning");
        return;
      }
      const rows = parts.map((p) => {
        const sup =
          (Store.suppliers || []).find((s) => s.id === p.supplierId) || {};
        const esc = (v) => `"${String(v || "").replace(/"/g, '""')}"`;
        const total = (p.quantity || 0) * (p.unitCost || 0);
        return [
          esc(p.id),
          esc(p.name),
          esc(p.code),
          p.quantity || 0,
          esc(p.unit || ""),
          p.unitCost || 0,
          total,
          esc(sup.name || ""),
          esc(p.location || ""),
        ].join(",");
      });
      const csv =
        [
          "id,name,code,quantity,unit,unitCost,totalValue,supplier,location",
        ].join(",") +
        "\n" +
        rows.join("\n");
      Utils.download(
        `rmv_parts_${new Date().toISOString().slice(0, 10)}.csv`,
        csv
      );
      UI.toast("Parts exported", "success");
    };
  },
};
