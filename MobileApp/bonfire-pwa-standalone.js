/**
 * Marks launch from home screen / installed PWA (iOS: navigator.standalone).
 * Safe to include on every HTML page; no-op in normal Safari tabs.
 */
(function () {
  var root = document.documentElement;
  var standalone =
    (window.navigator.standalone === true) ||
    window.matchMedia("(display-mode: standalone)").matches ||
    window.matchMedia("(display-mode: fullscreen)").matches ||
    window.matchMedia("(display-mode: minimal-ui)").matches;
  if (standalone) {
    root.classList.add("bf-standalone");
  }
})();
