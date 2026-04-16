(function () {
  document.querySelectorAll("[data-otp-row]").forEach(function (row) {
    var inputs = Array.prototype.slice.call(row.querySelectorAll(".auth-otp-digit"));
    if (!inputs.length) return;

    row.addEventListener("paste", function (e) {
      var text = (e.clipboardData || window.clipboardData).getData("text") || "";
      var digits = text.replace(/\D/g, "").slice(0, inputs.length);
      if (!digits) return;
      e.preventDefault();
      digits.split("").forEach(function (d, i) {
        if (inputs[i]) inputs[i].value = d;
      });
      var last = Math.min(digits.length, inputs.length) - 1;
      if (last >= 0) inputs[last].focus();
    });

    inputs.forEach(function (input, index) {
      input.addEventListener("input", function () {
        var v = input.value.replace(/\D/g, "");
        input.value = v.slice(-1);
        if (v && index < inputs.length - 1) inputs[index + 1].focus();
      });

      input.addEventListener("keydown", function (e) {
        if (e.key === "Backspace" && !input.value && index > 0) {
          inputs[index - 1].focus();
          inputs[index - 1].value = "";
        }
      });
    });
  });
})();
