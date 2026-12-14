(function () {
  "use strict";
  // Vervang dit na publicatie van het aparte, alleen-lezen Apps Script met de /exec-URL.
  var FEED_URL = "VUL_HIER_DE_OPENBARE_FEED_URL_IN";
  var pageToCategory = {
    "hond.html": "Honden",
    "kat.html": "Katten",
    "kip.html": "Kippen",
    "schild.html": "Schildpadden",
    "vis.html": "Vissen",
    "vogel.html": "Vogels"
  };
  var file = window.location.pathname.split("/").pop().toLowerCase();
  var category = pageToCategory[file];
  var host = document.getElementById("pindaflo-approved-gallery");
  if (!category || !host || FEED_URL.indexOf("https://") !== 0) return;

  window.pindafloReceiveApproved = function (items) {
    var matching = (items || []).filter(function (item) { return item.category === category; });
    if (!matching.length) { host.hidden = true; return; }
    var heading = document.createElement("h2");
    heading.textContent = "Nieuw op Pindaflo";
    host.appendChild(heading);
    var grid = document.createElement("div");
    grid.className = "pindaflo-approved-grid";
    matching.forEach(function (item) {
      var card = document.createElement("figure");
      card.className = "pindaflo-approved-card";
      var img = document.createElement("img");
      img.src = item.imageUrl;
      img.alt = "Foto van " + item.name;
      img.loading = "lazy";
      var caption = document.createElement("figcaption");
      caption.textContent = item.name;
      card.appendChild(img);
      card.appendChild(caption);
      grid.appendChild(card);
    });
    host.appendChild(grid);
  };
  var script = document.createElement("script");
  script.src = FEED_URL + (FEED_URL.indexOf("?") === -1 ? "?" : "&") + "callback=pindafloReceiveApproved";
  script.onerror = function () {
    host.textContent = "Nieuwe foto's konden momenteel niet worden geladen.";
  };
  document.head.appendChild(script);
})();