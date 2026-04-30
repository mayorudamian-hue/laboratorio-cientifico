import { state } from "./state.js";
import { startRouter, renderRoute } from "./router.js";
import { loadProgress, saveProgress, clearProgress } from "./core/storage.js";
import { setTheme } from "./ui/themeManager.js";

async function init() {
  renderLoading();

  state.modules = await loadJson("data/modulos.json");
  state.constants = await loadJson("data/constantes.json");
  state.progress = loadProgress();

  await Promise.all(state.modules.map(async (module) => {
    state.missionsByModule[module.id] = await loadJson(module.misionesArchivo);
  }));

  window.addEventListener("laboratory:progress", () => saveProgress(state.progress));
  window.addEventListener("laboratory:theme", (event) => setTheme(event.detail?.theme));

  document.querySelector("#reset-progress").addEventListener("click", () => {
    if (confirm("¿Reiniciar el progreso guardado en este dispositivo?")) {
      clearProgress();
      state.progress = {};
      renderRoute();
    }
  });

  startRouter();
}

async function loadJson(path) {
  const response = await fetch(path);
  if (!response.ok) {
    throw new Error(`No se pudo cargar ${path}`);
  }
  return response.json();
}

function renderLoading() {
  const template = document.querySelector("#loading-template");
  document.querySelector("#app").replaceChildren(template.content.cloneNode(true));
}

init().catch((error) => {
  document.querySelector("#app").innerHTML = `
    <section class="empty-state">
      <h1>No se pudo iniciar el laboratorio</h1>
      <p>Revisa que los archivos JSON estén disponibles desde un servidor local.</p>
      <code>${error.message}</code>
    </section>
  `;
});
