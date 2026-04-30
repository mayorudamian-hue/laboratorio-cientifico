import { state } from "../state.js";
import { pageHeader, moduleCard } from "../ui/components.js";
import { dispatchTheme, render } from "../ui/render.js";

export function renderHome(app) {
  dispatchTheme(null);

  render(app, `
    ${pageHeader({
      eyebrow: "Laboratorio principal",
      title: "Investiga escalas, modelos y relaciones",
      description: "Elige un módulo. Cada misión empieza con una predicción obligatoria antes de cualquier comparación."
    })}

    <section class="lab-dashboard">
      <div class="dashboard-panel">
        <h2>Secuencia de investigación</h2>
        <div class="sequence-grid">
          <span>🔮 Predicción</span>
          <span>🧭 Guía paso a paso</span>
          <span>📊 Comparación</span>
          <span>🌍 Experiencia real</span>
          <span>📈 Modo funciones</span>
        </div>
      </div>
      <div class="dashboard-panel compact">
        <h2>Regla central</h2>
        <p>La app acompaña el razonamiento: no muestra resultados sin proceso previo.</p>
      </div>
    </section>

    <section class="module-grid" aria-label="Módulos científicos">
      ${state.modules.map(moduleCard).join("")}
    </section>
  `);
}
