import { renderHome } from "./screens/home.js";
import { renderModule } from "./screens/module.js";
import { renderPrediction } from "./screens/prediction.js";
import { renderGuide } from "./screens/guide.js";
import { renderComparison } from "./screens/comparison.js";
import { renderRealWorld } from "./screens/realWorld.js";
import { state } from "./state.js";

const routes = {
  "": renderHome,
  module: renderModule,
  prediction: renderPrediction,
  guide: renderGuide,
  comparison: renderComparison,
  real: renderRealWorld
};

export function startRouter() {
  window.addEventListener("hashchange", renderRoute);
  renderRoute();
}

export function navigate(path) {
  window.location.hash = path;
}

export function renderRoute() {
  const app = document.querySelector("#app");
  const parts = window.location.hash.replace(/^#\/?/, "").split("/").filter(Boolean);
  const route = parts[0] || "";

  state.activeModuleId = parts[1] || null;
  state.activeMissionId = parts[2] || null;

  const renderer = routes[route] || renderHome;
  renderer(app);
  app.focus({ preventScroll: true });
}
