(function () {
  const ICON_CLASS = {
    violation: "alert-icon alert-icon--cypress",
    reservation: "alert-icon alert-icon--ocean",
    trash: "alert-icon alert-icon--indigo",
  };

  const state = {
    expanded: false,
    items: [
      {
        id: "n1",
        type: "violation",
        title: "Violation Alert",
        body: "You have a new violation which needs action to be taken in 48 hours.",
      },
      {
        id: "n2",
        type: "reservation",
        title: "Your Reservation was Rejected",
        body: "Your Clubhouse Reservation request was rejected, you can cancel or edit.",
      },
      {
        id: "n3",
        type: "trash",
        title: "Trash Day has moved this week",
        body: "The trash company will pick up on Friday morning this week, instead of Thursday.",
      },
    ],
  };

  const area = document.getElementById("notification-area");
  const collapsedEl = document.getElementById("notification-collapsed");
  const expandedEl = document.getElementById("notification-expanded");
  const listEl = document.getElementById("notification-list");
  const previewCard = document.getElementById("notification-preview-card");
  const previewIcon = document.getElementById("preview-icon");
  const previewTitle = document.getElementById("preview-title");
  const previewBody = document.getElementById("preview-body");
  const previewDismiss = document.getElementById("preview-dismiss");
  const stackBack = document.getElementById("stack-back");
  const stackMid = document.getElementById("stack-mid");
  const collapseBtn = document.getElementById("collapse-notifications");

  function iconMarkup(type) {
    const href =
      type === "violation"
        ? "#icon-violations"
        : type === "reservation"
          ? "#icon-swimmer"
          : "#icon-trash-bin";
    const vb = type === "trash" ? "0 0 20 20" : "0 0 24 24";
    return `<svg viewBox="${vb}" aria-hidden="true"><use href="${href}"></use></svg>`;
  }

  function renderPreview() {
    const first = state.items[0];
    if (!first) {
      area.classList.add("notification-area--empty");
      collapsedEl.hidden = true;
      expandedEl.hidden = true;
      return;
    }

    area.classList.remove("notification-area--empty");
    collapsedEl.hidden = false;
    previewIcon.className = ICON_CLASS[first.type] || ICON_CLASS.trash;
    previewIcon.innerHTML = iconMarkup(first.type);
    previewTitle.textContent = first.title;
    previewBody.textContent = first.body;

    const n = state.items.length;
    stackBack.style.display = n >= 3 ? "block" : "none";
    stackMid.style.display = n >= 2 ? "block" : "none";
  }

  function renderExpandedList() {
    listEl.innerHTML = "";
    state.items.forEach((item) => {
      const article = document.createElement("article");
      article.className = "alert-card alert-card--expanded";
      article.dataset.id = item.id;

      const iconWrap = document.createElement("div");
      iconWrap.className = ICON_CLASS[item.type] || ICON_CLASS.trash;
      iconWrap.innerHTML = iconMarkup(item.type);

      const copy = document.createElement("div");
      copy.className = "alert-copy";
      const h2 = document.createElement("h2");
      h2.textContent = item.title;
      const p = document.createElement("p");
      p.textContent = item.body;
      copy.appendChild(h2);
      copy.appendChild(p);

      const close = document.createElement("button");
      close.type = "button";
      close.className = "close-btn";
      close.setAttribute("aria-label", "Dismiss notification");
      close.textContent = "×";
      close.addEventListener("click", (e) => {
        e.stopPropagation();
        dismiss(item.id);
      });

      article.appendChild(iconWrap);
      article.appendChild(copy);
      article.appendChild(close);
      listEl.appendChild(article);
    });
  }

  function setExpanded(next) {
    state.expanded = next;
    collapsedEl.setAttribute("aria-expanded", next ? "true" : "false");
    collapsedEl.setAttribute("aria-label", next ? "Notifications open" : "Open notifications");

    if (next) {
      collapsedEl.hidden = true;
      expandedEl.hidden = false;
      renderExpandedList();
    } else {
      expandedEl.hidden = true;
      collapsedEl.hidden = state.items.length === 0;
      renderPreview();
    }
  }

  function dismiss(id) {
    state.items = state.items.filter((i) => i.id !== id);
    if (state.items.length === 0) {
      state.expanded = false;
      expandedEl.hidden = true;
      collapsedEl.hidden = true;
      area.classList.add("notification-area--empty");
      return;
    }
    if (state.expanded) {
      renderExpandedList();
    } else {
      renderPreview();
    }
  }

  collapsedEl.addEventListener("click", (e) => {
    if (e.target.closest(".close-btn")) return;
    if (state.items.length === 0) return;
    setExpanded(true);
  });

  collapsedEl.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (state.items.length === 0) return;
      setExpanded(true);
    }
  });

  previewDismiss.addEventListener("click", (e) => {
    e.stopPropagation();
    const first = state.items[0];
    if (first) dismiss(first.id);
  });

  collapseBtn.addEventListener("click", () => setExpanded(false));

  renderPreview();
})();
