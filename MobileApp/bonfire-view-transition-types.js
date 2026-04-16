/**
 * Cross-document view transition types (Chrome 126+ with Navigation API / PageSwap).
 * Tab-bar navigations use bf-main-tab (soft crossfade). Everything else uses bf-stack (slide).
 * Pair with bonfire-view-transitions.css (@view-transition types + :active-view-transition-type rules).
 */
(function () {
  var KEY = "bf-vt-main-tab";
  var MAX_AGE_MS = 5000;

  function markTabBarNavigation() {
    try {
      sessionStorage.setItem(KEY, String(Date.now()));
    } catch (_) {}
  }

  function consumeTabBarNavigation() {
    try {
      var raw = sessionStorage.getItem(KEY);
      if (!raw) return false;
      sessionStorage.removeItem(KEY);
      var t = parseInt(raw, 10);
      if (Number.isNaN(t)) return false;
      if (Date.now() - t > MAX_AGE_MS) return false;
      return true;
    } catch (_) {
      return false;
    }
  }

  function peekTabBarNavigation() {
    try {
      var raw = sessionStorage.getItem(KEY);
      if (!raw) return false;
      var t = parseInt(raw, 10);
      if (Number.isNaN(t)) return false;
      if (Date.now() - t > MAX_AGE_MS) {
        sessionStorage.removeItem(KEY);
        return false;
      }
      return true;
    } catch (_) {
      return false;
    }
  }

  function applyTypes(vt, isMainTab) {
    if (!vt || !vt.types || typeof vt.types.add !== "function") return;
    try {
      if (typeof vt.types.clear === "function") vt.types.clear();
      vt.types.add(isMainTab ? "bf-main-tab" : "bf-stack");
    } catch (_) {}
  }

  document.addEventListener(
    "click",
    function (e) {
      if (e.defaultPrevented) return;
      if (e.button !== 0) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var el = e.target && e.target.closest && e.target.closest(".tabbar-pill a[href]");
      if (!el) return;
      var href = el.getAttribute("href");
      if (!href || href === "#" || href.indexOf("javascript:") === 0) return;
      markTabBarNavigation();
    },
    true
  );

  window.addEventListener("pageswap", function (e) {
    if (!e.viewTransition) return;
    applyTypes(e.viewTransition, peekTabBarNavigation());
  });

  window.addEventListener("pagereveal", function (e) {
    if (!e.viewTransition) return;
    applyTypes(e.viewTransition, consumeTabBarNavigation());
  });
})();
