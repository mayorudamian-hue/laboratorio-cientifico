const themeLink = document.querySelector("#theme-style");

export function setTheme(theme) {
  document.body.dataset.theme = theme || "laboratorio";
  themeLink.setAttribute("href", theme ? `css/themes/${theme}.css` : "");
}
