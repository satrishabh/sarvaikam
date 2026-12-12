// Applies the saved appearance before the page draws, so a dark or enlarged page never flashes light or small.
// A plain file, not an inline script, because the server build's Content-Security-Policy allows only 'self'.
// Keep the key and values in step with src/appearance.ts.
(function () {
  try {
    var saved = JSON.parse(localStorage.getItem("sarvaikam.appearance.v1") || "null");
    if (!saved) return;
    var root = document.documentElement;
    if (["light", "dark", "contrast"].indexOf(saved.theme) >= 0) root.setAttribute("data-theme", saved.theme);
    if ([115, 130, 150].indexOf(saved.text) >= 0) {
      root.style.fontSize = saved.text + "%";
      root.setAttribute("data-text", String(saved.text));
    }
  } catch (error) {
    /* storage blocked: the defaults stand */
  }
})();
