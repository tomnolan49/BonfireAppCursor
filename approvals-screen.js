(function () {
  var STORAGE_KEY = "bonfire-approval-requests-v2";
  var REQUEST_TYPES = [
    {
      id: "home-architectural-change",
      name: "Home Architectural Change",
      description: "Submit plans for additions, decks, porches, or windows for review.",
      feeCents: 10000,
    },
    {
      id: "home-paint-color-change",
      name: "Home Paint Color Change",
      description: "Request approval for new exterior paint colors.",
      feeCents: 0,
    },
    {
      id: "new-structure-property",
      name: "New Structure on Property",
      description: "Propose new builds like sheds or garages for approval.",
      feeCents: 10000,
    },
    {
      id: "landscaping-change",
      name: "Landscaping Change",
      description: "Submit plans for walls, garden beds, or hardscapes to be reviewed.",
      feeCents: 0,
    },
  ];

  var requests = [];
  var state = { selectedType: null };

  function $(id) {
    return document.getElementById(id);
  }

  function loadRequests() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      requests = raw ? JSON.parse(raw) : [];
    } catch (e) {
      requests = [];
    }
  }

  function saveRequests() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(requests));
    } catch (e) {}
  }

  function formatMoney(cents) {
    return "$" + (cents / 100).toFixed(2);
  }

  function escapeHtml(s) {
    var d = document.createElement("div");
    d.textContent = s == null ? "" : String(s);
    return d.innerHTML;
  }

  function formatSubmittedDate(iso) {
    return new Date(iso).toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }

  function showFormScreen(show) {
    $("appr-list-screen").hidden = !!show;
    $("appr-form-screen").hidden = !show;
  }

  function syncPaymentFields() {
    var block = $("appr-payment-block");
    var fields = $("appr-card-fields");
    if (!block || block.hidden || !fields) {
      if (fields) fields.hidden = true;
      return;
    }
    var selected = document.querySelector('input[name="appr-pay-method"]:checked');
    fields.hidden = !selected || selected.value !== "new-card";
  }

  function renderList() {
    var wrap = $("appr-list");
    if (!wrap) return;
    wrap.innerHTML = "";
    REQUEST_TYPES.forEach(function (item) {
      var card = document.createElement("article");
      card.className = "appr-item";
      card.innerHTML =
        '<button type="button" class="appr-item__row" data-open-id="' +
        item.id +
        '">' +
        '<span><span class="appr-item__title">' +
        escapeHtml(item.name) +
        '</span><span class="appr-item__desc">' +
        escapeHtml(item.description) +
        '</span></span><span class="appr-item__arrow" aria-hidden="true"><svg viewBox="0 0 20 20" fill="none"><path d="M13.082 9.52637C13.3222 9.82091 13.3048 10.2557 13.0303 10.5303L8.03027 15.5303C7.73741 15.8231 7.26263 15.8231 6.96973 15.5303C6.67683 15.2374 6.67683 14.7626 6.96973 14.4697L11.4395 10L6.96973 5.53027C6.67683 5.23738 6.67683 4.76262 6.96973 4.46973C7.26263 4.17692 7.73741 4.17686 8.03027 4.46973L13.0303 9.46973L13.082 9.52637Z" fill="currentColor"/></svg></span></button>';
      wrap.appendChild(card);
    });
  }

  function renderRequestCards() {
    var wrap = $("appr-cards");
    var section = $("appr-my-wrap");
    if (!wrap || !section) return;
    if (!requests.length) {
      wrap.innerHTML = "";
      section.hidden = true;
      return;
    }
    section.hidden = false;
    wrap.innerHTML = "";
    requests
      .slice()
      .sort(function (a, b) {
        return new Date(b.createdAt) - new Date(a.createdAt);
      })
      .forEach(function (r) {
        var statusClass = "appr-card__status appr-card__status--pending";
        var statusText = "Your request has been submitted";
        var statusIcon =
          '<svg class="appr-card__status-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="10" stroke="#9A7A2C" stroke-width="2"/><path d="M12 7.5v5" stroke="#9A7A2C" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="16.5" r="1.2" fill="#9A7A2C"/></svg>';
        var bodyMessage = "";
        if (r.status === "approved") {
          statusClass = "appr-card__status";
          statusText = "Your request has been approved";
          statusIcon =
            '<svg class="appr-card__status-icon" width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M1.61228 9.11066C1.66331 11.4188 1.68882 12.5729 2.57165 13.4278C3.45448 14.2827 4.68316 14.3125 7.14052 14.3721C8.65505 14.4088 7.34491 14.4088 8.85943 14.3721C11.3168 14.3125 12.5455 14.2827 13.4283 13.4278C14.3111 12.5729 14.3366 11.4188 14.3877 9.11066C14.4041 8.3685 14.4041 7.63072 14.3877 6.88856C14.3366 4.5804 14.3111 3.42631 13.4283 2.5714C12.5455 1.71649 11.3168 1.68671 8.85943 1.62714C7.34491 1.59043 8.65504 1.59043 7.14052 1.62714C4.68316 1.6867 3.45448 1.71648 2.57165 2.57139C1.68881 3.4263 1.6633 4.58039 1.61228 6.88855C1.59587 7.63072 1.59587 8.3685 1.61228 9.11066Z" stroke="#027471" stroke-width="1.5" stroke-linejoin="round"/><path d="M5.59985 8.40039L7.19985 10.0004L10.7999 6.40039" stroke="#027471" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
        } else if (r.status === "rejected") {
          statusClass = "appr-card__status appr-card__status--rejected";
          statusText = "Your request has been rejected";
          statusIcon =
            '<svg class="appr-card__status-icon" width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M1.61228 9.11066C1.66331 11.4188 1.68882 12.5729 2.57165 13.4278C3.45448 14.2827 4.68316 14.3125 7.14052 14.3721C8.65505 14.4088 7.34491 14.4088 8.85943 14.3721C11.3168 14.3125 12.5455 14.2827 13.4283 13.4278C14.3111 12.5729 14.3366 11.4188 14.3877 9.11066C14.4041 8.3685 14.4041 7.63072 14.3877 6.88856C14.3366 4.5804 14.3111 3.42631 13.4283 2.5714C12.5455 1.71649 11.3168 1.68671 8.85943 1.62714C7.34491 1.59043 8.65504 1.59043 7.14052 1.62714C4.68316 1.6867 3.45448 1.71648 2.57165 2.57139C1.68881 3.4263 1.6633 4.58039 1.61228 6.88855C1.59587 7.63072 1.59587 8.3685 1.61228 9.11066Z" stroke="#FF5F45" stroke-width="1.5" stroke-linejoin="round"/><path d="M7.99988 5.29883V6.89883V8.49883M7.99988 10.7389H8.00788" stroke="#FF5F45" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
          bodyMessage = r.rejectMessage || "";
        }
        var card = document.createElement("article");
        card.className = "appr-card";
        card.innerHTML =
          '<div class="appr-card__row">' +
          '<span><p class="appr-card__title">' +
          escapeHtml(r.typeName) +
          '</p><p class="appr-card__meta">Submitted ' +
          formatSubmittedDate(r.createdAt) +
          '</p></span><button type="button" class="appr-link-btn">View</button></div>' +
          '<hr class="appr-card__sep" />' +
          '<div class="appr-card__status-row">' +
          statusIcon +
          '<p class="' +
          statusClass +
          '">' +
          statusText +
          "</p></div>" +
          (bodyMessage ? '<p class="appr-card__message">' + escapeHtml(bodyMessage) + "</p>" : "");
        wrap.appendChild(card);
      });
  }

  function openForm(typeId) {
    var selected = REQUEST_TYPES.find(function (r) {
      return r.id === typeId;
    });
    if (!selected) return;
    state.selectedType = selected;
    $("appr-form-type").textContent = selected.name;
    $("appr-form-desc").textContent = selected.description;
    $("appr-fee-row").textContent = formatMoney(selected.feeCents) + " fee";
    $("appr-payment-block").hidden = selected.feeCents <= 0;
    $("appr-submit-btn").textContent = "Send Approval Request";
    $("appr-form").reset();
    syncPaymentFields();
    showFormScreen(true);
  }

  function submitRequest(e) {
    e.preventDefault();
    if (!state.selectedType) return;
    var notes = $("appr-notes").value.trim();
    var dateISO = $("appr-date").value;
    if (!notes || !dateISO) {
      alert("Please complete all required fields.");
      return;
    }
    if (!$("appr-payment-block").hidden) {
      var selectedPay = document.querySelector('input[name="appr-pay-method"]:checked');
      if (selectedPay && selectedPay.value === "new-card") {
        var cardName = $("appr-card-name").value.trim();
        var cardNumber = $("appr-card-number").value.trim();
        var cardExp = $("appr-card-exp").value.trim();
        var cardCvc = $("appr-card-cvc").value.trim();
        if (!cardName || !cardNumber || !cardExp || !cardCvc) {
          alert("Please complete the new card fields or choose a saved card.");
          return;
        }
      }
    }
    var status = "pending";
    var rejectMessage = "";
    if (state.selectedType.id === "home-architectural-change") {
      status = "rejected";
      rejectMessage = "Please include your contractor details and property line setback in your notes.";
    } else if (state.selectedType.id === "new-structure-property") {
      status = "approved";
    }
    requests.push({
      id: "apr-" + Date.now(),
      typeId: state.selectedType.id,
      typeName: state.selectedType.name,
      notes: notes,
      dateISO: dateISO,
      feeCents: state.selectedType.feeCents,
      status: status,
      rejectMessage: rejectMessage,
      createdAt: new Date().toISOString(),
    });
    saveRequests();
    renderRequestCards();
    showFormScreen(false);
    state.selectedType = null;
  }

  function seedDemoCardsIfEmpty() {
    if (requests.length > 0) return;
    requests = [
      {
        id: "apr-demo-1",
        typeId: "home-architectural-change",
        typeName: "Home Architectural Change",
        notes: "Screened porch addition",
        dateISO: new Date().toISOString(),
        feeCents: 10000,
        status: "rejected",
        rejectMessage:
          "Hi Tom, the paint color of the deck that you selected is not allowed. Please reference the community bylaws for the approved options of paint color. You can resubmit this request when the paint color is changed. Thanks",
        createdAt: new Date().toISOString(),
      },
      {
        id: "apr-demo-2",
        typeId: "new-structure-property",
        typeName: "New Structure on Property",
        notes: "Garden shed",
        dateISO: new Date().toISOString(),
        feeCents: 10000,
        status: "approved",
        rejectMessage: "",
        createdAt: new Date(Date.now() - 86400000).toISOString(),
      },
    ];
    saveRequests();
  }

  function wireEvents() {
    document.addEventListener("click", function (e) {
      var openBtn = e.target.closest("[data-open-id]");
      if (openBtn) {
        openForm(openBtn.getAttribute("data-open-id"));
      }
    });
    $("appr-close-form").addEventListener("click", function () {
      showFormScreen(false);
      state.selectedType = null;
    });
    document.addEventListener("change", function (e) {
      if (e.target && e.target.name === "appr-pay-method") syncPaymentFields();
    });
    $("appr-upload-btn").addEventListener("click", function () {
      alert("File upload is a prototype placeholder.");
    });
    $("appr-form").addEventListener("submit", submitRequest);
  }

  function init() {
    showFormScreen(false);
    loadRequests();
    seedDemoCardsIfEmpty();
    renderList();
    renderRequestCards();
    syncPaymentFields();
    wireEvents();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
