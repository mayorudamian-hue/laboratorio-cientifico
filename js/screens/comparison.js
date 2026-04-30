import { evaluateMissionFunction, getFunctionSamples } from "../core/functions.js";
import { formatNumber, formatScientificHtml } from "../core/formatters.js";
import { canCompare, compareAnswer } from "../core/logic.js";
import { getActiveMission, getActiveModule, getMissionProgress, setMissionProgress } from "../state.js";
import { pageHeader, stepNav } from "../ui/components.js";
import { dispatchProgressChange, dispatchTheme, render } from "../ui/render.js";

export function renderComparison(app) {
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

  setMissionProgress(module.id, mission.id, { comparisonViewed: true });
  dispatchProgressChange();

  render(app, comparisonMarkup(module, mission, getMissionProgress(module.id, mission.id)));

  const slider = app.querySelector("#function-slider");
  if (slider) {
    slider.addEventListener("input", () => {
      const value = Number(slider.value);
      setMissionProgress(module.id, mission.id, { functionValue: value });
      app.querySelector("#function-output").textContent = formatNumber(evaluateMissionFunction(mission, value));
      app.querySelector("#function-input").textContent = formatNumber(value);
      dispatchProgressChange();
    });
  }
}

function comparisonMarkup(module, mission, progress) {
  const comparison = compareAnswer(mission, progress);
  const samples = getFunctionSamples(mission);
  const functionValue = progress.functionValue ?? mission.funciones.rango.min;
  const functionOutput = evaluateMissionFunction(mission, functionValue);

  return `
    ${stepNav(module.id, mission.id, "comparison")}
    ${pageHeader({
      eyebrow: "📊 Comparación",
      title: "Contrasta tu idea con el modelo",
      description: "El resultado aparece recién después de la predicción y la guía.",
      actions: `<a class="button ghost" href="#/guide/${module.id}/${mission.id}">Volver a la guía</a>`
    })}

    <section class="comparison-grid">
      <article class="result-card">
        <span>Respuesta del estudiante</span>
        <strong>${formatNumber(comparison.estimate)} ${mission.unidadRespuesta}</strong>
        ${scientificLine(comparison.estimate, mission.unidadRespuesta)}
      </article>
      <article class="result-card correct">
        <span>Modelo matemático</span>
        <strong>${formatNumber(comparison.correct)} ${mission.unidadRespuesta}</strong>
        ${scientificLine(comparison.correct, mission.unidadRespuesta)}
      </article>
      <article class="result-card">
        <span>Diferencia numérica</span>
        <strong>${formatNumber(comparison.absoluteDifference)} ${mission.unidadRespuesta}</strong>
        ${scientificLine(comparison.absoluteDifference, mission.unidadRespuesta)}
      </article>
    </section>

    <section class="panel">
      <h2>Diferencia conceptual</h2>
      <p>${comparison.conceptual}</p>
      <p class="muted"><strong>Relación usada:</strong> ${mission.modelo.expresion}</p>
    </section>

    <section class="panel function-panel">
      <div>
        <p class="eyebrow">📈 Modo funciones</p>
        <h2>${mission.funciones.expresion}</h2>
        <p>Explora cómo cambia el modelo. El control no reemplaza tu cálculo: sirve para interpretar variación.</p>
      </div>
      <label class="range-field">
        <span><span id="function-input">${formatNumber(functionValue)}</span> ${mission.funciones.unidadVariable}</span>
        <input id="function-slider" type="range" min="${mission.funciones.rango.min}" max="${mission.funciones.rango.max}" step="${mission.funciones.rango.paso}" value="${functionValue}">
      </label>
      <div class="function-readout">
        <span>${mission.funciones.salida}</span>
        <strong><span id="function-output">${formatNumber(functionOutput)}</span> ${mission.funciones.unidadSalida}</strong>
        ${scientificLine(functionOutput, mission.funciones.unidadSalida)}
      </div>
      <div class="sample-strip">
        ${samples.slice(0, 8).map((sample) => `<span>${sample.input} → ${sample.output}</span>`).join("")}
      </div>
    </section>

    <div class="next-panel">
      <p>Ahora lleva el modelo a una experiencia física o de observación.</p>
      <a class="button primary" href="#/real/${module.id}/${mission.id}">Ver experiencia real</a>
    </div>
  `;
}

function scientificLine(value, unit) {
  return `<small class="scientific-line">${formatScientificHtml(value)} ${unit}</small>`;
}
