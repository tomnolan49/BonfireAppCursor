(function () {
  var codeEl = document.getElementById("inv-code");
  var linkEl = document.getElementById("inv-link");
  var copyLinkBtn = document.getElementById("inv-copy-link");
  var copyCodeBtn = document.getElementById("inv-copy-code");
  var emailBtn = document.getElementById("inv-send-email");
  var smsBtn = document.getElementById("inv-send-sms");
  var statusEl = document.getElementById("inv-status");

  if (!codeEl || !linkEl) return;

  var STORAGE_KEY = "bonfire-residence-invite-demo";

  /** Six-digit invite code formatted as 113-090 (three digits, hyphen, three digits). */
  function generateInviteCode() {
    function triple() {
      var n = Math.floor(Math.random() * 1000);
      var s = String(n);
      if (n < 10) return "00" + s;
      if (n < 100) return "0" + s;
      return s;
    }
    return triple() + "-" + triple();
  }

  function buildJoinUrl(code) {
    var path = "auth-join-household.html?code=" + encodeURIComponent(code);
    try {
      return new URL(path, window.location.href).href;
    } catch (e) {
      return path;
    }
  }

  function showStatus(msg) {
    if (!statusEl) return;
    statusEl.textContent = msg;
    statusEl.removeAttribute("aria-hidden");
    window.clearTimeout(showStatus._t);
    showStatus._t = window.setTimeout(function () {
      statusEl.textContent = "";
      statusEl.setAttribute("aria-hidden", "true");
    }, 3500);
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(function () {
        showStatus("Copied to clipboard.");
      });
    }
    try {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.left = "-9999px";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      showStatus("Copied to clipboard.");
      return Promise.resolve();
    } catch (err) {
      showStatus("Copy not supported in this browser.");
      return Promise.reject(err);
    }
  }

  function emailBody(code, joinUrl) {
    return (
      "Hi — I'm inviting you to join our residence on Bonfire for Mills Farm.\n\n" +
      "Open this link to get started:\n" +
      joinUrl +
      "\n\n" +
      "Your residence invite code: " +
      code +
      "\n\n" +
      "You'll enter the code when prompted so your account is linked to our residence at 123 Main St, Overland Park, KS."
    );
  }

  function smsBody(code, joinUrl) {
    return (
      "Join our residence on Bonfire (Mills Farm). Code: " +
      code +
      ". Link: " +
      joinUrl
    );
  }

  function applyInvite(code) {
    var joinUrl = buildJoinUrl(code);
    codeEl.textContent = code;
    linkEl.textContent = joinUrl;

    if (emailBtn) {
      var subj = "Your Bonfire residence invite";
      var body = emailBody(code, joinUrl);
      emailBtn.setAttribute(
        "href",
        "mailto:?subject=" + encodeURIComponent(subj) + "&body=" + encodeURIComponent(body)
      );
    }
    if (smsBtn) {
      smsBtn.setAttribute("href", "sms:?&body=" + encodeURIComponent(smsBody(code, joinUrl)));
    }

    try {
      sessionStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ code: code, joinUrl: joinUrl, t: Date.now() })
      );
    } catch (e) {}
  }

  function restore() {
    try {
      var raw = sessionStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      var data = JSON.parse(raw);
      if (data && data.code && /^\d{3}-\d{3}$/.test(data.code)) {
        applyInvite(data.code);
      }
    } catch (e) {}
  }

  restore();
  if (!codeEl.textContent.trim()) {
    applyInvite(generateInviteCode());
  }

  if (copyLinkBtn) {
    copyLinkBtn.addEventListener("click", function () {
      copyText(linkEl.textContent.trim());
    });
  }
  if (copyCodeBtn) {
    copyCodeBtn.addEventListener("click", function () {
      copyText(codeEl.textContent.trim());
    });
  }
})();
