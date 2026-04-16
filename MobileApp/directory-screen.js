(function () {
  var tabList = document.getElementById("tab-list");
  var tabMap = document.getElementById("tab-map");
  var panelList = document.getElementById("panel-list");
  var panelMap = document.getElementById("panel-map");
  var search = document.getElementById("dir-search");

  if (!tabList || !tabMap || !panelList || !panelMap) return;

  function showList() {
    tabList.setAttribute("aria-selected", "true");
    tabMap.setAttribute("aria-selected", "false");
    panelList.hidden = false;
    panelMap.hidden = true;
  }

  function showMap() {
    tabList.setAttribute("aria-selected", "false");
    tabMap.setAttribute("aria-selected", "true");
    panelList.hidden = true;
    panelMap.hidden = false;
  }

  tabList.addEventListener("click", showList);
  tabMap.addEventListener("click", showMap);

  if (search) {
    var cards = document.querySelectorAll("#panel-list .dir-card");
    function filter() {
      var q = (search.value || "").toLowerCase().trim();
      cards.forEach(function (card) {
        var hay = (card.getAttribute("data-search") || "") + " " + (card.textContent || "");
        hay = hay.toLowerCase();
        card.hidden = !(!q || hay.indexOf(q) !== -1);
      });
    }
    search.addEventListener("input", filter);
    search.addEventListener("search", filter);
  }
})();
