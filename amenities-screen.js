/**
 * Amenities — Mills Farm HOA flows (prototype). Layout aligned to Figma "HOA / Amenities".
 */
(function () {
  var STORAGE_KEY = "bonfire-amenity-bookings-v2";

  var AMENITIES = [
    {
      id: "clubhouse",
      name: "Clubhouse",
      type: "book",
      listImage: 'url(https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=800&q=80) center/cover no-repeat',
      description:
        "The Mills Farm Clubhouse is a great place to hold a party or event with a full kitchen, next to the pool area. The fee to reserve the space is $100 per hour and a $250 security deposit.",
      hours: "Reservations available 8:00am–10:00pm.",
      rules: [
        "No amplified music after 9pm.",
        "Licensed catering only; alcohol per HOA policy.",
        "Return furniture to the posted layout after your event.",
      ],
      feePerHourCents: 10000,
      depositCents: 25000,
      depositLabel: "Security deposit (refundable)",
      slotMinutes: 60,
    },
    {
      id: "pickleball",
      name: "Pickle Ball Court",
      type: "book",
      listImage:
        'url("./assets/amenity-pickleball.png") center/cover no-repeat',
      description:
        "The pickleball courts are available for residents at no cost. To ensure fair access, there is a maximum of four 30 minute reservations per resident each day.",
      hours: "Courts lit until 10pm. Sign up for slots in the app.",
      rules: ["Non-marking shoes only.", "Courtesy limit: four 30-minute blocks per resident per day."],
      feePerHourCents: 0,
      depositCents: 0,
      depositLabel: "",
      slotMinutes: 30,
    },
    {
      id: "pool",
      name: "Pool",
      type: "view",
      listImage: 'url(https://images.unsplash.com/photo-1575429198097-0414ec08e8cd?w=800&q=80) center/cover no-repeat',
      description:
        "The Mills Farm Pool is an excellent facility for all residents to enjoy. It is open from Memorial Day to Labor Day 11am–8pm every day. Lifeguards are staffed during pool hours.",
      hours: "Seasonal hours posted at the gate.",
      rules: ["No glass on the deck.", "Children under 14 need an adult present."],
      feePerHourCents: 0,
      depositCents: 0,
      depositLabel: "",
      slotMinutes: 30,
    },
    {
      id: "basketball",
      name: "Basketball Courts",
      type: "view",
      listStyle: "textOnly",
      listImage: "",
      description:
        "The basketball courts are available for residents and their guests only. We ask that you be fair to other residents with the amount of time you spend on the courts per day.",
      hours: "Dawn to dusk, weather permitting.",
      rules: ["No permanent hoops or nets.", "Share court time during peak hours."],
      feePerHourCents: 0,
      depositCents: 0,
      depositLabel: "",
      slotMinutes: 30,
    },
  ];

  var state = {
    current: null,
    viewDate: null,
    selectedSlot: null,
    payment: "card",
  };

  var bookings = [];

  function isAnySheetOpen() {
    return (
      document.querySelector(".amen-overlay.is-active:not([hidden])") !== null
    );
  }

  function syncBodyScrollLock() {
    document.body.style.overflow = isAnySheetOpen() ? "hidden" : "";
  }

  function openSheet(layerId, sheetId) {
    var layer = $(layerId);
    var sheet = $(sheetId);
    if (!layer || !sheet) return;
    layer.hidden = false;
    layer.classList.add("is-active");
    sheet.classList.remove("bf-sheet--dragging");
    sheet.style.transform = "";
    requestAnimationFrame(function () {
      sheet.classList.add("is-open");
      syncBodyScrollLock();
    });
  }

  function closeSheet(layerId, sheetId, animate) {
    if (animate === undefined) animate = true;
    var layer = $(layerId);
    var sheet = $(sheetId);
    if (!layer || !sheet) return;
    sheet.classList.remove("bf-sheet--dragging");
    sheet.style.transform = "";
    if (!animate) {
      sheet.classList.remove("is-open");
      layer.classList.remove("is-active");
      layer.hidden = true;
      syncBodyScrollLock();
      return;
    }
    sheet.classList.remove("is-open");
    window.setTimeout(function () {
      layer.classList.remove("is-active");
      layer.hidden = true;
      syncBodyScrollLock();
    }, 480);
  }

  function $(id) {
    return document.getElementById(id);
  }

  function loadBookings() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) bookings = JSON.parse(raw);
    } catch (e) {
      bookings = [];
    }
  }

  function saveBookings() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
    } catch (e) {}
  }

  function formatMoney(cents) {
    if (!cents) return "$0";
    return "$" + (cents / 100).toFixed(2);
  }

  function escapeHtml(s) {
    if (s == null) return "";
    var d = document.createElement("div");
    d.textContent = s;
    return d.innerHTML;
  }

  function getAmenity(id) {
    return AMENITIES.find(function (x) {
      return x.id === id;
    });
  }

  function startOfDay(d) {
    return new Date(d.getFullYear(), d.getMonth(), d.getDate());
  }

  function sameCalendarDay(a, b) {
    return (
      a.getFullYear() === b.getFullYear() &&
      a.getMonth() === b.getMonth() &&
      a.getDate() === b.getDate()
    );
  }

  function amenityRequiresPayment(a) {
    if (!a) return true;
    return (a.feePerHourCents || 0) > 0 || (a.depositCents || 0) > 0;
  }

  /** True if another reservation holds this slot (rejected bookings do not block). */
  function isSlotBooked(amenityId, viewDate, slotLabel) {
    loadBookings();
    if (!slotLabel) return false;
    return bookings.some(function (b) {
      if (b.amenityId !== amenityId) return false;
      var st = b.status || "approved";
      if (st === "rejected") return false;
      var bd = new Date(b.at);
      if (!sameCalendarDay(bd, viewDate)) return false;
      return (b.slotLabel || "") === slotLabel;
    });
  }

  function updateReserveContinueButton() {
    var btn = $("amen-cal-continue");
    if (!btn || !state.current) return;
    btn.textContent = amenityRequiresPayment(state.current)
      ? "Continue to payment"
      : "Confirm reservation";
  }

  function seedDemoReservations() {
    if (bookings.length > 0) return;
    var t = startOfDay(new Date());
    bookings = [
      {
        id: "demo-1",
        amenityId: "clubhouse",
        name: "Clubhouse",
        at: t.toISOString(),
        timeRange: "5:00–10:00 pm",
        slotLabel: "5:00 PM",
        feeCents: 0,
        depositCents: 0,
        payment: "card",
        status: "approved",
        rejectMessage: "",
      },
      {
        id: "demo-2",
        amenityId: "clubhouse",
        name: "Clubhouse",
        at: t.toISOString(),
        timeRange: "5:00–10:00 pm",
        slotLabel: "5:00 PM",
        feeCents: 0,
        depositCents: 0,
        payment: "card",
        status: "pending",
        rejectMessage: "",
      },
      {
        id: "demo-3",
        amenityId: "clubhouse",
        name: "Clubhouse",
        at: t.toISOString(),
        timeRange: "5:00–10:00 pm",
        slotLabel: "5:00 PM",
        feeCents: 0,
        depositCents: 0,
        payment: "card",
        status: "rejected",
        rejectMessage: "Hi Tom, we actually have another booking on this date at 5–6pm.",
      },
      {
        id: "demo-4",
        amenityId: "pickleball",
        name: "Pickle Ball Court",
        at: t.toISOString(),
        timeRange: "11:00–11:30 am",
        slotLabel: "11:00 AM",
        feeCents: 0,
        depositCents: 0,
        payment: "card",
        status: "approved",
        rejectMessage: "",
      },
    ];
    saveBookings();
  }

  function renderReservations() {
    var wrap = $("amen-reservations");
    var section = $("amen-my-res-wrap");
    if (!wrap) return;
    loadBookings();
    if (bookings.length === 0) {
      wrap.innerHTML = "";
      if (section) section.hidden = true;
      return;
    }
    if (section) section.hidden = false;
    var sorted = bookings.slice().sort(function (a, b) {
      return new Date(a.at) - new Date(b.at);
    });
    wrap.innerHTML = "";
    sorted.forEach(function (b) {
      var st = b.status || "approved";
      var statusClass = "amen-res-card__status--approved";
      var statusText = "Your request is approved";
      var icon =
        '<svg class="amen-res-card__status-icon" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M13.5 4.5L6 12l-3.5-3.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      if (st === "pending") {
        statusClass = "amen-res-card__status--pending";
        statusText = "Your request is pending";
        icon =
          '<svg class="amen-res-card__status-icon" viewBox="0 0 16 16" fill="none" aria-hidden="true"><circle cx="8" cy="8" r="6" stroke="currentColor" stroke-width="1.5"/><path d="M8 5v4l2.5 1.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';
      } else if (st === "rejected") {
        statusClass = "amen-res-card__status--rejected";
        statusText = "Your request was rejected";
        icon =
          '<svg class="amen-res-card__status-icon" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M5 5l6 6M11 5l-6 6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';
      }
      var dt = new Date(b.at);
      var dateStr = dt.toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric", year: "numeric" });
      var card = document.createElement("article");
      card.className = "amen-res-card";
      card.innerHTML =
        '<div class="amen-res-card__head">' +
        '<div class="amen-res-card__main">' +
        '<p class="amen-res-card__title">' +
        escapeHtml(b.name) +
        "</p>" +
        '<p class="amen-res-card__date">' +
        escapeHtml(dateStr) +
        "</p>" +
        '<p class="amen-res-card__time">' +
        escapeHtml(b.timeRange || b.slotLabel) +
        "</p>" +
        "</div>" +
        '<button type="button" class="amen-res-card__action" data-booking-id="' +
        escapeHtml(b.id) +
        '">View/Edit</button>' +
        "</div>" +
        '<hr class="amen-res-card__sep" />' +
        '<div class="amen-res-card__status ' +
        statusClass +
        '">' +
        icon +
        "<span>" +
        escapeHtml(statusText) +
        "</span></div>";
      if (st === "rejected" && b.rejectMessage) {
        card.innerHTML +=
          '<p class="amen-res-card__reject-note">' + escapeHtml(b.rejectMessage) + "</p>";
      }
      wrap.appendChild(card);
      var btn = card.querySelector(".amen-res-card__action");
      btn.addEventListener("click", function () {
        openDetail(b.amenityId);
      });
    });
  }

  function renderList() {
    var list = $("amen-list");
    if (!list) return;
    list.innerHTML = "";
    AMENITIES.forEach(function (a) {
      if (a.listStyle === "textOnly") {
        var art = document.createElement("article");
        art.className = "amen-card-figma amen-card-figma--text-only";
        art.setAttribute("data-id", a.id);
        art.innerHTML =
          '<h3 class="amen-card-figma__title">' +
          escapeHtml(a.name) +
          "</h3>" +
          '<p class="amen-card-figma__desc">' +
          escapeHtml(a.description) +
          "</p>";
        art.addEventListener("click", function () {
          openDetail(a.id);
        });
        list.appendChild(art);
        return;
      }
      var art = document.createElement("article");
      art.className = "amen-card-figma";
      art.setAttribute("data-id", a.id);
      var media = document.createElement("div");
      media.className = "amen-card-figma__media";
      if (a.listImage) media.style.background = a.listImage;
      var body = document.createElement("div");
      body.className = "amen-card-figma__body";
      body.innerHTML =
        '<h3 class="amen-card-figma__title">' +
        escapeHtml(a.name) +
        "</h3>" +
        '<p class="amen-card-figma__desc">' +
        escapeHtml(a.description) +
        "</p>";
      if (a.type === "book") {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "amen-card-figma__btn";
        btn.textContent = "Reserve";
        body.appendChild(btn);
      }
      art.appendChild(media);
      art.appendChild(body);
      art.addEventListener("click", function (e) {
        if (e.target.closest(".amen-card-figma__btn")) return;
        openDetail(a.id);
      });
      var rb = art.querySelector(".amen-card-figma__btn");
      if (rb) {
        rb.addEventListener("click", function (e) {
          e.stopPropagation();
          openDetail(a.id);
        });
      }
      list.appendChild(art);
    });
  }

  function openDetail(id) {
    var a = getAmenity(id);
    if (!a) return;
    state.current = a;
    $("amen-detail-title").textContent = a.name;
    $("amen-detail-hero").style.background = a.listImage || "var(--bg-light)";
    if (a.listStyle === "textOnly") {
      $("amen-detail-hero").style.display = "none";
    } else {
      $("amen-detail-hero").style.display = "";
    }
    $("amen-detail-copy").textContent = a.description;
    $("amen-detail-hours").textContent = a.hours;
    var ul = $("amen-detail-rules");
    ul.innerHTML = "";
    a.rules.forEach(function (r) {
      var li = document.createElement("li");
      li.textContent = r;
      ul.appendChild(li);
    });
    var foot = $("amen-detail-footer");
    var seg = $("amen-detail-seg");
    var reserveBtn = $("amen-tab-btn-reserve");
    foot.innerHTML = "";
    if (seg) seg.hidden = a.type === "view";
    if (reserveBtn) reserveBtn.hidden = a.type === "view";
    if (a.type === "view") {
      var p = document.createElement("p");
      p.className = "amen-detail-copy";
      p.style.marginBottom = "0";
      p.textContent =
        "This amenity is for community use during posted hours. Reservations are not required in the app.";
      foot.appendChild(p);
    } else {
      var bookBtn = document.createElement("button");
      bookBtn.type = "button";
      bookBtn.className = "amen-btn-primary";
      bookBtn.textContent = "Check availability";
      bookBtn.addEventListener("click", function () {
        openCalendar();
      });
      foot.appendChild(bookBtn);
    }
    setDetailTab("details");
    openSheet("amen-detail", "amen-detail-sheet");
  }

  function closeDetail() {
    closeSheet("amen-detail", "amen-detail-sheet", true);
  }

  function slotTimes() {
    var out = [];
    for (var h = 6; h < 22; h++) {
      for (var m = 0; m < 60; m += 30) {
        var d = new Date(2000, 0, 1, h, m);
        out.push(d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" }));
      }
    }
    return out;
  }

  function renderDateRail() {
    var rail = $("amen-cal-date-rail");
    var monthLabel = $("amen-cal-month-label");
    if (!rail || !state.viewDate) return;
    var today = startOfDay(new Date());
    var rangeStart = new Date(state.viewDate.getFullYear(), state.viewDate.getMonth(), 1);
    var rangeEnd = new Date(state.viewDate.getFullYear(), state.viewDate.getMonth() + 1, 0);
    if (monthLabel) {
      monthLabel.textContent = state.viewDate.toLocaleDateString(undefined, {
        month: "short",
        year: "numeric",
      });
    }
    rail.innerHTML = "";
    for (var d = new Date(rangeStart); d <= rangeEnd; d.setDate(d.getDate() + 1)) {
      var cellDate = new Date(d);
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "amen-cal-date-chip";
      btn.setAttribute("role", "option");
      var isPast = startOfDay(cellDate).getTime() < today.getTime();
      if (isPast) btn.disabled = true;
      btn.setAttribute(
        "aria-selected",
        startOfDay(cellDate).getTime() === startOfDay(state.viewDate).getTime() ? "true" : "false"
      );
      var dowMap = {
        Mon: "Mon",
        Tue: "Tues",
        Wed: "Wed",
        Thu: "Thurs",
        Fri: "Fri",
        Sat: "Sat",
        Sun: "Sun",
      };
      var dowShort = cellDate.toLocaleDateString(undefined, { weekday: "short" });
      var dow = dowMap[dowShort] || dowShort;
      btn.innerHTML =
        '<span class="amen-cal-date-chip__dow">' +
        escapeHtml(dow) +
        '</span><span class="amen-cal-date-chip__day">' +
        escapeHtml(
          cellDate.toLocaleDateString(undefined, {
            day: "numeric",
          })
        ) +
        "</span>";
      btn.addEventListener("click", function (picked, disabled) {
        return function () {
          if (disabled) return;
          state.viewDate = startOfDay(picked);
          renderDateRail();
          renderDayGrid();
        };
      }(cellDate, isPast));
      rail.appendChild(btn);
    }
    var selected = rail.querySelector('.amen-cal-date-chip[aria-selected="true"]');
    if (selected) {
      selected.scrollIntoView({ block: "nearest", inline: "center" });
    }
  }

  function renderMonthMenu() {
    var menu = $("amen-cal-month-menu");
    if (!menu || !state.viewDate) return;
    menu.innerHTML = "";
    var today = startOfDay(new Date());
    for (var i = 0; i < 12; i++) {
      var m = new Date(today.getFullYear(), today.getMonth() + i, 1);
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "amen-cal-month-option";
      btn.setAttribute(
        "aria-selected",
        m.getFullYear() === state.viewDate.getFullYear() && m.getMonth() === state.viewDate.getMonth()
          ? "true"
          : "false"
      );
      btn.textContent = m.toLocaleDateString(undefined, { month: "long", year: "numeric" });
      btn.addEventListener("click", function (pickedMonth) {
        return function () {
          var day = state.viewDate.getDate();
          var next = new Date(pickedMonth.getFullYear(), pickedMonth.getMonth(), day);
          if (next.getMonth() !== pickedMonth.getMonth()) {
            next = new Date(pickedMonth.getFullYear(), pickedMonth.getMonth() + 1, 0);
          }
          if (next < today) next = new Date(today);
          state.viewDate = startOfDay(next);
          closeMonthMenu();
          renderDateRail();
          renderDayGrid();
        };
      }(m));
      menu.appendChild(btn);
    }
  }

  function openMonthMenu() {
    var menu = $("amen-cal-month-menu");
    var btn = $("amen-cal-month-btn");
    if (!menu || !btn) return;
    renderMonthMenu();
    menu.hidden = false;
    btn.setAttribute("aria-expanded", "true");
  }

  function closeMonthMenu() {
    var menu = $("amen-cal-month-menu");
    var btn = $("amen-cal-month-btn");
    if (!menu || !btn) return;
    menu.hidden = true;
    btn.setAttribute("aria-expanded", "false");
  }

  function setDetailTab(tab) {
    var detailsBtn = $("amen-tab-btn-details");
    var reserveBtn = $("amen-tab-btn-reserve");
    var detailsPanel = $("amen-panel-details");
    var reservePanel = $("amen-panel-reserve");
    var footer = $("amen-detail-footer");
    var isReserve = tab === "reserve";
    if (detailsBtn) detailsBtn.setAttribute("aria-selected", isReserve ? "false" : "true");
    if (reserveBtn) reserveBtn.setAttribute("aria-selected", isReserve ? "true" : "false");
    if (detailsPanel) detailsPanel.hidden = isReserve;
    if (reservePanel) reservePanel.hidden = !isReserve;
    if (footer) footer.hidden = isReserve;
  }

  function renderDayGrid() {
    var grid = $("amen-day-grid");
    if (!grid) return;
    var vd = state.viewDate;
    var times = slotTimes();
    var today = startOfDay(new Date());
    var viewStart = startOfDay(vd);
    var pastDay = viewStart.getTime() < today.getTime();

    var html =
      '<div class="amen-day-times" aria-hidden="true">' +
      times
        .map(function (t) {
          return '<div class="amen-day-time-cell">' + escapeHtml(t) + "</div>";
        })
        .join("") +
      "</div>" +
      '<div class="amen-day-slots">';
    var a = state.current;
    var useFakeMaintenance = a && amenityRequiresPayment(a);
    times.forEach(function (t, i) {
      var booked = a && isSlotBooked(a.id, viewStart, t);
      var fakeMaint = useFakeMaintenance && i % 5 === 0;
      var disabled = pastDay || booked || fakeMaint;
      html +=
        '<div class="amen-day-slot-row"><button type="button" data-slot="' +
        escapeHtml(t) +
        '"' +
        (disabled ? " disabled" : "") +
        ">" +
        (disabled ? "Unavailable" : "Available") +
        "</button></div>";
    });
    html += "</div>";
    grid.innerHTML = html;
    updateReserveContinueButton();
    grid.querySelectorAll("button[data-slot]").forEach(function (btn) {
      if (btn.disabled) return;
      btn.addEventListener("click", function () {
        state.selectedSlot = btn.getAttribute("data-slot");
        grid.querySelectorAll("button[data-slot]").forEach(function (b) {
          b.setAttribute("aria-pressed", b === btn ? "true" : "false");
        });
        $("amen-cal-continue").disabled = false;
      });
    });
    state.selectedSlot = null;
    $("amen-cal-continue").disabled = true;
  }

  function openCalendar() {
    if (!state.current || state.current.type !== "book") return;
    setDetailTab("reserve");
    state.viewDate = startOfDay(new Date());
    state.selectedSlot = null;
    renderDateRail();
    renderDayGrid();
    openSheet("amen-detail", "amen-detail-sheet");
  }


  function confirmFreeReservation() {
    var a = state.current;
    if (!a || !state.viewDate || !state.selectedSlot) return;
    if (amenityRequiresPayment(a)) return;
    if (isSlotBooked(a.id, state.viewDate, state.selectedSlot)) {
      alert("That slot is no longer available.");
      renderDayGrid();
      return;
    }
    var slotMin = a.slotMinutes || 30;
    var start = state.selectedSlot;
    var when =
      state.viewDate.toLocaleDateString(undefined, {
        weekday: "long",
        month: "long",
        day: "numeric",
      }) +
      " at " +
      start;
    if (!window.confirm("Reserve " + a.name + " for " + when + "?")) return;
    bookings.push({
      id: "bk-" + Date.now(),
      amenityId: a.id,
      name: a.name,
      at: state.viewDate.toISOString(),
      timeRange: start + " (" + slotMin + " min)",
      slotLabel: start,
      feeCents: 0,
      depositCents: 0,
      payment: "none",
      status: "approved",
      rejectMessage: "",
    });
    saveBookings();
    closeSheet("amen-detail", "amen-detail-sheet", false);
    state.current = null;
    state.selectedSlot = null;
    renderReservations();
    alert("Your reservation is confirmed. It appears under My reservations.");
  }

  function openCheckout() {
    var a = state.current;
    if (!a || !state.viewDate || !state.selectedSlot) return;
    closeSheet("amen-detail", "amen-detail-sheet", false);
    var when =
      state.viewDate.toLocaleDateString(undefined, {
        weekday: "short",
        month: "short",
        day: "numeric",
      }) +
      " · " +
      state.selectedSlot;
    $("amen-sum-when").textContent = when;
    $("amen-sum-where").textContent = a.name;
    var slotMin = a.slotMinutes || 60;
    var hours = slotMin / 60;
    var fee = Math.round(a.feePerHourCents * hours);
    var dep = a.depositCents || 0;
    $("amen-sum-fee-line").style.display = a.feePerHourCents ? "flex" : "none";
    $("amen-sum-fee").textContent = formatMoney(fee) + " (est. " + hours + " hr)";
    $("amen-sum-dep-line").style.display = dep ? "flex" : "none";
    $("amen-sum-dep-label").textContent = a.depositLabel || "Deposit";
    $("amen-sum-dep").textContent = formatMoney(dep);
    $("amen-sum-total").textContent = formatMoney(fee + dep);
    openSheet("amen-checkout", "amen-checkout-sheet");
  }

  function closeCheckout() {
    closeSheet("amen-checkout", "amen-checkout-sheet", false);
    if (state.current) {
      openSheet("amen-detail", "amen-detail-sheet");
      setDetailTab("reserve");
    }
  }

  function confirmBooking() {
    var a = state.current;
    if (!a || !state.viewDate || !state.selectedSlot) return;
    var slotMin = a.slotMinutes || 60;
    var hours = slotMin / 60;
    var fee = Math.round(a.feePerHourCents * hours);
    var dep = a.depositCents || 0;
    var start = state.selectedSlot;
    bookings.push({
      id: "bk-" + Date.now(),
      amenityId: a.id,
      name: a.name,
      at: state.viewDate.toISOString(),
      timeRange: start + " (" + slotMin + " min)",
      slotLabel: start,
      feeCents: fee,
      depositCents: dep,
      payment: state.payment,
      status: "pending",
      rejectMessage: "",
    });
    saveBookings();
    closeSheet("amen-checkout", "amen-checkout-sheet", false);
    closeSheet("amen-detail", "amen-detail-sheet", false);
    state.current = null;
    state.selectedSlot = null;
    renderReservations();
    alert("Reservation submitted. You’ll receive a confirmation email shortly.");
  }

  function wirePaymentRadios() {
    document.querySelectorAll('input[name="amen-pay"]').forEach(function (r) {
      r.addEventListener("change", function () {
        state.payment = r.value;
      });
    });
    var checked = document.querySelector('input[name="amen-pay"]:checked');
    if (checked) state.payment = checked.value;
  }

  function init() {
    ["amen-detail-backdrop", "amen-checkout-backdrop"].forEach(function (id) {
      var el = $(id);
      if (!el) return;
      el.addEventListener("click", function () {
        if (id === "amen-detail-backdrop") closeDetail();
        if (id === "amen-checkout-backdrop") closeCheckout();
      });
    });

    document.addEventListener("keydown", function (e) {
      if (e.key !== "Escape") return;
      closeMonthMenu();
      if (!$("amen-checkout").hidden) {
        closeCheckout();
        return;
      }
      if (!$("amen-detail").hidden) {
        closeDetail();
      }
    });

    var drag = {
      active: false,
      startY: 0,
      dy: 0,
      layerId: "",
      sheet: null,
    };

    function dragStart(clientY, layerId, sheet) {
      if (!sheet || !sheet.classList.contains("is-open")) return;
      drag.active = true;
      drag.startY = clientY;
      drag.dy = 0;
      drag.layerId = layerId;
      drag.sheet = sheet;
      sheet.classList.add("bf-sheet--dragging");
    }

    function dragMove(clientY) {
      if (!drag.active || !drag.sheet) return;
      drag.dy = Math.max(0, clientY - drag.startY);
      drag.sheet.style.transform = "translate3d(0, " + drag.dy + "px, 0)";
    }

    function dragEnd() {
      if (!drag.active || !drag.sheet) return;
      var sheet = drag.sheet;
      var layerId = drag.layerId;
      var threshold = Math.min(120, sheet.offsetHeight * 0.22);
      drag.active = false;
      drag.sheet = null;
      drag.layerId = "";
      sheet.classList.remove("bf-sheet--dragging");
      if (drag.dy > threshold) {
        if (layerId === "amen-detail") closeDetail();
        if (layerId === "amen-checkout") closeCheckout();
      } else {
        sheet.style.transform = "";
      }
      drag.dy = 0;
    }

    ["amen-detail", "amen-checkout"].forEach(function (layerId) {
      var layer = $(layerId);
      if (!layer) return;
      var sheet = layer.querySelector(".amen-sheet");
      if (!sheet) return;
      var handle = sheet.querySelector(".amen-sheet-handle");
      var head = sheet.querySelector(".amen-overlay-head");
      [handle, head].forEach(function (zone) {
        if (!zone) return;
        zone.addEventListener(
          "touchstart",
          function (e) {
            if (e.touches.length !== 1) return;
            dragStart(e.touches[0].clientY, layerId, sheet);
          },
          { passive: true }
        );
        zone.addEventListener("mousedown", function (e) {
          if (e.button !== 0) return;
          e.preventDefault();
          dragStart(e.clientY, layerId, sheet);
          function mm(ev) {
            dragMove(ev.clientY);
          }
          function mu() {
            document.removeEventListener("mousemove", mm);
            document.removeEventListener("mouseup", mu);
            dragEnd();
          }
          document.addEventListener("mousemove", mm);
          document.addEventListener("mouseup", mu);
        });
      });
      sheet.addEventListener(
        "touchmove",
        function (e) {
          if (!drag.active || sheet !== drag.sheet) return;
          if (e.touches.length === 1) dragMove(e.touches[0].clientY);
        },
        { passive: true }
      );
      sheet.addEventListener("touchend", dragEnd, { passive: true });
    });

    loadBookings();
    if (new URLSearchParams(window.location.search).get("demo") === "1" && bookings.length === 0) {
      seedDemoReservations();
      loadBookings();
    }
    renderReservations();
    renderList();

    $("amen-detail-close") &&
      $("amen-detail-close").addEventListener("click", function () {
        closeDetail();
      });

    $("amen-cal-month-btn") &&
      $("amen-cal-month-btn").addEventListener("click", function () {
        var menu = $("amen-cal-month-menu");
        if (!menu) return;
        if (menu.hidden) openMonthMenu();
        else closeMonthMenu();
      });

    document.addEventListener("click", function (e) {
      var wrap = document.querySelector(".amen-cal-month-wrap");
      if (!wrap) return;
      if (wrap.contains(e.target)) return;
      closeMonthMenu();
    });
    $("amen-tab-btn-details") &&
      $("amen-tab-btn-details").addEventListener("click", function () {
        setDetailTab("details");
      });
    $("amen-tab-btn-reserve") &&
      $("amen-tab-btn-reserve").addEventListener("click", function () {
        if (!state.current || state.current.type !== "book") return;
        setDetailTab("reserve");
        if (!state.viewDate) state.viewDate = startOfDay(new Date());
        renderDateRail();
        renderDayGrid();
      });
    $("amen-cal-continue") &&
      $("amen-cal-continue").addEventListener("click", function () {
        if (!state.current) return;
        if (amenityRequiresPayment(state.current)) openCheckout();
        else confirmFreeReservation();
      });

    $("amen-checkout-back") &&
      $("amen-checkout-back").addEventListener("click", function () {
        closeCheckout();
      });
    $("amen-checkout-cancel") &&
      $("amen-checkout-cancel").addEventListener("click", function () {
        closeCheckout();
      });
    $("amen-checkout-confirm") &&
      $("amen-checkout-confirm").addEventListener("click", function () {
        confirmBooking();
      });

    wirePaymentRadios();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
