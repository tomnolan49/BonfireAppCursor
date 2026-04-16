/**
 * Hides .tabbar while scrolling down, shows on scroll up (Facebook-style).
 * Skipped when prefers-reduced-motion: reduce.
 *
 * iOS Safari often scrolls document/window or a different layer than the primary
 * overflow div — we listen to every plausible root and use the max scroll offset.
 */
(function () {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  var tabbar = document.querySelector(".tabbar");
  if (!tabbar) return;

  var innerSelectors = [".newsfeed-scroll", ".ai-scroll", ".pr-scroll", ".msgs-scroll"];

  function scrollTargets() {
    var list = [];
    var seen = new Set();
    function add(el) {
      if (el && el.nodeType === 1 && !seen.has(el)) {
        seen.add(el);
        list.push(el);
      }
    }
    innerSelectors.forEach(function (sel) {
      add(document.querySelector(sel));
    });
    add(document.querySelector(".device-frame .screen"));
    var se = document.scrollingElement;
    if (se) add(se);
    add(document.documentElement);
    add(document.body);
    return list;
  }

  function effectiveScrollTop() {
    var max = 0;
    scrollTargets().forEach(function (el) {
      if (typeof el.scrollTop === "number" && el.scrollTop > max) max = el.scrollTop;
    });
    var wy = window.scrollY || window.pageYOffset || 0;
    if (wy > max) max = wy;
    return max;
  }

  var targets = scrollTargets();
  if (targets.length === 0) return;

  var lastTop = effectiveScrollTop();
  var ticking = false;
  var minDelta = 5;
  var topReveal = 28;

  function onScrollFrame() {
    ticking = false;
    var st = effectiveScrollTop();
    var delta = st - lastTop;
    var html = document.documentElement;

    if (st <= topReveal) {
      html.classList.remove("bf-tabbar-scroll-hidden");
    } else if (delta > minDelta) {
      html.classList.add("bf-tabbar-scroll-hidden");
    } else if (delta < -minDelta) {
      html.classList.remove("bf-tabbar-scroll-hidden");
    }

    lastTop = st;
  }

  function schedule() {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(onScrollFrame);
    }
  }

  targets.forEach(function (el) {
    el.addEventListener("scroll", schedule, { passive: true });
  });
  window.addEventListener("scroll", schedule, { passive: true });

  /* iOS WebKit: scroll events can lag behind finger movement; touchmove keeps state in sync */
  document.addEventListener("touchmove", schedule, { passive: true });

  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", schedule, { passive: true });
  }

  if ("onscrollend" in window) {
    targets.forEach(function (el) {
      el.addEventListener("scrollend", schedule, { passive: true });
    });
    window.addEventListener("scrollend", schedule, { passive: true });
  }
})();
