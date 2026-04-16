(function () {
  var STORAGE_KEY = "bonfire-dues-v1";
  var state = {
    modalMode: "one-time",
    balance: 12300,
    charges: [
      { id: "hoa-oct", title: "HOA Dues - Oct 2025", due: "Due Oct 1, 2025", cents: 12300 },
      { id: "special-assess", title: "Assessment - Streets", due: "Due Nov 1, 2025", cents: 0 },
    ],
  };

  function $(id) {
    return document.getElementById(id);
  }

  function formatMoney(cents) {
    return "$" + (cents / 100).toFixed(2);
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ balance: state.balance }));
    } catch (e) {}
  }

  function loadState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      var parsed = JSON.parse(raw);
      if (typeof parsed.balance === "number") state.balance = parsed.balance;
    } catch (e) {}
  }

  function renderCharges() {
    var list = $("dues-list");
    if (!list) return;
    $("dues-total-balance").textContent = formatMoney(state.balance);
    list.innerHTML = "";
    state.charges.forEach(function (charge) {
      var row = document.createElement("article");
      row.className = "dues-row";
      row.innerHTML =
        '<div class="dues-row-main"><p class="dues-row-title">' +
        charge.title +
        '</p><p class="dues-row-sub">' +
        charge.due +
        '</p></div><div class="dues-row-amount">' +
        formatMoney(charge.cents) +
        "</div>";
      list.appendChild(row);
    });
  }

  function openModal(mode) {
    state.modalMode = mode;
    $("dues-modal-title").textContent = mode === "auto" ? "Setup Auto-Pay" : "One-Time Payment";
    $("dues-payment-view").hidden = false;
    $("dues-confirm-view").hidden = true;
    $("dues-result-view").hidden = true;
    $("dues-modal-layer").hidden = false;
    requestAnimationFrame(function () {
      $("dues-modal").classList.add("is-open");
      document.body.style.overflow = "hidden";
    });
  }

  function closeModal() {
    $("dues-modal").classList.remove("is-open");
    window.setTimeout(function () {
      $("dues-modal-layer").hidden = true;
      document.body.style.overflow = "";
    }, 460);
  }

  function showConfirm() {
    var type = $("dues-payment-type").value;
    var method = $("dues-payment-method").value;
    var methodLabel =
      method === "checking"
        ? "Checking account ****4564"
        : method === "card"
          ? "Credit card ****2319"
          : method === "new-checking"
            ? "New checking account"
            : "New credit card";
    var typeLabel =
      type === "one-time"
        ? "One-time payment of $123.00"
        : type === "monthly"
          ? "Monthly auto-pay of $123.00"
          : "Yearly auto-pay of $1,475.00";
    $("dues-confirm-copy").textContent = typeLabel + " using " + methodLabel + ".";
    $("dues-payment-view").hidden = true;
    $("dues-confirm-view").hidden = false;
    $("dues-result-view").hidden = true;
  }

  function completePayment() {
    var shouldFail = Math.random() < 0.2;
    var card = $("dues-result-card");
    var title = $("dues-result-title");
    var sub = $("dues-result-sub");
    if (shouldFail) {
      card.classList.remove("dues-result-card--success");
      card.classList.add("dues-result-card--error");
      title.textContent = "Payment failed";
      sub.textContent = "Please verify your payment method and try again.";
    } else {
      card.classList.remove("dues-result-card--error");
      card.classList.add("dues-result-card--success");
      if (state.modalMode === "auto") {
        title.textContent = "Auto-pay enabled";
        sub.textContent = "Your future dues will process automatically on schedule.";
      } else {
        title.textContent = "Payment successful";
        sub.textContent = "Your dues payment has been processed.";
        state.balance = 0;
        state.charges = state.charges.map(function (c) {
          return c.id === "hoa-oct" ? { id: c.id, title: c.title, due: "Paid", cents: 0 } : c;
        });
        saveState();
        renderCharges();
      }
    }
    $("dues-payment-view").hidden = true;
    $("dues-confirm-view").hidden = true;
    $("dues-result-view").hidden = false;
  }

  function wireEvents() {
    $("dues-one-time-btn").addEventListener("click", function () {
      openModal("one-time");
    });
    $("dues-autopay-btn").addEventListener("click", function () {
      openModal("auto");
    });
    $("dues-modal-backdrop").addEventListener("click", closeModal);
    $("dues-modal-close").addEventListener("click", closeModal);
    $("dues-modal-back").addEventListener("click", function () {
      if (!$("dues-payment-view").hidden) {
        closeModal();
        return;
      }
      $("dues-payment-view").hidden = false;
      $("dues-confirm-view").hidden = true;
      $("dues-result-view").hidden = true;
    });
    $("dues-pay-submit").addEventListener("click", showConfirm);
    $("dues-confirm-pay").addEventListener("click", completePayment);
    $("dues-cancel-pay").addEventListener("click", closeModal);
    $("dues-result-done").addEventListener("click", closeModal);
  }

  function init() {
    loadState();
    renderCharges();
    wireEvents();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
