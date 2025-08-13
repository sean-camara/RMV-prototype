// js/pages/settings.js
window.PageModules = window.PageModules || {};
window.PageModules.settings = {
  init() {
    const Store = window.RMV?.Store;
    const Utils = window.RMV?.Utils;
    const UI = window.RMV?.UI;
    if (!Store || !Utils || !UI) return;

    // company form
    const companyForm = document.getElementById("companyForm");
    const nameInput = document.getElementById("companyName");
    const ownerInput = document.getElementById("companyOwner");
    const phoneInput = document.getElementById("companyPhone");

    // fill from Store.settings
    nameInput.value = Store.settings?.company?.name || "";
    ownerInput.value = Store.settings?.company?.owner || "";
    phoneInput.value = Store.settings?.company?.phone || "";

    companyForm?.addEventListener("submit", (e) => {
      e.preventDefault();
      Store.settings = Store.settings || {};
      Store.settings.company = Store.settings.company || {};
      Store.settings.company.name = nameInput.value.trim();
      Store.settings.company.owner = ownerInput.value.trim();
      Store.settings.company.phone = phoneInput.value.trim();
      Store.persist();
      UI.toast("Company updated", "success");
    });

    // suppliers list
    function renderSuppliers() {
      const list = document.getElementById("suppliersList");
      if (!list) return;
      const items = (Store.suppliers || [])
        .map((s) => {
          return `<div class="supplier-item">
          <div class="supplier-left">
            <div style="width:40px;height:40px;border-radius:8px;background:var(--gray-50);display:flex;align-items:center;justify-content:center"><i class="fas fa-truck"></i></div>
            <div>
              <div class="supplier-name">${Utils.escape(s.name)}</div>
              <div class="text-sm" style="color:var(--gray-500)">${Utils.escape(
                s.phone || ""
              )} • ${Utils.escape(s.contact || "")}</div>
            </div>
          </div>
          <div>
            <div class="table-actions">
              <button class="action-btn" data-action="edit-supplier:${
                s.id
              }"><i class="fas fa-pen"></i></button>
              <button class="action-btn danger" data-action="delete-supplier:${
                s.id
              }"><i class="fas fa-trash"></i></button>
            </div>
          </div>
        </div>`;
        })
        .join("");
      list.innerHTML =
        items ||
        `<div style="padding:12px;color:var(--gray-500)">No suppliers yet.</div>`;
    }

    window.PageActions = window.PageActions || {};

    window.PageActions["add-supplier"] = function () {
      const html = `<form id="addSupForm">
        <div class="input-group"><label>Name</label><input id="supName" class="input-field" required></div>
        <div class="input-group"><label>Contact Email</label><input id="supContact" class="input-field" type="email"></div>
        <div class="input-group"><label>Phone</label><input id="supPhone" class="input-field"></div>
        <div style="display:flex;justify-content:flex-end;gap:8px"><button type="button" class="btn btn-secondary" id="cancelAddSup">Cancel</button><button type="submit" class="btn btn-primary">Add</button></div>
      </form>`;
      UI.showModal("Add Supplier", html);
      document
        .getElementById("cancelAddSup")
        ?.addEventListener("click", () => UI.closeModal());
      document.getElementById("addSupForm")?.addEventListener("submit", (e) => {
        e.preventDefault();
        const name = document.getElementById("supName")?.value?.trim();
        const contact = document.getElementById("supContact")?.value?.trim();
        const phone = document.getElementById("supPhone")?.value?.trim();
        if (!name) {
          UI.toast("Name required", "danger");
          return;
        }
        const newSup = { id: Utils.id(), name, contact, phone, leadTime: 7 };
        Store.suppliers = Store.suppliers || [];
        Store.suppliers.push(newSup);
        Store.persist();
        UI.toast("Supplier added", "success");
        UI.closeModal();
        renderSuppliers();
      });
    };

    window.PageActions["edit-supplier"] = function (el) {
      const id = (el.dataset.action || "").split(":")[1];
      const sup = (Store.suppliers || []).find((s) => s.id === id);
      if (!sup) {
        UI.toast("Supplier not found", "danger");
        return;
      }
      const html = `<form id="editSupForm">
        <div class="input-group"><label>Name</label><input id="supName" class="input-field" value="${Utils.escape(
          sup.name
        )}" required></div>
        <div class="input-group"><label>Contact Email</label><input id="supContact" class="input-field" type="email" value="${Utils.escape(
          sup.contact || ""
        )}"></div>
        <div class="input-group"><label>Phone</label><input id="supPhone" class="input-field" value="${Utils.escape(
          sup.phone || ""
        )}"></div>
        <div style="display:flex;justify-content:flex-end;gap:8px"><button type="button" class="btn btn-secondary" id="cancelEditSup">Cancel</button><button type="submit" class="btn btn-primary">Save</button></div>
      </form>`;
      UI.showModal("Edit Supplier", html);
      document
        .getElementById("cancelEditSup")
        ?.addEventListener("click", () => UI.closeModal());
      document
        .getElementById("editSupForm")
        ?.addEventListener("submit", (e) => {
          e.preventDefault();
          sup.name =
            document.getElementById("supName")?.value?.trim() || sup.name;
          sup.contact =
            document.getElementById("supContact")?.value?.trim() || sup.contact;
          sup.phone =
            document.getElementById("supPhone")?.value?.trim() || sup.phone;
          Store.persist();
          UI.toast("Supplier updated", "success");
          UI.closeModal();
          renderSuppliers();
        });
    };

    window.PageActions["delete-supplier"] = function (el) {
      const id = (el.dataset.action || "").split(":")[1];
      const sup = (Store.suppliers || []).find((s) => s.id === id);
      if (!sup) {
        UI.toast("Supplier not found", "danger");
        return;
      }
      const html = `<div style="padding:12px"><p>Delete <strong>${Utils.escape(
        sup.name
      )}</strong>?</p><div style="display:flex;justify-content:flex-end;gap:8px;margin-top:12px"><button id="cancelDelSup" class="btn btn-secondary">Cancel</button><button id="confirmDelSup" class="btn btn-danger">Delete</button></div></div>`;
      UI.showModal("Confirm Delete", html);
      document
        .getElementById("cancelDelSup")
        ?.addEventListener("click", () => UI.closeModal());
      document
        .getElementById("confirmDelSup")
        ?.addEventListener("click", () => {
          Store.suppliers = (Store.suppliers || []).filter((s) => s.id !== id);
          Store.persist();
          UI.toast("Supplier deleted", "success");
          UI.closeModal();
          renderSuppliers();
        });
    };

    renderSuppliers();
  },
};
