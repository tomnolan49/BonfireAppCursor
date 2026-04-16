(function () {
  var input = document.getElementById("msgs-search");
  var list = document.getElementById("msgs-conversation-list");
  if (!input || !list) return;

  function norm(s) {
    return (s || "").toLowerCase().trim();
  }

  function filter() {
    var q = norm(input.value);
    var rows = list.querySelectorAll(".msgs-row");
    rows.forEach(function (row) {
      var hay = norm(row.getAttribute("data-search")) + " " + norm(row.textContent);
      var show = !q || hay.indexOf(q) !== -1;
      row.hidden = !show;
    });
  }

  input.addEventListener("input", filter);
  input.addEventListener("search", filter);
})();
