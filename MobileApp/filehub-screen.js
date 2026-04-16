(function () {
  var input = document.getElementById("fh-search");
  if (!input) return;

  var rows = document.querySelectorAll(".fh-file-row");

  function filter() {
    var q = (input.value || "").toLowerCase().trim();
    rows.forEach(function (row) {
      var hay = (row.getAttribute("data-search") || "") + " " + (row.textContent || "");
      hay = hay.toLowerCase();
      row.hidden = !!(q && hay.indexOf(q) === -1);
    });
  }

  input.addEventListener("input", filter);
  input.addEventListener("search", filter);
})();
