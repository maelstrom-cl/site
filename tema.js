(() => {
  const root = document.documentElement;
  const key = "maelstrom-theme";
  let theme = "light";
  try {
    if (localStorage.getItem(key) === "dark") theme = "dark";
  } catch {
    // The switch remains usable if the browser blocks storage.
  }
  root.dataset.theme = theme;

  document.addEventListener("DOMContentLoaded", () => {
    const button = document.querySelector(".theme-toggle");
    const meta = document.querySelector('meta[name="theme-color"]');
    if (!button) return;

    function applyTheme() {
      const dark = theme === "dark";
      root.dataset.theme = theme;
      button.setAttribute("aria-pressed", String(dark));
      button.title = dark ? "Cambiar a tema claro" : "Cambiar a tema oscuro";
      meta?.setAttribute("content", dark ? "#101c2a" : "#eef4fa");
    }

    applyTheme();
    button.hidden = false;
    button.addEventListener("click", () => {
      theme = theme === "dark" ? "light" : "dark";
      applyTheme();
      try { localStorage.setItem(key, theme); } catch { /* Storage is optional. */ }
    });
    window.addEventListener("storage", event => {
      if (event.key !== key) return;
      theme = event.newValue === "dark" ? "dark" : "light";
      applyTheme();
    });
  });
})();

