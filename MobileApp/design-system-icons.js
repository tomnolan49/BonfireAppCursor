(function () {
  const ICON_IDS = [
    "icon-community",
    "icon-newsfeed",
    "icon-recos",
    "icon-ask-ai",
    "icon-ask-ai-brand",
    "icon-profile",
    "icon-messages",
    "icon-directory",
    "icon-events",
    "icon-amenities",
    "icon-approval",
    "icon-filehub",
    "icon-dues",
    "icon-violations",
    "icon-finances",
    "icon-community-info",
    "icon-notifications",
    "icon-swimmer",
    "icon-trash-bin",
    "icon-nav-newsfeed",
    "icon-nav-communities",
    "icon-nav-recos",
    "icon-nav-ask-ai",
    "icon-nav-profile",
    "icon-bonfire",
  ];

  const grid = document.getElementById("icon-grid");
  const msg = document.getElementById("ds-msg");
  const filter = document.getElementById("ds-filter");
  const countEl = document.getElementById("ds-count");

  function buildGrid() {
    grid.innerHTML = "";
    ICON_IDS.forEach((id) => {
      const tile = document.createElement("div");
      tile.className = "ds-tile";
      tile.dataset.id = id;

      const wrap = document.createElement("span");
      wrap.className = "ds-icon";
      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("viewBox", "0 0 24 24");
      const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
      use.setAttribute("href", "#" + id);
      svg.appendChild(use);
      wrap.appendChild(svg);

      const label = document.createElement("span");
      label.className = "ds-label";
      label.textContent = id.replace(/^icon-/, "");

      tile.appendChild(wrap);
      tile.appendChild(label);
      grid.appendChild(tile);
    });
    applyFilter();
    updateCount();
  }

  function applyFilter() {
    const q = (filter.value || "").trim().toLowerCase();
    grid.querySelectorAll(".ds-tile").forEach((tile) => {
      const id = tile.dataset.id.toLowerCase();
      const match = !q || id.includes(q);
      tile.hidden = !match;
    });
    updateCount();
  }

  function updateCount() {
    const visible = [...grid.querySelectorAll(".ds-tile")].filter((t) => !t.hidden).length;
    countEl.textContent = visible + " shown · " + ICON_IDS.length + " total";
  }

  function loadSprite() {
    return fetch("assets/bonfire-icons-sprite.svg")
      .then((r) => {
        if (!r.ok) throw new Error("HTTP " + r.status);
        return r.text();
      })
      .then((txt) => {
        const div = document.createElement("div");
        div.innerHTML = txt.trim();
        const svg = div.querySelector("svg");
        if (!svg) throw new Error("No svg root");
        svg.setAttribute("style", "position:absolute;width:0;height:0;overflow:hidden;pointer-events:none");
        svg.setAttribute("aria-hidden", "true");
        document.body.insertBefore(svg, document.body.firstChild);
        buildGrid();
        msg.hidden = true;
      })
      .catch(() => {
        msg.hidden = false;
        msg.textContent =
          "Could not load assets/bonfire-icons-sprite.svg. Serve this folder over HTTP (for example python3 -m http.server) or open community-screen.html, which inlines the same symbols.";
      });
  }

  filter.addEventListener("input", applyFilter);
  loadSprite();
})();
