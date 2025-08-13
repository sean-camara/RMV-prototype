// js/pages/projects.js
window.PageModules = window.PageModules || {};
window.PageModules.projects = {
  init() {
    const Store = window.RMV?.Store;
    const Utils = window.RMV?.Utils;
    const UI = window.RMV?.UI;
    if (!Store || !Utils || !UI) return;

    function render() {
      const tbody = document.getElementById("projectsTableBody");
      if (!tbody) return;
      const rows = (Store.projects || [])
        .map((pr) => {
          const dates = `${
            pr.startDate ? Utils.formatDate(pr.startDate) : "-"
          } - ${pr.endDate ? Utils.formatDate(pr.endDate) : "-"}`;
          const statusClass =
            pr.status === "active"
              ? "status-badge success"
              : pr.status === "completed"
              ? "status-badge success"
              : "status-badge warning";
          return `<tr data-project-id="${pr.id}">
          <td><div class="project-title">${Utils.escape(
            pr.title
          )}</div><div class="project-client">${Utils.escape(
            pr.client || ""
          )}</div></td>
          <td>${Utils.escape(pr.client || "")}</td>
          <td><span class="${statusClass}">${Utils.escape(
            pr.status
          )}</span></td>
          <td>
            <div style="width:160px">
              <div class="progress-bar"><i style="width:${Math.max(
                0,
                Math.min(100, pr.progress || 0)
              )}%;"></i></div>
            </div>
            <div class="text-sm" style="color:var(--gray-500)">${
              pr.progress || 0
            }%</div>
          </td>
          <td>${dates}</td>
          <td>
            <div class="table-actions">
              <button class="action-btn" data-action="view-project:${
                pr.id
              }" title="View"><i class="fas fa-eye"></i></button>
              <button class="action-btn" data-action="edit-project:${
                pr.id
              }" title="Edit"><i class="fas fa-pen"></i></button>
              <button class="action-btn danger" data-action="delete-project:${
                pr.id
              }" title="Delete"><i class="fas fa-trash"></i></button>
            </div>
          </td>
        </tr>`;
        })
        .join("");
      tbody.innerHTML =
        rows ||
        `<tr><td colspan="6" style="padding:18px;color:var(--gray-500)">No projects yet.</td></tr>`;
    }

    window.PageActions = window.PageActions || {};

    window.PageActions["add-project"] = function () {
      const html = `<form id="projForm">
        <div class="input-group"><label>Title</label><input id="projTitle" class="input-field" required></div>
        <div class="input-group"><label>Client</label><input id="projClient" class="input-field"></div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
          <div class="input-group"><label>Start Date</label><input id="projStart" class="input-field" type="date"></div>
          <div class="input-group"><label>End Date</label><input id="projEnd" class="input-field" type="date"></div>
        </div>
        <div style="display:flex;justify-content:flex-end;gap:8px"><button type="button" class="btn btn-secondary" id="cancelAddProj">Cancel</button><button type="submit" class="btn btn-primary">Add Project</button></div>
      </form>`;
      UI.showModal("New Project", html);
      document
        .getElementById("cancelAddProj")
        ?.addEventListener("click", () => UI.closeModal());
      document.getElementById("projForm")?.addEventListener("submit", (e) => {
        e.preventDefault();
        const title = document.getElementById("projTitle")?.value?.trim();
        const client = document.getElementById("projClient")?.value?.trim();
        const start = document.getElementById("projStart")?.value || null;
        const end = document.getElementById("projEnd")?.value || null;
        if (!title) {
          UI.toast("Title required", "danger");
          return;
        }
        const newP = {
          id: Utils.id(),
          title,
          client,
          status: "planning",
          startDate: start,
          endDate: end,
          budget: 0,
          progress: 0,
        };
        Store.projects.push(newP);
        Store.persist();
        UI.toast("Project added", "success");
        UI.closeModal();
        render();
      });
    };

    window.PageActions["view-project"] = function (el) {
      const id = (el.dataset.action || "").split(":")[1];
      const pr = (Store.projects || []).find((x) => x.id === id);
      if (!pr) {
        UI.toast("Project not found", "danger");
        return;
      }
      const html = `<div style="padding:12px"><h4>${Utils.escape(
        pr.title
      )}</h4><p style="color:var(--gray-500)">${Utils.escape(
        pr.client || ""
      )}</p>
        <p><strong>Status:</strong> ${Utils.escape(pr.status)}</p>
        <p><strong>Progress:</strong> ${pr.progress || 0}%</p>
        <p><strong>Dates:</strong> ${
          pr.startDate ? Utils.formatDate(pr.startDate) : "-"
        } - ${pr.endDate ? Utils.formatDate(pr.endDate) : "-"}</p>
        <div style="display:flex;justify-content:flex-end;margin-top:12px"><button id="closeProjView" class="btn btn-secondary">Close</button></div></div>`;
      UI.showModal("Project Details", html);
      document
        .getElementById("closeProjView")
        ?.addEventListener("click", () => UI.closeModal());
    };

    window.PageActions["edit-project"] = function (el) {
      const id = (el.dataset.action || "").split(":")[1];
      const pr = (Store.projects || []).find((x) => x.id === id);
      if (!pr) {
        UI.toast("Project not found", "danger");
        return;
      }
      const html = `<form id="editProjForm">
        <div class="input-group"><label>Title</label><input id="projTitle" class="input-field" value="${Utils.escape(
          pr.title
        )}" required></div>
        <div class="input-group"><label>Client</label><input id="projClient" class="input-field" value="${Utils.escape(
          pr.client || ""
        )}"></div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
          <div class="input-group"><label>Start Date</label><input id="projStart" class="input-field" type="date" value="${
            pr.startDate || ""
          }"></div>
          <div class="input-group"><label>End Date</label><input id="projEnd" class="input-field" type="date" value="${
            pr.endDate || ""
          }"></div>
        </div>
        <div style="display:flex;gap:8px;align-items:center"><div class="input-group" style="flex:1"><label>Progress (%)</label><input id="projProgress" class="input-field" type="number" min="0" max="100" value="${
          pr.progress || 0
        }"></div>
        <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:12px"><button type="button" class="btn btn-secondary" id="cancelEditProj">Cancel</button><button type="submit" class="btn btn-primary">Save</button></div></div>
      </form>`;
      UI.showModal("Edit Project", html);
      document
        .getElementById("cancelEditProj")
        ?.addEventListener("click", () => UI.closeModal());
      document
        .getElementById("editProjForm")
        ?.addEventListener("submit", (e) => {
          e.preventDefault();
          pr.title =
            document.getElementById("projTitle")?.value?.trim() || pr.title;
          pr.client =
            document.getElementById("projClient")?.value?.trim() || pr.client;
          pr.startDate =
            document.getElementById("projStart")?.value || pr.startDate;
          pr.endDate = document.getElementById("projEnd")?.value || pr.endDate;
          pr.progress = parseInt(
            document.getElementById("projProgress")?.value || "0",
            10
          );
          Store.persist();
          UI.toast("Project updated", "success");
          UI.closeModal();
          render();
        });
    };

    window.PageActions["delete-project"] = function (el) {
      const id = (el.dataset.action || "").split(":")[1];
      const pr = (Store.projects || []).find((x) => x.id === id);
      if (!pr) {
        UI.toast("Project not found", "danger");
        return;
      }
      const html = `<div style="padding:12px"><p>Delete <strong>${Utils.escape(
        pr.title
      )}</strong>?</p><div style="display:flex;justify-content:flex-end;gap:8px;margin-top:12px"><button id="cancelDelProj" class="btn btn-secondary">Cancel</button><button id="confirmDelProj" class="btn btn-danger">Delete</button></div></div>`;
      UI.showModal("Confirm Delete", html);
      document
        .getElementById("cancelDelProj")
        ?.addEventListener("click", () => UI.closeModal());
      document
        .getElementById("confirmDelProj")
        ?.addEventListener("click", () => {
          Store.projects = (Store.projects || []).filter((x) => x.id !== id);
          Store.persist();
          UI.toast("Project deleted", "success");
          UI.closeModal();
          render();
        });
    };

    render();
  },
};
