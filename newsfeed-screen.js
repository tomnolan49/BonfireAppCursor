(function () {
  document.querySelectorAll("[data-see-more]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var sel = btn.getAttribute("data-see-more");
      var block = sel ? document.querySelector(sel) : null;
      if (!block) return;
      block.removeAttribute("data-collapsed");
      btn.hidden = true;
      btn.setAttribute("aria-expanded", "true");
    });
  });

  var trigger = document.getElementById("nf-compose-trigger");
  var menu = document.getElementById("nf-post-actions-menu");
  var backdrop = document.getElementById("nf-post-actions-backdrop");
  var postActionsScope = document.getElementById("nf-post-actions-scope");
  var newsfeedScreen = document.querySelector(".screen.screen--newsfeed");
  var newsfeedMain = newsfeedScreen ? newsfeedScreen.querySelector(".newsfeed-main") : null;

  function positionPostActionsMenu() {
    if (!trigger || !menu || !newsfeedMain) return;
    var mr = newsfeedMain.getBoundingClientRect();
    var tr = trigger.getBoundingClientRect();
    menu.style.top = tr.bottom - mr.top + 6 + "px";
    menu.style.right = mr.right - tr.right + "px";
    menu.style.left = "auto";
  }

  function isOpen() {
    return menu && !menu.hidden;
  }

  function setOpen(open) {
    if (!trigger || !menu || !backdrop) return;
    if (open) {
      menu.hidden = false;
      menu.setAttribute("aria-hidden", "false");
      backdrop.hidden = false;
      backdrop.setAttribute("aria-hidden", "false");
      if (postActionsScope) {
        postActionsScope.setAttribute("aria-hidden", "false");
      }
      trigger.setAttribute("aria-expanded", "true");
      if (newsfeedScreen) newsfeedScreen.classList.add("nf-post-actions-open");
      window.requestAnimationFrame(function () {
        positionPostActionsMenu();
        window.requestAnimationFrame(function () {
          positionPostActionsMenu();
          var first = menu.querySelector('[role="menuitem"]');
          if (first) first.focus();
        });
      });
    } else {
      menu.hidden = true;
      menu.setAttribute("aria-hidden", "true");
      backdrop.hidden = true;
      backdrop.setAttribute("aria-hidden", "true");
      if (postActionsScope) {
        postActionsScope.setAttribute("aria-hidden", "true");
      }
      trigger.setAttribute("aria-expanded", "false");
      if (newsfeedScreen) newsfeedScreen.classList.remove("nf-post-actions-open");
    }
  }

  if (trigger && menu && backdrop) {
    trigger.addEventListener("click", function (e) {
      e.stopPropagation();
      setOpen(!isOpen());
    });

    backdrop.addEventListener("click", function () {
      setOpen(false);
      trigger.focus();
    });

    menu.querySelectorAll('[role="menuitem"]').forEach(function (item) {
      item.addEventListener("click", function () {
        var compose = item.getAttribute("data-nf-compose");
        setOpen(false);
        if (compose) openComposeSheet(compose);
        else trigger.focus();
      });
    });

    window.addEventListener("resize", function () {
      if (isOpen()) positionPostActionsMenu();
    });
  }

  /* —— Compose sheets (Post / Poll / Event) —— */
  var composeLayer = document.getElementById("nf-compose-layer");
  var composeBackdrop = document.getElementById("nf-compose-backdrop");
  var composePanels = {
    post: document.getElementById("nf-compose-panel-post"),
    poll: document.getElementById("nf-compose-panel-poll"),
    event: document.getElementById("nf-compose-panel-event"),
  };
  var openComposeKind = null;
  var datePickerRoot = document.getElementById("nf-compose-date-picker");
  var timePickerRoot = document.getElementById("nf-compose-time-picker");
  var dateApplyTargetId = null;
  var timeApplyTargetId = null;
  var calGrid = document.getElementById("nf-compose-cal-grid");
  var calLabel = document.getElementById("nf-compose-cal-label");
  var calYear = 2025;
  var calMonth = 0;
  var selYear = 2025;
  var selMonth = 0;
  var selDay = 30;
  var MONTH_NAMES = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];

  function lockComposeScroll(lock) {
    if (!newsfeedScreen) return;
    if (lock) newsfeedScreen.classList.add("nf-compose-open");
    else newsfeedScreen.classList.remove("nf-compose-open");
  }

  function daysInMonth(y, m) {
    return new Date(y, m + 1, 0).getDate();
  }

  function renderCalGrid() {
    if (!calGrid || !calLabel) return;
    var i;
    calLabel.textContent = MONTH_NAMES[calMonth] + " " + calYear;
    calGrid.innerHTML = "";
    var firstDow = new Date(calYear, calMonth, 1).getDay();
    var dim = daysInMonth(calYear, calMonth);
    for (i = 0; i < firstDow; i++) {
      var pad = document.createElement("div");
      pad.className = "nf-compose-cal-pad";
      pad.setAttribute("aria-hidden", "true");
      calGrid.appendChild(pad);
    }
    for (i = 1; i <= dim; i++) {
      (function (day) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "nf-compose-cal-day";
        btn.setAttribute("role", "gridcell");
        if (day === selDay && calYear === selYear && calMonth === selMonth) btn.classList.add("is-selected");
        btn.textContent = String(day);
        btn.addEventListener("click", function () {
          selDay = day;
          selYear = calYear;
          selMonth = calMonth;
          renderCalGrid();
        });
        calGrid.appendChild(btn);
      })(i);
    }
  }

  function formatPickedDate() {
    return MONTH_NAMES[selMonth] + " " + selDay + ", " + selYear;
  }

  function openDatePicker(targetId) {
    dateApplyTargetId = targetId;
    calYear = selYear;
    calMonth = selMonth;
    if (!datePickerRoot) return;
    renderCalGrid();
    datePickerRoot.hidden = false;
    datePickerRoot.setAttribute("aria-hidden", "false");
  }

  function closeDatePicker() {
    dateApplyTargetId = null;
    if (datePickerRoot) {
      datePickerRoot.hidden = true;
      datePickerRoot.setAttribute("aria-hidden", "true");
    }
  }

  function openTimePicker(targetId) {
    timeApplyTargetId = targetId;
    if (!timePickerRoot) return;
    timePickerRoot.hidden = false;
    timePickerRoot.setAttribute("aria-hidden", "false");
  }

  function closeTimePicker() {
    timeApplyTargetId = null;
    if (timePickerRoot) {
      timePickerRoot.hidden = true;
      timePickerRoot.setAttribute("aria-hidden", "true");
    }
  }

  function applyPickedDate() {
    var el = dateApplyTargetId ? document.getElementById(dateApplyTargetId) : null;
    if (el) el.textContent = formatPickedDate();
    closeDatePicker();
  }

  function applyPickedTime() {
    var hourEl = document.getElementById("nf-compose-time-hour");
    var minEl = document.getElementById("nf-compose-time-minute");
    var h = hourEl ? parseInt(hourEl.value, 10) : 12;
    var m = minEl ? parseInt(minEl.value, 10) : 0;
    if (isNaN(h) || h < 1) h = 12;
    if (h > 12) h = 12;
    if (isNaN(m) || m < 0) m = 0;
    if (m > 59) m = 59;
    if (hourEl) hourEl.value = String(h);
    if (minEl) minEl.value = String(m);
    var ampm = document.querySelector('input[name="nf-compose-ampm"]:checked');
    var ap = ampm ? ampm.value : "PM";
    var el = timeApplyTargetId ? document.getElementById(timeApplyTargetId) : null;
    if (el) {
      var mm = m < 10 ? "0" + m : String(m);
      el.textContent = h + ":" + mm + " " + ap;
    }
    closeTimePicker();
  }

  function openComposeSheet(kind) {
    var panel = composePanels[kind];
    if (!composeLayer || !panel) return;
    Object.keys(composePanels).forEach(function (k) {
      var p = composePanels[k];
      if (!p) return;
      p.classList.remove("is-open");
      p.hidden = true;
    });
    panel.hidden = false;
    composeLayer.classList.add("is-active");
    composeLayer.setAttribute("aria-hidden", "false");
    lockComposeScroll(true);
    openComposeKind = kind;
    window.requestAnimationFrame(function () {
      window.requestAnimationFrame(function () {
        panel.classList.add("is-open");
      });
    });
    var closeBtn = panel.querySelector(".nf-compose-close");
    if (closeBtn) closeBtn.focus();
  }

  function closeComposeSheet() {
    if (!composeLayer || !openComposeKind) return;
    var panel = composePanels[openComposeKind];
    if (!panel) return;
    var finished = function () {
      composeLayer.classList.remove("is-active");
      composeLayer.setAttribute("aria-hidden", "true");
      lockComposeScroll(false);
      openComposeKind = null;
      Object.keys(composePanels).forEach(function (k) {
        var p = composePanels[k];
        if (p) {
          p.hidden = true;
          p.classList.remove("is-open");
        }
      });
      closeDatePicker();
      closeTimePicker();
    };
    panel.classList.remove("is-open");
    var done = false;
    var onEnd = function (e) {
      if (e.propertyName !== "transform") return;
      panel.removeEventListener("transitionend", onEnd);
      if (!done) {
        done = true;
        finished();
      }
    };
    panel.addEventListener("transitionend", onEnd);
    window.setTimeout(function () {
      if (!done) {
        done = true;
        panel.removeEventListener("transitionend", onEnd);
        finished();
      }
    }, 500);
  }

  function isComposeOpen() {
    return !!(composeLayer && composeLayer.classList.contains("is-active"));
  }

  if (composeLayer) {
    if (composeBackdrop) {
      composeBackdrop.addEventListener("click", function () {
        if (datePickerRoot && !datePickerRoot.hidden) return;
        if (timePickerRoot && !timePickerRoot.hidden) return;
        closeComposeSheet();
      });
    }

    composeLayer.querySelectorAll(".nf-compose-close").forEach(function (btn) {
      btn.addEventListener("click", function () {
        closeComposeSheet();
      });
    });

    composeLayer.querySelectorAll(".nf-compose-save, .nf-compose-submit").forEach(function (btn) {
      btn.addEventListener("click", function () {
        closeComposeSheet();
      });
    });

    composeLayer.querySelectorAll(".nf-compose-done").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var ae = document.activeElement;
        if (ae && typeof ae.blur === "function") ae.blur();
      });
    });

    composeLayer.addEventListener("click", function (e) {
      var dateBtn = e.target.closest("[data-nf-open-date]");
      if (dateBtn) {
        var id = dateBtn.getAttribute("data-nf-open-date");
        if (id) openDatePicker(id);
        return;
      }
      var timeBtn = e.target.closest("[data-nf-open-time]");
      if (timeBtn) {
        var tid = timeBtn.getAttribute("data-nf-open-time");
        if (tid) openTimePicker(tid);
      }
    });

    if (datePickerRoot) {
      datePickerRoot.addEventListener("click", function (e) {
        var d = e.target.closest("[data-nf-picker-dismiss]");
        if (d && d.getAttribute("data-nf-picker-dismiss") === "date") closeDatePicker();
      });
    }
    if (timePickerRoot) {
      timePickerRoot.addEventListener("click", function (e) {
        var d = e.target.closest("[data-nf-picker-dismiss]");
        if (d && d.getAttribute("data-nf-picker-dismiss") === "time") closeTimePicker();
      });
    }

    var dateApply = document.getElementById("nf-compose-date-apply");
    if (dateApply) dateApply.addEventListener("click", applyPickedDate);
    var timeApply = document.getElementById("nf-compose-time-apply");
    if (timeApply) timeApply.addEventListener("click", applyPickedTime);

    var calPrev = document.querySelector("[data-nf-cal-prev]");
    var calNext = document.querySelector("[data-nf-cal-next]");
    if (calPrev) {
      calPrev.addEventListener("click", function () {
        if (calMonth === 0) {
          calMonth = 11;
          calYear -= 1;
        } else calMonth -= 1;
        renderCalGrid();
      });
    }
    if (calNext) {
      calNext.addEventListener("click", function () {
        if (calMonth === 11) {
          calMonth = 0;
          calYear += 1;
        } else calMonth += 1;
        renderCalGrid();
      });
    }
  }

  var pollAddOption = document.getElementById("nf-poll-add-option");
  var pollOptionsList = document.getElementById("nf-poll-options");
  if (pollAddOption && pollOptionsList) {
    pollAddOption.addEventListener("click", function () {
      var rows = pollOptionsList.querySelectorAll(".nf-poll-option-row");
      var first = rows[0];
      if (!first) return;
      var n = rows.length + 1;
      var row = first.cloneNode(true);
      var inp = row.querySelector("input");
      if (inp) {
        inp.value = "";
        inp.placeholder = "Option " + n;
      }
      pollOptionsList.appendChild(row);
    });
  }

  window.addEventListener(
    "keydown",
    function (e) {
      if (e.key !== "Escape") return;
      if (datePickerRoot && !datePickerRoot.hidden) {
        e.preventDefault();
        closeDatePicker();
        return;
      }
      if (timePickerRoot && !timePickerRoot.hidden) {
        e.preventDefault();
        closeTimePicker();
        return;
      }
      if (isComposeOpen()) {
        e.preventDefault();
        closeComposeSheet();
      }
    },
    true
  );

  /* —— Emoji picker (Slack-style) + reaction counts —— */
  var EMOJI_KEYWORDS = {
    "👍": "thumbs up like yes agree good ok",
    "👎": "thumbs down no dislike",
    "❤️": "heart love red",
    "😂": "joy laugh tears funny haha",
    "😮": "wow surprised mouth open",
    "😢": "cry sad tear",
    "🙏": "pray thanks please hands",
    "👏": "clap applause bravo",
    "🔥": "fire hot lit streak",
    "✨": "sparkle stars shine",
    "🎉": "party celebrate tada confetti",
    "👀": "eyes look see",
    "💯": "hundred perfect agree",
    "🤔": "think hmm wondering",
    "😊": "smile happy blush pleased",
    "🥳": "party hat celebrate birthday",
    "😀": "smile grin happy face",
    "😃": "smile eyes open happy",
    "😄": "smile eyes closed grin",
    "😁": "beam grin teeth smile",
    "😅": "sweat smile nervous",
    "🤣": "rofl laugh floor",
    "😇": "innocent halo angel",
    "🙂": "slight smile",
    "😉": "wink",
    "😍": "heart eyes love crush",
    "🥰": "hearts smile love",
    "😘": "kiss heart",
    "😋": "yum tasty",
    "😎": "cool sunglasses shades",
    "🤩": "star eyes wow",
    "😏": "smirk",
    "😬": "grimace awkward",
    "🙄": "roll eyes",
    "😴": "sleep tired zzz",
    "🤯": "mind blown explode",
    "🤠": "cowboy hat",
    "🥶": "cold freeze",
    "😵": "dizzy cross eyes",
    "🤧": "sneeze sick",
    "😷": "mask sick",
    "🤒": "thermometer fever",
    "🤑": "money mouth rich",
    "👋": "wave hello bye hand",
    "🤚": "raised hand stop",
    "👌": "ok perfect okay",
    "✌️": "peace victory v",
    "🤞": "fingers crossed luck",
    "🤟": "love you gesture",
    "🤘": "rock horns",
    "✊": "fist solidarity",
    "👊": "fist bump punch",
    "🤛": "left fist bump",
    "🤜": "right fist bump",
    "🙌": "raised hands celebrate praise",
    "🤲": "palms together",
    "🤝": "handshake deal agree",
    "💪": "flex muscle strong bicep",
    "✍️": "writing hand write",
    "👆": "point up finger",
    "👇": "point down finger",
    "☝️": "point index finger",
    "💅": "nail polish care",
    "🧡": "orange heart",
    "💛": "yellow heart",
    "💚": "green heart",
    "💙": "blue heart",
    "💜": "purple heart",
    "🖤": "black heart",
    "🤍": "white heart",
    "💔": "broken heart sad",
    "💕": "two hearts love",
    "💖": "sparkling heart",
    "💗": "growing heart",
    "💘": "heart arrow cupid",
    "💝": "heart ribbon gift",
    "🎊": "confetti ball party",
    "🎈": "balloon party",
    "🎁": "gift present wrap",
    "⭐": "star",
    "🌟": "glowing star",
    "💡": "light bulb idea",
    "📌": "pin pushpin",
    "🏠": "house home",
    "🔔": "bell notification",
    "📣": "megaphone loud",
    "☀️": "sun sunny weather",
    "🌙": "moon night",
    "⚡": "lightning zap fast",
    "🍕": "pizza food",
    "☕": "coffee drink cafe",
    "🐶": "dog puppy pet",
    "🐱": "cat pet",
    "🙈": "see no evil monkey",
  };

  var EMOJI_CATEGORIES = [
    {
      id: "frequent",
      label: "Frequently used",
      emojis: ["👍", "❤️", "😂", "😮", "😢", "🙏", "👏", "🔥", "✨", "🎉", "👀", "💯", "🤔", "😊", "🥳"],
    },
    {
      id: "smileys",
      label: "Smileys",
      emojis: [
        "😀",
        "😃",
        "😄",
        "😁",
        "😅",
        "🤣",
        "😂",
        "😊",
        "😇",
        "🙂",
        "😉",
        "😍",
        "🥰",
        "😘",
        "😋",
        "😎",
        "🤩",
        "🥳",
        "😏",
        "😬",
        "🙄",
        "😴",
        "🤯",
        "🤠",
        "🥶",
        "😵",
        "🤧",
        "😷",
        "🤒",
        "🤑",
      ],
    },
    {
      id: "gestures",
      label: "Hands",
      emojis: ["👋", "🤚", "👌", "✌️", "🤞", "🤟", "🤘", "👍", "👎", "✊", "👊", "🤛", "🤜", "👏", "🙌", "🤲", "🤝", "🙏", "💪", "✍️", "👆", "👇", "☝️", "💅"],
    },
    {
      id: "hearts",
      label: "Hearts",
      emojis: ["❤️", "🧡", "💛", "💚", "💙", "💜", "🖤", "🤍", "💔", "💕", "💖", "💗", "💘", "💝"],
    },
    {
      id: "objects",
      label: "More",
      emojis: ["🎉", "🎊", "🎈", "🎁", "⭐", "🌟", "✨", "💡", "🔥", "💯", "📌", "🏠", "🔔", "📣", "☀️", "🌙", "⚡", "🍕", "☕", "🐶", "🐱", "🙈", "👀"],
    },
  ];

  var pickerRoot = document.getElementById("nf-emoji-picker-root");
  var pickerPanel = document.getElementById("nf-emoji-picker");
  var pickerBackdrop = document.getElementById("nf-emoji-picker-backdrop");
  var pickerTabs = document.getElementById("nf-emoji-picker-tabs");
  var pickerBody = document.getElementById("nf-emoji-picker-body");
  var pickerSearch = document.getElementById("nf-emoji-picker-search");
  var activeReactionsEl = null;
  var currentCategoryId = "frequent";

  function matchesSearch(emoji, q) {
    var ql = q.trim().toLowerCase();
    if (!ql) return true;
    var kw = (EMOJI_KEYWORDS[emoji] || "").toLowerCase();
    if (kw.indexOf(ql) !== -1) return true;
    return false;
  }

  function allUniqueEmojis() {
    var seen = Object.create(null);
    var out = [];
    EMOJI_CATEGORIES.forEach(function (c) {
      c.emojis.forEach(function (e) {
        if (!seen[e]) {
          seen[e] = true;
          out.push(e);
        }
      });
    });
    return out;
  }

  var UNIQUE_EMOJIS = allUniqueEmojis();

  function setPillAria(pill, emoji, count) {
    pill.setAttribute("aria-label", count + (count === 1 ? " reaction" : " reactions") + " · " + emoji);
  }

  function findPill(container, emoji) {
    var pills = container.querySelectorAll(".nf-reaction-pill");
    for (var i = 0; i < pills.length; i++) {
      if (pills[i].dataset.emoji === emoji) return pills[i];
    }
    return null;
  }

  function applyReaction(container, emoji) {
    if (!container || !emoji) return;
    var addBtn = container.querySelector(".nf-reaction-add");
    if (!addBtn) return;
    var pill = findPill(container, emoji);
    if (pill) {
      var countEl = pill.querySelector(".nf-reaction-count");
      var n = (parseInt(countEl.textContent, 10) || 0) + 1;
      countEl.textContent = String(n);
      setPillAria(pill, emoji, n);
      return;
    }
    pill = document.createElement("button");
    pill.type = "button";
    pill.className = "nf-reaction-pill";
    pill.dataset.emoji = emoji;
    var spanE = document.createElement("span");
    spanE.className = "nf-reaction-emoji";
    spanE.setAttribute("aria-hidden", "true");
    spanE.textContent = emoji;
    var spanC = document.createElement("span");
    spanC.className = "nf-reaction-count";
    spanC.textContent = "1";
    pill.appendChild(spanE);
    pill.appendChild(spanC);
    setPillAria(pill, emoji, 1);
    container.insertBefore(pill, addBtn);
  }

  function incrementPill(pill) {
    var emoji = pill.dataset.emoji;
    if (!emoji) return;
    var countEl = pill.querySelector(".nf-reaction-count");
    if (!countEl) return;
    var n = (parseInt(countEl.textContent, 10) || 0) + 1;
    countEl.textContent = String(n);
    setPillAria(pill, emoji, n);
  }

  function isEmojiPickerOpen() {
    return pickerRoot && !pickerRoot.hidden;
  }

  function closeEmojiPicker() {
    if (!pickerRoot) return;
    pickerRoot.hidden = true;
    pickerRoot.setAttribute("aria-hidden", "true");
    if (newsfeedScreen) newsfeedScreen.classList.remove("nf-emoji-picker-open");
    activeReactionsEl = null;
    if (pickerSearch) pickerSearch.value = "";
  }

  function positionPicker() {
    if (!pickerPanel || !newsfeedScreen) return;
    var main = newsfeedScreen.querySelector(".newsfeed-main");
    if (!main) return;
    var mainRect = main.getBoundingClientRect();
    var header = main.querySelector(".nf-header");
    var headerBottom = header ? header.getBoundingClientRect().bottom : mainRect.top;
    var margin = 12;
    var w = Math.min(288, Math.max(200, mainRect.width - margin * 2));
    pickerPanel.style.width = w + "px";
    pickerPanel.style.left = "50%";
    pickerPanel.style.transform = "translateX(-50%)";
    var top = headerBottom - mainRect.top + 8;
    var panelH = pickerPanel.offsetHeight || 320;
    var maxTop = mainRect.height - panelH - margin;
    if (top > maxTop) top = Math.max(margin, maxTop);
    if (top < margin) top = margin;
    pickerPanel.style.top = top + "px";
  }

  function fillResultsGrid(grid, emojis) {
    grid.innerHTML = "";
    if (emojis.length === 0) {
      var empty = document.createElement("p");
      empty.className = "nf-emoji-picker-results-empty";
      empty.textContent = "No matching emojis";
      grid.appendChild(empty);
      return;
    }
    emojis.forEach(function (em) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "nf-emoji-picker-cell";
      b.dataset.emoji = em;
      b.setAttribute("aria-label", "Add " + em + " reaction");
      b.textContent = em;
      grid.appendChild(b);
    });
  }

  function showCategory(categoryId) {
    currentCategoryId = categoryId;
    if (!pickerTabs || !pickerBody) return;
    pickerTabs.querySelectorAll(".nf-emoji-picker-tab").forEach(function (t) {
      var sel = t.dataset.category === categoryId;
      t.classList.toggle("is-active", sel);
      t.setAttribute("aria-selected", sel ? "true" : "false");
      t.tabIndex = sel ? 0 : -1;
    });
    pickerBody.querySelectorAll(".nf-emoji-picker-panel").forEach(function (p) {
      if (p.classList.contains("nf-emoji-picker-panel--results")) {
        p.hidden = true;
      } else {
        p.hidden = p.dataset.category !== categoryId;
      }
    });
    pickerTabs.hidden = false;
    pickerTabs.style.display = "";
  }

  function showSearchResults(q) {
    if (!pickerBody || !pickerTabs) return;
    var filtered = UNIQUE_EMOJIS.filter(function (e) {
      return matchesSearch(e, q);
    });
    var resultsPanel = pickerBody.querySelector(".nf-emoji-picker-panel--results");
    var grid = resultsPanel && resultsPanel.querySelector(".nf-emoji-picker-grid");
    if (!resultsPanel || !grid) return;
    fillResultsGrid(grid, filtered);
    pickerBody.querySelectorAll(".nf-emoji-picker-panel:not(.nf-emoji-picker-panel--results)").forEach(function (p) {
      p.hidden = true;
    });
    resultsPanel.hidden = false;
    pickerTabs.hidden = true;
    pickerTabs.style.display = "none";
  }

  function openEmojiPicker(addBtn) {
    if (!pickerRoot || !addBtn) return;
    activeReactionsEl = addBtn.closest(".nf-reactions");
    pickerRoot.hidden = false;
    pickerRoot.setAttribute("aria-hidden", "false");
    if (newsfeedScreen) newsfeedScreen.classList.add("nf-emoji-picker-open");
    if (pickerSearch) {
      pickerSearch.value = "";
      showCategory(currentCategoryId);
    } else {
      showCategory("frequent");
    }
    window.requestAnimationFrame(function () {
      positionPicker();
      window.requestAnimationFrame(function () {
        positionPicker();
        if (pickerSearch) pickerSearch.focus();
      });
    });
  }

  function buildPickerUI() {
    if (!pickerTabs || !pickerBody) return;
    pickerTabs.innerHTML = "";
    pickerBody.innerHTML = "";
    EMOJI_CATEGORIES.forEach(function (cat, idx) {
      var tab = document.createElement("button");
      tab.type = "button";
      tab.className = "nf-emoji-picker-tab";
      tab.setAttribute("role", "tab");
      tab.id = "nf-emoji-tab-" + cat.id;
      tab.dataset.category = cat.id;
      tab.setAttribute("aria-controls", "nf-emoji-panel-" + cat.id);
      tab.textContent = cat.label;
      tab.setAttribute("aria-selected", idx === 0 ? "true" : "false");
      tab.tabIndex = idx === 0 ? 0 : -1;
      if (idx === 0) tab.classList.add("is-active");
      pickerTabs.appendChild(tab);

      var panel = document.createElement("div");
      panel.className = "nf-emoji-picker-panel";
      panel.id = "nf-emoji-panel-" + cat.id;
      panel.dataset.category = cat.id;
      panel.setAttribute("role", "tabpanel");
      panel.setAttribute("aria-labelledby", "nf-emoji-tab-" + cat.id);
      panel.hidden = idx !== 0;

      var grid = document.createElement("div");
      grid.className = "nf-emoji-picker-grid";
      cat.emojis.forEach(function (em) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "nf-emoji-picker-cell";
        b.dataset.emoji = em;
        b.setAttribute("aria-label", "Add " + em + " reaction");
        b.textContent = em;
        grid.appendChild(b);
      });
      panel.appendChild(grid);
      pickerBody.appendChild(panel);
    });

    var resultsPanel = document.createElement("div");
    resultsPanel.className = "nf-emoji-picker-panel nf-emoji-picker-panel--results";
    resultsPanel.hidden = true;
    var resultsGrid = document.createElement("div");
    resultsGrid.className = "nf-emoji-picker-grid";
    resultsPanel.appendChild(resultsGrid);
    pickerBody.appendChild(resultsPanel);
  }

  var newsfeedScroll = document.querySelector(".newsfeed-scroll");

  if (newsfeedScroll) {
    newsfeedScroll.addEventListener("click", function (e) {
      var pill = e.target.closest(".nf-reaction-pill");
      if (pill && newsfeedScroll.contains(pill)) {
        e.preventDefault();
        incrementPill(pill);
        return;
      }
      var addBtn = e.target.closest(".nf-reaction-add");
      if (addBtn && newsfeedScroll.contains(addBtn)) {
        e.preventDefault();
        e.stopPropagation();
        openEmojiPicker(addBtn);
      }
    });
  }

  if (pickerRoot && pickerBackdrop && pickerBody && pickerSearch) {
    buildPickerUI();

    pickerBackdrop.addEventListener("click", function () {
      var refocus = activeReactionsEl && activeReactionsEl.querySelector(".nf-reaction-add");
      closeEmojiPicker();
      if (refocus) refocus.focus();
    });

    pickerTabs.addEventListener("click", function (e) {
      var tab = e.target.closest(".nf-emoji-picker-tab");
      if (!tab) return;
      pickerSearch.value = "";
      currentCategoryId = tab.dataset.category;
      showCategory(currentCategoryId);
    });

    pickerSearch.addEventListener("input", function () {
      var q = pickerSearch.value;
      if (q.trim()) {
        showSearchResults(q);
      } else {
        showCategory(currentCategoryId);
      }
      if (activeReactionsEl) positionPicker();
    });

    pickerBody.addEventListener("click", function (e) {
      var cell = e.target.closest(".nf-emoji-picker-cell");
      if (!cell || !cell.dataset.emoji) return;
      var emoji = cell.dataset.emoji;
      var container = activeReactionsEl;
      var addBtn = container && container.querySelector(".nf-reaction-add");
      if (container) applyReaction(container, emoji);
      closeEmojiPicker();
      if (addBtn) addBtn.focus();
    });

    window.addEventListener("resize", function () {
      if (!isEmojiPickerOpen() || !activeReactionsEl) return;
      positionPicker();
    });
  }

  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (isEmojiPickerOpen()) {
      e.preventDefault();
      var refocus = activeReactionsEl && activeReactionsEl.querySelector(".nf-reaction-add");
      closeEmojiPicker();
      if (refocus) refocus.focus();
      return;
    }
    if (trigger && menu && backdrop && isOpen()) {
      setOpen(false);
      trigger.focus();
    }
  });
})();
