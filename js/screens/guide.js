import { buildGuideConverters, buildGuideHelpers } from "../core/guideHelpers.js";
import { canOpenGuide } from "../core/logic.js";
import { getActiveMission, getActiveModule, getMissionProgress, setMissionProgress, state } from "../state.js";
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

  const converters = buildGuideConverters(mission);
  render(app, guideMarkup(module, mission, progress, converters));

  app.querySelectorAll("[data-hint]").forEach((button) => {
    button.addEventListener("click", () => {
      const stepIndex = Number(button.dataset.hint);
      const viewed = new Set(progress.guideStepsViewed || []);
      viewed.add(stepIndex);
      const guideStepsViewed = [...viewed].sort((a, b) => a - b);
      const guideCompleted = guideStepsViewed.length >= mission.guia.length;

      setMissionProgress(module.id, mission.id, { guideStepsViewed, guideCompleted });
      dispatchProgressChange();
      renderGuide(app);
    });
  });

  app.querySelectorAll("[data-guide-note]").forEach((field) => {
    field.addEventListener("input", () => {
      const latestProgress = getMissionProgress(module.id, mission.id);
      setMissionProgress(module.id, mission.id, {
        guideNotes: {
          ...(latestProgress.guideNotes || {}),
          [field.dataset.guideNote]: field.value
        }
      });
      dispatchProgressChange();
    });
  });

  app.querySelectorAll("[data-converter]").forEach((field) => {
    field.addEventListener("input", () => updateConverter(field, converters));
    updateConverter(field, converters);
  });
}

function guideMarkup(module, mission, progress, converters) {
  const viewed = new Set(progress.guideStepsViewed || []);
  const notes = progress.guideNotes || {};
  const helpers = buildGuideHelpers(mission, state.constants);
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

    <section class="guide-workspace">
      <div class="guide-list">
        ${mission.guia.map((step, index) => `
          <article class="guide-step">
            <span class="step-number">${index + 1}</span>
            <div class="guide-step-content">
              <h2>${step.titulo}</h2>
              <p><strong>Relación:</strong> ${step.relacion}</p>
              <p><strong>Operación:</strong> ${step.operacion}</p>
              ${viewed.has(index) ? `<div class="hint-box">${step.pista}</div>` : `<button class="button secondary" type="button" data-hint="${index}">Ver pista</button>`}
              <label class="note-cell">
                <span>Anotaciones y cálculo</span>
                <textarea data-guide-note="${index}" rows="4" placeholder="Escribe tus pasos, dudas o cuentas intermedias.">${escapeHtml(notes[index] || "")}</textarea>
              </label>
            </div>
          </article>
        `).join("")}
      </div>

      <aside class="helper-panel" aria-label="Ayudas para el modelo">
        <h2>Ayudas para el modelo</h2>
        <section class="converter-list">
          <h3>Convertidores rápidos</h3>
          ${converters.map((converter) => `
            <label class="converter-card">
              <span>${converter.title}</span>
              <input data-converter="${converter.id}" type="number" step="any" placeholder="${converter.placeholder}">
              <small>${converter.label}${converter.unit ? ` (${converter.unit})` : ""}</small>
              <output data-converter-output="${converter.id}">
                ${converter.outputs.map((output) => `<span>${output.label}: ${formatEmptyOutput(output.unit)}</span>`).join("")}
              </output>
            </label>
          `).join("")}
        </section>
        ${helpers.map((group) => `
          <section class="helper-group">
            <h3>${group.title}</h3>
            <ul>
              ${group.items.map((item) => `<li>${item}</li>`).join("")}
            </ul>
          </section>
        `).join("")}
      </aside>
    </section>

    <div class="next-panel">
      <p>${progress.guideCompleted ? "Ya recorriste todas las pistas. Puedes comparar tu predicción con el modelo." : "Abre las pistas necesarias para completar el proceso."}</p>
      ${comparisonLink}
    </div>
  `;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function updateConverter(field, converters) {
  const output = document.querySelector(`[data-converter-output="${field.dataset.converter}"]`);
  if (!output) return;

  const converter = converters.find((item) => item.id === field.dataset.converter);
  if (!converter) return;

  const value = Number(field.value);
  if (!field.value || Number.isNaN(value)) {
    output.innerHTML = converter.outputs.map((item) => `<span>${item.label}: ${formatEmptyOutput(item.unit)}</span>`).join("");
    return;
  }

  output.innerHTML = converter.outputs
    .map((item) => `<span>${item.label}: ${formatConverterValue(item.calculate(value), item.unit)}</span>`)
    .join("");
}

function formatEmptyOutput(unit) {
  return `--${unit ? ` ${unit}` : ""}`;
}

function formatConverterValue(value, unit) {
  const formatted = typeof value === "number" ? formatNumber(value) : value;
  return `${formatted}${unit ? ` ${unit}` : ""}`;
}

function formatNumber(value) {
  return new Intl.NumberFormat("es-AR", { maximumFractionDigits: 4 }).format(value);
}
