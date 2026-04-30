import { canCompare } from "../core/logic.js";
import { getActiveMission, getActiveModule, getMissionProgress } from "../state.js";
import { pageHeader, stepNav } from "../ui/components.js";
import { dispatchTheme, render } from "../ui/render.js";

export function renderRealWorld(app) {
  const module = getActiveModule();
  const mission = getActiveMission();
  if (!module || !mission) {
    window.location.hash = "#/";
    return;
  }

  dispatchTheme(module.tema);
  const progress = getMissionProgress(module.id, mission.id);

  if (!canCompare(mission, progress)) {
    window.location.hash = `#/guide/${module.id}/${mission.id}`;
    return;
  }

  render(app, `
    ${stepNav(module.id, mission.id, "real")}
    ${pageHeader({
      eyebrow: "🌍 Experiencia real",
      title: mission.experienciaReal.titulo,
      description: "Una investigación mejora cuando vuelve al mundo físico.",
      actions: `<a class="button ghost" href="#/comparison/${module.id}/${mission.id}">Comparación</a>`
    })}

    <section class="real-world-panel">
      <h2>Actividad fuera de la pantalla</h2>
      <p>${mission.experienciaReal.actividad}</p>
      <div class="reflection-box">
        <h3>Registro sugerido</h3>
        <ul>
          <li>¿Qué predicción inicial cambiarías?</li>
          <li>¿Qué parte del modelo simplifica demasiado la realidad?</li>
          <li>¿Qué nueva misión podría crear el grupo?</li>
        </ul>
      </div>
      <a class="button primary" href="#/module/${module.id}">Volver al módulo</a>
    </section>
  `);
}
