import { getMissionProgress, state } from "../state.js";

export function pageHeader({ eyebrow, title, description, actions = "" }) {
  return `
    <section class="page-header">
      <div>
        <p class="eyebrow">${eyebrow}</p>
        <h1>${title}</h1>
        <p>${description}</p>
      </div>
      ${actions ? `<div class="header-actions">${actions}</div>` : ""}
    </section>
  `;
}

export function moduleCard(module) {
  const missions = state.missionsByModule[module.id] || [];
  const completed = missions.filter((mission) => {
    const progress = getMissionProgress(module.id, mission.id);
    return progress.comparisonViewed;
  }).length;

  return `
    <a class="module-card theme-${module.tema}" href="#/module/${module.id}">
      <span class="module-icon" aria-hidden="true">${module.icono}</span>
      <strong>${module.nombre}</strong>
      <small>${module.descripcion}</small>
      <span class="progress-pill">${completed}/${missions.length} misiones comparadas</span>
    </a>
  `;
}

export function missionCard(module, mission) {
  const progress = getMissionProgress(module.id, mission.id);
  const status = progress.comparisonViewed ? "Comparada" : progress.guideCompleted ? "Lista para comparar" : "En exploración";

  return `
    <article class="mission-card">
      <div>
        <span class="tag">${mission.nivel}</span>
        <h2>${mission.titulo}</h2>
        <p>${mission.pregunta}</p>
      </div>
      <div class="mission-footer">
        <span>${status}</span>
        <a class="button primary" href="#/prediction/${module.id}/${mission.id}">Entrar</a>
      </div>
    </article>
  `;
}

export function stepNav(moduleId, missionId, active) {
  const steps = [
    ["prediction", "Predicción"],
    ["guide", "Guía"],
    ["comparison", "Comparación"],
    ["real", "Experiencia"]
  ];

  return `
    <nav class="step-nav" aria-label="Secuencia pedagógica">
      ${steps.map(([route, label], index) => `
        <a class="${active === route ? "active" : ""}" href="#/${route}/${moduleId}/${missionId}">
          <span>${index + 1}</span>${label}
        </a>
      `).join("")}
    </nav>
  `;
}

export function field(question, value = "", error = "") {
  const fieldValue = value ?? "";
  const placeholder = question.placeholder ?? "";
  const min = question.min ?? "";
  const input = question.tipo === "textarea"
    ? `<textarea id="${question.id}" name="${question.id}" rows="5" placeholder="${escapeHtml(placeholder)}">${escapeHtml(fieldValue)}</textarea>`
    : `<input id="${question.id}" name="${question.id}" type="number" step="any" min="${min}" value="${escapeHtml(fieldValue)}" placeholder="${escapeHtml(placeholder)}">`;

  return `
    <label class="field">
      <span>${question.label}${question.unidad ? ` <small>(${question.unidad})</small>` : ""}</span>
      ${input}
      ${error ? `<em class="field-error">${error}</em>` : ""}
    </label>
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

export function constantsList(mission) {
  if (!mission.constantes?.length) return "";

  return `
    <aside class="side-panel">
      <h3>Constantes disponibles</h3>
      <ul>
        ${mission.constantes.map((constant) => `<li><code>${constant}</code></li>`).join("")}
      </ul>
      <p>No son respuestas: son piezas para construir el modelo.</p>
    </aside>
  `;
}
