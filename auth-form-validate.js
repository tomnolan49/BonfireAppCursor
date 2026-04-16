(function () {
  var MSG_REQUIRED = "Please fill out this field.";
  var MSG_EMAIL = "Please enter a valid email address.";
  var MSG_OTP = "Please enter the full 6-digit code.";

  function clearAuthFieldError(wrap) {
    if (!wrap || !wrap.classList.contains("auth-field")) return;
    wrap.classList.remove("auth-field--error");
    var m = wrap.querySelector(".auth-field-error-msg");
    if (m) m.textContent = "";
  }

  function showAuthFieldError(wrap, message) {
    wrap.classList.add("auth-field--error");
    var m = wrap.querySelector(".auth-field-error-msg");
    if (!m) {
      m = document.createElement("p");
      m.className = "auth-field-error-msg";
      m.setAttribute("role", "alert");
      wrap.appendChild(m);
    }
    m.textContent = message;
  }

  function clearOtpError(wrap) {
    if (!wrap) return;
    wrap.classList.remove("auth-otp-wrap--error");
    var errEl = wrap.querySelector(".auth-otp-error-msg");
    if (errEl) errEl.textContent = "";
  }

  function validateOtpForm(form) {
    var row = form.querySelector("[data-otp-row]");
    if (!row) return true;
    var wrap = row.closest(".auth-otp-wrap");
    if (!wrap) return true;
    clearOtpError(wrap);
    var inputs = row.querySelectorAll(".auth-otp-digit");
    var ok = true;
    inputs.forEach(function (inp) {
      if (!String(inp.value || "").trim()) ok = false;
    });
    if (!ok) {
      wrap.classList.add("auth-otp-wrap--error");
      var errEl = wrap.querySelector(".auth-otp-error-msg");
      if (!errEl) {
        errEl = document.createElement("p");
        errEl.className = "auth-otp-error-msg";
        errEl.setAttribute("role", "alert");
        wrap.appendChild(errEl);
      }
      errEl.textContent = MSG_OTP;
      inputs[0].focus();
      return false;
    }
    return true;
  }

  function clearAllFormErrors(form) {
    form.querySelectorAll(".auth-field--error").forEach(function (w) {
      clearAuthFieldError(w);
    });
    form.querySelectorAll(".auth-otp-wrap").forEach(function (w) {
      clearOtpError(w);
    });
  }

  function validateStandardFields(form) {
    var firstInvalid = null;
    form.querySelectorAll(".auth-field").forEach(function (field) {
      var input = field.querySelector("input:not([type=hidden]):not([type=button]):not([type=submit]), select, textarea");
      if (!input || !input.required) return;
      var v = String(input.value || "").trim();
      if (!v) {
        showAuthFieldError(field, MSG_REQUIRED);
        if (!firstInvalid) firstInvalid = input;
        return;
      }
      if (input.type === "email" && input.validity.typeMismatch) {
        showAuthFieldError(field, MSG_EMAIL);
        if (!firstInvalid) firstInvalid = input;
      }
    });
    return firstInvalid;
  }

  document.addEventListener(
    "submit",
    function (e) {
      var form = e.target;
      if (!(form instanceof HTMLFormElement) || !form.classList.contains("auth-form--validate")) return;
      e.preventDefault();
      clearAllFormErrors(form);

      if (form.querySelector("[data-otp-row]")) {
        if (!validateOtpForm(form)) return;
        HTMLFormElement.prototype.submit.call(form);
        return;
      }

      var first = validateStandardFields(form);
      if (first) {
        first.focus();
        return;
      }
      HTMLFormElement.prototype.submit.call(form);
    },
    true
  );

  document.addEventListener(
    "input",
    function (e) {
      var t = e.target;
      if (t.classList.contains("auth-input")) {
        clearAuthFieldError(t.closest(".auth-field"));
      }
      if (t.classList.contains("auth-otp-digit")) {
        var wrap = t.closest(".auth-otp-wrap");
        if (wrap) clearOtpError(wrap);
      }
    },
    true
  );
})();
