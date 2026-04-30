import { getActiveMission, getActiveModule, getMissionProgress, setMissionProgress } from "../state.js";
import { validatePrediction } from "../core/validator.js";
import { constantsList, field, pageHeader, stepNav } from "../ui/components.js";
import { dispatchProgressChange, dispatchTheme, render } from "../ui/render.js";

export function renderPrediction(app) {
  const module = getActiveModule();
  const mission = getActiveMission();
  if (!module || !mission) {
    window.location.hash = "#/";
    return;
  }

  dispatchTheme(module.tema);
  const progress = getMissionProgress(module.id, mission.id);

  render(app, predictionMarkup(module, mission, progress));

  app.querySelector("form").addEventListener("submit", (event) => {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget).entries());
    const validation = validatePrediction(mission, values);

    if (!validation.valid) {
      render(app, predictionMarkup(module, mission, { ...progress, prediction: values }, validation.errors));
      return;
    }

    setMissionProgress(module.id, mission.id, { prediction: values });
    dispatchProgressChange();
    window.location.hash = `#/guide/${module.id}/${mission.id}`;
  });
}

function predictionMarkup(module, mission, progress, errors = {}) {
  return `
    ${stepNav(module.id, mission.id, "prediction")}
    ${pageHeader({
      eyebrow: "🔮 Predicción",
      title: mission.titulo,
      description: mission.contexto,
      actions: `<a class="button ghost" href="#/module/${module.id}">Misiones</a>`
    })}

    <section class="workbench">
      <form class="panel form-panel">
        <h2>${mission.pregunta}</h2>
        <p class="muted">Primero registra tu idea. La guía aparecerá después.</p>
        ${mission.prediccion.preguntas.map((question) => field(question, progress.prediction?.[question.id], errors[question.id])).join("")}
        <button class="button primary" type="submit">Guardar predicción y seguir</button>
      </form>
      ${constantsList(mission)}
    </section>
  `;
}
