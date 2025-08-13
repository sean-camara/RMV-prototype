// js/pages/inventory.js
window.PageModules = window.PageModules || {};
window.PageModules.inventory = {
  init() {
    const Store = window.RMV?.Store;
    const Utils = window.RMV?.Utils;
    const UI = window.RMV?.UI;
    if (!Store || !Utils || !UI) return;

    // helper to render supplier filter
    const supFilter = document.getElementById("supplierFilter");
    if (supFilter) {
      supFilter.innerHTML =
        '<option value="">All Suppliers</option>' +
        (Store.suppliers || [])
          .map(
            (s) => `<option value="${s.id}">${Utils.escape(s.name)}</option>`
          )
          .join("");
    }

    // render table
    const renderTable = (parts) => {
      const tbody = document.getElementById("inventoryTableBody");
      if (!tbody) return;
      const rows = (parts || Store.parts || [])
        .map((p) => {
          const sup =
            (Store.suppliers || []).find((s) => s.id === p.supplierId) || {};
          const total = (p.quantity || 0) * (p.unitCost || 0);
          const status =
            p.quantity === 0
              ? "danger"
              : p.quantity <= p.minQuantity
              ? "warning"
              : "success";
          const statusText =
            p.quantity === 0
              ? "Out of Stock"
              : p.quantity <= p.minQuantity
              ? "Low Stock"
              : "In Stock";
          return `<tr data-part-id="${p.id}">
          <td><div class="font-semibold">${Utils.escape(
            p.name
          )}</div><div class="text-sm" style="color:var(--gray-500)">${Utils.escape(
            p.description || ""
          )}</div></td>
          <td><code style="background:var(--gray-50);padding:4px 6px;border-radius:6px">${Utils.escape(
            p.code
          )}</code></td>
          <td>${p.quantity} ${Utils.escape(
            p.unit || ""
          )}<div class="text-sm" style="color:var(--gray-500)">Min: ${
            p.minQuantity
          }</div></td>
          <td>${Utils.formatCurrency(p.unitCost || 0)}</td>
          <td class="font-semibold">${Utils.formatCurrency(total)}</td>
          <td>${Utils.escape(
            sup.name || "Unknown"
          )}<div class="text-sm" style="color:var(--gray-500)">${
            p.leadTime || "-"
          } days</div></td>
          <td><span class="status-badge ${status}">${statusText}</span></td>
          <td>
            <div class="table-actions">
              <button class="action-btn" data-action="adjust-stock:${
                p.id
              }" title="Adjust stock"><i class="fas fa-edit"></i></button>
              <button class="action-btn" data-action="edit-part:${
                p.id
              }" title="Edit"><i class="fas fa-pen"></i></button>
              <button class="action-btn danger" data-action="delete-part:${
                p.id
              }" title="Delete"><i class="fas fa-trash"></i></button>
            </div>
          </td>
        </tr>`;
        })
        .join("");
      tbody.innerHTML = rows;
    };

    renderTable();

    // filtering
    const applyFilters = () => {
      const cat = document.getElementById("categoryFilter")?.value || "";
      const stock = document.getElementById("stockFilter")?.value || "";
      const sup = document.getElementById("supplierFilter")?.value || "";
      let parts = (Store.parts || []).slice();
      if (cat) parts = parts.filter((p) => p.category === cat);
      if (sup) parts = parts.filter((p) => p.supplierId === sup);
      if (stock) {
        if (stock === "low")
          parts = parts.filter(
            (p) => p.quantity <= p.minQuantity && p.quantity > 0
          );
        if (stock === "out") parts = parts.filter((p) => p.quantity === 0);
        if (stock === "good")
          parts = parts.filter((p) => p.quantity > p.minQuantity);
      }
      renderTable(parts);
    };

    ["categoryFilter", "stockFilter", "supplierFilter"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener("change", applyFilters);
    });

    // register page-specific actions (global small API)
    window.PageActions = window.PageActions || {};

    // helper to re-init dashboard if present
    const refreshDashboard = () => {
      const mod = window.PageModules?.dashboard;
      if (mod && typeof mod.init === "function") {
        // slight delay so the DOM settles if user switches pages quickly
        setTimeout(() => mod.init(), 200);
      }
    };

    // Add Part (shows modal)
    window.PageActions["add-part"] = function () {
      const supplierOptions = (Store.suppliers || [])
        .map((s) => `<option value="${s.id}">${Utils.escape(s.name)}</option>`)
        .join("");
      const html = `
        <form id="addPartForm" style="display:flex;flex-direction:column;gap:10px">
          <div class="input-group"><label>Part Name</label><input id="partName" class="input-field" required></div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
            <div class="input-group"><label>Part Code</label><input id="partCode" class="input-field" required></div>
            <div class="input-group">
              <label>Category</label>
              <select id="partCategory" class="select-input">
                <option value="">Select</option>
                <option value="sheets">Sheets</option>
                <option value="pipes">Pipes</option>
                <option value="angles">Angles</option>
                <option value="fittings">Fittings</option>
                <option value="hardware">Hardware</option>
              </select>
            </div>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px">
            <div class="input-group"><label>Unit</label><input id="partUnit" class="input-field" required></div>
            <div class="input-group"><label>Initial Quantity</label><input id="partQuantity" class="input-field" type="number" min="0" value="0"></div>
            <div class="input-group"><label>Minimum Quantity</label><input id="partMinQuantity" class="input-field" type="number" min="0" value="5"></div>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
            <div class="input-group"><label>Unit Cost (PHP)</label><input id="partCost" class="input-field" type="number" step="0.01" value="0"></div>
            <div class="input-group">
              <label>Supplier</label>
              <select id="partSupplier" class="select-input">
                <option value="">Select Supplier</option>${supplierOptions}
              </select>
            </div>
          </div>
          <div class="input-group"><label>Description</label><textarea id="partDescription" class="input-field" rows="3"></textarea></div>
          <div style="display:flex;justify-content:flex-end;gap:8px">
            <button type="button" class="btn btn-secondary" id="cancelAddPart">Cancel</button>
            <button type="submit" class="btn btn-primary">Add Part</button>
          </div>
        </form>`;
      UI.showModal("Add New Part", html);

      document
        .getElementById("cancelAddPart")
        ?.addEventListener("click", () => UI.closeModal());
      document
        .getElementById("addPartForm")
        ?.addEventListener("submit", (e) => {
          e.preventDefault();
          const name = document.getElementById("partName")?.value?.trim();
          const code = document.getElementById("partCode")?.value?.trim();
          const category = document.getElementById("partCategory")?.value;
          const unit = document.getElementById("partUnit")?.value?.trim();
          const quantity = parseInt(
            document.getElementById("partQuantity")?.value || "0",
            10
          );
          const minQuantity = parseInt(
            document.getElementById("partMinQuantity")?.value || "0",
            10
          );
          const unitCost = parseFloat(
            document.getElementById("partCost")?.value || "0"
          );
          const supplierId = document.getElementById("partSupplier")?.value;
          const description =
            document.getElementById("partDescription")?.value || "";
          if (!name || !code || !unit) {
            UI.toast("Please fill required fields", "danger");
            return;
          }
          if ((Store.parts || []).find((p) => p.code === code)) {
            UI.toast("Part code exists", "danger");
            return;
          }
          const newPart = {
            id: Utils.id(),
            name,
            code,
            category,
            unit,
            quantity,
            minQuantity,
            unitCost,
            supplierId,
            description,
            location: "Warehouse A",
            leadTime:
              Store.suppliers.find((s) => s.id === supplierId)?.leadTime || 7,
          };
          Store.parts.push(newPart);
          Store.persist();
          UI.toast("Part added", "success");
          UI.closeModal();
          renderTable();
          refreshDashboard();
        });
    };

    // edit, delete, adjust actions will be handled by core click delegation
    window.PageActions["edit-part"] = function (el) {
      const id = (el.dataset.action || "").split(":")[1];
      const p = (Store.parts || []).find((x) => x.id === id);
      if (!p) {
        UI.toast("Part not found", "danger");
        return;
      }
      const supplierOptions = (Store.suppliers || [])
        .map(
          (s) =>
            `<option value="${s.id}" ${
              s.id === p.supplierId ? "selected" : ""
            }>${Utils.escape(s.name)}</option>`
        )
        .join("");
      const html = `<form id="editPartForm">
        <div class="input-group"><label>Part Name</label><input id="partName" class="input-field" value="${Utils.escape(
          p.name
        )}" required></div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
          <div class="input-group"><label>Part Code</label><input id="partCode" class="input-field" value="${Utils.escape(
            p.code
          )}" required></div>
          <div class="input-group"><label>Category</label>
            <select id="partCategory" class="select-input">
              <option value="">Select</option>
              <option value="sheets" ${
                p.category === "sheets" ? "selected" : ""
              }>Sheets</option>
              <option value="pipes" ${
                p.category === "pipes" ? "selected" : ""
              }>Pipes</option>
              <option value="angles" ${
                p.category === "angles" ? "selected" : ""
              }>Angles</option>
              <option value="fittings" ${
                p.category === "fittings" ? "selected" : ""
              }>Fittings</option>
              <option value="hardware" ${
                p.category === "hardware" ? "selected" : ""
              }>Hardware</option>
            </select>
          </div>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px">
          <div class="input-group"><label>Unit</label><input id="partUnit" class="input-field" value="${Utils.escape(
            p.unit
          )}" required></div>
          <div class="input-group"><label>Quantity</label><input id="partQuantity" class="input-field" type="number" value="${
            p.quantity
          }"></div>
          <div class="input-group"><label>Min Quantity</label><input id="partMinQuantity" class="input-field" type="number" value="${
            p.minQuantity
          }"></div>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
          <div class="input-group"><label>Unit Cost</label><input id="partCost" class="input-field" type="number" step="0.01" value="${
            p.unitCost
          }"></div>
          <div class="input-group"><label>Supplier</label><select id="partSupplier" class="select-input"><option value="">Select</option>${supplierOptions}</select></div>
        </div>
        <div class="input-group"><label>Description</label><textarea id="partDescription" class="input-field" rows="3">${Utils.escape(
          p.description || ""
        )}</textarea></div>
        <div style="display:flex;justify-content:flex-end;gap:8px">
          <button type="button" class="btn btn-secondary" id="cancelEditPart">Cancel</button>
          <button type="submit" class="btn btn-primary">Save</button>
        </div></form>`;
      UI.showModal("Edit Part", html);
      document
        .getElementById("cancelEditPart")
        ?.addEventListener("click", () => UI.closeModal());
      document
        .getElementById("editPartForm")
        ?.addEventListener("submit", (e) => {
          e.preventDefault();
          const name = document.getElementById("partName")?.value?.trim();
          const code = document.getElementById("partCode")?.value?.trim();
          const category = document.getElementById("partCategory")?.value;
          const unit = document.getElementById("partUnit")?.value?.trim();
          const quantity = parseInt(
            document.getElementById("partQuantity")?.value || "0",
            10
          );
          const minQuantity = parseInt(
            document.getElementById("partMinQuantity")?.value || "0",
            10
          );
          const unitCost = parseFloat(
            document.getElementById("partCost")?.value || "0"
          );
          const supplierId = document.getElementById("partSupplier")?.value;
          const description =
            document.getElementById("partDescription")?.value || "";
          if (!name || !code || !unit) {
            UI.toast("Please fill required fields", "danger");
            return;
          }
          if (
            (Store.parts || []).find((x) => x.code === code && x.id !== p.id)
          ) {
            UI.toast("Code exists", "danger");
            return;
          }
          Object.assign(p, {
            name,
            code,
            category,
            unit,
            quantity,
            minQuantity,
            unitCost,
            supplierId,
            description,
          });
          Store.persist();
          UI.toast("Part updated", "success");
          UI.closeModal();
          renderTable();
          refreshDashboard();
        });
    };

    window.PageActions["delete-part"] = function (el) {
      const id = (el.dataset.action || "").split(":")[1];
      const p = (Store.parts || []).find((x) => x.id === id);
      if (!p) {
        UI.toast("Part not found", "danger");
        return;
      }
      const html = `<div style="padding:12px">
        <p>Delete <strong>${Utils.escape(p.name)}</strong>?</p>
        <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:12px">
          <button id="cancelDelete" class="btn btn-secondary">Cancel</button>
          <button id="confirmDelete" class="btn btn-danger">Delete</button>
        </div></div>`;
      UI.showModal("Confirm Delete", html);
      document
        .getElementById("cancelDelete")
        ?.addEventListener("click", () => UI.closeModal());
      document
        .getElementById("confirmDelete")
        ?.addEventListener("click", () => {
          Store.parts = (Store.parts || []).filter((x) => x.id !== id);
          Store.persist();
          UI.toast("Deleted", "success");
          UI.closeModal();
          renderTable();
          refreshDashboard();
        });
    };

    window.PageActions["adjust-stock"] = function (el) {
      const id = (el.dataset.action || "").split(":")[1];
      const p = (Store.parts || []).find((x) => x.id === id);
      if (!p) {
        UI.toast("Part not found", "danger");
        return;
      }
      const html = `<form id="adjustForm">
        <div style="padding:8px">
          <div style="font-weight:700">${Utils.escape(p.name)}</div>
          <div style="color:var(--gray-500)">Current: ${
            p.quantity
          } ${Utils.escape(p.unit || "")}</div>
        </div>
        <div class="input-group"><label>Adjustment (use negative to subtract)</label><input id="stockAdjustAmount" class="input-field" type="number" value="0"></div>
        <div class="input-group"><label>Note</label><textarea id="stockAdjustNote" class="input-field" rows="2"></textarea></div>
        <div style="display:flex;justify-content:flex-end;gap:8px">
          <button type="button" class="btn btn-secondary" id="cancelAdjust">Cancel</button>
          <button type="submit" class="btn btn-primary">Apply</button>
        </div></form>`;
      UI.showModal("Adjust Stock", html);
      document
        .getElementById("cancelAdjust")
        ?.addEventListener("click", () => UI.closeModal());
      document.getElementById("adjustForm")?.addEventListener("submit", (e) => {
        e.preventDefault();
        const amount = parseInt(
          document.getElementById("stockAdjustAmount")?.value || "0",
          10
        );
        const note = document.getElementById("stockAdjustNote")?.value || "";
        p.quantity = Math.max(0, (p.quantity || 0) + amount);
        Store.usage.push({
          id: Utils.id(),
          projectId: null,
          partId: p.id,
          quantity: Math.abs(amount),
          date: new Date().toISOString(),
          notes: note || (amount < 0 ? "Manual removal" : "Manual addition"),
        });
        Store.persist();
        UI.toast("Stock adjusted", "success");
        UI.closeModal();
        renderTable();
        refreshDashboard();
      });
    };
  },
};
