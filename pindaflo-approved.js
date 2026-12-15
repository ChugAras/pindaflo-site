(function () {
  "use strict";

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
    // Remove previously loaded approved photos
    host.innerHTML = "";

    var matching = (items || []).filter(function (item) {
      return item.category === category;
    });

    if (!matching.length) {
  host.style.display = "none";
  return;
}
host.style.display = "contents";

    matching.forEach(function (item) {
      var container = document.createElement("div");
      container.className = "container";
      container.style.display = "inline-block";

      var img = document.createElement("img");
      img.src = item.imageUrl;
      img.alt = item.name;
      img.width = 400;
      img.height = 533;
      img.border = "0";
      img.loading = "lazy";

      var name = document.createElement("div");
      name.className = "top-left";
      name.textContent = item.name;

      container.appendChild(img);
      container.appendChild(name);
      host.appendChild(container);
    });
  };

  var script = document.createElement("script");

  script.src = FEED_URL +
    (FEED_URL.indexOf("?") === -1 ? "?" : "&") +
    "callback=pindafloReceiveApproved";

  script.onerror = function () {
    host.textContent = "Nieuwe foto's konden momenteel niet worden geladen.";
  };

  document.head.appendChild(script);
})();
