(() => {
  const root = document.documentElement;
  const key = "maelstrom-theme";
  const browserTheme = window.matchMedia("(prefers-color-scheme: dark)");
  const favicon = document.querySelector('link[rel="icon"]');
  const lightIcon = favicon && new URL(favicon.href);
  const darkIcon = lightIcon && new URL("favicon-maelstrom-dark.svg", lightIcon);
  const preferredTheme = value => value === "light" || value === "dark" ? value : null;
  let selection = null;
  try {
    selection = preferredTheme(localStorage.getItem(key));
  } catch {
    // The switch remains usable if the browser blocks storage.
  }

  if (favicon) {
    function updateFavicon() {
      const icon = browserTheme.matches ? darkIcon : lightIcon;
      if (favicon.href !== icon.href) favicon.href = icon.href;
    }

    updateFavicon();
    browserTheme.addEventListener("change", updateFavicon);
  }

  function applyAppearance() {
    const theme = selection ?? (browserTheme.matches ? "dark" : "light");
    root.dataset.theme = theme;
    return theme;
  }

  applyAppearance();

  document.addEventListener("DOMContentLoaded", () => {
    const button = document.querySelector(".theme-toggle");
    const meta = document.querySelector('meta[name="theme-color"]');
    if (!button) return;

    function applyTheme() {
      const dark = applyAppearance() === "dark";
      button.setAttribute("aria-pressed", String(dark));
      button.title = dark ? "Cambiar a tema claro" : "Cambiar a tema oscuro";
      meta?.setAttribute("content", dark ? "#101c2a" : "#eef4fa");
    }

    applyTheme();
    button.hidden = false;
    button.addEventListener("click", () => {
      selection = root.dataset.theme === "dark" ? "light" : "dark";
      applyTheme();
      try { localStorage.setItem(key, selection); } catch { /* Storage is optional. */ }
    });
    browserTheme.addEventListener("change", applyTheme);
    window.addEventListener("storage", event => {
      if (event.key !== key && event.key !== null) return;
      selection = preferredTheme(event.newValue);
      applyTheme();
    });
  });
})();

