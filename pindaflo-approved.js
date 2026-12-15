(function () {
  "use strict";
  // Vervang dit na publicatie van het aparte, alleen-lezen Apps Script met de /exec-URL.
  var FEED_URL = "https://script.google.com/macros/s/AKfycbw2PaU8BPugHkUpHlUurjikYrSNYQ6FQJHogt72j3RatulVxhHcERSlO7-RESNk4roOjA/exec";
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
    host.hidden = false;
    var style = document.createElement("style");
    style.textContent = ".pindaflo-approved-grid{display:flex;flex-wrap:wrap;gap:14px;justify-content:center}.pindaflo-approved-card{display:inline-block;width:min(260px,100%);margin:0;padding:10px;border:1px solid #ddd;border-radius:12px;background:#fff}.pindaflo-approved-card img{display:block;width:100%;height:260px;object-fit:cover;border-radius:8px}.pindaflo-approved-card figcaption{padding:8px 2px;font-weight:bold}";
    host.appendChild(style);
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
