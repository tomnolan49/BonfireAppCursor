(function () {
  var STORAGE_KEY = "bonfire-events-rsvp-v1";
  var rsvps = {};
  var selectedId = null;

  var EVENTS = [
    {
      id: "board-oct",
      title: "Monthly HOA Board Meeting",
      when: "Tue, Oct 8 · 7:00 PM",
      where: "Clubhouse - Main Room",
      summary: "Monthly board meeting with open resident Q&A during the final 20 minutes.",
      details:
        "Agenda includes budget planning, landscaping updates, and security vendor proposals. Residents are welcome to attend.",
      kind: "Meeting",
      past: false,
    },
    {
      id: "fall-social",
      title: "Fall Block Party",
      when: "Sat, Oct 19 · 5:30 PM",
      where: "Pool Pavilion",
      summary: "Bring a side dish and meet your neighbors for live music and kids activities.",
      details:
        "The board will provide burgers, veggie options, and drinks. Volunteers are needed for setup at 4:30 PM.",
      kind: "Social",
      past: false,
    },
    {
      id: "landscape-townhall",
      title: "Landscape Improvement Town Hall",
      when: "Wed, Sep 11 · 6:30 PM",
      where: "Clubhouse - Meeting Hall",
      summary: "Resident feedback session on the 2026 landscaping plan.",
      details: "Thanks to everyone who attended and shared feedback on irrigation, plant selection, and budget.",
      kind: "Town Hall",
      past: true,
    },
  ];

  function $(id) {
    return document.getElementById(id);
  }

  function escapeHtml(s) {
    var d = document.createElement("div");
    d.textContent = s == null ? "" : String(s);
    return d.innerHTML;
  }

  function loadRsvps() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      rsvps = raw ? JSON.parse(raw) : {};
    } catch (e) {
      rsvps = {};
    }
  }

  function saveRsvps() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(rsvps));
    } catch (e) {}
  }

  function renderList() {
    var upcoming = $("evt-upcoming");
    var past = $("evt-past");
    if (!upcoming || !past) return;
    upcoming.innerHTML = "";
    past.innerHTML = "";
    EVENTS.forEach(function (ev) {
      var card = document.createElement("article");
      card.className = "evt-card";
      var isGoing = !!rsvps[ev.id];
      card.innerHTML =
        '<div class="evt-card__top"><div><h4>' +
        escapeHtml(ev.title) +
        '</h4><p class="evt-card__meta">' +
        escapeHtml(ev.when) +
        " · " +
        escapeHtml(ev.where) +
        '</p></div><span class="evt-chip">' +
        escapeHtml(ev.kind) +
        "</span></div>" +
        '<p class="evt-card__copy">' +
        escapeHtml(ev.summary) +
        '</p><div class="evt-card__actions">' +
        '<button class="evt-btn-secondary" type="button" data-detail="' +
        ev.id +
        '">Details</button>' +
        (!ev.past
          ? '<button class="evt-btn-primary" type="button" data-rsvp="' +
            ev.id +
            '">' +
            (isGoing ? "RSVP'd" : "RSVP") +
            "</button>"
          : "") +
        "</div>";
      if (ev.past) past.appendChild(card);
      else upcoming.appendChild(card);
    });
  }

  function openDetail(id) {
    var ev = EVENTS.find(function (x) {
      return x.id === id;
    });
    if (!ev) return;
    selectedId = id;
    $("evt-detail-title").textContent = ev.title;
    $("evt-detail-when").textContent = ev.when;
    $("evt-detail-where").textContent = ev.where;
    $("evt-detail-copy").textContent = ev.details;
    var btn = $("evt-rsvp-btn");
    if (ev.past) {
      btn.hidden = true;
    } else {
      btn.hidden = false;
      btn.textContent = rsvps[id] ? "Cancel RSVP" : "RSVP";
    }
    $("evt-detail-layer").hidden = false;
    requestAnimationFrame(function () {
      $("evt-detail-sheet").classList.add("is-open");
      document.body.style.overflow = "hidden";
    });
  }

  function closeDetail() {
    $("evt-detail-sheet").classList.remove("is-open");
    window.setTimeout(function () {
      $("evt-detail-layer").hidden = true;
      document.body.style.overflow = "";
    }, 460);
  }

  function toggleRsvp(id) {
    if (!id) return;
    if (rsvps[id]) delete rsvps[id];
    else rsvps[id] = true;
    saveRsvps();
    renderList();
    if (selectedId === id && !$("evt-detail-layer").hidden) {
      $("evt-rsvp-btn").textContent = rsvps[id] ? "Cancel RSVP" : "RSVP";
    }
  }

  function wireEvents() {
    $("evt-detail-backdrop").addEventListener("click", closeDetail);
    $("evt-detail-close").addEventListener("click", closeDetail);
    $("evt-rsvp-btn").addEventListener("click", function () {
      toggleRsvp(selectedId);
    });
    document.addEventListener("click", function (e) {
      var detail = e.target.closest("[data-detail]");
      var rsvp = e.target.closest("[data-rsvp]");
      if (detail) openDetail(detail.getAttribute("data-detail"));
      if (rsvp) toggleRsvp(rsvp.getAttribute("data-rsvp"));
    });
  }

  function init() {
    loadRsvps();
    renderList();
    wireEvents();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
