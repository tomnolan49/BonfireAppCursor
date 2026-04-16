(function () {
  var screen = document.querySelector(".screen.screen--post-detail");
  var input = document.getElementById("pd-comment-input");
  var scroll = document.querySelector(".pd-scroll");

  if (!screen || !input) return;

  function openKeyboard() {
    screen.classList.add("pd-keyboard-open");
  }

  function closeKeyboard() {
    screen.classList.remove("pd-keyboard-open");
  }

  input.addEventListener("focus", openKeyboard);

  input.addEventListener("blur", function () {
    window.requestAnimationFrame(function () {
      if (document.activeElement === input) return;
      closeKeyboard();
    });
  });

  /* Tap scroll area (not interactive children) to dismiss keyboard */
  if (scroll) {
    scroll.addEventListener(
      "pointerdown",
      function (e) {
        if (!screen.classList.contains("pd-keyboard-open")) return;
        var t = e.target;
        if (input.contains(t) || t === input) return;
        if (t.closest(".pd-compose-bar")) return;
        if (t.closest("a") || t.closest("button")) return;
        input.blur();
      },
      { capture: true }
    );
  }

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && screen.classList.contains("pd-keyboard-open")) {
      input.blur();
      closeKeyboard();
    }
  });
})();
