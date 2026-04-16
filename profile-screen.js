(function () {
  var main = document.querySelector(".screen--profile");
  var layer = document.getElementById("pr-sheet-layer");
  if (!layer || !main) return;

  var backdrop = layer.querySelector(".pr-sheet-backdrop");
  var sheets = layer.querySelectorAll(".pr-sheet");
  var openSheetEl = null;

  var legalTitle = document.getElementById("pr-legal-title");
  var legalBack = document.getElementById("pr-legal-back");
  var legalList = document.getElementById("pr-legal-list");
  var legalPrivacy = document.getElementById("pr-legal-privacy");
  var legalTerms = document.getElementById("pr-legal-terms");

  var photoContext = "header";
  var pendingFileCrop = false;
  var avatarImg = document.getElementById("pr-avatar");
  var photoCropImg = document.getElementById("pr-crop-img");
  var photoTitleEl = document.getElementById("pr-sheet-photo-title");
  var accountPhotoHas = document.getElementById("pr-account-photo-has");
  var accountPhotoEmpty = document.getElementById("pr-account-photo-empty");
  var accountThumbImg = document.getElementById("pr-account-thumb-img");
  var resPhotoHas = document.getElementById("pr-res-photo-has");
  var resPhotoEmpty = document.getElementById("pr-res-photo-empty");
  var resThumbImg = document.getElementById("pr-res-thumb-img");
  var fileInput = document.getElementById("pr-photo-file-input");

  function lockScroll(on) {
    main.classList.toggle("pr-scroll-locked", on);
  }

  function resetLegalToList() {
    if (!legalTitle || !legalList) return;
    legalTitle.textContent = "Bonfire Legal";
    if (legalBack) legalBack.hidden = true;
    legalList.hidden = false;
    if (legalPrivacy) legalPrivacy.hidden = true;
    if (legalTerms) legalTerms.hidden = true;
  }

  function showLegalDoc(which) {
    if (!legalList || !legalTitle || !legalBack) return;
    legalList.hidden = true;
    if (legalPrivacy) legalPrivacy.hidden = which !== "privacy";
    if (legalTerms) legalTerms.hidden = which !== "terms";
    legalBack.hidden = false;
    legalTitle.textContent = which === "privacy" ? "Privacy Policy" : "Terms and conditions";
  }

  function getSheet(key) {
    return document.getElementById("pr-sheet-" + key);
  }

  function syncCropTitle() {
    if (!photoTitleEl) return;
    if (photoContext === "residence") {
      photoTitleEl.textContent = "Residence Photo";
    } else {
      photoTitleEl.textContent = "Account Profile Picture";
    }
  }

  function syncCropFromContext() {
    if (!photoCropImg) return;
    var src = "";
    if (photoContext === "residence" && resThumbImg) src = resThumbImg.currentSrc || resThumbImg.src;
    else if (photoContext === "account" && accountThumbImg) src = accountThumbImg.currentSrc || accountThumbImg.src;
    else if (photoContext === "header" && avatarImg) src = avatarImg.currentSrc || avatarImg.src;
    if (src) photoCropImg.src = src;
  }

  function showPhotoHas(hasEl, emptyEl) {
    if (hasEl) {
      hasEl.hidden = false;
      hasEl.removeAttribute("hidden");
    }
    if (emptyEl) {
      emptyEl.hidden = true;
      emptyEl.setAttribute("hidden", "");
    }
  }

  function showPhotoEmpty(hasEl, emptyEl) {
    if (hasEl) {
      hasEl.hidden = true;
      hasEl.setAttribute("hidden", "");
    }
    if (emptyEl) {
      emptyEl.hidden = false;
      emptyEl.removeAttribute("hidden");
    }
  }

  function applyPhotoConfirm() {
    if (!photoCropImg) return;
    var src = photoCropImg.src;
    if (photoContext === "header" && avatarImg) avatarImg.src = src;
    if (photoContext === "account") {
      if (accountThumbImg) accountThumbImg.src = src;
      showPhotoHas(accountPhotoHas, accountPhotoEmpty);
    }
    if (photoContext === "residence") {
      if (resThumbImg) resThumbImg.src = src;
      showPhotoHas(resPhotoHas, resPhotoEmpty);
    }
    closeSheet(true);
  }

  function openPhotoSource(ctx) {
    photoContext = ctx || "header";
    openSheet("photo-source");
  }

  function pickPhotoSource(mode) {
    if (!fileInput) {
      syncCropTitle();
      syncCropFromContext();
      closeSheet(false);
      openSheet("photo");
      return;
    }
    fileInput.value = "";
    if (mode === "camera") {
      fileInput.setAttribute("capture", "environment");
    } else {
      fileInput.removeAttribute("capture");
    }
    fileInput.click();
  }

  function openSheet(key) {
    var sheet = typeof key === "string" ? getSheet(key) : key;
    if (!sheet) return;
    closeSheet(false);
    if (key === "legal" || sheet.id === "pr-sheet-legal") resetLegalToList();
    openSheetEl = sheet;
    sheet.removeAttribute("hidden");
    layer.classList.add("is-active");
    layer.setAttribute("aria-hidden", "false");
    requestAnimationFrame(function () {
      sheet.classList.add("is-open");
    });
    if (sheet.id === "pr-sheet-photo") {
      syncCropTitle();
      if (!pendingFileCrop) syncCropFromContext();
      pendingFileCrop = false;
    }
    lockScroll(true);
  }

  function closeSheet(animate) {
    if (animate === undefined) animate = true;
    if (!openSheetEl) {
      layer.classList.remove("is-active");
      layer.setAttribute("aria-hidden", "true");
      lockScroll(false);
      return;
    }
    var sheet = openSheetEl;
    openSheetEl = null;
    sheet.classList.remove("pr-sheet--dragging");
    sheet.style.transform = "";
    if (sheet.id === "pr-sheet-legal") resetLegalToList();
    if (!animate) {
      sheet.classList.remove("is-open");
      sheet.setAttribute("hidden", "");
      layer.classList.remove("is-active");
      layer.setAttribute("aria-hidden", "true");
      lockScroll(false);
      return;
    }
    sheet.classList.remove("is-open");
    window.setTimeout(function () {
      if (!layer.querySelector(".pr-sheet.is-open")) {
        layer.classList.remove("is-active");
        layer.setAttribute("aria-hidden", "true");
        lockScroll(false);
      }
      sheet.setAttribute("hidden", "");
    }, 480);
  }

  if (backdrop) {
    backdrop.addEventListener("click", function () {
      closeSheet(true);
    });
  }

  layer.querySelectorAll("[data-pr-sheet-close]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      closeSheet(true);
    });
  });

  document.querySelectorAll("[data-pr-open-sheet]").forEach(function (el) {
    el.addEventListener("click", function () {
      var k = el.getAttribute("data-pr-open-sheet");
      if (k) openSheet(k);
    });
  });

  if (legalBack) {
    legalBack.addEventListener("click", function () {
      resetLegalToList();
    });
  }

  layer.querySelectorAll("[data-pr-legal-doc]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var which = btn.getAttribute("data-pr-legal-doc");
      if (which === "privacy" || which === "terms") showLegalDoc(which);
    });
  });

  document.querySelectorAll("[data-pr-photo-source]").forEach(function (el) {
    el.addEventListener("click", function () {
      var ctx = el.getAttribute("data-pr-photo-source");
      openPhotoSource(ctx || "header");
    });
  });

  document.querySelectorAll("[data-pr-photo-change]").forEach(function (el) {
    el.addEventListener("click", function () {
      openPhotoSource(el.getAttribute("data-pr-photo-change") || "header");
    });
  });

  document.querySelectorAll("[data-pr-photo-add]").forEach(function (el) {
    el.addEventListener("click", function () {
      openPhotoSource(el.getAttribute("data-pr-photo-add") || "header");
    });
  });

  layer.querySelectorAll("[data-pr-photo-pick]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      pickPhotoSource(btn.getAttribute("data-pr-photo-pick"));
    });
  });

  layer.querySelectorAll("[data-pr-photo-confirm]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      applyPhotoConfirm();
    });
  });

  var accountDel = document.getElementById("pr-account-photo-del");
  if (accountDel) {
    accountDel.addEventListener("click", function () {
      showPhotoEmpty(accountPhotoHas, accountPhotoEmpty);
    });
  }

  var resDel = document.getElementById("pr-res-photo-del");
  if (resDel) {
    resDel.addEventListener("click", function () {
      showPhotoEmpty(resPhotoHas, resPhotoEmpty);
    });
  }

  if (fileInput && photoCropImg) {
    fileInput.addEventListener("change", function () {
      var f = fileInput.files && fileInput.files[0];
      if (!f) return;
      try {
        var url = URL.createObjectURL(f);
        photoCropImg.src = url;
        pendingFileCrop = true;
      } catch (e) {
        return;
      }
      syncCropTitle();
      closeSheet(false);
      openSheet("photo");
    });
  }

  layer.querySelectorAll("[data-pr-toggle]").forEach(function (sw) {
    sw.addEventListener("click", function () {
      var on = sw.getAttribute("aria-checked") === "true";
      sw.setAttribute("aria-checked", on ? "false" : "true");
    });
  });

  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (layer.classList.contains("is-active")) {
      if (legalBack && !legalBack.hidden) {
        resetLegalToList();
        e.preventDefault();
        return;
      }
      closeSheet(true);
    }
  });

  /* Drag-to-dismiss — match Ask AI / Silk-style sheets */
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
    sheet.classList.add("pr-sheet--dragging");
  }

  function onDragMove(clientY) {
    if (!dragging || !activeDragSheet) return;
    dragDY = Math.max(0, clientY - dragStartY);
    activeDragSheet.style.transform = "translate3d(0, " + dragDY + "px, 0) scale(1)";
  }

  function onDragEnd() {
    if (!dragging || !activeDragSheet) return;
    var sheet = activeDragSheet;
    dragging = false;
    activeDragSheet = null;
    sheet.classList.remove("pr-sheet--dragging");
    var threshold = Math.min(120, sheet.offsetHeight * 0.22);
    if (dragDY > threshold && openSheetEl === sheet) {
      sheet.style.transform = "";
      closeSheet(true);
    } else {
      sheet.style.transform = "";
    }
    dragDY = 0;
  }

  sheets.forEach(function (sheet) {
    var handle = sheet.querySelector(".pr-sheet-handle");
    var head = sheet.querySelector(".pr-sheet-head");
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
