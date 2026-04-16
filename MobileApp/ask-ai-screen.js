(function () {
  var main = document.querySelector(".screen--ask-ai");
  var layer = document.getElementById("ai-sheet-layer");
  if (!layer || !main) return;

  var backdrop = layer.querySelector(".ai-sheet-backdrop");
  var sheetHistory = document.getElementById("ai-sheet-history");
  var sheetSource = document.getElementById("ai-sheet-source");
  var openSheetEl = null;

  var menuBtn = document.getElementById("ai-btn-menu");
  var sourceBtn = document.getElementById("ai-btn-source");
  var searchBtn = document.getElementById("ai-btn-search");
  var backBtn = document.getElementById("ai-btn-back");
  var viewHome = document.getElementById("ai-view-home");
  var viewChat = document.getElementById("ai-view-chat");
  var composerForm = document.getElementById("ai-composer-form");
  var composerInput = document.getElementById("ai-composer-input");
  var suggestionBtns = document.querySelectorAll("[data-ai-suggest]");

  var AI_COMPOSER_KB_GAP = 8;
  var AI_COMPOSER_KB_THRESHOLD = 52;
  var AI_SCROLL_CLAMP_GAP = 8;
  var AI_LAYOUT_SHRINK_MIN = 64;
  var scrollClampRafPending = false;
  /** Updated when input is not focused — used to detect Android layout resize when the keyboard opens. */
  var innerHeightRef = window.innerHeight;

  function refreshInnerHeightRef() {
    if (!composerInput || document.activeElement !== composerInput) {
      innerHeightRef = Math.max(innerHeightRef, window.innerHeight);
    }
  }

  window.addEventListener("resize", refreshInnerHeightRef);
  window.addEventListener("orientationchange", function () {
    window.setTimeout(function () {
      innerHeightRef = window.innerHeight;
    }, 250);
  });

  function clampAiScrollAboveComposer() {
    if (!main.classList.contains("ai-composer--keyboard")) return;
    var aiScroll = main.querySelector(".ai-scroll");
    if (!aiScroll || !composerForm) return;
    var compTop = composerForm.getBoundingClientRect().top;
    var scrollTop = aiScroll.getBoundingClientRect().top;
    var mh = Math.floor(compTop - scrollTop - AI_SCROLL_CLAMP_GAP);
    aiScroll.style.maxHeight = Math.max(120, mh) + "px";
  }

  function scheduleScrollClamp() {
    if (scrollClampRafPending) return;
    scrollClampRafPending = true;
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        scrollClampRafPending = false;
        clampAiScrollAboveComposer();
      });
    });
  }

  function syncComposerDock() {
    if (!composerForm || !main) return;
    var aiScroll = main.querySelector(".ai-scroll");

    var vv = window.visualViewport;
    var kbInset = 0;
    if (vv) {
      kbInset = Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop));
    }

    var inputFocused = composerInput && document.activeElement === composerInput;
    var layoutShrunk =
      inputFocused && window.innerHeight < innerHeightRef - AI_LAYOUT_SHRINK_MIN;
    var dockToKeyboard =
      inputFocused && (kbInset > AI_COMPOSER_KB_THRESHOLD || layoutShrunk);
    var effectiveKbInset = kbInset;
    if (layoutShrunk && kbInset < AI_COMPOSER_KB_THRESHOLD) {
      effectiveKbInset = Math.max(kbInset, innerHeightRef - window.innerHeight);
    }

    if (dockToKeyboard) {
      main.classList.add("ai-composer--keyboard");
      composerForm.style.bottom = Math.max(AI_COMPOSER_KB_GAP, effectiveKbInset + AI_COMPOSER_KB_GAP) + "px";
      scheduleScrollClamp();
    } else {
      main.classList.remove("ai-composer--keyboard");
      composerForm.style.bottom = "";
      if (aiScroll) aiScroll.style.maxHeight = "";
    }
  }

  function scheduleComposerDock() {
    syncComposerDock();
    requestAnimationFrame(syncComposerDock);
    [60, 200, 400].forEach(function (ms) {
      window.setTimeout(syncComposerDock, ms);
    });
  }

  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", syncComposerDock);
    window.visualViewport.addEventListener("scroll", syncComposerDock);
  }
  window.addEventListener("resize", syncComposerDock);
  window.addEventListener("orientationchange", syncComposerDock);

  if (composerInput) {
    composerInput.addEventListener("focus", function () {
      innerHeightRef = Math.max(innerHeightRef, window.innerHeight);
      syncComposerDock();
      scheduleComposerDock();
    });
    composerInput.addEventListener("blur", function () {
      window.setTimeout(function () {
        refreshInnerHeightRef();
        syncComposerDock();
      }, 50);
      window.setTimeout(function () {
        refreshInnerHeightRef();
        syncComposerDock();
      }, 320);
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", syncComposerDock);
  } else {
    syncComposerDock();
  }

  function lockScroll(on) {
    main.classList.toggle("ai-scroll-locked", on);
  }

  function openSheet(sheet) {
    if (!sheet) return;
    closeSheet(false);
    openSheetEl = sheet;
    layer.classList.add("is-active");
    sheet.classList.add("is-open");
    lockScroll(true);
    requestAnimationFrame(function () {
      sheet.offsetHeight;
    });
  }

  function closeSheet(animate) {
    if (animate === undefined) animate = true;
    if (!openSheetEl) {
      layer.classList.remove("is-active");
      lockScroll(false);
      return;
    }
    var sheet = openSheetEl;
    openSheetEl = null;
    sheet.classList.remove("ai-sheet--dragging");
    sheet.style.transform = "";
    if (!animate) {
      sheet.classList.remove("is-open");
      layer.classList.remove("is-active");
      lockScroll(false);
      return;
    }
    sheet.classList.remove("is-open");
    window.setTimeout(function () {
      if (!layer.querySelector(".ai-sheet.is-open")) {
        layer.classList.remove("is-active");
        lockScroll(false);
      }
    }, 480);
  }

  if (backdrop) {
    backdrop.addEventListener("click", function () {
      closeSheet(true);
    });
  }

  layer.querySelectorAll("[data-ai-sheet-close]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      closeSheet(true);
    });
  });

  if (menuBtn) {
    menuBtn.addEventListener("click", function () {
      openSheet(sheetHistory);
    });
  }

  if (sourceBtn) {
    sourceBtn.addEventListener("click", function () {
      openSheet(sheetSource);
    });
  }

  if (searchBtn) {
    searchBtn.addEventListener("click", function () {
      if (composerInput) {
        composerInput.focus();
      }
    });
  }

  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (layer.classList.contains("is-active")) {
      closeSheet(true);
      return;
    }
    if (main.classList.contains("ai-mode-chat")) {
      e.preventDefault();
      exitChat();
    }
  });

  function setViewA11y(inChat) {
    if (viewHome) {
      viewHome.setAttribute("aria-hidden", inChat ? "true" : "false");
    }
    if (viewChat) {
      viewChat.setAttribute("aria-hidden", inChat ? "false" : "true");
    }
  }

  function enterChat(question) {
    main.classList.add("ai-mode-chat");
    setViewA11y(true);
    if (backBtn) {
      backBtn.hidden = false;
      backBtn.setAttribute("aria-hidden", "false");
    }
    var bubble = document.getElementById("ai-user-bubble-text");
    if (bubble && question) bubble.textContent = question;
    if (composerInput) composerInput.value = "";
    var scroll = document.querySelector(".ai-scroll");
    if (scroll) {
      window.setTimeout(function () {
        scroll.scrollTop = scroll.scrollHeight;
      }, 420);
    }
  }

  function exitChat() {
    main.classList.remove("ai-mode-chat");
    setViewA11y(false);
    if (backBtn) {
      backBtn.hidden = true;
      backBtn.setAttribute("aria-hidden", "true");
    }
    var scroll = document.querySelector(".ai-scroll");
    if (scroll) scroll.scrollTop = 0;
  }

  if (backBtn) {
    backBtn.addEventListener("click", function () {
      exitChat();
    });
  }

  suggestionBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var q = btn.getAttribute("data-ai-suggest") || btn.textContent.trim();
      enterChat(q);
    });
  });

  if (composerForm) {
    composerForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var q = (composerInput && composerInput.value.trim()) || "";
      if (!q) {
        if (composerInput) composerInput.focus();
        return;
      }
      enterChat(q);
    });
  }

  document.querySelectorAll("[data-ai-open-history]").forEach(function (el) {
    el.addEventListener("click", function () {
      var q = el.getAttribute("data-ai-suggest") || "";
      closeSheet(true);
      window.setTimeout(function () {
        if (q) enterChat(q);
      }, 200);
    });
  });

  /* Drag-to-dismiss (handle + top of sheet) — Silk-like feel */
  var dragStartY = 0;
  var dragDY = 0;
  var dragging = false;
  var activeDragSheet = null;

  function onDragStart(clientY, sheet) {
    if (!sheet || !sheet.classList.contains("is-open")) return;
    dragging = true;
    activeDragSheet = sheet;
    dragStartY = clientY;
    dragDY = 0;
    sheet.classList.add("ai-sheet--dragging");
  }

  function onDragMove(clientY) {
    if (!dragging || !activeDragSheet) return;
    dragDY = Math.max(0, clientY - dragStartY);
    activeDragSheet.style.transform = "translate3d(0, " + dragDY + "px, 0)";
  }

  function onDragEnd() {
    if (!dragging || !activeDragSheet) return;
    var sheet = activeDragSheet;
    dragging = false;
    activeDragSheet = null;
    sheet.classList.remove("ai-sheet--dragging");
    var threshold = Math.min(120, sheet.offsetHeight * 0.22);
    if (dragDY > threshold) {
      closeSheet(true);
    } else {
      sheet.style.transform = "";
    }
    dragDY = 0;
  }

  [sheetHistory, sheetSource].forEach(function (sheet) {
    if (!sheet) return;
    var handle = sheet.querySelector(".ai-sheet-handle");
    var head = sheet.querySelector(".ai-sheet-head");
    [handle, head].forEach(function (zone) {
      if (!zone) return;
      zone.addEventListener(
        "touchstart",
        function (e) {
          if (e.touches.length !== 1) return;
          onDragStart(e.touches[0].clientY, sheet);
        },
        { passive: true }
      );
      zone.addEventListener(
        "mousedown",
        function (e) {
          if (e.button !== 0) return;
          e.preventDefault();
          onDragStart(e.clientY, sheet);
          function mm(ev) {
            onDragMove(ev.clientY);
          }
          function mu() {
            document.removeEventListener("mousemove", mm);
            document.removeEventListener("mouseup", mu);
            onDragEnd();
          }
          document.addEventListener("mousemove", mm);
          document.addEventListener("mouseup", mu);
        },
        true
      );
    });
    sheet.addEventListener(
      "touchmove",
      function (e) {
        if (!dragging || sheet !== activeDragSheet) return;
        if (e.touches.length === 1) {
          onDragMove(e.touches[0].clientY);
        }
      },
      { passive: true }
    );
    sheet.addEventListener("touchend", onDragEnd, { passive: true });
    sheet.addEventListener("touchcancel", onDragEnd, { passive: true });
  });
})();
