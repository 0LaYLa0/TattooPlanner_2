import { project, setModel } from "../state.js";

export function initModel() {
  const dialog = document.getElementById("model-dialog");

  const confirmDialog = document.getElementById("model-confirm-dialog");

  const changeBtn = document.getElementById("btn-change-model");
  const cancelBtn = document.getElementById("btn-model-cancel");
  const confirmBtn = document.getElementById("btn-model-confirm");

  const options = dialog.querySelectorAll("[data-model]");

  let pendingModel = null;

  // Oznaczenie aktualnie używanej sylwetki
  function renderOptions() {
    options.forEach((button) => {
      const current = button.dataset.model === project.model;

      button.classList.toggle("current", current);

      button.querySelector(".model-select").textContent = current
        ? "Aktualny model"
        : "Wybierz";
    });
  }

  function openDialog() {
    renderOptions();
    dialog.showModal();
  }

  changeBtn.addEventListener("click", openDialog);

  options.forEach((button) => {
    button.addEventListener("click", () => {
      const model = button.dataset.model;

      if (model === project.model) {
        dialog.close();
        return;
      }

      const hasTattoos = project.tattoos.length > 0;

      // Potwierdzenie usunięcia tatuaży
      if (project.model && hasTattoos) {
        pendingModel = model;

        dialog.close();
        confirmDialog.showModal();

        return;
      }

      setModel(model);
      dialog.close();
    });
  });

  confirmBtn.addEventListener("click", () => {
    if (pendingModel) {
      setModel(pendingModel);
    }

    pendingModel = null;
    confirmDialog.close();
  });

  cancelBtn.addEventListener("click", () => {
    pendingModel = null;
    confirmDialog.close();
  });

  confirmDialog.addEventListener("cancel", () => {
    pendingModel = null;
  });

  // Blokada zamknięcia okna przed pierwszym wyborem
  dialog.addEventListener("cancel", (event) => {
    if (!project.model) {
      event.preventDefault();
    }
  });

  dialog.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !project.model) {
      event.preventDefault();
      event.stopPropagation();
    }
  });

  dialog.addEventListener("close", () => {
    if (!project.model && !dialog.open) {
      openDialog();
    }
  });

  if (!project.model) {
    openDialog();
  }
}
