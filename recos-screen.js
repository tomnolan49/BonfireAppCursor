/**
 * Recos — neighbor directory (Bonfire App Screens / Recos).
 * Categories → ranked providers → detail with contact + neighbor reviews.
 */
(function () {
  var STORAGE_ONBOARD = "bonfire-recos-onboarding-v1";
  var STORAGE_COMMENTS = "bonfire-recos-comments-v1";

  var CATEGORIES = [
    { id: "plumbing", title: "Plumbing", subtitle: "Leaks, clogs, and plumbing repairs", emoji: "🔧" },
    { id: "electricians", title: "Electricians", subtitle: "Wiring, lighting, and electrical issues", emoji: "⚡" },
    { id: "hvac", title: "HVAC Technician", subtitle: "Heating, ventilation, and air conditioning maintenance or repair", emoji: "❄️" },
    { id: "handyman", title: "Handyman", subtitle: "General home repairs like fixing doors, drywall, or furniture assembly", emoji: "🛠️" },
    { id: "landscaping", title: "Landscaping", subtitle: "Lawn care, tree trimming, or garden maintenance", emoji: "🌿" },
    { id: "painting", title: "Painting", subtitle: "Interior or exterior painting projects", emoji: "🎨" },
    { id: "roofing", title: "Roofing", subtitle: "Roof repairs or replacements", emoji: "🏠" },
    { id: "cleaning", title: "Cleaning", subtitle: "House cleaning or deep-cleaning services", emoji: "✨" },
    { id: "pest", title: "Pest Control", subtitle: "Managing bugs, rodents, or other pests", emoji: "🐜" },
    { id: "contractor", title: "Contractor", subtitle: "Home repairs, remodels, custom woodwork, decks", emoji: "📐" },
    { id: "pools", title: "Pools", subtitle: "Pools or spas", emoji: "🏊" },
  ];

  var DIRECTORY = {
    electricians: [
      {
        id: "kal",
        name: "Kal Electric",
        listUpvotes: 5,
        heat: 53,
        distanceMi: 5,
        phone: "(321) 654-0987",
        email: "johnwilson@kalelectric.com",
        website: "https://www.kalelectric.com",
        address: "16805 Parkhill St, Overland Park, KS 66221",
        contactName: "Jonathan Wilson",
        categoryLabel: "Electrician",
        reviews: [
          {
            author: "Olivia Miller",
            initials: "OM",
            when: "Yesterday",
            text: "I had John at Kal Electric over two times in the past few months to fix lights and install a new fan. He was reasonable and fast.",
          },
          {
            author: "Billy Adler",
            initials: "BA",
            when: "1 month ago",
            text: "Just used Kal electric the other day, wow, what great service, definitely recommend them.",
          },
          {
            author: "Tom Nolan",
            initials: "TN",
            when: "1 month ago",
            text: "John at Kal Electric has helped me twice in the past few months with lighting repairs and a fan installation. He’s quick, professional, and offers fair pricing. Highly recommend his services!",
          },
        ],
      },
      {
        id: "mose",
        name: "C.M. Mose & Son",
        listUpvotes: 3,
        heat: 28,
        distanceMi: 2,
        phone: "(913) 555-0140",
        email: "hello@cmmose.com",
        website: "",
        address: "Overland Park, KS",
        contactName: "Chris Mose",
        categoryLabel: "Electrician",
        reviews: [],
      },
      {
        id: "zippity",
        name: "Zippity Services",
        listUpvotes: 1,
        heat: 17,
        distanceMi: 8,
        phone: "(913) 555-7781",
        email: "",
        website: "",
        address: "Johnson County, KS",
        contactName: "",
        categoryLabel: "Electrician",
        reviews: [],
      },
    ],
    plumbing: [
      {
        id: "op-plumb",
        name: "Overland Park Plumbing Co.",
        listUpvotes: 4,
        heat: 12,
        distanceMi: 3,
        phone: "(913) 555-0192",
        email: "",
        website: "",
        address: "7920 W 151st St, Overland Park, KS",
        contactName: "",
        categoryLabel: "Plumber",
        reviews: [
          {
            author: "Janine N.",
            initials: "JN",
            when: "3 days ago",
            text: "Fixed a burst pipe in our basement same day. Fair pricing and they cleaned up before leaving.",
          },
        ],
      },
    ],
  };

  function defaultProviders(catId) {
    var d = DIRECTORY[catId];
    if (d && d.length) return d;
    var cat = CATEGORIES.find(function (c) {
      return c.id === catId;
    });
    var label = cat ? cat.title.replace(/s$/, "") : "Pro";
    return [
      {
        id: "placeholder-1",
        name: "Neighborhood Pro (demo)",
        listUpvotes: 2,
        heat: 4,
        distanceMi: 4,
        phone: "(913) 555-0100",
        email: "",
        website: "",
        address: "Johnson County, KS",
        contactName: "",
        categoryLabel: label,
        reviews: [],
      },
    ];
  }

  var state = {
    createStep: 1,
    providerMode: "places",
    draft: {
      category: "",
      categoryId: "",
      providerName: "",
      address: "",
      phone: "",
      story: "",
      rating: 0,
      source: "places",
    },
    selectedPlace: null,
    currentCategoryId: null,
    currentProvider: null,
    extraComments: {},
  };

  function $(id) {
    return document.getElementById(id);
  }

  function uid() {
    return "reco-" + Date.now() + "-" + Math.random().toString(36).slice(2, 9);
  }

  function escapeHtml(s) {
    if (!s) return "";
    var d = document.createElement("div");
    d.textContent = s;
    return d.innerHTML;
  }

  function loadJson(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return fallback;
  }

  function saveJson(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch (e) {}
  }

  function hasSeenOnboarding() {
    return localStorage.getItem(STORAGE_ONBOARD) === "1";
  }

  function setSeenOnboarding() {
    localStorage.setItem(STORAGE_ONBOARD, "1");
  }

  function loadExtraComments() {
    state.extraComments = loadJson(STORAGE_COMMENTS, {});
  }

  function saveExtraComments() {
    saveJson(STORAGE_COMMENTS, state.extraComments);
  }

  function provKey(catId, provId) {
    return catId + ":" + provId;
  }

  function getMergedReviews(catId, p) {
    var base = (p.reviews || []).slice();
    var extra = state.extraComments[provKey(catId, p.id)];
    if (extra && extra.length) {
      return base.concat(extra);
    }
    return base;
  }

  function thumbsSvg() {
    return '<span class="reco-thumb-emoji" aria-hidden="true">👍</span>';
  }

  function locationSvg() {
    return '<svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M8 1.5a4.25 4.25 0 0 0-4.25 4.25c0 3.19 4.25 8.75 4.25 8.75s4.25-5.56 4.25-8.75A4.25 4.25 0 0 0 8 1.5zm0 5.75a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3z" stroke="currentColor" stroke-width="1.2"/></svg>';
  }

  function chevronSvg() {
    return '<svg class="reco-chevron" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M5 3l4 4-4 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  }

  function fireSvg() {
    return '<svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M8.5 2.2c.8 1.4.3 2.1-.2 2.8-.4.6-.8 1.1-.8 2.1 0 1.2.8 2 1.5 2.5.5.4 1 .7 1 1.4 0 1.5-1.6 2.5-3.5 2.5S3 13.5 3 12c0-.7.5-1 1-1.4.7-.5 1.5-1.3 1.5-2.5 0-1-.4-1.5-.8-2.1-.5-.7-1-1.4-.2-2.8C5 1 8.5 2.2 8.5 2.2z" stroke="#ea580c" stroke-width="1.1" fill="#ffedd5"/></svg>';
  }

  function renderMainView() {
    var params = new URLSearchParams(window.location.search);
    var demo = params.get("demo") === "1";
    var onboard = $("reco-onboarding");
    var cats = $("reco-categories");
    var bottom = $("reco-bottom-cta");

    if (!hasSeenOnboarding() && !demo) {
      onboard.hidden = false;
      cats.hidden = true;
      bottom.hidden = true;
      return;
    }

    onboard.hidden = true;
    cats.hidden = false;
    bottom.hidden = false;
    renderCategoryList();
  }

  function renderCategoryList() {
    var list = $("reco-cat-list");
    if (!list) return;
    list.innerHTML = "";
    CATEGORIES.forEach(function (c) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "reco-cat-card";
      b.setAttribute("data-cat-id", c.id);
      b.innerHTML =
        '<span class="reco-cat-card__text">' +
        '<span class="reco-cat-card__title">' +
        escapeHtml(c.title) +
        "</span>" +
        '<p class="reco-cat-card__subtitle">' +
        escapeHtml(c.subtitle) +
        "</p></span>" +
        '<span class="reco-cat-card__icon" aria-hidden="true">' +
        c.emoji +
        "</span>";
      b.addEventListener("click", function () {
        openCategoryScreen(c.id);
      });
      list.appendChild(b);
    });
  }

  function openCategoryScreen(catId) {
    var cat = CATEGORIES.find(function (c) {
      return c.id === catId;
    });
    if (!cat) return;
    state.currentCategoryId = catId;
    $("reco-cat-title").textContent = cat.title;
    var screen = $("reco-category-screen");
    screen.hidden = false;
    screen.setAttribute("aria-hidden", "false");
    renderProviderList(catId);
    document.body.style.overflow = "hidden";
  }

  function closeCategoryScreen() {
    $("reco-category-screen").hidden = true;
    $("reco-category-screen").setAttribute("aria-hidden", "true");
    state.currentCategoryId = null;
    document.body.style.overflow = "";
  }

  function renderProviderList(catId) {
    var wrap = $("reco-provider-list");
    if (!wrap) return;
    wrap.innerHTML = "";
    var providers = defaultProviders(catId);
    providers.forEach(function (p, idx) {
      var row = document.createElement("button");
      row.type = "button";
      row.className = "reco-provider-row";
      row.innerHTML =
        '<span class="reco-provider-rank">' +
        (idx + 1) +
        "</span>" +
        '<span class="reco-provider-body">' +
        '<p class="reco-provider-name">' +
        escapeHtml(p.name) +
        "</p>" +
        '<span class="reco-provider-stats">' +
        '<span class="reco-stat">' +
        thumbsSvg() +
        "<span>" +
        p.listUpvotes +
        "</span></span>" +
        '<span class="reco-stat">' +
        locationSvg() +
        "<span>" +
        p.distanceMi +
        " mi. from you</span></span>" +
        "</span></span>" +
        chevronSvg();
      row.addEventListener("click", function () {
        openProviderDetail(catId, p);
      });
      wrap.appendChild(row);
    });
  }

  function openProviderDetail(catId, p) {
    state.currentProvider = { categoryId: catId, provider: p };
    var panel = $("reco-detail");
    panel.hidden = false;
    $("reco-detail-title").textContent = p.name;

    var meta = $("reco-detail-meta");
    var cat = CATEGORIES.find(function (c) {
      return c.id === catId;
    });
    meta.innerHTML =
      '<span class="reco-detail-meta__pill">' +
      escapeHtml(p.categoryLabel || (cat ? cat.title : "")) +
      "</span>" +
      '<span class="reco-detail-meta__pill">' +
      fireSvg() +
      "<span>" +
      p.heat +
      "</span></span>" +
      '<span class="reco-detail-meta__pill">' +
      locationSvg() +
      "<span>" +
      p.distanceMi +
      " mi. from you</span></span>";

    var contact = $("reco-detail-contact");
    contact.innerHTML = "";
    if (p.contactName) {
      contact.innerHTML +=
        '<div class="reco-contact-row"><svg viewBox="0 0 20 20" fill="none"><circle cx="10" cy="7" r="3" stroke="currentColor" stroke-width="1.3"/><path d="M4 17c0-3 2.5-5 6-5s6 2 6 5" stroke="currentColor" stroke-width="1.3"/></svg><span class="reco-contact-row__text">' +
        escapeHtml(p.contactName) +
        "</span></div>";
    }
    if (p.email) {
      contact.innerHTML +=
        '<div class="reco-contact-row"><svg viewBox="0 0 20 20" fill="none"><path d="M3 6l7 5 7-5M3 6v8h14V6" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/></svg><span class="reco-contact-row__text">' +
        escapeHtml(p.email) +
        '</span><button type="button" class="reco-contact-row__action" data-action="mailto">Write</button></div>';
    }
    if (p.phone) {
      contact.innerHTML +=
        '<div class="reco-contact-row"><svg viewBox="0 0 20 20" fill="none"><path d="M5 3h3l1 4-2 1a12 12 0 006 6l1-2 4 1v3a2 2 0 01-2 2A16 16 0 015 5a2 2 0 012-2z" stroke="currentColor" stroke-width="1.2"/></svg><span class="reco-contact-row__text">' +
        escapeHtml(p.phone) +
        '</span><button type="button" class="reco-contact-row__action" data-action="tel">Call</button></div>';
    }
    if (p.address) {
      contact.innerHTML +=
        '<div class="reco-contact-row"><svg viewBox="0 0 20 20" fill="none"><path d="M10 2a4 4 0 00-4 4c0 3 4 9 4 9s4-6 4-9a4 4 0 00-4-4z" stroke="currentColor" stroke-width="1.2"/><circle cx="10" cy="6" r="1.3" fill="currentColor"/></svg><span class="reco-contact-row__text">' +
        escapeHtml(p.address) +
        '</span><button type="button" class="reco-contact-row__action" data-action="map">Show</button></div>';
    }
    if (p.website) {
      contact.innerHTML +=
        '<div class="reco-contact-row"><svg viewBox="0 0 20 20" fill="none"><circle cx="10" cy="10" r="7" stroke="currentColor" stroke-width="1.2"/><path d="M3 10h14M10 3a10 10 0 010 14" stroke="currentColor" stroke-width="1.2"/></svg><span class="reco-contact-row__text">' +
        escapeHtml(p.website.replace(/^https?:\/\//, "")) +
        '</span><button type="button" class="reco-contact-row__action" data-action="web">Visit</button></div>';
    }

    contact.querySelectorAll(".reco-contact-row__action").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var a = btn.getAttribute("data-action");
        if (a === "mailto" && p.email) window.location.href = "mailto:" + p.email;
        if (a === "tel" && p.phone) window.location.href = "tel:" + p.phone.replace(/\D/g, "");
        if (a === "web" && p.website) window.open(p.website.indexOf("http") === 0 ? p.website : "https://" + p.website, "_blank");
        if (a === "map" && p.address) window.open("https://maps.google.com/?q=" + encodeURIComponent(p.address), "_blank");
      });
    });

    var reviews = $("reco-detail-reviews");
    reviews.innerHTML = "";
    var merged = getMergedReviews(catId, p);
    if (merged.length === 0) {
      reviews.innerHTML = '<p style="color:var(--text-secondary);font-size:14px;margin:0">No neighbor reviews yet.</p>';
    } else {
      merged.forEach(function (r) {
        var div = document.createElement("div");
        div.className = "reco-neighbor-review";
        div.innerHTML =
          '<div class="reco-neighbor-review__head">' +
          '<div class="reco-neighbor-review__who">' +
          '<span class="reco-neighbor-review__avatar">' +
          escapeHtml(r.initials || "?") +
          "</span>" +
          "<div>" +
          '<p class="reco-neighbor-review__name">' +
          escapeHtml(r.author) +
          "</p>" +
          '<p class="reco-neighbor-review__when">' +
          escapeHtml(r.when) +
          "</p>" +
          "</div></div></div>" +
          '<p class="reco-neighbor-review__text">' +
          escapeHtml(r.text) +
          "</p>";
        reviews.appendChild(div);
      });
    }

    $("reco-detail-comment-input").value = "";
    document.body.style.overflow = "hidden";
  }

  function closeDetail() {
    $("reco-detail").hidden = true;
    state.currentProvider = null;
    document.body.style.overflow = $("reco-category-screen").hidden ? "" : "hidden";
  }

  function appendNeighborComment(text) {
    if (!state.currentProvider) return;
    var catId = state.currentProvider.categoryId;
    var p = state.currentProvider.provider;
    var key = provKey(catId, p.id);
    if (!state.extraComments[key]) state.extraComments[key] = [];
    state.extraComments[key].push({
      author: "You",
      initials: "YO",
      when: "Just now",
      text: text,
    });
    saveExtraComments();
    openProviderDetail(catId, p);
  }

  function buildCategoryGridHtml() {
    var html = "";
    CATEGORIES.forEach(function (c) {
      html +=
        '<button type="button" class="reco-cat-btn" data-cat="' +
        escapeHtml(c.id) +
        '" aria-pressed="false">' +
        escapeHtml(c.title) +
        "</button>";
    });
    return html;
  }

  function openCreate() {
    state.createStep = 1;
    state.draft = {
      category: "",
      categoryId: "",
      providerName: "",
      address: "",
      phone: "",
      story: "",
      rating: 0,
      source: "places",
    };
    if (state.currentCategoryId) {
      state.draft.categoryId = state.currentCategoryId;
      var cc = CATEGORIES.find(function (x) {
        return x.id === state.currentCategoryId;
      });
      if (cc) state.draft.category = cc.title;
    }
    state.providerMode = "places";
    state.selectedPlace = null;
    ["reco-manual-name", "reco-manual-addr", "reco-manual-phone", "reco-places-search", "reco-story"].forEach(function (id) {
      var el = $(id);
      if (el) el.value = "";
    });
    var step1 = $("reco-step-1");
    if (step1) {
      step1.innerHTML =
        '<p class="reco-field" style="margin-top:0">What kind of work did they do for you?</p><div class="reco-cat-grid" role="group" aria-label="Category">' +
        buildCategoryGridHtml() +
        "</div>";
      step1.querySelectorAll(".reco-cat-btn").forEach(function (btn) {
        btn.addEventListener("click", function () {
          var cid = btn.getAttribute("data-cat") || "";
          state.draft.categoryId = cid;
          var found = CATEGORIES.find(function (c) {
            return c.id === cid;
          });
          state.draft.category = found ? found.title : "";
          step1.querySelectorAll(".reco-cat-btn").forEach(function (b) {
            b.setAttribute("aria-pressed", b === btn ? "true" : "false");
          });
          syncCreateUi();
        });
      });
    }
    $("reco-create").hidden = false;
    for (var j = 1; j <= 5; j++) {
      var sb = $("reco-star-" + j);
      if (sb) sb.setAttribute("aria-pressed", "false");
    }
    runPlacesSearch("");
    syncCreateUi();
    document.body.style.overflow = "hidden";
  }

  function closeCreate() {
    $("reco-create").hidden = true;
    document.body.style.overflow = $("reco-category-screen").hidden ? "" : "hidden";
  }

  function syncCreateUi() {
    for (var s = 1; s <= 4; s++) {
      var step = $("reco-step-" + s);
      if (step) step.hidden = s !== state.createStep;
    }
    $("reco-create-next").hidden = state.createStep >= 4;
    $("reco-create-submit").hidden = state.createStep < 4;

    var titles = ["Category", "Provider", "Your experience", "Review"];
    $("reco-create-heading").textContent = titles[state.createStep - 1] || "Recommend";

    var next = $("reco-create-next");
    var submit = $("reco-create-submit");
    if (state.createStep < 4) {
      next.disabled = !canProceed();
    } else {
      submit.disabled = !canProceed();
    }

    var modePlaces = $("reco-mode-places");
    var modeManual = $("reco-mode-manual");
    if (modePlaces) modePlaces.setAttribute("aria-selected", state.providerMode === "places" ? "true" : "false");
    if (modeManual) modeManual.setAttribute("aria-selected", state.providerMode === "manual" ? "true" : "false");
    $("reco-places-panel").hidden = state.providerMode !== "places";
    $("reco-manual-panel").hidden = state.providerMode !== "manual";

    if (state.createStep === 4) {
      var box = $("reco-review-summary");
      if (box) {
        box.innerHTML =
          "<p><strong>" +
          escapeHtml(state.draft.category) +
          "</strong></p>" +
          "<p>" +
          escapeHtml(state.draft.providerName) +
          "</p>" +
          '<p style="color:var(--text-secondary);font-size:14px">' +
          escapeHtml(state.draft.address) +
          "</p>" +
          '<p style="margin-top:12px">' +
          escapeHtml(state.draft.story) +
          "</p>" +
          '<p style="margin-top:8px">' +
          stars(state.draft.rating || 5) +
          "</p>";
      }
    }
  }

  function canProceed() {
    if (state.createStep === 1) return !!state.draft.categoryId;
    if (state.createStep === 2) {
      return !!(state.draft.providerName && state.draft.address);
    }
    if (state.createStep === 3) {
      return !!(state.draft.story && state.draft.story.trim().length >= 15);
    }
    if (state.createStep === 4) {
      return !!(state.draft.story && state.draft.story.trim().length >= 15);
    }
    return true;
  }

  function stars(n) {
    n = Math.min(5, Math.max(0, Math.round(n)));
    return "★★★★★".slice(0, n) + "☆☆☆☆☆".slice(0, 5 - n);
  }

  var MOCK_PLACES = [
    { name: "Blue Ribbon Electric", address: "12500 Metcalf Ave, Overland Park, KS", phone: "(913) 555-4400" },
    { name: "Johnson County HVAC", address: "9401 Indian Creek Pkwy, Overland Park, KS", phone: "(913) 555-8820" },
  ];

  function runPlacesSearch(q) {
    var box = $("reco-places-results");
    if (!box) return;
    q = (q || "").trim().toLowerCase();
    box.innerHTML = "";
    var results = MOCK_PLACES.filter(function (p) {
      if (!q) return true;
      return p.name.toLowerCase().indexOf(q) >= 0 || p.address.toLowerCase().indexOf(q) >= 0;
    });
    if (results.length === 0) {
      box.innerHTML =
        '<p style="color:var(--text-secondary);font-size:14px">No matches — try manual entry or another search.</p>';
      return;
    }
    results.forEach(function (p) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "reco-place-row";
      b.innerHTML = "<strong>" + escapeHtml(p.name) + "</strong><span>" + escapeHtml(p.address) + "</span>";
      b.addEventListener("click", function () {
        state.selectedPlace = p;
        state.draft.providerName = p.name;
        state.draft.address = p.address;
        state.draft.phone = p.phone;
        state.draft.source = "places";
        syncCreateUi();
      });
      box.appendChild(b);
    });
  }

  function submitReco() {
    var catId = state.draft.categoryId || "contractor";
    var story = state.draft.story.trim();
    var name = state.draft.providerName.trim();
    var found = null;
    var list = defaultProviders(catId);
    for (var i = 0; i < list.length; i++) {
      if (list[i].name.toLowerCase() === name.toLowerCase()) {
        found = list[i];
        break;
      }
    }
    var pid = found ? found.id : "user-" + uid();
    var key = provKey(catId, pid);
    if (!state.extraComments[key]) state.extraComments[key] = [];
    state.extraComments[key].push({
      author: "You",
      initials: "YO",
      when: "Just now",
      text: story + (state.draft.rating ? " (" + state.draft.rating + "/5)" : ""),
    });
    saveExtraComments();
    closeCreate();
    var p =
      found ||
      {
        id: pid,
        name: name,
        listUpvotes: 1,
        heat: 1,
        distanceMi: 5,
        phone: state.draft.phone || "",
        email: "",
        website: "",
        address: state.draft.address,
        contactName: "",
        categoryLabel: state.draft.category,
        reviews: [],
      };
    openProviderDetail(catId, p);
  }

  function debounce(fn, ms) {
    var t;
    return function () {
      var ctx = this;
      var args = arguments;
      clearTimeout(t);
      t = setTimeout(function () {
        fn.apply(ctx, args);
      }, ms);
    };
  }

  function init() {
    loadExtraComments();

    var params = new URLSearchParams(window.location.search);
    if (params.get("demo") === "1") setSeenOnboarding();

    renderMainView();

    $("reco-onboarding-cta") &&
      $("reco-onboarding-cta").addEventListener("click", function () {
        setSeenOnboarding();
        renderMainView();
      });
    $("reco-onboarding-skip") &&
      $("reco-onboarding-skip").addEventListener("click", function () {
        setSeenOnboarding();
        renderMainView();
      });

    $("reco-cat-back") &&
      $("reco-cat-back").addEventListener("click", function () {
        closeCategoryScreen();
      });

    document.querySelectorAll(".reco-open-create").forEach(function (btn) {
      btn.addEventListener("click", function () {
        openCreate();
      });
    });

    $("reco-create-close") &&
      $("reco-create-close").addEventListener("click", function () {
        closeCreate();
      });
    $("reco-create-next") &&
      $("reco-create-next").addEventListener("click", function () {
        if (!canProceed()) return;
        if (state.createStep < 4) {
          state.createStep++;
          syncCreateUi();
        }
      });
    $("reco-create-back") &&
      $("reco-create-back").addEventListener("click", function () {
        if (state.createStep > 1) {
          state.createStep--;
          syncCreateUi();
        } else {
          closeCreate();
        }
      });
    $("reco-create-submit") &&
      $("reco-create-submit").addEventListener("click", function () {
        submitReco();
      });

    $("reco-mode-places") &&
      $("reco-mode-places").addEventListener("click", function () {
        state.providerMode = "places";
        syncCreateUi();
      });
    $("reco-mode-manual") &&
      $("reco-mode-manual").addEventListener("click", function () {
        state.providerMode = "manual";
        state.draft.source = "manual";
        syncCreateUi();
      });

    $("reco-places-search") &&
      $("reco-places-search").addEventListener(
        "input",
        debounce(function (e) {
          runPlacesSearch(e.target.value);
        }, 200)
      );

    $("reco-manual-name") &&
      $("reco-manual-name").addEventListener("input", function (e) {
        state.draft.providerName = e.target.value;
        syncCreateUi();
      });
    $("reco-manual-addr") &&
      $("reco-manual-addr").addEventListener("input", function (e) {
        state.draft.address = e.target.value;
        syncCreateUi();
      });
    $("reco-manual-phone") &&
      $("reco-manual-phone").addEventListener("input", function (e) {
        state.draft.phone = e.target.value;
        syncCreateUi();
      });
    $("reco-story") &&
      $("reco-story").addEventListener("input", function (e) {
        state.draft.story = e.target.value;
        syncCreateUi();
      });

    for (var i = 1; i <= 5; i++) {
      (function (n) {
        var b = $("reco-star-" + n);
        if (b)
          b.addEventListener("click", function () {
            state.draft.rating = n;
            for (var j = 1; j <= 5; j++) {
              var btn = $("reco-star-" + j);
              if (btn) btn.setAttribute("aria-pressed", j <= n ? "true" : "false");
            }
            syncCreateUi();
          });
      })(i);
    }

    $("reco-detail-close") &&
      $("reco-detail-close").addEventListener("click", function () {
        closeDetail();
      });
    $("reco-detail-more") &&
      $("reco-detail-more").addEventListener("click", function () {
        alert("More actions will be available in a future update.");
      });

    $("reco-detail-comment-send") &&
      $("reco-detail-comment-send").addEventListener("click", function () {
        var inp = $("reco-detail-comment-input");
        var v = inp && inp.value.trim();
        if (!v || v.length < 2) return;
        appendNeighborComment(v);
      });

    runPlacesSearch("");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
