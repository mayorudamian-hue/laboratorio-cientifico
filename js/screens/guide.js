import { canOpenGuide } from "../core/logic.js";
import { getActiveMission, getActiveModule, getMissionProgress, setMissionProgress } from "../state.js";
import { pageHeader, stepNav } from "../ui/components.js";
import { dispatchProgressChange, dispatchTheme, render } from "../ui/render.js";

export function renderGuide(app) {
  const module = getActiveModule();
  const mission = getActiveMission();
  if (!module || !mission) {
    window.location.hash = "#/";
    return;
  }

  dispatchTheme(module.tema);
  const progress = getMissionProgress(module.id, mission.id);

  if (!canOpenGuide(progress)) {
    window.location.hash = `#/prediction/${module.id}/${mission.id}`;
    return;
  }

  render(app, guideMarkup(module, mission, progress));

  app.querySelectorAll("[data-hint]").forEach((button) => {
    button.addEventListener("click", () => {
      const stepIndex = Number(button.dataset.hint);
      const viewed = new Set(progress.guideStepsViewed);
      viewed.add(stepIndex);
      const guideStepsViewed = [...viewed].sort((a, b) => a - b);
      const guideCompleted = guideStepsViewed.length >= mission.guia.length;

      setMissionProgress(module.id, mission.id, { guideStepsViewed, guideCompleted });
      dispatchProgressChange();
      renderGuide(app);
    });
  });
}

function guideMarkup(module, mission, progress) {
  const viewed = new Set(progress.guideStepsViewed);
  const comparisonLink = progress.guideCompleted
    ? `<a class="button primary" href="#/comparison/${module.id}/${mission.id}">Ir a comparación</a>`
    : `<span class="button primary disabled" aria-disabled="true">Ir a comparación</span>`;

  return `
    ${stepNav(module.id, mission.id, "guide")}
    ${pageHeader({
      eyebrow: "🧭 Guía paso a paso",
      title: "Construye el modelo",
      description: "Las pistas muestran relaciones y operaciones, no el resultado final.",
      actions: `<a class="button ghost" href="#/prediction/${module.id}/${mission.id}">Ver predicción</a>`
    })}

    <section class="guide-list">
      ${mission.guia.map((step, index) => `
        <article class="guide-step">
          <span class="step-number">${index + 1}</span>
          <div>
            <h2>${step.titulo}</h2>
            <p><strong>Relación:</strong> ${step.relacion}</p>
            <p><strong>Operación:</strong> ${step.operacion}</p>
            ${viewed.has(index) ? `<div class="hint-box">${step.pista}</div>` : `<button class="button secondary" type="button" data-hint="${index}">Ver pista</button>`}
          </div>
        </article>
      `).join("")}
    </section>

    <div class="next-panel">
      <p>${progress.guideCompleted ? "Ya recorriste todas las pistas. Puedes comparar tu predicción con el modelo." : "Abre las pistas necesarias para completar el proceso."}</p>
      ${comparisonLink}
    </div>
  `;
}
