// js/pages/fabrication.js
window.PageModules = window.PageModules || {};
window.PageModules.fabrication = {
  init() {
    const Store = window.RMV?.Store;
    const Utils = window.RMV?.Utils;
    const UI = window.RMV?.UI;
    if (!Store || !Utils || !UI) return;

    // Ensure fabrication collection exists and persisted separately
    Store.fabrication =
      Store.fabrication ||
      JSON.parse(localStorage.getItem("rmv_fabrication_v2") || "[]");

    function persistFabrication() {
      localStorage.setItem(
        "rmv_fabrication_v2",
        JSON.stringify(Store.fabrication)
      );
    }

    function renderTable() {
      const tbody = document.getElementById("fabricationTableBody");
      if (!tbody) return;
      const rows = (Store.fabrication || [])
        .map((order) => {
          const project = (Store.projects || []).find(
            (p) => p.id === order.projectId
          ) || { title: "—" };
          const partsCount = (order.parts || []).length;
          const statusClass =
            order.status === "completed"
              ? "completed"
              : order.status === "in-progress"
              ? "in-progress"
              : "pending";
          const due = order.dueDate ? Utils.formatDate(order.dueDate) : "-";
          return `<tr data-order-id="${order.id}">
          <td>${Utils.escape(order.orderNumber || order.id)}</td>
          <td>${Utils.escape(project.title || project)}</td>
          <td>${partsCount}</td>
          <td><span class="status-small ${statusClass}">${Utils.escape(
            order.status
          )}</span></td>
          <td>${due}</td>
          <td>
            <div class="table-actions">
              <button class="action-btn" data-action="view-order:${
                order.id
              }" title="View"><i class="fas fa-eye"></i></button>
              <button class="action-btn" data-action="edit-order:${
                order.id
              }" title="Edit"><i class="fas fa-pen"></i></button>
              <button class="action-btn danger" data-action="delete-order:${
                order.id
              }" title="Delete"><i class="fas fa-trash"></i></button>
            </div>
          </td>
        </tr>`;
        })
        .join("");
      tbody.innerHTML =
        rows ||
        `<tr><td colspan="6" style="padding:18px;color:var(--gray-500)">No fabrication orders yet.</td></tr>`;
    }

    // wire page actions
    window.PageActions = window.PageActions || {};

    window.PageActions["add-fabrication"] = function () {
      // Build project options
      const projectOptions = (Store.projects || [])
        .map((p) => `<option value="${p.id}">${Utils.escape(p.title)}</option>`)
        .join("");
      // Build parts selection (simple checkbox list)
      const partsList = (Store.parts || [])
        .map(
          (pt) =>
            `<div style="display:flex;gap:8px;align-items:center"><input type="checkbox" name="part" value="${
              pt.id
            }" id="fp_${pt.id}"><label for="fp_${pt.id}">${Utils.escape(
              pt.name
            )} (${pt.quantity} ${Utils.escape(pt.unit || "")})</label></div>`
        )
        .join("");
      const html = `<form id="fabForm" style="display:flex;flex-direction:column;gap:10px">
        <div class="input-group"><label>Order Number (optional)</label><input id="fabOrderNumber" class="input-field"></div>
        <div class="input-group"><label>Project</label><select id="fabProject" class="select-input">${projectOptions}</select></div>
        <div class="input-group"><label>Due Date</label><input id="fabDueDate" class="input-field" type="date"></div>
        <div class="input-group"><label>Parts to allocate</label><div style="max-height:180px;overflow:auto;padding:8px;border:1px solid var(--gray-200);border-radius:8px">${partsList}</div></div>
        <div style="display:flex;justify-content:flex-end;gap:8px"><button type="button" class="btn btn-secondary" id="cancelFab">Cancel</button><button type="submit" class="btn btn-primary">Save Order</button></div>
      </form>`;
      UI.showModal("New Fabrication Order", html);
      document
        .getElementById("cancelFab")
        ?.addEventListener("click", () => UI.closeModal());
      document.getElementById("fabForm")?.addEventListener("submit", (e) => {
        e.preventDefault();
        const orderNumber = document
          .getElementById("fabOrderNumber")
          ?.value?.trim();
        const projectId = document.getElementById("fabProject")?.value || null;
        const dueDate = document.getElementById("fabDueDate")?.value || null;
        const partsSelected = Array.from(
          document.querySelectorAll('#fabForm input[name="part"]:checked')
        ).map((i) => i.value);
        const newOrder = {
          id: Utils.id(),
          orderNumber:
            orderNumber ||
            `ORD-${new Date().getTime().toString(36).toUpperCase()}`,
          projectId,
          parts: partsSelected,
          status: "pending",
          createdAt: new Date().toISOString(),
          dueDate,
        };
        Store.fabrication.push(newOrder);
        persistFabrication();
        UI.toast("Order created", "success");
        UI.closeModal();
        renderTable();
      });
    };

    window.PageActions["view-order"] = function (el) {
      const id = (el.dataset.action || "").split(":")[1];
      const order = (Store.fabrication || []).find((o) => o.id === id);
      if (!order) {
        UI.toast("Order not found", "danger");
        return;
      }
      const project =
        (Store.projects || []).find((p) => p.id === order.projectId) || {};
      const partsHtml =
        (order.parts || [])
          .map((pid) => {
            const pt = (Store.parts || []).find((x) => x.id === pid) || {};
            return `<div style="padding:6px 0">${Utils.escape(
              pt.name || pid
            )} — Qty: ${pt.quantity || 0} ${Utils.escape(pt.unit || "")}</div>`;
          })
          .join("") ||
        '<div style="color:var(--gray-500)">No parts allocated</div>';
      const html = `<div style="padding:8px">
        <h4>Order ${Utils.escape(order.orderNumber)}</h4>
        <p style="color:var(--gray-500)">${Utils.escape(
          project.title || ""
        )}</p>
        <p><strong>Status:</strong> ${Utils.escape(order.status)}</p>
        <p><strong>Due:</strong> ${
          order.dueDate ? Utils.formatDate(order.dueDate) : "-"
        }</p>
        <div style="margin-top:8px"><strong>Parts</strong>${partsHtml}</div>
        <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:12px">
          <button id="closeView" class="btn btn-secondary">Close</button>
        </div>
      </div>`;
      UI.showModal("Fabrication Order", html);
      document
        .getElementById("closeView")
        ?.addEventListener("click", () => UI.closeModal());
    };

    window.PageActions["edit-order"] = function (el) {
      const id = (el.dataset.action || "").split(":")[1];
      const order = (Store.fabrication || []).find((o) => o.id === id);
      if (!order) {
        UI.toast("Order not found", "danger");
        return;
      }
      const projectOptions = (Store.projects || [])
        .map(
          (p) =>
            `<option value="${p.id}" ${
              p.id === order.projectId ? "selected" : ""
            }>${Utils.escape(p.title)}</option>`
        )
        .join("");
      const partsList = (Store.parts || [])
        .map((pt) => {
          const checked = (order.parts || []).includes(pt.id) ? "checked" : "";
          return `<div style="display:flex;gap:8px;align-items:center"><input type="checkbox" name="part" value="${
            pt.id
          }" id="fp_${pt.id}" ${checked}><label for="fp_${
            pt.id
          }">${Utils.escape(pt.name)} (${pt.quantity} ${Utils.escape(
            pt.unit || ""
          )})</label></div>`;
        })
        .join("");
      const html = `<form id="editFabForm">
        <div class="input-group"><label>Order Number</label><input id="fabOrderNumber" class="input-field" value="${Utils.escape(
          order.orderNumber
        )}"></div>
        <div class="input-group"><label>Project</label><select id="fabProject" class="select-input">${projectOptions}</select></div>
        <div class="input-group"><label>Status</label>
          <select id="fabStatus" class="select-input"><option value="pending" ${
            order.status === "pending" ? "selected" : ""
          }>pending</option><option value="in-progress" ${
        order.status === "in-progress" ? "selected" : ""
      }>in-progress</option><option value="completed" ${
        order.status === "completed" ? "selected" : ""
      }>completed</option></select></div>
        <div class="input-group"><label>Due Date</label><input id="fabDueDate" class="input-field" type="date" value="${
          order.dueDate || ""
        }"></div>
        <div class="input-group"><label>Parts</label><div style="max-height:160px;overflow:auto;padding:8px;border:1px solid var(--gray-200);border-radius:8px">${partsList}</div></div>
        <div style="display:flex;justify-content:flex-end;gap:8px"><button type="button" class="btn btn-secondary" id="cancelEditFab">Cancel</button><button type="submit" class="btn btn-primary">Save</button></div>
      </form>`;
      UI.showModal("Edit Fabrication Order", html);
      document
        .getElementById("cancelEditFab")
        ?.addEventListener("click", () => UI.closeModal());
      document
        .getElementById("editFabForm")
        ?.addEventListener("submit", (e) => {
          e.preventDefault();
          order.orderNumber =
            document.getElementById("fabOrderNumber")?.value?.trim() ||
            order.orderNumber;
          order.projectId =
            document.getElementById("fabProject")?.value || null;
          order.status =
            document.getElementById("fabStatus")?.value || order.status;
          order.dueDate =
            document.getElementById("fabDueDate")?.value || order.dueDate;
          order.parts = Array.from(
            document.querySelectorAll('#editFabForm input[name="part"]:checked')
          ).map((i) => i.value);
          persistFabrication();
          UI.toast("Order updated", "success");
          UI.closeModal();
          renderTable();
        });
    };

    window.PageActions["delete-order"] = function (el) {
      const id = (el.dataset.action || "").split(":")[1];
      const order = (Store.fabrication || []).find((o) => o.id === id);
      if (!order) {
        UI.toast("Order not found", "danger");
        return;
      }
      const html = `<div style="padding:12px"><p>Delete order <strong>${Utils.escape(
        order.orderNumber
      )}</strong>?</p><div style="display:flex;justify-content:flex-end;gap:8px;margin-top:12px"><button id="cancelDelFab" class="btn btn-secondary">Cancel</button><button id="confirmDelFab" class="btn btn-danger">Delete</button></div></div>`;
      UI.showModal("Confirm Delete", html);
      document
        .getElementById("cancelDelFab")
        ?.addEventListener("click", () => UI.closeModal());
      document
        .getElementById("confirmDelFab")
        ?.addEventListener("click", () => {
          Store.fabrication = (Store.fabrication || []).filter(
            (o) => o.id !== id
          );
          persistFabrication();
          UI.toast("Order deleted", "success");
          UI.closeModal();
          renderTable();
        });
    };

    // initial render
    renderTable();
  },
};
