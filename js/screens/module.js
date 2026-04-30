import { state } from "../state.js";
import { pageHeader, missionCard } from "../ui/components.js";
import { dispatchTheme, render } from "../ui/render.js";

export function renderModule(app) {
  const module = state.modules.find((item) => item.id === state.activeModuleId);
  if (!module) {
    window.location.hash = "#/";
    return;
  }

  dispatchTheme(module.tema);
  const missions = state.missionsByModule[module.id] || [];

  render(app, `
    ${pageHeader({
      eyebrow: `${module.icono} ${module.nivel}`,
      title: module.nombre,
      description: module.descripcion,
      actions: `<a class="button ghost" href="#/">Volver al laboratorio</a>`
    })}

    <section class="mission-grid">
      ${missions.map((mission) => missionCard(module, mission)).join("")}
    </section>
  `);
}
