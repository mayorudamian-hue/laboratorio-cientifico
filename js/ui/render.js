export function render(app, html) {
  app.innerHTML = html;
}

export function dispatchProgressChange() {
  window.dispatchEvent(new CustomEvent("laboratory:progress"));
}

export function dispatchTheme(theme) {
  window.dispatchEvent(new CustomEvent("laboratory:theme", { detail: { theme } }));
}
